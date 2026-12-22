#!/usr/bin/env node
// Encargo 7: comprobaciones mecánicas de solo lectura. No cambia ningún archivo.
// Uso: node docs/nemotron/scripts/e7-evidencia.mjs [check|all] [--root DIR]
// --root permite la contraprueba (V3) contra una copia con fallos sembrados.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, basename, extname } from 'node:path';

const args = process.argv.slice(2);
const rootIdx = args.indexOf('--root');
const ROOT = rootIdx >= 0 ? args[rootIdx + 1] : process.cwd();
const which = args.find((a, i) => !a.startsWith('--') && (rootIdx < 0 || i !== rootIdx + 1)) ?? 'all';

const SKIP = new Set(['node_modules', '.git', 'dist', 'build', '.expo', 'review-evidence']);
function walk(dir, exts, out = []) {
  const abs = join(ROOT, dir);
  if (!existsSync(abs)) return out;
  for (const name of readdirSync(abs)) {
    if (SKIP.has(name)) continue;
    const rel = join(dir, name);
    const st = statSync(join(ROOT, rel));
    if (st.isDirectory()) walk(rel, exts, out);
    else if (!exts || exts.includes(extname(name))) out.push(rel.replace(/\\/g, '/'));
  }
  return out;
}
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const isTest = (f) => /__tests__|\.test\.|\/test\//.test(f);
const lineOf = (txt, idx) => txt.slice(0, idx).split('\n').length;
const CODE = ['.ts', '.tsx', '.js', '.mjs'];

const checks = {
  // A03: consultas D1 con texto armado en vez de parámetros.
  a03() {
    const out = [];
    let total = 0;
    for (const f of walk('server/src', CODE)) {
      const t = read(f);
      for (const m of t.matchAll(/\.prepare\(\s*(`[^`]*`|'[^']*'|"[^"]*"|[A-Za-z_][\w.]*)/g)) {
        total++;
        const arg = m[1];
        if (arg.startsWith('`') && arg.includes('${')) out.push(`INTERPOLA ${f}:${lineOf(t, m.index)} ${arg.slice(0, 90).replace(/\s+/g, ' ')}`);
        else if (!/^[`'"]/.test(arg)) out.push(`VARIABLE ${f}:${lineOf(t, m.index)} prepare(${arg})`);
      }
    }
    return [`prepare() totales: ${total}`, `a revisar: ${out.length}`, ...out];
  },
  // A09: pantallas con protección de capturas.
  a09() {
    const hits = walk('src', CODE).filter((f) => !isTest(f) && /PreventScreenCapture|preventScreenCapture|FLAG_SECURE|secureScreen/i.test(read(f)));
    return [`archivos con protección: ${hits.length}`, ...hits];
  },
  // B01-B05: módulos de src/lib que ninguna prueba importa (cualquier ruta que termine en /nombre).
  b01() {
    const tests = walk('src', CODE).filter(isTest).map(read).join('\n');
    const libs = walk('src/lib', ['.ts', '.tsx']).filter((f) => !isTest(f) && !f.includes('/__tests__/'));
    const sin = libs.filter((f) => {
      const name = basename(f).replace(/\.tsx?$/, '').replace(/\.(web|native|ios|android)$/, '');
      return !new RegExp(`['"][^'"\\n]*/${name.replace(/\./g, '\\.')}(\\.(web|native))?['"]`).test(tests);
    });
    return [`src/lib módulos: ${libs.length}`, `sin prueba que los nombre: ${sin.length}`, ...sin];
  },
  // C05: imágenes de assets/ cuyo nombre no aparece en código.
  c05() {
    const code = [...walk('src', CODE), ...walk('server/src', CODE), ...walk('coach-app/src', CODE), 'app.config.ts']
      .filter((f) => existsSync(join(ROOT, f))).map(read).join('\n');
    const imgs = walk('assets', ['.png', '.jpg', '.jpeg', '.webp']).filter((f) => !f.includes('/revision-') && !f.includes('/evidencias/'));
    // React Native resuelve @2x/@3x desde el nombre base.
    const sin = imgs.filter((f) => !code.includes(basename(f).replace(/@[23]x(?=\.)/, '')));
    return [`imágenes (sin carpetas de revisión): ${imgs.length}`, `nombre sin uso en código: ${sin.length}`, ...sin];
  },
  // C07: claves i18n (hojas) de es.ts que no existen en en.ts y al revés.
  c07() {
    const keys = (f) => {
      const t = read(f).split('\n');
      const path = [];
      const out = new Set();
      for (const l of t) {
        const open = l.match(/^(\s*)([A-Za-z_][\w]*|'[^']+')\s*:\s*\{\s*$/);
        const leaf = l.match(/^(\s*)([A-Za-z_][\w]*|'[^']+')\s*:\s*[^{]/);
        const close = /^\s*\},?\s*$/.test(l);
        if (open) { path.length = open[1].length / 2 - 1; path.push(open[2].replace(/'/g, '')); }
        else if (leaf) { const d = leaf[1].length / 2 - 1; out.add([...path.slice(0, d), leaf[2].replace(/'/g, '')].join('.')); }
        else if (close) path.pop();
      }
      return out;
    };
    const es = keys('src/i18n/es.ts');
    const en = keys('src/i18n/en.ts');
    const soloEs = [...es].filter((k) => !en.has(k));
    const soloEn = [...en].filter((k) => !es.has(k));
    return [`claves es: ${es.size}`, `claves en: ${en.size}`, `solo en es: ${soloEs.length}`, ...soloEs.map((k) => `  es> ${k}`), `solo en en: ${soloEn.length}`, ...soloEn.map((k) => `  en> ${k}`)];
  },
  // C08: console.log en código de la app (sin pruebas).
  c08() {
    const out = [];
    for (const f of walk('src', CODE).filter((f) => !isTest(f))) {
      const t = read(f);
      for (const m of t.matchAll(/console\.log\(/g)) out.push(`${f}:${lineOf(t, m.index)}`);
    }
    return [`console.log en src (sin pruebas): ${out.length}`, ...out];
  },
  // C09: archivos de componentes/pantallas de más de 600 líneas.
  c09() {
    const out = walk('src', ['.tsx']).filter((f) => !isTest(f))
      .map((f) => [f, read(f).split('\n').length]).filter(([, n]) => n > 600).sort((a, b) => b[1] - a[1]);
    return [`.tsx de más de 600 líneas: ${out.length}`, ...out.map(([f, n]) => `${n} ${f}`)];
  },
  // D01: frases prohibidas.
  d01() {
    const re = /\b(garantizad[oa]s?|curar|cura\b|tratamiento|m[eé]dic[oa]s?|nutricionista|diagn[oó]stico|resultados asegurados|guaranteed|cure|treatment|medical|nutritionist|diagnos[ie]s)\b/gi;
    const out = [];
    for (const f of [...walk('src', CODE), ...walk('coach-app/src', CODE), ...walk('server/src', CODE), ...walk('web', ['.html', '.ts', '.tsx', '.js'])].filter((f) => !isTest(f))) {
      const t = read(f);
      for (const m of t.matchAll(re)) {
        const ln = lineOf(t, m.index);
        out.push(`${f}:${ln} «${m[0]}» ${t.split('\n')[ln - 1].trim().slice(0, 110)}`);
      }
    }
    return [`apariciones: ${out.length}`, ...out];
  },
  // D01 (datos): las fichas JSON que la app muestra (suplementos, ejercicios). Resumen por archivo y palabra.
  d01json() {
    const re = /\b(garantizad[oa]s?|curar|cura\b|tratamiento|m[eé]dic[oa]s?|nutricionista|diagn[oó]stico|resultados asegurados|guaranteed|cure|treatment|medical|nutritionist|diagnos[ie]s)\b/gi;
    const cuenta = new Map();
    let total = 0;
    for (const f of walk('src', ['.json']).filter((f) => !isTest(f))) {
      for (const m of read(f).matchAll(re)) {
        total++;
        const k = `${m[0].toLowerCase()} | ${f}`;
        cuenta.set(k, (cuenta.get(k) ?? 0) + 1);
      }
    }
    return [`apariciones en JSON: ${total}`, ...[...cuenta].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} ${k}`)];
  },
  // D02: cómo se describe a Marcos.
  d02() {
    const out = [];
    for (const f of [...walk('src', CODE), ...walk('coach-app/src', CODE), ...walk('server/src', CODE), ...walk('web', ['.html', '.ts', '.tsx'])].filter((f) => !isTest(f))) {
      const t = read(f);
      for (const m of t.matchAll(/(Coach|Entrenador)[^'"`\n]{0,60}(transformaci[oó]n|fitness|nutrici[oó]n|personal)[^'"`\n]{0,20}/gi)) out.push(`${f}:${lineOf(t, m.index)} «${m[0].trim()}»`);
    }
    return [`descripciones: ${out.length}`, ...out];
  },
  // F06: setInterval/addListener sin limpieza en el mismo archivo.
  f06() {
    const out = [];
    for (const f of walk('src', CODE).filter((f) => !isTest(f))) {
      const t = read(f);
      const si = (t.match(/setInterval\(/g) || []).length, ci = (t.match(/clearInterval\(/g) || []).length;
      const al = (t.match(/\.addListener\(|addEventListener\(|addNotification\w*Listener\(/g) || []).length;
      const rm = (t.match(/\.remove\(\)|removeEventListener\(|removeListener\(|unsubscribe|\.remove\b/g) || []).length;
      if (si > ci) out.push(`setInterval ${si} > clearInterval ${ci}: ${f}`);
      if (al > rm) out.push(`listeners ${al} > remove ${rm}: ${f}`);
    }
    return [`archivos sospechosos: ${out.length}`, ...out];
  },
  // G07: archivos con animaciones sin ninguna referencia a movimiento reducido.
  g07() {
    const out = [];
    for (const f of walk('src', ['.tsx', '.ts']).filter((f) => !isTest(f))) {
      const t = read(f);
      if (/withTiming|withSpring|withRepeat|Animated\.(timing|spring|loop)|entering=|exiting=/.test(t) && !/reduced?\s*motion/i.test(t)) out.push(f);
    }
    return [`animan sin mirar movimiento reducido (en el mismo archivo): ${out.length}`, ...out];
  },
  // J06: scripts de package.json.
  j06() {
    const s = JSON.parse(read('package.json')).scripts ?? {};
    return [`scripts: ${Object.keys(s).length}`, ...Object.entries(s).map(([k, v]) => `${k} = ${v}`)];
  },
};

const list = which === 'all' ? Object.keys(checks) : [which];
for (const k of list) {
  if (!checks[k]) { console.error(`sin check: ${k}`); process.exit(2); }
  console.log(`## ${k}`);
  for (const l of checks[k]()) console.log(l);
}
