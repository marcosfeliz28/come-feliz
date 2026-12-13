#!/usr/bin/env node
// H11: Coherencia entre fuentes de verdad (src/, docs/, server/src/)

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const allResults = [];

// 1. Extraer planes/retos/servicios de src/
function extractSrcPlans() {
  const plansFile = 'src/data/plansCatalog.ts';
  if (!fs.existsSync(plansFile)) return [];
  
  const content = fs.readFileSync(plansFile, 'utf-8');
  const results = [];
  
  // Buscar definiciones de planes/servicios
  // Formato típico: { id: '...', name: '...', price: ..., duration: ... }
  const planRegex = /{\s*id:\s*['"]([^'"]+)['"](?:[^}]*name:\s*['"]([^'"]+)['"])?[^}]*price:\s*(\d+)[^}]*duration:\s*(\d+)[^}]*}/g;
  let match;
  while ((match = planRegex.exec(content)) !== null) {
    results.push({
      fuente: 'src/data/plansCatalog.ts',
      id: match[1],
      nombre: match[2] || match[1],
      precio: parseInt(match[3]),
      duracion: parseInt(match[4]),
      tipo: 'plan'
    });
  }
  
  return results;
}

// 2. Extraer de docs/ (PAQUETE_TIENDA.md, guías, textos legales)
function extractDocsPlans() {
  const results = [];
  
  // PAQUETE_TIENDA.md
  const tiendaFile = 'docs/PAQUETE_TIENDA.md';
  if (fs.existsSync(tiendaFile)) {
    const content = fs.readFileSync(tiendaFile, 'utf-8');
    // Buscar tablas con precios/duración
    const tableRegex = /\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|\s*\$?(\d+)\s*\|\s*(\d+)\s*(?:días|meses?)/gi;
    let match;
    while ((match = tableRegex.exec(content)) !== null) {
      results.push({
        fuente: 'docs/PAQUETE_TIENDA.md',
        id: match[1].trim(),
        nombre: match[2].trim(),
        precio: parseInt(match[3]),
        duracion: parseInt(match[4]),
        tipo: 'plan'
      });
    }
  }
  
  // Otros docs en docs/paquete-codigo/
  const paqueteDir = 'docs/paquete-codigo/';
  if (fs.existsSync(paqueteDir)) {
    const files = fs.readdirSync(paqueteDir).filter(f => f.endsWith('.md'));
    for (const file of files) {
      const content = fs.readFileSync(path.join(paqueteDir, file), 'utf-8');
      // Buscar menciones de precios y duraciones
      const priceRegex = /(?:precio|costo|price|cost).*?\$?(\d+(?:,\d{3})*(?:\.\d{2})?)/gi;
      const durationRegex = /(?:duración|duration|meses?|días?).*?(\d+)/gi;
      
      let priceMatch, durMatch;
      while ((priceMatch = priceRegex.exec(content)) !== null) {
        results.push({
          fuente: `docs/paquete-codigo/${file}`,
          nombre: file,
          precio: parseInt(priceMatch[1].replace(/,/g, '')),
          duracion: 0,
          tipo: 'mencion_precio'
        });
      }
      while ((durMatch = durationRegex.exec(content)) !== null) {
        results.push({
          fuente: `docs/paquete-codigo/${file}`,
          nombre: file,
          precio: 0,
          duracion: parseInt(durMatch[1]),
          tipo: 'mencion_duracion'
        });
      }
    }
  }
  
  return results;
}

// 3. Extraer de server/src/ (catálogo de servicios, créditos)
function extractServerPlans() {
  const results = [];
  
  // Buscar en server/src/routes/ y server/src/lib/
  const serverFiles = execSync('git ls-files "server/src/**/*.ts"', { encoding: 'utf-8' })
    .trim().split('\n')
    .filter(f => f);
  
  for (const file of serverFiles) {
    const content = fs.readFileSync(file, 'utf-8');
    
    // Buscar definiciones de planes/servicios
    const serviceRegex = /(?:serviceId|planId|sku)\s*[=:]\s*['"]([^'"]+)['"]/g;
    const priceRegex = /(?:precio|price|costo|cost)\s*[=:]\s*(\d+)/g;
    const durationRegex = /(?:duración|duration|meses?|days?)\s*[=:]\s*(\d+)/g;
    
    let match;
    while ((match = serviceRegex.exec(content)) !== null) {
      results.push({
        fuente: `server/${file}`,
        id: match[1],
        nombre: match[1],
        precio: 0,
        duracion: 0,
        tipo: 'servicio'
      });
    }
    while ((match = priceRegex.exec(content)) !== null) {
      results.push({
        fuente: `server/${file}`,
        nombre: 'precio_encontrado',
        precio: parseInt(match[1]),
        duracion: 0,
        tipo: 'precio'
      });
    }
    while ((match = durationRegex.exec(content)) !== null) {
      results.push({
        fuente: `server/${file}`,
        nombre: 'duracion_encontrada',
        precio: 0,
        duracion: parseInt(match[1]),
        tipo: 'duracion'
      });
    }
  }
  
  return results;
}

// 4. Comparar y reportar incoherencias
function compareSources() {
  const srcPlans = extractSrcPlans();
  const docsPlans = extractDocsPlans();
  const serverPlans = extractServerPlans();
  
  console.log(`src/: ${srcPlans.length} planes`);
  console.log(`docs/: ${docsPlans.length} referencias`);
  console.log(`server/: ${serverPlans.length} servicios/precios`);
  
  // Agrupar por ID/nombre normalizado
  const allItems = [...srcPlans, ...docsPlans, ...serverPlans];
  
  const byId = {};
  for (const item of allItems) {
    const key = (item.id || item.nombre || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!key) continue;
    if (!byId[key]) byId[key] = [];
    byId[key].push(item);
  }
  
  // Detectar incoherencias
  for (const [key, items] of Object.entries(byId)) {
    if (items.length < 2) continue;
    
    // Verificar precio
    const precios = [...new Set(items.filter(i => i.precio > 0).map(i => i.precio))];
    const duraciones = [...new Set(items.filter(i => i.duracion > 0).map(i => i.duracion))];
    const nombres = [...new Set(items.map(i => i.nombre))];
    
    if (precios.length > 1) {
      allResults.push({
        dato: key,
        valor_en_app: items.find(i => i.fuente.startsWith('src/'))?.precio || 'N/A',
        valor_en_docs: items.find(i => i.fuente.startsWith('docs/'))?.precio || 'N/A',
        valor_en_servidor: items.find(i => i.fuente.startsWith('server/'))?.precio || 'N/A',
        coincide: precios.length === 1 ? 'sí' : 'no',
        archivo_linea: items.map(i => `${i.fuente}:${i.id || i.nombre}`).join('; '),
        confianza: 'alta',
        tipo_incoherencia: 'precio'
      });
    }
    
    if (duraciones.length > 1) {
      allResults.push({
        dato: key,
        valor_en_app: items.find(i => i.fuente.startsWith('src/'))?.duracion || 'N/A',
        valor_en_docs: items.find(i => i.fuente.startsWith('docs/'))?.duracion || 'N/A',
        valor_en_servidor: items.find(i => i.fuente.startsWith('server/'))?.duracion || 'N/A',
        coincide: duraciones.length === 1 ? 'sí' : 'no',
        archivo_linea: items.map(i => `${i.fuente}:${i.id || i.nombre}`).join('; '),
        confianza: 'alta',
        tipo_incoherencia: 'duracion'
      });
    }
    
    if (nombres.length > 1) {
      allResults.push({
        dato: key,
        valor_en_app: items.find(i => i.fuente.startsWith('src/'))?.nombre || 'N/A',
        valor_en_docs: items.find(i => i.fuente.startsWith('docs/'))?.nombre || 'N/A',
        valor_en_servidor: items.find(i => i.fuente.startsWith('server/'))?.nombre || 'N/A',
        coincide: nombres.length === 1 ? 'sí' : 'no',
        archivo_linea: items.map(i => `${i.fuente}:${i.id || i.nombre}`).join('; '),
        confianza: 'media',
        tipo_incoherencia: 'nombre'
      });
    }
  }
}

compareSources();

// Escribir CSV
const csv = ['"dato","valor_en_app","valor_en_docs","valor_en_servidor","coincide","archivo_linea","confianza","tipo_incoherencia"', ...allResults.map(r => 
  `"${r.dato}","${r.valor_en_app}","${r.valor_en_docs}","${r.valor_en_servidor}","${r.coincide}","${r.archivo_linea}","${r.confianza}","${r.tipo_incoherencia}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/H11-COHERENCIA.csv', csv);
console.log(`H11: ${allResults.length} incoherencias encontradas en H11-COHERENCIA.csv`);

// Resumen
const byType = {};
for (const r of allResults) {
  byType[r.tipo_incoherencia] = (byType[r.tipo_incoherencia] || 0) + 1;
}
for (const [type, count] of Object.entries(byType)) {
  console.log(`  ${type}: ${count}`);
}