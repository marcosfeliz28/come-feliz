"""Render Registrar diary loading, first failure, and confirmed empty states."""
from __future__ import annotations

import hashlib
from pathlib import Path
from urllib.parse import urlencode

from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
HTML = HERE / "registrar-lectura-v4.html"
OUT = HERE / "renders-registrar-lectura-v4"
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
STATES = ("loading", "first_error", "recovered_empty")
THEMES = ("light", "dark")


def render(browser, state: str, theme: str, width: int, review: str = "top") -> None:
    height = 700 if width == 320 else 844
    suffix = "" if review == "top" else f"-{review}"
    name = f"registrar-v4-{state}-{theme}-{width}{suffix}.png"
    target = OUT / name
    page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=2)
    page.goto(HTML.as_uri() + "?" + urlencode({"state": state, "theme": theme, "w": width}), wait_until="load")
    page.evaluate("document.fonts.ready")
    images = page.locator("img").evaluate_all("nodes => nodes.map(el => ({src: el.src, ok: el.complete && el.naturalWidth > 0}))")
    if not all(img["ok"] for img in images):
        raise RuntimeError(f"Missing photo in {name}: {images}")
    if review == "bottom":
        page.locator("#main").evaluate("el => el.scrollTop = el.scrollHeight")
    elif review == "middle":
        page.locator("#main").evaluate("el => el.scrollTop = Math.round((el.scrollHeight - el.clientHeight)/2)")
    page.screenshot(path=str(target), animations="disabled")
    page.close()
    with Image.open(target) as image:
        image.load()
        if image.size != (width * 2, height * 2):
            raise RuntimeError(f"Wrong dimensions: {name}: {image.size}")


def main() -> None:
    if not CHROME.is_file():
        raise SystemExit("Chrome unavailable")
    OUT.mkdir(exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=str(CHROME), headless=True)
        for state in STATES:
            for theme in THEMES:
                render(browser, state, theme, 390)
                render(browser, state, theme, 390, "bottom")
                render(browser, state, theme, 320)
                render(browser, state, theme, 320, "middle")
                render(browser, state, theme, 320, "bottom")
        browser.close()
    files = sorted(OUT.glob("registrar-v4-*.png"))
    if len(files) != 30:
        raise RuntimeError(f"Expected 30 PNG, got {len(files)}")
    (HERE / "SHA256SUMS-REGISTRAR-LECTURA-V4.txt").write_text(
        "".join(f"{hashlib.sha256(path.read_bytes()).hexdigest()}  renders-registrar-lectura-v4/{path.name}\n" for path in files),
        encoding="utf-8",
    )
    print("Rendered and hashed 30 Registrar V4 PNG")


if __name__ == "__main__":
    main()
