#!/usr/bin/env node
// H7: Ciclos de importación y acoplamiento (INFORME + script)

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// Obtener todos los archivos .ts/.tsx de src/
const allSrcFiles = execSync('git ls-files "src/**/*.ts" "src/**/*.tsx"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('__tests__') && !f.endsWith('.d.ts'));

const fileToId = new Map();
const idToFile = new Map();
let idCounter = 0;

function getFileId(file) {
  if (!fileToId.has(file)) {
    fileToId.set(file, idCounter);
    idToFile.set(idCounter, file);
    idCounter++;
  }
  return fileToId.get(file);
}

// Resolver imports
function resolveImport(importPath, fromFile) {
  const fromDir = path.dirname(fromFile);
  
  // Alias @/
  if (importPath.startsWith('@/')) {
    const resolved = path.resolve('src', importPath.slice(2));
    return tryResolve(resolved);
  }
  
  // Relative imports
  if (importPath.startsWith('.')) {
    const resolved = path.resolve(fromDir, importPath);
    return tryResolve(resolved);
  }
  
  // External packages - ignore
  return null;
}

function tryResolve(resolved) {
  // Try with extensions
  const extensions = ['.ts', '.tsx', '/index.ts', '/index.tsx'];
  for (const ext of extensions) {
    const fullPath = resolved + ext;
    if (fs.existsSync(fullPath)) {
      return path.relative(process.cwd(), fullPath);
    }
  }
  // Check if it's a directory with index
  if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
    for (const ext of ['/index.ts', '/index.tsx']) {
      const fullPath = resolved + ext;
      if (fs.existsSync(fullPath)) {
        return path.relative(process.cwd(), fullPath);
      }
    }
  }
  return null;
}

// Extraer imports de un archivo
function extractImports(content, fromFile) {
  const imports = [];
  
  // import ... from '...'
  const importRegex = /import\s+(?:(?:\w+|\{[^}]*\}|\*\s+as\s+\w+)\s+from\s+)?['"]([^'"]+)['"]/g;
  let match;
  while ((match = importRegex.exec(content)) !== null) {
    const importPath = match[1];
    const resolved = resolveImport(importPath, fromFile);
    if (resolved) {
      imports.push(resolved);
    }
  }
  
  // require('...')
  const requireRegex = /require\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  while ((match = requireRegex.exec(content)) !== null) {
    const importPath = match[1];
    const resolved = resolveImport(importPath, fromFile);
    if (resolved) {
      imports.push(resolved);
    }
  }
  
  return imports;
}

// Construir grafo
const adjacency = new Map(); // fromId -> Set of toId
const reverseAdjacency = new Map(); // toId -> Set of fromId

console.log(`Analizando ${allSrcFiles.length} archivos...`);

for (const file of allSrcFiles) {
  const fromId = getFileId(file);
  if (!adjacency.has(fromId)) adjacency.set(fromId, new Set());
  
  let content;
  try {
    content = fs.readFileSync(file, 'utf-8');
  } catch {
    continue;
  }
  
  const imports = extractImports(content, file);
  for (const imp of imports) {
    const toId = getFileId(imp);
    if (fromId !== toId) {
      adjacency.get(fromId).add(toId);
      if (!reverseAdjacency.has(toId)) reverseAdjacency.set(toId, new Set());
      reverseAdjacency.get(toId).add(fromId);
    }
  }
}

// Detectar ciclos con DFS (algoritmo de Tarjan simplificado)
function findCycles() {
  const visited = new Set();
  const recStack = new Set();
  const parent = new Map();
  const cycles = [];
  
  function dfs(node) {
    visited.add(node);
    recStack.add(node);
    
    const neighbors = adjacency.get(node) || new Set();
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        parent.set(neighbor, node);
        dfs(neighbor);
      } else if (recStack.has(neighbor)) {
        // Encontrado ciclo
        const cycle = [];
        let curr = node;
        cycle.push(curr);
        while (curr !== neighbor) {
          curr = parent.get(curr);
          if (curr === undefined) break;
          cycle.push(curr);
        }
        cycle.reverse();
        cycles.push([...cycle]);
      }
    }
    
    recStack.delete(node);
  }
  
  for (const node of fileToId.values()) {
    if (!visited.has(node)) {
      dfs(node);
    }
  }
  
  // Deduplicar ciclos (mismo conjunto de nodos)
  const uniqueCycles = [];
  const seenCycles = new Set();
  for (const cycle of cycles) {
    const key = cycle.sort().join(',');
    if (!seenCycles.has(key)) {
      seenCycles.add(key);
      uniqueCycles.push(cycle);
    }
  }
  
  return uniqueCycles;
}

const cycles = findCycles();
console.log(`Ciclos encontrados: ${cycles.length}`);

// Calcular métricas
const importCounts = new Map();
const dependentCounts = new Map();

for (const [fromId, toIds] of adjacency) {
  importCounts.set(fromId, toIds.size);
}
for (const [toId, fromIds] of reverseAdjacency) {
  dependentCounts.set(toId, fromIds.size);
}

// Top 20 más importados
const topImported = Array.from(dependentCounts.entries())
  .sort((a, b) => b[1] - a[1])
  .slice(0, 20)
  .map(([id, count]) => ({ archivo: idToFile.get(id), importado_por: count }));

// Top 20 con más dependencias
const topDependents = Array.from(importCounts.entries())
  .sort((a, b) => b[1] - a[1])
  .slice(0, 20)
  .map(([id, count]) => ({ archivo: idToFile.get(id), importa_a: count }));

// Módulos de src/lib que importan de src/components (dirección prohibida)
const forbidden = [];
for (const [fromId, toIds] of adjacency) {
  const fromFile = idToFile.get(fromId);
  if (fromFile.startsWith('src/lib/')) {
    for (const toId of toIds) {
      const toFile = idToFile.get(toId);
      if (toFile.startsWith('src/components/')) {
        forbidden.push({ desde: fromFile, hacia: toFile });
      }
    }
  }
}

// Generar reporte MD
let md = '# H7: Ciclos de importación y acoplamiento\n\n';
md += `Fecha: ${new Date().toISOString().split('T')[0]}\n`;
md += `Archivos analizados: ${allSrcFiles.length}\n`;
md += `Ciclos detectados: ${cycles.length}\n\n`;

md += '## Ciclos detectados\n\n';
if (cycles.length === 0) {
  md += 'No se detectaron ciclos de importación.\n\n';
} else {
  for (let i = 0; i < cycles.length; i++) {
    md += `### Ciclo ${i + 1}\n`;
    for (const nodeId of cycles[i]) {
      md += `- ${idToFile.get(nodeId)}\n`;
    }
    md += '\n';
  }
}

md += '## Top 20 archivos más importados\n\n';
md += '| Archivo | Importado por |\n|---|---|\n';
for (const item of topImported) {
  md += `| ${item.archivo} | ${item.importado_por} |\n`;
}
md += '\n';

md += '## Top 20 archivos con más dependencias\n\n';
md += '| Archivo | Importa a |\n|---|---|\n';
for (const item of topDependents) {
  md += `| ${item.archivo} | ${item.importa_a} |\n`;
}
md += '\n';

md += '## Imports prohibidos (src/lib → src/components)\n\n';
if (forbidden.length === 0) {
  md += 'No se detectaron imports prohibidos.\n\n';
} else {
  md += '| Desde (src/lib) | Hacia (src/components) |\n|---|---|\n';
  for (const item of forbidden) {
    md += `| ${item.desde} | ${item.hacia} |\n`;
  }
  md += '\n';
}

// Escribir archivos
fs.writeFileSync('docs/nemotron/H7-GRAFO.md', md);

// CSV de ciclos
const cyclesCsv = ['"ciclo_id","archivo"', ...cycles.flatMap((cycle, i) => 
  cycle.map(nodeId => `"${i+1}","${idToFile.get(nodeId)}"`)
)].join('\n');
fs.writeFileSync('docs/nemotron/H7-CICLOS.csv', cyclesCsv);

// CSV de métricas
const metricsCsv = ['"archivo","importado_por","importa_a"', ...allSrcFiles.map(f => {
  const id = fileToId.get(f);
  return `"${f}",${dependentCounts.get(id) || 0},${importCounts.get(id) || 0}`;
})].join('\n');
fs.writeFileSync('docs/nemotron/H7-METRICAS.csv', metricsCsv);

// CSV imports prohibidos
const forbiddenCsv = ['"desde","hacia"', ...forbidden.map(f => `"${f.desde}","${f.hacia}"`)].join('\n');
fs.writeFileSync('docs/nemotron/H7-PROHIBIDOS.csv', forbiddenCsv);

console.log('H7 completado. Archivos generados:');
console.log('  - docs/nemotron/H7-GRAFO.md');
console.log('  - docs/nemotron/H7-CICLOS.csv');
console.log('  - docs/nemotron/H7-METRICAS.csv');
console.log('  - docs/nemotron/H7-PROHIBIDOS.csv');