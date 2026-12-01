const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),crypto=require('crypto');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const results=[];
 for(const width of [320,390]) for(const theme of ['light','dark']) for(const lang of ['es','en']) for(const scale of [1,2]) {
  const page=await browser.newPage({viewport:{width,height:width===390?844:700},deviceScaleFactor:1,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:8765/assets/ui/revision-editorial-2026-11-26/sesion-2-v2/revision-v5.html?page=categorias&theme=${theme}&lang=${lang}&state=ready&textScale=${scale}`);
  await page.evaluate(()=>document.fonts.ready);
  const m=await page.evaluate(()=>{
   const tiles=[...document.querySelectorAll('.category-tile')];
   const labels=tiles.map(x=>x.querySelector('.category-origin')?.textContent.trim());
   const imgs=tiles.map(x=>({ok:x.querySelector('img')?.complete&&x.querySelector('img')?.naturalWidth>0,width:x.querySelector('img')?.naturalWidth}));
   const content=document.querySelector('#content');
   const visible=[...document.querySelectorAll('#screen h1,#screen h2,#screen h3,#screen p,#screen span,#screen button,#screen a,#screen input')].filter(x=>x.textContent.trim()&&!x.classList.contains('sr-only'));
   const type=visible.map(x=>parseFloat(getComputedStyle(x).fontSize));
   return {count:tiles.length,labels,imgs,overflow:content.scrollWidth>content.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1,minText:type.length?Math.min(...type):null,categoryNames:tiles.map(x=>x.querySelector('.category-name')?.textContent.trim()),lang:document.documentElement.lang};
  });
  const expected=lang==='en'?'Packaging reference':'Envase de referencia';
  if(errors.length||m.count!==9||m.labels.some(x=>x!==expected)||m.imgs.some(x=>!x.ok)||m.overflow||m.minText<16) throw Error(JSON.stringify({width,theme,lang,scale,errors,m}));
  results.push({width,theme,lang,scale,products:9,imageSizes:[...new Set(m.imgs.map(x=>x.width))],labels:expected,overflow:false,minText:m.minText});
  await page.close();
 }
 await browser.close();const base=path.resolve(__dirname,'..');const hashes={};for(const f of ['revision-v5.html','editorial-v5.css','modules/supplements-v5.js'])hashes[f]=crypto.createHash('sha256').update(fs.readFileSync(path.join(base,f))).digest('hex');const report={status:'PASS V5 matrix',date:'2026-12-01',cases:results.length,sourceHashes:hashes,results};fs.writeFileSync(path.join(__dirname,'categorias-productos-reales-v5-matrix.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exit(1)});
