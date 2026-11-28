/* Standalone editorial specimen. Routing and media loading belong to the app. */
const params = new URLSearchParams(location.search);
const lang = params.get('lang') === 'en' ? 'en' : 'es';
const dark = params.get('theme') === 'dark';
document.documentElement.lang = lang;
document.body.classList.toggle('dark', dark);
document.body.classList.toggle('compact', params.get('w') === '320');
const DATA = [
  ['superman','Superman','Superman','ninguno'],
  ['remo-a-una-mano','Remo a una mano con mancuerna','One-arm dumbbell row','mancuerna'],
  ['remo-inclinado-con-mancuernas','Remo inclinado con mancuernas','Bent-over dumbbell row','mancuerna'],
  ['levantamiento-en-w','Levantamiento de brazos en W','Prone W raise','ninguno'],
  ['jalon-al-pecho-en-maquina','Jalón al pecho en máquina','Machine lat pulldown','maquina'],
  ['remo-en-maquina-con-apoyo','Remo en máquina con apoyo','Chest-supported machine row','maquina'],
  ['remo-con-barra','Remo con barra','Barbell bent-over row','barra'],
  ['dominada-asistida','Dominada asistida en máquina','Machine-assisted pull-up','maquina'],
];
const POSE = {
  'superman':['Persona boca abajo con brazos y piernas extendidos y elevados sobre una colchoneta','Person lying face down with arms and legs extended and raised above a mat'],
  'remo-a-una-mano':['Persona apoyada en banco, remando una mancuerna con la mano libre','Person supported on a bench, rowing one dumbbell with the free hand'],
  'remo-inclinado-con-mancuernas':['Persona inclinada hacia delante, remando dos mancuernas','Person bent forward, rowing two dumbbells'],
  'levantamiento-en-w':['Persona boca abajo que eleva los brazos formando una W','Person lying face down, raising both arms in a W shape'],
  'jalon-al-pecho-en-maquina':['Persona sentada que baja la barra de una máquina hacia el pecho','Seated person pulling a machine bar down toward the chest'],
  'remo-en-maquina-con-apoyo':['Persona sentada con el pecho apoyado que rema en una máquina','Seated person with chest support, rowing on a machine'],
  'remo-con-barra':['Persona inclinada hacia delante que rema una barra','Person bent forward rowing a barbell'],
  'dominada-asistida':['Persona con rodillas en plataforma asistida que se eleva sujetando barras altas','Person with knees on an assisted platform pulling up on overhead handles'],
};
const ui = lang === 'es'
  ? {eyebrow:'TU CUERPO',section:'ENTRENAR · ESPALDA',title:'Ejercicios de Espalda',intro:'Una imagen del movimiento junto a cada ejercicio. Abre la ficha para conocer sus pasos.',preview:'Muestra visual de la lista. Las fichas se abren en la app.',open:'En la app se abre la ficha: ',gear:{ninguno:'Sin equipo',mancuerna:'Mancuerna',maquina:'Máquina',barra:'Barra'},nav:['Hoy','Progreso','Registrar','Coach','Ajustes'],missing:'Sin imagen'}
  : {eyebrow:'YOUR BODY',section:'TRAIN · BACK',title:'Back exercises',intro:'A movement image beside each exercise. Open the detail for its steps.',preview:'List design preview. Exercise details open in the app.',open:'The app opens the exercise detail: ',gear:{ninguno:'No equipment',mancuerna:'Dumbbell',maquina:'Machine',barra:'Barbell'},nav:['Today','Progress','Log','Coach','Settings'],missing:'No image'};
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
  const chevron=document.createElement('span');chevron.className='chevron';chevron.ariaHidden='true';chevron.textContent='›';
  button.append(thumb,copy,chevron);
  button.addEventListener('click',()=>document.getElementById('previewNote').textContent=ui.open+label);
  rows.append(button);
}
