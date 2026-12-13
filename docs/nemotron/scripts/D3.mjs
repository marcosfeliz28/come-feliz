#!/usr/bin/env node
// D3: Secretos posibles escritos en el repo

import { execSync } from 'child_process';
import fs from 'fs';

// Obtener todos los archivos versionados (excluyendo binarios, node_modules, etc.)
const allFiles = execSync('git ls-files', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('node_modules') && !f.includes('.git'));

// Extensiones de archivos binarios a saltar
const binaryExts = ['.webp', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.mp4', '.mov', '.mp3', '.wav', '.ttf', '.otf', '.woff', '.woff2', '.ico', '.pdf'];

// Archivos a saltar completamente (lock files, etc.)
const skipFiles = ['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb', 'Cargo.lock', 'composer.lock'];

// Patrones de secretos
const patterns = [
  { name: 'sk-', regex: /sk-[a-zA-Z0-9]{32,}/g }, // OpenAI API keys
  { name: 'AKIA', regex: /AKIA[0-9A-Z]{16}/g }, // AWS Access Key ID
  { name: 'BEGIN PRIVATE KEY', regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/g },
  { name: 'token=', regex: /token\s*=\s*["']?[a-zA-Z0-9_\-]{20,}["']?/gi },
  { name: 'base64 long', regex: /[A-Za-z0-9+/]{100,}={0,2}/g }, // Base64 strings > 100 chars
  { name: 'secret', regex: /secret\s*[:=]\s*["']?[a-zA-Z0-9_\-]{20,}["']?/gi },
  { name: 'api_key', regex: /api[_-]?key\s*[:=]\s*["']?[a-zA-Z0-9_\-]{20,}["']?/gi },
  { name: 'password', regex: /password\s*[:=]\s*["']?[a-zA-Z0-9_\-]{8,}["']?/gi },
];

const allResults = [];

for (const file of allFiles) {
  // Saltar archivos binarios por extensión
  if (binaryExts.some(ext => file.toLowerCase().endsWith(ext))) continue;
  
  // Saltar lock files
  if (skipFiles.some(f => file.endsWith(f))) continue;
  
  // Saltar archivos muy grandes
  try {
    const stats = fs.statSync(file);
    if (stats.size > 1024 * 1024) continue; // > 1MB
  } catch (e) {
    continue;
  }
  
  let content;
  try {
    content = fs.readFileSync(file, 'utf-8');
  } catch (e) {
    continue; // No se puede leer como texto
  }
  
  const lines = content.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    for (const pattern of patterns) {
      let match;
      while ((match = pattern.regex.exec(line)) !== null) {
        // Filtrar falsos positivos comunes
        const matched = match[0];
        
        // Saltar si parece un hash SHA, ID de commit, etc.
        if (/^[a-f0-9]{40}$/i.test(matched)) continue; // SHA1
        if (/^[a-f0-9]{64}$/i.test(matched)) continue; // SHA256
        if (matched.includes('example') || matched.includes('test') || matched.includes('dummy')) continue;
        if (matched.includes('placeholder') || matched.includes('your_') || matched.includes('CHANGE_ME')) continue;
        
        allResults.push({
          archivo: file,
          linea: i + 1,
          tipo: pattern.name,
          problema: 'secreto_posible',
          valor: '[REDACTADO]',
          detalle: `Posible secreto tipo ${pattern.name} detectado (valor ocultado por seguridad)`
        });
      }
    }
  }
}

// Escribir CSV
const csv = ['"archivo","linea","tipo","problema","valor","detalle"', ...allResults.map(r => 
  `"${r.archivo}",${r.linea},"${r.tipo}","${r.problema}","${r.valor}","${r.detalle.replace(/"/g, '""')}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/D3-SECRETOS.csv', csv);
console.log(`D3: ${allResults.length} posibles secretos encontrados`);

// Mostrar resumen por tipo
const byType = {};
for (const r of allResults) {
  byType[r.tipo] = (byType[r.tipo] || 0) + 1;
}
for (const [tipo, count] of Object.entries(byType)) {
  console.log(`  ${tipo}: ${count}`);
}