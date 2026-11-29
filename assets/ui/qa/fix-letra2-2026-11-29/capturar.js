// Before/after captures at 320 wide, deviceScaleFactor 2. Usage: node capturar.js <dist-dir> <out-prefix> <port> <forced-fontScale|1> <out-dir>
// The server in serve.js (port is its argv[3] here: this script starts its own copy). «Muy grande» = the app's own 1.3 setting.
// Forced fontScale: the exported bundle is patched (react-native-web Dimensions fontScale:1 -> N) in a copy of dist, so the app's
// layout rules see a system font scale of N. The web does NOT enlarge the glyphs by that scale: only the layout decisions change.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const [dist, prefix, port, forced, out] = process.argv.slice(2);
const BASE = `http://localhost:${port}`;
const wait = (p, ms) => p.waitForTimeout(ms);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
http.createServer((req, res) => {
  let f = path.join(dist, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, 'index.html');
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(+port);

async function main() {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 320, height: 640 }, deviceScaleFactor: 2, locale: 'es-ES', colorScheme: 'light', reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(BASE + '/');
  await wait(p, 4000);
  await p.getByText('Empezar').first().click();
  await wait(p, 800);
  await p.getByText('Hombre', { exact: true }).first().click();
  await p.getByLabel('Año de nacimiento').fill('1988');
  await p.getByText('Kilos y cm').first().click();
  await p.getByText('Tengo 18 años o más').first().click();
  await p.getByLabel('Estatura, cm').fill('178');
  await p.getByLabel('Peso actual, kg').fill('84');
  for (let i = 0; i < 8; i++) {
    const t = await p.evaluate(() => document.body.innerText);
    if (/Registrar/.test(t) && /Progreso/.test(t)) break;
    const next = p.getByText(/^(Siguiente|¡Listo|Empezar|Terminar|Comenzar|Listo|Guardar)/).first();
    if ((await next.count()) === 0) break;
    await next.click();
    await wait(p, 700);
  }
  await wait(p, 2000);
  await p.goto(BASE + '/settings');
  await wait(p, 2500);
  await p.getByText('Muy grande', { exact: true }).first().click();
  await wait(p, 2000);
  const shot = async (name) => {
    await wait(p, 1500);
    const f = path.join(out, `${prefix}-${name}@2x.png`);
    await p.screenshot({ path: f });
    let size = fs.statSync(f).size;
    let file = f;
    if (size > 390 * 1024) { file = f.replace('.png', '.jpg'); fs.unlinkSync(f); await p.screenshot({ path: file, type: 'jpeg', quality: 80 }); size = fs.statSync(file).size; }
    const sw = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    console.log(path.basename(file), Math.round(size / 1024), 'KB', 'scrollW/clientW', sw.join('/'));
  };
  // Hoy: water card
  await p.goto(BASE + '/');
  await wait(p, 3000);
  const water = p.getByText('+250 ml').first();
  await water.scrollIntoViewIfNeeded();
  await wait(p, 500);
  await water.evaluate((n) => n.scrollIntoView({ block: 'center' }));
  await wait(p, 500);
  await shot('hoy-agua');
  // Tab bar (Hoy is already showing it at the bottom): crop to the bottom 120 css px
  const f = path.join(out, `${prefix}-barra@2x.png`);
  await p.screenshot({ path: f, clip: { x: 0, y: 640 - 130, width: 320, height: 130 } });
  console.log(path.basename(f), Math.round(fs.statSync(f).size / 1024), 'KB');
  // Añadir comida
  await p.goto(BASE + '/add');
  await wait(p, 3000);
  await shot('anadir');
  // Dorsales
  await p.goto(BASE + '/workout');
  await wait(p, 3000);
  // Glúteos uses the same ExerciseTile as Dorsales and has «semisentadilla» and «mancuernas» in small tiles (Dorsales is reached
  // from the body map, which was not automated).
  await p.getByText(/^Glúteos/).first().click();
  await wait(p, 2500);
  const found = await p.evaluate(() => {
    const t = [...document.querySelectorAll('[role=button]')].filter((n) => /mancuernas/i.test(n.innerText) && n.getBoundingClientRect().width < 190 && n.getBoundingClientRect().width > 60 && n.getBoundingClientRect().height < 200);
    if (!t.length) return 0;
    t[0].scrollIntoView({ block: 'center' });
    return t.length;
  });
  console.log('small tiles with mancuernas:', found);
  await wait(p, 600);
  await shot('tarjetas-gluteos');
  if (errs.length) console.log('pageerror', errs[0]);
  await b.close();
  process.exit(0);
}
main();
