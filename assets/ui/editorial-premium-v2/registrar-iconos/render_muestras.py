from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
URL = (ROOT / "registrar-iconos-muestras.html").as_uri()

CASES = []
for width in (320, 390):
    for theme in ("light", "dark"):
        CASES.append((width, theme, "es", False))
CASES += [(390, "light", "en", False), (390, "dark", "en", False)]
CASES += [(320, "light", "es", True), (320, "dark", "es", True)]

with sync_playwright() as p:
    browser = p.chromium.launch(
        headless=True,
        executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    )
    for width, theme, lang, large in CASES:
        page = browser.new_page(viewport={"width": width, "height": 700}, device_scale_factor=2)
        page.goto(f"{URL}?theme={theme}&lang={lang}&large={1 if large else 0}")
        page.wait_for_function("document.fonts.status === 'loaded'")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        font_status = page.evaluate("({source:document.fonts.check('16px \\\"Source\\\"'),plex:document.fonts.check('16px \\\"Plex\\\"'),faces:[...document.fonts].map(f=>({family:f.family,status:f.status}))})")
        loaded = {(face["family"], face["status"]) for face in font_status["faces"]}
        assert ("Source", "loaded") in loaded and ("Plex", "loaded") in loaded, font_status
        assert page.evaluate("Math.min(...[...document.querySelectorAll('button')].map(e => e.getBoundingClientRect().height)) >= 48")
        if not large:
            assert page.evaluate("document.querySelector('.start').getBoundingClientRect().top < 700")
        suffix = "-large" if large else ""
        page.screenshot(path=ROOT / f"muestra-{width}-{theme}-{lang}{suffix}@2x.png", full_page=True)
        page.close()
    browser.close()
