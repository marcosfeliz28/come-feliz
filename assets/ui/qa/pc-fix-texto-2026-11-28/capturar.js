// Captures for Encargo 1 (PC). Usage: node capturar.js <playwright-dir> <web-export-dir> <out-dir> <antes|despues>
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
}).listen(8094);

const BASE = 'http://localhost:8094';
const wait = (p, ms) => p.waitForTimeout(ms);

async function open(w, h, locale) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale, colorScheme: 'light' });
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

async function shot(p, name, scrollTo) {
  if (scrollTo) {
    const el = p.getByText(scrollTo, { exact: false }).first();
    await el.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await wait(p, 600);
  }
  const file = path.join(out, `${name}-${tag}.jpg`);
  await p.screenshot({ path: file, type: 'jpeg', quality: 80 });
  console.log(file, Math.round(fs.statSync(file).size / 1024), 'KB');
}

async function go(p, url) {
  await p.evaluate((u) => window.history.pushState({}, '', u), url);
  await p.goto(BASE + url);
  await wait(p, 2500);
}

async function openFood(p, q) {
  await go(p, `/add?meal=lunch&q=${encodeURIComponent(q)}`);
  const first = p.locator('[role="button"]').filter({ hasText: new RegExp(q, 'i') }).first();
  await first.click();
  await wait(p, 2000);
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const only = process.argv[6]; // optional: 'en' runs only the English block
  // 390, Spanish
  if (only !== 'en') {
    const { b, p } = await open(390, 844, 'es-ES');
    await go(p, '/custom-food');
    await shot(p, 'p1-crear-alimento-es-390', 'Calorías');
    await openFood(p, 'arroz');
    await shot(p, 'p1-detalle-alimento-es-390', 'Proteína');
    const add = p.getByText(/^(Añadir|Agregar)/).last();
    if (await add.count()) { await add.click(); await wait(p, 1500); }
    await go(p, '/meal?meal=lunch');
    await shot(p, 'p1-detalle-comida-es-390', 'Proteína');
    await go(p, '/voice');
    const box = p.locator('textarea').first();
    if (await box.count()) {
      await box.fill('arroz con pollo y un huevo');
      await p.getByText('Entender', { exact: true }).first().click();
      await wait(p, 2500);
    }
    await shot(p, 'p6-voz-es-390', /^Proteína \d/);
    await b.close();
  }
  // 320, Spanish
  if (only !== 'en') {
    const { b, p } = await open(320, 700, 'es-ES');
    await go(p, '/log');
    await shot(p, 'p2-registrar-es-320');
    await go(p, '/add');
    await shot(p, 'p3-anadir-comida-es-320');
    await openFood(p, 'pollo');
    await shot(p, 'p3-p4-detalle-pollo-es-320', 'presa');
    await openFood(p, 'arroz');
    await shot(p, 'p6-detalle-arroz-es-320', /^Para \d/);
    await go(p, '/supplements');
    await shot(p, 'p5-suplementos-es-320');
    await b.close();
  }
  // 390, English
  {
    const { b, p } = await open(390, 844, 'en-US');
    await go(p, '/supplement?id=spirulina');
    await shot(p, 'p7-espirulina-en-390', 'Search terms');
    await b.close();
  }
  server.close();
})().catch((e) => { console.error(e); server.close(); process.exit(1); });
