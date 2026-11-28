"""Render the isolated exercise list at phone widths; no atlas or app bridge."""
from pathlib import Path
from urllib.parse import urlencode
from playwright.sync_api import sync_playwright
import json

HERE = Path(__file__).resolve().parent
PAGE = (HERE / "entrenar-lista-v2_2.html").as_uri()
REPORT = []

with sync_playwright() as play:
    browser = play.chromium.launch(executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe")
    for width, height in ((320, 700), (390, 844)):
        for theme in ("light", "dark"):
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=2)
            page.goto(PAGE + "?" + urlencode({"w": width, "theme": theme, "lang": "es"}))
            page.locator(".result-row").first.wait_for()
            page.evaluate("document.fonts.ready")
            page.locator(".result-row img").last.scroll_into_view_if_needed()
            page.evaluate("Promise.all([...document.images].map(img=>img.decode()))")
            page.evaluate("document.querySelector('#scroll').scrollTop=0")
            measurements = page.evaluate("""() => ({
              count:document.querySelectorAll('.result-row').length,
              ids:[...document.querySelectorAll('.result-row')].map(e=>e.dataset.exerciseId),
              images:[...document.querySelectorAll('.result-row img')].map(e=>({ok:e.complete&&e.naturalWidth>0,w:e.naturalWidth,h:e.naturalHeight})),
              overflow:document.querySelector('#scroll').scrollWidth>document.querySelector('#scroll').clientWidth,
              textClipped:[...document.querySelectorAll('.result-row')].some(row=>{
                const a=row.querySelector('.copy').getBoundingClientRect(), b=row.getBoundingClientRect();
                return a.right>b.right-18 || a.left<b.left;
              }),
              navOverlap:(()=>{const r=[...document.querySelectorAll('.tab>span:last-child')].map(e=>e.getBoundingClientRect());return r.some((v,i)=>i<r.length-1&&v.right>r[i+1].left-2)})(),
              fonts:[document.fonts.check('650 38px Source'),document.fonts.check('650 17px Plex')]
            })""")
            assert measurements["count"] == 6 and all(x["ok"] for x in measurements["images"])
            assert not measurements["overflow"] and not measurements["textClipped"] and not measurements["navOverlap"]
            assert all(measurements["fonts"])
            for i, offset in enumerate((0, 480, 960)):
                page.evaluate("(y)=>document.querySelector('#scroll').scrollTop=y", offset)
                path = HERE / f"entrenar-v2_2-{theme}-{width}-lista-{i}@2x.png"
                page.screenshot(path=str(path))
            REPORT.append({"width":width,"theme":theme,**measurements})
            page.close()
    page = browser.new_page(viewport={"width":320,"height":700},device_scale_factor=2,reduced_motion="reduce")
    page.goto(PAGE + "?" + urlencode({"w":320,"theme":"dark","lang":"en"}))
    page.evaluate("Promise.all([...document.images].map(img=>img.decode()))")
    assert page.evaluate("document.querySelector('#scroll').scrollWidth===document.querySelector('#scroll').clientWidth")
    assert not page.evaluate("(()=>{const r=[...document.querySelectorAll('.tab>span:last-child')].map(e=>e.getBoundingClientRect());return r.some((v,i)=>i<r.length-1&&v.right>r[i+1].left-2)})()")
    assert page.locator(".result-row img[alt]").count()==6
    assert page.locator(".result-row img[alt='']").count()==0
    page.locator(".result-row").first.focus()
    page.keyboard.press("Enter")
    assert "opens the exercise detail" in page.locator("#previewNote").inner_text()
    page.screenshot(path=str(HERE / "entrenar-v2_2-dark-320-en-reducido@2x.png"))
    page.close()
    for theme in ("light","dark"):
        page=browser.new_page(viewport={"width":390,"height":1600},device_scale_factor=2)
        page.goto(PAGE + "?" + urlencode({"w":390,"theme":theme,"lang":"es"}))
        page.evaluate("Promise.all([...document.images].map(img=>img.decode()))")
        page.add_style_tag(content=".phone{height:auto!important;overflow:visible!important}.scroll{overflow:visible!important;flex:none!important}.tabs{display:none!important}")
        page.locator(".phone").screenshot(path=str(HERE / f"entrenar-v2_2-revision-6-{theme}@2x.png"))
        page.close()
    browser.close()

print(json.dumps(REPORT, ensure_ascii=False, indent=2))

