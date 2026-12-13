#!/usr/bin/env node
// E2: docs/INDICE-DOCS.md - índice de documentos

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// Obtener archivos markdown en docs/
const mdFiles = execSync('git ls-files "docs/**/*.md"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('INDICE-DOCS.md') && !f.includes('nemotron/'));

const allResults = [];

for (const file of mdFiles) {
  const content = fs.readFileSync(file, 'utf-8');
  const lines = content.split('\n');
  
  // Obtener título (primer heading #)
  let title = '';
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('# ')) {
      title = trimmed.substring(2).trim();
      break;
    } else if (trimmed.startsWith('## ') && !title) {
      title = trimmed.substring(3).trim();
    }
  }
  
  // Obtener primera frase significativa (después del título)
  let firstSentence = '';
  let foundTitle = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('#')) {
      foundTitle = true;
      continue;
    }
    if (foundTitle && trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('[') && !trimmed.startsWith('![')) {
      // Tomar la primera frase
      const sentences = trimmed.split('. ');
      firstSentence = sentences[0] + (sentences.length > 1 ? '.' : '');
      if (firstSentence.length > 120) {
        firstSentence = firstSentence.substring(0, 117) + '...';
      }
      break;
    }
  }
  
  // Determinar área/categoría basada en la ruta
  const relPath = path.relative('docs', file).replace(/\\/g, '/');
  const parts = relPath.split('/');
  const area = parts[0] || 'general';
  
  allResults.push({
    archivo: relPath,
    titulo: title || 'Sin título',
    primera_frase: firstSentence || 'Sin descripción',
    area: area
  });
}

// Agrupar por área
const byArea = {};
for (const r of allResults) {
  if (!byArea[r.area]) byArea[r.area] = [];
  byArea[r.area].push(r);
}

// Generar INDICE-DOCS.md
let md = '# Índice de Documentos\n\n';
md += `Generado automáticamente: ${new Date().toISOString().split('T')[0]}\n`;
md += `Total documentos: ${allResults.length}\n\n`;

for (const [area, docs] of Object.entries(byArea).sort()) {
  md += `## ${area.toUpperCase()}\n\n`;
  for (const doc of docs.sort((a, b) => a.archivo.localeCompare(b.archivo))) {
    md += `- **${doc.titulo}** (${doc.archivo}): ${doc.primera_frase}\n`;
  }
  md += '\n';
}

// Verificar que todos los archivos listados existen
const missing = [];
for (const r of allResults) {
  if (!fs.existsSync(path.join('docs', r.archivo.replace(/\//g, path.sep)))) {
    missing.push(r.archivo);
  }
}

if (missing.length > 0) {
  console.log('ADVERTENCIA: Archivos listados que no existen:', missing);
}

// Escribir INDICE-DOCS.md
fs.writeFileSync('docs/INDICE-DOCS.md', md);

// Escribir CSV de verificación
const csv = ['"archivo","titulo","primera_frase","area","existe"', ...allResults.map(r => 
  `"${r.archivo}","${r.titulo}","${r.primera_frase}","${r.area}","sí"`
)].join('\n');
fs.writeFileSync('docs/nemotron/E2-INDICE-VERIFICACION.csv', csv);

console.log(`E2: ${allResults.length} documentos indexados en ${Object.keys(byArea).length} áreas`);
console.log(`Archivos faltantes: ${missing.length}`);