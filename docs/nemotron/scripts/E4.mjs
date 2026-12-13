#!/usr/bin/env node
// E4: MAPA-PANTALLAS.csv - solo las pantallas de src/app (70 pantallas)

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// Obtener archivos de pantallas en src/app
const screenFiles = execSync('git ls-files "src/app/**/*.tsx"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('__tests__') && !f.includes('_layout.tsx') && !f.includes('.d.ts'));

const allResults = [];

for (const file of screenFiles) {
  const content = fs.readFileSync(file, 'utf-8');
  
  // Obtener la ruta de la app (basado en la estructura de Expo Router)
  // src/app/... -> ruta de la app
  const appRoute = file
    .replace('src/app', '')
    .replace('.tsx', '')
    .replace(/index$/, '')
    .replace(/\\(.)/g, '/$1'); // Normalizar separadores
  
  // Leer el archivo para extraer título y componentes principales
  const lines = content.split('\n');
  let title = '';
  let mainComponents = [];
  
  // Buscar título (heading o title export)
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('export default function') || trimmed.startsWith('export default const')) {
      const match = trimmed.match(/export default (?:function|const)\s+(\w+)/);
      if (match) {
        title = match[1];
      }
    }
    // Buscar títulos en JSX
    if (trimmed.includes('<Title') || trimmed.includes('title=')) {
      const match = trimmed.match(/title=['"]([^'"]+)['"]/);
      if (match) {
        title = match[1];
      }
    }
  }
  
  // Si no hay título, usar el nombre del archivo
  if (!title) {
    title = path.basename(file, '.tsx');
  }
  
  // Buscar componentes principales usados (imports y JSX)
  const importRegex = /import\s+(?:\w+|\{[\s\S]*?\})\s+from\s+['"]([^'"]+)['"]/g;
  const imports = [];
  let match;
  while ((match = importRegex.exec(content)) !== null) {
    imports.push(match[1]);
  }
  
  // Filtrar componentes locales (empiezan con ./ o ../ o @/)
  const localImports = imports.filter(i => i.startsWith('.') || i.startsWith('@/')).slice(0, 10);
  
  // Buscar archivo de prueba correspondiente
  let testFile = 'sin prueba';
  const testFiles = execSync('git ls-files "src/**/*.test.tsx" "src/**/*.test.ts"', { encoding: 'utf-8' })
    .trim().split('\n')
    .filter(f => f);
  
  const screenName = path.basename(file, '.tsx').toLowerCase();
  for (const tf of testFiles) {
    const tfName = path.basename(tf, '.test.tsx').toLowerCase().replace('.test', '');
    if (tfName.includes(screenName) || screenName.includes(tfName)) {
      testFile = tf;
      break;
    }
  }
  
  // Descripción de lo que muestra la pantalla (1 línea)
  const description = `${title}: ${localImports.length > 0 ? 'Usa ' + localImports.slice(0, 3).join(', ') : 'Pantalla base'}`;
  
  allResults.push({
    ruta_app: appRoute || '/',
    archivo: file,
    que_muestra: description.substring(0, 200),
    archivo_prueba: testFile
  });
}

// Escribir CSV
const csv = ['"ruta_app","archivo","que_muestra","archivo_prueba"', ...allResults.map(r => 
  `"${r.ruta_app}","${r.archivo}","${r.que_muestra}","${r.archivo_prueba}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/MAPA-PANTALLAS.csv', csv);
console.log(`E4: ${allResults.length} pantallas mapeadas`);