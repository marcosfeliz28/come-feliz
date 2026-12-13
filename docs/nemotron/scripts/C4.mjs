#!/usr/bin/env node
// C4: Referencias rotas - imágenes o archivos citados por require()/JSON que no existen en disco

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const allResults = [];

// Obtener todos los archivos TypeScript/JavaScript/JSON del proyecto (excluyendo node_modules, tests, etc.)
// Excluir archivos de assets que son manifiestos/configuración/QA, no código de la app
const codeFiles = execSync('git ls-files "src/**/*.ts" "src/**/*.tsx" "src/**/*.js" "src/**/*.json"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('node_modules') && !f.includes('__tests__') && !f.includes('.d.ts'));

console.log(`Analizando ${codeFiles.length} archivos de código...`);

// Regex para encontrar require() con rutas relativas a assets (imágenes, videos, fuentes)
const assetExtensions = '(?:png|jpg|jpeg|webp|gif|svg|mp4|mov|mp3|wav|ttf|otf|woff|woff2)';
const requireRegex = new RegExp(`require\\(['"](\\.[^'"]*\\.${assetExtensions})['"]\\)`, 'g');

// Regex para encontrar import con rutas relativas a assets
const importRegex = new RegExp(`from\\s+['"](\\.[^'"]*\\.${assetExtensions})['"]`, 'g');

// Regex para encontrar asset paths en JSON
const jsonAssetRegex = /["']([^"']*\.(?:png|jpg|jpeg|webp|gif|svg|mp4|mov|mp3|wav|ttf|otf))["']/g;

for (const file of codeFiles) {
  let content;
  try {
    content = fs.readFileSync(file, 'utf-8');
  } catch (e) {
    continue;
  }
  
  const lines = content.split('\n');
  
  // Buscar require() en archivos .ts/.tsx/.js
  if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js')) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      let match;
      
      while ((match = requireRegex.exec(line)) !== null) {
        const importPath = match[1];
        // Resolver la ruta relativa
        const baseDir = path.dirname(file);
        const fullPath = path.resolve(baseDir, importPath);
        
        // Verificar si el archivo existe (con o sin extensión)
        let exists = fs.existsSync(fullPath);
        if (!exists) {
          // Probar con extensiones comunes
          for (const ext of ['', '.ts', '.tsx', '.js', '.json', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg']) {
            if (fs.existsSync(fullPath + ext)) {
              exists = true;
              break;
            }
          }
        }
        
        if (!exists) {
          allResults.push({
            archivo: file,
            fila: i + 1,
            campo: 'require',
            problema: 'referencia_rota',
            valor: importPath,
            detalle: `require("${importPath}") no resuelve a un archivo existente`
          });
        }
      }
    }
  }
  
  // Buscar assets en archivos JSON
  if (file.endsWith('.json')) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      let match;
      
      while ((match = jsonAssetRegex.exec(line)) !== null) {
        const assetPath = match[1];
        // En JSON, las rutas suelen ser relativas al root o a assets
        // Probar varias ubicaciones
        const possiblePaths = [
          assetPath,
          path.join('src', assetPath),
          path.join('assets', assetPath),
          path.join('src', 'assets', assetPath)
        ];
        
        let exists = false;
        for (const p of possiblePaths) {
          if (fs.existsSync(p)) {
            exists = true;
            break;
          }
        }
        
        if (!exists) {
          allResults.push({
            archivo: file,
            fila: i + 1,
            campo: 'asset',
            problema: 'referencia_rota',
            valor: assetPath,
            detalle: `Asset "${assetPath}" no encontrado en disco`
          });
        }
      }
    }
  }
}

// También verificar exerciseImages.ts y exerciseMediaBundled.ts específicamente
const exerciseImageFiles = [
  'src/data/exerciseImages.ts',
  'src/data/exerciseMediaBundled.ts'
];

for (const file of exerciseImageFiles) {
  if (!fs.existsSync(file)) continue;
  
  const content = fs.readFileSync(file, 'utf-8');
  const lines = content.split('\n');
  
  // Buscar require() con rutas de assets
  const assetRequireRegex = /require\(['"]([^'"]+\.(?:webp|jpg|jpeg|png|gif|mp4|mov))['"]\)/g;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let match;
    
    while ((match = assetRequireRegex.exec(line)) !== null) {
      const assetPath = match[1];
      const baseDir = path.dirname(file);
      const fullPath = path.resolve(baseDir, assetPath);
      
      if (!fs.existsSync(fullPath)) {
        allResults.push({
          archivo: file,
          fila: i + 1,
          campo: 'require',
          problema: 'asset_no_encontrado',
          valor: assetPath,
          detalle: `Asset "${assetPath}" referenciado pero no existe en disco`
        });
      }
    }
  }
}

// Escribir CSV
const csv = ['"archivo","fila","campo","problema","valor","detalle"', ...allResults.map(r => 
  `"${r.archivo}",${r.fila},"${r.campo}","${r.problema}","${r.valor}","${r.detalle.replace(/"/g, '""')}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/C4-REFERENCIAS-ROTAS.csv', csv);
console.log(`C4: ${allResults.length} referencias rotas encontradas`);