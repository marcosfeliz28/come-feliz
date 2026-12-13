#!/usr/bin/env node
// C3: Suplementos - campos obligatorios, fuentes sin checkedAt, IDs duplicados

import { execSync } from 'child_process';
import fs from 'fs';

// Obtener archivos de suplementos
const supplementFiles = execSync('git ls-files "src/data/supplements/batch-*.json"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f);

const allResults = [];
const allSupplements = [];
const idCounts = {};

// Campos obligatorios esperados
const requiredFields = [
  'id', 'name', 'aka', 'akaEn', 'category', 'what', 'usedFor', 
  'evidence', 'evidenceNote', 'cautions', 'sources', 'dose',
  'reviewed', 'howToTake', 'sideEffects', 'interactions', 'foods', 'forms'
];

for (const file of supplementFiles) {
  let data;
  try {
    const content = fs.readFileSync(file, 'utf-8');
    data = JSON.parse(content);
  } catch (e) {
    allResults.push({
      archivo: file,
      fila: 0,
      campo: 'json',
      problema: 'json_invalido',
      valor: '',
      detalle: `Error parseando JSON: ${e.message}`
    });
    continue;
  }
  
  if (!Array.isArray(data)) {
    allResults.push({
      archivo: file,
      fila: 0,
      campo: 'root',
      problema: 'no_es_array',
      valor: '',
      detalle: 'El archivo no contiene un array JSON'
    });
    continue;
  }
  
  console.log(`Procesando ${file}: ${data.length} suplementos`);
  
  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    const rowNum = i + 1;
    
    if (!item || typeof item !== 'object') {
      allResults.push({
        archivo: file,
        fila: rowNum,
        campo: 'item',
        problema: 'item_invalido',
        valor: '',
        detalle: 'Item no es un objeto válido'
      });
      continue;
    }
    
    // Verificar ID
    if (!item.id || typeof item.id !== 'string' || item.id.trim() === '') {
      allResults.push({
        archivo: file,
        fila: rowNum,
        campo: 'id',
        problema: 'id_faltante_o_vacio',
        valor: '',
        detalle: 'ID faltante o vacío'
      });
    } else {
      // Contar IDs para detectar duplicados
      idCounts[item.id] = (idCounts[item.id] || 0) + 1;
      allSupplements.push({ file, row: rowNum, id: item.id, item });
    }
    
    // Verificar campos obligatorios
    for (const field of requiredFields) {
      if (item[field] === undefined || item[field] === null) {
        allResults.push({
          archivo: file,
          fila: rowNum,
          campo: field,
          problema: 'campo_obligatorio_faltante',
          valor: '',
          detalle: `Campo obligatorio "${field}" faltante`
        });
      }
    }
    
    // Verificar name (debe tener es y en)
    if (item.name && typeof item.name === 'object') {
      if (!item.name.es || item.name.es.trim() === '') {
        allResults.push({
          archivo: file,
          fila: rowNum,
          campo: 'name.es',
          problema: 'nombre_es_faltante',
          valor: '',
          detalle: 'Falta nombre en español'
        });
      }
      if (!item.name.en || item.name.en.trim() === '') {
        allResults.push({
          archivo: file,
          fila: rowNum,
          campo: 'name.en',
          problema: 'nombre_en_faltante',
          valor: '',
          detalle: 'Falta nombre en inglés'
        });
      }
    }
    
    // Verificar sources - contar fuentes sin checkedAt
    if (item.sources && Array.isArray(item.sources)) {
      for (let s = 0; s < item.sources.length; s++) {
        const source = item.sources[s];
        if (source && typeof source === 'object') {
          if (!source.checkedAt) {
            allResults.push({
              archivo: file,
              fila: rowNum,
              campo: `sources[${s}].checkedAt`,
              problema: 'fuente_sin_checkedAt',
              valor: '',
              detalle: `Fuente "${source.name || 'sin nombre'}" no tiene checkedAt`
            });
          }
        }
      }
    }
  }
}

// Detectar IDs duplicados
for (const [id, count] of Object.entries(idCounts)) {
  if (count > 1) {
    const entries = allSupplements.filter(s => s.id === id);
    for (const entry of entries) {
      allResults.push({
        archivo: entry.file,
        fila: entry.row,
        campo: 'id',
        problema: 'id_duplicado',
        valor: id,
        detalle: `ID duplicado en ${count} suplementos`
      });
    }
  }
}

// Escribir CSV
const csv = ['"archivo","fila","campo","problema","valor","detalle"', ...allResults.map(r => 
  `"${r.archivo}",${r.fila},"${r.campo}","${r.problema}","${r.valor}","${r.detalle.replace(/"/g, '""')}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/C3-SUPLEMENTOS.csv', csv);
console.log(`C3: ${allResults.length} problemas encontrados en suplementos`);
console.log(`Total suplementos: ${allSupplements.length}`);
console.log(`IDs únicos: ${Object.keys(idCounts).length}`);
console.log(`IDs duplicados: ${Object.values(idCounts).filter(c => c > 1).length}`);