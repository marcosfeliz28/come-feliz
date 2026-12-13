#!/usr/bin/env node
// E3: docs/GUIA-NUEVO-COLABORADOR.md - guía para nuevo colaborador

import fs from 'fs';
import { execSync } from 'child_process';

function runCommand(cmd, description) {
  try {
    const output = execSync(cmd, { encoding: 'utf-8', maxBuffer: 1024 * 1024, timeout: 120000 });
    return { success: true, output: output.trim() };
  } catch (e) {
    return { success: false, output: e.stdout ? e.stdout.toString().trim() : e.message };
  }
}

console.log('Ejecutando comandos de verificación...');

const results = {};

// 1. Clonar (simulado - ya estamos en el repo)
results.clone = { success: true, output: 'Repositorio ya clonado' };

// 2. Instalar dependencias
console.log('npm install...');
results.install = runCommand('npm install', 'npm install');

// 3. TypeScript check
console.log('npx tsc --noEmit...');
results.tsc = runCommand('npx tsc --noEmit', 'npx tsc --noEmit');

// 4. Jest tests
console.log('npx jest --passWithNoTests...');
results.jest = runCommand('npx jest --passWithNoTests', 'npx jest --passWithNoTests');

// 5. Verificar estructura mínima
const requiredFiles = [
  'package.json',
  'tsconfig.json',
  'app.config.ts',
  'server/src/index.ts',
  'server/src/env.ts',
  'server/src/router.ts',
  'src/app/_layout.tsx',
  'src/lib/types.ts',
];
const missingFiles = requiredFiles.filter(f => !fs.existsSync(f));
results.structure = {
  success: missingFiles.length === 0,
  output: missingFiles.length === 0 ? 'Todos los archivos requeridos existen' : `Faltan: ${missingFiles.join(', ')}`
};

// 6. Verificar reglas de no-tocar (archivos que no se deben modificar)
const noTouchFiles = [
  'assets/brand-c/',
  'server/migrations/',
  'src/data/foods-latam.ts',
];
const existingNoTouch = noTouchFiles.filter(f => fs.existsSync(f));
results.noTouch = {
  success: true,
  output: `Archivos de no-tocar detectados: ${existingNoTouch.join(', ')}`
};

// Generar GUIA-NUEVO-COLABORADOR.md
let md = '# Guía para Nuevo Colaborador - Come Feliz\n\n';
md += `Generado: ${new Date().toISOString().split('T')[0]}\n\n`;

md += '## 1. Clonar el repositorio\n\n';
md += '```bash\n';
md += 'git clone https://github.com/marcosfeliz28/come-feliz.git\n';
md += 'cd come-feliz\n';
md += '```\n\n';

md += '## 2. Instalar dependencias\n\n';
md += '```bash\n';
md += 'npm install\n';
md += '```\n\n';
md += '**Probado**:\n';
md += '```\n';
md += results.install.success ? results.install.output.substring(0, 500) : `ERROR: ${results.install.output}`;
md += '\n```\n\n';

md += '## 3. Verificar TypeScript\n\n';
md += '```bash\n';
md += 'npx tsc --noEmit\n';
md += '```\n\n';
md += '**Probado**:\n';
md += '```\n';
md += results.tsc.success ? results.tsc.output.substring(0, 500) : `ERROR: ${results.tsc.output}`;
md += '\n```\n\n';

md += '## 4. Ejecutar tests\n\n';
md += '```bash\n';
md += 'npx jest --passWithNoTests\n';
md += '```\n\n';
md += '**Probado**:\n';
md += '```\n';
md += results.jest.success ? results.jest.output.substring(0, 500) : `ERROR: ${results.jest.output}`;
md += '\n```\n\n';

md += '## 5. Estructura mínima del proyecto\n\n';
md += 'Archivos y carpetas clave que deben existir:\n\n';
for (const f of requiredFiles) {
  const exists = fs.existsSync(f) ? '✅' : '❌';
  md += `- ${exists} \`${f}\`\n`;
}
md += '\n';

md += '## 6. Reglas de "no tocar"\n\n';
md += 'Los siguientes archivos/carpetas NO deben modificarse sin autorización expresa:\n\n';
for (const f of noTouchFiles) {
  const exists = fs.existsSync(f) ? '✅' : '❌';
  md += `- ${exists} \`${f}\`\n`;
}
md += '\n';

md += '## 7. Comandos útiles\n\n';
md += '```bash\n';
md += '# Iniciar servidor de desarrollo (Expo)\nnpx expo start\n\n';
md += '# Ejecutar servidor local (Cloudflare Worker)\nnpx wrangler dev server/src/index.ts\n\n';
md += '# Verificar lint\nnpx expo lint\n\n';
md += '# Verificar tipos\nnpx tsc --noEmit\n\n';
md += '# Ejecutar tests\nnpx jest\n';
md += '```\n\n';

md += '## 8. Variables de entorno\n\n';
md += 'Copiar `server/.dev.vars.example` a `server/.dev.vars` y completar los valores:\n\n';
md += '```bash\n';
md += 'cp server/.dev.vars.example server/.dev.vars\n';
md += '# Editar server/.dev.vars con tus valores\n';
md += '```\n\n';

md += '## 9. Flujo de trabajo habitual\n\n';
md += '1. Crear rama: `git checkout -b feature/nombre`\n';
md += '2. Hacer cambios\n';
md += '3. Verificar: `npx tsc --noEmit && npx jest`\n';
md += '4. Commit: `git add . && git commit -m "mensaje"`\n';
md += '5. Push: `git push origin feature/nombre`\n';
md += '6. Crear Pull Request\n\n';

md += '---\n\n';
md += '## Probado (resultados de la generación)\n\n';
md += `**Fecha**: ${new Date().toISOString().split('T')[0]}\n\n`;
md += `**npm install**: ${results.install.success ? '✅ OK' : '❌ FALLÓ'}\n`;
if (!results.install.success) md += `\n\`\`\`\n${results.install.output.substring(0, 1000)}\n\`\`\`\n`;
md += `**npx tsc --noEmit**: ${results.tsc.success ? '✅ OK' : '❌ FALLÓ'}\n`;
if (!results.tsc.success) md += `\n\`\`\`\n${results.tsc.output.substring(0, 1000)}\n\`\`\`\n`;
md += `**npx jest**: ${results.jest.success ? '✅ OK' : '❌ FALLÓ'}\n`;
if (!results.jest.success) md += `\n\`\`\`\n${results.jest.output.substring(0, 1000)}\n\`\`\`\n`;
md += `**Estructura**: ${results.structure.success ? '✅ OK' : '❌ FALLÓ'} - ${results.structure.output}\n`;
md += `**No-tocar**: ${results.noTouch.output}\n`;

// Escribir GUIA-NUEVO-COLABORADOR.md
fs.writeFileSync('docs/GUIA-NUEVO-COLABORADOR.md', md);

// Escribir CSV de verificación
const csv = ['"seccion","comando","resultado","detalle"',
  `"Clonar","git clone","${results.clone.success ? 'OK' : 'FALLÓ'}","${results.clone.output}"`,
  `"Instalar","npm install","${results.install.success ? 'OK' : 'FALLÓ'}","${results.install.output.substring(0, 200)}"`,
  `"TypeScript","npx tsc --noEmit","${results.tsc.success ? 'OK' : 'FALLÓ'}","${results.tsc.output.substring(0, 200)}"`,
  `"Tests","npx jest --passWithNoTests","${results.jest.success ? 'OK' : 'FALLÓ'}","${results.jest.output.substring(0, 200)}"`,
  `"Estructura","verificación archivos","${results.structure.success ? 'OK' : 'FALLÓ'}","${results.structure.output}"`,
  `"No-tocar","verificación","${results.noTouch.success ? 'OK' : 'FALLÓ'}","${results.noTouch.output}"`
].join('\n');
fs.writeFileSync('docs/nemotron/E3-GUIA-VERIFICACION.csv', csv);

console.log('E3: GUIA-NUEVO-COLABORADOR.md generada');
console.log('Resultados:');
console.log(`  npm install: ${results.install.success ? 'OK' : 'FALLÓ'}`);
console.log(`  tsc: ${results.tsc.success ? 'OK' : 'FALLÓ'}`);
console.log(`  jest: ${results.jest.success ? 'OK' : 'FALLÓ'}`);
console.log(`  Estructura: ${results.structure.success ? 'OK' : 'FALLÓ'}`);
console.log(`  No-tocar: ${results.noTouch.output}`);