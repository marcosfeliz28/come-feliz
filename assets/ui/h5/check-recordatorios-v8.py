"""Static checks of four expanded reminder panels; no app or permission calls."""
from pathlib import Path
from urllib.parse import urlencode
from playwright.sync_api import sync_playwright

HTML = Path(__file__).with_name('recordatorios-estados-v8.html').resolve()
PANELS = ('breakfast', 'water', 'quiet', 'help')
KEY = {
 'es': {'breakfast': 'Hora', 'water': 'Frecuencia', 'quiet': 'Empieza', 'help': 'Se preparan con día y hora'},
 'en': {'breakfast': 'Time', 'water': 'How often', 'quiet': 'Starts', 'help': 'They are set up with a day and time'},
}


def main() -> None:
    count = 0
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe', headless=True)
        for width, height in ((390, 844), (320, 700)):
            page = browser.new_page(viewport={'width': width, 'height': height})
            for panel in PANELS:
                for lang in ('es', 'en'):
                    for theme in ('light', 'dark'):
                        page.goto(HTML.as_uri() + '?' + urlencode(dict(state='granted', extra='planned_one', panel=panel, lang=lang, theme=theme, w=width)))
                        page.evaluate('document.fonts.ready')
                        x = page.evaluate('''() => {
                          const e=s=>document.querySelector(s), active=e('.editor,.how-card');
                          const controls=[...active.querySelectorAll('button')];
                          return {width:document.documentElement.scrollWidth, panel:active.textContent,
                            editor:!!e('.editor'), help:!!e('.how-card'),
                            ncontrols:controls.length, controlMin:controls.length?Math.min(...controls.map(c=>c.getBoundingClientRect().height)):999,
                            textMin:Math.min(...[...active.querySelectorAll('p,strong,span,button')].filter(n=>n.textContent.trim()).map(n=>parseFloat(getComputedStyle(n).fontSize))),
                            back:e('.back').getBoundingClientRect().height,
                            chosen:[...e('#days').querySelectorAll('.day.selected')].map(n=>n.textContent.trim())};
                        }''')
                        tag = (width, panel, lang, theme)
                        assert x['width'] <= width and KEY[lang][panel] in x['panel'], (tag, x)
                        assert x['editor'] == (panel != 'help') and x['help'] == (panel == 'help'), (tag, x)
                        assert x['ncontrols'] == {'breakfast':2,'water':2,'quiet':4,'help':0}[panel], (tag, x)
                        assert x['controlMin'] >= 48 and x['textMin'] >= 16 and x['back'] >= 48, (tag, x)
                        assert len(x['chosen']) == 1, (tag, x)
                        page.locator('#scroll').evaluate('(e)=>e.scrollTop=e.scrollHeight')
                        bottom = page.evaluate('''() => ({end:(document.querySelector('.how-card') || document.querySelector('.how')).getBoundingClientRect().bottom,
                          viewport:document.querySelector('#scroll').getBoundingClientRect().bottom})''')
                        assert bottom['end'] <= bottom['viewport'], (tag, bottom)
                        count += 1
            page.close()
        browser.close()
    print(f'{count}/32 H5 reminders V8 browser states PASS')


if __name__ == '__main__':
    main()
