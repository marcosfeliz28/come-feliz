#!/usr/bin/env node
// B7: Usos de toLocaleString, toFixed, Intl sin locale explícito

import { execSync } from 'child_process';
import fs from 'fs';

// Obtener todos los archivos .ts/.tsx de src/ (excluyendo __tests__)
const allSrcFiles = execSync('git ls-files "src/**/*.ts" "src/**/*.tsx"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('__tests__') && !f.endsWith('.d.ts'));

const allResults = [];

for (const file of allSrcFiles) {
  try {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      const trimmed = line.trim();
      
      // Ignorar comentarios
      if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
        continue;
      }
      
      // Buscar .toLocaleString() sin argumentos o con locale implícito
      if (/\.toLocaleString\s*\(\s*\)/.test(line)) {
        allResults.push({
          archivo: file,
          linea: lineNum,
          tipo: 'toLocaleString',
          codigo: line.trim().substring(0, 200),
          detalle: 'toLocaleString() sin locale explícito'
        });
      }
      
      // Buscar .toLocaleString('es-ES') o similar - OK si tiene locale
      // Pero reportar si usa variables que podrían ser undefined
      
      // Buscar .toFixed() - siempre usa locale del sistema
      if (/\.toFixed\s*\(/.test(line)) {
        allResults.push({
          archivo: file,
          linea: lineNum,
          tipo: 'toFixed',
          codigo: line.trim().substring(0, 200),
          detalle: 'toFixed() usa locale del sistema'
        });
      }
      
      // Buscar Intl.NumberFormat, Intl.DateTimeFormat sin locale explícito
      if (/new Intl\.(NumberFormat|DateTimeFormat)\s*\(\s*\)/.test(line)) {
        allResults.push({
          archivo: file,
          linea: lineNum,
          tipo: 'Intl',
          codigo: line.trim().substring(0, 200),
          detalle: 'Intl sin locale explícito'
        });
      }
      
      // Intl con locale variable que podría ser undefined
      if (/new Intl\.(NumberFormat|DateTimeFormat)\s*\(\s*[a-zA-Z_$]/.test(line)) {
        allResults.push({
          archivo: file,
          linea: lineNum,
          tipo: 'Intl-variable',
          codigo: line.trim().substring(0, 200),
          detalle: 'Intl con variable locale (puede ser undefined)'
        });
      }
    }
  } catch {}
}

// Deduplicar
const unique = [];
const seen = new Set();
for (const r of allResults) {
  const key = `${r.archivo}:${r.linea}:${r.tipo}`;
  if (!seen.has(key)) {
    seen.add(key);
    unique.push(r);
  }
}

// Escribir CSV con escape correcto
const csvRows = ['"archivo","linea","tipo","codigo","detalle"'];
for (const r of unique) {
  const escapedCode = r.codigo.replace(/"/g, '""');
  const escapedDetalle = r.detalle.replace(/"/g, '""');
  csvRows.push(`"${r.archivo}",${r.linea},"${r.tipo}","${escapedCode}","${escapedDetalle}"`);
}
const csv = csvRows.join('\n');
fs.writeFileSync('docs/nemotron/B7-FORMATOS.csv', csv);
console.log(`B7: ${unique.length} usos de formateo sin locale explícito`);