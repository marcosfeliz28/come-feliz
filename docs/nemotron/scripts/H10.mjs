#!/usr/bin/env node
// H10: Pipeline de verificación de fotos de ejercicios

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Archivos de referencia de fotos
const photoFiles = [
  'src/data/exerciseImages.ts',
  'src/data/higgsfieldSelection.ts',
  'src/data/ownExerciseStills.ts',
].filter(f => fs.existsSync(f));

const allResults = [];

// Extraer referencias de fotos de exerciseImages.ts
function extractExerciseImages() {
  const file = 'src/data/exerciseImages.ts';
  if (!fs.existsSync(file)) return {};
  
  const content = fs.readFileSync(file, 'utf-8');
  const result = {};
  
  // Buscar require('../../assets/exercises/...')
  const regex = /require\(['"](\.\.[^'"]+\.(?:webp|jpg|jpeg|png|gif))['"]\)/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    const assetPath = match[1];
    const exerciseMatch = assetPath.match(/exercises\/([^\/]+)/);
    if (exerciseMatch) {
      const exerciseId = exerciseMatch[1].replace(/(?:-start|-peak|-main)(?:\.\w+)?$/, '');
      if (!result[exerciseId]) result[exerciseId] = [];
      result[exerciseId].push(assetPath);
    }
  }
  
  return result;
}

// Extraer de higgsfieldSelection.ts
function extractHiggsfield() {
  const file = 'src/data/higgsfieldSelection.ts';
  if (!fs.existsSync(file)) return {};
  
  const content = fs.readFileSync(file, 'utf-8');
  const result = {};
  
  const regex = /require\(['"](\.\.[^'"]+\.(?:webp|jpg|jpeg|png|gif))['"]\)/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    const assetPath = match[1];
    const exerciseMatch = assetPath.match(/exercises\/([^\/]+)/);
    if (exerciseMatch) {
      const exerciseId = exerciseMatch[1].replace(/(?:-start|-peak|-main)(?:\.\w+)?$/, '');
      if (!result[exerciseId]) result[exerciseId] = [];
      result[exerciseId].push(assetPath);
    }
  }
  
  return result;
}

// Extraer de ownExerciseStills.ts
function extractOwnStills() {
  const file = 'src/data/ownExerciseStills.ts';
  if (!fs.existsSync(file)) return {};
  
  const content = fs.readFileSync(file, 'utf-8');
  const result = {};
  
  const regex = /require\(['"](\.\.[^'"]+\.(?:webp|jpg|jpeg|png|gif))['"]\)/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    const assetPath = match[1];
    const exerciseMatch = assetPath.match(/exercises\/([^\/]+)/);
    if (exerciseMatch) {
      const exerciseId = exerciseMatch[1].replace(/(?:-start|-peak|-main)(?:\.\w+)?$/, '');
      if (!result[exerciseId]) result[exerciseId] = [];
      result[exerciseId].push(assetPath);
    }
  }
  
  return result;
}

// Combinar todas las referencias
const allPhotoRefs = {};
for (const extractor of [extractExerciseImages, extractHiggsfield, extractOwnStills]) {
  const refs = extractor();
  for (const [exerciseId, paths] of Object.entries(refs)) {
    if (!allPhotoRefs[exerciseId]) allPhotoRefs[exerciseId] = [];
    allPhotoRefs[exerciseId].push(...paths);
  }
}

console.log(`Ejercicios con referencias de fotos: ${Object.keys(allPhotoRefs).length}`);

// Verificar cada foto
for (const [exerciseId, photoPaths] of Object.entries(allPhotoRefs)) {
  // Verificar formato webp
  for (const photoPath of photoPaths) {
    const ext = path.extname(photoPath).toLowerCase();
    if (ext !== '.webp') {
      allResults.push({
        ejercicio: exerciseId,
        archivo: photoPath,
        problema: 'formato_no_webp',
        valor: ext,
        detalle: `Formato ${ext} no es webp`
      });
    }
  }
  
  // Verificar que inicio y final no sean idénticos (por hash)
  if (photoPaths.length >= 2) {
    const hashes = photoPaths.map(p => {
      // Resolver ruta: desde src/data/ hacia ../../assets/ = assets/ en la raíz del proyecto
      const fullPath = path.resolve(process.cwd(), p.replace(/^\.\.\//, '').replace(/^\.\.\//, ''));
      try {
        const content = fs.readFileSync(fullPath);
        return crypto.createHash('md5').update(content).digest('hex');
      } catch {
        return null;
      }
    }).filter(h => h !== null);
    
    if (hashes.length >= 2 && hashes[0] === hashes[1]) {
      allResults.push({
        ejercicio: exerciseId,
        archivo: photoPaths.join(', '),
        problema: 'inicio_final_identicos',
        valor: hashes[0],
        detalle: 'Foto inicio y final son idénticas (mismo hash MD5)'
      });
    }
  }
  
  // Verificar peso y existencia
  for (const photoPath of photoPaths) {
    // Resolver ruta: desde src/data/ hacia ../../assets/ = assets/ en la raíz del proyecto
    const fullPath = path.resolve(process.cwd(), photoPath.replace(/^\.\.\//, '').replace(/^\.\.\//, ''));
    try {
      const stats = fs.statSync(fullPath);
      const sizeKB = stats.size / 1024;
      if (sizeKB > 500) { // peso máximo 500KB
        allResults.push({
          ejercicio: exerciseId,
          archivo: photoPath,
          problema: 'peso_maximo_excedido',
          valor: `${sizeKB.toFixed(1)}KB`,
          detalle: `Peso ${sizeKB.toFixed(1)}KB excede 500KB`
        });
      }
      if (stats.size < 1024) { // muy pequeño
        allResults.push({
          ejercicio: exerciseId,
          archivo: photoPath,
          problema: 'peso_minimo_no_alcanzado',
          valor: `${stats.size}B`,
          detalle: `Archivo muy pequeño (${stats.size} bytes)`
        });
      }
    } catch {
      allResults.push({
        ejercicio: exerciseId,
        archivo: photoPath,
        problema: 'archivo_no_existe',
        valor: '',
        detalle: `Archivo referenciado no existe en disco: ${photoPath} (resuelto: ${fullPath})`
      });
    }
  }
}

// Detectar ejercicios distintos con la misma imagen (por hash)
const hashToExercises = {};
for (const [exerciseId, photoPaths] of Object.entries(allPhotoRefs)) {
  for (const photoPath of photoPaths) {
    const fullPath = path.resolve(process.cwd(), photoPath.replace(/^\.\.\//, '').replace(/^\.\.\//, ''));
    try {
      const content = fs.readFileSync(fullPath);
      const hash = crypto.createHash('md5').update(content).digest('hex');
      if (!hashToExercises[hash]) hashToExercises[hash] = [];
      hashToExercises[hash].push({ exerciseId, photoPath });
    } catch {}
  }
}

for (const [hash, exercises] of Object.entries(hashToExercises)) {
  if (exercises.length > 1) {
    const uniqueExercises = [...new Set(exercises.map(e => e.exerciseId))];
    if (uniqueExercises.length > 1) {
      allResults.push({
        ejercicio: uniqueExercises.join(', '),
        archivo: exercises.map(e => e.photoPath).join(', '),
        problema: 'imagen_compartida',
        valor: hash.substring(0, 8),
        detalle: `Misma imagen usada por ${uniqueExercises.length} ejercicios distintos: ${uniqueExercises.join(', ')}`
      });
    }
  }
}

// Verificar proporción 3:4 (±1%) - requiere librería de imágenes
// Nota: esto requeriría sharp o similar. Se omite por ahora con nota.
allResults.push({
  ejercicio: 'SISTEMA',
  archivo: 'verificacion_proporcion',
  problema: 'no_verificado',
  valor: '',
  detalle: 'Verificación de proporción 3:4 (±1%) requiere librería sharp; pendiente implementar'
});

// Escribir CSV
const csv = ['"ejercicio","archivo","problema","valor","detalle"', ...allResults.map(r => 
  `"${r.ejercicio}","${r.archivo}","${r.problema}","${r.valor}","${r.detalle.replace(/"/g, '""')}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/H10-FOTOS.csv', csv);
console.log(`H10: ${allResults.length} verificaciones en H10-FOTOS.csv`);

// Resumen por tipo
const byType = {};
for (const r of allResults) {
  byType[r.problema] = (byType[r.problema] || 0) + 1;
}
for (const [type, count] of Object.entries(byType)) {
  console.log(`  ${type}: ${count}`);
}