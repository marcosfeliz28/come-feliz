#!/usr/bin/env node
// A8: npm audit --omit=dev en app, server, coach-app

import { execSync } from 'child_process';
import fs from 'fs';

const dirs = ['.', 'server', 'coach-app'];
const allResults = [];

for (const dir of dirs) {
  console.log(`Auditando ${dir}...`);
  try {
    const output = execSync('npm audit --omit=dev --json', { 
      encoding: 'utf-8', 
      cwd: dir,
      timeout: 120000 
    });
    const data = JSON.parse(output);
    const vulns = data.vulnerabilities || {};
    
    let count = 0;
    for (const [name, info] of Object.entries(vulns)) {
      count++;
      allResults.push({
        proyecto: dir === '.' ? 'app' : dir,
        paquete: name,
        severidad: info.severity || 'unknown',
        titulo: info.title || '',
        cve: info.cves?.join(', ') || 'N/A',
        cwe: info.cwe || 'N/A',
        fix_disponible: info.fixAvailable ? 'sí' : 'no',
        via: Array.isArray(info.via) ? info.via.filter(v => typeof v === 'string').join(', ') : 'N/A'
      });
    }
    
    console.log(`  ${dir}: ${count} vulnerabilidades`);
  } catch (e) {
    // npm audit returns non-zero exit code when vulnerabilities found
    try {
      const output = e.stdout?.toString() || '';
      const data = JSON.parse(output);
      const vulns = data.vulnerabilities || {};
      
      let count = 0;
      for (const [name, info] of Object.entries(vulns)) {
        count++;
        allResults.push({
          proyecto: dir === '.' ? 'app' : dir,
          paquete: name,
          severidad: info.severity || 'unknown',
          titulo: info.title || '',
          cve: info.cves?.join(', ') || 'N/A',
          cwe: info.cwe || 'N/A',
          fix_disponible: info.fixAvailable ? 'sí' : 'no',
          via: Array.isArray(info.via) ? info.via.filter(v => typeof v === 'string').join(', ') : 'N/A'
        });
      }
      console.log(`  ${dir}: ${count} vulnerabilidades (exit code ${e.status})`);
    } catch (parseError) {
      console.log(`  ${dir}: Error parseando - ${e.message}`);
    }
  }
}

// Escribir CSV
const csv = ['"proyecto","paquete","severidad","titulo","cve","cwe","fix_disponible","via"', ...allResults.map(r => 
  `"${r.proyecto}","${r.paquete}","${r.severidad}","${r.titulo.replace(/"/g, '""')}","${r.cve}","${r.cwe}","${r.fix_disponible}","${r.via.replace(/"/g, '""')}"`
)].join('\n');
fs.writeFileSync('docs/nemotron/A8-AUDIT.md', csv);
console.log(`\nA8: Total ${allResults.length} vulnerabilidades encontradas`);

// Contar por severidad
const bySeverity = {};
for (const r of allResults) {
  bySeverity[r.severidad] = (bySeverity[r.severidad] || 0) + 1;
}
for (const [sev, count] of Object.entries(bySeverity)) {
  console.log(`  ${sev}: ${count}`);
}

// Contar por proyecto
const byProject = {};
for (const r of allResults) {
  byProject[r.proyecto] = (byProject[r.proyecto] || 0) + 1;
}
for (const [proj, count] of Object.entries(byProject)) {
  console.log(`  ${proj}: ${count}`);
}