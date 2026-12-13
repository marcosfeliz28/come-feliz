#!/usr/bin/env node
// A4: Inventario de TODO|FIXME|HACK|XXX en código

import { execSync } from 'child_process';
import fs from 'fs';

// Obtener todos los archivos .ts/.tsx de src/ (excluyendo __tests__)
const allSrcFiles = execSync('git ls-files "src/**/*.ts" "src/**/*.tsx"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('__tests__') && !f.endsWith('.d.ts'));

const patterns = ['TODO', 'FIXME', 'HACK', 'XXX'];
const results = [];

for (const file of allSrcFiles) {
  try {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      
      for (const pattern of patterns) {
        // Buscar pattern como comentario: // TODO, /* TODO, # TODO, etc.
        const regex = new RegExp(`(//|/\\*|#)\\s*${pattern}\\b`, 'i');
        const match = line.match(regex);
        if (match) {
          // Extraer el texto después del pattern
          const text = line.replace(regex, '').trim();
          results.push({
            archivo: file,
            linea: lineNum,
            tipo: pattern.toUpperCase(),
            texto: text || '(sin texto)',
            area: file.split('/')[1] || 'src'
          });
        }
      }
    }
  } catch {}
}

// Escribir CSV
const csv = ['"archivo","linea","tipo","texto","area"', ...results.map(r => 
  `"${r.archivo}",${r.linea},"${r.tipo}","${r.texto.replace(/"/g, '""')}","${r.area}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/A4-TODOS.csv', csv);
console.log(`A4: ${results.length} items encontrados (TODO/FIXME/HACK/XXX)`);