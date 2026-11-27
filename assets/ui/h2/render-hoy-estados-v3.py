"""Export 4 Hoy states in both themes from editable code and approved photographs."""
from __future__ import annotations

import hashlib
import subprocess
import tempfile
import time
from pathlib import Path
from urllib.parse import urlencode

from PIL import Image

HERE = Path(__file__).resolve().parent
HTML = HERE / "hoy-estados-v3.html"
OUT = HERE / "renders-v3"
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
STATES = ("update_error", "no_goal", "water_750")
THEMES = ("light", "dark")


def render(state: str, theme: str, width: int, review: str = "top") -> None:
    height = 700 if width == 320 else 844
    name = f"h2-v3-{state}-{theme}-{width}{'' if review == 'top' else '-bottom'}.png"
    target = OUT / name
    target.unlink(missing_ok=True)
    q = {"state": state, "theme": theme, "w": width}
    if review != "top":
        q["review"] = review
    with tempfile.TemporaryDirectory(prefix="cf-h2-v3-") as profile:
        result = subprocess.run(
            [str(CHROME), "--headless=new", "--disable-gpu", "--disable-extensions",
             "--no-first-run", "--no-default-browser-check", f"--user-data-dir={profile}",
             "--virtual-time-budget=1600", "--hide-scrollbars", "--force-device-scale-factor=2",
             f"--window-size={width},{height}", f"--screenshot={target}", HTML.as_uri() + "?" + urlencode(q)],
            capture_output=True, timeout=30,
        )
        deadline = time.monotonic() + 5
        while not target.exists() and time.monotonic() < deadline:
            time.sleep(.1)
        if result.returncode or not target.exists():
            raise RuntimeError(f"Failed to render {name}: {result.stderr[-300:]!r}")
    with Image.open(target) as img:
        if img.size != (width * 2, height * 2):
            raise RuntimeError(f"Wrong dimensions: {name}: {img.size}")


def main() -> None:
    if not CHROME.is_file():
        raise SystemExit("Chrome unavailable")
    OUT.mkdir(exist_ok=True)
    for state in STATES:
        for theme in THEMES:
            render(state, theme, 390)
            render(state, theme, 320)
            render(state, theme, 320, "bottom")
    files = sorted(OUT.glob("h2-v3-*.png"))
    if len(files) != 18:
        raise RuntimeError(f"Expected 18 PNG, got {len(files)}")
    (HERE / "SHA256SUMS-H2-V3.txt").write_text(
        "".join(f"{hashlib.sha256(path.read_bytes()).hexdigest()}  renders-v3/{path.name}\n" for path in files),
        encoding="utf-8",
    )
    print("Rendered 18 Hoy V3 controls and SHA-256 manifest")


if __name__ == "__main__":
    main()
