#!/usr/bin/env node
// A1: Módulos de src/lib/** sin archivo de prueba

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// Obtener todos los archivos .ts de src/lib (excluyendo __tests__)
const allLibFiles = execSync('git ls-files src/lib/', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('__tests__') && f.endsWith('.ts') && !f.endsWith('.d.ts'));

// Obtener todos los archivos de prueba en src/lib/__tests__ (directos, no recursivos)
const testFiles = execSync('git ls-files src/lib/__tests__/', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && f.endsWith('.test.ts'));

// Extraer nombres base de archivos de prueba (sin __tests__/ y sin .test.ts)
const testedModules = new Set();
testFiles.forEach(tf => {
  const base = tf.replace('src/lib/__tests__/', '').replace('.test.ts', '');
  testedModules.add(base);
  // También probar con guiones
  testedModules.add(base.replace(/\//g, '-'));
});

// Función para comprobar si un archivo lib tiene prueba
function hasTest(libFile) {
  const rel = libFile.replace('src/lib/', '').replace('.ts', '');
  const variations = [
    rel,
    rel.replace(/\//g, '-'),
    path.basename(rel),
  ];
  return variations.some(v => testedModules.has(v));
}

// Función para detectar si es función pura (heurística simple)
function isPureFunction(file) {
  try {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    let hasExport = false;
    let hasSideEffect = false;
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('export ') && (trimmed.includes('function ') || trimmed.includes('const ') || trimmed.includes('=>'))) {
        hasExport = true;
      }
      if (trimmed.includes('console.') || trimmed.includes('localStorage') || trimmed.includes('sessionStorage') || 
          trimmed.includes('fetch(') || trimmed.includes('axios') || trimmed.includes('.then(') ||
          trimmed.includes('await ') || trimmed.includes('setTimeout') || trimmed.includes('setInterval') ||
          trimmed.includes('addEventListener') || trimmed.includes('Math.random') || trimmed.includes('Date.now')) {
        hasSideEffect = true;
      }
    }
    return hasExport && !hasSideEffect;
  } catch {
    return false;
  }
}

const results = [];
for (const f of allLibFiles) {
  const hasT = hasTest(f);
  const pure = isPureFunction(f);
  const lines = fs.readFileSync(f, 'utf-8').split('\n').length;
  if (!hasT) {
    results.push({
      ruta: f,
      lineas: lines,
      funcion_pura: pure ? 'si' : 'no'
    });
  }
}

// Escribir CSV
const csv = ['"ruta","lineas","funcion_pura"', ...results.map(r => `"${r.ruta}",${r.lineas},"${r.funcion_pura}"`)].join('\n');
fs.writeFileSync('docs/nemotron/A1-SIN-PRUEBAS.csv', csv);
console.log(`A1: ${results.length} módulos sin prueba de ${allLibFiles.length} total`);
console.log(`Funciones puras: ${results.filter(r => r.funcion_pura === 'si').length}`);