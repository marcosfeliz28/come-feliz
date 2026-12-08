#!/usr/bin/env node
// Genera los «paquetes de código» (Markdown con numeración de líneas) para revisores externos.
// Uso:  node docs/paquete-codigo/build-code-packs.mjs [--ref wt/cand15] [--repo /ruta/repo] [--out docs/paquete-codigo]
// Lee el código con `git archive <ref>` (solo lectura, nunca modifica la rama).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const REPO = path.resolve(arg('repo', process.cwd()));
const REF = arg('ref', 'wt/cand15');
const OUT = path.resolve(arg('out', path.join(REPO, 'docs/paquete-codigo')));
const LIMIT = 350 * 1024;          // bytes por paquete
const SPLIT_BIG = 15 * 1024 * 1024; // TODO-EN-UNO se parte si pasa de esto
const MAX_FILE = 200 * 1024;       // un archivo de código mayor se omite (es dato)

const git = (...a) => execFileSync('git', ['-C', REPO, ...a], { maxBuffer: 1 << 30 }).toString('utf8');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-src-'));
execFileSync('bash', ['-c', `git -C '${REPO}' archive '${REF}' | tar -x -C '${tmp}'`]);
const REFSHA = git('rev-parse', '--short', REF).trim();

// Último commit que tocó cada archivo (primera aparición en el log = el más nuevo)
const lastSha = new Map();
{
  let cur = null;
  for (const l of git('log', '--format=@@%h', '--name-only', REF).split('\n')) {
    if (l.startsWith('@@')) cur = l.slice(2);
    else if (l && !lastSha.has(l)) lastSha.set(l, cur);
  }
}

const walk = (d, rel = '') => fs.readdirSync(path.join(d, rel), { withFileTypes: true }).flatMap(e => {
  const r = rel ? rel + '/' + e.name : e.name;
  return e.isDirectory() ? (e.name === 'node_modules' || e.name === '.git' ? [] : walk(d, r)) : [r];
});
const all = walk(tmp).sort();

const ROOTS = /^(src|server|coach-app|scripts|plugins|modules|app\.config\.ts|eas\.json|metro\.config\.js|metro\.store-stubs\.js|jest\.global-setup\.js|eslint\.config\.js|tsconfig\.json|package\.json)/;
const CODE_EXT = /\.(tsx?|jsx?|mjs|cjs|sql|css|html|jsonc|swift|kt|java)$/;
const JSON_OK = /(^|\/)(package|tsconfig|eas|expo-module\.config)\.json$/;
const isTest = p => /(\.test\.|\.spec\.|\/__tests__\/|\/test\/|\/testSupport\/)/.test(p);
const EXCLUDE = [
  /(^|\/)node_modules\//, /package-lock\.json$/, /\.lock$/, /\.db$/, /(^|\/)\.env/, /__snapshots__|\.snap$/,
  /repdb/i, /^server\/bench\//, /^server\/migrations-products\//, /^server\/products\/(rows|build)\.ts$/,
  /^src\/i18n\/en\.ts$/, /^src\/data\/foods-latam\.ts$/, /^coach-app\/package-lock/,
];
const isSource = p => ROOTS.test(p) && !EXCLUDE.some(r => r.test(p)) && (CODE_EXT.test(p) || JSON_OK.test(p));

const sources = all.filter(p => isSource(p) && !isTest(p));
const tests = all.filter(p => ROOTS.test(p) && isTest(p) && /\.(tsx?|js|mjs|cjs)$/.test(p) && !/helpers|testSupport|fixtures/.test(p) || /^src\/testSupport\//.test(p) && false);

// ---- Áreas (la primera que coincide gana; el orden importa) ----
const A = (id, title, ...pats) => ({ id, title, pats });
const AREAS = [
  A('12-i18n-es', 'Textos en español (i18n)', /^src\/i18n\/(es|index)\.ts$/),
  A('10-config-build-seguridad', 'Configuración, build y seguridad de build',
    /^app\.config\.ts$/, /^src\/config\.ts$/, /^plugins\//, /^scripts\//, /^metro\./, /^eas\.json$/, /^package\.json$/,
    /^tsconfig\.json$/, /^jest\.global-setup/, /^eslint\.config/, /^modules\//, /^src\/data\/store-stubs\//),
  A('08-servidor', 'Servidor (Cloudflare Worker)', /^server\//),
  A('09-central', 'Central del coach (Electron)', /^coach-app\//),
  A('11-backup-privacidad-borrado', 'Copia de seguridad, privacidad y borrado',
    /lib\/(backup|backupExclusion|backupExclusionNative|deleteAllData|deviceDataPolicy|aiConsent)\.ts$/, /DeleteAllDataModal/, /app\/privacy-info/, /lib\/diagnostics\.ts/, /app\/diagnostics/),
  A('07-chat-cifrado-y-notificaciones', 'Chat cifrado y notificaciones',
    /lib\/(chat|coachMessages|coachKeyPin|notifications|push|pushPrefs|reminder|reminderPlan|checkinReminder)/, /lib\/chat/, /app\/(chat|coach-send|reminders)\.tsx/, /\(tabs\)\/coach\.tsx/,
    /components\/(chatView|chatUnavailable|coachEditorial|coachServicesEditorial|CoachCard|CheckInReminderCard)/, /lib\/(coachLayout|coachRoutes|coachTips|coaches)\.ts/, /data\/coachTips/),
  A('06-cobro-compras', 'Cobro, compras, premium y paywall',
    /lib\/(purchases|products|refunds|credits|ads|ads\.web|tiers|restoreFlow|planPurchaseConfirm|account|accountState|accountIdentityEpoch|session|identity|deviceBinding|useAccountEpochVersion|useActiveSessionIdentity)\.ts$/,
    /app\/(premium|redeem)\.tsx/, /components\/(MacrosLock|LockedCard|AdBanner|AccountCard)/, /store\/access\.ts/),
  A('05-planes-retos', 'Planes, retos, guía, formulario, mi plan y check-in',
    /lib\/(plans|plan[A-Z]\w*|access\w*|serviceCatalog|guide\w*|reto\w*|intake\w*|checkin\w*|coachLayout)\.ts$/, /lib\/(plansPreviewContent|planTemplates)\.ts$/,
    /app\/(guide|intake|my-plan|checkin|plan-eligibility|plan-product|pending-photos|progress-photos)\.tsx/, /\(tabs\)\/plans\.tsx/,
    /components\/(PlansBanner|PlansWelcome|PlanRunCard|PhotoPackCard|BackPhotoRow)/, /lib\/(progressPhotos|photo\w*)\.ts$/),
  A('04-suplementos', 'Suplementos', /lib\/(supplement\w*|useSupplementsTaking)\.ts$/, /app\/(supplement|supplements|my-supplements)\.tsx/,
    /components\/(supplement\w*|SupplementCategoryIcon)/, /data\/supplementsFeatured\.ts$/, /data\/supplements\//, /scripts\/.*supplement/),
  A('03-rutina', 'Rutina, ejercicios, mapa corporal y registros de medios',
    /lib\/(exercise\w*|workout\w*|routine\w*|personalRoutine\w*|legacyRoutine\w*|legacyWorkout\w*|muscles|sw15\w*|atlasBridge|ownExercises|heavyMedia|zone\w*|trainingZones|trainingRunBridge|planRoutines|planRoutineImport|planRun|libraryPdf\w*|motion|relief|foreground)\.ts$/,
    /app\/(exercise|exercises|workout\w*|routine\w*|training-in-progress|\(tabs\)\/training)/, /\(tabs\)\/training\.tsx/,
    /components\/(BodyMap|Sw15\w*|Atlas3D|Exercise\w*|OwnExerciseMedia|SetLog|ZoneCards|zoneDetailEditorial|TrainingRunBridgeLauncher|LegacyRoutinesCard|LibraryPdfQaButton)/,
    /data\/(exercise\w*|ownExerciseStills|ownVideoMedia|videoThumbs|videosUnderReview|higgsfieldSelection|libraryPosters|espaldaV21Thumbs|sw15\w*)\./, /data\/exercises\.json$/),
  A('02-macros', 'Macros: cálculo nutricional, buscador, combos y franjas',
    /lib\/(nutrition|foods|genericFoods|foodQuality|foodPlausibility|foodGroups|foodArt|foodPhoto\w*|combos|compareFoods|mealSlots|meals|mealIcons|search|suggest|macrosEstimator|proteinSplit|bodyFat|openfoodfacts|dataSources|units|barcode|hideNumbers|foodRowLayout)\.ts$/,
    /data\/(foodCombos|foodGroups|foodMeals|localNutrients|defaultPortions)\.ts$/, /components\/macros\//, /components\/(FoodRow|FoodArt|FoodLight|PortionControl|MicrosCard|foodArtXml|foodPhotos\w*|LeafArt|CompareCard)/,
    /app\/(macros|protein-split|what-to-eat|compare|food|add|custom-food|my-foods|scan|photo|recipe|plate|voice|copy-meal|save-meal|saved-meals|meal)\.tsx/, /lib\/(plateDraft|voice|shareCard|menuShare)\.ts$/, /store\/(plateDraft|recipeDraft|addSession)\.ts$/, /components\/PlateCard/),
  A('01-hoy-diario', 'Hoy y diario',
    /\(tabs\)\/(today|log|progress|settings|_layout)\.tsx/, /app\/(index|goals|profile|onboarding|weight|measurements|month|wins|fasting|habits|consistency|weekly-review|records|records-compare|share)\.tsx/,
    /lib\/(hoyLayout|tuDia|summary|monthSummary|streak|wins|weeklyReview|fasting|habits|consistency|weighFrequency|dayChange|dates|trend|goalNotes|diaryNavigation|chartData|chartLayout|compareRecords|periods|undoRetention|validate|types|format|checkinPhoto\w*)\.ts$/,
    /^src\/db\//, /store\/app\.ts/, /components\/(today|hoy\w*|TuDiaCard|StreakCard|WeeklySummaryCard|WinTile|UndoBar|WeightTrendNote|charts|progresoEditorial|seguimientoEditorial|ProfileForm|GoalNotes|zone\w*)/),
  A('13-resto-app', 'Resto de la app (navegación, tema, UI compartida)', /^src\//),
];
const areaOf = p => AREAS.find(a => a.pats.some(r => r.test(p)))?.id;

const byArea = new Map(AREAS.map(a => [a.id, []]));
const omitted = [];
for (const p of sources) {
  const size = fs.statSync(path.join(tmp, p)).size;
  const id = areaOf(p);
  if (!id) { omitted.push([p, size, 'sin área']); continue; }
  if (p.endsWith('.json') && !JSON_OK.test(p)) continue;
  if (size > MAX_FILE) { omitted.push([p, size, 'archivo de datos > 200 KB']); continue; }
  byArea.get(id).push(p);
}
// Ejemplos de suplementos (2 entradas)
const suppSample = (() => {
  const f = path.join(tmp, 'src/data/supplements/batch-01.json');
  if (!fs.existsSync(f)) return null;
  const arr = JSON.parse(fs.readFileSync(f, 'utf8'));
  return JSON.stringify(arr.slice(0, 2), null, 2);
})();
// Migraciones del servidor: lista + últimas 6 completas
const migs = all.filter(p => /^server\/migrations\/.*\.sql$/.test(p)).sort();
const migLast = new Set(migs.slice(-6));
const mig08 = byArea.get('08-servidor');
byArea.set('08-servidor', mig08.filter(p => !migs.includes(p) || migLast.has(p)));
const migList = migs.map(p => `- ${p} (${fs.statSync(path.join(tmp, p)).size} bytes)${migLast.has(p) ? ' — completa en este paquete' : ''}`).join('\n');

// Pruebas -> área del archivo que prueban
const base = p => path.basename(p).replace(/\.(test|spec)\./, '.').replace(/\.(tsx?|js|mjs|cjs)$/, '');
const srcByBase = new Map(sources.map(p => [base(p), p]));
const testsByArea = new Map(AREAS.map(a => [a.id, []]));
for (const t of all.filter(p => ROOTS.test(p) && isTest(p) && /\.(tsx?|js|mjs|cjs)$/.test(p) && !/\/(helpers|fixtures)\//.test(p) && !EXCLUDE.some(r => r.test(p)))) {
  const s = srcByBase.get(base(t));
  const id = (s && areaOf(s)) || areaOf(t.replace(/__tests__\/|test\//, '')) || areaOf(t) || '13-resto-app';
  testsByArea.get(id).push(t);
}

// ---- Render ----
const render = (p, content, note = '') => {
  const lines = content.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n');
  const w = String(lines.length).length;
  const fence = '`'.repeat(Math.max(3, ...(content.match(/`{3,}/g) || []).map(m => m.length + 1)));
  const lang = (path.extname(p).slice(1) || '').replace('mjs', 'js').replace('cjs', 'js');
  return { lines, text: (n0, n1) => lines.slice(n0, n1).map((l, i) => `${String(n0 + i + 1).padStart(w)}| ${l}`).join('\n'), fence, lang, w, note };
};
const chunkFile = (p, content, sha, label) => {
  const r = render(p, content);
  const head = (a, b, part) => `### FILE: ${label ?? p} (commit ${sha})${part}\n${r.fence}${r.lang}\n`;
  const whole = `${head(0, 0, '')}${r.text(0, r.lines.length)}\n${r.fence}\n\n`;
  if (Buffer.byteLength(whole) <= LIMIT - 4000) return [whole];
  const out = []; let i = 0; const step = 1500;
  const per = []; let cur = []; let curB = 0;
  for (let n = 0; n < r.lines.length; n += step) per.push([n, Math.min(n + step, r.lines.length)]);
  const budget = LIMIT - 8000; let start = 0; let bytes = 0;
  const parts = [];
  for (let n = 0; n < r.lines.length; n++) {
    bytes += Buffer.byteLength(r.lines[n]) + r.w + 3;
    if (bytes > budget) { parts.push([start, n]); start = n; bytes = 0; }
  }
  parts.push([start, r.lines.length]);
  return parts.map(([a, b], k) => `${head(a, b, ` — parte ${k + 1}/${parts.length}, líneas ${a + 1}-${b}`)}${r.text(a, b)}\n${r.fence}\n\n`);
};

fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (/^\d\d-.*\.md$/.test(f) || f.startsWith('TODO-EN-UNO')) fs.unlinkSync(path.join(OUT, f));

const manifest = [];
const packFiles = [];
for (const a of AREAS) {
  const files = byArea.get(a.id).sort();
  const blocks = [];
  for (const p of files) {
    const content = fs.readFileSync(path.join(tmp, p), 'utf8');
    blocks.push(...chunkFile(p, content, lastSha.get(p) || REFSHA));
  }
  if (a.id === '04-suplementos' && suppSample) blocks.push(...chunkFile('src/data/supplements/batch-01.json', suppSample, lastSha.get('src/data/supplements/batch-01.json') || REFSHA, 'src/data/supplements/batch-01.json [SOLO 2 ENTRADAS DE MUESTRA de ~512; numeración de líneas = de esta muestra]'));
  if (a.id === '08-servidor') blocks.push(`### LISTA: migraciones del servidor (server/migrations)\n${migList}\n\n`);
  const tl = testsByArea.get(a.id);
  const testBlock = `## Pruebas existentes (solo nombres, sin contenido)\n${tl.length ? tl.sort().map(t => '- ' + t).join('\n') : '- (ninguna)'}\n\n`;
  if (!blocks.length && !tl.length) continue;
  // Empaquetado voraz en partes
  const parts = []; let cur = []; let curB = 0;
  const reserve = 6000 + Buffer.byteLength(testBlock);
  for (const b of blocks) {
    const bb = Buffer.byteLength(b);
    if (curB + bb > LIMIT - reserve && cur.length) { parts.push(cur); cur = []; curB = 0; }
    cur.push(b); curB += bb;
  }
  parts.push(cur);
  parts.forEach((pb, k) => {
    const suffix = parts.length > 1 ? '-' + String.fromCharCode(97 + k) : '';
    const name = `${a.id}${suffix}.md`;
    const fl = pb.join('').match(/^### FILE: (.+?) \(commit/gm)?.map(s => s.replace(/^### FILE: /, '').replace(/ \(commit$/, '')) ?? [];
    const head = `# Come Feliz — paquete ${a.id}${suffix}: ${a.title}\n\nCandidato: \`${REF}\` (${REFSHA}). Parte ${k + 1} de ${parts.length} de esta área.\nFormato: cada archivo va tras \`### FILE: <ruta> (commit <sha del último cambio>)\` y lleva numeración \`  N| código\`. Cita siempre \`archivo:línea\`. Si algo no está aquí, di «no está en el paquete».\n\nArchivos de este paquete:\n${fl.map(f => '- ' + f).join('\n')}\n\n---\n\n`;
    const text = head + pb.join('') + (k === parts.length - 1 ? testBlock : '');
    fs.writeFileSync(path.join(OUT, name), text);
    manifest.push({ name, area: a.id, title: a.title, bytes: Buffer.byteLength(text), files: fl.length });
    packFiles.push(name);
  });
}

// TODO-EN-UNO
{
  const bufs = packFiles.map(n => fs.readFileSync(path.join(OUT, n), 'utf8'));
  const total = bufs.reduce((s, b) => s + Buffer.byteLength(b), 0);
  const nParts = total > SPLIT_BIG ? Math.ceil(total / SPLIT_BIG) : 1;
  const per = Math.ceil(total / nParts);
  let part = [], b = 0, k = 1;
  const flush = () => { if (!part.length) return; const nm = nParts > 1 ? `TODO-EN-UNO-parte${k}.md` : 'TODO-EN-UNO.md'; const t = part.join('\n\n=====\n\n'); fs.writeFileSync(path.join(OUT, nm), t); manifest.push({ name: nm, area: 'TODO', title: 'Todas las áreas concatenadas', bytes: Buffer.byteLength(t), files: 0 }); part = []; b = 0; k++; };
  bufs.forEach(x => { if (b > per && nParts > 1) flush(); part.push(x); b += Buffer.byteLength(x); });
  flush();
}

// Escaneo de secretos
const PATS = [/sk-[A-Za-z0-9_-]{20,}/, /-----BEGIN [A-Z ]*(PRIVATE|CERTIFICATE)/, /AKIA[0-9A-Z]{16}/, /AIza[0-9A-Za-z_-]{30,}/, /gh[pousr]_[A-Za-z0-9]{30,}/, /xox[abp]-[A-Za-z0-9-]{10,}/,
  /[A-Za-z0-9+/=_-]{90,}/, /\b(appl|goog|sk|pk|rk)_[A-Za-z0-9]{20,}/, /(api[_-]?key|secret|token|password|passwd)["']?\s*[:=]\s*["'][^"'\s]{16,}["']/i];
const hits = [];
for (const n of packFiles) fs.readFileSync(path.join(OUT, n), 'utf8').split('\n').forEach((l, i) => PATS.forEach((r, j) => { if (r.test(l)) hits.push(`${n}:${i + 1} [patrón ${j}] ${l.slice(0, 160)}`); }));
fs.writeFileSync(path.join(OUT, '.scan.txt'), hits.join('\n'));
fs.writeFileSync(path.join(OUT, '.manifest.json'), JSON.stringify({ ref: REF, sha: REFSHA, manifest, omitted }, null, 1));
console.log(`ref ${REF} (${REFSHA}); paquetes: ${packFiles.length}; hits de secretos: ${hits.length}; omitidos: ${omitted.length}`);
fs.rmSync(tmp, { recursive: true, force: true });
