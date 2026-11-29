// Captures of the real route: Coach tab -> row «Mensajes» -> «Chat no disponible». Usage: node capturar.js <out-dir>
// Needs the web export served on :8103 (node serve.js ../../../../dist). deviceScaleFactor 2.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const path = require('path');
const out = process.argv[2];
const BASE = 'http://localhost:8103';
const wait = (p, ms) => p.waitForTimeout(ms);

async function onboard(p, es) {
  await p.goto(BASE + '/');
  await wait(p, 4000);
  const first = p.getByText(es ? 'Empezar' : /^(Start|Get started)$/).first();
  await first.click();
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
}

async function run({ lang, theme, w, h, large }) {
  const es = lang === 'es';
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: es ? 'es-ES' : 'en-US', colorScheme: theme, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await onboard(p, es);
  if (large) {
    await p.goto(BASE + '/settings');
    await wait(p, 2500);
    await p.getByText(es ? 'Muy grande' : 'Extra large', { exact: true }).first().click();
    await wait(p, 2500);
  }
  await p.goto(BASE + '/coach');
  await wait(p, 3000);
  const row = p.getByText(es ? 'Mensajes' : 'Messages', { exact: true }).first();
  await row.scrollIntoViewIfNeeded();
  await row.click();
  await wait(p, 1500);
  const info = await p.evaluate(() => ({ url: location.pathname, text: document.body.innerText, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  const ok = info.url === '/chat' && /Chat (no disponible|unavailable)/.test(info.text) && info.sw <= info.cw;
  const name = `chat-no-disponible-${lang}-${theme === 'dark' ? 'oscuro' : 'claro'}-${w}${large ? '-letra-grande' : ''}@2x`;
  let file = path.join(out, name + '.png');
  await p.screenshot({ path: file });
  if (fs.statSync(file).size > 380 * 1024) {
    fs.unlinkSync(file);
    file = path.join(out, name + '.jpg');
    await p.screenshot({ path: file, type: 'jpeg', quality: 82 });
  }
  let backOk = null;
  if (!large && w === 390 && theme === 'light') {
    // The button goes to Servicios (no access in a fresh install: Premium) and Back returns to Coach.
    await p.getByRole('button', { name: es ? 'Volver a Servicios' : 'Back to Services' }).click();
    await wait(p, 1500);
    backOk = await p.evaluate(() => location.pathname);
  }
  if (large) {
    await p.evaluate(() => { const s = [...document.querySelectorAll('div')].filter((d) => d.scrollHeight > d.clientHeight + 4 && ['auto', 'scroll'].includes(getComputedStyle(d).overflowY)).sort((x, y) => y.scrollHeight - x.scrollHeight)[0]; if (s) s.scrollTop = s.scrollHeight; });
    await wait(p, 400);
    const f2 = path.join(out, name.replace('@2x', '-fin@2x') + '.png');
    await p.screenshot({ path: f2 });
    console.log(f2, Math.round(fs.statSync(f2).size / 1024), 'KB');
  }
  console.log(path.basename(file), Math.round(fs.statSync(file).size / 1024), 'KB', 'ok=', ok, 'afterButton=', backOk, errs.length ? 'ERR ' + errs[0] : '');
  await b.close();
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  for (const lang of ['es', 'en']) for (const theme of ['light', 'dark']) { await run({ lang, theme, w: 390, h: 844 }); await run({ lang, theme, w: 320, h: 700 }); }
  for (const theme of ['light', 'dark']) await run({ lang: 'es', theme, w: 320, h: 700, large: true });
})();
