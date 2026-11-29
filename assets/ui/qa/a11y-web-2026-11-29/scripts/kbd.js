const fs=require('fs');const {open,onboard}=require('./lib');
(async()=>{const out={};const {b,p}=await open(390,844,'light');await onboard(p);
for(const [name,url] of [['Hoy','/'],['/add','/add']]){await p.goto('http://localhost:8105'+url);await p.waitForTimeout(3500);
 await p.evaluate(()=>{document.activeElement&&document.activeElement.blur();});
 const total=await p.evaluate(()=>[...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'}).length);
 const seq=[];const snap=()=>p.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const props=['outlineStyle','outlineWidth','outlineColor','boxShadow','borderColor','backgroundColor','color','textDecorationLine','opacity','transform'];
  const cs=getComputedStyle(e);const on={};props.forEach(k=>on[k]=cs[k]);const r=e.getBoundingClientRect();
  return {tag:e.tagName.toLowerCase(),role:e.getAttribute('role'),label:(e.getAttribute('aria-label')||e.innerText||e.getAttribute('placeholder')||'').trim().replace(/\s+/g,' ').slice(0,40),on,rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],inView:r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};});
 let trap=null,same=0,prev=null;
 for(let i=0;i<90;i++){await p.keyboard.press('Tab');await p.waitForTimeout(80);const s=await snap();
  if(s){ // compare with blurred style
   const off=await p.evaluate(()=>{const e=document.activeElement;e.blur();const cs=getComputedStyle(e);const o={};['outlineStyle','outlineWidth','outlineColor','boxShadow','borderColor','backgroundColor','color','textDecorationLine','opacity','transform'].forEach(k=>o[k]=cs[k]);e.focus();return o;});
   const outline=s.on.outlineStyle!=='none'&&parseFloat(s.on.outlineWidth)>0;
   const changed=Object.keys(off).filter(k=>off[k]!==s.on[k]);
   s.visibleFocus=outline||changed.length>0;s.outline=outline;s.changed=changed;delete s.on;}
  const key=s?JSON.stringify([s.tag,s.label,s.rect]):'BODY';
  if(key===prev){same++;if(same>=2&&!trap)trap={at:i,key};}else same=0;prev=key;seq.push(s?{...s}:{tag:'(body/documento)'});
  if(i>3&&seq.length>3&&!s){break;}}
 // wraparound: did focus leave page (body) -> normal
 const uniq=new Set(seq.map(s=>s.tag==='(body/documento)'?'B':JSON.stringify([s.tag,s.label,s.rect])));
 // shift+tab test
 await p.keyboard.press('Shift+Tab');await p.waitForTimeout(100);
 out[name]={focusableTotal:total,tabsPressed:seq.length,uniqueStops:uniq.size,trap,noVisibleFocus:seq.filter(s=>s.tag!=='(body/documento)'&&!s.visibleFocus).map(s=>`${s.tag} "${s.label}"`),outOfView:seq.filter(s=>s.inView===false).length,seq:seq.map(s=>s.tag==='(body/documento)'?'(salió del documento)':`${s.tag}${s.role?'['+s.role+']':''} "${s.label}" vis=${s.visibleFocus}${s.outline?' outline':''}`)};
 await p.screenshot({path:`kbd-${name.replace('/','')}.png`});
}
fs.writeFileSync('kbd.json',JSON.stringify(out,null,1));await b.close();})();
