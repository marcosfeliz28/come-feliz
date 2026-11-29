// Helpers for the captures of Hoy «Tu día, de un vistazo». Serves `dist` (npx expo export) on :8102 and drives it with Playwright.
const path = require('path');
const http = require('http');
const fs = require('fs');
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const ROOT = path.resolve(__dirname, '../../../../dist');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };
exports.serve = () => http.createServer((req, res) => {
  let f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(ROOT, 'index.html');
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'credentialless' });
  fs.createReadStream(f).pipe(res);
}).listen(8102);
const wait = (p, ms) => p.waitForTimeout(ms);
exports.wait = wait;
exports.BASE = 'http://localhost:8102';
const T = {
  es: { start: 'Empezar', male: 'Hombre', year: 'Año de nacimiento', units: 'Kilos y cm', adult: 'Tengo 18 años o más', height: 'Estatura, cm', weight: 'Peso actual, kg', next: /^(Siguiente|¡Listo|Empezar|Terminar|Comenzar|Listo|Guardar)/, done: (t) => /Registrar/.test(t) && /Progreso/.test(t) },
  en: { start: /^(Start|Get started)$/, male: 'Male', year: 'Year of birth', units: 'Kilograms & cm', adult: 'I am 18 or older', height: 'Height, cm', weight: 'Current weight, kg', next: /^(Next|Done|Start|Finish|Let's go|Save)/, done: (t) => /Progress/.test(t) && /Settings/.test(t) },
};
exports.open = async (w, h, lang, scheme) => {
  const tt = T[lang];
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: lang === 'es' ? 'es-ES' : 'en-US', colorScheme: scheme });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await p.goto(exports.BASE + '/');
  await wait(p, 4000);
  await p.getByText(tt.start).first().click();
  await wait(p, 800);
  await p.getByText(tt.male, { exact: true }).first().click();
  await p.getByLabel(tt.year).fill('1988');
  await p.getByText(tt.units).first().click();
  await wait(p, 200);
  await p.getByText(tt.adult).first().click();
  await p.getByLabel(tt.height).fill('178');
  await p.getByLabel(tt.weight).fill('84');
  for (let i = 0; i < 8; i++) {
    const t = await p.evaluate(() => document.body.innerText);
    if (tt.done(t)) break;
    const next = p.getByText(tt.next).first();
    if ((await next.count()) === 0) break;
    await next.click();
    await wait(p, 700);
  }
  await wait(p, 2500);
  return { b, p };
};
