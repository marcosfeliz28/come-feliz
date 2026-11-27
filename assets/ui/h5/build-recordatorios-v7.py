"""Extend preserved V6 with four real permission/scheduling states; no app actions."""
from pathlib import Path
import json

here = Path(__file__).resolve().parent
source = (here / 'recordatorios-estados-v6.html').read_text(encoding='utf-8')
source = source.replace('Recordatorios V6', 'Recordatorios V7').replace('recordatorios-estados-v6.css', 'recordatorios-estados-v7.css')
copy = {
    'es': {
        'days_all': 'Suenan todos los días. Toca un día para quitarlo.',
        'days_some': 'Solo suenan los días marcados. Siempre queda al menos uno.',
        'planned_one': '1 recordatorio preparado para los próximos días.',
        'planned_other': '2 recordatorios preparados para los próximos días.',
        'nothing': 'Por ahora no hay ninguno preparado: revisa los días y el horario de descanso.',
        'error': 'No se pudieron preparar los avisos. Tus horarios están guardados.',
        'retry': 'Reintentar',
    },
    'en': {
        'days_all': 'They go off every day. Tap a day to remove it.',
        'days_some': 'They only go off on the marked days. At least one always stays.',
        'planned_one': '1 reminder set up for the next few days.',
        'planned_other': '2 reminders set up for the next few days.',
        'nothing': 'None is set up right now: check the days and your rest time.',
        'error': 'The reminders couldn’t be set up. Your times are saved.',
        'retry': 'Retry',
    },
}
script = '''<script>
// Static fixtures checked against reminders.tsx. Buttons are design references only.
const extra = ['planned_one','planned_other','nothing','schedule_error'].includes(q.get('extra')) ? q.get('extra') : 'nothing';
const detail = DETAIL[lang];
// Frozen fixture: Saturday 2026-11-28 09:00 local. Monday yields two days
// within the 10-day meal horizon; Wednesday yields one. No personal data.
const chosenDay = extra === 'planned_other' ? 0 : 2;
document.body.dataset.fixtureNow = '2026-11-28T09:00:00';
document.body.dataset.fixtureLoggedMeal = extra === 'nothing' ? '2026-12-02:breakfast' : '';
document.body.dataset.fixturePlannedCount = extra === 'schedule_error' ? 'null' : extra === 'nothing' ? '0' : extra === 'planned_one' ? '1' : '2';
document.querySelectorAll('.day').forEach((day,i) => {
  day.classList.toggle('selected',i === chosenDay);
  day.setAttribute('aria-pressed',i === chosenDay ? 'true' : 'false');
});
const selected = [...document.querySelectorAll('.day')].filter(x => x.classList.contains('selected')).length;
document.querySelector('#days-note').textContent = selected === 7 ? detail.days_all : detail.days_some;
const breakfast = document.querySelector('#meals .switch');
breakfast.classList.add('on'); breakfast.setAttribute('aria-checked','true');
const accessText = document.querySelector('#access-text');
accessText.textContent = detail[extra === 'schedule_error' ? 'nothing' : extra];
if (extra === 'schedule_error') {
  const note = document.createElement('section'); note.className='schedule-error'; note.setAttribute('role','alert');
  const mark = document.createElement('span'); mark.className='schedule-error-icon'; mark.setAttribute('aria-hidden','true'); mark.textContent='!';
  const body = document.createElement('div');
  const message = document.createElement('p'); message.textContent=detail.error;
  const action = document.createElement('button'); action.type='button'; action.textContent=detail.retry;
  body.append(message,action); note.append(mark,body); document.querySelector('#access').after(note);
}
</script>'''.replace('DETAIL', json.dumps(copy, ensure_ascii=True))
source = source.replace('</body></html>', script + '\n</body></html>')
(here / 'recordatorios-estados-v7.html').write_text(source, encoding='utf-8')
css = (here / 'recordatorios-estados-v6.css').read_text(encoding='utf-8')
css += '''\n.schedule-error{display:flex;gap:12px;align-items:flex-start;margin:-4px 0 20px;padding:15px;border:1px solid var(--accent);border-radius:16px;background:var(--surface)}
.schedule-error-icon{display:grid;place-items:center;flex:none;width:28px;height:28px;border:2px solid var(--accent);border-radius:50%;color:var(--accent);font-weight:800}
.schedule-error p{font-size:16px;line-height:1.35}.schedule-error button{min-height:48px;margin-top:10px;padding:0 16px;border:1px solid var(--button);border-radius:12px;background:var(--button);color:var(--button-ink);font:650 16px Plex,Arial,sans-serif}
'''
(here / 'recordatorios-estados-v7.css').write_text(css, encoding='utf-8')
print('H5 Recordatorios V7 editable source built')
