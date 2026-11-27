"""Export three Hoy reading states in two themes from editable code and approved photos."""
from __future__ import annotations

import hashlib
from pathlib import Path
from urllib.parse import urlencode

from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
HTML = HERE / "hoy-lectura-v4.html"
OUT = HERE / "renders-v4"
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
STATES = ("loading", "first_error", "recovered_empty")
THEMES = ("light", "dark")


def render(state: str, theme: str, width: int, review: str = "top") -> None:
    height = 700 if width == 320 else 844
    suffix = "" if review == "top" else f"-{review}"
    name = f"h2-v4-{state}-{theme}-{width}{suffix}.png"
    target = OUT / name
    q = {"state": state, "theme": theme, "w": width}
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=str(CHROME), headless=True)
        page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=2)
        page.goto(HTML.as_uri() + "?" + urlencode(q), wait_until="load")
        page.evaluate("document.fonts.ready")
        images = page.locator("img").evaluate_all("nodes => nodes.map(el => ({src: el.src, ok: el.complete && el.naturalWidth > 0}))")
        if not all(img["ok"] for img in images):
            raise RuntimeError(f"Missing photo in {name}: {images}")
        if review == "bottom":
            page.locator("#content").evaluate("el => el.scrollTop = el.scrollHeight")
        elif review == "middle":
            page.locator("#content").evaluate("el => el.scrollTop = Math.round((el.scrollHeight - el.clientHeight)/2)")
        page.screenshot(path=str(target), animations="disabled")
        browser.close()
    with Image.open(target) as img:
        img.load()
        if img.size != (width * 2, height * 2):
            raise RuntimeError(f"Wrong dimensions: {name}: {img.size}")


def main() -> None:
    if not CHROME.is_file():
        raise SystemExit("Chrome unavailable")
    OUT.mkdir(exist_ok=True)
    for state in STATES:
        for theme in THEMES:
            render(state, theme, 390)
            render(state, theme, 390, "bottom")
            render(state, theme, 320)
            render(state, theme, 320, "middle")
            render(state, theme, 320, "bottom")
    files = sorted(OUT.glob("h2-v4-*.png"))
    if len(files) != 30:
        raise RuntimeError(f"Expected 30 PNG, got {len(files)}")
    (HERE / "SHA256SUMS-H2-V4.txt").write_text(
        "".join(f"{hashlib.sha256(path.read_bytes()).hexdigest()}  renders-v4/{path.name}\n" for path in files),
        encoding="utf-8",
    )
    print("Rendered 30 Hoy V4 controls and SHA-256 manifest")


if __name__ == "__main__":
    main()
