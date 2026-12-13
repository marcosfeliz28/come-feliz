#!/usr/bin/env node
// A8: npm audit --omit=dev de app, server/ y coach-app/

import { execSync } from 'child_process';
import fs from 'fs';

function runAudit(dir) {
  console.log(`Ejecutando npm audit en ${dir}...`);
  try {
    const output = execSync('npm audit --omit=dev --json 2>&1', { 
      encoding: 'utf-8', 
      timeout: 120000,
      cwd: dir,
      maxBuffer: 10 * 1024 * 1024
    });
    
    // Extraer JSON
    const jsonStart = output.indexOf('{');
    const jsonEnd = output.lastIndexOf('}');
    if (jsonStart === -1 || jsonEnd === -1) {
      throw new Error('No se encontró JSON en la salida');
    }
    const jsonStr = output.substring(jsonStart, jsonEnd + 1);
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error(`Error en ${dir}:`, e.message);
    return null;
  }
}

const dirs = [
  { name: 'app', path: '.' },
  { name: 'server', path: 'server' },
  { name: 'coach-app', path: 'coach-app' }
];

const allResults = [];

for (const dir of dirs) {
  const audit = runAudit(dir.path);
  if (!audit || !audit.vulnerabilities) {
    console.log(`No vulnerabilities found in ${dir.name}`);
    continue;
  }
  
  for (const [pkgName, vuln] of Object.entries(audit.vulnerabilities)) {
    const severity = vuln.severity || 'unknown';
    const title = vuln.title || '';
    const url = vuln.url || '';
    const fixAvailable = vuln.fixAvailable ? 'sí' : 'no';
    const via = vuln.via?.map(v => typeof v === 'string' ? v : v.title).join('; ') || '';
    
    allResults.push({
      ambito: dir.name,
      paquete: pkgName,
      severidad: severity,
      titulo: title,
      fix_disponible: fixAvailable,
      via: via,
      url: url
    });
  }
}

// Escribir CSV
const csv = ['"ambito","paquete","severidad","titulo","fix_disponible","via","url"', ...allResults.map(r => 
  `"${r.ambito}","${r.paquete}","${r.severidad}","${r.titulo.replace(/"/g, '""')}","${r.fix_disponible}","${r.via.replace(/"/g, '""')}","${r.url}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/A8-AUDIT.csv', csv);

// Escribir MD
let md = '# A8: Auditoría npm (omit=dev)\n\n';
md += `Ejecutado: ${new Date().toISOString()}\n\n`;
md += '## Resumen por ámbito\n\n';
const byScope = {};
for (const r of allResults) {
  if (!byScope[r.ambito]) byScope[r.ambito] = { critical: 0, high: 0, moderate: 0, low: 0, total: 0 };
  byScope[r.ambito][r.severidad.toLowerCase()]++;
  byScope[r.ambito].total++;
}
for (const [scope, counts] of Object.entries(byScope)) {
  md += `- **${scope}**: ${counts.total} total (critical: ${counts.critical}, high: ${counts.high}, moderate: ${counts.moderate}, low: ${counts.low})\n`;
}
md += '\n## Detalle de vulnerabilidades\n\n';
md += '| Ámbito | Paquete | Severidad | Título | Fix disponible | Vía | URL |\n';
md += '|--------|---------|-----------|--------|----------------|-----|-----|\n';
for (const r of allResults) {
  md += `| ${r.ambito} | ${r.paquete} | ${r.severidad} | ${r.titulo} | ${r.fix_disponible} | ${r.via} | ${r.url} |\n`;
}
fs.writeFileSync('docs/nemotron/A8-AUDIT.md', md);

console.log(`A8: ${allResults.length} vulnerabilidades encontradas en total`);