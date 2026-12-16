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
- **Commit:** PENDING_A4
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

- Luego: A4, A8, B2, D2, D3, E2, E3, E4 (en ese orden o paralelo)
- Luego: H3 (mutación 10 funciones puras macros/metas)