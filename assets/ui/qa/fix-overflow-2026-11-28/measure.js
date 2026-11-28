const {open}=require('./lib');
const tag=process.argv[2]; const out=process.argv[3];
const Z=[['MUSC','quads'],['Pecho','pectorals'],['Abdomen','abs'],['Glúteos','glutes']];
(async()=>{
for(const w of [320,390]){
 for(const [card,key] of Z){
  const {b,p}=await open(w,844,'light',2);
  await p.getByText('Movimiento',{exact:true}).first().click();await p.waitForTimeout(1500);
  if(card==='MUSC'){await p.getByText('Ver por músculo',{exact:true}).first().click();await p.waitForTimeout(1000);await p.getByText('Músculos',{exact:true}).first().click();await p.waitForTimeout(800);await p.getByLabel('Cuádriceps',{exact:true}).first().click();}else await p.getByText(card,{exact:true}).first().click();await p.waitForTimeout(2500);
  const m=await p.evaluate(()=>{
    let max=0,worst='';document.querySelectorAll('*').forEach(e=>{if(e.scrollWidth>max){max=e.scrollWidth;worst=e.tagName+' '+(e.innerText||'').slice(0,20)}});
    // text leaving its card: any element whose right edge > innerWidth, or word range outside parent card
    const bad=[];document.querySelectorAll('[aria-label]').forEach(c=>{const r=c.getBoundingClientRect();
      const w=document.createTreeWalker(c,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const rg=document.createRange();rg.selectNodeContents(n);const q=rg.getBoundingClientRect();if(q.width&&(q.right>r.right+0.5||q.left<r.left-0.5))bad.push(n.textContent+' '+Math.round(q.right-r.right))}});
    return {docScrollW:document.documentElement.scrollWidth,inner:innerWidth,maxEl:max,worst,overCard:bad};});
  console.log(tag,w,key,JSON.stringify(m));
  if(out){
   const fs=require('fs');
   // scroll to the exercise list
   await p.evaluate(()=>{const els=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+50&&getComputedStyle(e).overflowY.match(/auto|scroll/));els.forEach(e=>e.scrollTop=e.scrollHeight)});await p.waitForTimeout(600);
   await p.screenshot({path:`${out}/${tag}-${key}-${w}-lista.jpg`,type:'jpeg',quality:60});
  }
  await b.close();
 }}
})();
