"""Export editable Registrar states at 390 and 320 CSS pixels, 2× scale."""
from __future__ import annotations
import hashlib
import subprocess
import tempfile
import time
from pathlib import Path
from urllib.parse import urlencode
from PIL import Image

HERE = Path(__file__).resolve().parent
HTML = HERE / "registrar-v2.html"
OUT = HERE / "renders-registrar-v2"
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
VIEWS = ("diary", "empty", "scanner", "permission", "voice")
THEMES = ("light", "dark")

def render(view: str, theme: str, width: int, bottom: bool = False) -> None:
    height = 700 if width == 320 else 844
    name = f"registrar-v2-{view}-{theme}-{width}{'-bottom' if bottom else ''}.png"
    target = OUT / name
    target.unlink(missing_ok=True)
    query = {"view": view, "theme": theme, "w": width}
    if bottom:
        query["review"] = "bottom"
    with tempfile.TemporaryDirectory(prefix="cf-reg-v2-") as profile:
        result = subprocess.run([
            str(CHROME), "--headless=new", "--disable-gpu", "--disable-extensions",
            "--no-first-run", "--no-default-browser-check", f"--user-data-dir={profile}",
            "--virtual-time-budget=1600", "--hide-scrollbars", "--force-device-scale-factor=2",
            f"--window-size={width},{height}", f"--screenshot={target}",
            HTML.as_uri() + "?" + urlencode(query),
        ], capture_output=True, timeout=30)
        deadline = time.monotonic() + 5
        while not target.exists() and time.monotonic() < deadline:
            time.sleep(.1)
        if result.returncode or not target.exists():
            raise RuntimeError(f"Failed {name}: {result.stderr[-300:]!r}")
    with Image.open(target) as image:
        if image.size != (width * 2, height * 2):
            raise RuntimeError(f"Wrong size {name}: {image.size}")

def main() -> None:
    OUT.mkdir(exist_ok=True)
    for view in VIEWS:
        for theme in THEMES:
            render(view, theme, 390)
            render(view, theme, 320)
            render(view, theme, 320, True)
    files = sorted(OUT.glob("registrar-v2-*.png"))
    if len(files) != 30:
        raise RuntimeError(f"Expected 30 files, got {len(files)}")
    (HERE / "SHA256SUMS-REGISTRAR-V2.txt").write_text(
        "".join(f"{hashlib.sha256(path.read_bytes()).hexdigest()}  renders-registrar-v2/{path.name}\n" for path in files),
        encoding="utf-8",
    )
    print("Rendered 30 Registrar V2 PNG")

if __name__ == "__main__":
    main()
