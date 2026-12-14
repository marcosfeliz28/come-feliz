#!/usr/bin/env node
// A4: Inventario de TODO|FIXME|HACK|XXX en código (src/ fuera de pruebas)

import fs from 'fs';
import path from 'path';

const SRC_DIR = 'src';
const OUTPUT_CSV = 'docs/nemotron/A4-TODOS.csv';

function getAllFiles(dir, exts = ['.ts', '.tsx']) {
  const files = [];
  function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        if (!entry.name.startsWith('.') && entry.name !== 'node_modules' && entry.name !== '__tests__') {
          walk(full);
        }
      } else if (exts.some(e => entry.name.endsWith(e))) {
        files.push(full);
      }
    }
  }
  walk(dir);
  return files;
}

function main() {
  const files = getAllFiles(SRC_DIR);
  console.log(`Analizando ${files.length} archivos en ${SRC_DIR}/ (excluyendo __tests__/)`);
  
  const patterns = [
    { name: 'TODO', regex: /\bTODO\b/gi },
    { name: 'FIXME', regex: /\bFIXME\b/gi },
    { name: 'HACK', regex: /\bHACK\b/gi },
    { name: 'XXX', regex: /\bXXX\b/gi },
  ];
  
  const results = [];
  
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const p of patterns) {
        if (p.regex.test(line)) {
          const relFile = path.relative(process.cwd(), file).replace(/\\/g, '/');
          // Limpiar la línea para CSV
          const cleanLine = line.trim().replace(/"/g, '""');
          results.push({
            archivo: relFile,
            linea: i + 1,
            tipo: p.name,
            texto: cleanLine
          });
        }
      }
    }
  }
  
  console.log(`Total hallazgos: ${results.length}`);
  
  // Agrupar por área (primer directorio bajo src/)
  for (const r of results) {
    const parts = r.archivo.split('/');
    r.area = parts.length > 1 ? parts[1] : 'root';
  }
  
  // Escribir CSV
  const csvLines = ['"archivo","linea","tipo","texto","area"'];
  for (const r of results) {
    csvLines.push(`"${r.archivo}",${r.linea},"${r.tipo}","${r.texto}","${r.area}"`);
  }
  fs.writeFileSync(OUTPUT_CSV, csvLines.join('\n'));
  console.log(`CSV escrito en ${OUTPUT_CSV}`);
  
  // Resumen por tipo
  const byType = {};
  for (const r of results) {
    byType[r.tipo] = (byType[r.tipo] || 0) + 1;
  }
  console.log('Resumen:', byType);
  
  // Resumen por área
  const byArea = {};
  for (const r of results) {
    byArea[r.area] = (byArea[r.area] || 0) + 1;
  }
  console.log('Por área:', byArea);
}

main();