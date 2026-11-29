// Captures the Library with the owner's posters (web export served on port 8108 by serve.js).
const {chromium}=require('/opt/node-tools/node_modules/playwright');
const path=require('path');
const OUT=path.resolve(__dirname,'..');
const L={
  es:{locale:'es-ES',nut:'Quiero llevar mi nutrición al día',start:'Empezar',sex:'Mujer',year:'Año de nacimiento',metric:'Kilos y cm',adult:'Tengo 18 años o más',h:'Estatura, cm',w:'Peso actual, kg'},
  en:{locale:'en-US',nut:'I want to keep my nutrition on track',start:'Get started',sex:'Female',year:'Year of birth',metric:'Kilograms & cm',adult:'I am 18 or older',h:'Height, cm',w:'Current weight, kg'},
};
const SHOTS=[
  {lang:'es',w:390,h:844,scheme:'light',tag:'es-390-claro'},
  {lang:'es',w:320,h:700,scheme:'dark',tag:'es-320-oscuro'},
  {lang:'en',w:390,h:844,scheme:'light',tag:'en-390-claro'},
];
const DETAILS=['crunches','childs-pose','push-up'];
async function onboard(p,s){
  if(await p.getByText(s.nut).count()){await p.getByText(s.nut).click();await p.waitForTimeout(500);}
  await p.getByText(s.start,{exact:true}).click();await p.waitForTimeout(500);
  await p.getByText(s.sex,{exact:true}).click();await p.getByLabel(s.year).fill('1990');
  await p.getByText(s.metric,{exact:true}).click();await p.waitForTimeout(200);await p.getByText(s.adult).click();
  await p.getByLabel(s.h).fill('165');await p.getByLabel(s.w).fill('65');
  for(let i=0;i<8;i++){const fin=p.getByText(/^(Siguiente|¡Listo|Empezar|Terminar|Comenzar|Listo|Finalizar|Guardar|Next|Done|Finish|Continue|Save|Get started|Start)/).first();
    const t=await p.evaluate(()=>document.body.innerText);if(/(Hoy|Today)/.test(t)&&/(Ajustes|Settings)/.test(t))break;
    if(await fin.count()===0)break;await fin.click();await p.waitForTimeout(700);}
  await p.waitForTimeout(2000);
}
(async()=>{const b=await chromium.launch();
for(const c of SHOTS){const s=L[c.lang];
  const ctx=await b.newContext({viewport:{width:c.w,height:c.h},deviceScaleFactor:2,locale:s.locale,colorScheme:c.scheme});
  const p=await ctx.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message));
  await p.goto('http://localhost:8108/');await p.waitForTimeout(4000);await onboard(p,s);
  const go=async(url)=>{await p.goto('http://localhost:8108'+url);await p.waitForTimeout(3500);};
  await go('/exercises');
  console.log(c.tag,'url',p.url(),JSON.stringify((await p.evaluate(()=>document.body.innerText)).slice(0,120)));
  // Scroll the 609-entry list down to the 'Flexiones' rows (in Spanish, Flexiones and Flexiones con rodillas apoyadas, two of the 21, sit together).
  const anchor=c.lang==='es'?'Flexiones con rodillas apoyadas':'Knee Push Ups';
  const more=p.getByText(c.lang==='es'?/^Ver \d+ más/:/^Show \d+ more/);
  for(let i=0;i<30&&!(await p.getByText(anchor,{exact:true}).first().isVisible().catch(()=>false));i++){await more.first().click();await p.waitForTimeout(300);}
  await p.getByText(anchor,{exact:true}).first().evaluate(el=>el.scrollIntoView({block:'center'}));await p.waitForTimeout(800);
  await p.screenshot({path:`${OUT}/lista-${c.tag}.png`});
  for(const id of DETAILS){await go('/exercise?id='+id);await p.screenshot({path:`${OUT}/detalle-${id}-${c.tag}.png`});}
  await ctx.close();}
await b.close();})();
