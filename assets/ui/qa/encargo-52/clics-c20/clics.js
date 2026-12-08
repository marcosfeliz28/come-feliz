// QA 52 · Agente F · cada clic. Uso: node clics.js <salida.jsonl> [filtroPantallas]
// Solo toca emulator-5564. Para cada pantalla: la abre, lista TODOS los nodos clickable/checkable
// (bajando la pantalla), toca cada uno, compara el árbol antes/después y vuelve al estado inicial.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ADB = path.join(process.env.LOCALAPPDATA, 'Android/Sdk/platform-tools/adb.exe');
const SERIAL = 'emulator-5564';
const PKG = 'com.marcosfeliz.comefeliz.qa';
const OUT = process.argv[2] || 'clics.jsonl';
const ONLY = process.argv[3] ? new RegExp(process.argv[3]) : null;
const SHOTS = path.join(path.dirname(OUT), 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

// Botones que enviarían algo o borrarían todo: se prueban a mano (abrir y cancelar).
const MANUAL = /delete all my data|borrar todos|sign out|cerrar sesi|^send$|^send message|delete (my )?account/i;
const BENIGN_OK = /^(ok|got it|close|cerrar|entendido|aceptar|not now|ahora no|cancel|cancelar|no)$/i;

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const adb = (...args) => execFileSync(ADB, ['-s', SERIAL, ...args], { encoding: 'utf8', maxBuffer: 1 << 26, timeout: 60000 });
const sh = (cmd) => { try { return adb('shell', cmd); } catch (e) { return String(e.stdout || ''); } };

function parse(xml) {
  const nodes = [];
  for (const m of xml.matchAll(/<node [^>]*?\/?>/g)) {
    const s = m[0];
    const g = (k) => { const r = s.match(new RegExp(' ' + k + '="([^"]*)"')); return r ? r[1] : ''; };
    const b = g('bounds').match(/\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]/);
    if (!b) continue;
    nodes.push({
      text: dec(g('text')), desc: dec(g('content-desc')), rid: g('resource-id'), cls: g('class'), pkg: g('package'),
      clickable: g('clickable') === 'true', checkable: g('checkable') === 'true', checked: g('checked') === 'true',
      enabled: g('enabled') === 'true', selected: g('selected') === 'true',
      x1: +b[1], y1: +b[2], x2: +b[3], y2: +b[4],
    });
  }
  return nodes;
}
const dec = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#\d+;/g, '').trim();

function dump() {
  for (let i = 0; i < 3; i++) {
    sh('uiautomator dump /sdcard/qa52f.xml');
    const xml = sh('cat /sdcard/qa52f.xml');
    if (xml.includes('<hierarchy')) return parse(xml);
    sleep(800);
  }
  return [];
}
const resumed = () => (sh('dumpsys activity activities').match(/ResumedActivity[^\n]*/) || [''])[0].trim();
const sig = (ns) => ns.map((n) => `${n.cls}|${n.text}|${n.desc}|${n.checked}|${n.x1},${n.y1},${n.x2},${n.y2}`).join('\n');
const labelSet = (ns) => new Set(ns.map((n) => n.desc || n.text).filter(Boolean));

function labelOf(n, ns) {
  if (n.desc) return n.desc;
  if (n.text) return n.text;
  const inner = ns.filter((o) => o !== n && o.x1 >= n.x1 && o.y1 >= n.y1 && o.x2 <= n.x2 && o.y2 <= n.y2 && (o.text || o.desc)).map((o) => o.text || o.desc);
  return inner.join(' · ') || (n.rid ? '#' + n.rid : `(sin etiqueta ${n.cls.split('.').pop()} @${n.x1},${n.y1})`);
}
// Texto de cabecera: primeros textos de contenido, sin la barra superior ni la inferior.
function heading(ns) {
  const skip = /^(come feliz|back|home|see your profile|p)$/i;
  return ns.filter((n) => /\w/.test(n.text) && n.y1 >= 160 && n.y1 < 1440 && !skip.test(n.text)).sort((a, b) => a.y1 - b.y1).slice(0, 3).map((n) => n.text).join(' | ').slice(0, 160);
}
const isDialog = (ns) => ns.some((n) => /^android:id\/(button[123]|alertTitle|message)$/.test(n.rid));
const dialogText = (ns) => ns.filter((n) => /alertTitle|message|button\d/.test(n.rid)).map((n) => n.text).join(' / ');

// Lista de elementos tocables de un dump (con clave única por etiqueta + ocurrencia).
function targets(ns) {
  const app = ns.filter((n) => n.pkg === PKG);
  const t = app.filter((n) => (n.clickable || n.checkable) && n.x2 > n.x1 && n.y2 > n.y1);
  const seen = {};
  return t.map((n) => {
    const label = labelOf(n, app);
    const k = label + '#' + (seen[label] = (seen[label] || 0) + 1);
    return { node: n, label, key: k };
  });
}
const inBar = (n) => n.y1 >= 1440; // barra inferior fija
const visible = (n) => inBar(n) || (Math.min(n.y2, 1440) - Math.max(n.y1, 0) >= 40);

function swipeDown() { sh('input swipe 360 1250 360 550 700'); sleep(900); }
function swipeTop() { for (let i = 0; i < 12; i++) sh('input swipe 360 400 360 1400 120'); sleep(700); }

function tap(n) {
  const y2 = inBar(n) ? n.y2 : Math.min(n.y2, 1440);
  const y1 = Math.max(n.y1, 0);
  const x = Math.round((n.x1 + n.x2) / 2), y = Math.round((y1 + y2) / 2);
  sh(`input tap ${x} ${y}`);
}

function deepLink(route) { sh(`am start -W -a android.intent.action.VIEW -d "comefeliz-qa:///${route}" ${PKG}`); }

// Reabre sin parar la app (empuja una instancia nueva). Vale si el árbol coincide con la base.
function softOpen(scr, base) {
  if (scr.chain) return false;
  deepLink(scr.route); sleep(1000);
  const ns = dump();
  return sig(ns) === sig(base) ? ns : false;
}
// Espera a que la cabecera deje de ser `prev` y no cambie entre dos volcados seguidos.
function waitStable(prev) {
  let last = '';
  for (let i = 0; i < 10; i++) {
    sleep(700);
    const h = heading(dump());
    if (h && h !== prev && h === last) return h;
    last = h;
  }
  return last;
}
// Abre la pantalla limpia: para la app, abre el enlace y aplica la cadena de toques.
function coldOpen(scr) {
  sh(`am force-stop ${PKG}`);
  deepLink('today'); // inicio real: así la pantalla tiene historial y su botón Atrás
  const hToday = waitStable(null);
  deepLink(scr.route);
  waitStable(hToday); // c20: espera a que la pantalla pedida esté pintada (la c19 volcaba antes de tiempo)
  for (const re of scr.chain || []) {
    let ok = false;
    for (let p = 0; p < 10 && !ok; p++) {
      const ns = dump();
      const t = targets(ns).find((x) => re.test(x.label) && visible(x.node));
      if (t) { tap(t.node); sleep(2500); ok = true; } else swipeDown();
    }
    if (!ok) return false;
  }
  return true;
}

function dismissDialog(ns) {
  const b2 = ns.find((n) => n.rid === 'android:id/button2');
  const b1 = ns.find((n) => n.rid === 'android:id/button1');
  if (b2) { tap(b2); return 'Cancelar (' + b2.text + ')'; }
  if (b1 && BENIGN_OK.test(b1.text)) { tap(b1); return b1.text; }
  sh('input keyevent 4'); return 'Atrás';
}

function shot(name) {
  const f = path.join(SHOTS, name + '.png');
  fs.writeFileSync(f, execFileSync(ADB, ['-s', SERIAL, 'exec-out', 'screencap', '-p'], { maxBuffer: 1 << 26 }));
  return path.basename(f);
}

const DEADEND = /not available|coming soon|can[’']t buy|unavailable|not yet available|no disponible|próximamente/i;
const BACKISH = /^(back|close|cancel|done|home|atrás|cerrar|cancelar|listo|not now|go back|ok)/i;

function crawl(scr, out) {
  const log = (o) => { out.write(JSON.stringify({ screen: scr.name, ...o }) + '\n'); };
  if (!coldOpen(scr)) { log({ key: '-', label: '-', kind: 'error', detail: 'no se pudo abrir la pantalla (cadena)' }); return; }
  // 1) Descubrir: bajar hasta el final y anotar en qué página aparece cada elemento.
  const found = new Map();
  let prev = '', pages = [];
  for (let p = 0; p < 15; p++) {
    const ns = dump();
    const s = sig(ns);
    if (s === prev) break;
    prev = s;
    pages.push(heading(ns));
    if (p === 0 && ns[0] && ns[0].pkg !== PKG) { log({ key: '-', label: '-', kind: 'error', detail: 'la pantalla no abre en la app: ' + resumed() }); return; }
    for (const t of targets(ns)) if (!found.has(t.key) && visible(t.node)) found.set(t.key, { ...t, page: p });
    swipeDown();
  }
  const base = coldOpen(scr) && dump();
  const baseHead = heading(base);
  log({ key: '-', label: '-', kind: 'pantalla', detail: `${found.size} elementos · ${pages.length} páginas · ${baseHead}` });
  let cur = base, curPage = 0;
  let i = 0;
  for (const [key, t] of found) {
    i++;
    const rec = { key, label: t.label, cls: t.node.cls.split('.').pop(), page: t.page };
    if (MANUAL.test(t.label)) { log({ ...rec, kind: 'manual', detail: 'no tocado por el script (enviaría/borraría): revisado a mano' }); continue; }
    // 2) Llevar el elemento a la vista.
    if (curPage > t.page || !cur) { cur = softOpen(scr, base); if (!cur) { coldOpen(scr); cur = dump(); } curPage = 0; }
    while (curPage < t.page) { swipeDown(); curPage++; cur = null; }
    if (!cur) cur = dump();
    let tg = targets(cur).find((x) => x.key === key && visible(x.node));
    for (let extra = 0; !tg && extra < 2; extra++) { swipeDown(); curPage++; cur = dump(); tg = targets(cur).find((x) => x.key === key && visible(x.node)); }
    if (!tg) { log({ ...rec, kind: 'no-localizado', detail: 'no se pudo volver a encontrar en el árbol' }); cur = null; curPage = 99; continue; }
    const n = tg.node;
    if (!n.enabled) { log({ ...rec, kind: 'deshabilitado', detail: 'enabled=false en el árbol (no responde por diseño)' }); continue; }
    const before = cur;
    if (/EditText/.test(n.cls)) { tap(n); sleep(800); sh('input keyevent 4'); log({ ...rec, kind: 'campo', detail: 'campo de texto: se puede enfocar/escribir' }); cur = null; curPage = 99; continue; }
    tap(n);
    sleep(900);
    let after = dump();
    let topPkg = after[0] ? after[0].pkg : '';
    // Fuera de la app
    if (topPkg && topPkg !== PKG && !isDialog(after)) {
      sleep(1500); after = dump(); topPkg = after[0] ? after[0].pkg : '';
    }
    if (topPkg && topPkg !== PKG && !isDialog(after)) {
      const act = resumed();
      // Sin capturas fuera de la app (Chrome, Gmail, WhatsApp…): solo a qué app sale.
      log({ ...rec, kind: 'sale-de-app', detail: `${(act.match(/ ([\w.]+)\/[\w.$]+/) || [, act])[1]}` });
      sh('input keyevent 4'); sleep(1500);
      let back = dump();
      if (!back[0] || back[0].pkg !== PKG) { sh('input keyevent 4'); sleep(1000); }
      cur = null; curPage = 99; continue;
    }
    if (isDialog(after)) {
      const dt = dialogText(after);
      const how = dismissDialog(after); sleep(1000);
      log({ ...rec, kind: 'dialogo', detail: `abre diálogo: «${dt}» → cerrado con ${how}` });
      if (topPkg !== PKG) { /* permiso del sistema */ }
      cur = dump(); if (sig(cur) !== sig(before)) { cur = null; curPage = 99; }
      continue;
    }
    if (!after.length) { sleep(2000); after = dump(); }
    if (!after.length) { log({ ...rec, kind: 'volcado-fallido', detail: 'uiautomator no pudo leer la pantalla (animación continua); revisar a mano' }); cur = null; curPage = 99; continue; }
    if (sig(after) === sig(before)) {
      sleep(2000); after = dump();
      if (sig(after) === sig(before)) {
        const isField = /EditText/.test(n.cls);
        const kind = isField ? 'campo' : 'sin-cambio';
        const extra = isField ? {} : { shot: shot(`${scr.name}-${i}-sincambio`) };
        log({ ...rec, kind, detail: isField ? 'campo de texto: enfoca (sin teclado en pantalla)' : 'el árbol no cambió tras 3,3 s', ...extra });
        cur = after; continue;
      }
    }
    // Cambió algo
    const bl = labelSet(before), al = labelSet(after);
    const added = [...al].filter((x) => !bl.has(x)), removed = [...bl].filter((x) => !al.has(x));
    const hA = heading(after), hB = heading(before);
    const tgAfter = targets(after).find((x) => x.key === key);
    if (n.checkable && tgAfter && tgAfter.node.checked !== n.checked && added.length + removed.length < 6) {
      tap(tgAfter.node); sleep(1000);
      log({ ...rec, kind: 'interruptor', detail: `checked ${n.checked}→${!n.checked} (restaurado)` });
      cur = dump(); if (sig(cur) !== sig(before)) { cur = null; curPage = 99; }
      continue;
    }
    const frac = (added.length + removed.length) / Math.max(1, bl.size + al.size);
    const nav = frac > 0.5 || (removed.length > 6 && added.length > 3);
    if (nav) {
      const clickAfter = targets(after).map((x) => x.label);
      const hasExit = clickAfter.some((l) => BACKISH.test(l));
      const dead = DEADEND.test(after.map((x) => x.text + ' ' + x.desc).join(' '));
      const hasBar = after.some((x) => x.pkg === PKG && x.clickable && x.y1 >= 1440);
      const kind = !hasExit && !hasBar ? 'callejon' : 'navega';
      const o = { ...rec, kind, detail: `→ ${hA}${dead ? ' · [texto «no disponible/próximamente»]' : ''}${kind === 'callejon' ? ' · sin Atrás/Cerrar ni barra inferior' : ''}` };
      if (kind === 'callejon' || dead) o.shot = shot(`${scr.name}-${i}-${kind}`);
      log(o);
      sh('input keyevent 4'); sleep(1500);
      cur = dump();
      if (!cur[0] || cur[0].pkg !== PKG || sig(cur) !== sig(before)) {
        if (!cur[0] || cur[0].pkg !== PKG) log({ ...rec, kind: 'nota', detail: 'Atrás sacó de la app' });
        cur = null; curPage = 99;
      }
    } else {
      log({ ...rec, kind: 'cambia-aqui', detail: `+[${added.slice(0, 4).join(' ; ').slice(0, 200)}] −[${removed.slice(0, 4).join(' ; ').slice(0, 200)}]${hA !== hB ? ' · cabecera: ' + hA : ''}` });
      cur = null; curPage = 99; // reabrir limpia para el siguiente
    }
  }
}

const SCREENS = [
  '', 'today', 'training', 'log', 'plans', 'coach', 'progress', 'settings',
  'add', 'chat', 'checkin', 'coach-send?kind=week', 'coach-send?kind=today', 'coach-send?kind=hello', 'compare', 'consistency', 'copy-meal?meal=breakfast',
  'custom-food', 'diagnostics', 'exercise?id=ab-wheel-rollout', 'exercises', 'export-data', 'fasting', 'goals', 'guide', 'habits', 'intake',
  'key-check', 'macros', 'meal?meal=breakfast', 'measurements', 'month', 'my-foods', 'my-plan', 'my-supplements', 'new-phone', 'pending-photos',
  'photo?meal=breakfast', 'plan-eligibility?product=guide', 'plan-product?kind=guide', 'plan-product?kind=plan&weeks=8', 'plate', 'premium', 'privacy-info', 'profile',
  'progress-photos', 'protein-split', 'recipe', 'records-compare', 'records', 'reminders', 'routine-edit', 'routines', 'save-meal?meal=breakfast',
  'saved-meals?meal=breakfast', 'scan', 'share', 'supplements', 'training-in-progress', 'voice?meal=breakfast', 'weekly-review', 'weight', 'what-to-eat', 'wins',
  'workout-agenda', 'workout-exercise?id=ab-wheel-rollout', 'workout-library', 'workout-map', 'workout-tools', 'workout',
].map((r) => ({ name: r === '' ? 'inicio' : r.replace(/[?&=]/g, '_'), route: r }));
SCREENS.push({ name: 'food(arroz)', route: 'add?q=rice', chain: [/^White rice \(cooked with oil\)/] });
SCREENS.push({ name: 'routine-run(Rutina Prueba)', route: 'routines', chain: [/^Start/i] });
SCREENS.push({ name: 'routine-edit(Rutina Prueba)', route: 'routines', chain: [/^Edit/i] });
// Pantallas que cambian ajustes guardados: al final.
const LAST = ['settings', 'profile', 'goals', 'macros', 'protein-split', 'reminders', 'privacy-info'];
SCREENS.sort((a, b) => LAST.indexOf(a.name) - LAST.indexOf(b.name));
SCREENS.push({ name: 'onboarding', route: 'onboarding' });

const out = { write: (l) => fs.appendFileSync(OUT, l) }; // síncrono: el bucle usa esperas bloqueantes
for (const scr of SCREENS) {
  if (ONLY && !ONLY.test(scr.name)) continue;
  const t0 = Date.now();
  try { crawl(scr, out); } catch (e) { out.write(JSON.stringify({ screen: scr.name, key: '-', kind: 'error', detail: String(e.message).slice(0, 300) }) + '\n'); }
  console.log(scr.name, Math.round((Date.now() - t0) / 1000) + 's');
}
