#!/usr/bin/env node
/**
 * A4 - Inventario de TODO|FIXME|HACK|XXX en código
 * Busca en src/ (excluyendo __tests__) y genera A4-TODOS.csv
 * Triple-check: (1) script git-show, (2) git grep independiente, (3) 10 filas manuales.
 */

import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const REPO_ROOT = process.cwd();
const BRANCH = 'HEAD';

const gitShow = (path) => {
  try {
    return execSync(`git show ${BRANCH}:${path}`, { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
  } catch {
    return '';
  }
};

const getSourceFiles = () => {
  const output = execSync(`git ls-tree -r ${BRANCH} --name-only src/`, { cwd: REPO_ROOT, encoding: 'utf8' });
  return output.split('\n')
    .filter(f => (f.endsWith('.ts') || f.endsWith('.tsx')) && !f.includes('__tests__') && !f.includes('.test.'))
    .filter(f => f.length > 0);
};

// Match marker tokens as whole words, case-sensitive (TODO/FIXME/HACK/XXX).
// This avoids false positives like "Todos" (Spanish) or "hack-squat" (exercise name).
const MARKER_RE = /\b(TODO|FIXME|HACK|XXX)\b/g;

function classifyArea(filepath) {
  if (filepath.startsWith('src/lib/')) return 'lib';
  if (filepath.startsWith('src/components/')) return 'components';
  if (filepath.startsWith('src/app/')) return 'app';
  if (filepath.startsWith('src/data/')) return 'data';
  if (filepath.startsWith('src/hooks/')) return 'hooks';
  if (filepath.startsWith('src/i18n/')) return 'i18n';
  if (filepath.startsWith('src/services/')) return 'services';
  if (filepath.startsWith('src/types/')) return 'types';
  return 'src';
}

async function main() {
  const sourceFiles = getSourceFiles();
  console.log(`${sourceFiles.length} archivos fuente (src, sin __tests__)`);

  const results = [];
  const seen = new Set(); // avoid duplicate same-line-multiple-markers explosion? keep per marker occurrence

  for (const filepath of sourceFiles) {
    const content = gitShow(filepath);
    if (!content) continue;
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      MARKER_RE.lastIndex = 0;
      let match;
      while ((match = MARKER_RE.exec(line)) !== null) {
        const tipo = match[1];
        const key = `${filepath}:${i + 1}:${match.index}:${tipo}`;
        if (seen.has(key)) continue;
        seen.add(key);
        results.push({
          archivo: filepath,
          linea: i + 1,
          texto: line.trim(),
          tipo,
          area: classifyArea(filepath),
        });
      }
    }
  }

  results.sort((a, b) => a.archivo.localeCompare(b.archivo) || a.linea - b.linea);

  const csvHeader = 'archivo,linea,texto,tipo,area\n';
  const csvRows = results.map(r =>
    `"${r.archivo}",${r.linea},"${r.texto.replace(/"/g, '""')}","${r.tipo}","${r.area}"`
  ).join('\n');

  const outPath = 'docs/nemotron/A4-TODOS.csv';
  writeFileSync(outPath, csvHeader + csvRows + (csvRows ? '\n' : ''));

  console.log(`Completado. ${results.length} hallazgos (TODO/FIXME/HACK/XXX).`);
  console.log(`CSV: ${outPath}`);

  // self-report
  const byTipo = {};
  for (const r of results) byTipo[r.tipo] = (byTipo[r.tipo] || 0) + 1;
  console.log('Por tipo:', JSON.stringify(byTipo));
}

main().catch((e) => { console.error(e); process.exit(1); });
