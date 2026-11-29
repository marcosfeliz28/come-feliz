const fs=require('fs');const {open,onboard}=require('./lib');
const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const B='http://localhost:8107';
const go=u=>async p=>{await p.goto(B+u);await p.waitForTimeout(3500);};
const ROUTES=[
['Hoy','/',go('/')],['Registrar','/log',go('/log')],['/add','/add',go('/add')],
['Detalle alimento','/food',async p=>{await go('/add')(p);await p.locator('input').first().fill('arroz');await p.waitForTimeout(2500);await p.getByText(/arroz blanco hervido/i).first().click();await p.waitForTimeout(2500);}],
['Progreso','/progress',go('/progress')],['Entrenar','/workout',go('/workout')],
['Zona Dorsales','/workout#dorsales',async p=>{await go('/workout')(p);await p.getByText('Ver por músculo').first().click();await p.waitForTimeout(800);await p.getByText('Espalda',{exact:true}).first().click();await p.waitForTimeout(500);await p.getByText('Músculos',{exact:true}).first().click();await p.waitForTimeout(600);await p.getByText('Dorsales').first().click();await p.waitForTimeout(1500);}],
['Detalle ejercicio','/exercise?id=ab-wheel-rollout',go('/exercise?id=ab-wheel-rollout')],
['Detalle ejercicio (zona)','/workout-exercise?id=remo-a-una-mano',go('/workout-exercise?id=remo-a-una-mano')],
['Coach','/coach',go('/coach')],['/plans','/plans',async p=>{await go('/plans')(p);await p.waitForTimeout(3000);}],
['Suplementos','/supplements',go('/supplements')],['Espirulina','/supplement?id=spirulina',go('/supplement?id=spirulina')],
['Ajustes','/settings',go('/settings')],
];
const SEL=`a[href],button,input,select,textarea,[role=button],[role=link],[role=tab],[role=checkbox],[role=radio],[role=switch],[role=menuitem],[tabindex]:not([tabindex="-1"])`;
async function targets(p){return p.evaluate((SEL)=>{const out=[];const seen=new Set();
const desc=e=>{const t=(e.getAttribute('aria-label')||e.innerText||e.getAttribute('placeholder')||'').trim().replace(/\s+/g,' ').slice(0,40);return `${e.tagName.toLowerCase()}${e.getAttribute('role')?'[role='+e.getAttribute('role')+']':''} "${t}"`;};
document.querySelectorAll(SEL).forEach(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);
if(r.width===0||r.height===0||cs.visibility==='hidden'||cs.display==='none'||e.closest('[aria-hidden=true]'))return;
if(e.tagName==='INPUT'&&['hidden'].includes(e.type))return;
// ignore if a descendant is the real target (container with tabindex)
if(r.width<44||r.height<44){out.push({d:desc(e),w:Math.round(r.width),h:Math.round(r.height)});}});return out;},SEL);}
(async()=>{const res={axe:[],targets:[],kbd:{}};
for(const scheme of ['light','dark'])for(const w of [390,320]){
 const {b,p}=await open(w,844,scheme);
 // onboarding step 1 on fresh context
 const runAxe=async(name,url)=>{await p.evaluate(axeSrc);const r=await p.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},resultTypes:['violations','incomplete']}));
  for(const v of r.violations)res.axe.push({kind:'violation',route:name,url,scheme,w,id:v.id,impact:v.impact,help:v.help,count:v.nodes.length,nodes:v.nodes.slice(0,3).map(n=>({t:n.target.join(' '),h:n.html.slice(0,160),s:(n.failureSummary||'').slice(0,200)}))});
  for(const v of r.incomplete)res.axe.push({kind:'incomplete',route:name,url,scheme,w,id:v.id,impact:v.impact,help:v.help,count:v.nodes.length,nodes:v.nodes.slice(0,2).map(n=>({t:n.target.join(' '),h:n.html.slice(0,160),s:''}))});
  console.log(scheme,w,name,'viol',r.violations.length,'inc',r.incomplete.length);};
 await runAxe('Onboarding paso 1','/ (sin perfil)');
 await onboard(p);
 for(const [name,url,nav] of ROUTES){try{await nav(p);await runAxe(name,url);
  if(scheme==='light'){const t=await targets(p);res.targets.push({route:name,w,items:t});}}catch(e){console.log('ERR',name,e.message.slice(0,100));res.axe.push({kind:'error',route:name,scheme,w,msg:e.message.slice(0,200)});}}
 await b.close();}
fs.writeFileSync('results.json',JSON.stringify(res,null,1));})();
