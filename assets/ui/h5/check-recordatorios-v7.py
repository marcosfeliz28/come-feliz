"""Static browser checks for granted reminder states; no permission or schedule calls."""
from pathlib import Path
from urllib.parse import urlencode
from playwright.sync_api import sync_playwright

HTML = Path(__file__).with_name('recordatorios-estados-v7.html').resolve()
COPY = {
 'es': ['1 recordatorio preparado', '2 recordatorios preparados', 'Por ahora no hay ninguno preparado', 'No se pudieron preparar los avisos.', 'Solo suenan los días marcados.'],
 'en': ['1 reminder set up', '2 reminders set up', 'None is set up right now', 'The reminders couldn’t be set up.', 'They only go off on the marked days.'],
}
STATES = ('planned_one', 'planned_other', 'nothing', 'schedule_error')


def main() -> None:
    count = 0
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe', headless=True)
        for width, height in ((390, 844), (320, 700)):
            page = browser.new_page(viewport={'width': width, 'height': height})
            for extra in STATES:
                for lang in ('es', 'en'):
                    for theme in ('light', 'dark'):
                        page.goto(HTML.as_uri() + '?' + urlencode(dict(state='granted', extra=extra, lang=lang, theme=theme, w=width)))
                        page.evaluate('document.fonts.ready')
                        x = page.evaluate('''() => {
                          const e=s=>document.querySelector(s), box=s=>e(s).getBoundingClientRect();
                          return {width:document.documentElement.scrollWidth,title:e('#access-title').textContent,
                            detail:e('#access-text').textContent,days:e('#days-note').textContent,
                            error:!!e('.schedule-error'),errorText:e('.schedule-error p')?.textContent,
                            retry:e('.schedule-error button')?.textContent,retryHeight:e('.schedule-error button')?.getBoundingClientRect().height,
                            breakfast:e('#meals .switch').getAttribute('aria-checked'),switchHeights:[...document.querySelectorAll('.switch')].map(n=>n.getBoundingClientRect().height),
                            dayHeights:[...document.querySelectorAll('.day')].map(n=>n.getBoundingClientRect().height),
                            back:box('.back').height,edit:box('#edit-times').height,
                            minText:Math.min(...[...document.querySelectorAll('p,strong,button,.row-copy span')].filter(n=>getComputedStyle(n).display!=='none'&&n.textContent.trim()).map(n=>parseFloat(getComputedStyle(n).fontSize)))};
                        }''')
                        tag = (width, extra, lang, theme)
                        assert x['width'] <= width and x['title'] == ('Notificaciones permitidas' if lang == 'es' else 'Notifications allowed'), (tag, x)
                        assert COPY[lang][STATES.index(extra if extra != 'schedule_error' else 'nothing')] in x['detail'], (tag, x)
                        assert x['days'].startswith(COPY[lang][4]), (tag, x)
                        assert x['breakfast'] == 'true' and len(x['switchHeights']) == 5 and min(x['switchHeights']) >= 48, (tag, x)
                        assert len(x['dayHeights']) == 7 and min(x['dayHeights']) >= 48, (tag, x)
                        assert x['back'] >= 48 and x['edit'] >= 48 and x['minText'] >= 16, (tag, x)
                        assert x['error'] == (extra == 'schedule_error'), (tag, x)
                        if x['error']:
                            assert x['errorText'].startswith(COPY[lang][3]) and x['retry'] == ('Reintentar' if lang == 'es' else 'Retry') and x['retryHeight'] >= 48, (tag, x)
                        page.locator('#scroll').evaluate('(e)=>e.scrollTop=e.scrollHeight')
                        bottom = page.evaluate('''() => ({end:document.querySelector('.how').getBoundingClientRect().bottom,
                          viewport:document.querySelector('#scroll').getBoundingClientRect().bottom})''')
                        assert bottom['end'] <= bottom['viewport'], (tag, bottom)
                        count += 1
            page.close()
        browser.close()
    print(f'{count}/32 H5 reminders V7 browser states PASS')


if __name__ == '__main__':
    main()
