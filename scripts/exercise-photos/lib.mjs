// Shared helpers of the exercise-photo tooling (plan.mjs, apply.mjs): CSV, name normalisation, repo context, TS generation.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_ROOT = fileURLToPath(new URL('../..', import.meta.url));
export const DOT_DIR = 'assets/exercises/dot-2026-12';
export const HIGGS_DIR = 'assets/exercises/higgsfield-selection';
export const DOT_SOURCE = 'Dot (ChatGPT) 2026-12';
export const RULES = JSON.parse(readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));

export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

/** Minimal RFC 4180 parser (quotes, doubled quotes, CRLF); returns array of objects keyed by the header. */
export function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  const src = text.replace(/^﻿/, '');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x !== '')) rows.push(row);
  if (!rows.length) return [];
  const head = rows[0].map((h) => h.trim());
  return rows.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
}

export function toCsv(columns, rows) {
  const esc = (v) => { const s = String(v ?? ''); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [columns.join(','), ...rows.map((r) => columns.map((c) => esc(r[c])).join(','))].join('\n') + '\n';
}

// ---------- names ----------
const STOP = new Set(['de', 'del', 'con', 'en', 'la', 'el', 'los', 'las', 'a', 'al', 'y', 'o', 'un', 'una', 'the', 'of', 'with', 'on', 'in', 'and', 'for', 'peso']);
// token (accent-free, lower-case) -> concept shared by Spanish and English names
const SYN = {
  prensa: 'press', press: 'press', piernas: 'leg', pierna: 'leg', leg: 'leg', legs: 'leg',
  sentado: 'seated', sentada: 'seated', seated: 'seated', pie: 'standing', parado: 'standing', standing: 'standing',
  mancuerna: 'dumbbell', mancuernas: 'dumbbell', dumbbell: 'dumbbell', dumbbells: 'dumbbell', db: 'dumbbell',
  barra: 'barbell', barbell: 'barbell', maquina: 'machine', machine: 'machine', palanca: 'machine',
  polea: 'cable', cable: 'cable', cables: 'cable', banda: 'band', band: 'band', elastica: 'band', liga: 'band',
  banco: 'bench', bench: 'bench', smith: 'smith', kettlebell: 'kettlebell', pesa: 'kettlebell', rusa: 'kettlebell',
  jalon: 'pulldown', pulldown: 'pulldown', lat: 'pulldown', remo: 'row', row: 'row', rows: 'row',
  dominada: 'pullup', dominadas: 'pullup', pullup: 'pullup', pullups: 'pullup', chinup: 'pullup', asistida: 'assisted', assisted: 'assisted',
  flexion: 'pushup', flexiones: 'pushup', pushup: 'pushup', pushups: 'pushup', lagartija: 'pushup', lagartijas: 'pushup', push: 'pushup', ups: 'pushup',
  sentadilla: 'squat', sentadillas: 'squat', squat: 'squat', squats: 'squat',
  zancada: 'lunge', zancadas: 'lunge', estocada: 'lunge', lunge: 'lunge', lunges: 'lunge',
  muerto: 'deadlift', deadlift: 'deadlift', rumano: 'romanian', romanian: 'romanian', rdl: 'romanian',
  curl: 'curl', curls: 'curl', extension: 'extension', extensiones: 'extension', extensions: 'extension',
  elevacion: 'raise', elevaciones: 'raise', raise: 'raise', raises: 'raise', lateral: 'lateral', laterales: 'lateral',
  apertura: 'fly', aperturas: 'fly', fly: 'fly', flye: 'fly', flyes: 'fly', pec: 'fly', deck: 'fly',
  posterior: 'rear', rear: 'rear', trasera: 'rear', delt: 'rear',
  hombro: 'shoulder', hombros: 'shoulder', shoulder: 'shoulder', shoulders: 'shoulder', militar: 'shoulder', overhead: 'shoulder', vertical: 'shoulder',
  pecho: 'chest', chest: 'chest', espalda: 'back', back: 'back', triceps: 'triceps', biceps: 'biceps',
  gluteo: 'glute', gluteos: 'glute', glute: 'glute', glutes: 'glute', cadera: 'hip', hip: 'hip', hips: 'hip',
  empuje: 'thrust', thrust: 'thrust', puente: 'bridge', bridge: 'bridge', patada: 'kick', kick: 'kick', kickback: 'kick',
  plancha: 'plank', plank: 'plank', abdominal: 'abs', abdominales: 'abs', abs: 'abs', crunch: 'abs', core: 'core',
  rodilla: 'knee', rodillas: 'knee', knee: 'knee', knees: 'knee', talon: 'heel', talones: 'heel', heel: 'heel', heels: 'heel',
  pantorrilla: 'calf', pantorrillas: 'calf', gemelo: 'calf', gemelos: 'calf', calf: 'calf', calves: 'calf',
  inclinado: 'incline', inclinada: 'incline', incline: 'incline', inclinadas: 'incline', declinado: 'decline', decline: 'decline',
  plano: 'flat', plana: 'flat', flat: 'flat', martillo: 'hammer', hammer: 'hammer', cerrado: 'close', close: 'close', closegrip: 'close',
  mano: 'arm', brazo: 'arm', arm: 'arm', una: 'one', uno: 'one', one: 'one', unilateral: 'one', single: 'one',
  estiramiento: 'stretch', stretch: 'stretch', pared: 'wall', wall: 'wall', abduccion: 'abduction', abduction: 'abduction',
  aduccion: 'adduction', adduction: 'adduction', caminata: 'walk', walk: 'walk', walking: 'walk', camina: 'walk',
  paso: 'step', step: 'step', subida: 'step', rotacion: 'rotation', rotation: 'rotation', torso: 'torso', twist: 'rotation',
  bicho: 'deadbug', deadbug: 'deadbug', dead: 'deadbug', bug: 'deadbug',
  superman: 'superman', hiperextension: 'superman', jumping: 'jumping', jack: 'jumping', jacks: 'jumping',
};
export const EQUIPMENT = new Set(['dumbbell', 'barbell', 'machine', 'cable', 'band', 'smith', 'kettlebell', 'bench']);

export const strip = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const slug = (s) => strip(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Concept set of a name: accent-free tokens, stop words dropped, ES/EN synonyms folded, plural/gender stemmed. */
export function concepts(name) {
  const out = new Set();
  for (const raw of strip(name).split(/[^a-z0-9]+/).filter(Boolean)) {
    if (STOP.has(raw)) continue;
    let t = SYN[raw];
    if (!t) {
      const stem = raw.length > 4 ? raw.replace(/(es|s)$/, '').replace(/a$/, 'o') : raw;
      t = SYN[stem] ?? SYN[stem.replace(/o$/, 'a')] ?? stem;
    }
    out.add(t);
  }
  return out;
}

/** Dice similarity of two concept sets; two different pieces of equipment cap it (barbell press is not dumbbell press). */
export function similarity(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  let score = (2 * inter) / (a.size + b.size);
  const ea = [...a].filter((x) => EQUIPMENT.has(x)), eb = [...b].filter((x) => EQUIPMENT.has(x));
  if (ea.length && eb.length && !ea.some((x) => eb.includes(x))) score = Math.min(score, 0.5);
  return Math.round(score * 1000) / 1000;
}

export const ZONES = [
  [/^(cuadriceps|isquio\w*|pierna\w*|muslo\w*|piernas)$/, 'legs'], [/^(gluteo\w*)$/, 'glutes'], [/^(pantorrilla\w*|gemelo\w*)$/, 'calves'],
  [/^(espalda|dorsal\w*|trapecio\w*|lumbar\w*)$/, 'back'], [/^(pecho|pectoral\w*)$/, 'chest'], [/^(hombro\w*|deltoide\w*)$/, 'shoulders'],
  [/^(biceps|triceps|brazo\w*|antebrazo\w*)$/, 'arms'], [/^(abdomen|abdominal\w*|core|oblicuo\w*)$/, 'core'],
  [/^(cuerpo\w*|completo|fullbody)$/, 'full_body'], [/^(estiramiento\w*|flexibilidad|movilidad)$/, 'stretch'],
];
export const zoneOf = (musculo) => ZONES.find(([re]) => re.test(slug(musculo).replace(/-/g, '')))?.[1] ?? '';

/**
 * `NN-Musculo-ejercicio-fase.png|webp` (phase baja/alta/inicio/final, «fin»/«FIN» = final, «fase-» optional, any case, plus an
 * optional version suffix such as `-v2`, `-v3`, `-corregida-v3`, `-v2-agarre`) -> parts, or null if it does not fit.
 * The muscle is the first token after the number; everything between it and the phase is the exercise. The phase word has to be
 * followed only by version suffixes, so «remo-polea-alta-fase-fin» reads phase «final», not «alta».
 */
export function parsePhotoName(file) {
  const base = file.split(/[\\/]/).pop();
  const m = /^(\d+)-([^-]+)-(.+?)(?:-fase)?-(baja|alta|inicio|final|fin)((?:-(?:v\d+|corregida|agarre))*)\.(png|webp|jpe?g)$/i.exec(base);
  if (!m) return null;
  const fase = m[4].toLowerCase() === 'fin' ? 'final' : m[4].toLowerCase();
  return { num: m[1], musculo: m[2], ejercicio: m[3].toLowerCase(), fase, version: m[5].replace(/^-/, '').toLowerCase(), stem: base.replace(/\.[a-z]+$/i, '') };
}

/** Id proposed for a NEW exercise (no ficha yet): the normalised slug of the exercise name without Dot's catalogue number («158-remo-sentado-polea-baja» -> «remo-sentado-polea-baja»). */
export const newIdOf = (ejercicio) => slug(ejercicio).replace(/^\d+-/, '');

/** Thumbnail focus: an ImageMagick gravity name or «fx:fy» (0..1; 0 = left/top, 1 = right/bottom). Empty = centre. */
export const GRAVITIES = ['center', 'north', 'south', 'east', 'west', 'northeast', 'northwest', 'southeast', 'southwest'];
export function parseFocus(value) {
  const v = String(value ?? '').trim().toLowerCase();
  if (!v || v === 'center') return null;
  if (GRAVITIES.includes(v)) return { gravity: v };
  const m = /^(\d*\.?\d+)[,:;/](\d*\.?\d+)$/.exec(v);
  if (m && Number(m[1]) <= 1 && Number(m[2]) <= 1) return { fx: Number(m[1]), fy: Number(m[2]) };
  return undefined; // invalid
}

// ---------- repo context ----------
const read = (root, p) => readFileSync(join(root, p), 'utf8');

/**
 * What the app has today: library entries (canonical ids; names ES/EN), which ids have a photo pair and where it comes from.
 * Reads the JSON/TS sources directly (no TS runtime): own-exercises.json, CHALLENGE_EQUIVALENTS and CHALLENGE_ZONES in
 * src/lib/ownExercises.ts, the Higgsfield and Dot manifests, and the keys of sw15ApprovedCatalogPoses.ts.
 */
export function loadContext(root = DEFAULT_ROOT) {
  const lib = JSON.parse(read(root, 'src/data/own-exercises.json'));
  const ownTs = read(root, 'src/lib/ownExercises.ts');
  const block = (name) => new RegExp(`${name}[^=]*=\\s*\\{([^}]*)\\}`).exec(ownTs)?.[1] ?? '';
  const equivalents = Object.fromEntries([...block('CHALLENGE_EQUIVALENTS').matchAll(/(\w+):\s*'([^']+)'/g)].map((m) => [m[1], m[2]]));
  const challengeIds = [...block('CHALLENGE_ZONES').matchAll(/(\w+):\s*'/g)].map((m) => m[1]);
  const toCanonical = Object.fromEntries(Object.entries(equivalents).map(([c, l]) => [l, c]));
  const canonical = (id) => toCanonical[id] ?? id;
  const exercises = new Map();
  const add = (id, names, zone) => {
    const cur = exercises.get(id) ?? { id, names: new Set(), zone: '' };
    for (const n of names) if (n) cur.names.add(n);
    if (zone && !cur.zone) cur.zone = zone;
    exercises.set(id, cur);
  };
  for (const c of challengeIds) add(c, [c.replace(/_/g, ' ')], '');
  for (const e of lib) add(canonical(e.id), [e.nombre, e.nombre_en, e.id.replace(/-/g, ' ')], e.zona);
  const higgs = existsSync(join(root, HIGGS_DIR, 'manifest.json')) ? JSON.parse(read(root, `${HIGGS_DIR}/manifest.json`)) : { exercises: {} };
  const dot = loadDotManifest(root);
  const sw15 = existsSync(join(root, 'src/data/sw15ApprovedCatalogPoses.ts')) ? [...read(root, 'src/data/sw15ApprovedCatalogPoses.ts').matchAll(/^ {2}'([^']+)':/gm)].map((m) => m[1]) : [];
  // The 31 pairs approved earlier (APPROVED_POSES in sw15ExerciseDetail.ts + the SW-15 catalog) are shown BEFORE the selection
  // (and so before a Dot pair) in the exercise detail: a Dot pair for them would change nothing on screen without a code change.
  const detail = existsSync(join(root, 'src/lib/sw15ExerciseDetail.ts')) ? read(root, 'src/lib/sw15ExerciseDetail.ts') : '';
  const approvedBlock = /const APPROVED_POSES[^=]*=\s*\{([\s\S]*?)\n\};/.exec(detail)?.[1] ?? '';
  const earlier = [...approvedBlock.matchAll(/^ {2}(?:'([^']+)'|(\w+)): \{/gm)].map((m) => m[1] ?? m[2]);
  const current = new Map(); // canonical id -> 'previa' | 'higgsfield' | 'dot'
  for (const id of [...sw15, ...earlier]) current.set(canonical(id), 'previa');
  for (const [id, e] of Object.entries(higgs.exercises)) if (e.photos) current.set(canonical(id), 'higgsfield');
  for (const [id, e] of Object.entries(dot.exercises)) if (e.photos && !e.photos.restored_previous) current.set(canonical(id), 'dot');
  const stillsFile = join(root, 'src/data/ownExerciseStills.ts');
  const stills = new Set(existsSync(stillsFile) ? [...read(root, 'src/data/ownExerciseStills.ts').matchAll(/^ {2}'([^']+)':/gm)].map((m) => canonical(m[1])) : []);
  return { root, exercises, canonical, current, stills, higgs, dot };
}

export function loadDotManifest(root) {
  const f = join(root, DOT_DIR, 'manifest.json');
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : { exercises: {} };
}

/** Fixed key order so the same decisions always give the same bytes. */
export function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])]));
  return v;
}

/**
 * The text of src/data/higgsfieldSelection.ts from the two manifests. A Dot pair replaces the Higgsfield photos of the same id
 * (and is never «provisional»); the videos stay the Higgsfield ones. With an empty Dot manifest the output is byte-identical
 * to what scripts/migrate-higgsfield-selection.js writes.
 */
export function renderSelectionTs(higgs, dot) {
  const merged = {};
  for (const [id, e] of Object.entries(higgs.exercises)) merged[id] = { photos: e.photos, video: e.video };
  // A Dot pair marked `restored_previous` was withdrawn (its files stay on disk): the earlier pair shows again, so it is not merged.
  for (const [id, e] of Object.entries(dot.exercises)) if (!e.photos?.restored_previous) merged[id] = { ...merged[id], photos: e.photos };
  const ids = Object.keys(merged).sort();
  const req = (file) => `require('../../${file}')`;
  const pairs = ids.filter((id) => merged[id].photos).map((id) => {
    const p = merged[id].photos;
    return [
      `  '${id}': {`,
      `    start: { source: ${req(p.start.output)}, aspectRatio: ${p.start.width} / ${p.start.height} },`,
      `    end: { source: ${req(p.end.output)}, aspectRatio: ${p.end.width} / ${p.end.height} },`,
      `    thumb: ${req(p.thumb.output)},`,
      '  },',
    ].join('\n');
  });
  const provisional = ids.flatMap((id) => {
    const { photos, video } = merged[id];
    const parts = [photos?.provisional && `photos: '${photos.provisional_reason}'`, video?.provisional && `video: '${video.provisional_reason}'`].filter(Boolean);
    return parts.length ? [`  '${id}': { ${parts.join(', ')} },`] : [];
  });
  const hasDot = Object.values(dot.exercises).some((e) => e.photos && !e.photos.restored_previous);
  return [
    '// Generated by scripts/migrate-higgsfield-selection.js (manifest: assets/exercises/higgsfield-selection/manifest.json): do not edit by hand.',
    ...(hasDot ? ['// Dot (ChatGPT) photos of 2026-12 (scripts/exercise-photos/apply.mjs, manifest: assets/exercises/dot-2026-12/manifest.json) take precedence by id.'] : []),
    "import type { ImageSourcePropType } from 'react-native';",
    '',
    'type SelectionPose = { source: ImageSourcePropType; aspectRatio: number };',
    'export type SelectionPair = { start: SelectionPose; end: SelectionPose; thumb: ImageSourcePropType };',
    '',
    '/**',
    ' * The owner-approved start/end photo pairs from the curated Higgsfield selection (7 December 2026), by canonical exercise',
    ' * id. They ship in every build, like the approved SW-15 pairs; the alt text is built from the exercise name.',
    ' */',
    'export const SELECTION_POSES: Readonly<Partial<Record<string, SelectionPair>>> = {',
    ...pairs,
    '};',
    '',
    '/** The exercises whose video comes from the selection (registered in src/data/ownVideoMedia.ts; own media, shipped in every build, QA and store included: owner, QA 41). */',
    `export const SELECTION_VIDEO_IDS: readonly string[] = [${ids.filter((id) => merged[id].video).map((id) => `'${id}'`).join(', ')}];`,
    '',
    '/**',
    ' * Approved «con reserva»: in the app for now, to be replaced when better media exist. cgi-violeta = 3D violet render style;',
    ' * diferencia-sutil = start and end look alike; encuadre = head/torso out of frame.',
    ' */',
    'export const MEDIA_PROVISIONAL: Readonly<Record<string, { photos?: string; video?: string }>> = {',
    ...provisional,
    '};',
    '',
  ].join('\n');
}
