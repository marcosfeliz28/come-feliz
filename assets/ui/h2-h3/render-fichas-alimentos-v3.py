"""Render editable food sheets for review with local Chrome and no external credits."""
from __future__ import annotations

import hashlib
from pathlib import Path
from urllib.parse import urlencode

from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
HTML = HERE / "fichas-alimentos-v3.html"
OUT = HERE / "renders-fichas-alimentos-v3"
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
STATES = ("chicken", "butter", "mayo", "cheese", "error")
THEMES = ("light", "dark")
SIZES = ((390, "top"), (390, "bottom"), (320, "top"), (320, "middle"), (320, "bottom"))


def capture(browser, state: str, theme: str, width: int, review: str, source: bool = False) -> Path:
    height = 700 if width == 320 else 844
    suffix = "" if review == "top" else f"-{review}"
    if source:
        suffix += "-source"
    name = f"ficha-v3-{state}-{theme}-{width}{suffix}.png"
    target = OUT / name
    target.unlink(missing_ok=True)
    url = HTML.as_uri() + "?" + urlencode({"view": state, "theme": theme, "w": width, "review": review, "source": "1" if source else "0"})
    context = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=2)
    page = context.new_page()
    page.goto(url, wait_until="load")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(220)
    page.screenshot(path=str(target), animations="disabled")
    context.close()
    with Image.open(target) as screenshot:
        if screenshot.size != (width * 2, height * 2):
            raise RuntimeError(f"Unexpected size: {name}: {screenshot.size}")
    return target


def main() -> None:
    OUT.mkdir(exist_ok=True)
    paths = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=str(CHROME), headless=True)
        for state in STATES:
            for theme in THEMES:
                for width, review in SIZES:
                    paths.append(capture(browser, state, theme, width, review))
                if state != "error":
                    paths.append(capture(browser, state, theme, 390, "middle", source=True))
        browser.close()
    if len(paths) != 58:
        raise RuntimeError(f"Expected 58 screenshots, got {len(paths)}")
    manifest = HERE / "SHA256SUMS-FICHAS-ALIMENTOS-V3.txt"
    manifest.write_text("".join(f"{hashlib.sha256(path.read_bytes()).hexdigest()}  renders-fichas-alimentos-v3/{path.name}\n" for path in sorted(paths)), encoding="utf-8")
    print(f"Rendered and hashed {len(paths)} PNG")


if __name__ == "__main__":
    main()
