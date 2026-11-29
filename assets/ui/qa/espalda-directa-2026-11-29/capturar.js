// Direct Espalda list captures. Usage: node capturar.js <playwright-dir> <web-export-dir> <out-dir>
// Serves the export on :8094, completes onboarding in the browser and saves JPEG viewport shots (deviceScaleFactor 2).
const path = require('path');
const http = require('http');
const fs = require('fs');
const [pwDir, root, out, tag] = process.argv.slice(2);
const { chromium } = require(path.join(pwDir, 'node_modules', 'playwright'));

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  let f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, 'index.html');
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'credentialless' });
  fs.createReadStream(f).pipe(res);
}).listen(8104);

const BASE = 'http://localhost:8104';
const wait = (p, ms) => p.waitForTimeout(ms);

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


async function scrollerInfo(p) {
  return p.evaluate(() => {
    let best = null;
    for (const n of document.querySelectorAll('div')) {
      const cs = getComputedStyle(n);
      if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 5 && (!best || n.scrollHeight > best.scrollHeight)) best = n;
    }
    if (!best) return null;
    best.setAttribute('data-qa-scroller', '1');
    return { sh: best.scrollHeight, ch: best.clientHeight };
  });
}

async function run(w, h, locale, scheme, tag) {
  const { b, p } = await open(w, h, locale, scheme);
  await p.goto(BASE + '/workout');
  await wait(p, 3000);
  const es = locale.startsWith('es');
  await p.getByText(es ? /^Espalda/ : /^Back/).first().click();
  await wait(p, 2000);
  const info = await scrollerInfo(p);
  console.log(tag, JSON.stringify(info));
  const step = Math.floor(h * 0.8);
  let y = 0, i = 0;
  for (;;) {
    await p.evaluate((yy) => { const s = document.querySelector('[data-qa-scroller]'); if (s) s.scrollTop = yy; else window.scrollTo(0, yy); }, y);
    await wait(p, 700);
    const file = path.join(out, `${tag}-${i}.jpg`);
    await p.screenshot({ path: file, type: 'jpeg', quality: 72 });
    console.log(file, Math.round(fs.statSync(file).size / 1024), 'KB');
    const done = await p.evaluate(() => { const s = document.querySelector('[data-qa-scroller]'); return s ? s.scrollTop + s.clientHeight >= s.scrollHeight - 2 : true; });
    if (done || i > 9) break;
    y += step; i++;
  }
  await b.close();
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const only = process.argv[5];
  for (const w of [390, 320]) for (const scheme of ['light', 'dark']) {
    const tag = `espalda-es-${w}-${scheme}`;
    if (!only || tag.includes(only)) await run(w, 780, 'es-ES', scheme, tag);
  }
  if (!only || 'espalda-en-320-dark'.includes(only)) await run(320, 780, 'en-US', 'dark', 'espalda-en-320-dark');
  server.close();
})();
