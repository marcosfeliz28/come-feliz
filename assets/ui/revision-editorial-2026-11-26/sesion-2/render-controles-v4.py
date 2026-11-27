"""Render the ten editorial controls and their mobile coverage without external credits."""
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
HTML = HERE / "controles-editoriales-v4.html"
OUT = HERE / "renders-v4"
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
CASES = (
    ("coach", "ready"),
    ("chat", "ready"),
    ("chat", "send_error"),
    ("elegibilidad", "ready"),
    ("elegibilidad", "eligible"),
    ("elegibilidad", "not_eligible"),
)
THEMES = ("light", "dark")


def render(page: str, state: str, theme: str, width: int, review: str) -> None:
    height = 700 if width == 320 else 844
    suffix = "" if review == "top" else f"-{review}"
    name = f"v4-{page}-{state}-{theme}-{width}{suffix}.png"
    target = OUT / name
    target.unlink(missing_ok=True)
    query = {"page": page, "state": state, "theme": theme, "w": width}
    if review != "top":
        query["review"] = review
    url = HTML.as_uri() + "?" + urlencode(query)
    with tempfile.TemporaryDirectory(prefix="cf-controls-v4-") as profile:
        result = subprocess.run(
            [str(CHROME), "--headless=new", "--disable-gpu", "--disable-extensions",
             "--no-first-run", "--no-default-browser-check", f"--user-data-dir={profile}",
             "--virtual-time-budget=1600", "--hide-scrollbars", "--force-device-scale-factor=2",
             f"--window-size={width},{height}", f"--screenshot={target}", url],
            capture_output=True, timeout=30, check=False,
        )
        deadline = time.monotonic() + 5
        while not target.exists() and time.monotonic() < deadline:
            time.sleep(0.1)
        if result.returncode or not target.exists():
            raise RuntimeError(f"Chrome failed on {name}: {result.stderr[-400:]!r}")
    with Image.open(target) as image:
        if image.size != (width * 2, height * 2):
            raise RuntimeError(f"Invalid dimensions: {name}: {image.size}")


def main() -> None:
    if not CHROME.exists():
        raise SystemExit("Local Chrome not found")
    OUT.mkdir(exist_ok=True)
    args = [arg for arg in sys.argv[1:] if arg != "--middle-only"]
    cases = CASES if not args else tuple(case for case in CASES if case[0] in args)
    if not cases:
        raise SystemExit("No matching page")
    for page, state in cases:
        for theme in THEMES:
            coverage = ((320, "middle"),) if "--middle-only" in sys.argv else ((390, "top"), (390, "bottom"), (320, "top"), (320, "middle"), (320, "bottom"))
            for width, review in coverage:
                render(page, state, theme, width, review)
    files = sorted(OUT.glob("v4-*.png"))
    if len(files) != len(CASES) * len(THEMES) * 5:
        raise RuntimeError(f"Expected 60 renders, got {len(files)}")
    (HERE / "SHA256SUMS-CONTROLES-V4.txt").write_text(
        "".join(f"{hashlib.sha256(path.read_bytes()).hexdigest()}  renders-v4/{path.name}\n" for path in files),
        encoding="utf-8",
    )
    print(f"Rendered and hashed {len(files)} PNG")


if __name__ == "__main__":
    main()
