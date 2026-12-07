#!/usr/bin/env node
/*
 * Store-bundle check (HARD RULES: RepDB never ships, and unlicensed supplement package photos block store builds).
 * Exports the Android bundle the way a store build is made (NODE_ENV=production, no EXPO_PUBLIC_INCLUDE_REPDB) and
 * scans the whole output (JS/Hermes bundle and assets) for RepDB markers taken from the data itself, and for the exact bytes
 * of the brand package photos listed in assets/supplements/category/sources.json: none may ship unless the cleared
 * `reuse_rights_clearance` record covers that exact file (the display sizes; the original source files never ship). It also
 * looks for the preview-only texts (PREVIEW_MARKERS in src/lib/plansPreviewContent.ts: «Aún no se ofrece en la app», the
 * reference price in USD): store builds have the plans preview off and must not carry them (audit of 7 Dec 2026, E6/T4).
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
 * Videos by content hash. Own videos (OWN_VIDEO_MODULES) ship in every build; every other .mp4 in assets/ must not reach a
 * store bundle.
 */
function videoHashes() {
  const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
  const ownFiles = new Set(
    OWN_VIDEO_MODULES.flatMap((module) =>
      [...readFileSync(join(root, module), 'utf8').matchAll(/require\('\.\.\/\.\.\/(assets\/[^']+\.mp4)'\)/g)].map((m) => join(root, m[1])),
    ),
  );
  const own = new Set([...ownFiles].map(sha));
  const other = new Map();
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
const wanted = [...markers(), ...preview];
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
