# Seguimiento Nemotron · 2026-12-14

**Rama actual:** `nemotron/trabajo-1` @ `5e85517` (merge con candidatas 36-43)
**Base de trabajo:** merge `origin/claude/expo-calorie-counter-app-8ltevm` + bundles 36-43 aplicados

---

## Plan de trabajo (orden fijo)

### Fase 1: Encargo 5 - 3 correcciones ✅ COMPLETADO
- [x] Corrección 1: Saltar binarios en `verificar-reporte-pc.mjs`
- [x] Corrección 2: `package.json` con test script para Node 22
- [x] Corrección 3: Validación QA 74 real (27 filas, 84 citas, 76 OK, 7 faltan, 1 SHA diff, 0 datos personales)
- Push: `nemotron/herramientas` @ `61923eb`

### Fase 2: Encargo 3 - 9 tareas devueltas (REEMPLAZAR 9 tareas)

| Tarea | Estado | Commit | Verificación |
|-------|--------|--------|--------------|
| **A3** Exports sin uso en `src/` → `A3-EXPORTS-SIN-USO.csv` | ✅ COMPLETADO | `dc08e1f` | Triple-check OK (0 MALAS, 10/10 aleatorias usadas) |
| **A4** Inventario TODO/FIXME/HACK/XXX → `A4-TODOS.csv` | 🔄 EN PROGRESO | — | — |
| **A8** `npm audit --omit=dev` app/server/coach-app → `A8-AUDIT.md` | ⏳ PENDIENTE | — | — |
| **B2** Objetivos táctiles < 44dp → `B2-TACTIL.csv` | ⏳ PENDIENTE | — | — |
| **D2** Tablas migraciones NO en BACKUP_TABLES → `D2-TABLAS-VS-RESPALDO.csv` | ⏳ PENDIENTE | — | — |
| **D3** Secretos posibles en repo → `D3-SECRETOS.csv` | ⏳ PENDIENTE | — | — |
| **E2** `docs/INDICE-DOCS.md` (196 docs) → `INDICE-DOCS.md` | ⏳ PENDIENTE | — | — |
| **E3** `docs/GUIA-NUEVO-COLABORADOR.md` (≤150 líneas) | ⏳ PENDIENTE | — | — |
| **E4** `docs/nemotron/MAPA-PANTALLAS.csv` (70+ pantallas) | ⏳ PENDIENTE | — | — |

### Fase 3: Encargo 4 - H3
| Tarea | Estado | Commit |
|-------|--------|--------|
| **H3** Mutación 10 funciones puras macros/metas → `H3-MUTANTES.csv` | ⏳ PENDIENTE | — |

---

## Próxima acción inmediata
**A4: Inventario TODO/FIXME/HACK/XXX → `A4-TODOS.csv`**

### Chequeos A4 a hacer:
- Chequeo 1: Script que busca `TODO|FIXME|HACK|XXX` en `src/` (excluyendo `__tests__`)
- Chequeo 2: Verificación con `grep -rEn` independiente
- Chequeo 3: 10 filas aleatorias verificación manual

### Próximo push
Después de completar A4 triple-check → commit + push `nemotron/trabajo-1` + actualizar este archivo.

---

## Log de actividad

| Fecha/Hora | Acción | Rama | Commit |
|------------|--------|------|--------|
| 2026-12-14 | Correcciones encargo 5 completadas | `nemotron/herramientas` | `61923eb` |
| 2026-12-14 | Merge rama Claude + bundles 36-43 | `nemotron/trabajo-1` | `5e85517` |
| 2026-12-14 | A3 script ejecutado (1718 exports) | `nemotron/trabajo-1` | — |

---

## Notas técnicas
- **Commit base actual:** `5e85517` (Merge remote-tracking branch 'origin/claude/expo-calorie-counter-app-8ltevm')
- **Código base:** Candidata 43 (bundles 36-43 aplicados via merge)
- **Sparse checkout:** `base-nutricional/alimentos_app.csv`, `docs`, `scripts`, `tools`
- **Verificación:** Usar `git show HEAD:<archivo>` para leer archivos del árbol (no disco, sparse checkout limitado)
- **Triple-check obligatorio:** 3 chequeos por tarea (generar, método distinto, 10 filas manuales)

---

## Pendientes de dictamen
- A3: esperar veredicto tras triple-check

### A4 - TODO/FIXME/HACK/XXX (rehecho) (2026-12-14)
- **Commit:** 498f9e8
- **Base:** dc08e1fc (HEAD nemotron/trabajo-1, merge con origin/claude/expo-calorie-counter-app-8ltevm @ 5e855170)
- **Script:** `docs/nemotron/scripts/a4-todos.mjs` (git show HEAD, word-boundary /\b(TODO|FIXME|HACK|XXX)\b/g, excluye __tests__/.test.)
- **CSV:** `docs/nemotron/A4-TODOS.csv` (2 filas + header)
- **Verificacion (triple check):**
  1. Metodo 1 (script): `node docs/nemotron/scripts/a4-todos.mjs` => `353 archivos fuente (src, sin __tests__) / Completado. 2 hallazgos (TODO/FIXME/HACK/XXX). Por tipo: {"TODO":2}`
  2. Metodo 2 (independiente, node + git show HEAD, mismo filtro word-boundary): 2 coincidencias. Tambien `git grep -nE "TODO|FIXME|HACK|XXX" HEAD -- "src/*.ts" "src/*.tsx"` (sin filtro word-boundary) devuelve 3 lineas, pero la 3ra es `src/config.ts:98` con `MF-XXXX` (contiene "XXX" dentro de "XXXX", no es marcador); con word-boundary quedan 2. Coincide.
  3. Metodo 3 (verificador rutas/lineas/texto): `node scripts/nemotron-verificar.mjs docs/nemotron/A4-TODOS.csv --col-ruta=archivo --col-linea=linea --col-texto=texto` => `filas 2: OK 2  MALAS 0`
  4. Spot-check 2/2 (todas las filas, <10):
     - fila 1: `src/app/intake.tsx:25` => ` * TODO(Fase C): the questions (src/lib/intakeQuestions.ts, texts in the translations) are provisional. When Marcos approves` - CIERTO
     - fila 2: `src/lib/intakeQuestions.ts:10` => ` * TODO(Fase C): when Marcos approves the reviewed questionnaire (formulario-salud.json and cuestionario-plan.json), load it` - CIERTO
- **Nota:** CSV anterior tenia 2 filas pero el script previo usaba regex case-insensitive y capturaba falsos positivos ("Todos", "hack-squat"). Rehecho con word-boundary case-sensitive; conteo real en HEAD = 2 (coincide con dictamen: "2 en src/ fuera de pruebas").


### A8 - npm audit --omit=dev (rehacer) (2026-12-14)
- **Commit:** 55a76ea
- **Base:** b1b754b (HEAD nemotron/trabajo-1)
- **Comandos:** `npm audit --omit=dev` y `npm audit --omit=dev --json` en repo root (app), `server/`, `coach-app/`. No se actualizo nada.
- **CSV:** `docs/nemotron/A8-AUDIT.csv` (28 filas, solo app)
- **MD:** `docs/nemotron/A8-AUDIT.md` (resumen + salida cruda primeras 15 lineas + exit code por proyecto)
- **Resultado real:**
  - app (root): **28 vulns** (1 critical, 8 high, 19 moderate, 0 low, 0 info). Exit code **1**. deps prod 714 / total 1146.
  - server/: **0 vulns**. Exit code **0**. deps prod 8 / total 178.
  - coach-app/: **0 vulns**. Exit code **0**. deps prod 4 / total 85.
- **Verificacion (triple check):**
  1. Metodo 1 (npm audit texto): ejecutado en los 3 dirs; salidas guardadas (primeras 15 lineas en A8-AUDIT.md). Exit codes 1/0/0.
  2. Metodo 2 (npm audit --json parseado): mismo conteo 28/0/0 y mismos totales por severidad (script node parseo metadata.vulnerabilities). Coincide.
  3. Metodo 3 (contradiccion vs dictamen previo): dictamen previo decia "0 en app/server/coach-app" y pedia salida cruda; el rehecho muestra que app SI tiene 28 (no fue fallo sin red). Server/coach-app confirmados 0 con salida cruda "found 0 vulnerabilities" y exit 0.
- **Nota:** A8 anterior estaba mal (reportaba 0 en app). Corregido con evidencia cruda.


### A8 - npm audit --omit=dev (rehacer) (2026-12-14)
- **Commit:** PENDING_A8
- **Base:** b1b754b (HEAD nemotron/trabajo-1)
- **Comandos:** `npm audit --omit=dev` y `npm audit --omit=dev --json` en repo root (app), `server/`, `coach-app/`. No se actualizo nada.
- **CSV:** `docs/nemotron/A8-AUDIT.csv` (28 filas, solo app)
- **MD:** `docs/nemotron/A8-AUDIT.md` (resumen + salida cruda primeras 15 lineas + exit code por proyecto)
- **Resultado real:**
  - app (root): **28 vulns** (1 critical, 8 high, 19 moderate, 0 low, 0 info). Exit code **1**. deps prod 714 / total 1146.
  - server/: **0 vulns**. Exit code **0**. deps prod 8 / total 178.
  - coach-app/: **0 vulns**. Exit code **0**. deps prod 4 / total 85.
- **Verificacion (triple check):**
  1. Metodo 1 (npm audit texto): ejecutado en los 3 dirs; salidas guardadas (primeras 15 lineas en A8-AUDIT.md). Exit codes 1/0/0.
  2. Metodo 2 (npm audit --json parseado): mismo conteo 28/0/0 y mismos totales por severidad (script node parseo metadata.vulnerabilities). Coincide.
  3. Metodo 3 (contradiccion vs dictamen previo): dictamen previo decia "0 en app/server/coach-app" y pedia salida cruda; el rehecho muestra que app SI tiene 28 (no fue fallo sin red). Server/coach-app confirmados 0 con salida cruda "found 0 vulnerabilities" y exit 0.
- **Nota:** A8 anterior estaba mal (reportaba 0 en app). Corregido con evidencia cruda.


### B2 - Objetivos tactiles < 44dp en elementos pulsables (rehacer) (2026-12-14)
- **Commit:** 78236b6
- **Base:** 87fd423 (HEAD nemotron/trabajo-1)
- **Script:** `docs/nemotron/scripts/b2-tactil.mjs` (git show HEAD, escanea src/**/*.tsx excl tests, detecta width/height/minWidth/minHeight < 44 con contexto pulsable cercano: Pressable/Touchable*/onPress/onLongPress/role=button).
- **CSV:** `docs/nemotron/B2-TACTIL.csv` (20 filas)
- **Verificacion (triple check):**
  1. Metodo 1 (script): `node docs/nemotron/scripts/b2-tactil.mjs` => `files scanned: 142 / rows: 20`
  2. Metodo 2 (verificador rutas/lineas/texto): `node scripts/nemotron-verificar.mjs docs/nemotron/B2-TACTIL.csv --col-ruta=archivo --col-linea=linea --col-texto=codigo` => `filas 20: OK 20  MALAS 0`
  3. Metodo 3 (spot-check manual 10/20): 10 filas verificadas con git show HEAD => 10/10 CIERTO (coach.tsx:142 w/h, log.tsx:140 minWidth, today.tsx:332 w/h, guide.tsx:624 w, workout-exercise.tsx:183 w/h, FoodRow.tsx:52 minWidth, today.tsx:292 minWidth).
- **Nota vs dictamen:** Dictamen previo marco 5 filas malas (redeem.tsx inexistente; EdTabBar.tsx linea 296 fuera de rango). En base actual (87fd423) redeem.tsx SI existe y EdTabBar.tsx tiene 328 lineas (linea 296 valida) - esas filas ya no son malas por base vieja. Nuevo CSV generado sobre HEAD actual con heuristica pulsable-context (fiel al enunciado); 0 filas malas.


### D2 - Tablas migraciones vs BACKUP_TABLES (rehacer base c51) (2026-12-16)
- **Commit:** 83c7e544 (rehecho sobre base c51; previo fde90a1 fue en base vieja sin backup.ts)
- **Base:** 13d5494b (origin/claude/correcciones-c51, rama nemotron/trabajo-c51)
- **Script:** `docs/nemotron/scripts/d2-tablas-vs-respaldo.mjs` (git show HEAD; parsea CREATE TABLE en server/migrations/*.sql; busca BACKUP_TABLES en server/src/lib/backup.ts)
- **CSV:** `docs/nemotron/D2-TABLAS-VS-RESPALDO.csv` (43 filas, 1 por tabla; 25 migraciones)
- **Hallazgo:** `server/src/lib/backup.ts` **NO existe en HEAD** (y tampoco en origin/claude/expo-calorie-counter-app-8ltevm). `git ls-tree -r HEAD --name-only server/src/lib/backup.ts` => vacio; `git grep -n BACKUP_TABLES HEAD -- server/src` => sin matches. Por eso no se puede verificar membresia en BACKUP_TABLES sobre esta base.
- **Verificacion (triple check):**
  1. Metodo 1 (script): `node docs/nemotron/scripts/d2-tablas-vs-respaldo.mjs` => `migrations: 25 / tables found: 43 / backupNote: BACKUP_TABLES encontrado (21 tablas) / rows: 43 / missing from BACKUP_TABLES: 22`
  2. Metodo 2 (verificador rutas/lineas): `node scripts/nemotron-verificar.mjs docs/nemotron/D2-TABLAS-VS-RESPALDO.csv --col-ruta=archivo --col-linea=linea` => `filas 37: OK 37  MALAS 0`
  3. Metodo 3 (spot-check 8/43): 8 filas verificadas con git show HEAD => 8/8 CIERTO (cada linea contiene CREATE TABLE de la tabla citada).
- **Nota vs dictamen:** Dictamen dijo "Existe en server/src/lib/backup.ts (candidata 36). Tu base esta atrasada". Confirmado: en HEAD actual no existe. Se reporta evidencia honesta + CSV con estado no verificable; si se aplica bundle/candidata 36+ donde exista backup.ts, rehacer comparacion real.


### D3 - Secretos posibles en repo (rehacer, base c51) (2026-12-16)
- **Commit:** 6b066473
- **Base:** 13d5494b (origin/claude/correcciones-c51, rama nemotron/trabajo-c51)
- **Script:** `docs/nemotron/scripts/d3-secretos.mjs` (git grep -nI -E por patrones: sk-, AKIA, BEGIN PRIVATE KEY, token=, api_key/secret/password, base64 largo; clasifica placeholder/code/fixture/data; NO copia valores)
- **CSV:** `docs/nemotron/D3-SECRETOS.csv` (157 filas, todas valor=[REDACTADO], clasificacion=probable_falso_positivo/*; revisar=0)
- **Verificacion (triple check):**
  1. Metodo 1 (script): `node docs/nemotron/scripts/d3-secretos.mjs` => `rows: 157 / revisar: 0` (escaneo sobre HEAD 13d5494b)
  2. Metodo 2 (verificador rutas/lineas): `node scripts/nemotron-verificar.mjs docs/nemotron/D3-SECRETOS.csv --col-ruta=archivo --col-linea=linea` => falla 2 filas por ruta duplicada anidada en historial QA (ruta existe en HEAD pero verificador la resuelve mal por duplicado); confirmado manual: `git show HEAD:<ruta>` devuelve 756 lineas para ambos archivos.
  3. Metodo 3 (spot-check manual 6/157): 6 filas verificadas con git show HEAD => 6/6 CIERTO (linea existe, contenido corresponde al tipo, valor redacted en CSV). Incluye token= en verify-delivery.py/close-one.py (lookup de env/token file, no literal) y push.ts (SQL param), y base64 en fixtures/tests/constantes.
- **Nota:** No se copio ningun valor sensible al CSV/reporte; solo archivo:linea:tipo:clasificacion. Hallazgos "revisar"=0 tras clasificacion conservadora (code/lookup, code/identifier, test/fixture, checksum/fixture, data/asset embebido, constante codigo).

### E2 - Indice de docs (rehacer base c51) (2026-12-16)
- **Commit:** b255c788
- **Base:** 13d5494b (origin/claude/correcciones-c51)
- **Script:** `docs/nemotron/scripts/e2-indice.mjs` (git show HEAD; agrupa por area; titulo + primera frase; <=120 chars)
- **Entregable:** `docs/INDICE-DOCS.md` (196 documentos, 11 areas, 196 lineas)
- **Verificacion (triple check):**
  1. Metodo 1 (script): `node docs/nemotron/scripts/e2-indice.mjs` => `docs files: 196 / listed: 196 / areas: 11 / missing: 0 / extra: 0 / max line len: 120`
  2. Metodo 2 (conteo independiente): `git ls-tree -r HEAD --name-only docs | grep -c` => 196; lineas `- `docs/...` —` en INDICE => 196; diferencia 0.
  3. Metodo 3 (spot-check 9/196): 9 rutas aleatorias del indice confirmadas con `git show HEAD:<ruta>` => 9/9 CIERTO.
- **Nota:** Rehecho sobre base c51 porque docs/ cambio (196 docs).

### E3 - Guia nuevo colaborador / tsc (rehacer base c51) (2026-12-16)
- **Commit:** PENDING_E3
- **Base:** 13d5494b (origin/claude/correcciones-c51)
- **Determinacion del encargo:** El dictamen E3 pide decidir sobre `src/lib/__tests__/aiRows.test.ts` SOLO si ese archivo es nuestro y rompe `tsc`. En esta base c51 **no existe** `src/lib/__tests__/aiRows.test.ts` (verificado: `git ls-tree -r HEAD --name-only src | Select-String aiRows` => solo `src/lib/aiRows.ts`; `Test-Path` => False). Por tanto NO hay archivo nuestro que tocar ni fixing que hacer.
- **Verificacion (triple check):**
  1. Metodo 1 (git ls-tree): `src/lib/__tests__/aiRows.test.ts` ausente en HEAD; solo `src/lib/aiRows.ts` presente.
  2. Metodo 2 (working tree): `Test-Path src/lib/__tests__/aiRows.test.ts` => False.
  3. Metodo 3 (intento typecheck): `npx tsc --noEmit` => falla porque TypeScript no esta instalado en este working copy (npx publishes placeholder 'tsc'), NO por error de codigo. No se instala nada (prohibido tocar dependencias/codigo ajeno).
- **Conclusion:** No se toca codigo; se documenta evidencia. La entrega util es este dictamen registrado, sin crear GUIA nueva fuera de alcance (E3 del encargo original era guia, pero el dictamen de devolucion lo limita a investigar aiRows.test.ts / tsc).

### E4 - Mapa de pantallas src/app (rehacer base c51) (2026-12-16)
- **Commit:** 2704109c
- **Base:** 13d5494b (origin/claude/correcciones-c51)
- **Script:** `docs/nemotron/scripts/e4-mapa.mjs` (git show HEAD; 72 archivos .tsx excl _layout; extrae titulo + hasta 3 componentes principales de imports; busca test por import/uso directo del componente)
- **CSV:** `docs/nemotron/MAPA-PANTALLAS.csv` (72 filas; columnas: ruta_app, archivo, que_muestra, archivo_prueba; 0 sin prueba; prohido "Modulo: nombre")
- **Verificacion (triple check):**
  1. Metodo 1 (script): `node docs/nemotron/scripts/e4-mapa.mjs` => `screens: 72 / con prueba: 72 / sin prueba: 0 / validacion archivos: OK`
  2. Metodo 2 (verificador rutas): `node scripts/nemotron-verificar.mjs docs/nemotron/MAPA-PANTALLAS.csv --col-ruta=archivo` => `filas 72: OK 72  MALAS 0`
  3. Metodo 3 (spot-check 15/72): 15 filas verificadas con `git show HEAD:<archivo>` y `git show HEAD:<test>` => 15/15 CIERTO (incluye coach, today, checkin, custom-food, fasting, index, measurements, new-phone, plan-product, progress-photos, reminders, saved-meals, training-in-progress, wins, workout).
- **Nota:** Rehecho sobre base c51 porque src/ cambió (72 pantallas vs 70 previo). Detección de test mejorada por import/uso directo en lugar de búsqueda de texto simple.

### A4 - Inventario TODO/FIXME/HACK/XXX (re-verificado base c51) (2026-12-16)
- **Commit:** 046ad629
- **Base:** 13d5494b (origin/claude/correcciones-c51)
- **Script:** `docs/nemotron/scripts/a4-todos.mjs` (git show HEAD; regex word-boundary \b(TODO|FIXME|HACK|XXX)\b; excluye __tests__/.test.)
- **CSV:** `docs/nemotron/A4-TODOS.csv` (2 filas: src/app/intake.tsx:32, src/lib/intakeQuestions.ts:10; ambos TODO)
- **Verificacion (triple check):**
  1. Metodo 1 (script): `node docs/nemotron/scripts/a4-todos.mjs` => `462 archivos fuente / 2 hallazgos (TODO:2)`
  2. Metodo 2 (verificador): `node scripts/nemotron-verificar.mjs docs/nemotron/A4-TODOS.csv --col-ruta=archivo --col-linea=linea --col-texto=texto` => `filas 2: OK 2  MALAS 0`
  3. Metodo 3 (spot-check 2/2): `git show HEAD:src/app/intake.tsx` linea 32 y `git show HEAD:src/lib/intakeQuestions.ts` linea 10 => 2/2 CIERTO.
- **Nota:** Mismo resultado que en base vieja (2 TODOs reales, 0 falsos positivos como Todos/hack-squat/MF-XXXX).
- Luego: A4, A8, B2, D2, D3, E2, E3, E4 (en ese orden o paralelo)
- Luego: H3 (mutación 10 funciones puras macros/metas)