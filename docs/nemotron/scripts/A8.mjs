#!/usr/bin/env node
// A8: npm audit --omit=dev de app, server/ y coach-app/
// Ejecuta npm audit en cada directorio y captura salida cruda + código de salida

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const dirs = [
  { name: 'app', path: '.' },
  { name: 'server', path: 'server' },
  { name: 'coach-app', path: 'coach-app' },
];

const OUTPUT_MD = 'docs/nemotron/A8-AUDIT.md';
const OUTPUT_CSV = 'docs/nemotron/A8-AUDIT.csv';

function runAudit(dir) {
  const fullPath = path.resolve(dir.path);
  if (!fs.existsSync(fullPath)) {
    return { name: dir.name, exists: false, error: 'Directorio no existe' };
  }
  
  const pkgPath = path.join(fullPath, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    return { name: dir.name, exists: false, error: 'No package.json' };
  }
  
  try {
    const output = execSync('npm audit --omit=dev --json', { 
      cwd: fullPath, 
      encoding: 'utf-8',
      timeout: 60000,
      stdio: ['pipe', 'pipe', 'pipe']
    });
    const result = JSON.parse(output);
    return { 
      name: dir.name, 
      exists: true, 
      success: true, 
      exitCode: 0,
      stdout: output,
      vulnerabilities: result.vulnerabilities || {},
      metadata: result.metadata || {}
    };
  } catch (e) {
    // npm audit returns non-zero exit code when vulnerabilities found
    const output = e.stdout?.toString() || '';
    let parsed = null;
    try {
      parsed = JSON.parse(output);
    } catch {}
    return { 
      name: dir.name, 
      exists: true, 
      success: false, 
      exitCode: e.status || 1,
      stdout: output,
      stderr: e.stderr?.toString() || '',
      vulnerabilities: parsed?.vulnerabilities || {},
      metadata: parsed?.metadata || {}
    };
  }
}

function main() {
  console.log('Ejecutando npm audit --omit=dev en app, server, coach-app...\n');
  
  const results = [];
  for (const dir of dirs) {
    console.log(`--- ${dir.name} ---`);
    const result = runAudit(dir);
    results.push(result);
    
    if (!result.exists) {
      console.log(`  NO EXISTE: ${result.error}`);
    } else if (result.success) {
      console.log(`  Exit code: ${result.exitCode} (sin vulnerabilidades)`);
    } else {
      console.log(`  Exit code: ${result.exitCode} (vulnerabilidades encontradas)`);
      if (result.metadata) {
        console.log(`  Vulnerabilidades: ${result.metadata.vulnerabilities?.total || 'N/A'}`);
        console.log(`  Critical: ${result.metadata.vulnerabilities?.critical || 0}`);
        console.log(`  High: ${result.metadata.vulnerabilities?.high || 0}`);
        console.log(`  Moderate: ${result.metadata.vulnerabilities?.moderate || 0}`);
        console.log(`  Low: ${result.metadata.vulnerabilities?.low || 0}`);
      }
    }
    console.log('');
  }
  
  // Escribir CSV
  const csvLines = ['"directorio","existe","exit_code","vulnerabilidades_total","critical","high","moderate","low","tiene_fix_sin_romper_mayor"'];
  for (const r of results) {
    if (!r.exists) {
      csvLines.push(`"${r.name}",false,"${r.error}",,,,,""`);
      continue;
    }
    const meta = r.metadata || {};
    const vulns = meta.vulnerabilities || {};
    const total = vulns.total || 0;
    const critical = vulns.critical || 0;
    const high = vulns.high || 0;
    const moderate = vulns.moderate || 0;
    const low = vulns.low || 0;
    
    // Verificar si hay fixes sin romper versión mayor
    let hasFixWithoutBreaking = 'no verificado';
    if (r.vulnerabilities && typeof r.vulnerabilities === 'object') {
      let hasFix = false;
      for (const [pkg, info] of Object.entries(r.vulnerabilities)) {
        if (info && info.fixAvailable && !info.isDirect) {
          hasFix = true;
          break;
        }
      }
      hasFixWithoutBreaking = hasFix ? 'sí (indirecto)' : 'no';
    }
    
    csvLines.push(`"${r.name}",true,${r.exitCode},${total},${critical},${high},${moderate},${low},"${hasFixWithoutBreaking}"`);
  }
  fs.writeFileSync(OUTPUT_CSV, csvLines.join('\n'));
  console.log(`CSV escrito en ${OUTPUT_CSV}`);
  
  // Escribir Markdown con salida cruda
  let md = '# A8: npm audit --omit=dev\n\n';
  md += `Fecha: ${new Date().toISOString()}\n\n`;
  
  for (const r of results) {
    md += `## ${r.name}\n\n`;
    if (!r.exists) {
      md += `**No existe**: ${r.error}\n\n`;
      continue;
    }
    md += `**Exit code**: ${r.exitCode}\n\n`;
    md += `**Metadata**:\n\`\`\`json\n${JSON.stringify(r.metadata, null, 2)}\n\`\`\`\n\n`;
    md += `**Salida cruda (primeras 100 líneas)**:\n\`\`\`\n${r.stdout.split('\n').slice(0, 100).join('\n')}\n\`\`\`\n\n`;
    if (r.stderr) {
      md += `**Stderr**:\n\`\`\`\n${r.stderr}\n\`\`\`\n\n`;
    }
  }
  
  fs.writeFileSync(OUTPUT_MD, md);
  console.log(`Markdown escrito en ${OUTPUT_MD}`);
}

main();