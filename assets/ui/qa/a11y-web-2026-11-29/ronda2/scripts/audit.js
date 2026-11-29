// Ronda 2: pantallas que la primera ronda no cubrió. Uso: node audit.js [salida.json]
const fs=require('fs');const {open}=require('./lib');
const axeSrc=fs.readFileSync('/home/user/wt/a11y-scratch/node_modules/axe-core/axe.min.js','utf8');
const B='http://localhost:8111';
const wait=(p,ms)=>p.waitForTimeout(ms);
const go=u=>async p=>{await p.goto(B+u);await wait(p,3500);};
const clickText=async(p,t,o={})=>{await p.getByText(t,o).first().click();await wait(p,700);};
const SEL=`a[href],button,input,select,textarea,[role=button],[role=link],[role=tab],[role=checkbox],[role=radio],[role=switch],[role=menuitem],[tabindex]:not([tabindex="-1"])`;
async function targets(p){return p.evaluate((SEL)=>{const out=[];
const desc=e=>{const t=(e.getAttribute('aria-label')||e.innerText||e.getAttribute('placeholder')||'').trim().replace(/\s+/g,' ').slice(0,40);return `${e.tagName.toLowerCase()}${e.getAttribute('role')?'[role='+e.getAttribute('role')+']':''} "${t}"`;};
document.querySelectorAll(SEL).forEach(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);
if(r.width===0||r.height===0||cs.visibility==='hidden'||cs.display==='none'||e.closest('[aria-hidden=true]'))return;
if(e.tagName==='INPUT'&&e.type==='hidden')return;
if(r.width<44||r.height<44)out.push({d:desc(e),w:Math.round(r.width),h:Math.round(r.height)});});return out;},SEL);}
async function kbd(p,max=40){const seq=[];await p.evaluate(()=>document.activeElement&&document.activeElement.blur());await p.mouse.click(1,1).catch(()=>{});
for(let i=0;i<max;i++){await p.keyboard.press('Tab');const d=await p.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return {d:`${e.tagName.toLowerCase()}${e.getAttribute('role')?'[role='+e.getAttribute('role')+']':''} "${(e.getAttribute('aria-label')||e.innerText||e.getAttribute('placeholder')||'').trim().replace(/\s+/g,' ').slice(0,40)}"`,y:Math.round(r.top),ring:cs.outlineStyle!=='none'&&parseFloat(cs.outlineWidth)>0||cs.boxShadow!=='none'};});
 if(!d)break;seq.push(d);}return seq;}
const res={axe:[],targets:[],kbd:[],errors:[]};
(async()=>{
for(const scheme of ['light','dark'])for(const w of [390,320]){
 const {b,p}=await open(w,844,scheme);
 const runAxe=async(name,url)=>{await p.evaluate(axeSrc);const r=await p.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},resultTypes:['violations','incomplete']}));
  for(const v of r.violations)res.axe.push({kind:'violation',route:name,url,scheme,w,id:v.id,impact:v.impact,help:v.help,count:v.nodes.length,nodes:v.nodes.slice(0,4).map(n=>({t:n.target.join(' '),h:n.html.slice(0,200),s:(n.failureSummary||'').slice(0,200)}))});
  for(const v of r.incomplete)res.axe.push({kind:'incomplete',route:name,url,scheme,w,id:v.id,count:v.nodes.length});
  res.axe.push({kind:'run',route:name,scheme,w,viol:r.violations.length});
  console.log(scheme,w,name,'viol',r.violations.map(v=>v.id+'x'+v.nodes.length).join(',')||0);
  if(scheme==='light'){res.targets.push({route:name,w,items:await targets(p)});}};
 const step=async(name,url,fn)=>{try{await fn(p);await runAxe(name,url);}catch(e){console.log('ERR',name,e.message.slice(0,120));res.errors.push({route:name,scheme,w,msg:e.message.slice(0,200)});}};
 // --- Onboarding (perfil nuevo)
 await step('Onboarding 0 bienvenida','/',async()=>{});
 if(scheme==='light'&&w===390)res.kbd.push({route:'Onboarding 0',seq:await kbd(p)});
 await step('Onboarding 0 con camino','/',async()=>{await clickText(p,'Quiero llevar mi nutrición al día');});
 await step('Onboarding 1 sobre ti','/',async()=>{await clickText(p,'Empezar',{exact:true});await clickText(p,'Mujer',{exact:true});await p.getByLabel('Año de nacimiento').fill('1990');await clickText(p,'Kilos y cm',{exact:true});await clickText(p,'Tengo 18 años o más');await p.getByLabel('Estatura, cm').fill('165');await p.getByLabel('Peso actual, kg').fill('65');});
 if(scheme==='light'&&w===390)res.kbd.push({route:'Onboarding 1',seq:await kbd(p,60)});
 await step('Onboarding 2 actividad','/',async()=>{await clickText(p,/^Siguiente/);});
 await step('Onboarding 3 meta','/',async()=>{await clickText(p,/^Siguiente/);});
 await step('Onboarding 4 resultado','/',async()=>{await clickText(p,/^Siguiente/);});
 for(let i=0;i<4;i++){const t=await p.evaluate(()=>document.body.innerText);if(/Hoy/.test(t)&&/Ajustes/.test(t)&&/Progreso/.test(t))break;const f=p.getByText(/^(Siguiente|¡Listo|Empezar|Terminar|Comenzar|Listo|Finalizar|Guardar|Empezar a usar)/).first();if(await f.count()===0)break;await f.click();await wait(p,800);}
 await wait(p,2500);
 // --- Rutinas
 await step('Rutinas vacía','/routines',go('/routines'));
 await step('Rutina nueva (editar)','/routine-edit',async()=>{await go('/routine-edit')(p);await p.getByLabel('Nombre de la rutina').fill('Piernas en casa');await p.getByLabel('Buscar ejercicio para añadir').fill('sentadilla');await wait(p,1200);});
 let made=false;
 try{const add=p.getByRole('button',{name:/^Añadir|^Agregar/}).first();if(await add.count()){await add.click();await wait(p,600);}else{await p.getByText(/sentadilla/i).nth(1).click();await wait(p,600);}
  await p.getByRole('button',{name:'Guardar rutina'}).click().catch(async()=>{await clickText(p,'Guardar rutina');});await wait(p,1500);made=/Piernas/.test(await p.evaluate(()=>document.body.innerText));}catch(e){console.log('ERR crear rutina',e.message.slice(0,100));}
 console.log('rutina creada',made);
 await step('Rutinas lista','/routines',async()=>{await go('/routines')(p);});
 await step('Rutina editar existente','/routine-edit?id=',async()=>{await go('/routines')(p);await clickText(p,'Editar',{exact:true});});
 await step('Rutina ejecutar','/routine-run',async()=>{await go('/routines')(p);await clickText(p,'Empezar',{exact:true});});
 await step('Rutina resumen','/routine-run (fin)',async()=>{await clickText(p,/^Terminar/);});
 // --- Suplementos con filtro
 await step('Suplementos filtro','/supplements',async()=>{await go('/supplements')(p);await p.locator('[role=button][aria-selected],[role=button]').filter({hasText:/Vitaminas|Minerales|Proteínas|Aminoácidos|Hierbas|Grasas/}).first().click();await wait(p,800);});
 // --- Planes
 await step('/plans (preview)','/plans',go('/plans'));
 if(scheme==='light'&&w===390)res.kbd.push({route:'/plans',seq:await kbd(p,60)});
 await step('Producto guía','/plan-product?kind=guide',go('/plan-product?kind=guide'));
 await step('Producto plan','/plan-product?kind=plan',go('/plan-product?kind=plan'));
 await step('Elegibilidad','/plan-eligibility',go('/plan-eligibility'));
 await step('Guía','/guide',go('/guide'));
 await step('Chat no disponible','/chat',go('/chat'));
 await step('Canjear código','/redeem',go('/redeem'));
 await step('Privacidad','/privacy-info',go('/privacy-info'));
 await step('Ajustes (legal)','/settings',async()=>{await go('/settings')(p);await p.evaluate(()=>window.scrollTo(0,99999));});
 await step('Premium/Coach legal','/premium',go('/premium'));
 await step('Biblioteca lista','/exercises',go('/exercises'));
 await step('Biblioteca detalle','/exercise?id=',async()=>{await go('/exercises')(p);await p.locator('[role=button],a').filter({hasText:/./}).nth(5).click().catch(()=>{});await wait(p,1500);});
 await step('Biblioteca filtro zona','/exercises',async()=>{await go('/exercises')(p);});
 await step('Espalda lista directa','/workout (Espalda)',async()=>{await go('/workout')(p);await clickText(p,'Espalda',{exact:true});await wait(p,1500);});
 await b.close();}
fs.writeFileSync(process.argv[2]||'results.json',JSON.stringify(res,null,1));
})();
