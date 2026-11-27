/* One digital proof, separately reviewed before any next visual export. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),id='familia-categorias-prueba-vectorial';
const preflight=require('./assert-preflight.cjs')(id);
const printFonts=require('./print-fonts.cjs')();
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:794,height:1123},reducedMotion:'reduce'});
 const url='http://127.0.0.1:8765/assets/ui/revision-editorial-2026-11-26/sesion-2-v2/';
 const cats=[['proteinas','Proteínas'],['aminoacidos','Aminoácidos'],['vitaminas','Vitaminas'],['minerales','Minerales'],['acidos-grasos','Ácidos grasos'],['rendimiento','Rendimiento'],['plantas','Plantas'],['probioticos','Probióticos'],['otros','Otros']];
 await p.goto(url+'index.html?page=coach&theme=light&lang=es'); // Keep the HTTP origin for local font requests.
 await p.setContent(`<!doctype html><html lang="es"><meta charset="utf-8"><title>Come Feliz · nueve categorías</title><style>${printFonts.css}@page{size:A4;margin:16mm}*{box-sizing:border-box}body{width:178mm;margin:0;font:12pt/1.35 CFPrintSans,sans-serif;color:#183e33}h1{font:650 25pt/1.1 CFPrintSerif,serif;margin:0 0 4mm}p{margin:0 0 5mm}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5mm}figure{margin:0;break-inside:avoid}img{display:block;width:100%;aspect-ratio:1;border-radius:3mm}figcaption{font-weight:550;margin-top:2mm}footer{font-size:12pt;margin-top:5mm;padding-top:3mm;border-top:.3mm solid #827564}</style><h1>Come Feliz · nueve categorías</h1><p>Prueba digital de fotografía y tipografía · candidatas para Marcos · 27 nov 2026.</p><div class="grid">${cats.map(([id,label])=>`<figure><img src="${url}art/${id}-original.png" alt="Bodegón genérico de ${label}"><figcaption>${label}</figcaption></figure>`).join('')}</div><footer>Formas de presentación representativas: su aspecto no identifica sustancias ni cantidades de uso. Originales de 1254 × 1254 px; hasta 10,62 cm de lado a 300 ppp. Texto vectorial, RGB de Chromium. Esta prueba no acredita revisión clínica, impresión física, conversión CMYK ni aceptación por una revista.</footer></html>`);
 if(!await p.evaluate(()=>[...document.styleSheets].some(s=>[...s.cssRules].some(r=>r.constructor.name==='CSSPageRule'&&r.style.margin==='16mm'))))throw Error('A4 margin rule missing');await p.evaluate(()=>document.fonts.ready);if(!await p.evaluate(()=>document.fonts.check('16px CFPrintSans')&&document.fonts.check('650 25px CFPrintSerif')))throw Error('Proof fonts did not load');await p.locator('img').evaluateAll(xs=>Promise.all(xs.map(x=>x.decode())));
 const sizes=await p.locator('img').evaluateAll(xs=>xs.map(x=>({src:x.src,pixels:[x.naturalWidth,x.naturalHeight],cssWidth:x.getBoundingClientRect().width})));
 fs.mkdirSync(path.join(root,'print'),{recursive:true});const file='print/'+id+'.pdf';await p.pdf({path:path.join(root,file),format:'A4',printBackground:true,preferCSSPageSize:true,margin:{top:'16mm',right:'16mm',bottom:'16mm',left:'16mm'}});
 const bytes=fs.readFileSync(path.join(root,file));const r={id,file,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length,sizes,preflight,printFonts:printFonts.manifest,color:'RGB de Chromium, sin perfil CMYK de imprenta',status:'candidate-awaiting-review'};
 fs.writeFileSync(path.join(__dirname,id+'-print.json'),JSON.stringify(r,null,2)+'\n');console.log({id,file,sha256:r.sha256,bytes:r.bytes});await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
