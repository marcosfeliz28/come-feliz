#!/usr/bin/env node
// A3: Exports sin uso en src/
// Busca todos los exports en src/ y verifica si se importan en algún lado (incluyendo tests y rutas dinámicas)

import fs from 'fs';
import path from 'path';

const SRC_DIR = 'src';
const OUTPUT_CSV = 'docs/nemotron/A3-EXPORTS-SIN-USO.csv';

function getAllFiles(dir, ext = ['.ts', '.tsx']) {
  const files = [];
  function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        if (!entry.name.startsWith('.') && entry.name !== 'node_modules') walk(full);
      } else if (ext.some(e => entry.name.endsWith(e))) {
        files.push(full);
      }
    }
  }
  walk(dir);
  return files;
}

function extractExports(filepath) {
  const content = fs.readFileSync(filepath, 'utf-8');
  const exports = [];
  
  // export const name = ...
  const constRegex = /export\s+(?:const|function|class|type|interface|enum)\s+(\w+)/g;
  let match;
  while ((match = constRegex.exec(content)) !== null) {
    exports.push({ name: match[1], type: 'named', line: content.substring(0, match.index).split('\n').length });
  }
  
  // export default ...
  const defaultRegex = /export\s+default\s+(?:function\s+)?(\w+)?/g;
  while ((match = defaultRegex.exec(content)) !== null) {
    if (match[1]) {
      exports.push({ name: match[1], type: 'default', line: content.substring(0, match.index).split('\n').length });
    } else {
      exports.push({ name: 'default', type: 'default', line: content.substring(0, match.index).split('\n').length });
    }
  }
  
  // export { name, name2 } from ...
  const reexportRegex = /export\s+\{([^}]+)\}\s+from/g;
  while ((match = reexportRegex.exec(content)) !== null) {
    const names = match[1].split(',').map(n => n.trim().split(/\s+as\s+/)[0].trim());
    for (const name of names) {
      if (name) exports.push({ name, type: 'reexport', line: content.substring(0, match.index).split('\n').length });
    }
  }
  
  // export * from ...
  const starRegex = /export\s+\*\s+from/g;
  while ((match = starRegex.exec(content)) !== null) {
    exports.push({ name: '*', type: 'star', line: content.substring(0, match.index).split('\n').length });
  }
  
  return exports;
}

function findImports(filepath) {
  const content = fs.readFileSync(filepath, 'utf-8');
  const imports = new Set();
  
  // import { name, type name } from ...
  const importRegex = /import\s+(?:\{([^}]+)\}|\w+|\*\s+as\s+\w+)\s+from\s+['"]([^'"]+)['"]/g;
  let match;
  while ((match = importRegex.exec(content)) !== null) {
    const specifier = match[0];
    const namesPart = match[1];
    const pathPart = match[2];
    // Extract imported names (handle 'type X' syntax)
    if (namesPart) {
      namesPart.split(',').forEach(n => {
        const clean = n.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0].trim();
        if (clean) imports.add(clean);
      });
    }
    imports.add(pathPart);
  }
  
  // Dynamic imports
  const dynamicRegex = /import\(['"]([^'"]+)['"]\)/g;
  while ((match = dynamicRegex.exec(content)) !== null) {
    imports.add(match[1]);
  }
  
  // require()
  const requireRegex = /require\(['"]([^'"]+)['"]\)/g;
  while ((match = requireRegex.exec(content)) !== null) {
    imports.add(match[1]);
  }
  
  // Runtime access: jest.requireActual('...').name()
  const jestRequireRegex = /jest\.requireActual\(['"]([^'"]+)['"]\)\.(\w+)/g;
  while ((match = jestRequireRegex.exec(content)) !== null) {
    imports.add(match[1]);
    imports.add(match[2]);
  }
  
  // Direct property access on imported module: module.name
  // This is harder to detect statically, but we can check for known patterns
  return imports;
}

function main() {
  const allFiles = getAllFiles(SRC_DIR);
  console.log(`Analizando ${allFiles.length} archivos en ${SRC_DIR}/`);
  
  // Paso 1: Recopilar todos los exports
  const allExports = new Map(); // key: "filepath|exportName" -> { file, name, type, line }
  for (const file of allFiles) {
    const exports = extractExports(file);
    for (const exp of exports) {
      const key = `${file}|${exp.name}`;
      allExports.set(key, { file, name: exp.name, type: exp.type, line: exp.line });
    }
  }
  console.log(`Total exports encontrados: ${allExports.size}`);
  
  // Paso 2: Recopilar todos los imports/usos
  const allImports = new Set();
  const dynamicImports = new Set();
  for (const file of allFiles) {
    const imports = findImports(file);
    for (const imp of imports) {
      allImports.add(imp);
    }
  }
  
  // Paso 3: Verificar cada export si se usa
  const unused = [];
  for (const [key, exp] of allExports) {
    const { file, name, type, line } = exp;
    
    // Buscar si el nombre se importa desde este archivo
    const relPath = path.relative(process.cwd(), file).replace(/\\/g, '/');
    const importPath = './' + relPath.replace(/\.(ts|tsx)$/, '');
    const importPath2 = relPath.replace(/\.(ts|tsx)$/, '');
    
    let used = false;
    let checkMethod = '';
    
    // Verificar imports directos
    if (allImports.has(importPath) || allImports.has(importPath2) || allImports.has(name)) {
      used = true;
      checkMethod = 'grep-import';
    }
    
    // Verificar re-exports (export * from, export { } from)
    if (!used) {
      for (const f of allFiles) {
        const content = fs.readFileSync(f, 'utf-8');
        if (content.includes(`from '${importPath}'`) || content.includes(`from "${importPath}"`) ||
            content.includes(`from '${importPath2}'`) || content.includes(`from "${importPath2}"`)) {
          // Verificar si re-exporta este nombre
          if (content.includes(`export * from`) || content.includes(`export {`) && content.includes(name)) {
            used = true;
            checkMethod = 'reexport';
            break;
          }
        }
      }
    }
    
    // Verificar uso en archivos de configuración, scripts, etc.
    if (!used) {
      const configFiles = ['app.config.ts', 'package.json', 'tsconfig.json', 'jest.config.js', 'eslint.config.js'];
      for (const cf of configFiles) {
        if (fs.existsSync(cf)) {
          const content = fs.readFileSync(cf, 'utf-8');
          if (content.includes(name)) {
            used = true;
            checkMethod = `config:${cf}`;
            break;
          }
        }
      }
    }
    
    // Verificar en docs/ y scripts/
    if (!used) {
      const extraDirs = ['docs', 'scripts', 'tools'];
      for (const d of extraDirs) {
        if (fs.existsSync(d)) {
          const extraFiles = getAllFiles(d, ['.ts', '.tsx', '.js', '.mjs', '.json', '.md']);
          for (const ef of extraFiles) {
            const content = fs.readFileSync(ef, 'utf-8');
            if (content.includes(name) && (content.includes(file) || content.includes(importPath) || content.includes(importPath2))) {
              used = true;
              checkMethod = `extra:${ef}`;
              break;
            }
          }
          if (used) break;
        }
      }
    }
    
    if (!used) {
      unused.push({
        archivo: relPath,
        nombre: name,
        tipo: type,
        linea: line,
        comprobacion: checkMethod || 'grep: no encontrado en imports ni reexports'
      });
    }
  }
  
  console.log(`Exports sin uso: ${unused.length}`);
  
  // Escribir CSV
  const csvLines = ['"archivo","nombre","tipo","linea","comprobacion"'];
  for (const u of unused) {
    csvLines.push(`"${u.archivo}","${u.nombre}","${u.tipo}",${u.linea},"${u.comprobacion}"`);
  }
  fs.writeFileSync(OUTPUT_CSV, csvLines.join('\n'));
  console.log(`CSV escrito en ${OUTPUT_CSV}`);
}

main();