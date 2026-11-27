"""Derive editable H5 V7 from the preserved V6 candidate. No external media."""
from pathlib import Path
import json

HERE = Path(__file__).resolve().parent
html = (HERE / 'progreso-correccion-v6.html').read_text(encoding='utf-8')


def replace_once(old: str, new: str) -> None:
    global html
    if html.count(old) != 1:
        raise RuntimeError(f'Expected one source match, found {html.count(old)}: {old[:80]!r}')
    html = html.replace(old, new)


replace_once('Progreso V6', 'Progreso V7')
replace_once('progreso-correccion-v6.css', 'progreso-correccion-v7.css')
replace_once(
    '<div class="heading"><div><h1>Progreso</h1><p>Cada paso cuenta.</p></div><span id="mode" class="mode"></span></div>',
    '<div class="heading"><div><h1>Progreso</h1><p>Cada paso cuenta.</p></div></div>',
)
for label in ('ÚLTIMOS 7 DÍAS', 'TUS REFERENCIAS'):
    replace_once(f'<span class="eyebrow">{label}</span>', '')
replace_once(
    '<section class="card"><span class="eyebrow">ACTIVIDAD</span><h2>Movimiento esta semana</h2><div class="empty compact-empty">Sin series registradas.</div></section>',
    '<section class="card movement"><div class="movement-head"><span class="movement-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="14" cy="4" r="2"/><path d="m11 8 4 2-2 4 4 3m-6-9-3 4-4 1m9 1-3 5-4 2m7-7 5-1"/></svg></span><h2>Movimiento</h2></div><div class="movement-metrics"><div class="metric"><strong>0</strong><span>Series (7 días)</span></div><div class="metric"><strong>0</strong><span>Días con actividad</span></div></div></section>\n    <section class="card no-records"><h2>Aún no hay registros reales</h2><p>Cuando registres tu peso o tus entrenamientos, aquí verás tu progreso real.</p></section>',
)
replace_once(
    '<section class="card"><h2>Más datos de tu progreso</h2><div class="periods"><button class="chosen">7 días</button><button>30 días</button><button>90 días</button></div></section>',
    '<section class="more"><h2>Más datos de tu progreso</h2><div class="periods"><button class="chosen">7 días</button><button>30 días</button><button>90 días</button></div></section>\n    <section class="card range-empty"><span class="range-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 19h16M5 16V9m5 7V5m5 11v-4m5 4V7"/></svg></span><p>Registra tus comidas para ver tu progreso.</p></section>',
)

common_rows = [
    ('Tu mes', 'Días anotados, rachas, hábitos y logros del mes', 'M4 5h16v4H4zM4 10h16M8 2v5m8-5v5'),
    ('Tu constancia', 'Tus hábitos y tus insignias', 'M12 20c4-3 7-6 7-10a7 7 0 0 0-14 0c0 4 3 7 7 10zm-2-10 2 2 3-4'),
    ('Hábitos diarios', 'Sí o no, un toque por día', 'M4 6h3m3 0h10M4 12h3m3 0h10M4 18h3m3 0h10'),
    ('Logros sin báscula', 'Lo que cambia y la báscula no ve', 'M12 3l2 4 4 1-3 3 1 5-4-2-4 2 1-5-3-3 4-1z'),
    ('Suplementos', 'Qué son y qué dice la evidencia', 'M8 3h8v5l3 4v8H5v-8l3-4V3zm0 7h8m-4 4v4m-2-2h4'),
    ('Entrenar', 'Elige con el cuerpo y anota tus series', 'M3 9h3v6H3zm15 0h3v6h-3zM6 12h12'),
    ('Mis rutinas', 'Tus ejercicios, en el orden que elijas', 'M5 4h14v16H5zM8 8h8m-8 4h8m-8 4h5'),
]
items = ''.join(
    f'<div class="row"><span class="row-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="{path}"/></svg></span><div><strong>{title}</strong><p>{hint}</p></div><b aria-hidden="true">›</b></div>'
    for title, hint, path in common_rows
)
replace_once(
    '<section class="card advanced-only"><h2>Herramientas</h2>',
    '<section class="card links">' + items + '</section>\n    <section class="card advanced-only tools">',
)
replace_once("document.querySelector('#mode').textContent=advanced?'AVANZADO':'ESTÁNDAR';", '')

# Values below are the literal ES/EN entries in Claude's i18n at 9cc02a2.
en = {
    'Progreso': 'Progress', 'Cada paso cuenta.': 'Every step counts.',
    'Escena ilustrativa': 'Illustrative scene',
    'No pudimos leer tu progreso. No se cambió nada.': 'We couldn’t read your progress. Nothing was changed.',
    'Reintentar': 'Retry', 'Peso (kg)': 'Weight (kg)',
    'Aún no hay pesos registrados esta semana.': 'No weights logged this week yet.',
    'Registrar peso': 'Log weight', 'Metas': 'Goals',
    'Define tu próxima meta.': 'Set your next goal.', 'Crear meta': 'Create goal',
    'Movimiento': 'Movement', 'Series (7 días)': 'Sets (7 days)',
    'Días con actividad': 'Days with activity',
    'Aún no hay registros reales': 'There are no real records yet',
    'Cuando registres tu peso o tus entrenamientos, aquí verás tu progreso real.':
        'When you log your weight or your workouts, you will see your real progress here.',
    'Más datos de tu progreso': 'More data on your progress',
    'Registra tus comidas para ver tu progreso.': 'Log your meals to see your progress.',
    '7 días': '7 days', '30 días': '30 days', '90 días': '90 days',
    'Tu mes': 'Your month',
    'Días anotados, rachas, hábitos y logros del mes': 'Days logged, streaks, habits and wins this month',
    'Tu constancia': 'Your consistency', 'Tus hábitos y tus insignias': 'Your habits and badges',
    'Hábitos diarios': 'Daily habits', 'Sí o no, un toque por día': 'Yes or no, one tap a day',
    'Logros sin báscula': 'Wins beyond the scale',
    'Lo que cambia y la báscula no ve': 'What changes that the scale doesn’t see',
    'Suplementos': 'Supplements',
    'Qué son y qué dice la evidencia': 'What they are and what the evidence says',
    'Entrenar': 'Train', 'Elige con el cuerpo y anota tus series': 'Pick by body area and log your sets',
    'Mis rutinas': 'My routines',
    'Tus ejercicios, en el orden que elijas': 'Your exercises, in the order you choose',
    'Medidas': 'Measurements',
    'Cintura, cadera, pecho, brazo, muslo y cuello': 'Waist, hip, chest, arm, thigh and neck',
    'Fotos de progreso': 'Progress photos',
    'Privadas, solo en este teléfono': 'Private, only on this phone',
    'Comparar semanas y meses': 'Compare weeks and months',
    'Compara tus promedios con los de antes. Disponible con el plan Básico o superior.':
        'Compare your averages with earlier ones. Available with the Basic plan or higher.',
    'Hoy': 'Today', 'Registrar': 'Log', 'Ajustes': 'Settings', 'Secciones': 'Sections',
    'Hombre trotando por el malecón dominicano, escena ilustrativa':
        'Man jogging along the Dominican seafront, illustrative scene',
}
translate = '''
if (q.get('lang') === 'en') {
  document.documentElement.lang = 'en';
  const tr = TRANSLATIONS;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node; node = walker.nextNode();) {
    const raw = node.nodeValue, key = raw.trim();
    if (Object.hasOwn(tr, key)) node.nodeValue = raw.replace(key, tr[key]);
  }
  for (const el of document.querySelectorAll('[alt],[aria-label]'))
    for (const attr of ['alt', 'aria-label']) {
      const value = el.getAttribute(attr);
      if (value && Object.hasOwn(tr, value)) el.setAttribute(attr, tr[value]);
    }
}
'''.replace('TRANSLATIONS', json.dumps(en, ensure_ascii=False))
replace_once("if(['middle','bottom'].includes(q.get('review')))", translate + "if(['middle','bottom'].includes(q.get('review')))")

(HERE / 'progreso-correccion-v7.html').write_text(html, encoding='utf-8')
css = (HERE / 'progreso-correccion-v6.css').read_text(encoding='utf-8')
css += '''
/* V7: functional hierarchy from progress.tsx; editorial labels remain in the design note. */
.movement-head{display:flex;align-items:center;gap:10px}.movement-icon{width:44px;height:44px;flex:none;display:grid;place-items:center;border-radius:12px;background:var(--soft);color:var(--active)}.movement-icon svg{width:29px;height:29px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.movement-metrics{display:flex;margin-top:17px}.metric{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.metric+.metric{padding-left:16px;border-left:1px solid var(--line)}.metric strong{font:700 26px/1.1 Plex,Arial,sans-serif}.metric span{font-size:16px;line-height:1.3}.no-records{display:flex;flex-direction:column;gap:8px}.no-records p{font-size:16px;line-height:1.4}.more{margin:22px 0 14px}.more h2{font-size:24px}.range-empty{display:flex;align-items:center;gap:14px}.range-empty p{font-size:16px;line-height:1.35}.range-empty-icon{width:42px;height:42px;flex:none;display:grid;place-items:center;color:var(--active)}.range-empty-icon svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}.failure .range-empty{display:none}.links,.tools{padding-top:4px;padding-bottom:5px}.links .row:first-child,.tools .row:first-child{border-top:0;margin-top:0}.row b{font-size:28px}.compact .row{align-items:center}.compact .row-icon{margin-top:0}.compact .metric+.metric{padding-left:10px}.compact .metric span{font-size:16px}.compact .row p{overflow-wrap:anywhere}
'''
(HERE / 'progreso-correccion-v7.css').write_text(css, encoding='utf-8')
print('Wrote editable V7 HTML and CSS')
