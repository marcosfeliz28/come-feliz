#!/usr/bin/env node
// B4: Paridad locales/es vs locales/en

import { execSync } from 'child_process';
import fs from 'fs';

// Leer y parsear archivos de locales (exportan const es/en)
function loadLocale(file) {
  try {
    const content = fs.readFileSync(file, 'utf-8');
    // Extraer el objeto exportado usando regex
    // Busca: export const es = { ... }
    const match = content.match(/export const \w+\s*=\s*(\{[\s\S]*\});?\s*$/m);
    if (match) {
      // Evaluar el objeto de forma segura
      const objStr = match[1];
      // Usar Function constructor para evaluar de forma segura
      return new Function('return ' + objStr)();
    }
    return {};
  } catch (e) {
    console.error(`Error loading ${file}:`, e.message);
    return {};
  }
}

const esLocale = loadLocale('src/i18n/es.ts');
const enLocale = loadLocale('src/i18n/en.ts');

function flatten(obj, prefix = '') {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      Object.assign(result, flatten(value, newKey));
    } else {
      result[newKey] = value;
    }
  }
  return result;
}

const esFlat = flatten(esLocale);
const enFlat = flatten(enLocale);

const esKeys = new Set(Object.keys(esFlat));
const enKeys = new Set(Object.keys(enFlat));

// Claves que faltan en cada lado
const missingInEn = [...esKeys].filter(k => !enKeys.has(k));
const missingInEs = [...enKeys].filter(k => !esKeys.has(k));

// Claves con el mismo texto en ambos idiomas (posible sin traducir)
const sameText = [];
for (const key of esKeys) {
  if (enKeys.has(key) && esFlat[key] === enFlat[key]) {
    sameText.push({ clave: key, texto: String(esFlat[key]).substring(0, 200) });
  }
}

const allResults = [];

// Claves faltantes en EN
for (const key of missingInEn) {
  allResults.push({
    tipo: 'falta_en_en',
    clave: key,
    texto_es: String(esFlat[key]).substring(0, 200),
    texto_en: ''
  });
}

// Claves faltantes en ES
for (const key of missingInEs) {
  allResults.push({
    tipo: 'falta_en_es',
    clave: key,
    texto_es: '',
    texto_en: String(enFlat[key]).substring(0, 200)
  });
}

// Mismo texto en ambos (posible sin traducir)
for (const item of sameText) {
  allResults.push({
    tipo: 'mismo_texto',
    clave: item.clave,
    texto_es: item.texto,
    texto_en: item.texto
  });
}

// Escribir CSV
const csv = ['"tipo","clave","texto_es","texto_en"', ...allResults.map(r => 
  `"${r.tipo}","${r.clave}","${r.texto_es.replace(/"/g, '""')}","${r.texto_en.replace(/"/g, '""')}""`
)].join('\n');
fs.writeFileSync('docs/nemotron/B4-I18N.csv', csv);
console.log(`B4: ${missingInEn.length} claves faltantes en EN, ${missingInEs.length} claves faltantes en ES, ${sameText.length} con mismo texto`);