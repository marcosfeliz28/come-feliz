#!/usr/bin/env node
/**
 * E2 - Genera docs/INDICE-DOCS.md: una linea por documento de docs/, agrupada por area.
 * Cada linea: titulo + primera frase, <=120 chars. Valida que cada archivo listado exista
 * en HEAD y que no falte ninguno. Usa git show HEAD (no working tree).
 */
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const REPO = process.cwd();
function git(cmd) { return execSync(cmd, { cwd: REPO, encoding: 'utf8', maxBuffer: 30 * 1024 * 1024 }); }

const files = git('git ls-tree -r HEAD --name-only docs').split('\n').map(s=>s.trim()).filter(Boolean).sort();
function area(file) {
  const parts = file.split('/');
  if (parts.length <= 2) return 'Raíz docs/';
  if (parts[1] === 'nemotron') return 'Nemotron';
  if (parts[1] === 'paquete-codigo') return 'Paquete de código';
  if (parts[1] === 'entregas-dot') return 'Entregas Dot';
  if (parts[1] === 'qa' || parts[1] === 'auditorias') return 'QA y auditorías';
  if (parts[1] === 'ui' || parts[1].startsWith('ui-')) return 'UI';
  if (parts.length >= 4 && parts[1] === 'ui') return 'UI';
  return 'Otros: ' + parts[1];
}
function parse(file) {
  const content = git(`git show HEAD:${JSON.stringify(file).slice(1,-1)}`);
  const lines = content.split(/\r?\n/);
  let title = '';
  for (const line of lines) {
    const m = line.match(/^#{1,6}\s+(.+?)\s*$/);
    if (m) { title = m[1].replace(/\*/g,'').trim(); break; }
  }
  if (!title) title = file.split('/').pop().replace(/\.[^.]+$/,'');
  const body = lines.find(l => l.trim() && !/^#{1,6}\s|^[-*>|=]{3,}|^```/.test(l.trim()) && !/^\|/.test(l.trim())) || '';
  let first = body.replace(/^[\s>*#`_-]+/, '').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\s+/g,' ').trim();
  if (first.length > 90) first = first.slice(0, 87).trimEnd() + '…';
  let text = `- \`${file}\` — **${title}**: ${first || 'sin primera frase'}`.replace(/\s+/g,' ').trim();
  if (text.length > 120) text = text.slice(0,117).trimEnd() + '…';
  return text;
}

function build(areaName) {
  const fs = files.filter(f => area(f) === areaName);
  if (!fs.length) return '';
  return `## ${areaName}\n\n` + fs.map(parse).join('\n') + '\n';
}

const areas = [...new Set(files.map(area))];
const out = `# Índice de documentos (docs/)\n\nGenerado automáticamente sobre HEAD. ${files.length} documentos, ${areas.length} áreas. Una línea real por archivo.\n\n` + areas.map(build).join('\n');
writeFileSync('docs/INDICE-DOCS.md', out);

// validación: cada archivo listado existe en HEAD y no falta ninguno
const listed = [...out.matchAll(/^- `([^`]+)` —/gm)].map(m=>m[1]);
const setFiles = new Set(files);
const setListed = new Set(listed);
const missing = files.filter(f=>!setListed.has(f));
const extra = listed.filter(f=>!setFiles.has(f));
console.log('docs files:', files.length);
console.log('listed:', listed.length);
console.log('areas:', areas.length);
console.log('missing:', missing.length, missing.slice(0,5));
console.log('extra:', extra.length, extra.slice(0,5));
console.log('max line len:', Math.max(...out.split('\n').map(l=>l.length)));
