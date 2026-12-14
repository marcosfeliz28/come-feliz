#!/usr/bin/env node
// E3: GUIA-NUEVO-COLABORADOR.md - comandos probados

import fs from 'fs';
import path from 'path';

const OUTPUT_MD = 'docs/GUIA-NUEVO-COLABORADOR.md';
const OUTPUT_CSV = 'docs/nemotron/E3-GUIA-VERIFICACION.csv';

function runCommand(cmd) {
  try {
    const { execSync } = require('child_process');
    const output = execSync(cmd, { encoding: 'utf-8', timeout: 180000, stdio: 'pipe', cwd: process.cwd() });
    return { success: true, output: output.trim(), exitCode: 0 };
  } catch (e) {
    return { success: false, output: (e.stdout || e.message || '').toString().trim(), exitCode: e.status || 1 };
  }
}

function main() {
  const commands = [
    { name: 'Clonar repo', cmd: 'git clone https://github.com/marcosfeliz28/come-feliz.git', skip: true },
    { name: 'Instalar deps', cmd: 'npm ci --ignore-scripts', skip: false },
    { name: 'TypeScript check', cmd: 'npx tsc --noEmit', skip: false },
    { name: 'Jest tests', cmd: 'CI=true npx jest --passWithNoTests', skip: false },
    { name: 'Verify QA config', cmd: 'npm run verify:qa-config', skip: false },
    { name: 'Verify Store', cmd: 'npm run verify:store', skip: false },
    { name: 'ESLint', cmd: 'npx eslint src --ext .ts,.tsx', skip: false },
  ];
  
  const results = [];
  
  for (const c of commands) {
    if (c.skip) {
      results.push({ comando: c.name, cmd: c.cmd, ok: 'N/A (manual)', salida: 'Requiere ejecución manual' });
      continue;
    }
    console.log(`Ejecutando: ${c.name}...`);
    const result = runCommand(c.cmd);
    results.push({ 
      comando: c.name, 
      cmd: c.cmd, 
      ok: result.success ? 'SÍ' : 'NO', 
      salida: result.output.substring(0, 500) 
    });
    console.log(`  ${result.success ? '✓' : '✗'} ${c.name}`);
  }
  
  // Generar Markdown
  let md = '# Guía para Nuevo Colaborador\n\n';
  md += `Generado: ${new Date().toISOString()}\n\n`;
  md += '## Pasos para empezar\n\n';
  md += '1. Clona el repo: `git clone https://github.com/marcosfeliz28/come-feliz.git`\n';
  md += '2. Cambia a la rama de trabajo: `git checkout nemotron/trabajo-1`\n';
  md += '3. Instala dependencias: `npm ci --ignore-scripts`\n';
  md += '4. Verifica que todo compila: `npx tsc --noEmit`\n';
  md += '5. Corre tests: `CI=true npx jest`\n';
  md += '6. Verifica config QA y Store: `npm run verify:qa-config && npm run verify:store`\n\n';
  
  md += '## Estructura mínima\n\n';
  md += '- `src/app/` — Rutas de la app (Expo Router)\n';
  md += '- `src/components/` — Componentes UI\n';
  md += '- `src/lib/` — Lógica de negocio, utilidades\n';
  md += '- `src/data/` — Datos estáticos (alimentos, ejercicios, suplementos)\n';
  md += '- `src/theme/` — Temas, colores, tipografía\n';
  md += '- `server/` — Cloudflare Worker + D1\n';
  md += '- `docs/` — Documentación, auditorías, encargos\n\n';
  
  md += '## Reglas de NO TOCAR\n\n';
  md += '- `src/components/typography.tsx` y sus tests\n';
  md += '- Barra de abajo \"5 + Más\" (`src/components/GlobalBottomNav.tsx`)\n';
  md += '- `assets/store`, `assets/ui/qa` (evidencia)\n';
  md += '- Claves, tokens, contraseñas\n';
  md += '- No desplegar, no publicar, no gastar créditos\n\n';
  
  md += '## Comandos probados\n\n';
  md += '| Comando | OK | Salida |\n';
  md += '|---------|-----|--------|\n';
  for (const r of results) {
    const salida = r.salida.replace(/\|/g, '\\|').replace(/\n/g, '<br>');
    md += `| ${r.comando} | ${r.ok} | ${salida} |\n`;
  }
  
  fs.writeFileSync(OUTPUT_MD, md);
  console.log(`Markdown escrito en ${OUTPUT_MD}`);
  
  // CSV verificación
  const csvLines = ['"comando","cmd","ok","salida"'];
  for (const r of results) {
    csvLines.push(`"${r.comando}","${r.cmd}","${r.ok}","${r.salida.replace(/"/g, '""').substring(0, 500)}"`);
  }
  fs.writeFileSync(OUTPUT_CSV, csvLines.join('\n'));
  console.log(`CSV verificación escrito en ${OUTPUT_CSV}`);
}

main();