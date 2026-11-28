// Captures for Encargo 2 (PC). Usage: node capturar.js <playwright-dir> <web-export-dir> <out-dir> <antes|despues>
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

async function open(w, h, locale, scheme = 'light') {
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

// Page overflow and whether the food list (the Recent/Favorites/Mine switch or its empty state) starts in the first screen.
async function measure(p, name, es) {
  const r = await p.evaluate((listText) => {
    const overflow = document.documentElement.scrollWidth - window.innerWidth;
    const el = [...document.querySelectorAll('div,span')].find((n) => n.childElementCount === 0 && n.textContent.trim() === listText);
    const top = el ? Math.round(el.getBoundingClientRect().top) : null;
    return { overflow, listTop: top, viewport: window.innerHeight };
  }, es ? 'Recientes' : 'Recent');
  console.log('MEASURE', name, JSON.stringify(r));
}

async function addScreen(p, name, es) {
  await go(p, '/add');
  await shot(p, name);
  await measure(p, name, es);
}

const variants = [
  { name: 'anadir-es-320-claro', w: 320, h: 700, locale: 'es-ES', scheme: 'light' },
  { name: 'anadir-es-320-oscuro', w: 320, h: 700, locale: 'es-ES', scheme: 'dark' },
  { name: 'anadir-en-320-claro', w: 320, h: 700, locale: 'en-US', scheme: 'light' },
  { name: 'anadir-en-320-oscuro', w: 320, h: 700, locale: 'en-US', scheme: 'dark' },
  { name: 'anadir-es-390-claro', w: 390, h: 844, locale: 'es-ES', scheme: 'light' },
  { name: 'anadir-en-390-claro', w: 390, h: 844, locale: 'en-US', scheme: 'light' },
];

(async () => {
  fs.mkdirSync(out, { recursive: true });
  for (const v of variants) {
    const es = v.locale.startsWith('es');
    const { b, p } = await open(v.w, v.h, v.locale, v.scheme);
    await addScreen(p, v.name, es);
    if (v.name === 'anadir-es-390-claro') {
      // Keyboard focus: Tab until «Arma tu plato» has the focus.
      for (let i = 0; i < 25; i++) {
        await p.keyboard.press('Tab');
        const t = await p.evaluate(() => document.activeElement?.textContent ?? '');
        if (/Arma tu plato/.test(t)) break;
      }
      await wait(p, 300);
      await shot(p, 'anadir-es-390-foco-teclado');
    }
    if (v.name === 'anadir-es-320-claro' || v.name === 'anadir-en-320-claro') {
      // Large text: the app's own «Muy grande» setting (130 %).
      await go(p, '/settings');
      await p.getByText(es ? 'Muy grande' : 'Extra large', { exact: true }).first().click();
      await wait(p, 2500);
      await addScreen(p, v.name.replace('320-claro', '320-letra-grande'), es);
    }
    if (v.name === 'anadir-es-390-claro' || v.name === 'anadir-en-390-claro') {
      await go(p, '/supplement?id=spirulina');
      await shot(p, `espirulina-${es ? 'es' : 'en'}-390`, es ? 'Términos de búsqueda' : 'Search terms');
    }
    await b.close();
  }
  server.close();
})().catch((e) => { console.error(e); server.close(); process.exit(1); });

