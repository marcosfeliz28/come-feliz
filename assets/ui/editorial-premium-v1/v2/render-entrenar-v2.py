"""Render local same-origin atlas specimen without modifying the installed asset."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass

root = Path(__file__).resolve().parents[4]
here = Path(__file__).resolve().parent
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/assets/ui/editorial-premium-v1/v2/entrenar-v2.html"
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            args=["--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"],
        )
        for width, height in [(390, 844), (320, 700)]:
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=2)
            for theme, label in [("light", "claro"), ("dark", "oscuro")]:
                page.goto(f"{url}?w={width}&lang=es&theme={theme}", wait_until="domcontentloaded")
                frame = page.frame_locator("#atlas")
                frame.locator("body[data-atlas='ready']").wait_for(timeout=15000)
                page.wait_for_timeout(600)
                page.locator("#scroll").evaluate("el => el.scrollTop = 0")
                assert page.locator("#scroll").evaluate("el => el.scrollTop") == 0
                print(width, theme, page.locator('#atlas').evaluate('el=>el.contentWindow.__previewZoomClicks'))
                assert page.evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth")
                assert page.locator("[data-side='back']").get_attribute("aria-pressed") == "true"
                assert page.locator(".result-row").count() == 8
                assert frame.locator("body").evaluate("el=>getComputedStyle(el).backgroundColor") == ("rgb(28, 48, 38)" if theme=="dark" else "rgb(233, 237, 230)")
                page.screenshot(path=str(here / f"entrenar-v2-{label}-{width}-espalda@2x.png"))
                back_canvas = frame.locator('canvas').screenshot()
                if width == 390:
                    page.locator("#scroll").evaluate("el => el.scrollTop = 430")
                    page.wait_for_timeout(350)
                    page.screenshot(path=str(here / f"entrenar-v2-{label}-{width}-atlas@2x.png"))
                    page.locator("#scroll").evaluate("el => el.scrollTop = 1310")
                    page.screenshot(path=str(here / f"entrenar-v2-{label}-{width}-lista@2x.png"))
                page.locator("[data-side='front']").press("Enter")
                page.wait_for_timeout(400)
                assert page.locator("[data-side='front']").get_attribute("aria-pressed") == "true"
                assert page.locator("[data-side='front']").evaluate("el => document.activeElement === el")
                assert page.locator(".result-row").count() == 6
                assert page.locator("#resultsTitle").inner_text() == "Ejercicios de Pecho"
                assert frame.locator('canvas').screenshot() != back_canvas
                if width == 390:
                    page.locator("#scroll").evaluate("el => el.scrollTop = 430")
                    page.wait_for_timeout(350)
                    page.screenshot(path=str(here / f"entrenar-v2-{label}-{width}-frente@2x.png"))
                page.locator("[data-side='back']").press("Enter")
                assert page.locator(".result-row").count() == 8
            page.close()
        page = browser.new_page(viewport={"width":320,"height":700},device_scale_factor=2)
        page.emulate_media(reduced_motion="reduce")
        page.goto(f"{url}?w=320&lang=en&theme=dark&large=1",wait_until="domcontentloaded")
        frame=page.frame_locator("#atlas")
        frame.locator("body[data-atlas='ready']").wait_for(timeout=15000)
        page.wait_for_timeout(500)
        assert frame.locator("html").get_attribute("lang") == "en"
        assert frame.locator("nav button").first.get_attribute("aria-label") == "Rotate left"
        assert page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
        assert page.evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth")
        nav = page.locator('.tab').evaluate_all("els=>els.map(el=>({name:el.innerText,rect:el.getBoundingClientRect().toJSON()}))")
        assert len(nav)==5 and all(item['rect']['width']>0 for item in nav)
        print('large EN nav', [(item['name'],round(item['rect']['x']),round(item['rect']['width'])) for item in nav])
        page.screenshot(path=str(here / "entrenar-v2-qa-en-320-grande-reducido@2x.png"))
        print("PASS 390/320 ES light/dark; sides Back/Chest, focus, atlas palette; EN 320 reduced motion")
        browser.close()
finally:
    server.shutdown()
