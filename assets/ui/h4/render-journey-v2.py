"""Render the editable H4 atlas-to-video proposal for static review."""
from __future__ import annotations

import hashlib
from pathlib import Path
from urllib.parse import urlencode

from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
HTML = HERE / "recorrido-atlas-video-v2.html"
OUT = HERE / "renders-recorrido-v2"
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
STATES = ("atlas", "zone", "player", "error")
THEMES = ("light", "dark")


def render(browser, state: str, theme: str, width: int, review: str = "top") -> None:
    height = 700 if width == 320 else 844
    suffix = "" if review == "top" else f"-{review}"
    target = OUT / f"h4-v2-{state}-{theme}-{width}{suffix}.png"
    page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=2)
    page.goto(HTML.as_uri() + "?" + urlencode({"state": state, "theme": theme}), wait_until="load")
    page.evaluate("document.fonts.ready")
    if state == "atlas":
        frame = page.frame_locator("#atlas")
        frame.locator("canvas").wait_for()
        page.wait_for_timeout(1600)
        frame.locator("nav button").nth(2).click()
        frame.locator("nav button").nth(2).click()
        page.wait_for_timeout(250)
    images = page.locator(".screen:not([hidden]) img").evaluate_all("nodes => nodes.map(n => n.complete && n.naturalWidth > 0)")
    if not all(images):
        raise RuntimeError(f"Missing source image: {target.name}: {images}")
    if review == "bottom":
        page.locator("#main").evaluate("el => el.scrollTop = el.scrollHeight")
    elif review == "middle":
        page.locator("#main").evaluate("el => el.scrollTop = Math.round((el.scrollHeight-el.clientHeight)/2)")
    page.screenshot(path=str(target), animations="disabled")
    page.close()
    with Image.open(target) as im:
        im.load()
        if im.size != (2 * width, 2 * height):
            raise RuntimeError(f"Wrong dimensions {target.name}: {im.size}")


def main() -> None:
    OUT.mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=str(CHROME), headless=True,
            args=["--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"])
        for state in STATES:
            for theme in THEMES:
                for width in (390, 320):
                    render(browser, state, theme, width)
                    render(browser, state, theme, width, "bottom")
                    if width == 320:
                        render(browser, state, theme, width, "middle")
        browser.close()
    files = sorted(OUT.glob("h4-v2-*.png"))
    if len(files) != 40:
        raise RuntimeError(f"Expected 40 PNG; found {len(files)}")
    manifest = HERE / "SHA256SUMS-RECORRIDO-H4-V2.txt"
    manifest.write_text("".join(
        f"{hashlib.sha256(f.read_bytes()).hexdigest()}  renders-recorrido-v2/{f.name}\n"
        for f in files
    ), encoding="utf-8")
    print(f"Rendered {len(files)} PNG; manifest SHA-256 {hashlib.sha256(manifest.read_bytes()).hexdigest()}")


if __name__ == "__main__":
    main()
