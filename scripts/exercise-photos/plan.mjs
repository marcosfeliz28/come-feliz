#!/usr/bin/env node
/*
 * Step 1 of the Dot (ChatGPT) exercise-photo integration (docs/INTEGRACION-FOTOS-EJERCICIOS.md).
 * Reads the PC delivery manifest (manifest.csv: folder,name,width,height,bytes,sha256) and what the app has today
 * (library ids/names ES+EN, current photo pairs) and writes plan.csv: one row per incoming photo with phase, normalised
 * exercise name, zone, candidate app id + confidence, proposed action (REEMPLAZAR / AGREGAR / REVISAR) and whether the pair is
 * complete. Marcos/the agent then edits the columns id_destino, orden and decision (reemplazar / agregar / retener).
 *
 *   node scripts/exercise-photos/plan.mjs --manifest <manifest.csv> [--out plan.csv] [--repo <root>] [--fresh]
 *
 * Re-running keeps the human columns of rows already in --out (matched by archivo) unless --fresh. Reads only; touches nothing else.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { DEFAULT_ROOT, concepts, loadContext, newIdOf, parseCsv, parsePhotoName, similarity, toCsv, zoneOf } from './lib.mjs';

export const COLUMNS = ['archivo', 'carpeta', 'num', 'musculo', 'zona', 'fase', 'ejercicio', 'par_completo', 'id_candidato', 'nombre_candidato', 'confianza', 'puntaje', 'id_alternativo', 'id_nuevo', 'foto_actual', 'accion', 'id_destino', 'orden', 'decision', 'foco', 'version', 'ancho', 'alto', 'bytes', 'sha256', 'nota'];
const PAIRS = { 'baja>alta': ['baja', 'alta'], 'inicio>final': ['inicio', 'final'] };

const arg = (name) => { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : undefined; };
const root = arg('--repo') ?? DEFAULT_ROOT;
const manifestPath = arg('--manifest');
const outPath = arg('--out') ?? 'plan.csv';
if (!manifestPath) { console.error('Uso: node scripts/exercise-photos/plan.mjs --manifest <manifest.csv> [--out plan.csv] [--repo <root>] [--fresh]'); process.exit(2); }

const ctx = loadContext(root);
const incoming = parseCsv(readFileSync(manifestPath, 'utf8'));
const kept = !process.argv.includes('--fresh') && existsSync(outPath) ? new Map(parseCsv(readFileSync(outPath, 'utf8')).map((r) => [r.archivo, r])) : new Map();

// groups: one exercise of one muscle folder
const groups = new Map();
const rows = [];
for (const r of incoming) {
  const parsed = parsePhotoName(r.name ?? '');
  const row = { archivo: r.name, carpeta: r.folder ?? '', ancho: r.width, alto: r.height, bytes: r.bytes, sha256: r.sha256 };
  if (!parsed) {
    const old = kept.get(r.name);
    rows.push({ ...row, par_completo: 'no', accion: 'REVISAR', id_destino: old?.id_destino ?? '', decision: old?.decision ?? '', foco: old?.foco ?? '', nota: 'nombre no sigue NN-Musculo-ejercicio-fase' });
    continue;
  }
  const key = `${parsed.num}|${parsed.musculo.toLowerCase()}|${parsed.ejercicio}`;
  const g = groups.get(key) ?? { parsed, phases: [] };
  g.phases.push(parsed.fase);
  groups.set(key, g);
  rows.push({ ...row, num: parsed.num, musculo: parsed.musculo, zona: zoneOf(parsed.musculo), fase: parsed.fase, ejercicio: parsed.ejercicio.replace(/-/g, ' '), version: parsed.version, _key: key, _parsed: parsed });
}

const candidates = [...ctx.exercises.values()].map((e) => ({ id: e.id, zone: e.zone, label: [...e.names][0] ?? e.id, sets: [...e.names].map(concepts) }));
const score = (inc) => candidates
  .map((c) => ({ c, s: Math.max(...c.sets.map((set) => similarity(inc, set))) }))
  .sort((a, b) => b.s - a.s || a.c.id.localeCompare(b.c.id));
const level = (s) => (s >= 0.8 ? 'alta' : s >= 0.55 ? 'media' : 'baja');

const cache = new Map();
for (const row of rows) {
  if (!row._key) { Object.assign(row, { confianza: '', puntaje: '' }); continue; }
  const g = groups.get(row._key);
  const phases = new Set(g.phases);
  const dup = g.phases.length !== phases.size;
  const complete = Object.values(PAIRS).some((p) => p.every((x) => phases.has(x))) && phases.size === 2 && !dup;
  if (!cache.has(row._key)) cache.set(row._key, score(concepts(g.parsed.ejercicio)));
  const ranked = cache.get(row._key);
  const [top, second] = ranked;
  const notes = [];
  let conf = level(top.s);
  const ambiguous = second && second.c.id !== top.c.id && top.s - second.s < 0.05 && top.s >= 0.55;
  if (row.zona && top.c.zone && row.zona !== top.c.zone) { notes.push(`zona del candidato: ${top.c.zone}`); if (conf === 'alta') conf = 'media'; }
  if (ambiguous) { notes.push(`empate con ${second.c.id}`); if (conf === 'alta') conf = 'media'; }
  if (dup) notes.push('fase repetida');
  else if (!complete) notes.push(phases.size === 1 ? `falta la otra fase (solo ${[...phases][0]})` : 'fases que no forman par');
  const has = conf === 'baja' ? undefined : ctx.current.get(top.c.id);
  let accion;
  if (conf === 'baja') { accion = 'REVISAR'; notes.push('sin coincidencia: posible ejercicio nuevo (necesita ficha)'); }
  else if (!complete || ambiguous) accion = 'REVISAR';
  else if (has === 'previa') { accion = 'REVISAR'; notes.push('tiene un par aprobado previo (de los 31): la app lo muestra antes que Dot; cambiarlo exige tocar la precedencia en el codigo'); }
  else accion = has ? 'REEMPLAZAR' : 'AGREGAR';
  const order = [...phases].some((p) => p === 'inicio' || p === 'final') ? 'inicio>final' : 'baja>alta';
  const old = kept.get(row.archivo);
  Object.assign(row, {
    par_completo: complete ? 'si' : 'no', id_candidato: conf === 'baja' ? '' : top.c.id, nombre_candidato: conf === 'baja' ? '' : top.c.label,
    confianza: conf, puntaje: top.s, id_alternativo: second && second.s >= 0.4 ? second.c.id : '', id_nuevo: newIdOf(g.parsed.ejercicio), foto_actual: has ?? 'ninguna', accion,
    id_destino: old?.id_destino ?? '', orden: old?.orden || order, decision: old?.decision ?? '', foco: old?.foco ?? '', nota: notes.join('; '),
  });
}
const clean = rows.map(({ _key, _parsed, ...r }) => r).sort((a, b) => `${a.carpeta}/${a.archivo}`.localeCompare(`${b.carpeta}/${b.archivo}`));
writeFileSync(outPath, toCsv(COLUMNS, clean));
const count = (k) => clean.reduce((m, r) => ({ ...m, [r[k]]: (m[r[k]] ?? 0) + 1 }), {});
console.log(`${clean.length} fotos -> ${outPath}; acciones ${JSON.stringify(count('accion'))}; pares completos ${JSON.stringify(count('par_completo'))}`);
