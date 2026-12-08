// Encargo 46 step 9 (cand14), SIMULATED server, every exit blocked. «Entregar» is never pressed.
// 0 self-test / T test purchase hidden by default, shown with «Mostrar compras de prueba» as «[Prueba]» / E editor day box at 1366x768.
const { _electron } = require('C:/Users/marco/cf-noche/pw/node_modules/playwright');
const fs = require('fs');
const path = require('path');

const H = __dirname;
const R = path.join(H, 'run46');
const SHOTS = path.join(H, 'shots46');
// Same Electron 45.5.0 binary as cand14's package.json (npm 11 skipped its download script in cand14).
const ELECTRON = 'C:/Users/marco/cf-noche/cand11/coach-app/node_modules/electron/dist/electron.exe';
const HARNESS = path.join(H, 'dist', 'harness46.js');
fs.mkdirSync(SHOTS, { recursive: true });
const results = {};
const check = (name, ok, detail) => {
  results[name] = { ok: !!ok, detail };
  console.log(ok ? 'PASA ' : 'FALLA', name, detail === undefined ? '' : JSON.stringify(detail).slice(0, 600));
};
const cleanEnv = (extra) => {
  const env = { ...process.env, ...extra };
  for (const k of Object.keys(env)) if (/ANTHROPIC|ASSISTANT|CLAUDE|OPENAI|API_KEY/i.test(k)) delete env[k];
  return env;
};
const CHROMIUM_BLOCK = ['--proxy-server=http://127.0.0.1:9', '--proxy-bypass-list=<-loopback>', '--disable-background-networking', '--disable-component-update', '--no-pings'];

async function launch(run) {
  const app = await _electron.launch({ executablePath: ELECTRON, args: [HARNESS, `--user-data-dir=${path.join(run, 'userdata')}`, ...CHROMIUM_BLOCK], env: cleanEnv({ HARNESS_RUN: run }), timeout: 60000 });
  const page = await app.firstWindow();
  const consoleMsgs = [];
  page.on('console', (m) => consoleMsgs.push(`${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => consoleMsgs.push(`pageerror: ${e.message}`));
  page.on('dialog', (d) => { const m = d.message(); consoleMsgs.push(`dialog ${/^¿Reemplazar lo que tiene este plan por la plantilla/.test(m) ? 'accepted' : 'dismissed'}: ${m}`); /^¿Reemplazar lo que tiene este plan por la plantilla/.test(m) ? d.accept() : d.dismiss(); }); // only the local template-replace confirm is accepted
  await page.setViewportSize({ width: 1366, height: 768 }).catch(() => {});
  const shot = (name) => page.screenshot({ path: path.join(SHOTS, name), type: 'jpeg', quality: 60 });
  const invoke = (ch, ...a) => page.evaluate(([c, args]) => window.central.invoke(c, ...args), [ch, a]);
  await page.waitForSelector('aside, .card', { timeout: 20000 });
  await page.waitForTimeout(1000);
  await invoke('setup:publicKeys');
  await page.reload();
  await page.waitForSelector('aside', { timeout: 20000 });
  return { app, page, consoleMsgs, shot };
}
const rowOf = (s, client) => s.page.locator('.todo-row', { hasText: `Cliente ${client.slice(-6)}` });

(async () => {
  let s;
  try {
    const st = path.join(R, 'selftest');
    fs.rmSync(st, { recursive: true, force: true });
    require('child_process').spawnSync(ELECTRON, [HARNESS, `--user-data-dir=${path.join(st, 'userdata')}`, ...CHROMIUM_BLOCK], { env: cleanEnv({ HARNESS_RUN: st, HARNESS_SELFTEST_ONLY: '1' }), timeout: 60000 });
    const selftest = JSON.parse(fs.readFileSync(path.join(st, 'selftest.json'), 'utf8'));
    const allBlocked = Object.values(selftest).every((v) => v.startsWith('blocked'));
    check('0 bloqueo de red verificado antes de abrir la app', allBlocked, selftest);
    if (!allBlocked) throw new Error('network not blocked: stopping');

    fs.rmSync(path.join(R, 'userdata'), { recursive: true, force: true });
    fs.rmSync(path.join(R, 'fake-client-keys.json'), { force: true });
    fs.cpSync(path.join(H, 'run', 'userdata'), path.join(R, 'userdata'), { recursive: true });

    s = await launch(R);
    results.userData = await s.app.evaluate(({ app }) => app.getPath('userData'));
    await s.page.getByRole('button', { name: '🗂 Planes por hacer' }).click();
    await s.page.locator('.todo-row').first().waitFor({ timeout: 20000 });
    const ev1 = await s.app.evaluate(() => globalThis.__harness.evidence());
    await s.page.waitForTimeout(800);
    const rowsOff = await s.page.$$eval('.todo-row', (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').slice(0, 120)));
    await s.shot('46-9-lista-sin-prueba.jpg');
    check('T1 sin la casilla: la compra de prueba no sale', rowsOff.length === 4 && rowsOff.every((t) => !t.includes('[Prueba]')), rowsOff);
    const box = s.page.getByLabel('Mostrar compras de prueba');
    await box.check();
    await s.page.waitForTimeout(1500);
    const rowsOn = await s.page.$$eval('.todo-row', (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').slice(0, 160)));
    const note = await s.page.locator('text=Se ven también las compras de prueba').count();
    await s.shot('46-9-lista-con-prueba.jpg');
    check('T2 con la casilla: sale una más, marcada «[Prueba]»', rowsOn.length === 5 && rowsOn.filter((t) => t.includes('[Prueba]')).length === 1 && note > 0, { rowsOn, note });
    await box.uncheck();
    await s.page.waitForTimeout(1000);
    const rowsBack = await s.page.locator('.todo-row').count();
    check('T3 al quitar la casilla vuelve a 4', rowsBack === 4, rowsBack);

    await rowOf(s, ev1.services[0].client).click();
    await s.page.getByPlaceholder('Título, por ejemplo «Plan de 4 semanas»').waitFor({ timeout: 20000 });
    await s.page.waitForTimeout(800);
    results.editor = await s.page.getByLabel('Desayuno del día 1').evaluate((e) => {
      const log = e.closest('.log');
      const vh = window.innerHeight;
      const fields = [...document.querySelectorAll('[aria-label^="Desayuno del día"]')];
      const visibles = fields.filter((f) => { const r = f.getBoundingClientRect(); return r.height > 10 && r.top >= 0 && r.bottom <= vh; }).length;
      return { innerWidth: window.innerWidth, innerHeight: vh, logBoxHeight: log ? log.getBoundingClientRect().height : null, nestedLogInLog: !!(log && log.parentElement.closest('.log')), daysFields: fields.length, desayunosVisibles: visibles };
    });
    console.log('editor', JSON.stringify(results.editor));
    await s.shot('46-9-editor.jpg');
    await s.page.mouse.wheel(0, 500);
    await s.page.waitForTimeout(500);
    await s.shot('46-9-editor-abajo.jpg');
    // Con plantilla: varios días en la caja; se mide cuántos «Día N» se ven a la vez dentro de ella.
    // the harness already accepts dialogs
    const sel = s.page.locator('select').filter({ has: s.page.locator('option', { hasText: 'Elige una plantilla' }) });
    const opts = await sel.locator('option').allTextContents();
    await sel.selectOption({ index: 1 });
    await s.page.getByRole('button', { name: 'Usar plantilla' }).click();
    await s.page.waitForTimeout(1500);
    await s.shot('46-9-tras-plantilla.jpg'); console.log('labels', JSON.stringify(await s.page.$$eval('[aria-label]', (els) => els.map((e) => e.getAttribute('aria-label')).filter((t) => /día/.test(t)).slice(0, 12))));
    await s.page.evaluate(() => { const f = document.querySelector('[aria-label="Nombre del día 1"]'); f.closest('.log')?.scrollIntoView({ block: 'start' }); });
    await s.page.waitForTimeout(500);
    results.editorPlantilla = await s.page.evaluate(() => {
      const vh = window.innerHeight;
      const f1 = document.querySelector('[aria-label="Nombre del día 1"]');
      const box = f1 && f1.closest('.log');
      const b = box ? box.getBoundingClientRect() : null;
      const fields = [...document.querySelectorAll('[aria-label^="Nombre del día"]')];
      const enCaja = fields.filter((f) => { const r = f.getBoundingClientRect(); return b && r.height > 10 && r.top >= Math.max(b.top, 0) && r.bottom <= Math.min(b.bottom, vh); }).length;
      const fs = f1 ? parseFloat(getComputedStyle(f1).fontSize) : null;
      return { dias: fields.length, cajaAlto: b && b.height, cajaScroll: box && box.scrollHeight > box.clientHeight + 2, diasVisiblesEnCaja: enCaja, letraPx: fs };
    });
    results.editorPlantilla.plantillas = opts.slice(0, 6);
    results.editorPlantilla.tarjetas = await s.page.$$eval('.plan-days > .msg', (els) => ({ n: els.length, altos: els.slice(0, 4).map((e) => Math.round(e.getBoundingClientRect().height)), minAlto: Math.min(...els.map((e) => e.getBoundingClientRect().height)), cajaPropiaScroll: els.some((e) => e.scrollHeight > e.clientHeight + 2), daysScroll: (() => { const d = document.querySelector('.plan-days'); return d.scrollHeight > d.clientHeight + 2; })(), comidaAlto: Math.round(document.querySelector('[aria-label="Desayuno del día 1"]').getBoundingClientRect().height) }));
    console.log('editorPlantilla', JSON.stringify(results.editorPlantilla));
    await s.shot('46-9-editor-plantilla.jpg');
    await s.page.evaluate(() => { const b = document.querySelector('[aria-label="Nombre del día 1"]').closest('.log'); b.scrollTop = b.scrollHeight / 3; });
    await s.page.waitForTimeout(500);
    await s.shot('46-9-editor-plantilla-dentro.jpg');
    check('E caja de días con plantilla: días a su altura completa (no aplastados), sin caja de scroll propia', results.editorPlantilla.dias > 1 && results.editorPlantilla.tarjetas.minAlto > 300 && !results.editorPlantilla.tarjetas.cajaPropiaScroll && !results.editorPlantilla.tarjetas.daysScroll && results.editorPlantilla.letraPx >= 13, results.editorPlantilla);
    const ev2 = await s.app.evaluate(() => globalThis.__harness.evidence());
    results.console = s.consoleMsgs;
    check('Z nada se entregó ni salió de la PC', !ev2.refusedDeliver && ev2.blocked.every((b) => !/come-feliz|workers\.dev/.test(b)), { simulated: [...new Set(ev2.requests)], blocked: [...new Set(ev2.blocked)] });
    await s.app.close();
    s = null;
  } catch (e) {
    console.error('ERROR', e);
    results.error = String((e && e.stack) || e);
    if (s) await s.shot('46-9-error.jpg').catch(() => {});
  } finally {
    if (s) await s.app.close().catch(() => {});
    fs.writeFileSync(path.join(H, 'results46.json'), JSON.stringify(results, null, 2));
  }
})();
