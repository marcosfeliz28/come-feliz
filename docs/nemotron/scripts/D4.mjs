#!/usr/bin/env node
// D4: Variables de entorno que usa el servidor

import fs from 'fs';

const envContent = fs.readFileSync('server/src/env.ts', 'utf-8');
const lines = envContent.split('\n');

const allResults = [];

// Buscar todas las líneas que parecen propiedades de la interfaz Env
// Formato: nombre?: tipo;  o  nombre: tipo;
const propRegex = /^\s*(\w+)(\?)?:\s*([^;]+);?\s*(\/\/.*)?$/;

// Buscar en todas las líneas del archivo (no solo en la interfaz)
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const trimmed = line.trim();
  
  // Saltar líneas vacías, comentarios solos, imports, exports de funciones, etc.
  if (!trimmed || 
      trimmed.startsWith('//') || 
      trimmed.startsWith('/*') ||
      trimmed.startsWith('import ') ||
      trimmed.startsWith('export ') ||
      trimmed.startsWith('}') ||
      trimmed.startsWith('type ') ||
      trimmed.startsWith('interface ') ||
      trimmed.startsWith('function ') ||
      trimmed.startsWith('const ') ||
      trimmed.startsWith('export default') ||
      trimmed.startsWith('const router') ||
      trimmed.startsWith('.get') ||
      trimmed.startsWith('.post') ||
      trimmed.startsWith('.put') ||
      trimmed.startsWith('.delete') ||
      trimmed.startsWith('.patch') ||
      trimmed.startsWith('admin(') ||
      trimmed.startsWith('panelPage(') ||
      trimmed.startsWith('legacyCoachRoute') ||
      trimmed.startsWith('coachPanelRoute') ||
      trimmed.startsWith('flagPathParts') ||
      trimmed.startsWith('legalPage') ||
      trimmed.startsWith('appName') ||
      trimmed.startsWith('coachName') ||
      trimmed.startsWith('contactEmail') ||
      trimmed.startsWith('whatsappNumber') ||
      trimmed.startsWith('dailyPhotoLimit') ||
      trimmed.startsWith('intVar') ||
      trimmed.startsWith('creditConfig') ||
      trimmed.startsWith('clampedIntVar') ||
      trimmed.startsWith('perIpHourlyLimit') ||
      trimmed.startsWith('claudeTimeoutMs') ||
      trimmed.startsWith('revenueCatTimeoutMs') ||
      trimmed.startsWith('coachCodesEnabled') ||
      trimmed.startsWith('plansEnabled') ||
      trimmed.startsWith('chatEnabled') ||
      trimmed.startsWith('assistantEnabled') ||
      trimmed.startsWith('assistantRequestsPerHour') ||
      trimmed.startsWith('coachMessagesEnabled') ||
      trimmed.startsWith('globalDailyPhotoLimit') ||
      trimmed.startsWith('sandboxDailyPhotoLimit') ||
      trimmed.startsWith('sandboxUserDailyPhotoLimit') ||
      trimmed.startsWith('failedPhotosPerUser') ||
      trimmed.startsWith('parallelPhotosPerUser') ||
      trimmed.startsWith('listVar') ||
      trimmed.startsWith('secret') ||
      trimmed.startsWith('usableTokenSecret') ||
      trimmed.startsWith('DEFAULT_') ||
      trimmed.startsWith('MIN_') ||
      trimmed.startsWith('PLACEHOLDER_')) {
    continue;
  }
  
  const match = trimmed.match(/^(\w+)(\?)?:\s*([^;]+);?\s*(\/\/.*)?$/);
  if (match) {
    const name = match[1];
    const optional = match[2] === '?';
    const type = match[3].replace(/;$/, '').trim();
    const comment = match[4] || '';
    
    // Filtrar solo variables de entorno (no funciones, etc.)
    // Las variables de entorno suelen ser: string, D1Database, KVNamespace, etc.
    if (!type.includes('string') && !type.includes('D1Database') && !type.includes('KVNamespace') && !type.includes('R2Bucket') && !type.includes('DurableObjectNamespace') && !type.includes('Service') && !type.includes('Fetcher')) {
      continue;
    }
    
    // Determinar si es secreto
    const isSecret = optional && (
      name.includes('KEY') || name.includes('SECRET') || name.includes('PASSWORD') || 
      name.includes('TOKEN') || name.includes('PRIVATE') ||
      comment.toLowerCase().includes('secret') ||
      comment.toLowerCase().includes('wrangler secret') ||
      comment.toLowerCase().includes('password')
    );
    
    const isPublic = !isSecret;
    
    // Buscar valor por defecto en comentarios
    let defaultValue = '';
    const commentDefault = comment.match(/Default\s+([^;.]+)/i);
    if (commentDefault) {
      defaultValue = commentDefault[1].trim();
    }
    
    // Buscar en constantes DEFAULT_*
    const defaultConstMatch = envContent.match(new RegExp(`DEFAULT_${name}\\s*=\\s*([^;\\n]+)`));
    if (defaultConstMatch && !defaultValue) {
      defaultValue = defaultConstMatch[1].trim();
    }
    
    // Buscar en funciones intVar/clampedIntVar
    const funcMatch = envContent.match(new RegExp(`env\\.${name}\\s*\\?\\?\\s*["']([^"']+)["']`)) ||
                      envContent.match(new RegExp(`env\\.${name}\\s*\\|\\|\\s*["']([^"']+)["']`)) ||
                      envContent.match(new RegExp(`intVar\\(env\\.${name},\\s*([^)]+)\\)`)) ||
                      envContent.match(new RegExp(`clampedIntVar\\(env\\.${name},\\s*([^,)]+)`));
    if (funcMatch && !defaultValue) {
      defaultValue = funcMatch[1].trim();
    }
    
    allResults.push({
      variable: name,
      tipo: type,
      opcional: optional ? 'sí' : 'no',
      secreta: isSecret ? 'sí' : 'no',
      publica: isSecret ? 'no' : 'sí',
      valor_por_defecto: defaultValue || 'ninguno',
      comentario: comment.replace(/^\/\/\s*/, '').replace(/"/g, '""')
    });
  }
}

// Escribir CSV
const csv = ['"variable","tipo","opcional","secreta","publica","valor_por_defecto","comentario"', ...allResults.map(r => 
  `"${r.variable}","${r.tipo}","${r.opcional}","${r.secreta}","${r.publica}","${r.valor_por_defecto}","${r.comentario}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/D4-ENV.md', csv);
console.log(`D4: ${allResults.length} variables de entorno encontradas`);

// Contar por tipo
const secrets = allResults.filter(r => r.secreta === 'sí').length;
const publics = allResults.filter(r => r.publica === 'sí').length;
const withDefaults = allResults.filter(r => r.valor_por_defecto !== 'ninguno').length;
console.log(`  Secretas: ${secrets}`);
console.log(`  Públicas: ${publics}`);
console.log(`  Con valor por defecto: ${withDefaults}`);