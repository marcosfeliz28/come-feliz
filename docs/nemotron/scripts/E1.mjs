#!/usr/bin/env node
// E1: Enlaces relativos rotos en docs/**/*.md

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// Obtener archivos markdown en docs/
const mdFiles = execSync('git ls-files "docs/**/*.md"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f);

const allResults = [];

// Regex para encontrar enlaces markdown relativos (excluyendo bloques de código)
const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;

for (const file of mdFiles) {
  const content = fs.readFileSync(file, 'utf-8');
  const lines = content.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let match;
    
    while ((match = linkRegex.exec(line)) !== null) {
      const linkText = match[1];
      const linkUrl = match[2];
      
      // Filtrar casos que no son enlaces reales
      // 1. Code block language annotations: ```lang``` followed by (ctx) or similar
      if (linkText === 'lang' || linkText === 'language') continue;
      
      // Solo verificar enlaces relativos (no http/https/mailto)
      if (linkUrl.startsWith('http://') || linkUrl.startsWith('https://') || linkUrl.startsWith('mailto:') || linkUrl.startsWith('#')) {
        continue;
      }
      
      // Resolver la ruta relativa
      const baseDir = path.dirname(file);
      let targetPath;
      
      if (linkUrl.startsWith('/')) {
        // Ruta absoluta desde root del repo
        targetPath = linkUrl.substring(1);
      } else {
        // Ruta relativa al archivo actual
        targetPath = path.resolve(baseDir, linkUrl);
      }
      
      // Normalizar la ruta
      targetPath = path.normalize(targetPath);
      
      // Verificar si existe
      const exists = fs.existsSync(targetPath);
      
      if (!exists) {
        allResults.push({
          archivo: file,
          linea: i + 1,
          enlace: linkText,
          destino: linkUrl,
          resuelto: targetPath,
          problema: 'enlace_roto',
          valor: '',
          detalle: `Enlace relativo "${linkUrl}" no resuelve a un archivo existente`
        });
      }
    }
  }
}

// Escribir CSV
const csv = ['"archivo","linea","enlace","destino","resuelto","problema","valor","detalle"', ...allResults.map(r => 
  `"${r.archivo}",${r.linea},"${r.enlace}","${r.destino}","${r.resuelto}","${r.problema}","${r.valor}","${r.detalle.replace(/"/g, '""')}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/E1-ENLACES-ROTOS.csv', csv);
console.log(`E1: ${allResults.length} enlaces rotos encontrados`);