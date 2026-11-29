const fs=require('fs');process.env.PORT=8106;const {open,onboard}=require('./lib');
const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
(async()=>{const out=[];for(const scheme of ['light','dark'])for(const w of [390,320]){const {b,p}=await open(w,844,scheme);await onboard(p);
await p.goto('http://localhost:8106/plans');await p.waitForTimeout(5000);console.log((await p.evaluate(()=>document.body.innerText)).slice(0,100).replace(/\n/g,'|'));
await p.evaluate(axeSrc);const r=await p.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
r.violations.forEach(v=>out.push({scheme,w,id:v.id,impact:v.impact,help:v.help,count:v.nodes.length,t:v.nodes[0].target.join(' '),h:v.nodes[0].html.slice(0,140)}));
console.log(scheme,w,'viol',r.violations.length,'inc',r.incomplete.length);
if(scheme==='light'){const t=await p.evaluate(()=>[...document.querySelectorAll('a[href],button,[role=button],input,[tabindex]:not([tabindex="-1"])')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.width<44||r.height<44)}).map(e=>(e.getAttribute('aria-label')||e.innerText||'').slice(0,30)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)));console.log('targets',t);}
await b.close();}
fs.writeFileSync('plans.json',JSON.stringify(out,null,1));})();
