#!/usr/bin/env node
// C1: Alimentos - ids duplicados, kcal/macros negativos o vacíos, coherencia kcal ≈ 4P+4C+9G

import { execSync } from 'child_process';
import fs from 'fs';

// Función para parsear archivos de alimentos TypeScript
function parseFoodFile(filePath) {
  let content;
  try {
    content = fs.readFileSync(filePath, 'utf-8');
  } catch (e) {
    return null;
  }
  
  const startIdx = content.indexOf('const sv = ');
  const endIdx = content.lastIndexOf('];');
  
  if (startIdx === -1 || endIdx === -1) {
    return null;
  }
  
  let code = content.substring(startIdx, endIdx + 2) + '\nreturn LOCAL_FOODS;';
  
  code = code
    .replace(/: LocalFood\[\]/g, '')
    .replace(/: LocalFood/g, '')
    .replace(/: string/g, '')
    .replace(/: number/g, '')
    .replace(/import type.*\n/g, '')
    .replace(/type.*=.*\n/g, '')
    .replace(/as const/g, '')
    .replace(/import type.*\n/g, '')
    .replace(/import.*from.*\n/g, '')
    .replace(/per100g\{/g, 'per100g: {')
    .replace(/name\{/g, 'name: {')
    .replace(/(\w+)\{/g, '$1: {')
    .replace(/export\s+/g, '')
    .replace(/,(\s*[}\]])/g, '$1')
    .replace(/,(\s*[}\]])/g, '$1')
    .replace(/import type.*\n/g, '')
    .replace(/import.*from.*\n/g, '')
    .replace(/type.*=.*\n/g, '')
    .replace(/as const/g, '')
    .replace(/import.*from.*\n/g, '');
  
  code = code + '\nreturn LOCAL_FOODS;';
  
  try {
    const data = new Function(code)();
    return data;
  } catch (e) {
    return null;
  }
}

// Obtener archivos de datos de alimentos
const foodFiles = execSync('git ls-files "src/data/*food*" "src/data/*nutrient*" "src/data/*local*"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('__tests__') && !f.includes('.d.ts'));

const allResults = [];

for (const file of foodFiles) {
  let data;
  try {
    data = parseFoodFile(file);
  } catch (e) {
    console.log(`Error parseando ${file}`);
    continue;
  }
  
  if (!data || !Array.isArray(data)) {
    console.log(`No se pudo extraer array de ${file}`);
    continue;
  }
  
  console.log(`Procesando ${file}: ${data.length} items`);
  
  try {
    const seenIds = new Set();
    
    for (let i = 0; i < data.length; i++) {
      const item = data[i];
      if (!item || typeof item !== 'object') continue;
      
      const rowNum = i + 1;
      
      // Verificar ID duplicado
      if (item.id !== undefined) {
        if (seenIds.has(item.id)) {
          allResults.push({
            archivo: file,
            fila: rowNum,
            campo: 'id',
            problema: 'id_duplicado',
            valor: item.id,
            detalle: `ID duplicado: ${item.id}`
          });
        } else {
          seenIds.add(item.id);
        }
      }
      
      // Verificar kcal en per100g
      const per100g = item.per100g;
      if (per100g && typeof per100g === 'object') {
        // Verificar kcal
        if (per100g.kcal !== undefined) {
          const kcal = per100g.kcal;
          if (kcal === null || kcal === '' || (typeof kcal === 'number' && isNaN(kcal))) {
            allResults.push({
              archivo: file,
              fila: rowNum,
              campo: 'per100g.kcal',
              problema: 'kcal_vacio',
              valor: kcal,
              detalle: 'kcal vacío o NaN'
            });
          } else if (typeof kcal === 'number' && kcal < 0) {
            allResults.push({
              archivo: file,
              fila: rowNum,
              campo: 'per100g.kcal',
              problema: 'kcal_negativo',
              valor: kcal,
              detalle: `kcal negativo: ${kcal}`
            });
          }
        }
        
        // Verificar macros
        for (const macro of ['protein', 'carbs', 'fat', 'fiber', 'sugar', 'sodium']) {
          if (per100g[macro] !== undefined) {
            const val = per100g[macro];
            if (val === null || val === '' || (typeof val === 'number' && isNaN(val))) {
              allResults.push({
                archivo: file,
                fila: rowNum,
                campo: 'per100g.' + macro,
                problema: 'macro_vacio',
                valor: val,
                detalle: `${macro} vacío o NaN`
              });
            } else if (typeof val === 'number' && val < 0) {
              allResults.push({
                archivo: file,
                fila: rowNum,
                campo: 'per100g.' + macro,
                problema: 'macro_negativo',
                valor: val,
                detalle: `${macro} negativo: ${val}`
              });
            }
          }
          
          // Verificar coherencia kcal ≈ 4P + 4C + 9G (tolerancia 15%)
          const p = Number(per100g.protein) || 0;
          const c = Number(per100g.carbs) || 0;
          const f = Number(per100g.fat) || 0;
          const kcalCalc = 4 * p + 4 * c + 9 * f;
          const kcalReal = Number(per100g.kcal);
          
          if (!isNaN(kcalReal) && kcalReal > 0 && kcalCalc > 0) {
            const diff = Math.abs(kcalReal - kcalCalc);
            const tolerance = kcalReal * 0.15;
            
            if (diff > tolerance) {
              allResults.push({
                archivo: file,
                fila: rowNum,
                campo: 'per100g.kcal',
                problema: 'kcal_incoherente',
                valor: kcalReal,
                detalle: `kcal real=${kcalReal}, calculado(4P+4C+9G)=${Math.round(kcalCalc)}, diff=${Math.round(diff)} (>${Math.round(tolerance)})`
              });
            }
          }
        }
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
fs.writeFileSync('docs/nemotron/C1-ALIMENTOS.csv', csv);
console.log(`C1: ${allResults.length} problemas encontrados en alimentos`);