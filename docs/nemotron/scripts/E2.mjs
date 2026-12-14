#!/usr/bin/env node
// E2: docs/INDICE-DOCS.md - una línea real por cada documento de docs/

import fs from 'fs';
import path from 'path';

const DOCS_DIR = 'docs';
const OUTPUT_MD = 'docs/nemotron/INDICE-DOCS.md';
const OUTPUT_CSV = 'docs/nemotron/E2-INDICE-VERIFICACION.csv';

function getAllMdFiles(dir) {
  const files = [];
  function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        if (!entry.name.startsWith('.') && entry.name !== 'nemotron') walk(full);
      } else if (entry.name.endsWith('.md')) {
        files.push(full);
      }
    }
  }
  walk(dir);
  return files;
}

function extractTitleAndFirstSentence(filepath) {
  const content = fs.readFileSync(filepath, 'utf-8');
  const lines = content.split('\n');
  
  let title = '';
  let firstSentence = '';
  
  // Buscar primer heading (# )
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('# ')) {
      title = trimmed.substring(2).trim();
      break;
    }
  }
  
  // Si no hay heading, usar nombre de archivo
  if (!title) {
    title = path.basename(filepath, '.md');
  }
  
  // Buscar primera frase real (no heading, no vacío, no código)
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith('#')) continue;
    if (trimmed.startsWith('```')) continue;
    if (trimmed.startsWith('---')) continue;
    if (trimmed.startsWith('|')) continue; // tabla
    if (trimmed.startsWith('>')) continue; // quote
    if (trimmed.match(/^\[.*\]\(/)) continue; // link
    
    // Tomar primera oración (hasta . o ? o !)
    const sentences = trimmed.match(/^[^.!?]*[.!?]/);
    if (sentences) {
      firstSentence = sentences[0].trim();
      if (firstSentence.length > 120) {
        firstSentence = firstSentence.substring(0, 117) + '...';
      }
      break;
    } else if (trimmed.length > 20) {
      firstSentence = trimmed.substring(0, 120);
      break;
    }
  }
  
  return { title, firstSentence: firstSentence || 'Sin descripción' };
}

function getArea(filepath) {
  const rel = path.relative(DOCS_DIR, filepath).replace(/\\/g, '/');
  const parts = rel.split('/');
  if (parts.length > 1) {
    return parts[0];
  }
  return 'raíz';
}

function main() {
  const files = getAllMdFiles(DOCS_DIR);
  console.log(`Total archivos .md en docs/: ${files.length}`);
  
  // Agrupar por área
  const byArea = {};
  for (const file of files) {
    const area = getArea(file);
    if (!byArea[area]) byArea[area] = [];
    byArea[area].push(file);
  }
  
  // Generar Markdown
  let md = '# Índice de Documentos (docs/)\n\n';
  md += `Generado: ${new Date().toISOString()}\n`;
  md += `Total: ${files.length} documentos\n\n`;
  
  const areas = Object.keys(byArea).sort();
  for (const area of areas) {
    md += `## ${area} (${byArea[area].length})\n\n`;
    for (const file of byArea[area].sort()) {
      const { title, firstSentence } = extractTitleAndFirstSentence(file);
      const rel = path.relative(DOCS_DIR, file).replace(/\\/g, '/');
      md += `- **${title}** (${rel}): ${firstSentence}\n`;
    }
    md += '\n';
  }
  
  fs.writeFileSync(OUTPUT_MD, md);
  console.log(`Markdown escrito en ${OUTPUT_MD}`);
  
  // Generar CSV de verificación
  const csvLines = ['"archivo","titulo","primera_frase","area","existe"'];
  for (const file of files.sort()) {
    const { title, firstSentence } = extractTitleAndFirstSentence(file);
    const rel = path.relative(DOCS_DIR, file).replace(/\\/g, '/');
    const area = getArea(file);
    const existe = fs.existsSync(file) ? 'sí' : 'no';
    csvLines.push(`"${rel}","${title.replace(/"/g, '""')}","${firstSentence.replace(/"/g, '""')}","${area}","${existe}"`);
  }
  
  fs.writeFileSync(OUTPUT_CSV, csvLines.join('\n'));
  console.log(`CSV verificación escrito en ${OUTPUT_CSV}`);
}

main();