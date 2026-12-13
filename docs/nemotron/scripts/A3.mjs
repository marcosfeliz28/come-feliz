#!/usr/bin/env node
// A3: Exports sin uso en src/ (versión mejorada)

import { execSync } from 'child_process';
import fs from 'fs';

// Obtener todos los archivos .ts/.tsx de src/ (excluyendo __tests__)
const allSrcFiles = execSync('git ls-files "src/**/*.ts" "src/**/*.tsx"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('__tests__') && !f.endsWith('.d.ts'));

// Función para extraer exports de un archivo con número de línea
function getExportsWithLine(file) {
  try {
    const content = fs.readFileSync(file, 'utf-8');
    const exports = [];
    const lines = content.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      const lineNum = i + 1;
      
      // export const X = ...
      let match = trimmed.match(/^export\s+const\s+(\w+)/);
      if (match) exports.push({ name: match[1], type: 'const', line: lineNum });
      
      // export function X(...)
      match = trimmed.match(/^export\s+function\s+(\w+)/);
      if (match) exports.push({ name: match[1], type: 'function', line: lineNum });
      
      // export class X
      match = trimmed.match(/^export\s+class\s+(\w+)/);
      if (match) exports.push({ name: match[1], type: 'class', line: lineNum });
      
      // export interface X
      match = trimmed.match(/^export\s+interface\s+(\w+)/);
      if (match) exports.push({ name: match[1], type: 'interface', line: lineNum });
      
      // export type X
      match = trimmed.match(/^export\s+type\s+(\w+)/);
      if (match) exports.push({ name: match[1], type: 'type', line: lineNum });
      
      // export { X, Y as Z } from ...
      match = trimmed.match(/^export\s+\{([^}]+)\}/);
      if (match) {
        const items = match[1].split(',');
        for (const item of items) {
          const clean = item.trim().replace(/\s+as\s+\w+/, '');
          if (clean) exports.push({ name: clean, type: 'named', line: lineNum });
        }
      }
      
      // export default
      match = trimmed.match(/^export\s+default\s+/);
      if (match) exports.push({ name: 'default', type: 'default', line: lineNum });
    }
    
    return exports;
  } catch {
    return [];
  }
}

// Función para comprobar si un export se usa en otro lugar
function isUsed(exportName, currentFile) {
  const searchFiles = allSrcFiles.filter(f => f !== currentFile);
  if (searchFiles.length === 0) return false;
  
  try {
    // Buscar como import, o en JSX, o como referencia
    const patterns = [
      `import.*\\b${exportName}\\b`,
      `from.*\\b${exportName}\\b`,
      `<${exportName}\\s`,  // JSX opening tag
      `<${exportName}\\s*\\/>`, // JSX self-closing
      `<${exportName}\\s*>`, // JSX with children
      `\\b${exportName}\\.`, // property access
      `${exportName}\\(`, // function call
    ];
    
    for (const pattern of patterns) {
      try {
        const result = execSync(`grep -r "${pattern}" ${searchFiles.join(' ')} --include="*.ts" --include="*.tsx" 2>/dev/null | head -1`, { 
          encoding: 'utf-8', 
          timeout: 5000,
          maxBuffer: 1024 * 1024 
        });
        if (result.trim().length > 0) return true;
      } catch {}
    }
    return false;
  } catch {
    return false;
  }
}

const results = [];

for (const file of allSrcFiles) {
  const exports = getExportsWithLine(file);
  for (const exp of exports) {
    if (exp.name === '*') continue;
    if (exp.name === 'default') continue;
    
    const used = isUsed(exp.name, file);
    if (!used) {
      results.push({
        archivo: file,
        linea: exp.line,
        nombre: exp.name,
        tipo: exp.type,
        nota: ''
      });
    }
  }
}

// Clasificar: probablemente falso positivo (React components, screens)
const reactComponentTypes = ['function', 'class'];
const screenPaths = ['src/app/', 'src/components/'];

for (const r of results) {
  const isComponent = reactComponentTypes.includes(r.tipo);
  const isScreen = screenPaths.some(p => r.archivo.startsWith(p));
  
  if (isComponent && isScreen) {
    r.nota = 'probable falso positivo: componente React/JSX o pantalla expo-router';
  } else if (isComponent) {
    r.nota = 'probable falso positivo: componente React usado via JSX';
  } else if (r.tipo === 'interface' || r.tipo === 'type') {
    r.nota = 'tipo: verificar uso en tiempo de compilación (tsc)';
  }
}

// Escribir CSV
const csv = ['"archivo","linea","nombre","tipo","nota"', ...results.map(r => 
  `"${r.archivo}",${r.linea},"${r.nombre}","${r.tipo}","${r.nota}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/A3-EXPORTS-SIN-USO.csv', csv);
console.log(`A3: ${results.length} exports sin uso detectados`);