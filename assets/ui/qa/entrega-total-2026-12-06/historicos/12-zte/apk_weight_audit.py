#!/usr/bin/env python3
"""Read-only APK/ZIP weight audit using only the Python standard library."""

from __future__ import annotations

import argparse
import hashlib
import json
import tempfile
import zipfile
from pathlib import Path
from typing import Any


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest().upper()


def _entry_record(info: zipfile.ZipInfo) -> dict[str, Any]:
    return {
        "name": info.filename,
        "compressed_bytes": info.compress_size,
        "uncompressed_bytes": info.file_size,
        "compression_method": info.compress_type,
        "crc32": f"{info.CRC:08X}",
    }


def inspect_apk(path: Path) -> dict[str, Any]:
    path = path.resolve()
    if not path.is_file():
        raise FileNotFoundError(path)
    apk_bytes = path.stat().st_size
    apk_sha256 = sha256_file(path)

    with zipfile.ZipFile(path, "r") as archive:
        infos = [item for item in archive.infolist() if not item.is_dir()]
        by_abi: dict[str, dict[str, int]] = {}
        mp4_entries: list[dict[str, Any]] = []
        native_infos: list[zipfile.ZipInfo] = []

        for info in infos:
            parts = info.filename.split("/")
            if len(parts) >= 3 and parts[0] == "lib" and parts[1]:
                abi = parts[1]
                native_infos.append(info)
                bucket = by_abi.setdefault(
                    abi,
                    {
                        "entry_count": 0,
                        "compressed_bytes": 0,
                        "uncompressed_bytes": 0,
                    },
                )
                bucket["entry_count"] += 1
                bucket["compressed_bytes"] += info.compress_size
                bucket["uncompressed_bytes"] += info.file_size
            if info.filename.lower().endswith(".mp4"):
                mp4_entries.append(_entry_record(info))

        manifest_name = "AndroidManifest.xml"
        manifest_sha256 = None
        if manifest_name in archive.namelist():
            manifest_sha256 = hashlib.sha256(
                archive.read(manifest_name)
            ).hexdigest().upper()

        all_compressed = sum(item.compress_size for item in infos)
        all_uncompressed = sum(item.file_size for item in infos)
        native_compressed = sum(item.compress_size for item in native_infos)
        native_uncompressed = sum(item.file_size for item in native_infos)
        mp4_compressed = sum(item["compressed_bytes"] for item in mp4_entries)
        mp4_uncompressed = sum(item["uncompressed_bytes"] for item in mp4_entries)
        largest = sorted(
            (_entry_record(item) for item in infos),
            key=lambda item: (item["compressed_bytes"], item["name"]),
            reverse=True,
        )[:20]

    return {
        "path_name_only": path.name,
        "apk_exact_bytes": apk_bytes,
        "apk_sha256": apk_sha256,
        "zip_entry_count": len(infos),
        "zip_members_compressed_bytes": all_compressed,
        "zip_members_uncompressed_bytes": all_uncompressed,
        "zip_container_overhead_bytes": apk_bytes - all_compressed,
        "android_manifest_sha256": manifest_sha256,
        "native_libs": {
            "all_abis_compressed_bytes": native_compressed,
            "all_abis_uncompressed_bytes": native_uncompressed,
            "by_abi": dict(sorted(by_abi.items())),
        },
        "mp4": {
            "entry_count": len(mp4_entries),
            "compressed_bytes_in_apk": mp4_compressed,
            "uncompressed_bytes_in_apk": mp4_uncompressed,
            "entries": sorted(mp4_entries, key=lambda item: item["name"]),
        },
        "largest_entries_by_compressed_bytes": largest,
        "entry_names": sorted(item.filename for item in infos),
    }


def compare_apks(left: dict[str, Any], right: dict[str, Any]) -> dict[str, Any]:
    same_tree = left["entry_names"] == right["entry_names"]
    same_manifest = (
        left["android_manifest_sha256"] is not None
        and left["android_manifest_sha256"] == right["android_manifest_sha256"]
    )
    controlled = same_tree and same_manifest

    apk_delta = right["apk_exact_bytes"] - left["apk_exact_bytes"]
    mp4_delta = (
        right["mp4"]["compressed_bytes_in_apk"]
        - left["mp4"]["compressed_bytes_in_apk"]
    )
    native_delta = (
        right["native_libs"]["all_abis_compressed_bytes"]
        - left["native_libs"]["all_abis_compressed_bytes"]
    )
    member_delta = (
        right["zip_members_compressed_bytes"]
        - left["zip_members_compressed_bytes"]
    )
    return {
        "same_entry_tree": same_tree,
        "same_android_manifest_bytes": same_manifest,
        "controlled_same_tree_and_manifest": controlled,
        "permission_comparison": (
            "compiled manifest bytes identical; permissions/config are identical"
            if same_manifest
            else "not established; compiled manifests differ or are missing"
        ),
        "apk_exact_bytes_delta_right_minus_left": apk_delta,
        "mp4_compressed_bytes_delta_right_minus_left": mp4_delta,
        "native_libs_compressed_bytes_delta_right_minus_left": native_delta,
        "all_zip_members_compressed_delta_right_minus_left": member_delta,
        "container_overhead_delta_right_minus_left": apk_delta - member_delta,
        "apk_delta_not_explained_by_mp4_compressed_delta": apk_delta - mp4_delta,
        "interpretation": (
            "Controlled comparison. APK byte delta and MP4 compressed-payload "
            "delta are separate measurements; do not label the APK delta as "
            "the source clip size."
            if controlled
            else "Uncontrolled comparison. Do not attribute APK size changes "
            "to MP4 or native libraries until entry tree and compiled manifest match."
        ),
    }


def _write_fixture(path: Path, clip: bytes) -> None:
    with zipfile.ZipFile(path, "w") as archive:
        archive.writestr(
            "AndroidManifest.xml",
            b"synthetic-compiled-manifest-same-for-both",
            compress_type=zipfile.ZIP_DEFLATED,
        )
        archive.writestr(
            "lib/arm64-v8a/libdemo.so",
            b"ARM64" * 64,
            compress_type=zipfile.ZIP_DEFLATED,
        )
        archive.writestr(
            "lib/x86_64/libdemo.so",
            b"X86_64" * 64,
            compress_type=zipfile.ZIP_DEFLATED,
        )
        archive.writestr(
            "assets/demo.mp4",
            clip,
            compress_type=zipfile.ZIP_STORED,
        )
        archive.writestr(
            "assets/readme.txt",
            b"synthetic fixture only",
            compress_type=zipfile.ZIP_DEFLATED,
        )


def self_test() -> dict[str, Any]:
    with tempfile.TemporaryDirectory(prefix="apk-weight-audit-") as tmp:
        root = Path(tmp)
        left_path = root / "fixture-left.apk"
        right_path = root / "fixture-right.apk"
        _write_fixture(left_path, b"FAKE-MP4-A" * 50)
        _write_fixture(right_path, b"FAKE-MP4-B" * 80)
        left = inspect_apk(left_path)
        right = inspect_apk(right_path)
        comparison = compare_apks(left, right)

        assert left["native_libs"]["by_abi"]["arm64-v8a"]["entry_count"] == 1
        assert left["native_libs"]["by_abi"]["x86_64"]["entry_count"] == 1
        assert left["mp4"]["entry_count"] == 1
        assert comparison["controlled_same_tree_and_manifest"] is True
        assert comparison["mp4_compressed_bytes_delta_right_minus_left"] == 300
        assert comparison["apk_exact_bytes_delta_right_minus_left"] == 300
        assert comparison["apk_delta_not_explained_by_mp4_compressed_delta"] == 0

        return {
            "self_test": "PASS",
            "fixture_kind": "synthetic ZIP/APK; no production data",
            "left_summary": {
                "apk_exact_bytes": left["apk_exact_bytes"],
                "apk_sha256": left["apk_sha256"],
                "native_libs_by_abi": left["native_libs"]["by_abi"],
                "mp4": left["mp4"],
            },
            "right_summary": {
                "apk_exact_bytes": right["apk_exact_bytes"],
                "apk_sha256": right["apk_sha256"],
                "native_libs_by_abi": right["native_libs"]["by_abi"],
                "mp4": right["mp4"],
            },
            "comparison": comparison,
        }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Read-only APK ZIP weight audit with optional controlled comparison."
    )
    parser.add_argument("apk", nargs="?", type=Path, help="APK to inspect")
    parser.add_argument("--compare", type=Path, help="second APK from the same tree")
    parser.add_argument("--expect-size", type=int, help="required exact APK byte size")
    parser.add_argument("--expect-sha256", help="required APK SHA-256")
    parser.add_argument("--output", type=Path, help="write JSON result to this path")
    parser.add_argument("--self-test", action="store_true", help="run synthetic fixture test")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if args.self_test:
        result = self_test()
        exit_code = 0
    else:
        if args.apk is None:
            raise SystemExit("apk is required unless --self-test is used")
        primary = inspect_apk(args.apk)
        checks: dict[str, Any] = {}
        exit_code = 0
        if args.expect_size is not None:
            checks["expected_size"] = args.expect_size
            checks["size_matches"] = primary["apk_exact_bytes"] == args.expect_size
            if not checks["size_matches"]:
                exit_code = 2
        if args.expect_sha256:
            expected = args.expect_sha256.upper()
            checks["expected_sha256"] = expected
            checks["sha256_matches"] = primary["apk_sha256"] == expected
            if not checks["sha256_matches"]:
                exit_code = 2
        primary.pop("entry_names")
        result = {"primary": primary, "identity_checks": checks}
        if args.compare:
            second = inspect_apk(args.compare)
            comparison = compare_apks(inspect_apk(args.apk), second)
            second.pop("entry_names")
            result["comparison_apk"] = second
            result["comparison"] = comparison

    payload = json.dumps(result, indent=2, sort_keys=True)
    if args.output:
        args.output.write_text(payload + "\n", encoding="utf-8")
    print(payload)
    return exit_code


if __name__ == "__main__":
    raise SystemExit(main())
