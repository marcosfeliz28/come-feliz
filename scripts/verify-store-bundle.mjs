#!/usr/bin/env node
/*
 * Store-bundle check (HARD RULES: RepDB never ships, and unlicensed supplement package photos block store builds).
 * Exports the Android bundle the way a store build is made (NODE_ENV=production, no EXPO_PUBLIC_INCLUDE_REPDB) and
 * scans the whole output (JS/Hermes bundle and assets) for RepDB markers taken from the data itself, and for the exact bytes
 * of the brand package photos listed in assets/supplements/category/sources.json (none may ship while their reuse rights are
 * pending; the app shows the category icons instead). Exits nonzero if the rights gate blocks, a marker or a brand photo is
 * found, or the export fails.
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

// Real product package images remain in this private candidate pending reuse-rights clearance.
const rightsBlock = supplementPhotoRightsBlock(root);
if (rightsBlock) {
  console.error(`BLOCKED: ${rightsBlock} Obtain written permission covering the exact image files or replace them with cleared assets before a store bundle.`);
  process.exit(3);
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
  for (const file of ['exerciseMediaBundled.ts', 'exerciseImages.ts', 'libraryPosters.ts']) {
    const text = readFileSync(join(root, 'src/data', file), 'utf8');
    const names = [...text.matchAll(/\/([A-Za-z0-9._-]{12,}?)\.(?:mp4|png|jpg|jpeg|webp|gif)'/g)].map((m) => m[1]);
    for (const n of names.slice(0, 10)) out.add(n);
  }
  return [...out];
}

/** sha256 of every brand package photo (both display sizes and the original) listed in the category source manifest. */
function brandPhotoHashes() {
  const manifest = JSON.parse(readFileSync(join(root, 'assets/supplements/category/sources.json'), 'utf8'));
  const out = new Map();
  for (const p of manifest.products ?? []) {
    for (const [file, hash] of Object.entries(p.display_sha256 ?? {})) out.set(hash, `${p.category}/${file}`);
    if (p.source_sha256) out.set(p.source_sha256, `${p.category}/${p.source_file ?? 'source'}`);
  }
  return out;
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
  console.log(`Exporting a production Android bundle to ${dir} (no EXPO_PUBLIC_INCLUDE_REPDB)...`);
  const r = spawnSync('npx', ['expo', 'export', '--platform', 'android', '--output-dir', dir], { cwd: root, env, stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) {
    console.error('The export failed: nothing was verified.');
    if (tmp) rmSync(tmp, { recursive: true, force: true });
    process.exit(2);
  }
}

const wanted = markers();
const brandHashes = brandPhotoHashes();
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
  // RepDB drawings and the exercise videos are media files in the output.
  if (/\.mp4$/i.test(file)) found.push(`${relative(dir, file)}: video file`);
}

if (tmp) rmSync(tmp, { recursive: true, force: true });
if (found.length) {
  console.error(`FAIL: ${found.length} RepDB marker(s) or brand package photo(s) in the store bundle:\n  ${found.slice(0, 40).join('\n  ')}`);
  process.exit(1);
}
console.log(`OK: no RepDB marker and no brand package photo in ${files.length} files (${wanted.length} markers, ${brandHashes.size} photo hashes checked). Still check the signed AAB/IPA by hand.`);
