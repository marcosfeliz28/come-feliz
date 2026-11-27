const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const root=__dirname;
const pages=['coach','servicios','reto','plan','formulario','seguimiento','chat','categorias','spirulina','valeriana','elegibilidad'];
const base=(process.env.REVIEW_BASE||'http://127.0.0.1:8765')+'/assets/ui/revision-editorial-2026-11-26/sesion-2/index.html';
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});const page=await browser.newPage({deviceScaleFactor:2,reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(String(e)));const rows=[];
for(const width of [390,320])for(const theme of ['light','dark'])for(const view of pages)for(const state of ['ready','empty','loading','error',...(view==='chat'?['send_error','off','no_account']:[])]){
 await page.setViewportSize({width,height:width===390?844:700});await page.goto(`${base}?page=${view}&theme=${theme}&state=${state}`);await page.evaluate(()=>document.fonts.ready);
 const measures=await page.evaluate(()=>{
  const text=[...document.querySelectorAll('h1,h2,h3,p,a,button,label,span,li,legend,input,textarea')].filter(x=>x.textContent.trim());
  const below16=text.filter(x=>parseFloat(getComputedStyle(x).fontSize)<16).map(x=>x.textContent.slice(0,40));
  const overflow=[...document.querySelectorAll('#content *')].filter(x=>{let r=x.getBoundingClientRect();return r.width>0&&(r.left < -1||r.right>innerWidth+1)}).map(x=>x.tagName+':'+x.className);
  const smallControls=[...document.querySelectorAll('a,button,input:not([type=radio]):not([type=checkbox]),textarea,summary')].filter(x=>x.getBoundingClientRect().height<48).map(x=>x.textContent.slice(0,30));
  return {below16,overflow,smallControls,missingImages:[...document.images].filter(x=>!x.complete||!x.naturalWidth).map(x=>x.src),fonts:document.fonts.check('16px Plex')&&document.fonts.check('25px Source')};
 });rows.push({view,state,theme,width,...measures});
 const main=state==='ready'&&(width===390||theme==='dark');
 const states=width===390&&view==='chat'&&['empty','loading','send_error'].includes(state);
 if(main||states)await page.screenshot({path:path.join(root,'renders',`${view}-${state}-${width}-${theme}.png`)});
}
for(const theme of ['light','dark'])for(const view of ['plan','spirulina']){
 await page.setViewportSize({width:390,height:844});await page.goto(`${base}?page=${view}&theme=${theme}`);await page.evaluate(()=>document.fonts.ready);await page.locator('#content').evaluate(x=>x.scrollTop=x.scrollHeight);await page.screenshot({path:path.join(root,'renders',`${view}-detalle-390-${theme}.png`)});
}
// Meaningful interactions: selection updates real reference prices; requirements exclude; chat never transmits.
await page.goto(`${base}?page=plan`);await page.getByRole('button',{name:'16 semanas',exact:true}).click();if(await page.locator('#price').innerText()!=='420 USD')throw Error('price mismatch');
await page.goto(`${base}?page=elegibilidad`);for(let i=0;i<5;i++)await page.locator(`input[name=q${i}][value=${i===0?'yes':'no'}]`).check();await page.locator('input[name=consent]').check();await page.getByRole('button',{name:'Comprobar los requisitos',exact:true}).click();if(!await page.getByText('Este producto no es adecuado para ti').count())throw Error('eligibility mismatch');
await page.goto(`${base}?page=chat&state=send_error`);if(await page.locator('#message').inputValue()!=='¿Dónde puedo ver mi plan?')throw Error('lost draft');await page.getByRole('button',{name:'Enviar',exact:true}).click();if(!await page.getByText('Muestra de diseño: no se ha enviado ningún mensaje.').count())throw Error('send simulation mismatch');
await page.goto(`${base}?page=categorias`);await page.locator('#search').fill('valeriana');if(await page.locator('#results h3').innerText()!=='Valeriana')throw Error('search mismatch');
fs.writeFileSync(path.join(root,'verificacion-web.json'),JSON.stringify({timestamp:new Date().toISOString(),browser:'Chromium headless',deviceScaleFactor:2,reducedMotion:'reduce',errors,interactions:'price/eligibility/draft/search PASS',rows},null,2));
console.log(JSON.stringify({cases:rows.length,errors,violations:rows.filter(x=>x.below16.length||x.overflow.length||x.smallControls.length||x.missingImages.length||!x.fonts),renderCount:fs.readdirSync(path.join(root,'renders')).length}));await browser.close();
})();
