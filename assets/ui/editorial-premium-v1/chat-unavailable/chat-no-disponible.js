const params=new URLSearchParams(location.search);
const lang=params.get('lang')==='en'?'en':'es';
document.documentElement.lang=lang;
document.body.classList.toggle('dark',params.get('theme')==='dark');
document.body.classList.toggle('compact',params.get('w')==='320');
document.body.classList.toggle('large',params.get('large')==='1');
const copy={
  es:{back:'Atrás',eyebrow:'COACH · MENSAJES',title:'Chat no disponible',lede:'La conversación con tu coach no está disponible en esta versión de Come Feliz.',stateLabel:'ESTADO ACTUAL',stateTitle:'Función no habilitada',detail:'Puedes consultar la información de Servicios sin abrir una conversación.',featureLabel:'Chat con el coach',featureValue:'No disponible',button:'Volver a Servicios',demo:'Vista de diseño: el retorno a Servicios se conecta en la app.'},
  en:{back:'Back',eyebrow:'COACH · MESSAGES',title:'Chat unavailable',lede:'Chat with your coach is not available in this version of Come Feliz.',stateLabel:'CURRENT STATUS',stateTitle:'Feature not enabled',detail:'You can read about Services without opening a conversation.',featureLabel:'Coach chat',featureValue:'Unavailable',button:'Back to Services',demo:'Design preview: the return to Services is connected in the app.'}
}[lang];
for(const [key,id] of Object.entries({back:'backText',eyebrow:'eyebrow',title:'title',lede:'lede',stateLabel:'stateLabel',stateTitle:'stateTitle',detail:'detail',featureLabel:'featureLabel',featureValue:'featureValue',button:'buttonText'}))document.getElementById(id).textContent=copy[key];
document.getElementById('backButton').setAttribute('aria-label',copy.back);
for(const id of ['backButton','servicesButton'])document.getElementById(id).addEventListener('click',()=>{document.getElementById('demoStatus').textContent=copy.demo});
