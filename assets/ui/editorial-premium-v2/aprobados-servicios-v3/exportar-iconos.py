"""Exportaciones deterministas de tres originales aprobados en 45d30b5f.

No altera originales ni la pantalla HTML. Ejecutar desde la raíz del repositorio.
"""

from __future__ import annotations

import hashlib
import io
import json
import subprocess
from pathlib import Path

from PIL import Image


COMMIT = "45d30b5f6601dd4bd86f6407a20ac12c2342abb1"
BASE = "assets/ui/editorial-premium-v2/art/higgsfield-v1"
EXPECTED = {
    "trofeo": ("trophy-higgsfield-v2.png", "54f25582a20ec39770e191dcad1d608dd55dea4b90a2fbedf809096f19d413ec"),
    "checklist": ("checklist-higgsfield-v1.png", "c77c82b4e488d198996b0e0faffde166435b317f7392d9aa90d943d0eb4acb82"),
    "gluteos": ("glutes-higgsfield-v2-icon.png", "e781beee44e65e3d0a7f11b00f9b012f9f49dbf03cea66c6565aa3d97904f8b3"),
}
SIZES = (56, 112, 168)
OUT = Path(__file__).resolve().parent


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def visible_bbox(image: Image.Image, threshold: int = 8) -> tuple[int, int, int, int] | None:
    alpha = image.getchannel("A")
    return alpha.point(lambda a: 255 if a >= threshold else 0).getbbox()


def main() -> None:
    items = []
    for icon_id, (filename, expected_sha) in EXPECTED.items():
        source_path = f"{BASE}/{filename}"
        original = subprocess.check_output(["git", "show", f"{COMMIT}:{source_path}"])
        assert sha256(original) == expected_sha, source_path
        master = Image.open(io.BytesIO(original))
        master.load()
        assert master.size == (2048, 2048) and master.mode == "RGBA", source_path
        source_record = {
            "git_commit": COMMIT,
            "path": source_path,
            "sha256": expected_sha,
            "dimensions": [2048, 2048],
            "mode": master.mode,
            "visible_bbox_alpha_ge_8": visible_bbox(master),
        }
        exports = []
        for size in SIZES:
            # RGBa premultiplica alfa durante LANCZOS y evita bordes de color ajeno.
            scaled = master.convert("RGBa").resize((size, size), Image.Resampling.LANCZOS).convert("RGBA")
            filename_out = f"{icon_id}-{size}.png"
            target = OUT / filename_out
            scaled.save(target, format="PNG", optimize=True)
            saved_bytes = target.read_bytes()
            reopened = Image.open(io.BytesIO(saved_bytes))
            reopened.load()
            bbox = visible_bbox(reopened)
            assert reopened.size == (size, size) and reopened.mode == "RGBA", target
            assert reopened.getchannel("A").getextrema()[0] == 0, target
            assert bbox is not None and bbox[0] > 0 and bbox[1] > 0 and bbox[2] < size and bbox[3] < size, (target, bbox)
            exports.append({
                "path": f"assets/ui/editorial-premium-v2/aprobados-servicios-v3/{filename_out}",
                "sha256": sha256(saved_bytes),
                "dimensions": [size, size],
                "mode": reopened.mode,
                "bytes": len(saved_bytes),
                "alpha_extrema": list(reopened.getchannel("A").getextrema()),
                "visible_bbox_alpha_ge_8": bbox,
                "minimum_visible_margin_px": min(bbox[0], bbox[1], size - bbox[2], size - bbox[3]),
            })
        items.append({"id": icon_id, "source": source_record, "exports": exports})
    manifest = {"version": 1, "source_commit": COMMIT, "filter": "Pillow LANCZOS, premultiplied alpha", "icons": items}
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
