"""Browser checks for static H5 V6 reminders; never requests device permission."""
from pathlib import Path
from urllib.parse import urlencode
from playwright.sync_api import sync_playwright

HTML=Path(__file__).with_name('recordatorios-estados-v6.html').resolve()
EXPECT={
 'es':{'web':'En la web no hay notificaciones','off':'Notificaciones desactivadas','blocked':'Notificaciones bloqueadas','granted':'Notificaciones permitidas'},
 'en':{'web':'There are no notifications on the web','off':'Notifications are off','blocked':'Notifications are blocked','granted':'Notifications allowed'}}

def main()->None:
    count=0
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True)
        for width,height in ((390,844),(320,700)):
            page=browser.new_page(viewport={'width':width,'height':height})
            for state in ('web','off','blocked','granted'):
                for lang in ('es','en'):
                    for theme in ('light','dark'):
                        page.goto(HTML.as_uri()+'?'+urlencode(dict(state=state,lang=lang,theme=theme,w=width)))
                        page.evaluate('document.fonts.ready')
                        x=page.evaluate('''() => {
                          const e=s=>document.querySelector(s), b=s=>e(s).getBoundingClientRect();
                          return {width:document.documentElement.scrollWidth, body:document.body.scrollWidth,
                            title:e('#access-title').textContent,button:getComputedStyle(e('#access-action')).display!=='none',
                            buttonHeight:b('#access-action').height,backHeight:b('.back').height,editHeight:b('#edit-times').height,
                            switches:[...document.querySelectorAll('.switch')].map(n=>({on:n.getAttribute('aria-checked'),h:n.getBoundingClientRect().height})),
                            days:[...document.querySelectorAll('.day')].map(n=>({on:n.getAttribute('aria-pressed'),h:n.getBoundingClientRect().height})),
                            warning:!!e('.row-copy small'),tabs:!!e('.tabs'),
                            minText:Math.min(...[...document.querySelectorAll('p,strong,button,.row-copy span,.row-copy small')].filter(n=>getComputedStyle(n).display!=='none'&&n.textContent.trim().length>0).map(n=>parseFloat(getComputedStyle(n).fontSize)))};
                        }''')
                        assert x['width']<=width and x['body']<=width,(width,state,lang,theme,'horizontal',x)
                        assert x['title']==EXPECT[lang][state],(width,state,lang,theme,'copy',x)
                        assert x['button']==(state in ('off','blocked')),(width,state,lang,theme,'permission action',x)
                        if x['button']:assert x['buttonHeight']>=52,(width,state,lang,theme,'main action',x)
                        assert x['backHeight']>=48 and x['editHeight']>=48 and not x['tabs'],(width,state,lang,theme,'stack',x)
                        assert len(x['switches'])==5 and all(v['h']>=48 for v in x['switches']),(width,state,lang,theme,'switches',x)
                        assert x['switches'][0]['on']==('true' if state in ('web','blocked') else 'false'),(width,state,lang,theme,'saved choice',x)
                        assert len(x['days'])==7 and all(v['h']>=48 for v in x['days']),(width,state,lang,theme,'days',x)
                        assert sum(v['on']=='true' for v in x['days'])==(6 if state in ('web','blocked') else 7),(width,state,lang,theme,'day selection',x)
                        assert x['warning']==(state in ('web','blocked')) and x['minText']>=16,(width,state,lang,theme,'warning/text',x)
                        note=page.locator('#days-note').inner_text()
                        assert ('suenan' not in note.lower() and 'go off' not in note.lower()),(width,state,lang,theme,'neutral days copy',note)
                        page.locator('#scroll').evaluate('(e)=>{e.scrollTop=(e.scrollHeight-e.clientHeight)/2}')
                        middle=page.evaluate('''() => {
                          const box=document.querySelector('#water').getBoundingClientRect();
                          const frame=document.querySelector('#scroll').getBoundingClientRect();
                          return {waterVisible:box.top>=frame.top && box.bottom<=frame.bottom};
                        }''')
                        assert middle['waterVisible'],(width,state,lang,theme,'middle water evidence',middle)
                        page.locator('#scroll').evaluate('(e)=>{e.scrollTop=e.scrollHeight}')
                        bottom=page.evaluate('''() => ({end:document.querySelector('.how').getBoundingClientRect().bottom,
                          viewport:document.querySelector('#scroll').getBoundingClientRect().bottom})''')
                        assert bottom['end']<=bottom['viewport'],(width,state,lang,theme,'bottom',bottom)
                        count+=1
            page.close()
        browser.close()
    print(f'{count}/32 browser states PASS: ES/EN copy, no clipping, actions, saved switches, day chips, middle water, scroll')

if __name__=='__main__':main()
