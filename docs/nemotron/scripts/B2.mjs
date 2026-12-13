#!/usr/bin/env node
// B2: Objetivos táctiles < 44 dp (width|height|minHeight < 44 en estilos de elementos pulsables)

import { execSync } from 'child_process';
import fs from 'fs';

// Obtener todos los archivos .tsx de src/ (excluyendo __tests__)
const allSrcFiles = execSync('git ls-files "src/**/*.tsx"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('__tests__') && !f.endsWith('.d.ts'));

const results = [];

for (const file of allSrcFiles) {
  try {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      
      // Buscar style={{ width: XX, height: XX, minHeight: XX }} con valores < 44
      const stylePropMatch = line.match(/style\s*=\s*\{([^}]+)\}/);
      if (stylePropMatch) {
        const styleContent = stylePropMatch[1];
        const dimMatches = styleContent.match(/(width|height|minHeight)\s*:\s*(\d+)/g);
        if (dimMatches) {
          for (const dim of dimMatches) {
            const parts = dim.match(/(width|height|minHeight)\s*:\s*(\d+)/);
            if (parts) {
              const value = parseInt(parts[2]);
              if (value > 0 && value < 44) {
                results.push({
                  archivo: file,
                  linea: lineNum,
                  propiedad: parts[1],
                  valor: value,
                  codigo: line.trim().substring(0, 200)
                });
              }
            }
          }
        }
      }
      
      // StyleSheet.create - buscar en bloque
      if (line.includes('StyleSheet.create')) {
        const blockLines = lines.slice(i, Math.min(i + 50, lines.length)).join('\n');
        const dimMatches = blockLines.match(/(width|height|minHeight)\s*:\s*(\d+)/g);
        if (dimMatches) {
          for (const dim of dimMatches) {
            const parts = dim.match(/(width|height|minHeight)\s*:\s*(\d+)/);
            if (parts) {
              const value = parseInt(parts[2]);
              if (value > 0 && value < 44) {
                const subLines = blockLines.split('\n');
                for (let j = 0; j < subLines.length; j++) {
                  if (subLines[j].includes(dim)) {
                    results.push({
                      archivo: file,
                      linea: lineNum + j,
                      propiedad: parts[1],
                      valor: value,
                      codigo: subLines[j].trim().substring(0, 200)
                    });
                    break;
                  }
                }
              }
            }
          }
        }
      }
      
      // Estilos inline con style prop
      const inlineDimMatch = line.match(/(width|height|minHeight)\s*:\s*(\d+)/);
      if (inlineDimMatch && (line.includes('style') || line.includes('StyleSheet') || line.includes('styles.'))) {
        const value = parseInt(inlineDimMatch[2]);
        if (value > 0 && value < 44) {
          results.push({
            archivo: file,
            linea: lineNum,
            propiedad: inlineDimMatch[1],
            valor: value,
            codigo: line.trim().substring(0, 200)
          });
        }
      }
    }
  } catch {}
}

// Deduplicar
const unique = [];
const seen = new Set();
for (const r of results) {
  const key = `${r.archivo}:${r.linea}:${r.propiedad}:${r.valor}`;
  if (!seen.has(key)) {
    seen.add(key);
    unique.push(r);
  }
}

// Escribir CSV con escape correcto
const csvRows = ['"archivo","linea","propiedad","valor","codigo"'];
for (const r of unique) {
  const escapedCode = r.codigo.replace(/"/g, '""');
  csvRows.push(`"${r.archivo}",${r.linea},"${r.propiedad}",${r.valor},"${escapedCode}"`);
}
const csv = csvRows.join('\n');
fs.writeFileSync('docs/nemotron/B2-TACTIL.csv', csv);
console.log(`B2: ${unique.length} objetivos táctiles < 44dp`);