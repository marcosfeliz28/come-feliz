// Captures of /add for the approved «Añadir comida» icons. Usage: node capturar.js <expo web export dir> <out dir> (needs Playwright; serves on :8101).
// Usage: node capturar.js <web-export-dir> <out-dir>   (serves on :8101, onboarding in the browser, PNG viewport shots at DSF 2)
const path = require('path'), http = require('http'), fs = require('fs');
const [root, out] = process.argv.slice(2);
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  let f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, 'index.html');
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'credentialless' });
  fs.createReadStream(f).pipe(res);
}).listen(8101);
const BASE = 'http://localhost:8101';
const wait = (p, ms) => p.waitForTimeout(ms);
const results = [];

async function open(w, h, locale, scheme) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale, colorScheme: scheme });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await p.goto(BASE + '/');
  await wait(p, 4000);
  const es = locale.startsWith('es');
  await p.getByText(es ? 'Empezar' : /^(Start|Get started)$/).first().click();
  await wait(p, 800);
  await p.getByText(es ? 'Hombre' : 'Male', { exact: true }).first().click();
  await p.getByLabel(es ? 'Año de nacimiento' : 'Year of birth').fill('1988');
  await p.getByText(es ? 'Kilos y cm' : 'Kilograms & cm').first().click();
  await wait(p, 200);
  await p.getByText(es ? 'Tengo 18 años o más' : 'I am 18 or older').first().click();
  await p.getByLabel(es ? 'Estatura, cm' : 'Height, cm').fill('178');
  await p.getByLabel(es ? 'Peso actual, kg' : 'Current weight, kg').fill('84');
  for (let i = 0; i < 8; i++) {
    const t = await p.evaluate(() => document.body.innerText);
    if (es ? /Registrar/.test(t) && /Progreso/.test(t) : /Progress/.test(t) && /Settings/.test(t)) break;
    const next = p.getByText(es ? /^(Siguiente|¡Listo|Empezar|Terminar|Comenzar|Listo|Guardar)/ : /^(Next|Done|Start|Finish|Let's go|Save)/).first();
    if ((await next.count()) === 0) break;
    await next.click();
    await wait(p, 700);
  }
  await wait(p, 2000);
  return { b, p };
}
async function go(p, url) { await p.goto(BASE + url); await wait(p, 3500); }

async function measure(p, label) {
  return p.evaluate((label) => {
    const btn = (re) => [...document.querySelectorAll('[role="button"],button,a')].find((n) => re.test(n.innerText || ''));
    const emptyText = [...document.querySelectorAll('div,span')].find((n) => n.children.length === 0 && /(aparecerán los alimentos|Foods you log)/i.test(n.textContent || '') && n.getBoundingClientRect().top > 100);
    const tabs = btn(/^(Recientes|Recent)$/);
    const tabsRect = tabs ? tabs.getBoundingClientRect() : null;
    const imgs = [...document.querySelectorAll('img')].filter((i) => /registrar/.test(i.currentSrc || i.src)).map((i) => ({ src: (i.currentSrc || i.src).split('/').pop().slice(0, 40), natural: i.naturalWidth, w: Math.round(i.getBoundingClientRect().width) }));
    const svgs = document.querySelectorAll('svg').length;
    const small = [...document.querySelectorAll('[role="button"]')].map((n) => { const r = n.getBoundingClientRect(); return { t: (n.innerText || '').slice(0, 18), h: Math.round(r.height), w: Math.round(r.width) }; }).filter((x) => x.t && x.h < 48 && x.h > 0);
    const header = [...document.querySelectorAll('[role="button"]')].find((n) => /^(Escanear|Scan)/.test(n.innerText || ''));
    return { label, scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, tabsBottom: tabsRect ? Math.round(tabsRect.bottom) : null, tabsText: tabs ? tabs.innerText : null, emptyTop: emptyText ? Math.round(emptyText.getBoundingClientRect().top) : null, tileH: header ? Math.round(header.getBoundingClientRect().height) : null, imgs, svgs, under48: small };
  }, label);
}

async function foodTop(p, q) {
  await p.getByRole('textbox').first().fill(q);
  await wait(p, 2500);
  return p.evaluate(() => {
    const leaf = (re) => [...document.querySelectorAll('div,span')].filter((n) => n.children.length === 0 && re.test((n.textContent || '').trim()) && n.getBoundingClientRect().top > 250).map((n) => Math.round(n.getBoundingClientRect().top)).sort((x, y) => x - y)[0] ?? null;
    return { label: leaf(/^(comida típica|mis alimentos|home cooking|my foods)/i), row: leaf(/kcal/i) };
  }).then(async (top) => { await p.getByRole('textbox').first().fill(''); await wait(p, 2500); return top; });
}

async function shot(p, name) {
  const file = path.join(out, name + '.png');
  await p.screenshot({ path: file, type: 'png' });
  const kb = Math.round(fs.statSync(file).size / 1024);
  console.log(name, kb, 'KB');
  return kb;
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  for (const [loc, lang] of [['es-ES', 'es'], ['en-US', 'en']]) {
    for (const scheme of ['light', 'dark']) {
      for (const [w, h] of [[320, 700], [390, 844]]) {
        const { b, p } = await open(w, h, loc, scheme);
        await go(p, '/add?meal=lunch');
        const tag = `add-${lang}-${w}-${scheme === 'light' ? 'claro' : 'oscuro'}`;
        const m = await measure(p, tag + '-normal'); m.kb = await shot(p, tag); results.push(m);
        if (w === 320) {
          m.foodTop = await foodTop(p, lang === 'es' ? 'arroz' : 'rice');
          await go(p, '/settings');
          await p.getByText(lang === 'es' ? 'Muy grande' : 'Extra large', { exact: true }).first().click();
          await wait(p, 800);
          await go(p, '/add?meal=lunch');
          const m2 = await measure(p, tag + '-grande'); m2.kb = await shot(p, tag + '-texto-muy-grande'); results.push(m2);
          m2.foodTop = await foodTop(p, lang === 'es' ? 'arroz' : 'rice');
        }
        if (w === 390 && scheme === 'light' && lang === 'es') {
          for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); const t = await p.evaluate(() => document.activeElement && document.activeElement.innerText); if (/Escanear/.test(t || '')) break; }
          await wait(p, 300); await shot(p, 'add-es-390-claro-foco-escanear');
          await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
          await wait(p, 300); await shot(p, 'add-es-390-claro-foco-siguiente');
        }
        await b.close();
      }
    }
  }
  fs.writeFileSync(path.join(out, 'medidas.json'), JSON.stringify(results, null, 1));
  console.log(JSON.stringify(results.map((r) => ({ l: r.label, tabsBottom: r.tabsBottom, foodTop: JSON.stringify(r.foodTop), emptyTop: r.emptyTop, tileH: r.tileH, sw: r.scrollW + '/' + r.innerW, imgs: r.imgs.length, nat: r.imgs.map((i) => i.natural).join(','), u48: r.under48.length, kb: r.kb }))));
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
