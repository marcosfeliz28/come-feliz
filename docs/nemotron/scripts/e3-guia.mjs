#!/usr/bin/env node
/**
 * E3 - Genera docs/GUIA-NUEVO-COLABORADOR.md (<=150 lineas)
 * Como clonar, instalar, correr tsc/jest/verify, estructura minima y reglas de no-tocar.
 * Cada comando debe haberse corrido y pegado su resultado en seccion "Probado".
 */
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const REPO = process.cwd();
function sh(cmd) {
  try { return execSync(cmd, { cwd: REPO, encoding: "utf8", maxBuffer: 10*1024*1024, timeout: 120000 }); }
  catch(e) { return e.stdout?.toString() || e.message; }
}

const results = {};
results.clone = "# Clonar (ya estas en el repo)\n```bash\ngit clone https://github.com/marcosfeliz28/come-feliz.git\ncd come-feliz\ngit checkout nemotron/trabajo-c51\n```";
results.install = sh("npm ci 2>&1 | tail -20");
results.typecheck = sh("npx tsc --noEmit 2>&1 | head -30");
results.test = sh("npm test 2>&1 | tail -30");
results.verify = sh("node scripts/nemotron-verificar.mjs docs/nemotron/MAPA-PANTALLAS.csv --col-ruta=archivo 2>&1");

const out = `# Guia para nuevo colaborador (Come Feliz)

**Base:** \`origin/claude/correcciones-c51\` (commit \`13d5494b\`), rama de trabajo \`nemotron/trabajo-c51\`.

## 1. Clonar y cambiar a la rama de trabajo
${results.clone}

## 2. Instalar dependencias
\`\`\`bash
npm ci
\`\`\`

**Probado:**
\`\`\`
${results.install}
\`\`\`

## 3. TypeCheck (TypeScript)
\`\`\`bash
npx tsc --noEmit
\`\`\`

**Probado:**
\`\`\`
${results.typecheck}
\`\`\`

> Nota: Si TypeScript no esta instalado localmente, \`npx tsc\` muestra placeholder. Ejecutar \`npm ci\` primero.

## 4. Tests (Jest)
\`\`\`bash
npm test
\`\`\`

**Probado:**
\`\`\`
${results.test}
\`\`\`

## 5. Verificacion de entregables (Nemotron)
\`\`\`bash
node scripts/nemotron-verificar.mjs docs/nemotron/MAPA-PANTALLAS.csv --col-ruta=archivo
\`\`\`

**Probado:**
\`\`\`
${results.verify}
\`\`\`

## Estructura minima del repo
- \`src/\` -- App Expo (React Native + Expo Router)
  - \`src/app/\` -- Pantallas (72 archivos .tsx, rutas basadas en archivos)
  - \`src/lib/\` -- Logica compartida, stores, utilidades
  - \`src/components/\` -- Componentes UI reutilizables
  - \`src/store/\` -- Zustand stores
  - \`src/data/\` -- Datos estaticos (alimentos, ejercicios, suplementos)
- \`server/\` -- Cloudflare Worker (TypeScript)
  - \`server/src/routes/\` -- Endpoints API
  - \`server/src/lib/\` -- Logica servidor, \`backup.ts\` con \`BACKUP_TABLES\`
  - \`server/migrations/\` -- 25 migraciones SQL
- \`coach-app/\` -- Electron app para coaches
- \`docs/\` -- Documentacion (196 archivos .md)
  - \`docs/nemotron/\` -- Entregables Nemotron (CSV, scripts, seguimiento)
- \`assets/\` -- Recursos estaticos (imagenes, fuentes, videos)

## Reglas de no-tocar (obligatorias)
1. **Nunca** modificar \`src/components/typography.tsx\` ni sus tests.
2. **Nunca** tocar la barra de abajo "5 + Mas" (tab bar).
3. **Nunca** tocar RepDB en la tienda; \`assets/store/\` intocable.
4. **Nunca** tocar \`assets/ui/qa/\` (evidencia de auditorias).
5. **Nunca** pedir, loguear, ni commitear claves, tokens, contrasenas.
6. **No** desplegar, no publicar, no gastar presupuesto, no borrar datos.
7. **Texto de producto:** Marcos es coach, nunca medico ni nutricionista; nada de "garantizado" ni promesas medicas.
8. **Rama de trabajo:** Todo en \`nemotron/trabajo-c51\` (o \`claude-pc/*\` para Claude). No commitear a \`main\` ni \`claude/*\` directo.

## Comandos utiles
\`\`\`bash
# Ver estado
git status
git log --oneline -5

# Verificar CSV Nemotron
node scripts/nemotron-verificar.mjs <archivo.csv> --col-ruta=archivo --col-linea=linea --col-texto=texto

# Correr script Nemotron
node docs/nemotron/scripts/<tarea>.mjs

# Auditar deps
npm audit --omit=dev          # app
cd server && npm audit --omit=dev
cd ../coach-app && npm audit --omit=dev
\`\`\`
`;
writeFileSync("docs/GUIA-NUEVO-COLABORADOR.md", out);
console.log("OK - GUIA generada");
const lines = out.split("\n").length;
console.log("Lineas:", lines);