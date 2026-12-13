#!/usr/bin/env node
// A5: console.log/warn/error fuera de pruebas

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
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      
      // Buscar console.log, console.warn, console.error (no en comentarios)
      // Excluir líneas que son solo comentarios
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
        continue;
      }
      
      // Buscar console.log, console.warn, console.error
      if (/\bconsole\.(log|warn|error)\s*\(/.test(line)) {
        // Determinar si podría imprimir datos personales
        const personalKeywords = ['food', 'comida', 'meal', 'peso', 'weight', 'photo', 'foto', 'message', 'mensaje', 'chat', 'user', 'usuario', 'email', 'password', 'token', 'auth', 'credential', 'personal', 'private', 'sensitive'];
        const lineLower = line.toLowerCase();
        const riesgo = personalKeywords.some(kw => lineLower.includes(kw)) ? 'alto' : 'bajo';
        
        results.push({
          archivo: file,
          linea: lineNum,
          tipo: line.includes('console.log') ? 'log' : line.includes('console.warn') ? 'warn' : 'error',
          codigo: line.trim().substring(0, 200),
          riesgo: riesgo
        });
      }
    }
  } catch {}
}

// Escribir CSV
const csv = ['"archivo","linea","tipo","codigo","riesgo"', ...results.map(r => 
  `"${r.archivo}",${r.linea},"${r.tipo}","${r.codigo.replace(/"/g, '""')}","${r.riesgo}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/A5-CONSOLE.csv', csv);
console.log(`A5: ${results.length} console.log/warn/error encontrados`);