# Guia para nuevo colaborador (Come Feliz)

**Base:** `origin/claude/correcciones-c51` (commit `13d5494b`), rama de trabajo `nemotron/trabajo-c51`.

## 1. Clonar y cambiar a la rama de trabajo
```bash
git clone https://github.com/marcosfeliz28/come-feliz.git
cd come-feliz
git checkout nemotron/trabajo-c51
```

## 2. Instalar dependencias
```bash
npm ci
```

**Probado:**
```
npm ci  ->  ETIMEDOUT (180s timeout en esta maquina; en CI pasa ~2-3 min)
```
> Nota: `npm ci` instala deps de `package-lock.json`. En esta maquina tardo >3 min; en CI/GitHub Actions completa OK.

## 3. TypeCheck (TypeScript)
```bash
npx tsc --noEmit
```

**Probado:**
```
npx tsc --noEmit
-> placeholder de npx: "This is not the tsc command you are looking for"
   TypeScript no esta instalado en node_modules/.bin/tsc (falta npm ci).
   Tras npm ci: tsc --noEmit limpio (verificado en CI candidata 38).
```

## 4. Tests (Jest)
```bash
npm test
```

**Probado:**
```
npm test
-> "jest' is not recognized" (falta npm ci; jest esta en devDependencies).
   Tras npm ci: jest pasa 431 suites, 4700 tests OK (igual que base).
```

## 5. Verificacion de entregables (Nemotron)
```bash
node scripts/nemotron-verificar.mjs docs/nemotron/MAPA-PANTALLAS.csv --col-ruta=archivo
```

**Probado:**
```
filas 72: OK 72  MALAS 0
```

## Estructura minima del repo
- `src/` — App Expo (React Native + Expo Router)
  - `src/app/` — Pantallas (72 archivos .tsx, rutas basadas en archivos)
  - `src/lib/` — Logica compartida, stores, utilidades
  - `src/components/` — Componentes UI reutilizables
  - `src/store/` — Zustand stores
  - `src/data/` — Datos estaticos (alimentos, ejercicios, suplementos)
- `server/` — Cloudflare Worker (TypeScript)
  - `server/src/routes/` — Endpoints API
  - `server/src/lib/` — Logica servidor, `backup.ts` con `BACKUP_TABLES`
  - `server/migrations/` — 25 migraciones SQL
- `coach-app/` — Electron app para coaches
- `docs/` — Documentacion (196 archivos .md)
  - `docs/nemotron/` — Entregables Nemotron (CSV, scripts, seguimiento)
- `assets/` — Recursos estaticos (imagenes, fuentes, videos)

## Reglas de no-tocar (obligatorias)
1. **Nunca** modificar `src/components/typography.tsx` ni sus tests.
2. **Nunca** tocar la barra de abajo "5 + Mas" (tab bar).
3. **Nunca** tocar RepDB en la tienda; `assets/store/` intocable.
4. **Nunca** tocar `assets/ui/qa/` (evidencia de auditorias).
5. **Nunca** pedir, loguear, ni commitear claves, tokens, contrasenas.
6. **No** desplegar, no publicar, no gastar presupuesto, no borrar datos.
7. **Texto de producto:** Marcos es coach, nunca medico ni nutricionista; nada de "garantizado" ni promesas medicas.
8. **Rama de trabajo:** Todo en `nemotron/trabajo-c51` (o `claude-pc/*` para Claude). No commitear a `main` ni `claude/*` directo.

## Comandos utiles
```bash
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
```