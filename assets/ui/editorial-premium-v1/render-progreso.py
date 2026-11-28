"""Export the editable Progreso specimen at native CSS size with 2x pixels."""
from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
url = (here / "progreso.html").as_uri()
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    )
    page = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    for theme, label in (("light", "claro"), ("dark", "oscuro")):
        page.goto(f"{url}?w=390&lang=es&mode=standard&state=normal&theme={theme}")
        page.screenshot(path=str(here / f"progreso-{label}-390@2x.png"))
        page.locator("#scroll").evaluate("element => element.scrollTop = 300")
        page.screenshot(path=str(here / f"progreso-{label}-390-inferior@2x.png"))
        print(label, page.evaluate("({width:document.documentElement.scrollWidth,images:[...document.images].map(i=>i.complete&&i.naturalWidth>0),fonts:document.fonts.status})"))
    page.set_viewport_size({"width": 320, "height": 700})
    page.goto(f"{url}?w=320&lang=es&mode=standard&state=normal&theme=light")
    page.screenshot(path=str(here / "progreso-qa-320@2x.png"))
    print("320", page.evaluate("({width:document.documentElement.scrollWidth,client:document.documentElement.clientWidth})"))
    browser.close()
