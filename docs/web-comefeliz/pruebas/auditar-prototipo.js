// Uso: R4_HTML=/ruta/absoluta/index.html R4_OUT=./salida/ node auditar-prototipo.js  (recorre 320/390/768/1440, ES/EN, con y sin JS)
// Auditoría del prototipo privado R4 (archivo recibido por el dueño). Solo lectura: abre el HTML local, no envía nada.
const { chromium } = require('playwright');
const URL = 'file://' + (process.env.R4_HTML || '') + '';
const OUT = (process.env.R4_OUT || './') ;

const CONTRASTE = () => {
  const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v[3] === undefined ? 1 : v[3]]; };
  const L = (c) => { const a = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
  const fondo = (el) => { const capas = []; let conImagen = false; for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.backgroundImage && cs.backgroundImage !== 'none') conImagen = true; const c = parse(cs.backgroundColor); if (c && c[3] > 0) { capas.push(c); if (c[3] >= 0.99) break; } } let base = [16, 32, 27]; for (let i = capas.length - 1; i >= 0; i--) { const c = capas[i]; base = base.map((v, k) => v * (1 - c[3]) + c[k] * c[3]); } return { base, conImagen }; };
  const malos = [], sobreImagen = []; let n = 0;
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const t = tw.currentNode; if (!t.textContent.trim()) continue;
    const el = t.parentElement; const cs = getComputedStyle(el);
    if (el.closest('[hidden]') || cs.visibility === 'hidden' || cs.display === 'none' || !el.getBoundingClientRect().width) continue;
    let vis = true; for (let x = el; x; x = x.parentElement) { const c2 = getComputedStyle(x); if (c2.display === 'none') { vis = false; break; } } if (!vis) continue;
    const fg = parse(cs.color); const { base: bg, conImagen } = fondo(el); const fgc = fg.slice(0, 3).map((v, k) => v * fg[3] + bg[k] * (1 - fg[3]));
    const a = L(fgc), b = L(bg); const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const grande = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && Number(cs.fontWeight) >= 700);
    n++; const txt = `${r.toFixed(2)} «${t.textContent.trim().slice(0, 28)}»`;
    if (conImagen) sobreImagen.push(txt); else if (r < (grande ? 3 : 4.5)) malos.push(txt);
  }
  return { revisados: n, fallos: [...new Set(malos)], sobreImagenOGradiente: [...new Set(sobreImagen)].slice(0, 6) };
};

const TACTIL = () => {
  const malos = [];
  document.querySelectorAll('a, button, summary, input, select, [tabindex]').forEach((e) => {
    let vis = true; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden') { vis = false; break; } } if (!vis) return;
    if (e.matches('[tabindex="-1"]')) return;
    const r = e.getBoundingClientRect(); if (!r.width) return;
    if (r.height < 47.5 || r.width < 47.5) malos.push(`${(e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 24)} ${Math.round(r.width)}×${Math.round(r.height)}`);
  });
  return [...new Set(malos)];
};

(async () => {
  const b = await chromium.launch();
  const out = [];
  for (const [W, H] of [[320, 568], [390, 844], [768, 1024], [1440, 900]]) {
    for (const modo of ['js', 'js-rm', 'nojs']) for (const idioma of ['es', 'en']) {
      if (modo === 'nojs' && idioma === 'en') continue; // sin JS no hay cambio de idioma (declarado en el README)
      const ctx = await b.newContext({ viewport: { width: W, height: H }, reducedMotion: modo === 'js-rm' ? 'reduce' : 'no-preference' }); // «sin JS» = misma página sin sus <script> (con JS apagado de verdad Playwright no puede medir)
      const p = await ctx.newPage();
      const errores = [], externas = [];
      p.on('pageerror', (e) => errores.push(e.message)); p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errores.push(m.text()); });
      p.on('request', (q) => { if (!q.url().startsWith('file:') && !q.url().startsWith('data:')) externas.push(q.url()); });
      if (modo === 'nojs') { const html = require('fs').readFileSync(URL.replace('file://', ''), 'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ''); await p.setContent(html, { waitUntil: 'load' }); } else { await p.goto(URL, { waitUntil: 'load' }); } await p.evaluate(() => document.fonts.ready);
      if (idioma === 'en') { await p.click('#lang'); await p.waitForTimeout(200); }
      const r = { tag: `${W}-${modo}-${idioma}` };
      await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
      r.desborde = await p.evaluate(async () => { let peor = 0; const Ht = document.documentElement.scrollHeight; for (let y = 0; y < Ht; y += 600) { window.scrollTo(0, y); await new Promise((s) => setTimeout(s, 15)); peor = Math.max(peor, document.documentElement.scrollWidth - document.documentElement.clientWidth); } window.scrollTo(0, 0); return peor; });
      r.contraste = await p.evaluate(CONTRASTE);
      r.tactil = await p.evaluate(TACTIL);
      // el menú en móvil abre y sus enlaces también miden 48
      if (modo === 'js' && W <= 768) { const abre = await p.$('#menu'); if (abre && await abre.isVisible()) { await abre.click(); await p.waitForTimeout(250); r.tactilMenuAbierto = await p.evaluate(TACTIL); r.menuAbierto = await p.evaluate(() => document.querySelector('#menu').getAttribute('aria-expanded')); await p.keyboard.press('Escape'); } }
      // foco
      const sinFoco = new Set(); let tabulados = 0;
      for (let i = 0; i < 45; i++) { await p.keyboard.press('Tab'); const f = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const cs = getComputedStyle(e); const rr = e.getBoundingClientRect(); return { id: (e.id || e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 28), ok: (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2) || /shadow/.test(cs.boxShadow) && cs.boxShadow !== 'none', vis: rr.width > 0 }; }); if (!f) break; tabulados++; if (f.vis && !f.ok) sinFoco.add(f.id); }
      r.foco = { tabulados, sinFoco: [...sinFoco] };
      r.externas = externas; r.errores = errores;
      r.hechos = await p.evaluate(() => ({ lang: document.documentElement.lang, h1: document.querySelectorAll('h1').length, mailtos: document.querySelectorAll('a[href^="mailto:"]').length, casillas: document.querySelectorAll('#reto li, [class*=reto] li, .days li, .day').length, marcadoresPendiente: (document.body.innerText.match(/pendiente de Marcos|awaiting Marcos/g) || []).length, textoProhibido: ['garantiz', 'guarante', 'quema', 'burn', 'cura ', 'detox', 'antes y despu', 'before and after', 'US$', ' USD', '$'].filter((k) => document.body.innerText.toLowerCase().includes(k.toLowerCase())), telefonos: (document.body.innerText.match(/\+?\d[\d\s().-]{8,}\d/g) || []), fuentes: [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.style} ${f.status}`) }));
      if (modo === 'js' && idioma === 'es' && [390, 1440].includes(W)) await p.screenshot({ path: OUT + `r4-${W}.png`, fullPage: true });
      if (modo === 'js' && idioma === 'en' && W === 390) await p.screenshot({ path: OUT + `r4-${W}-en.png`, fullPage: true });
      out.push(r); console.log(JSON.stringify({ tag: r.tag, desb: r.desborde, contraste: r.contraste.fallos, nC: r.contraste.revisados, sobreImg: r.contraste.sobreImagenOGradiente, tactil: r.tactil, tactilMenu: r.tactilMenuAbierto, foco: r.foco, ext: r.externas, err: r.errores })); await ctx.close();
    }
  }
  require('fs').writeFileSync(OUT + 'informe-r4.json', JSON.stringify(out, null, 1));
  for (const r of out) console.log(JSON.stringify({ tag: r.tag, desb: r.desborde, contrasteFallos: r.contraste.fallos, nContraste: r.contraste.revisados, tactil: r.tactil, tactilMenu: r.tactilMenuAbierto, foco: r.foco, ext: r.externas, err: r.errores }));
  console.log('HECHOS', JSON.stringify(out[0].hechos));
  console.log('HECHOS-en', JSON.stringify(out.find((r) => r.tag === '390-js-en').hechos));
  await b.close();
})();
