// Captures of Hoy «Tu día, de un vistazo» (web, Playwright, deviceScaleFactor 2). Needs `npx expo export --clear` first (dist/).
// Usage: node capturar.js [only-variant-substring]. Every state is seeded through the app's own screens (onboarding, Ajustes, Añadir).
const fs = require('fs');
const path = require('path');
const { serve, open, wait, BASE } = require('./lib');
const OUT = __dirname;
const L = {
  es: { heading: 'Tu día, de un vistazo', settings: 'Ajustes', today: 'Hoy', hide: 'Ocultar calorías y números', xl: 'Muy grande', add: /^(Añadir|Agregar)/, q: 'arroz' },
  en: { heading: 'Your day at a glance', settings: 'Settings', today: 'Today', hide: 'Hide calories and numbers', xl: 'Extra large', add: /^Add/, q: 'rice' },
};
const VARIANTS = [
  { lang: 'es', w: 390, scheme: 'light' }, { lang: 'es', w: 390, scheme: 'dark' },
  { lang: 'es', w: 320, scheme: 'light' }, { lang: 'es', w: 320, scheme: 'dark' },
  { lang: 'en', w: 320, scheme: 'light' },
  { lang: 'es', w: 320, scheme: 'light', large: true }, { lang: 'es', w: 320, scheme: 'dark', large: true },
];

async function shot(p, v, state) {
  const l = L[v.lang];
  await p.evaluate((heading) => {
    const h = [...document.querySelectorAll('div,h1,h2,span')].find((n) => n.children.length === 0 && n.textContent === heading);
    let n = h;
    while (n && !(getComputedStyle(n).borderRadius === '23px' && getComputedStyle(n).borderTopWidth === '1px')) n = n.parentElement;
    document.querySelectorAll('[data-tdcard]').forEach((e) => e.removeAttribute('data-tdcard'));
    if (n) { n.setAttribute('data-tdcard', '1'); n.scrollIntoView({ block: 'center' }); }
  }, l.heading);
  await wait(p, 900);
  const card = p.locator('[data-tdcard]');
  if ((await card.count()) === 0) throw new Error('card not found: ' + state);
  const box = await card.boundingBox();
  const m = 24;
  const clip = { x: Math.max(0, box.x - m), y: Math.max(0, box.y - m), width: Math.min(v.w, box.width + 2 * m), height: box.height + 2 * m };
  const name = `hoy-tudia-${state}-${v.lang}-${v.w}-${v.scheme === 'light' ? 'claro' : 'oscuro'}${v.large ? '-letra-grande' : ''}.png`;
  const file = path.join(OUT, name);
  await p.screenshot({ path: file, clip });
  console.log(name, Math.round(fs.statSync(file).size / 1024), 'KB', 'card', Math.round(box.width) + 'x' + Math.round(box.height));
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  if (overflow) console.log('  HORIZONTAL OVERFLOW');
}

async function go(p, url) {
  await p.evaluate((u) => window.history.pushState({}, '', u), url);
  await p.goto(BASE + url);
  await wait(p, 2500);
}
async function toToday(p, v) {
  await p.getByText(L[v.lang].today, { exact: true }).last().click();
  await wait(p, 1500);
}
async function toggleHide(p, v) {
  await p.getByText(L[v.lang].settings, { exact: true }).last().click();
  await wait(p, 1200);
  await p.getByRole('switch', { name: L[v.lang].hide }).click();
  await wait(p, 600);
  await toToday(p, v);
}
async function addFood(p, v) {
  const l = L[v.lang];
  await go(p, `/add?meal=lunch&q=${encodeURIComponent(l.q)}`);
  await p.locator('[role="button"]').filter({ hasText: new RegExp(l.q, 'i') }).first().click();
  await wait(p, 2000);
  await p.getByText(l.add).last().click();
  await wait(p, 1500);
  await go(p, '/');
}

(async () => {
  const server = serve();
  const only = process.argv[2];
  for (const v of VARIANTS) {
    const id = `${v.lang}-${v.w}-${v.scheme}${v.large ? '-large' : ''}`;
    if (only && !id.includes(only)) continue;
    console.log('==', id);
    const { b, p } = await open(v.w, v.large ? 1100 : 900, v.lang, v.scheme);
    if (v.large) {
      await p.getByText(L[v.lang].settings, { exact: true }).last().click();
      await wait(p, 1200);
      await p.getByText(L[v.lang].xl, { exact: true }).first().click();
      await wait(p, 2500);
      await toToday(p, v);
    }
    await shot(p, v, 'vacio');
    await toggleHide(p, v);
    await shot(p, v, 'sin-numeros-vacio');
    await addFood(p, v);
    await shot(p, v, 'sin-numeros');
    await toggleHide(p, v);
    await shot(p, v, 'datos');
    await p.getByRole('button', { name: /^(Registradas|Logged|Proteína|Protein)/ }).first().click().catch(() => {});
    await wait(p, 700);
    await shot(p, v, 'datos-macros');
    await b.close();
  }
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
