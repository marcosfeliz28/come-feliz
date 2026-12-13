#!/usr/bin/env node
// C2: Ejercicios - foto inicio/final, músculo en 21 zonas, nombre ES/EN

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// Zonas válidas (21 zonas basadas en los datos)
const validZones = [
  'pectorales', 'espalda', 'hombros', 'biceps', 'triceps', 'antebrazos',
  'abdominales', 'oblicuos', 'lumbares', 'gluteos', 'cuadriceps',
  'isquiotibiales', 'gemelos', 'trapecio', 'dorsales', 'romboides',
  'deltoides', 'cuello', 'antebrazo', 'muneca', 'core'
];

// Mapeo de zonas de los datos a las 21 zonas válidas
const zoneMapping = {
  // exercises.json "part" values
  'core': 'core',
  'full_body': 'core',
  'back': 'espalda',
  'chest': 'pectorales',
  'shoulders': 'hombros',
  'upper_arms': 'biceps',
  'upper_legs': 'cuadriceps',
  'lower_legs': 'gemelos',
  'lower_arms': 'antebrazos',
  // own-exercises.json "zona" values
  'glutes': 'gluteos',
  'legs': 'cuadriceps',
  'calves': 'gemelos',
  'back': 'espalda',
  'chest': 'pectorales',
  'shoulders': 'hombros',
  'arms': 'biceps',
  'core': 'core',
  'full_body': 'core',
  'stretch': 'core',
};

// Función para parsear exercises.json (formato RepDB)
function parseExercisesJson(filePath) {
  let content;
  try {
    content = fs.readFileSync(filePath, 'utf-8');
  } catch (e) {
    return null;
  }
  try {
    const data = JSON.parse(content);
    if (data.exercises && Array.isArray(data.exercises)) {
      return data.exercises;
    }
  } catch (e) {
    return null;
  }
  return null;
}

// Función para parsear own-exercises.json
function parseOwnExercisesJson(filePath) {
  let content;
  try {
    content = fs.readFileSync(filePath, 'utf-8');
  } catch (e) {
    return null;
  }
  try {
    const data = JSON.parse(content);
    if (Array.isArray(data)) {
      return data;
    }
  } catch (e) {
    return null;
  }
  return null;
}

// Función para parsear exerciseImages.ts (Record de IDs a arrays de imágenes)
function parseExerciseImages(filePath) {
  let content;
  try {
    content = fs.readFileSync(filePath, 'utf-8');
  } catch (e) {
    return {};
  }
  // Extraer las claves del objeto EXERCISE_IMAGES
  const match = content.match(/export const EXERCISE_IMAGES:\s*Record<string, readonly ImageSourcePropType\[\]>\s*=\s*({[\s\S]*?});/);
  if (!match) return {};
  
  const objStr = match[1];
  const keys = [];
  let depth = 0;
  let inString = false;
  let stringChar = '';
  let currentKey = '';
  let readingKey = false;
  
  for (let i = 0; i < objStr.length; i++) {
    const char = objStr[i];
    const nextChar = objStr[i + 1];
    
    if ((char === '"' || char === "'") && !inString) {
      inString = true;
      stringChar = char;
      readingKey = true;
      currentKey = '';
    } else if (char === stringChar && inString && objStr[i - 1] !== '\\') {
      inString = false;
      if (readingKey && depth === 1) {
        keys.push(currentKey);
      }
      readingKey = false;
    } else if (inString && readingKey) {
      currentKey += char;
    } else if (char === '{') {
      depth++;
    } else if (char === '}') {
      depth--;
    } else if (char === ':' && depth === 1 && !inString) {
      readingKey = false;
    }
  }
  
  const result = {};
  for (const key of keys) {
    result[key] = true;
  }
  return result;
}

// Obtener archivos de datos de ejercicios
const exerciseFiles = execSync('git ls-files "src/data/*exercise*" "src/data/*workout*"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('__tests__') && !f.includes('.d.ts') && !f.includes('store-stubs'));

const allResults = [];

// Cargar imágenes de ejercicios
const exerciseImagesPath = 'src/data/exerciseImages.ts';
const exerciseImages = parseExerciseImages(exerciseImagesPath);

for (const file of exerciseFiles) {
  let data = null;
  let fileType = '';
  
  if (file.endsWith('exercises.json') && !file.includes('own-')) {
    data = parseExercisesJson(file);
    fileType = 'repdb';
  } else if (file.endsWith('own-exercises.json')) {
    data = parseOwnExercisesJson(file);
    fileType = 'own';
  } else {
    continue;
  }
  
  if (!data || !Array.isArray(data)) {
    console.log(`No se pudo extraer array de ${file}`);
    continue;
  }
  
  console.log(`Procesando ${file} (${fileType}): ${data.length} items`);
  
  try {
    for (let i = 0; i < data.length; i++) {
      const item = data[i];
      if (!item || typeof item !== 'object') continue;
      
      const rowNum = i + 1;
      const exerciseId = item.id;
      
      if (!exerciseId) {
        allResults.push({
          archivo: file,
          fila: rowNum,
          campo: 'id',
          problema: 'id_faltante',
          valor: '',
          detalle: 'Ejercicio sin id'
        });
        continue;
      }
      
      // Verificar fotos inicio y final (desde exerciseImages.ts)
      const hasImages = exerciseImages[exerciseId] === true;
      const imageArray = hasImages ? 'has_images' : 'no_images';
      
      if (!hasImages) {
        allResults.push({
          archivo: file,
          fila: rowNum,
          campo: 'fotos',
          problema: 'sin_fotos',
          valor: '',
          detalle: 'Ejercicio sin foto inicio ni final en exerciseImages.ts'
        });
      }
      
      // Verificar músculo/zona dentro de las 21 zonas
      let muscleGroup = null;
      if (fileType === 'repdb') {
        muscleGroup = item.part; // "core", "legs", "back", "chest", "shoulders", "arms", "calves"
      } else if (fileType === 'own') {
        muscleGroup = item.zona; // "glutes", "legs", "calves", "back", "chest", "shoulders", "arms"
      }
      
      if (muscleGroup !== undefined) {
        const mappedZone = zoneMapping[muscleGroup];
        if (!mappedZone || !validZones.includes(mappedZone)) {
          allResults.push({
            archivo: file,
            fila: rowNum,
            campo: fileType === 'repdb' ? 'part' : 'zona',
            problema: 'musculo_invalido',
            valor: muscleGroup,
            detalle: `Músculo/zona "${muscleGroup}" no está en las 21 zonas válidas`
          });
        }
      } else {
        allResults.push({
          archivo: file,
          fila: rowNum,
          campo: fileType === 'repdb' ? 'part' : 'zona',
          problema: 'musculo_faltante',
          valor: '',
          detalle: 'Falta grupo muscular/zona'
        });
      }
      
      // Verificar nombre ES y EN
      let nameEs = null;
      let nameEn = null;
      
      if (fileType === 'repdb') {
        if (item.name && typeof item.name === 'object') {
          nameEs = item.name.es;
          nameEn = item.name.en;
        }
      } else if (fileType === 'own') {
        nameEs = item.nombre;
        nameEn = item.nombre_en;
      }
      
      if (nameEs === undefined || nameEs === null || nameEs === '') {
        allResults.push({
          archivo: file,
          fila: rowNum,
          campo: fileType === 'repdb' ? 'name.es' : 'nombre',
          problema: 'nombre_es_faltante',
          valor: '',
          detalle: 'Falta nombre en español'
        });
      }
      
      if (nameEn === undefined || nameEn === null || nameEn === '') {
        allResults.push({
          archivo: file,
          fila: rowNum,
          campo: fileType === 'repdb' ? 'name.en' : 'nombre_en',
          problema: 'nombre_en_faltante',
          valor: '',
          detalle: 'Falta nombre en inglés'
        });
      }
    }
  } catch (e) {
    console.error(`Error procesando item en ${file}:`, e.message);
  }
}

// Escribir CSV
const csv = ['"archivo","fila","campo","problema","valor","detalle"', ...allResults.map(r => 
  `"${r.archivo}",${r.fila},"${r.campo}","${r.problema}","${r.valor}","${r.detalle.replace(/"/g, '""')}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/C2-EJERCICIOS.csv', csv);
console.log(`C2: ${allResults.length} problemas encontrados en ejercicios`);