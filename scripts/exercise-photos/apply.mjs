#!/usr/bin/env node
/*
 * Step 3 of the Dot (ChatGPT) exercise-photo integration (docs/INTEGRACION-FOTOS-EJERCICIOS.md).
 * Applies an approved plan.csv (human column `decision`: reemplazar / agregar / retener; empty = retener) to the app:
 *   - copies <webp-dir>/<file>.webp to assets/exercises/dot-2026-12/<id>-start.webp and <id>-end.webp (a new folder, so a
 *     replacement never overwrites a current Higgsfield/SW-15 file: those stay on disk, only the registry points elsewhere),
 *   - makes the list thumbnail (256x256 centre crop, WebP q82, ImageMagick `convert`) from the start photo,
 *   - records SHA-256, bytes, size, source «Dot (ChatGPT) 2026-12», decision and its date in assets/exercises/dot-2026-12/manifest.json,
 *   - regenerates src/data/higgsfieldSelection.ts deterministically (a Dot pair wins over the Higgsfield one of the same id).
 *
 *   node scripts/exercise-photos/apply.mjs --plan plan.csv --webp-dir <dir> [--dry-run] [--date YYYY-MM-DD] [--repo <root>]
 *        [--partial] [--allow-oversize] [--skip-hash-check]
 *   node scripts/exercise-photos/apply.mjs --check        (the generated TS matches the manifests; exit 1 if not)
 *   node scripts/exercise-photos/apply.mjs --regen        (only regenerate the TS)
 *
 * Idempotent: a pair already applied with the same bytes is «sin cambios». Refuses (exit 1, nothing written unless --partial) to:
 * touch an exercise that already has a photo unless decision=reemplazar; use reemplazar where there is nothing to replace; apply
 * to an id missing from the library (add its ficha first); pair that is incomplete or conflicting; files over the size rule
 * (scripts/exercise-photos/rules.json, key «dot»); overwrite an existing different file. It never deletes anything.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync, constants } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { DEFAULT_ROOT, DOT_DIR, DOT_SOURCE, RULES, loadContext, loadDotManifest, parseCsv, renderSelectionTs, sha256, sortKeys } from './lib.mjs';

const flag = (n) => process.argv.includes(n);
const arg = (n) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined; };
const root = arg('--repo') ?? DEFAULT_ROOT;
const dry = flag('--dry-run');
const TS = join(root, 'src/data/higgsfieldSelection.ts');
const manifestFile = join(root, DOT_DIR, 'manifest.json');
const ORDERS = { 'baja>alta': ['baja', 'alta'], 'inicio>final': ['inicio', 'final'] };
const DESCRIPTION = 'New exercise photos from Dot (ChatGPT), December 2026, applied with scripts/exercise-photos/apply.mjs from an approved plan.csv. A Dot pair wins over the Higgsfield/SW-15 one of the same id in src/data/higgsfieldSelection.ts. Files are never deleted.';

const saveManifest = (m) => writeFileSync(manifestFile, JSON.stringify(sortKeys({ description: DESCRIPTION, encoding: { photos: `WebP delivered by the PC (Dot), long side <= ${RULES.dot.maxLongSide} px, <= ${RULES.dot.maxBytes} bytes; list thumbnail ${RULES.dot.thumbSize}x${RULES.dot.thumbSize} centre crop, WebP q${RULES.dot.thumbQuality}` }, exercises: m.exercises }), null, 2) + '\n');

function regen(ctx) {
  const text = renderSelectionTs(ctx.higgs, ctx.dot);
  const cur = existsSync(TS) ? readFileSync(TS, 'utf8') : '';
  if (cur === text) return 'sin cambios';
  if (!dry) writeFileSync(TS, text);
  return dry ? 'cambiaria' : 'actualizado';
}

if (flag('--check') || flag('--regen')) {
  const ctx = loadContext(root);
  if (flag('--check')) {
    const same = existsSync(TS) && readFileSync(TS, 'utf8') === renderSelectionTs(ctx.higgs, ctx.dot);
    console.log(same ? 'higgsfieldSelection.ts al dia' : 'higgsfieldSelection.ts NO coincide con los manifiestos: ejecuta --regen');
    process.exit(same ? 0 : 1);
  }
  console.log(`higgsfieldSelection.ts: ${regen(ctx)}`);
  process.exit(0);
}

const planPath = arg('--plan'), webpDir = arg('--webp-dir');
if (!planPath || !webpDir) { console.error('Uso: node scripts/exercise-photos/apply.mjs --plan plan.csv --webp-dir <dir> [--dry-run] [--date YYYY-MM-DD] [--partial] [--allow-oversize] [--skip-hash-check]'); process.exit(2); }
const date = arg('--date') ?? new Date().toISOString().slice(0, 10);
const ctx = loadContext(root);
const plan = parseCsv(readFileSync(planPath, 'utf8'));
const errors = [], log = [];
const dims = (file) => { const [w, h] = execFileSync('identify', ['-format', '%w %h', `${file}[0]`]).toString().trim().split(' ').map(Number); return { width: w, height: h }; };
const findFile = (row) => {
  const stem = row.archivo.replace(/\.[a-z]+$/i, '');
  return [join(webpDir, row.carpeta ?? '', `${stem}.webp`), join(webpDir, `${stem}.webp`)].find((p) => existsSync(p));
};

// ---- group the decided rows by destination exercise
const groups = new Map();
for (const row of plan) {
  const decision = (row.decision ?? '').toLowerCase();
  if (!decision || decision === 'retener') continue;
  if (decision !== 'reemplazar' && decision !== 'agregar') { errors.push(`${row.archivo}: decision «${row.decision}» no valida (reemplazar / agregar / retener)`); continue; }
  const id = ctx.canonical((row.id_destino || row.id_candidato || '').trim());
  if (!id) { errors.push(`${row.archivo}: sin id_destino ni id_candidato`); continue; }
  const g = groups.get(id) ?? { id, rows: [], decisions: new Set() };
  g.rows.push(row); g.decisions.add(decision); groups.set(id, g);
}

const work = [];
for (const g of [...groups.values()].sort((a, b) => a.id.localeCompare(b.id))) {
  const fail = (m) => errors.push(`${g.id}: ${m}`);
  if (g.decisions.size > 1) { fail('las filas del par tienen decisiones distintas'); continue; }
  const decision = [...g.decisions][0];
  if (!ctx.exercises.has(g.id)) { fail('no esta en la biblioteca (anade primero su ficha a src/data/own-exercises.json)'); continue; }
  const orders = new Set(g.rows.map((r) => r.orden || ''));
  if (orders.size !== 1 || !ORDERS[[...orders][0]]) { fail(`columna orden invalida o distinta en el par (${[...orders].join('|')})`); continue; }
  const [startPhase, endPhase] = ORDERS[[...orders][0]];
  const start = g.rows.filter((r) => r.fase === startPhase), end = g.rows.filter((r) => r.fase === endPhase);
  if (start.length !== 1 || end.length !== 1 || g.rows.length !== 2) { fail(`el par no esta completo o sobran filas (${startPhase}: ${start.length}, ${endPhase}: ${end.length}, filas: ${g.rows.length})`); continue; }
  const has = ctx.current.get(g.id);
  const existing = ctx.dot.exercises[g.id]?.photos;
  if (has === 'previa') { fail('tiene un par aprobado previo (de los 31) que la app muestra antes que Dot; cambiar la precedencia exige tocar sw15ExerciseDetail.ts y exerciseThumb.ts, no se aplica desde aqui'); continue; }
  if (decision === 'agregar' && has && has !== 'dot') { fail(`ya tiene foto actual (${has}); usa decision=reemplazar para cambiarla`); continue; }
  if (decision === 'reemplazar' && !has) { fail('no hay foto actual que reemplazar; usa decision=agregar'); continue; }
  const files = { start: findFile(start[0]), end: findFile(end[0]) };
  if (!files.start || !files.end) { fail(`falta el WebP en ${webpDir}: ${!files.start ? start[0].archivo : end[0].archivo}`); continue; }
  const bytes = { start: readFileSync(files.start), end: readFileSync(files.end) };
  const sources = { start: sha256(bytes.start), end: sha256(bytes.end) };
  let bad = false;
  for (const [k, row] of [['start', start[0]], ['end', end[0]]]) {
    if (row.sha256 && row.sha256 !== sources[k] && !flag('--skip-hash-check')) { fail(`${row.archivo}: el SHA-256 del WebP no coincide con el del manifest del PC`); bad = true; }
    const d = dims(files[k]);
    if (Math.max(d.width, d.height) > RULES.dot.maxLongSide && !flag('--allow-oversize')) { fail(`${row.archivo}: ${d.width}x${d.height} pasa de ${RULES.dot.maxLongSide} px`); bad = true; }
    if (bytes[k].length > RULES.dot.maxBytes && !flag('--allow-oversize')) { fail(`${row.archivo}: ${bytes[k].length} bytes pasa de ${RULES.dot.maxBytes}`); bad = true; }
  }
  if (bad) continue;
  if (existing) {
    if (existing.start.source_sha256 === sources.start && existing.end.source_sha256 === sources.end) { log.push(`${g.id}: sin cambios (ya aplicado)`); continue; }
    fail('ya tiene un par de Dot con otros bytes; no se sobrescribe (renombra la entrega o decide a mano)'); continue;
  }
  const out = (k) => `${DOT_DIR}/${g.id}-${k}.webp`;
  const clash = ['start', 'end', 'thumb'].find((k) => existsSync(join(root, out(k))));
  if (clash) { fail(`${out(clash)} ya existe fuera del manifest; no se sobrescribe`); continue; }
  work.push({ id: g.id, decision, has: has ?? null, order: [...orders][0], files, bytes, sources, names: { start: start[0].archivo, end: end[0].archivo }, out });
}

for (const w of work) log.push(`${w.id}: ${w.decision}${w.has ? ` (hay foto: ${w.has})` : ''} <- ${w.names.start} + ${w.names.end}`);
log.forEach((l) => console.log(l));
errors.forEach((e) => console.error(`ERROR ${e}`));
if (errors.length && !flag('--partial')) { console.error(`${errors.length} error(es): no se escribio nada (usa --partial para aplicar lo valido).`); process.exit(1); }

if (!dry && work.length) {
  mkdirSync(join(root, DOT_DIR), { recursive: true });
  const manifest = loadDotManifest(root);
  for (const w of work) {
    const rec = {};
    for (const k of ['start', 'end']) {
      const dest = join(root, w.out(k));
      copyFileSync(w.files[k], dest, constants.COPYFILE_EXCL);
      rec[k] = { source_file: w.names[k], source_sha256: w.sources[k], output: w.out(k), output_sha256: sha256(w.bytes[k]), bytes: statSync(dest).size, ...dims(dest) };
    }
    const thumb = join(root, w.out('thumb'));
    const T = `${RULES.dot.thumbSize}x${RULES.dot.thumbSize}`;
    execFileSync('convert', [join(root, w.out('start')), '-auto-orient', '-resize', `${T}^`, '-gravity', 'center', '-extent', T, '-strip', '-quality', String(RULES.dot.thumbQuality), thumb]);
    rec.thumb = { output: w.out('thumb'), output_sha256: sha256(readFileSync(thumb)), bytes: statSync(thumb).size, ...dims(thumb) };
    manifest.exercises[w.id] = { photos: { provisional: false, source: DOT_SOURCE, decision: w.decision, decision_date: date, replaces: w.has, order: w.order, ...rec } };
  }
  saveManifest(manifest);
  ctx.dot = loadDotManifest(root);
}
console.log(`${work.length} par(es) ${dry ? 'por aplicar (dry-run)' : 'aplicado(s)'}; higgsfieldSelection.ts: ${regen(ctx)}`);
if (!dry) {
  const total = Object.values(ctx.dot.exercises).reduce((s, e) => s + e.photos.start.bytes + e.photos.end.bytes + e.photos.thumb.bytes, 0);
  console.log(`Presupuesto Dot: ${(total / 1048576).toFixed(1)} MB de ${(RULES.budgetBytes / 1048576).toFixed(0)} MB${total > RULES.budgetBytes ? '  ** SE PASA **' : ''}`);
}
