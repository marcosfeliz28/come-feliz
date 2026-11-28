"""Renderiza solo la maqueta estática; no prueba la app."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
URL = (HERE / "registrar-voz-muestra.html").as_uri()
VARIANT = sys.argv[1] if len(sys.argv) > 1 else "1"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe")
    for width in (320, 390):
        for theme in ("light", "dark"):
            for lang in ("es", "en"):
                for large in (0, 1):
                    page = browser.new_page(viewport={"width": width, "height": 700}, device_scale_factor=2)
                    page.goto(f"{URL}?w={width}&theme={theme}&lang={lang}&large={large}&v={VARIANT}")
                    page.evaluate("document.fonts.ready")
                    m = page.evaluate("getMeasures()")
                    prefix = "muestra" if VARIANT == "1" else f"muestra-vector-v{VARIANT}"
                    name = f"{prefix}-{width}-{theme}-{lang}-{'grande' if large else 'normal'}@2x.png"
                    page.screenshot(path=str(HERE / name))
                    print(name, m)
                    page.close()
    browser.close()
