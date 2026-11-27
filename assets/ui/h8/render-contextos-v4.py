"""Export the editable H8 V4a contextual screens at mobile review sizes with local Chrome."""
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
HTML = HERE / "ajustes-contextos-v4.html"
OUT = HERE / "renders-contextos-v4"
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
STATES = ("settings", "profile", "scan", "photo")
THEMES = ("light", "dark")


def render(state: str, theme: str, width: int, review: str = "top") -> tuple[str, str]:
    height = 700 if width == 320 else 844
    suffix = "" if review == "top" else f"-{review}"
    name = f"h8-v4-{state}-{theme}-{width}{suffix}.png"
    target = OUT / name
    if target.exists():
        target.unlink()
    url = HTML.as_uri() + "?" + urlencode(
        {"view": state, "theme": theme, "w": width, **({"review": review} if review != "top" else {})}
    )
    with tempfile.TemporaryDirectory(prefix="cf-h8-chrome-") as profile:
        result = subprocess.run(
            [
                str(CHROME),
                "--headless=new", "--disable-gpu", "--disable-extensions",
                "--no-first-run", "--no-default-browser-check",
                f"--user-data-dir={profile}", "--virtual-time-budget=1600",
                "--hide-scrollbars", "--force-device-scale-factor=2",
                f"--window-size={width},{height}", f"--screenshot={target}", url,
            ],
            capture_output=True,
            timeout=30,
            check=False,
        )
        deadline = time.monotonic() + 5
        while not target.exists() and time.monotonic() < deadline:
            time.sleep(0.1)
        if result.returncode or not target.exists():
            raise RuntimeError(f"Chrome did not render {name}: {result.stderr[-400:]!r}")
    with Image.open(target) as image:
        if image.size != (width * 2, height * 2):
            raise RuntimeError(f"Unexpected size for {name}: {image.size}")
    return name, hashlib.sha256(target.read_bytes()).hexdigest()


def main() -> None:
    if not CHROME.is_file():
        raise SystemExit("Local Chrome was not found")
    OUT.mkdir(exist_ok=True)
    states = STATES if len(sys.argv) == 1 else tuple(sys.argv[1:])
    if any(state not in STATES for state in states):
        raise SystemExit(f"Unknown state in {states}")
    for state in states:
        for theme in THEMES:
            for width, review in ((390, "top"), (390, "bottom"), (320, "top"), (320, "middle"), (320, "bottom")):
                render(state, theme, width, review)
            if state in ("settings", "profile"):
                render(state, theme, 320, "control")
    expected = {f"h8-v4-{state}-{theme}-{width}{'' if review == 'top' else '-' + review}.png"
                for state in STATES for theme in THEMES
                for width, review in ((390, "top"), (390, "bottom"), (320, "top"), (320, "middle"), (320, "bottom"))}
    expected.update(f"h8-v4-{state}-{theme}-320-control.png"
                    for state in ("settings", "profile") for theme in THEMES)
    actual = {p.name for p in OUT.glob("h8-v4-*.png")}
    if actual != expected:
        raise RuntimeError(f"Export set mismatch: missing={expected - actual}; extra={actual - expected}")
    hashes = [(p.name, hashlib.sha256(p.read_bytes()).hexdigest()) for p in sorted(OUT.glob("h8-v4-*.png"))]
    (HERE / "SHA256SUMS-H8-V4A.txt").write_text(
        "".join(f"{digest}  renders-contextos-v4/{name}\n" for name, digest in hashes),
        encoding="utf-8",
    )
    print(f"Rendered selected states; verified {len(hashes)} PNG in SHA-256 manifest")


if __name__ == "__main__":
    main()
