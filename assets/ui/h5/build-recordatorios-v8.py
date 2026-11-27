"""Editable candidates for the remaining expanded reminders controls."""
from pathlib import Path
import json

here = Path(__file__).resolve().parent
html = (here / 'recordatorios-estados-v7.html').read_text(encoding='utf-8')
html = html.replace('Recordatorios V7', 'Recordatorios V8').replace('recordatorios-estados-v7.css', 'recordatorios-estados-v8.css')
copy = {
 'es': {
  'time': 'Hora', 'frequency': 'Frecuencia', 'every2': 'Cada 2 horas', 'every3': 'Cada 3 horas',
  'waterStops': 'Dejan de sonar el día que llegas a tu meta de agua.',
  'starts': 'Empieza', 'ends': 'Termina', 'quietHint': 'En ese horario no suena ningún recordatorio.',
  'how': [
   'Se preparan con día y hora para los próximos 10 días (el agua, para 4) y se vuelven a preparar cada vez que abres la app o anotas algo.',
   'Si ya anotaste esa comida, ese día no suena. El agua deja de sonar cuando llegas a tu meta del día.',
   'Usan la hora de America/Santo Domingo. Si viajas o cambia la hora, se ajustan la próxima vez que abras la app.',
   'Si pasas varios días sin abrir la app, dejan de sonar hasta que vuelvas a abrirla.',
   'El teléfono puede retrasar o agrupar avisos, por ejemplo para ahorrar batería.',
  ],
 },
 'en': {
  'time': 'Time', 'frequency': 'How often', 'every2': 'Every 2 hours', 'every3': 'Every 3 hours',
  'waterStops': 'They stop on days you reach your water goal.',
  'starts': 'Starts', 'ends': 'Ends', 'quietHint': 'No reminder goes off during that time.',
  'how': [
   'They are set up with a day and time for the next 10 days (water, for 4) and set up again each time you open the app or log something.',
   'If you already logged that meal, it doesn’t go off that day. Water stops once you reach the day’s goal.',
   'They use the time in America/Santo Domingo. If you travel or the clocks change, they adjust the next time you open the app.',
   'If you go several days without opening the app, they stop until you open it again.',
   'Your phone may delay or group notifications, for example to save battery.',
  ],
 },
}
script = '''<script>
const panel = ['breakfast','water','quiet','help'].includes(q.get('panel')) ? q.get('panel') : 'breakfast';
const pcopy = PCOPY[lang];
function step(label,value,kind){
 const row=document.createElement('div');row.className='stepper';
 const name=document.createElement('strong');name.textContent=label;
 const stem=kind==='breakfast'?(lang==='es'?'Desayuno':'Breakfast'):label;
 const minutes=kind==='breakfast'?'15':'30';
 const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.setAttribute('aria-label',stem+': '+minutes+' '+(lang==='es'?'minutos antes':'minutes earlier'));
 const val=document.createElement('span');val.textContent=value;
 const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.setAttribute('aria-label',stem+': '+minutes+' '+(lang==='es'?'minutos después':'minutes later'));
 row.append(name,minus,val,plus);return row;
}
function editor(target){const box=document.createElement('div');box.className='editor';target.append(box);return box;}
if(panel==='breakfast'){
 const box=editor(document.querySelector('#meals'));box.append(step(pcopy.time,'08:00','breakfast'));
 document.querySelector('#meals .row').after(box);
 document.querySelector('#meals .chevron').textContent='⌃';
}
if(panel==='water'){
 const box=editor(document.querySelector('#water'));
 const label=document.createElement('strong');label.textContent=pcopy.frequency;box.append(label);
 const chips=document.createElement('div');chips.className='frequency';
 for(const [text,on] of [[pcopy.every2,true],[pcopy.every3,false]]){
  const button=document.createElement('button');button.type='button';button.className=on?'chosen':'';button.textContent=text;button.setAttribute('aria-pressed',on?'true':'false');chips.append(button);
 }
 box.append(chips);const note=document.createElement('p');note.textContent=pcopy.waterStops;box.append(note);
 document.querySelector('#water .chevron').textContent='⌃';
}
if(panel==='quiet'){
 const quietSwitch=document.querySelector('#quiet .switch');quietSwitch.classList.add('on');quietSwitch.setAttribute('aria-checked','true');
 const box=editor(document.querySelector('#quiet'));box.append(step(pcopy.starts,'22:00','quiet'),step(pcopy.ends,'07:00','quiet'));
 const note=document.createElement('p');note.textContent=pcopy.quietHint;box.append(note);
 document.querySelector('#quiet .chevron').textContent='⌃';
}
if(panel==='help'){
 document.querySelector('#how').setAttribute('aria-expanded','true');
 const card=document.createElement('section');card.className='card how-card';
 for(const line of pcopy.how){const row=document.createElement('p');row.textContent='• '+line;card.append(row);}
 document.querySelector('#how').after(card);
}
</script>'''.replace('PCOPY', json.dumps(copy, ensure_ascii=True))
html = html.replace('</body></html>', script + '\n</body></html>')
(here / 'recordatorios-estados-v8.html').write_text(html, encoding='utf-8')
css = (here / 'recordatorios-estados-v7.css').read_text(encoding='utf-8')
css += '''\n.editor{margin:0 0 10px 52px;padding:14px 0 0;border-top:1px solid var(--line);display:grid;gap:11px;min-width:0}
.editor>strong{font-size:16px}.editor p{color:var(--muted);font-size:16px}
.stepper{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.stepper strong{flex:1;min-width:62px;font-size:16px}.stepper span{font-size:17px;font-weight:700;min-width:52px;text-align:center}
.stepper button,.frequency button{min-width:48px;min-height:48px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:700 18px Plex,Arial,sans-serif}
.frequency{display:flex;flex-wrap:wrap;gap:8px}.frequency button{font-size:16px;padding:5px 10px}.frequency .chosen{background:var(--button);color:var(--button-ink);border-color:var(--button)}
.how-card{padding:16px;display:grid;gap:12px}.how-card p{font-size:16px;color:var(--muted);line-height:1.45}.compact .editor{margin-left:46px}.compact .stepper strong{flex-basis:100%}
.how:after{content:'⌃'}
'''
(here / 'recordatorios-estados-v8.css').write_text(css, encoding='utf-8')
print('H5 Recordatorios V8 editable source built')
