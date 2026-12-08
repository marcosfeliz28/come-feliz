// Encargo 52, Agente H: Central (candidata-19) de punta a punta. Servidor SIMULADO, toda salida bloqueada.
// Nunca se entrega nada: el arnés rechaza plan-put/service-status y aquí se rechaza la confirmación «¿Entregar…».
// Solo se aceptan confirmaciones locales inofensivas (plantilla, duplicar día, aceptar una llave INVENTADA del arnés).
const { _electron } = require('C:/Users/marco/cf-noche/pw/node_modules/playwright');
const fs = require('fs');
const path = require('path');

const H = __dirname;
const R = path.join(H, 'run52');
const SHOTS = 'C:/Users/marco/cf-noche/e52/out/assets/ui/qa/encargo-52/central';
// Mismo Electron 45.5.0 que pide el package.json de cand19 (npm 11 se salta su descarga).
const ELECTRON = 'C:/Users/marco/cf-noche/cand11/coach-app/node_modules/electron/dist/electron.exe';
const HARNESS = path.join(H, 'dist', 'harness52.js');
fs.mkdirSync(SHOTS, { recursive: true });
const results = { checks: {}, texts: {}, dialogs: [] };
const check = (name, ok, detail) => {
  results.checks[name] = { ok: ok === null ? null : !!ok, detail };
  console.log(ok === null ? 'NOTA ' : ok ? 'PASA ' : 'FALLA', name, detail === undefined ? '' : JSON.stringify(detail).slice(0, 500));
  fs.writeFileSync(path.join(H, 'results52.partial.json'), JSON.stringify(results, null, 2));
};
const cleanEnv = (extra) => {
  const env = { ...process.env, ...extra };
  for (const k of Object.keys(env)) if (/ANTHROPIC|ASSISTANT|CLAUDE|OPENAI|API_KEY/i.test(k)) delete env[k];
  return env;
};
const CHROMIUM_BLOCK = ['--proxy-server=http://127.0.0.1:9', '--proxy-bypass-list=<-loopback>', '--disable-background-networking', '--disable-component-update', '--no-pings'];
const ACCEPT = [/^¿Reemplazar lo que tiene este plan por la plantilla/, /^¿Duplicar el día/, /^¿Tu cliente te confirmó el código/];
const ENGLISH = /\b(the|and|Save|Cancel|Loading|Error|Delete|Settings|Back|Submit|Close|Open|Print|Paper|Letter|Undefined|null|NaN|\[object)\b/;

async function launch(run) {
  const app = await _electron.launch({ executablePath: ELECTRON, args: [HARNESS, `--user-data-dir=${path.join(run, 'userdata')}`, ...CHROMIUM_BLOCK], env: cleanEnv({ HARNESS_RUN: run }), timeout: 60000 });
  const page = await app.firstWindow();
  const consoleMsgs = [];
  page.on('console', (m) => consoleMsgs.push(`${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => consoleMsgs.push(`pageerror: ${e.message}`));
  page.on('dialog', (d) => {
    const m = d.message();
    const ok = ACCEPT.some((re) => re.test(m));
    results.dialogs.push(`${ok ? 'aceptado' : 'rechazado'}: ${m}`);
    ok ? d.accept() : d.dismiss();
  });
  await page.setViewportSize({ width: 1366, height: 768 }).catch(() => {});
  page.setDefaultTimeout(15000);
  const shot = (name) => page.screenshot({ path: path.join(SHOTS, name), type: 'jpeg', quality: 65 });
  const invoke = (ch, ...a) => page.evaluate(([c, args]) => window.central.invoke(c, ...args), [ch, a]);
  const ev = () => app.evaluate(() => globalThis.__harness.evidence());
  await page.waitForSelector('aside, .card', { timeout: 20000 });
  await page.waitForTimeout(1000);
  if (await page.getByRole('button', { name: 'Desbloquear' }).count()) {
    results.reopenedLocked = true;
    await page.getByPlaceholder('PIN').fill('4826');
    await page.getByRole('button', { name: 'Desbloquear' }).click();
    await page.waitForTimeout(1500);
  }
  await invoke('setup:publicKeys');
  await page.reload();
  await page.waitForSelector('aside', { timeout: 20000 });
  return { app, page, consoleMsgs, shot, ev };
}
const body = (s) => s.page.locator('body').innerText();
const english = (t) => t.split('\n').filter((l) => ENGLISH.test(l) && !/English|WhatsApp|Claude|Anthropic|COACH_/.test(l)).slice(0, 10);
const closeApp = async (s) => { const pr = s.app.process(); await Promise.race([s.app.close().catch(() => {}), new Promise((r) => setTimeout(r, 10000))]); try { pr.kill(); } catch {} };
const step = async (name, fn) => {
  try { await Promise.race([fn(), new Promise((_, rej) => setTimeout(() => rej(new Error('paso sin terminar en 90 s')), 90000))]); } catch (e) { check(name + ' (error del script)', false, String(e && e.message).slice(0, 300)); }
};
const back = async (s) => { await s.page.getByRole('button', { name: '← Planes por hacer' }).first().click().catch(() => {}); await s.page.waitForTimeout(800); };
const openTodo = async (s, cid) => { await back(s); await s.page.locator('.todo-row', { hasText: cid }).first().click(); await s.page.waitForTimeout(1800); };

(async () => {
  let s;
  try {
    const st = path.join(R, 'selftest');
    fs.rmSync(R, { recursive: true, force: true });
    require('child_process').spawnSync(ELECTRON, [HARNESS, `--user-data-dir=${path.join(st, 'userdata')}`, ...CHROMIUM_BLOCK], { env: cleanEnv({ HARNESS_RUN: st, HARNESS_SELFTEST_ONLY: '1' }), timeout: 60000 });
    const selftest = JSON.parse(fs.readFileSync(path.join(st, 'selftest.json'), 'utf8'));
    const allBlocked = Object.values(selftest).every((v) => v.startsWith('blocked'));
    check('0 bloqueo de red verificado antes de abrir la app', allBlocked, selftest);
    if (!allBlocked) throw new Error('network not blocked: stopping');
    // Llave de PRUEBA del coach creada por el arnés en encargos anteriores (inventada).
    fs.cpSync('C:/Users/marco/cf-noche/central-harness/run/userdata', path.join(R, 'userdata'), { recursive: true });

    s = await launch(R);
    const ev0 = await s.ev();
    const cid = (sid) => ev0.services.find((x) => x.id === sid).client.slice(-6);

    // 6a. Prueba de humo a mano: título y buscador.
    await step('humo título', async () => {
      const title = await s.page.title();
      await s.shot('52-00-inicio.jpg');
      check('6 título de la ventana «Central Come Feliz»', /Central Come Feliz/.test(title), title);
      const find = s.page.getByLabel('Buscar cliente');
      await find.click();
      await find.pressSequentially(cid('svc_plan_0001').slice(0, 4), { delay: 80 });
      await s.page.waitForTimeout(800);
      const focused = await s.page.evaluate(() => document.activeElement && document.activeElement.getAttribute('aria-label'));
      const n = await s.page.locator('aside li, aside .thread, aside button.client').count();
      await s.shot('52-01-buscar.jpg');
      check('6 buscador filtra y el cursor sigue en la caja', focused === 'Buscar cliente', { focused, items: n });
      await find.fill('');
    });

    // 1. Planes por hacer.
    let rows = [];
    await step('lista', async () => {
      await s.page.getByRole('button', { name: '🗂 Planes por hacer' }).click();
      await s.page.locator('.todo-row').first().waitFor({ timeout: 20000 });
      await s.page.waitForTimeout(1200);
      const t = await body(s);
      results.texts.lista = t.slice(0, 5000);
      await s.shot('52-10-lista.jpg');
      await s.page.mouse.move(800, 400); await s.page.mouse.wheel(0, 900); await s.page.waitForTimeout(400); await s.shot('52-11-lista-abajo.jpg');
      rows = await s.page.locator('.todo-row').evaluateAll((els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
      results.rows = rows;
      const found = { plan: rows.some((r) => /Plan personalizado|1 mes|Plan ·/i.test(r)), gluteos: rows.some((r) => /Gl[uú]teos/i.test(r)), rutina: rows.some((r) => /Solo rutina/i.test(r)), dieta: rows.some((r) => /Solo dieta/i.test(r)), reto: /Reto Secado/.test(t) };
      check('1 la lista muestra el tipo de plan de cada compra', Object.values(found).every(Boolean), found);
      const sections = await s.page.evaluate(() => [...document.querySelectorAll('h2, h3')].map((e) => e.textContent.trim()).filter((x) => x.length < 70));
      results.sections = sections;
      check('1 un plan reembolsado sale en «Reembolsados»', sections.some((x) => /^Reembolsados/.test(x)) && rows.some((r) => r.includes(cid('svc_reemb_0006')) && /reembols/i.test(r)), sections);
      check('1 el plan en curso (12 semanas) sale en la lista', rows.some((r) => r.includes(cid('svc_activo_0008'))), rows.filter((r) => r.includes(cid('svc_activo_0008'))));
      const n0 = rows.length;
      const box = s.page.getByLabel('Mostrar compras de prueba');
      await box.check(); await s.page.waitForTimeout(1500);
      const rowsOn = await s.page.locator('.todo-row').evaluateAll((els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
      await s.shot('52-12-lista-con-prueba.jpg');
      check('1 compras de prueba: ocultas por defecto, salen con la casilla y marcadas «Prueba»', !rows.some((r) => /Prueba/.test(r)) && rowsOn.length === n0 + 1 && rowsOn.some((r) => /Prueba/.test(r)), { antes: n0, despues: rowsOn.length, prueba: rowsOn.filter((r) => /Prueba/.test(r)) });
      await box.uncheck(); await s.page.waitForTimeout(1000);
      check('1 textos en inglés en la lista', english(t).length === 0, english(t));
    });

    // 2. Ajustes del plan (L3-05: adjustmentDays/nextAdjustment llegan del servidor simulado).
    await step('ajustes', async () => {
      const t = await body(s);
      const rowAct = rows.find((r) => r.includes(cid('svc_activo_0008')) && /12 semanas|3 meses/.test(r)) || '';
      await s.page.locator('.todo-row', { hasText: cid('svc_activo_0008') }).filter({ hasText: /12 semanas|3 meses/ }).first().click().catch(() => {});
      await s.page.waitForTimeout(1800);
      const t2 = await body(s);
      results.texts.planActivo = t2.slice(0, 4000);
      await s.shot('52-20-plan-en-curso.jpg');
      const shown = /pr[oó]ximo ajuste|ajuste.{0,30}(d[ií]a 28|28)/i.test(rowAct + t + t2);
      check('2 la Central muestra el próximo ajuste del plan (día 28, con fecha)', shown, { fila: rowAct.slice(0, 200), textoAjuste: (t2.match(/[^\n]*ajust[^\n]*/gi) || []).slice(0, 4) });
      await back(s);
    });

    // 4. PDF: plantilla + «Ver PDF» (A4 de la app) y comparación Carta/A4 con las opciones de la biblioteca.
    await step('pdf', async () => {
      await openTodo(s, cid('svc_plan_0001'));
      const picker = s.page.getByLabel('Plantilla');
      const opts = await picker.locator('option').allTextContents();
      results.templates = opts;
      await picker.selectOption({ index: 1 });
      await s.page.getByRole('button', { name: 'Usar plantilla' }).click();
      await s.page.waitForTimeout(1200);
      const t = await body(s);
      check('4 la Central ofrece elegir el papel (Carta o A4) al imprimir', /Carta|Letter|Tamaño del papel|papel/i.test(t), (t.match(/[^\n]*(Carta|papel|A4)[^\n]*/gi) || []).slice(0, 5));
      await s.page.getByRole('button', { name: 'Ver PDF' }).first().scrollIntoViewIfNeeded();
      await s.shot('52-40-editor-ver-pdf.jpg');
      await s.page.getByRole('button', { name: 'Ver PDF' }).first().click();
      for (let i = 0; i < 90 && !(await s.ev()).prints.length; i++) await s.page.waitForTimeout(500);
      await s.page.waitForTimeout(3000);
      const e = await s.ev();
      results.prints = e.prints;
      results.savedPdfs = e.savedPdfs;
      results.openedPaths = e.openedPaths;
      check('4 «Ver PDF» genera el PDF en la PC (printToPDF) y lo guarda', e.prints.length >= 1 && e.savedPdfs.length >= 1 && fs.existsSync(e.savedPdfs[0]), { prints: e.prints.map((p) => ({ appOptions: p.appOptions, cssPage: p.cssPage })), saved: e.savedPdfs, abrir: e.openedPaths });
      const after = await body(s);
      check('4 tras «Ver PDF» no sale ningún error', !/No se pudo/.test(after), (after.match(/[^\n]*No se pudo[^\n]*/g) || []));
      await s.shot('52-41-tras-ver-pdf.jpg');
    });

    // 6b. Prueba de humo: editor (título, + Alimento, + Ejercicio, Duplicar día, borrador guardado).
    await step('humo editor', async () => {
      const title = s.page.getByPlaceholder('Título, por ejemplo «Plan de 4 semanas»');
      await title.fill('Plan de prueba QA 52 (ficticio)');
      const food = s.page.getByLabel('Alimento de la lista para el día 1', { exact: true });
      const foodOpt = await s.page.evaluate(() => { const o = document.querySelector('#plan-foods option'); return o && o.value; });
      await food.fill(foodOpt || 'Arroz');
      await s.page.getByLabel('Gramos del alimento, día 1', { exact: true }).fill('150');
      await s.page.getByLabel('Añadir el alimento al día 1', { exact: true }).click();
      await s.page.waitForTimeout(300);
      const foodLine = await s.page.getByLabel('Añadir el alimento al día 1', { exact: true }).locator('xpath=..').innerText();
      const exOpt = await s.page.evaluate(() => { const l = document.querySelector('[aria-label="Ejercicio de la biblioteca para el día 1"]'); const dl = l && document.getElementById(l.getAttribute('list')); return dl && dl.querySelector('option') && dl.querySelector('option').value; });
      await s.page.getByLabel('Ejercicio de la biblioteca para el día 1', { exact: true }).fill(exOpt || 'Sentadilla');
      await s.page.getByLabel('Añadir el ejercicio al día 1', { exact: true }).click();
      await s.page.waitForTimeout(300);
      const exLine = await s.page.getByLabel('Añadir el ejercicio al día 1', { exact: true }).locator('xpath=..').innerText();
      const daysBefore = await s.page.locator('[aria-label^="Nombre del día"]').count();
      await s.page.getByLabel('Duplicar el día 1', { exact: true }).click();
      await s.page.waitForTimeout(1500);
      const daysAfter = await s.page.locator('[aria-label^="Nombre del día"]').count();
      await s.page.waitForTimeout(1500);
      const t = await body(s);
      await s.page.getByLabel('Añadir el alimento al día 1', { exact: true }).scrollIntoViewIfNeeded();
      await s.shot('52-60-editor-humo.jpg');
      check('6 + Alimento añade la línea', /Añadido a/.test(foodLine), foodLine.slice(0, 200));
      check('6 + Ejercicio añade el ejercicio', !/Elige|error/i.test(exLine), exLine.slice(0, 200));
      check('6 Duplicar día añade un día', daysAfter === daysBefore + 1, { daysBefore, daysAfter });
      check('6 «Borrador guardado en esta PC»', /Borrador guardado en esta PC/.test(t), (t.match(/[^\n]*Borrador[^\n]*/g) || []));
      results.texts.editor = t.slice(0, 6000);
      check('6 textos en inglés en el editor', english(t).length === 0, english(t));
    });

    // 5. Avisos: cupo, dos planes a la vez, error de «Ver PDF» sin contenido, entrega rechazada.
    await step('cupo', async () => {
      await back(s);
      const cap = s.page.getByLabel('Cupo semanal de planes nuevos');
      const save = s.page.getByRole('button', { name: 'Guardar cupo' });
      const out = {};
      for (const v of ['0', '-3', '1000', '12']) {
        await cap.fill(v);
        await save.click().catch(() => {});
        await s.page.waitForTimeout(900);
        const box = await s.page.locator('h2', { hasText: 'Cupo semanal' }).locator('xpath=..').innerText().catch(() => '');
        out[v] = { aviso: box.split('\n').slice(-3).join(' | ').slice(0, 250), servidor: (await s.ev()).planLimitSet };
        if (v === '1000') { await s.page.locator('h2', { hasText: 'Cupo semanal' }).scrollIntoViewIfNeeded(); await s.shot('52-50-cupo-invalido.jpg'); }
      }
      await s.page.locator('h2', { hasText: 'Cupo semanal' }).scrollIntoViewIfNeeded();
      await s.shot('52-51-cupo-12.jpg');
      results.cupo = out;
      check('5 cupo: 12 se guarda en el servidor simulado', out['12'].servidor === 12, out['12']);
      check('5 cupo: valores inválidos (-3, 1000) no se envían y hay aviso', out['-3'].servidor !== -3 && out['1000'].servidor !== 1000, out);
    });
    await step('dos planes', async () => {
      const row = s.page.locator('.todo-row', { hasText: cid('svc_doble_0007') }).filter({ hasText: /2 meses|8 semanas/ });
      const rowTxt = (await row.allInnerTexts()).join(' | ');
      await row.first().click(); await s.page.waitForTimeout(1800);
      const t = await body(s);
      const deliver = s.page.getByRole('button', { name: 'Entregar plan' });
      const disabled = (await deliver.count()) ? await deliver.first().isDisabled() : 'sin botón';
      await s.shot('52-52-dos-planes.jpg');
      check('5 dos planes a la vez: aviso claro y «Entregar plan» bloqueado', /dos planes a la vez/.test(rowTxt + t) && disabled !== false, { fila: rowTxt.slice(0, 200), entregarDesactivado: disabled, aviso: (t.match(/[^\n]*dos planes a la vez[^\n]*/) || [''])[0] });
    });
    await step('error ver pdf vacío', async () => {
      await openTodo(s, cid('svc_gluteos_0002'));
      await s.page.getByRole('button', { name: 'Ver PDF' }).first().click();
      await s.page.waitForTimeout(2000);
      const t = await body(s);
      const msg = (t.match(/[^\n]*(falta|vac[ií]o|título|Escribe|no es válido|No se pudo)[^\n]*/i) || [''])[0];
      await s.shot('52-53-error-pdf-vacio.jpg');
      check('5 «Ver PDF» de un plan vacío da un aviso entendible', !!msg, msg);
    });
    await step('entrega rechazada', async () => {
      await openTodo(s, cid('svc_plan_0001'));
      const d = s.page.getByRole('button', { name: 'Entregar plan' });
      if (await d.count()) { await d.first().click(); await s.page.waitForTimeout(1500); }
      const e = await s.ev();
      const last = results.dialogs.at(-1) || '';
      await s.shot('52-54-confirmar-entrega.jpg');
      check('5 «Entregar plan» pide confirmación (rechazada por el arnés) y no envía nada', /^rechazado: ¿Entregar el plan\?/.test(last) && !e.refusedDeliver, { dialogo: last.slice(0, 250), refusedDeliver: e.refusedDeliver || null });
    });

    // 3. Asistente de la llave (L3-32): el cliente B «cambia de teléfono» con una llave INVENTADA del arnés.
    await step('llave', async () => {
      const id = await s.app.evaluate(() => globalThis.__harness.rotateKey(1));
      await s.page.getByRole('button', { name: '← Planes por hacer' }).count();
      // Abrir el chat del cliente B desde la barra lateral.
      await s.page.reload(); await s.page.waitForSelector('aside', { timeout: 20000 }); await s.page.waitForTimeout(1500);
      await s.page.locator('aside').getByText(id.slice(-6)).first().click();
      await s.page.waitForTimeout(2500);
      const t = await body(s);
      results.texts.llave = t.slice(0, 3000);
      await s.shot('52-30-llave-cambio.jpg');
      const warn = /La llave de chat de este cliente cambió/.test(t);
      check('3 aviso de llave cambiada con los dos códigos', warn && /Código que conocías/.test(t) && /Código nuevo/.test(t), (t.match(/[^\n]*Código[^\n]*/g) || []).slice(0, 3));
      const wizard = /Paso 1|1\.\s|Pídele|C[oó]digo de seguridad del chat/i.test(t);
      const copyBtn = await s.page.getByRole('button', { name: /Copiar|WhatsApp/ }).count();
      check('3 asistente de 3 pasos (pedir el código por WhatsApp con texto listo, comparar, aceptar)', wizard, { pasosVisibles: wizard, botonesCopiarOWhatsApp: copyBtn });
      const accept = s.page.getByRole('button', { name: 'Ya lo comprobé con mi cliente: aceptar la llave nueva' });
      if (await accept.count()) {
        await accept.click(); await s.page.waitForTimeout(2000);
        const t2 = await body(s);
        await s.shot('52-31-llave-aceptada.jpg');
        check('3 al aceptar (llave inventada) desaparece el aviso', !/La llave de chat de este cliente cambió/.test(t2), results.dialogs.filter((d) => /código/.test(d)).slice(-1));
      }
    });

    // 6c. Bloqueo con PIN (inventado) y reapertura: el borrador sigue.
    await step('bloqueo', async () => {
      await s.page.getByRole('button', { name: '🔒 Bloqueo' }).click(); await s.page.waitForTimeout(800);
      await s.page.getByLabel('Bloquear después de').selectOption('5');
      await s.page.getByLabel('PIN nuevo', { exact: true }).fill('4826');
      await s.page.getByLabel('Repite el PIN nuevo').fill('4826');
      await s.page.getByRole('button', { name: 'Guardar', exact: true }).click(); await s.page.waitForTimeout(1000);
      await s.shot('52-61-bloqueo-ajustes.jpg');
      await s.page.getByRole('button', { name: 'Bloquear ahora' }).click(); await s.page.waitForTimeout(1200);
      const locked = await body(s);
      await s.shot('52-62-bloqueada.jpg');
      const pin = s.page.getByPlaceholder('PIN', { exact: true });
      await pin.fill('0000'); await s.page.getByRole('button', { name: 'Desbloquear' }).click(); await s.page.waitForTimeout(1000);
      const wrong = await body(s);
      await s.shot('52-63-pin-incorrecto.jpg');
      await pin.fill('4826'); await s.page.getByRole('button', { name: 'Desbloquear' }).click(); await s.page.waitForTimeout(1500);
      const open = await body(s);
      check('6 bloquear ahora y desbloquear con el PIN', /bloqueada/.test(locked) && !/La Central está bloqueada/.test(open), { pinIncorrecto: (wrong.match(/[^\n]*(incorrect|no es|PIN)[^\n]*/gi) || []).slice(0, 3) });
    });

    const evZ = await s.ev();
    results.console = s.consoleMsgs;
    await closeApp(s);
    // Reabrir: el borrador del plan sigue.
    s = await launch(R);
    await step('reabrir', async () => {
      const locked = !!results.reopenedLocked;
      await s.page.getByRole('button', { name: '🗂 Planes por hacer' }).click();
      await s.page.locator('.todo-row').first().waitFor({ timeout: 20000 });
      await openTodo(s, cid('svc_plan_0001'));
      const v = await s.page.getByPlaceholder('Título, por ejemplo «Plan de 4 semanas»').inputValue();
      const days = await s.page.locator('[aria-label^="Nombre del día"]').count();
      await s.shot('52-64-reabierta-borrador.jpg');
      check('6 al reabrir (abre bloqueada) el borrador sigue', v === 'Plan de prueba QA 52 (ficticio)', { abreBloqueada: !!locked, titulo: v, dias: days });
    });
    const evZ2 = await s.ev();
    await closeApp(s);
    const all = [...evZ.blocked, ...evZ2.blocked];
    check('Z nada se entregó ni salió de la PC', !evZ.refusedDeliver && !evZ2.refusedDeliver && all.every((b) => !/come-feliz|workers\.dev/.test(b)), { simulated: [...new Set([...evZ.requests, ...evZ2.requests])], blocked: [...new Set(all)], openExternal: evZ.openedExternal });
  } catch (e) {
    console.error('ERROR', e && e.stack);
    results.error = String(e && e.stack);
    if (s) { await s.shot('52-error.jpg').catch(() => {}); await closeApp(s); }
  }
  fs.writeFileSync(path.join(H, 'results52.json'), JSON.stringify(results, null, 2));
})().then(() => process.exit(0));
