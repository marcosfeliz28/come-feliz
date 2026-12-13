#!/usr/bin/env node
// C5: Duplicados cuasi-idénticos - alimentos con el mismo nombre normalizado y valores distintos

import { execSync } from 'child_process';
import fs from 'fs';

// Función para normalizar nombre (sin tildes, minúsculas, sin espacios extra)
function normalizarNombre(nombre) {
  if (!nombre || typeof nombre !== 'string') return '';
  return nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quitar tildes
    .replace(/[^a-z0-9\s]/g, '') // solo alfanuméricos y espacios
    .replace(/\s+/g, ' ') // espacios múltiples a uno
    .trim();
}

// Función para extraer array de un archivo TypeScript
function extractArray(content, arrayName) {
  // Buscar la declaración del array
  const patterns = [
    new RegExp(`export const ${arrayName}\\s*:\\s*\\w+\\[\\]\\s*=\\s*\\[`),
    new RegExp(`export const ${arrayName}\\s*=\\s*\\[`),
    new RegExp(`export default\\s+\\[`),
  ];
  
  let startIndex = -1;
  for (const pattern of patterns) {
    const match = content.match(pattern);
    if (match) {
      startIndex = match.index + match[0].length - 1;
      break;
    }
  }
  
  if (startIndex === -1) return null;
  
  // Buscar funciones helper (como sv) que se usan en el array
  // Buscar líneas que son declaraciones de funciones arrow
  const lines = content.split('\n');
  const helperLines = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('const ') && trimmed.includes('=>') && trimmed.endsWith(';')) {
      // Convertir TypeScript a JavaScript: quitar anotaciones de tipo en parámetros
      const jsLine = trimmed
        .replace(/:\s*\w+(\[\])?\s*(?=[,)\)])/g, '') // quitar : Type en parámetros
        .replace(/<\w+>/g, ''); // quitar genéricos
      helperLines.push(jsLine);
    }
  }
  const helperCode = helperLines.join('\n');
  
  // Contar corchetes para encontrar el final del array
  let bracketCount = 0;
  let inString = false;
  let stringChar = '';
  let endIndex = -1;
  
  for (let i = startIndex; i < content.length; i++) {
    const char = content[i];
    const prevChar = content[i - 1];
    
    if ((char === '"' || char === "'" || char === '`') && !inString) {
      inString = true;
      stringChar = char;
    } else if (char === stringChar && inString && prevChar !== '\\') {
      inString = false;
      stringChar = '';
    } else if (!inString) {
      if (char === '[') bracketCount++;
      else if (char === ']') {
        bracketCount--;
        if (bracketCount === 0) {
          endIndex = i;
          break;
        }
      }
    }
  }
  
  if (endIndex === -1) return null;
  
  const arrayCode = content.substring(startIndex, endIndex + 1);
  
  // El array ya es JavaScript válido (no tiene anotaciones de tipo en los elementos)
  // Solo el helper puede tener anotaciones de tipo, que ya se quitaron arriba
  
  // Incluir helpers en la evaluación
  const fullCode = helperCode ? `${helperCode}\nreturn ${arrayCode};` : `return ${arrayCode};`;
  
  try {
    const data = new Function(fullCode)();
    if (Array.isArray(data)) {
      return data;
    }
  } catch (e) {
    return null;
  }
  
  return null;
}

// Función para parsear archivos TypeScript de alimentos
function parseFoodFile(filePath) {
  let content;
  try {
    content = fs.readFileSync(filePath, 'utf-8');
  } catch (e) {
    console.log(`Error reading ${filePath}: ${e.message}`);
    return null;
  }
  
  console.log(`  Intentando parsear ${filePath}...`);
  
  // Intentar con nombres de arrays conocidos
  const arrayNames = ['LOCAL_FOODS', 'FOODS', 'FOOD_LIST', 'ALIMENTOS'];
  
  for (const name of arrayNames) {
    console.log(`  Buscando array: ${name}`);
    const data = extractArray(content, name);
    if (data) {
      console.log(`  Encontrado array ${name} con ${data.length} items`);
      return data;
    }
  }
  
  // Fallback: buscar cualquier export const ... = [
  const fallbackPattern = /export const (\w+)\s*=\s*\[/;
  const match = content.match(fallbackPattern);
  if (match) {
    console.log(`  Fallback: encontrado ${match[1]}`);
    const data = extractArray(content, match[1]);
    if (data) return data;
  }
  
  console.log(`  No se pudo extraer array de ${filePath}`);
  return null;
}

// Obtener archivos de alimentos
const foodFiles = execSync('git ls-files "src/data/foods*.ts" "src/data/foods*.json"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('__tests__') && !f.includes('.d.ts'));

const allResults = [];
const allFoods = [];

for (const file of foodFiles) {
  let data = null;
  
  if (file.endsWith('.json')) {
    try {
      const content = fs.readFileSync(file, 'utf-8');
      data = JSON.parse(content);
    } catch (e) {
      console.log(`Error parseando JSON ${file}: ${e.message}`);
      continue;
    }
  } else {
    data = parseFoodFile(file);
  }
  
  if (!data || !Array.isArray(data)) {
    console.log(`No se pudo extraer array de ${file}`);
    continue;
  }
  
  console.log(`Procesando ${file}: ${data.length} alimentos`);
  
  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    if (!item || typeof item !== 'object') continue;
    
    const rowNum = i + 1;
    
    // Obtener nombre (varios formatos posibles)
    let nombre = '';
    if (item.name && typeof item.name === 'object') {
      nombre = item.name.es || item.name.en || '';
    } else if (item.nombre) {
      nombre = item.nombre;
    } else if (item.nombre_es) {
      nombre = item.nombre_es;
    }
    
    const nombreNorm = normalizarNombre(nombre);
    
    if (!nombreNorm) continue;
    
    // Obtener valores nutricionales (varios formatos posibles)
    let kcal = 0, protein = 0, carbs = 0, fat = 0;
    
    if (item.per100g && typeof item.per100g === 'object') {
      kcal = item.per100g.kcal || item.per100g.calorias || item.per100g.energia || 0;
      protein = item.per100g.protein || item.per100g.proteina || item.per100g.proteinas || 0;
      carbs = item.per100g.carbs || item.per100g.carbohidratos || item.per100g.hidratos || 0;
      fat = item.per100g.fat || item.per100g.grasa || item.per100g.grasas || 0;
    } else {
      kcal = item.kcal || item.calorias || item.energia || 0;
      protein = item.protein || item.proteina || item.proteinas || 0;
      carbs = item.carbs || item.carbohidratos || item.hidratos || 0;
      fat = item.fat || item.grasa || item.grasas || 0;
    }
    
    allFoods.push({
      file,
      row: rowNum,
      id: item.id || '',
      nombre: nombre,
      nombreNorm: nombreNorm,
      kcal: kcal,
      protein: protein,
      carbs: carbs,
      fat: fat,
      item: item
    });
  }
}

// Agrupar por nombre normalizado
const grupos = {};
for (const food of allFoods) {
  if (!grupos[food.nombreNorm]) {
    grupos[food.nombreNorm] = [];
  }
  grupos[food.nombreNorm].push(food);
}

// Buscar duplicados con valores nutricionales distintos
for (const [nombreNorm, foods] of Object.entries(grupos)) {
  if (foods.length > 1) {
    // Comparar valores nutricionales
    const first = foods[0];
    let sonDiferentes = false;
    
    for (let i = 1; i < foods.length; i++) {
      const f = foods[i];
      if (f.kcal !== first.kcal || f.protein !== first.protein || 
          f.carbs !== first.carbs || f.fat !== first.fat) {
        sonDiferentes = true;
        break;
      }
    }
    
    if (sonDiferentes) {
      for (const f of foods) {
        allResults.push({
          archivo: f.file,
          fila: f.row,
          campo: 'nombre',
          problema: 'duplicado_cuasi_identico',
          valor: f.nombre,
          detalle: `Nombre normalizado "${nombreNorm}" tiene ${foods.length} entradas con valores nutricionales distintos (kcal: ${foods.map(x => x.kcal).join(', ')}, prot: ${foods.map(x => x.protein).join(', ')}, carb: ${foods.map(x => x.carbs).join(', ')}, fat: ${foods.map(x => x.fat).join(', ')})`
        });
      }
    }
  }
}

// Escribir CSV
const csv = ['"archivo","fila","campo","problema","valor","detalle"', ...allResults.map(r => 
  `"${r.archivo}",${r.fila},"${r.campo}","${r.problema}","${r.valor}","${r.detalle.replace(/"/g, '""')}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/C5-NOMBRES-REPETIDOS.csv', csv);
console.log(`C5: ${allResults.length} duplicados cuasi-idénticos encontrados`);
console.log(`Total alimentos: ${allFoods.length}`);
console.log(`Nombres normalizados únicos: ${Object.keys(grupos).length}`);
console.log(`Grupos con duplicados: ${Object.values(grupos).filter(g => g.length > 1).length}`);