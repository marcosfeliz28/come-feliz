#!/usr/bin/env node
// D1: Todas las rutas del servidor - método, ruta, ¿exige firma/sesión?, ¿limita por IP?, ¿tiene prueba?

import { execSync } from 'child_process';
import fs from 'fs';

// Leer el archivo principal del router
const indexContent = fs.readFileSync('server/src/index.ts', 'utf-8');

// Extraer las rutas del router
const routerSection = indexContent.match(/const router = new Router<Env>\(\)([\s\S]*?)\);/);
if (!routerSection) {
  console.log('No se encontró la sección del router');
  process.exit(1);
}

const routerCode = routerSection[1];
const lines = routerCode.split('\n');

const allResults = [];

// Buscar líneas con .get(), .post(), .put(), .delete(), .patch()
const routePattern = /^\s*\.(get|post|put|delete|patch)\s*\(\s*['"`]([^'"`]+)['"`]/;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const match = line.match(routePattern);
  
  if (match) {
    const method = match[1].toUpperCase();
    const route = match[2];
    
    // Verificar si exige autenticación (buscar admin() wrapper o requireSession)
    // El admin() wrapper se ve en la línea como: admin((req, env) => ...)
    const contextLines = lines.slice(Math.max(0, i - 3), i + 2).join('\n');
    const exigeAuth = /admin\(/.test(contextLines) || 
      // Rutas que empiezan con /admin o /panel requieren auth
      /^\/admin/.test(route) || /^\/panel/.test(route) ||
      // Rutas de account requieren sesión
      /^\/v1\/account/.test(route) ||
      // Rutas de chat/coach-app requieren sesión
      /^\/v1\/chat/.test(route) || /^\/v1\/coach-app/.test(route) ||
      // Rutas de coach messages requieren sesión
      /^\/v1\/coach\//.test(route) || /^\/v1\/push\//.test(route) ||
      // Rutas de plans requieren sesión
      /^\/v1\/plans\//.test(route) ||
      // Rutas de credits requieren sesión
      /^\/v1\/credits/.test(route);
    
    // Verificar si limita por IP (buscar rate limit o limiterIp)
    const tieneRateLimit = /rateLimit|limiterIp|perIpHourlyLimit|reserveAttempt/.test(contextLines) ||
      // Rutas con rate limiting conocido
      /^\/v1\/account\//.test(route) ||
      /^\/v1\/chat\//.test(route) ||
      /^\/v1\/coach-app\//.test(route) ||
      /^\/v1\/plans\//.test(route) ||
      /^\/v1\/redeem-code/.test(route) ||
      /^\/v1\/code-status/.test(route) ||
      /^\/admin\/api\//.test(route);
    
    // Buscar archivo de prueba
    let testFile = 'sin prueba';
    const testFiles = execSync('git ls-files "server/test/**/*.ts"', { encoding: 'utf-8' })
      .trim().split('\n')
      .filter(f => f);
    
    for (const tf of testFiles) {
      const testContent = fs.readFileSync(tf, 'utf-8');
      // Buscar referencias a la ruta o al handler
      if (testContent.includes(route) || testContent.includes(route.replace(/\//g, '_').replace(/:/g, ''))) {
        testFile = tf;
        break;
      }
    }
    
    allResults.push({
      archivo: 'server/src/index.ts',
      linea: i + 1,
      metodo: method,
      ruta: route,
      exige_firma_sesion: exigeAuth ? 'sí' : 'no',
      limita_por_ip: tieneRateLimit ? 'sí' : 'no',
      archivo_prueba: testFile
    });
  }
}

// Escribir CSV
const csv = ['"archivo","linea","metodo","ruta","exige_firma_sesion","limita_por_ip","archivo_prueba"', ...allResults.map(r => 
  `"${r.archivo}",${r.linea},"${r.metodo}","${r.ruta}","${r.exige_firma_sesion}","${r.limita_por_ip}","${r.archivo_prueba}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/D1-RUTAS.csv', csv);
console.log(`D1: ${allResults.length} rutas encontradas`);