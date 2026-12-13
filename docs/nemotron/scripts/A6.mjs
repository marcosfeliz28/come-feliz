#!/usr/bin/env node
// A6: Archivos de src/ con más de 400 líneas

import { execSync } from 'child_process';
import fs from 'fs';

// Obtener todos los archivos .ts/.tsx de src/ (excluyendo __tests__)
const allSrcFiles = execSync('git ls-files "src/**/*.ts" "src/**/*.tsx"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('__tests__') && !f.endsWith('.d.ts'));

const results = [];

for (const file of allSrcFiles) {
  try {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    const lineCount = lines.length;
    
    if (lineCount > 400) {
      // Contar funciones exportadas
      let exportCount = 0;
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('export ') && (trimmed.includes('function ') || trimmed.includes('const ') || trimmed.includes('class ') || trimmed.includes('interface ') || trimmed.includes('type '))) {
          exportCount++;
        }
      }
      
      results.push({
        archivo: file,
        lineas: lineCount,
        funciones_exportadas: exportCount
      });
    }
  } catch {}
}

// Ordenar por líneas descendente
results.sort((a, b) => b.lineas - a.lineas);

// Escribir CSV
const csv = ['"archivo","lineas","funciones_exportadas"', ...results.map(r => 
  `"${r.archivo}",${r.lineas},${r.funciones_exportadas}`
)].join('\n');
fs.writeFileSync('docs/nemotron/A6-ARCHIVOS-GRANDES.csv', csv);
console.log(`A6: ${results.length} archivos con más de 400 líneas`);