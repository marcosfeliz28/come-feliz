#!/usr/bin/env node
/*
 * Brings the owner-approved selection of existing Higgsfield media (curation of 7 December 2026, contact sheets
 * approved by the owner) into the app. No generation, no credits: it only re-encodes files already downloaded.
 *
 *   node scripts/migrate-higgsfield-selection.js <curado dir>
 *
 * <curado dir> holds SELECCION.csv (pipe-delimited: verdict per asset), seleccion/<id>/{start,end}.jpg and video.mp4
 * (diptychs already split) and raw/<short generation id>.<ext> (the original downloads, hashed for provenance).
 *
 * Included: photo pairs whose start and end verdicts are APROBAR or APROBAR CON RESERVA; videos whose verdict is APROBAR
 * or APROBAR CON RESERVA (not «OPCIONAL»: those exercises already have a good clip, so it stays). Every «con reserva»
 * asset is listed in MEDIA_PROVISIONAL so it can be replaced later (3D violet CGI, subtle start/end difference, framing).
 * The 31 pairs approved earlier (APPROVED_POSES, SW15_APPROVED_CATALOG_POSES) are never touched.
 *
 * Photos: WebP at real quality 0.92 through Chromium's canvas encoder (ImageMagick's -quality is not honoured on this
 * machine), long side at most 1600 px (never upscaled), plus a 384 px thumbnail of the start photo for lists.
 * Videos: H.264 yuv420p, at most 1280 px wide, CRF 23, preset slow, faststart, no audio; poster = first frame (POSTER_AT) as WebP
 * 0.92 and a square 336 px list thumbnail (centre cut of the poster).
 *
 * Writes assets/exercises/higgsfield-selection/ (files + manifest.json) and src/data/higgsfieldSelection.ts. Then run
 * `node scripts/bundle-exercise-media.js` so the videos join src/data/ownVideoMedia.ts.
 */
/* global __dirname, Buffer */
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets/exercises/higgsfield-selection');
const PHOTO_LONG = 1600;
const THUMB_LONG = 384;
const VIDEO_THUMB = 336;
const QUALITY = 0.92;
/** Poster frame (seconds) where the first frame is a poor still: caminata starts far away and small. */
const POSTER_AT = { 'caminata-con-mancuernas': 6.5 };

const curado = process.argv[2];
if (!curado || !fs.existsSync(path.join(curado, 'SELECCION.csv'))) {
  console.error('usage: node scripts/migrate-higgsfield-selection.js <dir with SELECCION.csv>');
  process.exit(2);
}

const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const approved = (verdict) => /^APROBAR\b/.test(verdict);
const reserved = (verdict) => /^APROBAR CON RESERVA\b/.test(verdict);

function parseCsv(file) {
  const [head, ...lines] = fs.readFileSync(file, 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean);
  const keys = head.split('|');
  return lines.map((line) => {
    const cells = line.split('|');
    if (cells.length !== keys.length) throw new Error(`bad row: ${line.slice(0, 80)}`);
    return Object.fromEntries(keys.map((k, i) => [k, cells[i].trim()]));
  });
}

/** «<uuid> <url> [note]» → its parts; the original download is raw/<first 8 of the uuid>.<ext>. */
function source(field) {
  const m = field.match(/^([0-9a-f-]{36}) (https:\/\/\S+)(?: \[(.+)\])?$/);
  if (!m) throw new Error(`unparsed source: ${field}`);
  const ext = path.extname(new URL(m[2]).pathname);
  const raw = path.join(curado, 'raw', m[1].slice(0, 8) + ext);
  return {
    generation_id: m[1],
    source_url: m[2],
    ...(m[3] ? { extraction: m[3] } : {}),
    source_sha256: fs.existsSync(raw) ? sha256(raw) : null,
  };
}

function provisionalReason(verdict) {
  if (!reserved(verdict)) return null;
  if (/CGI violeta/i.test(verdict)) return 'cgi-violeta';
  if (/diferencia sutil/i.test(verdict)) return 'diferencia-sutil';
  if (/fuera de cuadro/i.test(verdict)) return 'encuadre';
  return 'reserva';
}

const probe = (file) => {
  const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file]).toString().trim().split(',').map(Number);
  const duration = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim());
  return { width: w, height: h, duration };
};

async function main() {
  const rows = parseCsv(path.join(curado, 'SELECCION.csv'));
  fs.mkdirSync(path.join(OUT, 'videos'), { recursive: true });
  fs.mkdirSync(path.join(OUT, 'posters'), { recursive: true });
  fs.mkdirSync(path.join(OUT, 'video-thumbs'), { recursive: true });

  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<html><body></body></html>');

  /** Encodes an image (data URL in) as WebP through the canvas: `long` caps the long side, `square` cuts a centred square. */
  const encode = (file, { long, square }) => page.evaluate(async ({ url, long, square, quality }) => {
    const img = new Image();
    img.src = url;
    await img.decode();
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (square) {
      const side = Math.min(sw, sh);
      sx = Math.round((sw - side) / 2);
      sy = Math.round((sh - side) / 2);
      sw = sh = side;
    }
    const scale = Math.min(1, long / Math.max(sw, sh));
    const w = Math.round(sw * scale), h = Math.round(sh * scale);
    // Halve step by step for big reductions, then one high-quality draw: no aliasing in the small thumbnails.
    let canvas = document.createElement('canvas');
    canvas.width = sw; canvas.height = sh;
    canvas.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    while (canvas.width / 2 >= w && canvas.height / 2 >= h && canvas.width > w * 1.5) {
      const half = document.createElement('canvas');
      half.width = Math.round(canvas.width / 2); half.height = Math.round(canvas.height / 2);
      const ctx = half.getContext('2d');
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(canvas, 0, 0, half.width, half.height);
      canvas = half;
    }
    const out = document.createElement('canvas');
    out.width = w; out.height = h;
    const ctx = out.getContext('2d');
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, 0, 0, w, h);
    return { data: out.toDataURL('image/webp', quality), width: w, height: h };
  }, { url: `data:image/${path.extname(file) === '.png' ? 'png' : 'jpeg'};base64,${fs.readFileSync(file).toString('base64')}`, long, square: !!square, quality: QUALITY });

  const writeWebp = async (input, output, options) => {
    const { data, width, height } = await encode(input, options);
    if (!data.startsWith('data:image/webp;base64,')) throw new Error(`${input}: the canvas did not encode WebP`);
    fs.writeFileSync(output, Buffer.from(data.slice('data:image/webp;base64,'.length), 'base64'));
    return { output: path.relative(ROOT, output), output_sha256: sha256(output), bytes: fs.statSync(output).size, width, height };
  };

  const manifest = {
    description: 'Owner-approved selection of existing Higgsfield media (curation of 7 December 2026). Written by scripts/migrate-higgsfield-selection.js; no generation or credits.',
    encoding: {
      photos: `WebP via Chromium canvas toDataURL quality ${QUALITY}, long side <= ${PHOTO_LONG} px (no upscaling); list thumbnail ${THUMB_LONG} px long side of the start photo`,
      videos: `H.264 yuv420p, width <= 1280, CRF 23, preset slow, +faststart, audio removed; poster = first frame (or POSTER_AT) WebP ${QUALITY}; list thumbnail ${VIDEO_THUMB} px square centre cut`,
    },
    exercises: {},
  };

  for (const row of rows) {
    const id = row.exercise_id;
    const dir = path.join(curado, 'seleccion', id);
    const entry = {};
    if (approved(row.verdict_photo_start) && approved(row.verdict_photo_end)) {
      const reason = provisionalReason(row.verdict_photo_start) ?? provisionalReason(row.verdict_photo_end);
      const pose = async (which, field, verdict) => {
        const input = path.join(dir, `${which}.jpg`);
        return { verdict, ...source(field), input_sha256: sha256(input), ...(await writeWebp(input, path.join(OUT, `${id}-${which}.webp`), { long: PHOTO_LONG })) };
      };
      entry.photos = {
        provisional: reason !== null,
        ...(reason ? { provisional_reason: reason } : {}),
        start: await pose('start', row.photo_start, row.verdict_photo_start),
        end: await pose('end', row.photo_end, row.verdict_photo_end),
        thumb: await writeWebp(path.join(dir, 'start.jpg'), path.join(OUT, `${id}-thumb.webp`), { long: THUMB_LONG }),
      };
    }
    if (approved(row.verdict_video)) {
      const reason = provisionalReason(row.verdict_video);
      const input = path.join(dir, 'video.mp4');
      const output = path.join(OUT, 'videos', `${id}.mp4`);
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', input, '-an', '-vf', "scale='min(1280,iw)':-2:flags=lanczos,format=yuv420p", '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-profile:v', 'high', '-movflags', '+faststart', output]);
      const frame = path.join(os.tmpdir(), `hf-poster-${id}.png`);
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(POSTER_AT[id] ?? 0), '-i', output, '-frames:v', '1', frame]);
      entry.video = {
        verdict: row.verdict_video,
        provisional: reason !== null,
        ...(reason ? { provisional_reason: reason } : {}),
        ...source(row.video.replace(/ \(\d+x\d+ [\d.]+s\)$/, '')),
        input_sha256: sha256(input),
        output: path.relative(ROOT, output),
        output_sha256: sha256(output),
        bytes: fs.statSync(output).size,
        ...probe(output),
        poster: await writeWebp(frame, path.join(OUT, 'posters', `${id}.webp`), { long: 1280 }),
        list_thumb: await writeWebp(frame, path.join(OUT, 'video-thumbs', `${id}.webp`), { long: VIDEO_THUMB, square: true }),
      };
      fs.rmSync(frame);
    }
    if (entry.photos || entry.video) manifest.exercises[id] = entry;
  }
  await browser.close();

  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

  const ids = Object.keys(manifest.exercises).sort();
  const req = (file) => `require('../../${file}')`;
  const pairs = ids.filter((id) => manifest.exercises[id].photos).map((id) => {
    const p = manifest.exercises[id].photos;
    return [
      `  '${id}': {`,
      `    start: { source: ${req(p.start.output)}, aspectRatio: ${p.start.width} / ${p.start.height} },`,
      `    end: { source: ${req(p.end.output)}, aspectRatio: ${p.end.width} / ${p.end.height} },`,
      `    thumb: ${req(p.thumb.output)},`,
      '  },',
    ].join('\n');
  });
  const provisional = ids.flatMap((id) => {
    const { photos, video } = manifest.exercises[id];
    const parts = [photos?.provisional && `photos: '${photos.provisional_reason}'`, video?.provisional && `video: '${video.provisional_reason}'`].filter(Boolean);
    return parts.length ? [`  '${id}': { ${parts.join(', ')} },`] : [];
  });
  fs.writeFileSync(path.join(ROOT, 'src/data/higgsfieldSelection.ts'), [
    '// Generated by scripts/migrate-higgsfield-selection.js (manifest: assets/exercises/higgsfield-selection/manifest.json): do not edit by hand.',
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
    `export const SELECTION_VIDEO_IDS: readonly string[] = [${ids.filter((id) => manifest.exercises[id].video).map((id) => `'${id}'`).join(', ')}];`,
    '',
    '/**',
    ' * Approved «con reserva»: in the app for now, to be replaced when better media exist. cgi-violeta = 3D violet render style;',
    ' * diferencia-sutil = start and end look alike; encuadre = head/torso out of frame.',
    ' */',
    'export const MEDIA_PROVISIONAL: Readonly<Record<string, { photos?: string; video?: string }>> = {',
    ...provisional,
    '};',
    '',
  ].join('\n'));

  const photos = ids.filter((id) => manifest.exercises[id].photos);
  const videos = ids.filter((id) => manifest.exercises[id].video);
  const bytes = ids.reduce((sum, id) => {
    const { photos: p, video: v } = manifest.exercises[id];
    return sum + (p ? p.start.bytes + p.end.bytes + p.thumb.bytes : 0) + (v ? v.bytes + v.poster.bytes + v.list_thumb.bytes : 0);
  }, 0);
  console.log(`${photos.length} photo pairs, ${videos.length} videos, ${bytes} bytes written; provisional: ${provisional.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
