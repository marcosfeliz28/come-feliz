"""Render editable chat-unavailable candidate at phone sizes; no app/native claim."""
from pathlib import Path
from urllib.parse import urlencode
from playwright.sync_api import sync_playwright
import json

HERE=Path(__file__).resolve().parent
URL=(HERE/'chat-no-disponible.html').as_uri()
REPORT=[]

with sync_playwright() as playwright:
    browser=playwright.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    variants=[(390,844,'es','light',False),(390,844,'es','dark',False),
              (320,700,'es','light',False),(320,700,'es','dark',False),
              (390,844,'en','light',False),(390,844,'en','dark',False),
              (320,700,'en','light',False),(320,700,'en','dark',False),
              (320,700,'es','light',True),(320,700,'es','dark',True)]
    for width,height,lang,theme,large in variants:
        page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=2,reduced_motion='reduce' if large else 'no-preference')
        query=urlencode({'w':width,'lang':lang,'theme':theme,'large':int(large)})
        page.goto(URL+'?'+query)
        page.evaluate('document.fonts.ready')
        result=page.evaluate('''() => {
          const phone=document.querySelector('.phone'),scroll=document.querySelector('.scroll');
          const foot=document.querySelector('.foot'),button=document.querySelector('.primary');
          return {lang:document.documentElement.lang,fonts:[document.fonts.check('650 43px Source'),document.fonts.check('450 17px Plex')],
            overflow:scroll.scrollWidth>scroll.clientWidth,scrollable:scroll.scrollHeight>scroll.clientHeight,
            touch:Math.round(button.getBoundingClientRect().height),
            footVisible:foot.getBoundingClientRect().bottom<=phone.getBoundingClientRect().bottom+1,
            labels:[document.querySelector('#title').innerText,document.querySelector('#buttonText').innerText],
            status:document.querySelector('#featureValue').innerText};
        }''')
        assert all(result['fonts']) and not result['overflow'] and result['touch']>=52 and result['footVisible'],result
        assert ('Volver a Servicios' if lang=='es' else 'Back to Services') in result['labels'],result
        stem=f'chat-no-disponible-{lang}-{theme}-{width}'+('-letra-grande' if large else '')+'@2x'
        page.screenshot(path=str(HERE/(stem+'.png')))
        if large:
            page.evaluate("document.querySelector('#scroll').scrollTop=document.querySelector('#scroll').scrollHeight")
            page.screenshot(path=str(HERE/(stem+'-fin.png')))
        page.locator('#servicesButton').focus()
        page.keyboard.press('Enter')
        assert 'Services' in page.locator('#demoStatus').inner_text() if lang=='en' else 'Servicios' in page.locator('#demoStatus').inner_text()
        REPORT.append({'width':width,'theme':theme,'lang':lang,'large':large,**result})
        page.close()
    browser.close()
print(json.dumps(REPORT,ensure_ascii=False,indent=2))
