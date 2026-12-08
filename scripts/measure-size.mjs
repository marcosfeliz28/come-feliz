#!/usr/bin/env node
/*
 * Size (and, optionally, cold start) of a candidate build (L2-18, docs/MEDIR_TAMANO.md). Node only, no dependencies, so it
 * runs on the Windows PC as it is: it reads the APK/AAB as a zip (central directory), adds up the bytes by kind, and writes
 * one JSON line per run to a results file, so successive candidates can be compared.
 *
 *   node scripts/measure-size.mjs --label candidata-18 --file build.aab [--file build.apk]
 *   node scripts/measure-size.mjs --label candidata-18 --dir dist-export          (an `npx expo export` folder)
 *   node scripts/measure-size.mjs --label candidata-18 --file build.aab \
 *        --bundletool C:\herramientas\bundletool-all.jar [--device-spec zte.json]     (Google Play's real download size)
 *   node scripts/measure-size.mjs --label candidata-18 --cold-start com.marcosfeliz.comefeliz.qa [--runs 5]
 *
 * Options: --out <file> (default docs/reportes/tamanos.jsonl), --json (print the JSON line only), --top <n> (largest
 * files listed, default 15). It never changes the build. bundletool and adb are only called when asked for, and only with
 * fixed arguments (no shell).
 */
import { Buffer } from 'node:buffer';
import { spawnSync } from 'node:child_process';
import { appendFileSync, closeSync, existsSync, fstatSync, mkdirSync, openSync, readdirSync, readSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

/* ---------- arguments ---------- */

export function parseArgs(argv) {
  const out = { files: [], dirs: [], runs: 5, top: 15, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined || v.startsWith('--')) throw new Error(`Falta el valor de ${a}`);
      return v;
    };
    if (a === '--label') out.label = next();
    else if (a === '--file') out.files.push(next());
    else if (a === '--dir') out.dirs.push(next());
    else if (a === '--out') out.out = next();
    else if (a === '--bundletool') out.bundletool = next();
    else if (a === '--device-spec') out.deviceSpec = next();
    else if (a === '--cold-start') out.coldStart = next();
    else if (a === '--activity') out.activity = next();
    else if (a === '--runs') out.runs = Math.max(1, Math.min(20, Number(next()) || 5));
    else if (a === '--top') out.top = Math.max(0, Math.min(100, Number(next()) || 0));
    else if (a === '--json') out.json = true;
    else throw new Error(`Opción desconocida: ${a}`);
  }
  if (!out.label) throw new Error('Falta --label (por ejemplo --label candidata-18)');
  if (!out.files.length && !out.dirs.length && !out.coldStart) throw new Error('Nada que medir: usa --file, --dir o --cold-start');
  return out;
}

/* ---------- kinds ---------- */

/**
 * The kind of a file inside an APK/AAB or an export folder. The order matters: the JS bundle and native libraries are
 * recognised by path before the generic extension groups.
 */
export function kindOf(path) {
  const p = path.replace(/\\/g, '/').toLowerCase();
  if (/(^|\/)index\.android\.bundle$/.test(p) || /\.(hbc|jsbundle)$/.test(p) || (/(^|\/)_expo\/static\/js\//.test(p) && p.endsWith('.js'))) return 'js';
  if (p.endsWith('.so')) {
    const abi = /(?:^|\/)lib\/([^/]+)\//.exec(p)?.[1];
    return abi ? `native:${abi}` : 'native';
  }
  if (p.endsWith('.dex')) return 'dex';
  if (p.endsWith('resources.arsc') || p.endsWith('resources.pb')) return 'resources-table';
  const ext = extname(p);
  if (['.mp4', '.mov', '.webm', '.m4v'].includes(ext)) return 'video';
  if (['.webp', '.png', '.jpg', '.jpeg', '.gif', '.avif'].includes(ext)) return 'image';
  if (['.ttf', '.otf', '.woff', '.woff2'].includes(ext)) return 'font';
  if (['.mp3', '.m4a', '.aac', '.wav', '.ogg'].includes(ext)) return 'audio';
  if (['.db', '.sqlite', '.sqlite3'].includes(ext)) return 'database';
  if (ext === '.json') return 'json';
  if (ext === '.xml') return 'xml';
  if (p.startsWith('meta-inf/') || p.includes('/meta-inf/')) return 'signature';
  return 'other';
}

/* ---------- zip (APK / AAB) ---------- */

const EOCD = 0x06054b50;
const ZIP64_LOCATOR = 0x07064b50;
const ZIP64_EOCD = 0x06064b50;
const CENTRAL = 0x02014b50;

function readAt(fd, position, length) {
  const buf = Buffer.alloc(length);
  let done = 0;
  while (done < length) {
    const n = readSync(fd, buf, done, length - done, position + done);
    if (n === 0) break;
    done += n;
  }
  return buf.subarray(0, done);
}

/** The entries of a zip file (name, compressed and uncompressed bytes), from its central directory. */
export function zipEntries(file) {
  const fd = openSync(file, 'r');
  try {
    const size = fstatSync(fd).size;
    const tailLen = Math.min(size, 0xffff + 22);
    const tail = readAt(fd, size - tailLen, tailLen);
    let eocd = -1;
    for (let i = tail.length - 22; i >= 0; i--) {
      if (tail.readUInt32LE(i) === EOCD) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) throw new Error(`${file} no es un zip (APK/AAB) válido`);
    let count = tail.readUInt16LE(eocd + 10);
    let cdSize = tail.readUInt32LE(eocd + 12);
    let cdOffset = tail.readUInt32LE(eocd + 16);
    const locAt = eocd - 20;
    if ((count === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) && locAt >= 0 && tail.readUInt32LE(locAt) === ZIP64_LOCATOR) {
      const z64At = Number(tail.readBigUInt64LE(locAt + 8));
      const z64 = readAt(fd, z64At, 56);
      if (z64.readUInt32LE(0) !== ZIP64_EOCD) throw new Error(`${file}: ZIP64 dañado`);
      count = Number(z64.readBigUInt64LE(32));
      cdSize = Number(z64.readBigUInt64LE(40));
      cdOffset = Number(z64.readBigUInt64LE(48));
    }
    const cd = readAt(fd, cdOffset, cdSize);
    const entries = [];
    let at = 0;
    for (let n = 0; n < count && at + 46 <= cd.length; n++) {
      if (cd.readUInt32LE(at) !== CENTRAL) throw new Error(`${file}: directorio central dañado`);
      let compressed = cd.readUInt32LE(at + 20);
      let uncompressed = cd.readUInt32LE(at + 24);
      const nameLen = cd.readUInt16LE(at + 28);
      const extraLen = cd.readUInt16LE(at + 30);
      const commentLen = cd.readUInt16LE(at + 32);
      const name = cd.toString('utf8', at + 46, at + 46 + nameLen);
      // ZIP64 extra field: the 64-bit sizes, in this order, for the fields that are 0xffffffff.
      let x = at + 46 + nameLen;
      const xEnd = x + extraLen;
      while (x + 4 <= xEnd) {
        const id = cd.readUInt16LE(x);
        const len = cd.readUInt16LE(x + 2);
        if (id === 0x0001) {
          let p = x + 4;
          if (uncompressed === 0xffffffff) {
            uncompressed = Number(cd.readBigUInt64LE(p));
            p += 8;
          }
          if (compressed === 0xffffffff) compressed = Number(cd.readBigUInt64LE(p));
        }
        x += 4 + len;
      }
      if (!name.endsWith('/')) entries.push({ name, compressed, uncompressed });
      at += 46 + nameLen + extraLen + commentLen;
    }
    return { size, entries };
  } finally {
    closeSync(fd);
  }
}

/* ---------- folders (expo export) ---------- */

export function folderEntries(dir) {
  const out = [];
  const walk = (d) => {
    for (const name of readdirSync(d, { withFileTypes: true })) {
      const full = join(d, name.name);
      if (name.isDirectory()) walk(full);
      else if (name.isFile()) {
        const bytes = statSync(full).size;
        out.push({ name: relative(dir, full).replace(/\\/g, '/'), compressed: bytes, uncompressed: bytes });
      }
    }
  };
  walk(dir);
  return out;
}

/* ---------- summary ---------- */

/** Bytes by kind (compressed = what it weighs inside the package; uncompressed = on the phone once installed). */
export function summarize(entries, top = 15) {
  const byKind = {};
  let compressed = 0;
  let uncompressed = 0;
  for (const e of entries) {
    const k = kindOf(e.name);
    const row = (byKind[k] ??= { files: 0, compressed: 0, uncompressed: 0 });
    row.files++;
    row.compressed += e.compressed;
    row.uncompressed += e.uncompressed;
    compressed += e.compressed;
    uncompressed += e.uncompressed;
  }
  const largest = [...entries].sort((a, b) => b.compressed - a.compressed).slice(0, top).map((e) => ({ name: e.name, compressed: e.compressed, kind: kindOf(e.name) }));
  return { files: entries.length, compressed, uncompressed, byKind, largest };
}

export const mib = (n) => `${(n / 1048576).toFixed(2)} MiB`;

/* ---------- bundletool (Google Play's download size) ---------- */

/**
 * `bundletool get-size total`: the bytes Google Play would send to a phone (min and max over the device configurations, or
 * for the one in --device-spec). Needs Java and bundletool's jar; it builds the APK set in a temporary file first.
 */
function playDownloadSize(aab, jar, deviceSpec) {
  const tmp = join(tmpdir(), `come-feliz-${Date.now()}.apks`);
  mkdirSync(dirname(tmp), { recursive: true });
  const build = spawnSync('java', ['-jar', jar, 'build-apks', `--bundle=${aab}`, `--output=${tmp}`, '--overwrite', ...(deviceSpec ? [`--device-spec=${deviceSpec}`] : [])], { encoding: 'utf8' });
  if (build.status !== 0) return { error: `bundletool build-apks falló: ${(build.stderr || build.stdout || '').trim().slice(0, 400)}` };
  const size = spawnSync('java', ['-jar', jar, 'get-size', 'total', `--apks=${tmp}`, ...(deviceSpec ? [`--device-spec=${deviceSpec}`] : [])], { encoding: 'utf8' });
  rmSync(tmp, { force: true });
  if (size.status !== 0) return { error: `bundletool get-size falló: ${(size.stderr || '').trim().slice(0, 400)}` };
  // Output: "MIN,MAX\n123,456"
  const line = size.stdout.trim().split(/\r?\n/).pop() ?? '';
  const [min, max] = line.split(',').map(Number);
  return Number.isFinite(min) && Number.isFinite(max) ? { min, max, deviceSpec: deviceSpec ?? null } : { error: `respuesta inesperada de bundletool: ${line}` };
}

/* ---------- cold start (adb) ---------- */

/** `am start -W` after `am force-stop`, `runs` times: the TotalTime of each launch, in ms. */
function coldStart(pkg, activity, runs) {
  // --activity takes a whole component («pkg/.MainActivity», as adb prints it) or just the activity («.MainActivity»).
  const component = activity?.includes('/') ? activity : `${pkg}/${activity ?? '.MainActivity'}`;
  const times = [];
  for (let i = 0; i < runs; i++) {
    spawnSync('adb', ['shell', 'am', 'force-stop', pkg]);
    const r = spawnSync('adb', ['shell', 'am', 'start', '-W', '-n', component], { encoding: 'utf8' });
    if (r.error || r.status !== 0) return { error: `adb falló: ${(r.error?.message ?? r.stderr ?? '').trim().slice(0, 300)}` };
    const ms = Number(/TotalTime:\s*(\d+)/.exec(r.stdout)?.[1]);
    if (!Number.isFinite(ms)) return { error: `adb no dio TotalTime: ${r.stdout.trim().slice(0, 300)}` };
    times.push(ms);
    // Let the app settle before the next stop (a launch still drawing would skew the next one).
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 4000);
  }
  const sorted = [...times].sort((a, b) => a - b);
  return { component, runs: times, medianMs: sorted[Math.floor(sorted.length / 2)], minMs: sorted[0], maxMs: sorted[sorted.length - 1] };
}

/* ---------- main ---------- */

function git(args) {
  const r = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

export function main(argv) {
  const opts = parseArgs(argv);
  const result = { label: opts.label, at: new Date().toISOString(), commit: git(['rev-parse', '--short', 'HEAD']), packages: [] };
  for (const f of opts.files) {
    const file = resolve(f);
    if (!existsSync(file)) throw new Error(`No existe ${file}`);
    const { size, entries } = zipEntries(file);
    const row = { file: f, type: extname(file).slice(1).toLowerCase(), bytes: size, ...summarize(entries, opts.top) };
    if (opts.bundletool && row.type === 'aab') row.playDownload = playDownloadSize(file, opts.bundletool, opts.deviceSpec);
    result.packages.push(row);
  }
  for (const d of opts.dirs) {
    const dir = resolve(d);
    if (!existsSync(dir)) throw new Error(`No existe ${dir}`);
    const entries = folderEntries(dir);
    result.packages.push({ file: d, type: 'export', bytes: entries.reduce((s, e) => s + e.compressed, 0), ...summarize(entries, opts.top) });
  }
  if (opts.coldStart) result.coldStart = coldStart(opts.coldStart, opts.activity, opts.runs);

  const out = resolve(opts.out ?? join(root, 'docs', 'reportes', 'tamanos.jsonl'));
  mkdirSync(dirname(out), { recursive: true });
  appendFileSync(out, `${JSON.stringify(result)}\n`);

  if (opts.json) {
    console.log(JSON.stringify(result));
    return result;
  }
  console.log(`Candidata ${result.label} (${result.commit ?? 'sin git'}) → ${out}`);
  for (const p of result.packages) {
    console.log(`\n${p.file} (${p.type}): ${mib(p.bytes)} en disco, ${p.files} archivos, ${mib(p.uncompressed)} sin comprimir`);
    for (const [k, v] of Object.entries(p.byKind).sort((a, b) => b[1].compressed - a[1].compressed)) {
      console.log(`  ${k.padEnd(22)} ${mib(v.compressed).padStart(12)}  (${v.files} archivos, ${mib(v.uncompressed)} sin comprimir)`);
    }
    if (p.largest.length) {
      console.log('  Los más pesados:');
      for (const e of p.largest) console.log(`    ${mib(e.compressed).padStart(12)}  ${e.name}`);
    }
    if (p.playDownload) {
      console.log(p.playDownload.error ? `  Descarga de Google Play: ${p.playDownload.error}` : `  Descarga de Google Play: ${mib(p.playDownload.min)} a ${mib(p.playDownload.max)}${p.playDownload.deviceSpec ? ` (${p.playDownload.deviceSpec})` : ''}`);
    }
  }
  if (result.coldStart) {
    const c = result.coldStart;
    console.log(c.error ? `\nArranque en frío: ${c.error}` : `\nArranque en frío (${c.component}): mediana ${c.medianMs} ms, de ${c.minMs} a ${c.maxMs} ms en ${c.runs.length} intentos`);
  }
  return result;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (e) {
    console.error(e instanceof Error ? e.message : String(e));
    process.exit(2);
  }
}
