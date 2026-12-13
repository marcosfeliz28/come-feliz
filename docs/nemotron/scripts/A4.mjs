#!/usr/bin/env node
// A4: Inventario de TODO/FIXME/HACK/XXX en código

import { execSync } from 'child_process';
import fs from 'fs';

// Obtener archivos .ts/.tsx de src/ (excluyendo __tests__)
const allSrcFiles = execSync('git ls-files "src/**/*.ts" "src/**/*.tsx"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('__tests__') && !f.endsWith('.d.ts'));

const allResults = [];

for (const file of allSrcFiles) {
  const content = fs.readFileSync(file, 'utf-8');
  const lines = content.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 1;
    
    // Buscar TODO, FIXME, HACK, XXX como marcadores al inicio de línea (después de whitespace/comentario)
    // Formato esperado: // TODO:, // FIXME:, /* TODO, * TODO, // HACK, etc.
    const markerRegex = /^\s*(?:\/\/\s*|\/\*\s*|\*\s*)(TODO|FIXME|HACK|XXX)\b/i;
    const match = line.match(markerRegex);
    
    if (match) {
      const tipo = match[1].toUpperCase();
      const trimmed = line.trim();
      
      // Determinar área
      let area = 'src';
      if (file.includes('app/')) area = 'app';
      else if (file.includes('components/')) area = 'components';
      else if (file.includes('lib/')) area = 'lib';
      else if (file.includes('data/')) area = 'data';
      else if (file.includes('i18n/')) area = 'i18n';
      
      allResults.push({
        archivo: file,
        linea: lineNum,
        texto: trimmed.substring(0, 200),
        area: area,
        tipo: tipo
      });
    }
  }
}

// Escribir CSV
const csv = ['"archivo","linea","texto","area","tipo"', ...allResults.map(r => 
  `"${r.archivo}",${r.linea},"${r.texto.replace(/"/g, '""')}","${r.area}","${r.tipo}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/A4-TODOS.csv', csv);
console.log(`A4: ${allResults.length} items TODO/FIXME/HACK/XXX encontrados`);

// Contar por tipo
const byType = {};
for (const r of allResults) {
  byType[r.tipo] = (byType[r.tipo] || 0) + 1;
}
for (const [tipo, count] of Object.entries(byType)) {
  console.log(`  ${tipo}: ${count}`);
}