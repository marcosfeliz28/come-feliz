#!/usr/bin/env node
// E4: MAPA-PANTALLAS.csv - 70 pantallas de src/app con descripción y archivo de prueba

import fs from 'fs';
import path from 'path';

const APP_DIR = 'src/app';
const OUTPUT_CSV = 'docs/nemotron/MAPA-PANTALLAS.csv';

function getAllRouteFiles(dir) {
  const files = [];
  function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        if (!entry.name.startsWith('.') && entry.name !== 'node_modules' && entry.name !== '__tests__') walk(full);
      } else if (entry.name.endsWith('.tsx')) {
        files.push(full);
      }
    }
  }
  walk(dir);
  return files;
}

function extractScreenInfo(filepath) {
  const content = fs.readFileSync(filepath, 'utf-8');
  const lines = content.split('\n');
  
  let titulo = '';
  let componentes = [];
  let descripcion = '';
  
  // Buscar heading en comentarios o JSX
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('//') && !titulo) {
      const t = trimmed.substring(2).trim();
      if (t.length > 3 && t.length < 100) titulo = t;
    }
    if (trimmed.match(/<[A-Z][a-zA-Z]+/) && !descripcion) {
      // Primer componente JSX
      const match = trimmed.match(/<([A-Z][a-zA-Z]+)/);
      if (match) {
        componentes.push(match[1]);
      }
    }
  }
  
  // Buscar componentes principales en el archivo
  const componentMatches = content.match(/<([A-Z][a-zA-Z]+)(?:\s|>)/g);
  if (componentMatches) {
    const unique = [...new Set(componentMatches.map(m => m.substring(1).split(/[\s>]/)[0]))];
    componentes = unique.slice(0, 5);
  }
  
  // Generar descripción
  if (componentes.length > 0) {
    descripcion = `Pantalla con: ${componentes.join(', ')}`;
  } else if (titulo) {
    descripcion = titulo;
  } else {
    const name = path.basename(filepath, '.tsx');
    descripcion = `Ruta: ${name}`;
  }
  
  return { titulo: titulo || path.basename(filepath, '.tsx'), descripcion, componentes };
}

function findTestFile(routeFile) {
  const rel = path.relative('src/app', routeFile).replace(/\.tsx$/, '').replace(/\\/g, '/');
  const possibleTests = [
    `src/app/__tests__/${rel}.test.tsx`,
    `src/app/__tests__/${rel}.test.ts`,
    `src/components/__tests__/${path.basename(routeFile, '.tsx')}.test.tsx`,
    `src/lib/__tests__/${path.basename(routeFile, '.tsx')}.test.ts`,
  ];
  
  for (const testFile of possibleTests) {
    if (fs.existsSync(testFile)) {
      // Verificar que el test menciona la pantalla
      const testContent = fs.readFileSync(testFile, 'utf-8');
      const screenName = path.basename(routeFile, '.tsx');
      if (testContent.includes(screenName)) {
        return testFile;
      }
      return testFile + ' (menciona)';
    }
  }
  
  // Buscar en todos los tests
  const allTestDirs = ['src/app/__tests__', 'src/components/__tests__', 'src/lib/__tests__'];
  for (const dir of allTestDirs) {
    if (fs.existsSync(dir)) {
      const testFiles = fs.readdirSync(dir).filter(f => f.endsWith('.test.ts') || f.endsWith('.test.tsx'));
      for (const tf of testFiles) {
        const fullPath = path.join(dir, tf);
        const content = fs.readFileSync(fullPath, 'utf-8');
        const screenName = path.basename(routeFile, '.tsx');
        if (content.includes(screenName)) {
          return fullPath + ' (menciona)';
        }
      }
    }
  }
  
  return 'sin prueba';
}

function getAppRoute(filepath) {
  const rel = path.relative('src/app', filepath).replace(/\\/g, '/');
  if (rel === 'index.tsx') return '/';
  if (rel.startsWith('(tabs)/')) return '/' + rel.replace('(tabs)/', '').replace('.tsx', '');
  if (rel === '_layout.tsx') return '(layout)';
  return '/' + rel.replace('.tsx', '');
}

function main() {
  const files = getAllRouteFiles(APP_DIR);
  console.log(`Total rutas: ${files.length}`);
  
  const csvLines = ['"ruta_app","archivo","descripcion","archivo_prueba"'];
  
  for (const file of files.sort()) {
    const { titulo, descripcion, componentes } = extractScreenInfo(file);
    const ruta = getAppRoute(file);
    const archivoRel = path.relative(process.cwd(), file).replace(/\\/g, '/');
    const prueba = findTestFile(file);
    
    csvLines.push(`"${ruta}","${archivoRel}","${descripcion.replace(/"/g, '""')}","${prueba.replace(/"/g, '""')}"`);
  }
  
  fs.writeFileSync(OUTPUT_CSV, csvLines.join('\n'));
  console.log(`CSV escrito en ${OUTPUT_CSV}`);
}

main();