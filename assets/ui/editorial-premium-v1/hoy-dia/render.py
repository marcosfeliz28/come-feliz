"""Render the isolated editable Hoy summary module; no app or phone claim."""
from pathlib import Path
from urllib.parse import urlencode
from playwright.sync_api import sync_playwright
import json

HERE=Path(__file__).resolve().parent
URL=(HERE/'tu-dia.html').as_uri()
REPORT=[]
with sync_playwright() as playwright:
    browser=playwright.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    for width in (320,390):
        for theme in ('light','dark'):
            for state,numbers in (('data','on'),('empty','on'),('data','off'),('empty','off')):
                page=browser.new_page(viewport={'width':width,'height':700 if width==320 else 844},device_scale_factor=2,reduced_motion='reduce')
                page.goto(URL+'?'+urlencode({'w':width,'theme':theme,'state':state,'numbers':numbers}))
                page.evaluate('document.fonts.ready')
                check=page.evaluate('''() => {
                  const ring=document.querySelector('#ringButton').getBoundingClientRect();
                  const label=document.querySelector('#registered').getBoundingClientRect();
                  const goal=document.querySelector('#goalButton').getBoundingClientRect();
                  const module=document.querySelector('.module').getBoundingClientRect();
                  return {fonts:[document.fonts.check('650 27px Source'),document.fonts.check('450 17px Plex')],
                    overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,
                    ringSize:Math.round(ring.width),labelBelow:label.top>=ring.bottom,
                    goalBelow:goal.top>=ring.bottom,goalTouch:Math.round(goal.height),
                    macroRows:document.querySelectorAll('.macro-row').length,
                    hidden:document.querySelector('#summary').hidden,
                    empty:!document.querySelector('#emptyMessage').hidden,
                    cardRight:module.right,viewport:innerWidth};
                }''')
                assert all(check['fonts']) and not check['overflow'] and check['cardRight']<=width+1,check
                assert check['macroRows']==3 and (numbers=='off' or check['goalTouch']>=48),check
                if state=='data' and numbers=='on':
                    assert check['labelBelow'] and (width!=320 or check['goalBelow']),check
                    page.locator('#ringButton').focus();page.keyboard.press('Enter')
                    assert page.locator('#ringButton.macro-view').count()==1
                    assert page.locator('.macro-progress').count()==3
                    page.keyboard.press('Enter')
                    assert page.locator('#ringButton.macro-view').count()==0
                if state=='empty' and numbers=='on':
                    assert check['empty'] and page.locator('#ringNumber').inner_text()==''
                    page.locator('#ringButton').click()
                    assert page.locator('#ringButton.macro-view').count()==1
                    page.locator('#ringButton').click()
                if numbers=='off':
                    assert check['hidden'] and page.locator('#wordsMessage').is_visible()
                    assert page.locator('.words-ring').bounding_box()['width']==148
                    assert page.locator('#goalButton').is_hidden()
                    assert (page.locator('#wordsMessage.empty').count()==1)==(state=='empty')
                suffix=('sin-numeros-vacio' if state=='empty' else 'sin-numeros') if numbers=='off' else state
                page.screenshot(path=str(HERE/f'tu-dia-{suffix}-{theme}-{width}@2x.png'),full_page=True)
                REPORT.append({'width':width,'theme':theme,'state':state,'numbers':numbers,**check})
                page.close()
    for theme in ('light','dark'):
        page=browser.new_page(viewport={'width':320,'height':700},device_scale_factor=2,reduced_motion='reduce')
        page.goto(URL+'?'+urlencode({'w':320,'theme':theme,'state':'data','large':1}))
        page.evaluate('document.fonts.ready')
        assert page.evaluate('document.documentElement.scrollWidth===document.documentElement.clientWidth')
        page.screenshot(path=str(HERE/f'tu-dia-datos-letra-grande-{theme}-320@2x.png'),full_page=True)
        page.close()
    page=browser.new_page(viewport={'width':320,'height':700},device_scale_factor=2,reduced_motion='reduce')
    page.goto(URL+'?'+urlencode({'w':320,'theme':'light','state':'data','lang':'en'}))
    assert 'of 120 grams' in page.locator('.macro-row').first.get_attribute('aria-label')
    assert page.locator('#moduleTitle').inner_text()=='Your day at a glance'
    page.close()
    browser.close()
print(json.dumps(REPORT,ensure_ascii=False,indent=2))
