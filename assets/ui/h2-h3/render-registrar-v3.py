"""Capture editable Registrar V3 review states in a fixed browser viewport."""
from __future__ import annotations

import hashlib
from pathlib import Path
from urllib.parse import urlencode

from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
HTML = HERE / "registrar-v3.html"
OUT = HERE / "renders-registrar-v3"
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
STATES = ("diary", "diary_error", "scan_notfound", "voice", "voice_ambiguous")
THEMES = ("light", "dark")


def capture(browser, state: str, theme: str, width: int, position: str) -> Path:
    height = 700 if width == 320 else 844
    name = f"registrar-v3-{state}-{theme}-{width}{'' if position == 'top' else '-' + position}.png"
    path = OUT / name
    query = urlencode({"state": state, "theme": theme, "w": width, "review": position})
    context = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=2)
    page = context.new_page()
    page.goto(HTML.as_uri() + "?" + query, wait_until="load")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(220)
    assert page.locator("main").inner_text().strip(), name
    page.screenshot(path=str(path), animations="disabled")
    context.close()
    with Image.open(path) as image:
        assert image.size == (width * 2, height * 2), (name, image.size)
    return path


def main() -> None:
    OUT.mkdir(exist_ok=True)
    paths: list[Path] = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=str(CHROME), headless=True)
        for state in STATES:
            for theme in THEMES:
                for width in (390, 320):
                    positions = ("top", "middle", "bottom") if width == 320 and state.startswith("diary") else ("top", "bottom")
                    for position in positions:
                        paths.append(capture(browser, state, theme, width, position))
        browser.close()
    if len(paths) != 44:
        raise RuntimeError(f"Expected 44, got {len(paths)}")
    manifest = HERE / "SHA256SUMS-REGISTRAR-V3.txt"
    manifest.write_text("".join(
        f"{hashlib.sha256(path.read_bytes()).hexdigest()}  renders-registrar-v3/{path.name}\n"
        for path in sorted(paths)), encoding="utf-8")
    print(f"Rendered and hashed {len(paths)} PNG")


if __name__ == "__main__":
    main()
