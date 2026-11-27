"""Check H5 V7 browser reference against the audited real content, not the app."""
from pathlib import Path
from urllib.parse import urlencode

from playwright.sync_api import sync_playwright

HTML = Path(__file__).with_name('progreso-correccion-v7.html').resolve()
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
EXPECTED = {
    'es': {
        'movement': ('Movimiento', 'Series (7 días)', 'Días con actividad'),
        'empty': 'Aún no hay registros reales',
        'rows': ['Tu mes', 'Tu constancia', 'Hábitos diarios', 'Logros sin báscula',
                 'Suplementos', 'Entrenar', 'Mis rutinas'],
        'error': 'No pudimos leer tu progreso. No se cambió nada.',
        'range': 'Registra tus comidas para ver tu progreso.',
    },
    'en': {
        'movement': ('Movement', 'Sets (7 days)', 'Days with activity'),
        'empty': 'There are no real records yet',
        'rows': ['Your month', 'Your consistency', 'Daily habits', 'Wins beyond the scale',
                 'Supplements', 'Train', 'My routines'],
        'error': 'We couldn’t read your progress. Nothing was changed.',
        'range': 'Log your meals to see your progress.',
    },
}


def main() -> None:
    cases = 0
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, headless=True)
        for width, height in ((390, 844), (320, 700)):
            page = browser.new_page(viewport={'width': width, 'height': height})
            for lang in ('es', 'en'):
                expected = EXPECTED[lang]
                for mode in ('standard', 'advanced'):
                    for state in ('normal', 'error'):
                        for theme in ('light', 'dark'):
                            query = urlencode(dict(w=width, lang=lang, mode=mode, state=state, theme=theme))
                            page.goto(HTML.as_uri() + '?' + query)
                            page.evaluate('document.fonts.ready')
                            measurements = page.evaluate('''() => {
                              const one = s => document.querySelector(s);
                              const all = s => [...document.querySelectorAll(s)];
                              const rows = all('.links .row strong').map(e => e.textContent.trim());
                              const metrics = all('.metric span').map(e => e.textContent.trim());
                              const labels = all('.tab span:last-child').map(e => e.getBoundingClientRect().top);
                              const active = all('.tab').map(e => e.getBoundingClientRect());
                              const controls = all('button').filter(e => e.getClientRects().length && e.getBoundingClientRect().height > 0);
                              const visibleText = all('.card p,.card strong,.card h2,.metric span,.row strong,.tab span:last-child,.more h2')
                                .filter(e => getComputedStyle(e).display !== 'none');
                              return {
                                width: document.documentElement.scrollWidth,
                                image: one('.hero img').complete && one('.hero img').naturalWidth > 0,
                                movement: one('.movement h2').textContent.trim(), metrics,
                                metricValues: all('.metric strong').map(e => e.textContent.trim()),
                                empty: one('.no-records h2').textContent.trim(), rows,
                                advanced: getComputedStyle(one('.tools')).display !== 'none',
                                advancedRows: all('.tools .row').length,
                                locked: getComputedStyle(one('.locked')).display !== 'none',
                                error: getComputedStyle(one('#error')).display !== 'none',
                                errorText: one('#error strong').textContent.trim(),
                                rangeEmpty: getComputedStyle(one('.range-empty')).display !== 'none',
                                rangeText: one('.range-empty p').textContent.trim(),
                                oldLabels: !!one('#mode,.eyebrow') || one('.scroll').innerText.includes('Herramientas') ||
                                  one('.scroll').innerText.includes('Movimiento esta semana') || one('.scroll').innerText.includes('Sin series registradas.'),
                                textMin: Math.min(...visibleText.map(e => parseFloat(getComputedStyle(e).fontSize))),
                                controlsMin: Math.min(...controls.map(e => e.getBoundingClientRect().height)),
                                tabMin: Math.min(...active.map(b => Math.min(b.width,b.height))),
                                tabAlign: Math.max(...labels)-Math.min(...labels),
                              };
                            }''')
                            tag = (width, lang, mode, state, theme)
                            assert measurements['width'] <= width and measurements['image'], (tag, 'shell', measurements)
                            assert measurements['movement'] == expected['movement'][0], (tag, 'movement', measurements)
                            assert measurements['metrics'] == list(expected['movement'][1:]), (tag, 'metrics', measurements)
                            assert measurements['metricValues'] == ['0', '0'], (tag, 'fixture', measurements)
                            assert measurements['empty'] == expected['empty'], (tag, 'empty', measurements)
                            assert measurements['rows'] == expected['rows'], (tag, 'rows', measurements)
                            assert measurements['advanced'] == (mode == 'advanced') and measurements['advancedRows'] == 2, (tag, 'gating', measurements)
                            assert measurements['locked'] == (mode == 'advanced'), (tag, 'locked', measurements)
                            assert measurements['error'] == (state == 'error') and measurements['errorText'] == expected['error'], (tag, 'error', measurements)
                            assert measurements['rangeEmpty'] == (state == 'normal') and measurements['rangeText'] == expected['range'], (tag, 'range empty', measurements)
                            assert not measurements['oldLabels'], (tag, 'invented copy', measurements)
                            assert measurements['textMin'] >= 16 and measurements['controlsMin'] >= 48, (tag, 'type/controls', measurements)
                            assert measurements['tabMin'] >= 48 and measurements['tabAlign'] < 1.1, (tag, 'tabs', measurements)
                            page.locator('#scroll').evaluate('(s) => s.scrollTop = s.scrollHeight')
                            bottom = page.evaluate('''(advanced) => ({end:document.querySelector(advanced ? '.locked' : '.links').getBoundingClientRect().bottom,
                              nav:document.querySelector('.tabs').getBoundingClientRect().top})''', mode == 'advanced')
                            assert bottom['end'] <= bottom['nav'], (tag, 'scroll', bottom)
                            cases += 1
            page.close()
        browser.close()
    print(f'{cases}/32 H5 V7 browser states PASS: exact content, gating, scroll, 16 px, 48 px, aligned tabs')


if __name__ == '__main__':
    main()
