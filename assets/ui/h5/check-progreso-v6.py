"""Static browser checks for H5 V6 reference, not an app or phone test."""
from pathlib import Path
from urllib.parse import urlencode
from playwright.sync_api import sync_playwright

HTML = Path(__file__).with_name('progreso-correccion-v6.html').resolve()

def main() -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe', headless=True)
        count = 0
        for width, height in ((390,844),(320,700)):
            page = browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
            for mode in ('standard','advanced'):
                for state in ('normal','error'):
                    for theme in ('light','dark'):
                        page.goto(HTML.as_uri()+'?'+urlencode(dict(w=width,mode=mode,state=state,theme=theme)))
                        page.evaluate('document.fonts.ready')
                        m=page.evaluate('''() => {
                          const e=s=>document.querySelector(s), box=s=>e(s).getBoundingClientRect();
                          const tabs=[...document.querySelectorAll('.tab')];
                          const tabY=tabs.map(t=>t.querySelector('span:last-child').getBoundingClientRect().top);
                          return {htmlWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
                            photo:e('.hero img').complete&&e('.hero img').naturalWidth>0,
                            error: getComputedStyle(e('#error')).display!=='none',
                            exact:e('#error').innerText.includes('No pudimos leer tu progreso. No se cambió nada.')&&e('#error button').innerText==='Reintentar',
                            advanced:getComputedStyle(e('.advanced-only')).display!=='none',
                            locked:e('.locked').innerText.includes('Comparar semanas y meses'),
                            bars:e('.bars rect')!==null,
                            tabAligned:Math.max(...tabY)-Math.min(...tabY)<1.1,
                            tabTargets:tabs.every(t=>t.getBoundingClientRect().height>=48&&t.getBoundingClientRect().width>=48),
                            retryHeight:box('#error button').height,
                            modeFont:parseFloat(getComputedStyle(e('#mode')).fontSize),
                            rowCopy:e('.advanced-only').innerText.includes('Cintura, cadera, pecho, brazo, muslo y cuello')&&e('.advanced-only').innerText.includes('Privadas, solo en este teléfono')};
                        }''')
                        assert m['htmlWidth']<=width and m['bodyWidth']<=width, (width,mode,state,theme,'horizontal',m)
                        assert m['photo'] and m['bars'] and m['tabAligned'] and m['tabTargets'], (width,mode,state,theme,'visual shell',m)
                        assert m['error']==(state=='error') and m['exact'] and (state!='error' or m['retryHeight']>=48), (width,mode,state,theme,'error',m)
                        assert m['advanced']==(mode=='advanced') and m['locked'] and m['rowCopy'], (width,mode,state,theme,'gating',m)
                        assert m['modeFont']>=16, (width,mode,state,theme,'text',m)
                        if mode=='advanced':
                            page.locator('#scroll').evaluate('(e)=>{e.scrollTop=e.scrollHeight}')
                            lower=page.evaluate('''() => ({lockedBottom:document.querySelector('.locked').getBoundingClientRect().bottom,
                              navTop:document.querySelector('.tabs').getBoundingClientRect().top})''')
                            assert lower['lockedBottom']<=lower['navTop'], (width,mode,state,theme,'lower scroll',lower)
                        count+=1
            page.close()
        browser.close()
    print(f'{count}/16 browser states PASS: photo, width, exact copy, 48px targets, aligned tabs, gate, lower scroll')

if __name__=='__main__': main()
