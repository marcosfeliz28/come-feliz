#!/usr/bin/env node
/**
 * A3 - Exports sin uso en src/ (versión optimizada, single-pass)
 */

import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const REPO_ROOT = 'C:\\Users\\marco\\cf-claude';
const BRANCH = 'HEAD';

// ===== FUNCIONES AUXILIARES (definidas una sola vez al principio) =====

const gitShow = (path) => {
  try {
    return execSync(`git show ${BRANCH}:${path}`, { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
  } catch {
    return '';
  }
};

const getSourceFiles = () => {
  const output = execSync(`git ls-tree -r ${BRANCH} --name-only src/`, { cwd: REPO_ROOT, encoding: 'utf8' });
  return output.split('\n')
    .filter(f => (f.endsWith('.ts') || f.endsWith('.tsx')) && !f.includes('__tests__') && !f.includes('.test.'))
    .filter(f => f.length > 0);
};

const getAllFiles = () => {
  const output = execSync(`git ls-tree -r ${BRANCH} --name-only src/`, { cwd: REPO_ROOT, encoding: 'utf8' });
  return output.split('\n')
    .filter(f => (f.endsWith('.ts') || f.endsWith('.tsx')) && f.length > 0);
};

const extractExports = (content, filepath) => {
  const exports = [];
  let match;
  
  const namedExportRegex = /^export\s+(?:const|let|var|function|class|type|interface|enum)\s+(\w+)/gm;
  while ((match = namedExportRegex.exec(content)) !== null) {
    exports.push({ name: match[1], type: 'named', line: content.substring(0, match.index).split('\n').length });
  }
  
  const bracketExportRegex = /^export\s*\{([^}]+)\}(?:\s+from\s+['"][^'"]+['"])?/gm;
  while ((match = bracketExportRegex.exec(content)) !== null) {
    const names = match[1].split(',').map(s => s.trim().split(/\s+as\s+/)[0].trim()).filter(Boolean);
    for (const name of names) {
      exports.push({ name, type: 'bracket', line: content.substring(0, match.index).split('\n').length });
    }
  }
  
  const defaultExportRegex = /^export\s+default\s+/gm;
  while ((match = defaultExportRegex.exec(content)) !== null) {
    exports.push({ name: 'default', type: 'default', line: content.substring(0, match.index).split('\n').length });
  }
  
  const starExportRegex = /^export\s+\*\s+from\s+['"][^'"]+['"]/gm;
  while ((match = starExportRegex.exec(content)) !== null) {
    exports.push({ name: '*', type: 'star', line: content.substring(0, match.index).split('\n').length });
  }
  
  return exports;
};

const buildUsageIndex = (allFiles) => {
  console.log('Construyendo índice de uso...');
  const usage = new Set();
  let processed = 0;
  
  for (const filepath of allFiles) {
    processed++;
    if (processed % 100 === 0) console.log(`  Indexando ${processed}/${allFiles.length}...`);
    
    const content = gitShow(filepath);
    if (!content) continue;
    
    const importRegex = /import\s+(?:(?:\w+)(?:\s*,\s*)?)?(?:\s*\{([^}]+)\})?(?:\s+from\s+['"][^'"]+['"])?/g;
    let match;
    while ((match = importRegex.exec(content)) !== null) {
      if (match[1]) {
        const names = match[1].split(',').map(s => s.trim().split(/\s+as\s+/)[0].trim()).filter(Boolean);
        for (const name of names) usage.add(name);
      }
      const defaultMatch = content.match(/import\s+(\w+)\s+from\s+['"]/);
      if (defaultMatch) usage.add(defaultMatch[1]);
    }
    
    const usageRegex = /\b([A-Z]?[a-z][A-Za-z0-9]*)\s*[\(\.<]/g;
    while ((match = usageRegex.exec(content)) !== null) {
      const name = match[1];
      if (name.length > 1) usage.add(name);
    }
    
    const requireRegex = /require\(['"]([^'"]+)['"]\)/g;
    while ((match = requireRegex.exec(content)) !== null) {
      const mod = match[1].split('/').pop().replace(/\.(ts|tsx|js)$/, '');
      usage.add(mod);
    }
  }
  
  console.log(`Índice construido: ${usage.size} identificadores únicos`);
  return usage;
};

// ===== EJECUCIÓN PRINCIPAL =====

const main = async () => {
  console.log('Obteniendo archivos...');
  const sourceFiles = getSourceFiles();
  const allFiles = getAllFiles();
  console.log(`${sourceFiles.length} archivos fuente, ${allFiles.length} totales`);
  
  const usageIndex = buildUsageIndex(allFiles);
  
  const results = [];
  let processed = 0;
  
  for (const filepath of sourceFiles) {
    processed++;
    if (processed % 50 === 0) console.log(`Procesando ${processed}/${sourceFiles.length}...`);
    
    const content = gitShow(filepath);
    if (!content) continue;
    
    const exports = extractExports(content, filepath);
    
    for (const exp of exports) {
      if (exp.name === 'default' || exp.name === '*') continue;
      const used = usageIndex.has(exp.name);
      if (!used) {
        results.push({
          archivo: filepath,
          nombre: exp.name,
          tipo: exp.type,
          linea: exp.line,
          comprobacion: `grep -r "\\b${exp.name}\\b" src/ --include="*.ts" --include="*.tsx" | grep -v "${filepath}" | grep -v "__tests__" | head -5`
        });
      }
    }
  }
  
  const csvHeader = 'archivo,nombre,tipo,linea,comprobacion\n';
  const csvRows = results.map(r => 
    `"${r.archivo}","${r.nombre}","${r.tipo}",${r.linea},"${r.comprobacion.replace(/"/g, '""')}"`
  ).join('\n');
  
  writeFileSync('C:\\Users\\marco\\cf-claude\\docs\\nemotron\\A3-EXPORTS-SIN-USO.csv', csvHeader + csvRows);
  
  console.log(`\nCompletado. ${results.length} exports sin uso encontrados.`);
  console.log('CSV escrito en docs/nemotron/A3-EXPORTS-SIN-USO.csv');
};

main().catch(console.error);