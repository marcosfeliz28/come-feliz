const fs=require('fs');const {open,onboard}=require('./lib');
const B='http://localhost:8105';
const FN=`(function(){
const parse=s=>{const m=s.match(/rgba?\\(([^)]+)\\)/);if(!m)return [0,0,0,0];const a=m[1].split(/[ ,\\/]+/).map(Number);return [a[0],a[1],a[2],a.length>3?a[3]:1];};
const over=(f,b)=>{const a=f[3];return [f[0]*a+b[0]*(1-a),f[1]*a+b[1]*(1-a),f[2]*a+b[2]*(1-a),1];};
const lum=c=>{const l=c.slice(0,3).map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*l[0]+0.7152*l[1]+0.0722*l[2];};
const res=[];const seen=new Set();
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while(n=walker.nextNode()){const txt=n.textContent.trim();if(!txt)continue;const e=n.parentElement;if(!e||e.closest('[aria-hidden=true]'))continue;
const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none')continue;const r=e.getBoundingClientRect();if(r.width===0||r.height===0)continue;if(parseFloat(cs.opacity)===0)continue;
if(/ionicons|material|fontawesome|feather|icon/i.test(cs.fontFamily)&&!/[a-z]{3}/i.test(txt))continue;
let fg=parse(e instanceof SVGElement?cs.fill:cs.color);let op=1;let img=false;let bg=[0,0,0,0];const stack=[];
for(let x=e;x;x=x.parentElement){const s=getComputedStyle(x);op*=parseFloat(s.opacity);if(s.backgroundImage!=='none'){img=true;}stack.push(parse(s.backgroundColor));if(parse(s.backgroundColor)[3]===1&&s.backgroundImage==='none')break;}
let b=[255,255,255,1];for(let i=stack.length-1;i>=0;i--)b=over(stack[i],b);
if(op<0.05)continue;fg[3]*=op;const f=over(fg,b);const L1=lum(f),L2=lum(b);const ratio=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
const size=parseFloat(cs.fontSize);const bold=parseInt(cs.fontWeight)>=700;const large=size>=24||(size>=18.66&&bold);
const need=large?3:4.5;const key=txt.slice(0,30)+cs.color+JSON.stringify(b);if(seen.has(key))continue;seen.add(key);
if(ratio<need)res.push({text:txt.slice(0,40),ratio:Math.round(ratio*100)/100,need,size,img,fg:cs.color,bg:'rgb('+b.slice(0,3).map(Math.round)+')',sel:e.tagName.toLowerCase()+'.'+(e.className||'').toString().split(' ').slice(0,2).join('.')});}
return res;})()`;
const go=u=>async p=>{await p.goto(B+u);await p.waitForTimeout(3500);};
const ROUTES=[['Hoy','/'],['Registrar','/log'],['/add','/add'],['Progreso','/progress'],['Entrenar','/workout'],['Detalle ejercicio','/exercise?id=ab-wheel-rollout'],['Coach','/coach'],['Suplementos','/supplements'],['Espirulina','/supplement?id=spirulina'],['Ajustes','/settings']];
(async()=>{const out=[];for(const scheme of ['light','dark']){const {b,p}=await open(390,844,scheme);
 out.push({scheme,route:'Onboarding paso 1',items:await p.evaluate(FN)});await onboard(p);
 for(const [name,u] of ROUTES){await go(u)(p);out.push({scheme,route:name,items:await p.evaluate(FN)});}
 await p.goto(B+'/add');await p.waitForTimeout(2500);await p.locator('input').first().fill('arroz');await p.waitForTimeout(2500);await p.getByText(/arroz blanco hervido/i).first().click();await p.waitForTimeout(2500);out.push({scheme,route:'Detalle alimento',items:await p.evaluate(FN)});
 await b.close();}
fs.writeFileSync('contrast.json',JSON.stringify(out,null,1));out.forEach(o=>console.log(o.scheme,o.route,o.items.length));})();
