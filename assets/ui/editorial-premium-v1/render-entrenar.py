"""Render the editable Entrenar specimen with the existing 3D atlas, at 2x."""
from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
url = (here / "entrenar.html").as_uri()
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        args=["--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"],
    )
    page = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    for theme, label in (("light", "claro"), ("dark", "oscuro")):
        page.goto(f"{url}?w=390&lang=es&theme={theme}", wait_until="domcontentloaded")
        page.frame_locator("#atlas").locator("body[data-atlas='ready']").wait_for(timeout=15000)
        page.screenshot(path=str(here / f"entrenar-{label}-390@2x.png"))
        page.locator("#scroll").evaluate("el => el.scrollTop = 370")
        page.wait_for_timeout(400)
        page.screenshot(path=str(here / f"entrenar-{label}-390-mapa@2x.png"))
        page.locator("#scroll").evaluate("el => el.scrollTop = 870")
        page.wait_for_timeout(400)
        page.screenshot(path=str(here / f"entrenar-{label}-390-lista@2x.png"))
        page.locator("#scroll").evaluate("el => el.scrollTop = 1250")
        page.screenshot(path=str(here / f"entrenar-{label}-390-lista-final@2x.png"))
        print(label, page.evaluate("({width:document.documentElement.scrollWidth,atlasAccess:(()=>{try{return document.getElementById('atlas').contentWindow.document.body.dataset.atlas}catch(e){return e.name}})()})"))
        page.locator(".choice[data-id='glutes']").press("Enter")
        assert page.locator(".choice[data-id='glutes']").get_attribute("aria-pressed") == "true"
        assert page.locator(".choice[data-id='glutes']").evaluate("el => document.activeElement === el")
        page.locator(".choice[data-id='back']").press("Enter")
        assert page.locator(".choice[data-id='back']").get_attribute("aria-pressed") == "true"
        assert page.locator(".result-row").count() == 8
        page.locator("[data-side='front']").press("Enter")
        assert page.locator("[data-side='back']").get_attribute("aria-pressed") == "true"
        assert page.locator(".result-row").count() == 8
        assert page.locator("#atlasNote").get_attribute("aria-live") == "polite"
        page.frame_locator("#atlas").locator("nav button").first.press("Enter")
        assert page.frame_locator("#atlas").locator("body").get_attribute("data-atlas") == "ready"
    page.set_viewport_size({"width": 320, "height": 700})
    page.goto(f"{url}?w=320&lang=es&theme=light", wait_until="domcontentloaded")
    page.frame_locator("#atlas").locator("body[data-atlas='ready']").wait_for(timeout=15000)
    print("320", page.evaluate("({width:document.documentElement.scrollWidth,client:document.documentElement.clientWidth})"))
    page.screenshot(path=str(here / "entrenar-qa-320@2x.png"))
    page.goto(f"{url}?w=320&lang=es&theme=dark", wait_until="domcontentloaded")
    page.frame_locator("#atlas").locator("body[data-atlas='ready']").wait_for(timeout=15000)
    assert page.evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth")
    page.screenshot(path=str(here / "entrenar-qa-320-oscuro@2x.png"))
    page.goto(f"{url}?w=320&lang=es&theme=light&large=1", wait_until="domcontentloaded")
    page.frame_locator("#atlas").locator("body[data-atlas='ready']").wait_for(timeout=15000)
    page.screenshot(path=str(here / "entrenar-qa-320-cabecera-grande@2x.png"))
    print("320 large", page.evaluate("({width:document.documentElement.scrollWidth,client:document.documentElement.clientWidth})"))
    page.emulate_media(reduced_motion="reduce")
    print("reduced motion", page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"))
    page.goto(f"{url}?w=320&lang=en&theme=dark", wait_until="domcontentloaded")
    page.frame_locator("#atlas").locator("body[data-atlas='ready']").wait_for(timeout=15000)
    assert page.locator("#resultsTitle").inner_text() == "Back exercises"
    assert page.locator(".result-row").count() == 8
    print("320 EN", page.evaluate("({width:document.documentElement.scrollWidth,client:document.documentElement.clientWidth})"))
    page.screenshot(path=str(here / "entrenar-qa-en-320@2x.png"))
    browser.close()
