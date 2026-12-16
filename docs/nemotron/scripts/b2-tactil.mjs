#!/usr/bin/env node
/**
 * B2 - Objetivos táctiles posibles < 44dp en estilos de elementos pulsables
 * Heurística: líneas con width/height/minWidth/minHeight < 44 (numérico) dentro de archivos .tsx de src/,
 * donde el contexto cercano (misma línea o <=3 líneas arriba) contiene un elemento pulsable
 * (Pressable, TouchableOpacity, TouchableHighlight, TouchableWithoutFeedback, TouchableNativeFeedback,
 *  Button, role="button", onPress, onLongPress) O la línea misma está en un JSX tag con style que tiene <44.
 * También reporta minWidth/minHeight/width/height < 44 en cualquier style de componente pulsable.
 *
 * Salida: docs/nemotron/B2-TACTIL.csv
 * Verificación: script + nemotron-verificar + spot-check.
 */
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const REPO_ROOT = process.cwd();
const BRANCH = 'HEAD';

function gitShow(path) {
  try { return execSync(`git show ${BRANCH}:${path}`, { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }); }
  catch { return ''; }
}
function getFiles() {
  const out = execSync(`git ls-tree -r ${BRANCH} --name-only src/`, { cwd: REPO_ROOT, encoding: 'utf8' });
  return out.split('\n').filter(f => f.endsWith('.tsx') && !f.includes('__tests__') && !f.includes('.test.'));
}

const PRESSABLE_RE = /Pressable|TouchableOpacity|TouchableHighlight|TouchableWithoutFeedback|TouchableNativeFeedback|\bButton\b|onPress|onLongPress|accessibilityRole\s*=\s*["']button["']|role\s*=\s*["']button["']/;
const SIZE_RE = /\b(width|minWidth|height|minHeight)\s*:\s*(\d+(?:\.\d+)?)/g;

const results = [];
const files = getFiles();
for (const file of files) {
  const content = gitShow(file);
  if (!content) continue;
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    SIZE_RE.lastIndex = 0;
    let m;
    while ((m = SIZE_RE.exec(line)) !== null) {
      const prop = m[1];
      const val = parseFloat(m[2]);
      if (!(val < 44)) continue;
      // context: same line or up to 5 lines above/below for a pressable marker
      let context = '';
      for (let j = Math.max(0, i - 5); j <= Math.min(lines.length - 1, i + 2); j++) context += lines[j] + '\n';
      const isPressableContext = PRESSABLE_RE.test(context);
      // also include if the element itself is a common small control indicator (icon container) - mark but keep
      // we'll include all <44 in tsx styles but annotate; the task says "posibles ... en estilos de elementos pulsables"
      // so keep only pressable context
      if (!isPressableContext) continue;
      results.push({
        archivo: file,
        linea: i + 1,
        propiedad: prop,
        valor: String(val),
        codigo: line.trim(),
      });
    }
  }
}

// dedupe identical (file,line,prop,val,codigo)
const seen = new Set();
const deduped = [];
for (const r of results) {
  const k = `${r.archivo}|${r.linea}|${r.propiedad}|${r.valor}|${r.codigo}`;
  if (seen.has(k)) continue;
  seen.add(k);
  deduped.push(r);
}

const header = 'archivo,linea,propiedad,valor,codigo\n';
const esc = s => '"' + String(s).replace(/"/g, '""') + '"';
const csv = header + deduped.map(r => [esc(r.archivo), r.linea, esc(r.propiedad), r.valor, esc(r.codigo)].join(',')).join('\n') + (deduped.length?'\n':'');
writeFileSync('docs/nemotron/B2-TACTIL.csv', csv);
console.log(`files scanned: ${files.length}`);
console.log(`rows: ${deduped.length}`);
