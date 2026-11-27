"""Render the editable H5 V5 review screens with local Chrome, without external credits."""
from __future__ import annotations

import hashlib
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from urllib.parse import urlencode

from PIL import Image

HERE = Path(__file__).resolve().parent
HTML = HERE / "progreso-fotos-recordatorios-v5.html"
OUT = HERE / "renders-progreso-v5"
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
STATES = ("progress-advanced", "progress-standard", "photos-native", "photos-web", "reminders")
THEMES = ("light", "dark")
SIZES = ((390, "top"), (390, "bottom"), (320, "top"), (320, "middle"), (320, "bottom"))


def render(state: str, theme: str, width: int, review: str) -> tuple[str, str]:
    height = 700 if width == 320 else 844
    suffix = "" if review == "top" else f"-{review}"
    name = f"h5-v5-{state}-{theme}-{width}{suffix}.png"
    target = OUT / name
    target.unlink(missing_ok=True)
    url = HTML.as_uri() + "?" + urlencode({"state": state, "theme": theme, "w": width, "review": review})
    with tempfile.TemporaryDirectory(prefix="cf-h5-v5-") as profile:
        result = subprocess.run(
            [str(CHROME), "--headless=new", "--disable-gpu", "--disable-extensions", "--no-first-run",
             "--no-default-browser-check", f"--user-data-dir={profile}", "--virtual-time-budget=1600",
             "--hide-scrollbars", "--force-device-scale-factor=2", f"--window-size={width},{height}",
             f"--screenshot={target}", url], capture_output=True, timeout=30, check=False)
        deadline = time.monotonic() + 5
        while not target.exists() and time.monotonic() < deadline:
            time.sleep(0.1)
        if result.returncode or not target.exists():
            raise RuntimeError(f"Chrome failed: {name}: {result.stderr[-300:]!r}")
    with Image.open(target) as screenshot:
        if screenshot.size != (width * 2, height * 2):
            raise RuntimeError(f"Unexpected size: {name}: {screenshot.size}")
    return name, hashlib.sha256(target.read_bytes()).hexdigest()


def main() -> None:
    OUT.mkdir(exist_ok=True)
    hashes = []
    states = STATES if len(sys.argv) == 1 else tuple(sys.argv[1:])
    if any(state not in STATES for state in states):
        raise SystemExit(f"Unknown state in {states}")
    for state in states:
        for theme in THEMES:
            for width, review in SIZES:
                hashes.append(render(state, theme, width, review))
    manifest = HERE / "SHA256SUMS-H5-V5.txt"
    all_paths = sorted(OUT.glob("h5-v5-*.png"))
    if len(all_paths) != len(STATES) * len(THEMES) * len(SIZES):
        raise RuntimeError(f"Expected 50 screenshots, got {len(all_paths)}")
    manifest.write_text("".join(f"{hashlib.sha256(path.read_bytes()).hexdigest()}  renders-progreso-v5/{path.name}\n" for path in all_paths), encoding="utf-8")
    print(f"Rendered {len(hashes)} PNG; hashed {len(all_paths)} PNG")


if __name__ == "__main__":
    main()
