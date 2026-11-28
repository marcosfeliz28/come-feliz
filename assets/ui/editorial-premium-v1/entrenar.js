/* Visual specimen: the app owns routing and the atlas bridge. This page never writes app data. */
const params = new URLSearchParams(location.search);
const lang = params.get('lang') === 'en' ? 'en' : 'es';
const dark = params.get('theme') === 'dark';
const compact = params.get('w') === '320';
document.documentElement.lang = lang;
document.body.classList.toggle('dark', dark);
document.body.classList.toggle('compact', compact);
document.body.classList.toggle('large', params.get('large') === '1');
const copy = {
  es: { eyebrow:'TU CUERPO', title:'Entrenar', intro:'Toca una zona del cuerpo o busca un ejercicio. Cada serie que anotes queda en este teléfono.', searchLabel:'Buscar ejercicio', search:'Busca: «sentadilla»', mode:'Ver por zonas', mapLabel:'MAPA MUSCULAR', pick:'Elige una zona', atlasNote:'El visor muestra Espalda. Gira el modelo con sus controles; la lista ofrece la misma selección accesible.', sides:['Frente','Espalda'], naming:['Zonas sencillas','Músculos'], library:'BIBLIOTECA', results:'Ejercicios de Espalda', preview:'Vista de diseño. Las fichas se abren desde la app.', none:'Esta muestra solo detalla Espalda. La app consulta el catálogo de la zona elegida.', nav:['Hoy','Progreso','Registrar','Coach','Ajustes'], gear:'Sin equipo' },
  en: { eyebrow:'YOUR BODY', title:'Train', intro:'Tap a body area or search for an exercise. Every set you log stays on this phone.', searchLabel:'Search exercises', search:'Search: “squat”', mode:'View by zone', mapLabel:'MUSCLE MAP', pick:'Pick a zone', atlasNote:'The viewer shows Back. Use its controls to rotate; the list offers the same accessible choice.', sides:['Front','Back'], naming:['Simple zones','Muscles'], library:'LIBRARY', results:'Back exercises', preview:'Design preview. Exercise details open in the app.', none:'This sample details Back only. The app queries the chosen area in its catalog.', nav:['Today','Progress','Log','Coach','Settings'], gear:'No equipment' }
}[lang];
for (const id of ['eyebrow','title','intro','searchLabel','mapLabel','mapTitle','atlasNote','resultsLabel','resultsTitle','previewNote','choicesTitle']) {
  const key = ({mapTitle:'pick',resultsLabel:'library',resultsTitle:'results',previewNote:'preview',choicesTitle:'pick'})[id] || id;
  document.getElementById(id).textContent = copy[key];
}
document.getElementById('search').placeholder = copy.search;
document.getElementById('modeButton').textContent = copy.mode;
document.getElementById('atlas').title = lang==='es'?'Atlas muscular 3D existente':'Existing 3D muscle atlas';
document.querySelector('[aria-label="Vista del cuerpo"]').setAttribute('aria-label',lang==='es'?'Vista del cuerpo':'Body side');
document.querySelector('[aria-label="Nombres del mapa"]').setAttribute('aria-label',lang==='es'?'Nombres del mapa':'Map labels');
document.querySelector('nav.tabs').setAttribute('aria-label',lang==='es'?'Secciones':'Sections');
document.querySelectorAll('[data-side]').forEach((b,i)=>b.textContent=copy.sides[i]);
document.querySelectorAll('[data-names]').forEach((b,i)=>b.textContent=copy.naming[i]);
document.querySelectorAll('.tab>span:last-child').forEach((n,i)=>n.textContent=copy.nav[i]);
const ZONES = {front:[['chest','Pecho','Chest'],['shoulders','Hombros','Shoulders'],['arms','Brazos','Arms'],['core','Abdomen','Abs'],['legs','Piernas','Legs'],['calves','Pantorrillas','Calves']],back:[['back','Espalda','Back'],['shoulders','Hombros','Shoulders'],['arms','Brazos','Arms'],['glutes','Glúteos','Glutes'],['legs','Piernas','Legs'],['calves','Pantorrillas','Calves']]};
const MUSCLES = {front:[['deltoids','Deltoides','Deltoids'],['pectorals','Pectorales','Pectorals'],['biceps','Bíceps','Biceps'],['forearms','Antebrazos','Forearms'],['abs','Abdomen (recto abdominal)','Abs (rectus abdominis)'],['obliques','Oblicuos','Obliques'],['quads','Cuádriceps','Quadriceps'],['calves','Pantorrillas','Calves']],back:[['deltoids','Deltoides','Deltoids'],['triceps','Tríceps','Triceps'],['forearms','Antebrazos','Forearms'],['lats','Dorsales','Lats'],['lowerBack','Lumbares','Lower back'],['glutes','Glúteos','Glutes'],['hamstrings','Isquiotibiales','Hamstrings'],['calves','Pantorrillas','Calves']]};
const BACK = [['superman','Superman','Superman','ninguno'],['remo-a-una-mano','Remo a una mano con mancuerna','One-arm dumbbell row','mancuerna'],['remo-inclinado-con-mancuernas','Remo inclinado con mancuernas','Bent-over dumbbell row','mancuerna'],['levantamiento-en-w','Levantamiento de brazos en W','Prone W raise','ninguno'],['jalon-al-pecho-en-maquina','Jalón al pecho en máquina','Machine lat pulldown','maquina'],['remo-en-maquina-con-apoyo','Remo en máquina con apoyo','Chest-supported machine row','maquina'],['remo-con-barra','Remo con barra','Barbell bent-over row','barra'],['dominada-asistida','Dominada asistida en máquina','Machine-assisted pull-up','maquina']];
let side='back', names='zones', selected='back';
const choices = document.getElementById('choices'), rows=document.getElementById('exerciseRows');
function render() {
  const list = names==='zones' ? ZONES[side] : MUSCLES[side];
  choices.replaceChildren(...list.map(([id,es,en])=>{const b=document.createElement('button');b.type='button';b.className='choice'+(selected===id?' selected':'');b.textContent=lang==='es'?es:en;b.setAttribute('aria-pressed',String(selected===id));b.dataset.id=id;b.addEventListener('click',()=>{selected=id;render();choices.querySelector(`[data-id="${id}"]`)?.focus()});return b}));
  const back=selected==='back';
  document.getElementById('resultsTitle').textContent=back?copy.results:selected?(lang==='es'?'Selección: ':'Selection: ')+(list.find(x=>x[0]===selected)?.[lang==='es'?1:2]||''):copy.pick;
  rows.replaceChildren();
  if (!back){const p=document.createElement('p');p.className='empty';p.textContent=copy.none;rows.append(p);return}
  for (const [id,es,en,gear] of [...BACK].sort((a,b)=>a[lang==='es'?1:2].localeCompare(b[lang==='es'?1:2],lang))){const a=document.createElement('button');a.type='button';a.className='result-row';a.dataset.exerciseId=id;a.innerHTML='<span><strong></strong><small></small></span><b aria-hidden="true">›</b>';a.querySelector('strong').textContent=lang==='es'?es:en;a.querySelector('small').textContent=gear==='ninguno'?copy.gear:(gear==='mancuerna'?(lang==='es'?'Mancuerna':'Dumbbell'):gear==='maquina'?(lang==='es'?'Máquina':'Machine'):(lang==='es'?'Barra':'Barbell'));a.addEventListener('click',()=>{document.getElementById('previewNote').textContent=(lang==='es'?'En la app se abre la ficha: ':'The app opens the exercise detail: ')+(lang==='es'?es:en)});rows.append(a)}
}
document.querySelectorAll('[data-side]').forEach(b=>b.addEventListener('click',()=>{
  if (b.dataset.side !== 'back') {
    document.getElementById('atlasNote').textContent = lang==='es'
      ? 'Vista de diseño: el cambio Frente/Espalda se conecta mediante la app. Aquí gira el 3D con sus controles.'
      : 'Design preview: Front/Back switching is connected by the app. Use the 3D controls here.';
    return;
  }
  side='back'; selected='back'; render();
}));
document.querySelectorAll('[data-names]').forEach(b=>b.addEventListener('click',()=>{names=b.dataset.names;selected=null;document.querySelectorAll('[data-names]').forEach(x=>{const yes=x===b;x.classList.toggle('selected',yes);x.setAttribute('aria-pressed',String(yes))});render()}));
document.getElementById('modeButton').addEventListener('click',()=>{document.getElementById('previewNote').textContent=lang==='es'?'En la app, Ver por zonas abre las tarjetas de zona.':'In the app, View by zone opens the zone cards.'});
document.getElementById('search').addEventListener('input',()=>{document.getElementById('previewNote').textContent=lang==='es'?'Vista de diseño: la búsqueda real se conecta en la app.':'Design preview: search is connected in the app.'});
render();
