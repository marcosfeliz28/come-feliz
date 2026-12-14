#!/usr/bin/env node
/*
 * Store-bundle check (HARD RULES: RepDB never ships, and unlicensed supplement package photos block store builds).
 * Exports the Android bundle the way a store build is made (NODE_ENV=production, no EXPO_PUBLIC_INCLUDE_REPDB) and
 * scans the whole output (JS/Hermes bundle and assets) for RepDB markers taken from the data itself, and for the exact bytes
 * of the brand package photos listed in assets/supplements/category/sources.json: none may ship unless the cleared
 * `reuse_rights_clearance` record covers that exact file (the display sizes; the original source files never ship). It also
 * looks for the preview-only texts (PREVIEW_MARKERS in src/lib/plansPreviewContent.ts: «Aún no se ofrece en la app», the
 * reference price in USD, the example notes): store builds have the plans preview off and must not carry them (audit of 7 Dec
 * 2026, E6/T4; decision of 8 Dec 2026, L1-06), nor the promise that a nutritionist reviews anything (CLAIM_MARKERS).
 * Exits nonzero if the rights gate blocks, a marker or an uncovered brand photo is found, or the export fails.
 *
 *   npm run verify:store          (or: node scripts/verify-store-bundle.mjs [--dir <existing export>])
 *
 * It does NOT replace checking the signed AAB/IPA by hand (docs/PAQUETE_TIENDA.md).
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { supplementPhotoRightsBlock } from './supplement-photo-rights.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dirArg = process.argv.indexOf('--dir');
const existing = dirArg > -1 ? process.argv[dirArg + 1] : null;

// Real product package images ship only with a cleared reuse-rights record covering their exact bytes.
const rightsBlock = supplementPhotoRightsBlock(root);
if (rightsBlock) {
  console.error(`BLOCKED: ${rightsBlock} Obtain written permission covering the exact image files or replace them with cleared assets before a store bundle.`);
  process.exit(3);
}

/** Modules whose videos may ship in every build, allowlisted by the content hash of each .mp4 they require. */
const OWN_VIDEO_MODULES = [
  'src/data/ownVideoMedia.ts', // the own library and the Higgsfield selection (owner, QA 41)
  'src/data/exerciseMediaBundled.ts', // the presenters' clips of «Retos y planes», AI-generated (owner, 7 Dec 2026)
];

/** The preview-only strings (src/lib/plansPreviewContent.ts) a store bundle must not carry. */
function previewMarkers() {
  const text = readFileSync(join(root, 'src/lib/plansPreviewContent.ts'), 'utf8');
  const list = /PREVIEW_MARKERS = \[([^\]]+)\]/.exec(text)?.[1];
  const found = list ? [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]) : [];
  if (found.length < 3) throw new Error('PREVIEW_MARKERS not found in src/lib/plansPreviewContent.ts');
  return found;
}

/**
 * Claims no build may carry (decision of 8 Dec 2026, L1-06): there is no nutritionist review, the coaches prepare the plans.
 * Matched as plain text in the bundle, like the markers above.
 */
const CLAIM_MARKERS = ['revisa una nutricionista', 'revisa un nutricionista', 'las revisa una dietista', 'a dietitian reviews', 'a nutritionist reviews', 'reviewed by a dietitian', 'reviewed by a nutritionist'];

/** Texts of the QA-only opening-time meter of Suplementos (src/lib/qaTiming.ts, L1-15): a store bundle must not carry it. */
const QA_ONLY_MARKERS = ['qa-supl-tiempos', 'nav0=', 'top5=', 'qa-conteos'];

/** Texts of the QA-only local demo plan of the «qa-compras» build (src/lib/qaDemoPlan.ts): a store bundle must not carry it. */
const QA_DEMO_PLAN_MARKERS = ['qa-compras-plan-demo', 'Cliente Ejemplo (DEMO)', 'Ficha de prueba hecha en este teléfono'];

/** Distinctive strings of the RepDB data and of the media modules that store builds replace with stand-ins. */
function markers() {
  const out = new Set(['RepDB free tier']);
  const data = JSON.parse(readFileSync(join(root, 'src/data/exercises.json'), 'utf8'));
  const list = data.exercises ?? [];
  const step = Math.max(1, Math.floor(list.length / 12));
  for (let i = 0; i < list.length; i += step) {
    const e = list[i];
    if (e?.name?.en && e.name.en.length >= 10) out.add(e.name.en);
    if (e?.about?.en && e.about.en.length >= 30) out.add(e.about.en.slice(0, 60));
  }
  // exerciseMediaBundled.ts is not here: the presenters' AI-generated clips ship in store builds (owner, 7 Dec 2026). A file
  // that a shipped module also requires (a Library poster that is also a presenter's poster) proves nothing, so it is skipped.
  const fileNames = (text) => [...text.matchAll(/\/([A-Za-z0-9._-]{12,}?)\.(?:mp4|png|jpg|jpeg|webp|gif)'/g)].map((m) => m[1]);
  const shipped = new Set(OWN_VIDEO_MODULES.flatMap((module) => fileNames(readFileSync(join(root, module), 'utf8'))));
  for (const file of ['exerciseImages.ts', 'libraryPosters.ts']) {
    const names = fileNames(readFileSync(join(root, 'src/data', file), 'utf8')).filter((n) => !shipped.has(n));
    for (const n of names.slice(0, 10)) out.add(n);
  }
  return [...out];
}

/**
 * sha256 of every brand package photo (both display sizes and the original) listed in the category source manifest that may NOT
 * ship: all of them, minus the display files a cleared reuse-rights record covers (the gate above has checked that record).
 */
function brandPhotoHashes() {
  const manifest = JSON.parse(readFileSync(join(root, 'assets/supplements/category/sources.json'), 'utf8'));
  const clearance = manifest.reuse_rights_clearance;
  const covered = new Set(clearance?.status === 'cleared' && Array.isArray(clearance.evidence) ? clearance.evidence.flatMap((e) => e?.covered_sha256 ?? []) : []);
  const out = new Map();
  for (const p of manifest.products ?? []) {
    for (const [file, hash] of Object.entries(p.display_sha256 ?? {})) if (!covered.has(hash)) out.set(hash, `${p.category}/${file}`);
    if (p.source_sha256) out.set(p.source_sha256, `${p.category}/${p.source_file ?? 'source'}`);
  }
  return out;
}


/**
 * Clips Dot delivered that were NOT approved, blocked by their exact bytes even though they are not in assets/: tanda 2 of the
 * media stages 3/4 (docs/entregas-dot/2026-12-07/medios-etapas-3-4/tanda-2/registro.csv on chatgpt/entrega-total), the
 * rejected seated calf raise and the 4 held clips, original and silent derivative (Claude's review, 7 Dec 2026).
 */
const REJECTED_DELIVERED_VIDEOS = new Map([
  ['fea04d483204a20e0451976b473f96b4c3ebef79e0228e3cc42f1216e0ea1093', 'tanda-2/pantorrilla-en-maquina-de-pie/original.mp4 (retenido)'],
  ['4164bcd8533159cf1c793fd4674a07da6b864e87024446316d0f913c30e2a2e0', 'tanda-2/pantorrilla-en-maquina-de-pie/sin-audio.mp4 (retenido)'],
  ['bd66132980c00a25d28600d6c12445071cae07b7b5ebb025542e3d5e1ee1bd7a', 'tanda-2/cf-sw15-banded-lateral-walk/original.mp4 (retenido)'],
  ['76550e22ce7021aa9933e5071f7d9edd890a7331882fe0ea725022c31a13567a', 'tanda-2/cf-sw15-banded-lateral-walk/sin-audio.mp4 (retenido)'],
  ['d451179f9f7000051e3896b5a38733de27d52bae13408e05f0ece27c676c91f8', 'tanda-2/cf-sw15-step-ups/original.mp4 (retenido)'],
  ['1815fd2c33900f233dcd0ccc5b8c6ded8aed9cfe7cec6b9f5106ae0a991c024d', 'tanda-2/cf-sw15-step-ups/sin-audio.mp4 (retenido)'],
  ['765334f5887360584372ca3abda32659fc6d2c8a36b9bc272607c565a71cc0a0', 'tanda-2/estiramiento-de-pecho-en-marco/original.mp4 (retenido)'],
  ['126a14c8b34d57bcb734ee693675ddc97242d442a7e82e5d1a93bba13efccde1', 'tanda-2/estiramiento-de-pecho-en-marco/sin-audio.mp4 (retenido)'],
  ['5e95ef21508c90a2d97a2e31487d1d11b5137f0c45b7b72b7c0a9b2de422ab19', 'tanda-2/pantorrilla-en-maquina-sentado/original.mp4 (rechazado)'],
  ['2bae5da7922e3bc104c7f7c262b5eb783d274b1f523e0dca49ad28dc2edbf799', 'tanda-2/pantorrilla-en-maquina-sentado/sin-audio.mp4 (rechazado)'],
]);

/**
 * Videos by content hash. Own videos (OWN_VIDEO_MODULES) ship in every build; every other .mp4 in assets/, and every clip in
 * REJECTED_DELIVERED_VIDEOS, must not reach a store bundle.
 */
function videoHashes() {
  const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
  const ownFiles = new Set(
    OWN_VIDEO_MODULES.flatMap((module) =>
      [...readFileSync(join(root, module), 'utf8').matchAll(/require\('\.\.\/\.\.\/(assets\/[^']+\.mp4)'\)/g)].map((m) => join(root, m[1])),
    ),
  );
  const own = new Set([...ownFiles].map(sha));
  const other = new Map([...REJECTED_DELIVERED_VIDEOS].map(([hash, name]) => [hash, `rejected delivery ${name}`]));
  for (const file of walk(join(root, 'assets'))) {
    if (!/\.mp4$/i.test(file) || ownFiles.has(file) || file.includes(`${join('assets', 'ui')}`)) continue;
    const hash = sha(file);
    if (!own.has(hash)) other.set(hash, relative(root, file));
  }
  return { own, other, ownCount: ownFiles.size };
}

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

let dir = existing;
let tmp = null;
if (!dir) {
  tmp = mkdtempSync(join(tmpdir(), 'store-bundle-'));
  dir = tmp;
  const env = { ...process.env, NODE_ENV: 'production', CI: '1' };
  delete env.EXPO_PUBLIC_INCLUDE_REPDB;
  // As the «production» profile of eas.json: neither preview flag (src/config.ts PREVIEW_BUILD).
  delete env.EXPO_PUBLIC_PLANS_PREVIEW;
  delete env.EXPO_PUBLIC_PREVIEW_CONTENT;
  // The QA-only opening-time meter of Suplementos (src/lib/qaTiming.ts) is off in the production profile.
  delete env.EXPO_PUBLIC_QA_TIMINGS;
  // The QA-only local demo plan (src/lib/qaDemoPlan.ts) is off in the production profile.
  delete env.EXPO_PUBLIC_QA_DEMO_PLAN;
  console.log(`Exporting a production Android bundle to ${dir} (no EXPO_PUBLIC_INCLUDE_REPDB)...`);
  // --clear: Metro's cache does not key on the inlined EXPO_PUBLIC_* values, so a cache left by a preview export would
  // otherwise put the preview-only texts (or hide them) in this bundle.
  const r = spawnSync('npx', ['expo', 'export', '--clear', '--platform', 'android', '--output-dir', dir], { cwd: root, env, stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) {
    console.error('The export failed: nothing was verified.');
    if (tmp) rmSync(tmp, { recursive: true, force: true });
    process.exit(2);
  }
}

const preview = previewMarkers();
const wanted = [...markers(), ...preview, ...CLAIM_MARKERS, ...QA_ONLY_MARKERS, ...QA_DEMO_PLAN_MARKERS];
const brandHashes = brandPhotoHashes();
const videos = videoHashes();
let ownVideosShipped = 0;
const files = walk(dir);
const found = [];
for (const file of files) {
  const buf = readFileSync(file);
  const sha = createHash('sha256').update(buf).digest('hex');
  if (brandHashes.has(sha)) found.push(`${relative(dir, file)}: brand package photo ${brandHashes.get(sha)}`);
  const latin = buf.toString('latin1');
  const utf16 = buf.toString('utf16le');
  const asText = buf.toString('utf8');
  for (const m of wanted) {
    if (latin.includes(m) || asText.includes(m) || utf16.includes(m)) found.push(`${relative(dir, file)}: «${m.slice(0, 50)}»`);
  }
  // Videos: own ones may ship; any other clip in assets/ (matched by its bytes) or an unknown .mp4 may not.
  if (videos.own.has(sha)) ownVideosShipped += 1;
  else if (videos.other.has(sha)) found.push(`${relative(dir, file)}: video ${videos.other.get(sha)}`);
  else if (/\.mp4$/i.test(file)) found.push(`${relative(dir, file)}: video file not in ${OWN_VIDEO_MODULES.join(' or ')}`);
}

if (tmp) rmSync(tmp, { recursive: true, force: true });
if (found.length) {
  console.error(`FAIL: ${found.length} RepDB or preview-content marker(s), uncovered brand package photo(s) or excluded video(s) in the store bundle:\n  ${found.slice(0, 40).join('\n  ')}`);
  process.exit(1);
}
console.log(`OK: no RepDB marker, no preview-only text, no uncovered brand package photo and no excluded video in ${files.length} files (${wanted.length} markers, ${preview.length} of them preview-only, ${brandHashes.size} excluded photo hashes, ${videos.other.size} excluded video hashes checked; ${ownVideosShipped} of ${videos.ownCount} own videos shipped). Still check the signed AAB/IPA by hand.`);
