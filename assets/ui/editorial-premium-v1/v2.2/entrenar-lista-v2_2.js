/* Editable design specimen. The app owns routing and media loading. */
const params = new URLSearchParams(location.search);
const lang = params.get('lang') === 'en' ? 'en' : 'es';
const dark = params.get('theme') === 'dark';
document.documentElement.lang = lang;
document.body.classList.toggle('dark', dark);
document.body.classList.toggle('compact', params.get('w') === '320');

const DATA = [
  ['flexion-en-el-piso','Flexi\u00f3n en el piso','Push-up','ninguno'],
  ['flexion-inclinada','Flexi\u00f3n inclinada','Incline push-up','ninguno'],
  ['press-de-pecho-en-el-piso','Press de pecho en el piso','Dumbbell floor press','mancuerna'],
  ['press-de-pecho-en-maquina','Press de pecho en m\u00e1quina','Machine chest press','maquina'],
  ['press-plano-con-barra','Press plano con barra','Barbell bench press','barra'],
  ['apertura-en-maquina','Apertura de pecho en m\u00e1quina','Machine chest fly','maquina'],
];
const POSE = {
  'flexion-en-el-piso':['Persona en plancha alta apoyada en manos y puntas de los pies','Person in a high plank supported on hands and toes'],
  'flexion-inclinada':['Persona en plancha inclinada con manos apoyadas en un banco firme','Person in an incline plank with hands supported on a sturdy bench'],
  'press-de-pecho-en-el-piso':['Persona acostada boca arriba en el suelo que eleva dos mancuernas','Person lying on their back on the floor pressing two dumbbells upward'],
  'press-de-pecho-en-maquina':['Persona sentada que empuja los mangos de una m\u00e1quina de pecho hacia delante','Seated person pressing chest machine handles forward'],
  'press-plano-con-barra':['Persona acostada en un banco plano que eleva una barra sobre el pecho','Person lying on a flat bench pressing a barbell above the chest'],
  'apertura-en-maquina':['Persona sentada que acerca los brazos en la m\u00e1quina de aperturas de pecho','Seated person bringing arms together on a chest fly machine'],
};
const ui = lang === 'es'
  ? {eyebrow:'TU CUERPO',section:'ENTRENAR \u00b7 PECHO',title:'Ejercicios de Pecho',intro:'Una imagen del movimiento junto a cada ejercicio. Abre la ficha para conocer sus pasos.',preview:'Muestra visual de la lista. Las fichas se abren en la app.',open:'En la app se abre la ficha: ',gear:{ninguno:'Sin equipo',mancuerna:'Mancuerna',maquina:'M\u00e1quina',barra:'Barra'},nav:['Hoy','Progreso','Registrar','Coach','Ajustes'],missing:'Sin imagen'}
  : {eyebrow:'YOUR BODY',section:'TRAIN \u00b7 CHEST',title:'Chest exercises',intro:'A movement image beside each exercise. Open the detail for its steps.',preview:'List design preview. Exercise details open in the app.',open:'The app opens the exercise detail: ',gear:{ninguno:'No equipment',mancuerna:'Dumbbell',maquina:'Machine',barra:'Barbell'},nav:['Today','Progress','Log','Coach','Settings'],missing:'No image'};
for(const [id,value] of [['eyebrow',ui.eyebrow],['sectionLabel',ui.section],['title',ui.title],['intro',ui.intro],['previewNote',ui.preview]])document.getElementById(id).textContent=value;
document.querySelector('.tabs').setAttribute('aria-label',lang==='es'?'Secciones':'Sections');
document.querySelectorAll('.tab>span:last-child').forEach((el,i)=>el.textContent=ui.nav[i]);
const rows=document.getElementById('exerciseRows');
for(const [id,es,en,gear] of [...DATA].sort((a,b)=>a[lang==='es'?1:2].localeCompare(b[lang==='es'?1:2],lang))){
  const label=lang==='es'?es:en;
  const button=document.createElement('button');button.type='button';button.className='result-row';button.dataset.exerciseId=id;
  const thumb=document.createElement('span');thumb.className='thumb';
  const photo=document.createElement('img');photo.src=`media/${id}.webp`;photo.alt=POSE[id][lang==='es'?0:1];photo.loading='eager';photo.decoding='async';
  photo.addEventListener('error',()=>{thumb.classList.add('empty');photo.remove();thumb.textContent=ui.missing});thumb.append(photo);
  const copy=document.createElement('span');copy.className='copy';
  const name=document.createElement('strong');name.textContent=label;
  const equipment=document.createElement('small');equipment.textContent=ui.gear[gear];
  copy.append(name,equipment);
  const chevron=document.createElement('span');chevron.className='chevron';chevron.ariaHidden='true';chevron.textContent='>';
  button.append(thumb,copy,chevron);
  button.addEventListener('click',()=>document.getElementById('previewNote').textContent=ui.open+label);
  rows.append(button);
}
