const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const BASE = process.env.REVIEW_BASE || 'http://127.0.0.1:8765/assets/ui/revision-editorial-2026-11-26/sesion-2-v2/index.html';
const origin = new URL(BASE).origin;
const sourceFiles = ['core.js', 'editorial.css', 'modules/coach-services.js', 'modules/forms-chat.js', 'modules/supplements.js'];
const hashBytes = value => createHash('sha256').update(value).digest('hex');
const sourceHashes = () => Object.fromEntries(sourceFiles.map(path => [path, hashBytes(readFileSync(join(__dirname, '..', path)))]));
const catalogDelta = require('./delta-dosis-documentadas.json');
const catalogFile = process.env.REVIEW_CATALOG;
const doseReference = new Map((catalogFile ? JSON.parse(readFileSync(catalogFile, 'utf8')) : catalogDelta.sourceDoseObjects).map(item => [item.id, item.dose]));
if (catalogFile) assert.equal(hashBytes(readFileSync(catalogFile)), catalogDelta.sourceCatalogSha256, 'El catálogo debe coincidir con la referencia del delta.');
const retiredPhrases = [
  /tus respuestas no salen del teléfono|your answers (?:never leave|do not leave|don’t leave) (?:your|the) phone/i,
  /marcos leerá tus respuestas|marcos will read your answers/i,
  /escríbele a marcos cuando quieras|write to marcos whenever you like/i,
  /tu formulario ya está con marcos|your form is already with marcos/i,
  /cifrado|encryp(?:tion|ted)/i,
  /marcos te escribirá por el chat|marcos will write to you in the chat|este plan fue reembolsado|this plan was refunded/i,
];
const routes = ['coach','servicios','reto','plan','elegibilidad','formulario','seguimiento','chat','categorias','spirulina','valeriana'];
const extras = { chat: ['send_error','off','no_account','mic_blocked','sending','audio_error','load_error'], formulario: ['send_error','sent','no_account','off','closed'], seguimiento: ['form_pending','in_review','delivered','active','paused','not_viable','refunded'], elegibilidad: ['eligible','not_eligible','incomplete'] };
function url(args = {}) {
  const target = new URL(BASE);
  for (const [key, value] of Object.entries(args)) target.searchParams.set(key, value);
  return target.href;
}
async function open(p, args) {
  const response = await p.goto(url(args), { waitUntil: 'load' });
  assert.ok(response?.ok(), `La vista no respondió correctamente: ${p.url()}`);
  await p.evaluate(() => document.fonts.ready);
}
async function main() {
  const startedAt = new Date().toISOString();
  const initialHashes = sourceHashes();
  const browser = await chromium.launch({executablePath:process.env.REVIEW_CHROMIUM || '/usr/bin/chromium',headless:true,args:['--no-sandbox']});
  const p = await browser.newPage({viewport:{width:390,height:844}, deviceScaleFactor: 2, reducedMotion:'reduce'});
  const exceptions = [];
  const otherAssetFailures = [];
  const traffic = [];
  p.on('pageerror', x => exceptions.push({url:p.url(), error:x.message}));
  p.on('response', r => { if (r.status() >=400) otherAssetFailures.push([r.status(),r.url()]); });
  p.on('requestfailed', r => {
    if (r.failure()?.errorText !== 'net::ERR_ABORTED') otherAssetFailures.push([r.failure()?.errorText, r.url()]);
  });
  p.on('request', r => { if (r.method() !== 'GET' || new URL(r.url()).origin !== origin) traffic.push([r.method(),r.url()]); });
  let runs = 0;
  const problems = [];
  const measure = () => p.evaluate(() => {
    const content=document.querySelector('#content');
    const vw=document.documentElement.clientWidth;
    const hidden=e=>!e.getClientRects().length || !!e.closest('.sr-only,[hidden]') || (!!e.closest('details:not([open])')&&!e.closest('summary'));
    const both = [...document.querySelectorAll('h1,p,h2,a,button,summary,label,input,textarea,span,figcaption,em')].filter(e=>!hidden(e));
    const hor = both.filter(e=>{const r=e.getBoundingClientRect();return r.x < -1 || r.right > vw+1 || e.clientWidth>0&&e.scrollWidth>e.clientWidth+2;}).map(e=>[e.tagName,e.id||e.className,e.textContent.trim().slice(0,75)]);
    const tiny = both.filter(e=>e.childNodes.length===1&&e.firstChild?.nodeType===3&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<15.95).map(e=>[e.className,e.textContent.trim().slice(0,75)]);
    const controls=[...document.querySelectorAll('button,a[href],summary,textarea,input:not([type=radio],[type=checkbox]),label.choice')].filter(e=>!hidden(e));
    const small=controls.map(e=>[e.id||e.className||e.tagName,Math.round(e.getBoundingClientRect().width),Math.round(e.getBoundingClientRect().height)]).filter(([,w,h])=>w<48||h<48);
    const names=controls.filter(e=>e.tagName==='BUTTON'&&!e.textContent.trim()&&!e.getAttribute('aria-label')).map(e=>e.id||e.className);
    const nav=[...document.querySelectorAll('h1')].length;
    const motion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {h1:nav, lang:document.documentElement.lang, overflow:content.scrollWidth>content.clientWidth+2||document.documentElement.scrollWidth>vw+2,hor,tiny,small,names,motion};
  });
  const expanded = [], critical = [], directed = [], copyFailures = [];
  let expandedRuns = 0;
  const copyRoutes = ['chat', 'elegibilidad', 'formulario', 'seguimiento'];
  async function checkCopy(args) {
    if (!copyRoutes.includes(args.page)) return;
    const lines = await p.locator('#content').textContent();
    for (const phrase of retiredPhrases) {
      const match = lines.match(phrase);
      if (match) copyFailures.push({ args, match: match[0] });
    }
  }

  async function caseCheck(name, args, test) {
    try {
      const measurements = await test();
      directed.push({ name, ...args, result: 'PASS', measurements });
    } catch (error) {
      directed.push({ name, ...args, result: 'REVISAR', error: error.message });
    }
  }

  async function checkArtworkAndLessons(args) {
    const { page, lang, textScale } = args;
    if (page === 'categorias') await caseCheck('Fotos y cabecera Catálogo', args, async () => {
      assert.equal(await p.locator('#header .back,#header a,#header button').count(), 0);
      const photos = await p.locator('.category-thumb').evaluateAll(async images => {
        await Promise.all(images.map(image => image.decode()));
        return images.map(image => {
          const rect = image.getBoundingClientRect();
          return [image.naturalWidth, image.naturalHeight, rect.width, rect.height, image.currentSrc];
        });
      });
      assert.equal(photos.length, 9);
      const sourceSize = textScale === 2 ? 1024 : 384;
      for (const [nativeWidth, nativeHeight, boxWidth, boxHeight] of photos) {
        assert.deepEqual([nativeWidth, nativeHeight], [sourceSize, sourceSize]);
        assert.equal(boxWidth, boxHeight);
        assert.ok(boxWidth * 2 <= sourceSize);
      }
      const note = p.getByText(lang === 'es' ? 'Fotografías representativas.' : 'Representative photographs.', { exact: true });
      assert.ok((await note.boundingBox()).y < (await p.locator('.category-thumb').first().boundingBox()).y);
      return photos;
    });
    if (page === 'coach' || page === 'spirulina') await caseCheck('Imagen y pie exterior', args, async () => {
      const image = p.locator('figure img');
      const photo = await image.evaluate(async item => {
        await item.decode();
        const rect = item.getBoundingClientRect();
        const caption = item.closest('figure').querySelector('figcaption');
        return {
          natural: [item.naturalWidth, item.naturalHeight],
          box: [rect.width, rect.height],
          fit: getComputedStyle(item).objectFit,
          captionExterior: caption.getBoundingClientRect().top >= rect.bottom - 1,
          captionSize: parseFloat(getComputedStyle(caption).fontSize),
        };
      });
      assert.ok(photo.captionExterior);
      assert.equal(photo.captionSize, textScale * 16);
      if (page === 'spirulina') {
        assert.deepEqual(photo.natural, [1024, 1024]);
        assert.equal(photo.box[0], photo.box[1]);
        assert.equal(photo.fit, 'contain');
      }
      return photo;
    });
    if (page === 'spirulina' || page === 'valeriana') await caseCheck('Literal, tipo y fuente de cantidad estudiada', args, async () => {
      const dose = doseReference.get(page === 'valeriana' ? 'valerian' : page);
      assert.equal(dose.kind, 'studied');
      const block = p.locator('.supplement-dose');
      const paragraphs = await block.locator('p').allInnerTexts();
      assert.equal(paragraphs[0], lang === 'es' ? 'Tipo: estudiada' : 'Type: studied');
      assert.equal(paragraphs[1], dose.text[lang]);
      assert.match(paragraphs[2], /no es una recomendación personal\. Consulta con tu médico|not a personal recommendation\. Consult your doctor/i);
      const source = block.locator('a');
      assert.equal(await source.getAttribute('href'), dose.source);
      assert.match(await block.innerText(), /27 nov 2026/i);
      const headers = await block.evaluate(section => [
        section.previousElementSibling.querySelector('h2').innerText,
        section.querySelector('h2').innerText,
        section.nextElementSibling.querySelector('h2').innerText,
      ]);
      assert.deepEqual(headers, lang === 'es' ? ['Qué es','Cantidades estudiadas','Precauciones'] : ['What it is','Amounts studied','Precautions']);
      for (const item of [source, block.locator('p').nth(1), p.getByRole('heading', { name: headers[2] })]) {
        await item.scrollIntoViewIfNeeded();
        assert.ok(await item.evaluate(element => {
          const rect = element.getBoundingClientRect();
          const panel = element.closest('#content').getBoundingClientRect();
          return rect.bottom > panel.top && rect.top < panel.bottom;
        }));
      }
      return { kind: dose.kind, text: paragraphs[1], source: dose.source, headers };
    });
    if (page === 'valeriana') await caseCheck('Binomio y cursiva real Valeriana', args, async () => {
      assert.equal(await p.locator('.supplement-photo img').count(), 0);
      const typography = await p.locator('em[lang=la]').evaluate(element => ({
        text: element.innerText,
        style: getComputedStyle(element).fontStyle,
        parentStyle: getComputedStyle(element.parentElement).fontStyle,
        loadedItalic: [...document.fonts].some(face => face.family.includes('Plex') && face.style === 'italic' && face.status === 'loaded'),
      }));
      assert.deepEqual(typography, {text: 'Valeriana officinalis', style: 'italic', parentStyle: 'normal', loadedItalic: true});
      return typography;
    });
  }
  for (const width of [320,390]) for (const theme of ['light','dark']) for (const lang of ['es','en']) {
    await p.setViewportSize({width,height:width===320?700:844});
    for (const page of routes) for (const state of ['ready','empty','loading','error',...(extras[page]||[])]) {
      const args={page,state,theme,lang};
      await open(p,args);
      const actual=await measure();
      await checkCopy({ width, ...args });
      runs++;
      if(actual.h1!==1||actual.lang!==lang||!actual.motion||actual.overflow||actual.hor.length||actual.tiny.length||actual.small.length||actual.names.length)
        problems.push({width,args,...actual});
      if (state === 'ready') await checkArtworkAndLessons({ width, ...args, textScale: 1 });
    }
    for (const page of routes) {
      await open(p,{page,theme,lang});
      const nominalHeading = await p.locator('h1').evaluate(e=>parseFloat(getComputedStyle(e).fontSize));
      await open(p,{page,theme,lang,textScale:2});
      const enlargedHeading = await p.locator('h1').evaluate(e=>parseFloat(getComputedStyle(e).fontSize));
      const scale = enlargedHeading / nominalHeading;
      expandedRuns++;
      const actual=await measure();
      const args = { width, page, lang, theme, textScale: 2 };
      if(actual.overflow||actual.hor.length||actual.h1!==1||scale<1.99) expanded.push({ ...args, measuredHeadingScale: scale, ...actual });
      await checkCopy(args);
      await checkArtworkAndLessons(args);
    }
  }

  const criticalSpecs = [
    { page: 'chat', state: 'empty', width: 320, theme: 'dark' },
    { page: 'chat', state: 'loading', width: 320, theme: 'dark' },
    { page: 'chat', state: 'send_error', width: 320, theme: 'light' },
    { page: 'chat', state: 'load_error', width: 390, theme: 'dark' },
    { page: 'formulario', stage: 'review', state: 'ready', width: 320, theme: 'light' },
    { page: 'formulario', stage: 'review', state: 'send_error', width: 320, theme: 'dark' },
    { page: 'elegibilidad', state: 'eligible', width: 390, theme: 'light' },
    { page: 'elegibilidad', state: 'not_eligible', width: 320, theme: 'dark' },
    { page: 'seguimiento', state: 'refunded', width: 390, theme: 'dark' },
  ];
  for (const {width,...spec} of criticalSpecs) for (const lang of ['es','en']) {
    const args = { ...spec, lang, textScale: 2 };
    await p.setViewportSize({width,height:width===320?700:844});
    await open(p, args);
    await checkCopy({ width, ...args });
    const actual = await measure();
    const result = actual.overflow || actual.hor.length || actual.h1 !== 1 ? 'REVISAR' : 'PASS';
    critical.push({ width, ...args, result, measurements: actual });
  }

  const flows=[];
  async function verify(name,fn) { try { await fn();flows.push({name,result:'PASS'}); } catch(e) { flows.push({name,result:'REVISAR',error:e.message}); } }
  await p.setViewportSize({width:390,height:844});
  await verify('Plan 12 semanas mantiene precio, producto, botón y foco',async()=>{
    await open(p,{page:'plan',lang:'es'}); const c=p.locator('#plan-week-12'); await c.focus(); await p.keyboard.press('Enter');
    assert.equal(await c.getAttribute('aria-pressed'),'true');
    assert.equal(await p.locator('#plan-price').innerText(),'330 USD');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'plan-week-12');
    await p.getByRole('link',{name:'Comprobar los requisitos'}).click();
    assert.equal(new URL(p.url()).searchParams.get('product'),'plan_12');
  });
  await verify('Reto Aumento mantiene producto',async()=>{
    await open(p,{page:'reto',lang:'es'}); await p.locator('#guide-goal-bulk').click();
    await p.getByRole('link',{name:'Comprobar los requisitos'}).click();
    assert.equal(new URL(p.url()).searchParams.get('product'),'guide_bulk');
  });
  await verify('Elegibilidad perfil masculino, no compra, sí excluye',async()=>{
    await open(p,{page:'elegibilidad',sex:'male',kind:'guide'});
    assert.equal(await p.locator('#health-pregnancy-true').count(),0);
    assert.equal(await p.locator('#eligibility-submit').isDisabled(),true);
    for(const input of await p.locator('[data-question][value=false]').all()) await input.check();
    await p.locator('#eligibility-consent').check();
    await p.locator('#eligibility-submit').click();
    assert.equal(await p.locator('#eligibility-result').count(),1);
    assert.match(await p.locator('#eligibility-result').innerText(),/compra(?: todavía)? no está disponible/i);
    await p.locator('#eligibility-edit').click();
    assert.notEqual(await p.evaluate(()=>document.activeElement.tagName),'BODY');
    await p.locator('#health-kidney-true').check();
    await p.locator('#eligibility-submit').click();
    assert.match(await p.locator('#eligibility-result').innerText(),/consulta|médico/i);
  });
  await verify('Formulario 8 pasos, edición, confirmación, resultado inequívoco',async()=>{
    await open(p,{page:'formulario',theme:'dark',lang:'en'});
    assert.equal(await p.locator('#intake-next').isDisabled(),true);
    for(let i=0;i<8;i++){
      assert.match(await p.locator('.form-progress').innerText(),new RegExp('Question '+(i+1)+' of 8'));
      const radio=p.locator('[name=intake-answer]').first();
      if(await radio.count()) await radio.check();
      if(i===7) await p.locator('#intake-answer').fill('Sample only <b>not markup</b>.');
      await p.locator('#intake-next').click();
      if(i<7) assert.equal(await p.evaluate(()=>document.activeElement.id),'question-title');
    }
    assert.equal(await p.locator('.review-row').count(),8);
    assert.match(await p.locator('.review-row').last().innerText(),/<b>not markup<\/b>/);
    assert.equal(await p.locator('.review-row b').count(),0);
    assert.equal(await p.locator('#intake-send').isDisabled(),true);
    await p.locator('#intake-edit-0').click();
    await p.locator('#intake-choice-1').check();
    await p.locator('#intake-next').click();
    assert.match(await p.locator('.review-row').first().innerText(),/Build muscle/);
    await p.locator('#intake-confirm').check();await p.locator('#intake-send').click();
    assert.match(await p.locator('#content').innerText(),/No data was sent/);
    assert.notEqual(await p.evaluate(()=>document.activeElement.tagName),'BODY');
  });
  await verify('Formulario review/sent y error mantienen datos de demostración',async()=>{
    await open(p,{page:'formulario',stage:'review'}); assert.equal(await p.locator('.review-row').count(),8);
    await open(p,{page:'formulario',state:'sent'}); assert.match(await p.locator('#content').innerText(),/No se enviaron datos/);
    await open(p,{page:'formulario',state:'error'}); assert.equal(await p.locator('.review-row').count(),8);
    assert.match(await p.locator('#content').innerText(),/Tus respuestas siguen aquí/);
  });
  await verify('Chat conserva borrador, error y preferencia local',async()=>{
    await open(p,{page:'chat',state:'send_error',lang:'es',theme:'dark'});
    const text=p.locator('#chat-message'); const value='Prueba sin envío <img>';
    await text.fill(value); await p.locator('#chat-send').click();
    assert.equal(await text.inputValue(),value);assert.equal(await p.locator('#chat-send-error').count(),1);
    assert.match(await p.locator('#content').innerText(),/No se envió ningún mensaje/);
    await p.locator('.chat-options summary').click();await p.locator('#chat-notifications').check();
    await p.locator('#chat-audio').click();
    assert.equal(await p.locator('#chat-notifications').isChecked(),true);
    assert.match(await p.locator('#content').innerText(),/Esta muestra no graba/);
  });
  await verify('Teclado ve estilo de foco en Atrás y en selector',async()=>{
    await open(p,{page:'plan',lang:'en'});
    await p.keyboard.press('Tab');
    const focus=()=>p.evaluate(()=>{let e=document.activeElement;const s=getComputedStyle(e);return [e.id||e.className,s.outlineStyle,s.outlineWidth];});
    assert.deepEqual(await focus(),['back','solid','3px']);
    const w=p.locator('#plan-week-8');
    await w.focus();await p.keyboard.press('ArrowDown');
    assert.equal((await focus())[1],'solid');
  });
  await verify('Catálogo 512 registros, alias, filtro y detalle oficial',async()=>{
    await open(p,{page:'categorias',lang:'es',theme:'light'});
    assert.equal(await p.locator('#supp-count').innerText(),'512');
    assert.equal(await p.locator('#supp-results li').count(),24);
    await p.locator('#supp-more').click();
    assert.equal(await p.locator('#supp-results li').count(),48);
    assert.equal(await p.evaluate(()=>document.activeElement.tagName),'LI');
    await p.locator('[data-supp-category=plantas]').click();
    assert.equal(await p.locator('#supp-count').innerText(),'191');
    await p.locator('#supp-search').fill('raiz de valeriana');
    assert.equal(await p.locator('#supp-count').innerText(),'1');
    await p.getByRole('link',{name:'Abrir ficha de Valeriana'}).click();
    assert.match(await p.locator('h1').innerText(),/Valeriana/);
    assert.equal(await p.locator('.supplement-photo img').count(),0);
    assert.equal(await p.locator('[aria-labelledby=supp-evidence-title] .source-link').getAttribute('href'),'https://www.nccih.nih.gov/health/valerian');
  });
  await verify('Seguimiento respeta estados, entrega y chat apagado',async()=>{
    for (const state of ['form_pending','in_review','delivered','active','paused','not_viable','refunded']) {
      await open(p,{page:'seguimiento',state});
      const txt=await p.locator('#content').innerText();
      assert.match(txt,/ejemplo/i);
      if(['delivered','active','paused'].includes(state)) {
        assert.match(txt,/no está disponible/i);
        assert.equal(await p.locator('#open-plan-preview').count(),0);
      }
    }
  });
  await verify('Paso directo inválido no rompe formulario',async()=>{
    await open(p,{page:'formulario',step:'1.5'});
    assert.equal(await p.locator('h1').count(),1);
    assert.equal(await p.locator('#question-title').count(),1);
  });
  await verify('Resumen ajusta valores largos y no pierde foco tras el resultado',async()=>{
    await p.setViewportSize({width:320,height:700});
    await open(p,{page:'formulario',stage:'review'});
    await p.locator('#intake-edit-7').click();
    const longValue='x'.repeat(240);
    await p.locator('#intake-answer').fill(longValue);
    await p.locator('#intake-next').click();
    assert.match(await p.locator('.answer-value').last().innerText(),new RegExp(longValue));
    assert.equal(await p.locator('#content').evaluate(e=>e.scrollWidth),320);
    await p.locator('#intake-confirm').check();
    await p.locator('#intake-send').click();
    assert.notEqual(await p.evaluate(()=>document.activeElement.tagName),'BODY');
  });
  await verify('Copias finales y privacidad expandida distinguen la muestra', async () => {
    for (const lang of ['es', 'en']) {
      await open(p, {page: 'chat', lang});
      await p.locator('.chat-options summary').click();
      await checkCopy({page: 'chat', lang, privacy: 'expanded'});
      assert.match(await p.locator('.chat-options').innerText(), /controles no activan avisos ni envío de mensajes|controls do not enable notifications or send messages/i);
      await open(p, {page: 'chat', lang, state: 'off'});
      assert.match(await p.locator('#content').innerText(), /Vista de ejemplo|Sample view/i);
      await open(p, {page: 'formulario', lang});
      assert.match(await p.locator('#content').innerText(), /Preguntas para preparar un plan de entrenamiento|Questions to help prepare a training plan/);
      await open(p, {page: 'seguimiento', lang});
      assert.match(await p.locator('#content').innerText(), /El formulario de muestra está en revisión|The sample form is under review/);
      await p.getByRole('link', {name: /Corregir formulario|Correct the form/}).click();
      assert.equal(await p.locator('.review-row').count(), 8);
    }
  });

  const finalHashes = sourceHashes();
  const hashesStable = sourceFiles.every(file => initialHashes[file] === finalHashes[file]);
  const status = [
    problems.length, expanded.length, critical.filter(item => item.result !== 'PASS').length,
    directed.filter(item => item.result !== 'PASS').length, copyFailures.length,
    flows.filter(item => item.result !== 'PASS').length, exceptions.length, otherAssetFailures.length, traffic.length,
    hashesStable ? 0 : 1,
  ].some(Boolean) ? 'REVISAR' : 'PASS';
  const report = {
    status, startedAt, finishedAt: new Date().toISOString(), base: BASE,
    scope: 'Chromium headless, web local, DPR 2, reduced motion; sin capturas, app ni dispositivo físico.',
    catalogReference: { revision: catalogDelta.snapshot, catalogSha256: catalogDelta.sourceCatalogSha256, verification: catalogFile ? 'Catálogo local comparado con SHA de referencia' : 'Literales de referencia copiados en el delta documental' },
    sourceHashes: { initial: initialHashes, final: finalHashes, stable: hashesStable },
    coverage: { nominal: runs, expandedReady: expandedRuns, expandedCritical: critical.length, interactionScenarios: flows.length, directedChecksWithinMatrices: directed.length },
    problems, expanded, critical, directed, copyFailures, flows, exceptions, otherAssetFailures, traffic,
  };
  writeFileSync(join(__dirname, 'regresion-final-web.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({status, ...report.coverage, renderProblems: problems.length + expanded.length, exceptions, copyFailures, otherAssetFailures, traffic}, null, 2));
  await browser.close();
  if (status !== 'PASS') process.exitCode = 1;
}
main().catch(e=>{console.error(e);process.exit(1)});
