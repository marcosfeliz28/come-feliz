#!/usr/bin/env node
// A7: Correr npx jest 3 veces y analizar suites más lentas

import { execSync } from 'child_process';
import fs from 'fs';

function runJest(runNumber) {
  console.log(`Ejecutando corrida ${runNumber}/3...`);
  try {
    const output = execSync('npx jest --ci --maxWorkers=50% --json 2>&1', { 
      encoding: 'utf-8', 
      timeout: 600000,
      maxBuffer: 20 * 1024 * 1024
    });
    
    // Extraer el JSON completo que contiene testResults
    const testResultsIdx = output.indexOf('testResults');
    if (testResultsIdx === -1) {
      throw new Error('testResults no encontrado en la salida');
    }
    
    // Encontrar el inicio del objeto JSON principal
    let depth = 0;
    let start = -1;
    for (let i = testResultsIdx; i >= 0; i--) {
      const ch = output[i];
      if (ch === '}') depth++;
      else if (ch === '{') {
        depth--;
        if (depth < 0) {
          const jsonStr = output.substring(i);
          const data = JSON.parse(output.substring(i));
          if (data.testResults) {
            return extractSuiteTimes(data);
          }
        }
      }
    }
    throw new Error('No se pudo extraer JSON válido con testResults');
  } catch (e) {
    console.error(`Error en corrida ${runNumber}:`, e.message);
    return null;
  }
}

function extractSuiteTimes(data) {
  const suiteTimes = {};
  if (!data.testResults) return {};
  
  for (const testResult of data.testResults) {
    const suiteName = testResult.name;
    const duration = testResult.endTime - testResult.startTime;
    if (!suiteTimes[suiteName] || duration > suiteTimes[suiteName]) {
      suiteTimes[suiteName] = duration;
    }
  }
  return suiteTimes;
}

const runs = [];
for (let i = 1; i <= 3; i++) {
  const result = runJest(i);
  if (result) {
    runs.push(result);
  }
}

if (runs.length < 2) {
  console.error('No se pudieron completar suficientes corridas');
  process.exit(1);
}

// Calcular variación entre corridas
const allSuites = new Set();
for (const run of runs) {
  for (const suite of Object.keys(run)) {
    allSuites.add(suite);
  }
}

const results = [];
for (const suite of allSuites) {
  const times = runs.map(r => r[suite] || 0).filter(t => t > 0);
  if (times.length < 2) continue;
  
  const max = Math.max(...times);
  const min = Math.min(...times);
  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  const variation = min > 0 ? ((max - min) / min) * 100 : 0;
  
  results.push({
    suite,
    corrida1_ms: runs[0][suite] || 0,
    corrida2_ms: runs[1][suite] || 0,
    corrida3_ms: runs[2] ? runs[2][suite] : 0,
    max_ms: max,
    min_ms: min,
    promedio_ms: Math.round(avg),
    variacion_pct: Math.round(variation)
  });
}

// Ordenar por tiempo promedio descendente
results.sort((a, b) => b.promedio_ms - a.promedio_ms);

// Top 20 más lentas
const top20 = results.slice(0, 20);

// Escribir CSV
const csv = ['"suite","corrida1_ms","corrida2_ms","corrida3_ms","promedio_ms","variacion_pct"', ...top20.map(r => 
  `"${r.suite}",${r.corrida1_ms},${r.corrida2_ms},${r.corrida3_ms},${r.promedio_ms},${r.variacion_pct}`
)].join('\n');
fs.writeFileSync('docs/nemotron/A7-LENTAS.csv', csv);

// Escribir MD
let md = '# A7: 20 suites de test más lentas\n\n';
md += `Ejecutado: ${new Date().toISOString()}\n\n`;
md += '| Suite | Corrida 1 (ms) | Corrida 2 (ms) | Corrida 3 (ms) | Promedio (ms) | Variación (%) |\n';
md += '|-------|----------------|----------------|----------------|---------------|---------------|\n';
for (const r of top20) {
  md += `| ${r.suite} | ${r.corrida1_ms} | ${r.corrida2_ms} | ${r.corrida3_ms} | ${r.promedio_ms} | ${r.variacion_pct} |\n`;
}
md += '\n## Suites con variación > 50%\n\n';
const highVar = results.filter(r => r.variacion_pct > 50);
if (highVar.length > 0) {
  md += '| Suite | Variación (%) |\n';
  md += '|-------|---------------|\n';
  for (const r of highVar) {
    md += `| ${r.suite} | ${r.variacion_pct} |\n`;
  }
} else {
  md += 'Ninguna suite tiene variación > 50% entre corridas.\n';
}
fs.writeFileSync('docs/nemotron/A7-LENTAS.md', md);

console.log(`A7: ${top20.length} suites en top 20, ${highVar.length} con variación > 50%`);