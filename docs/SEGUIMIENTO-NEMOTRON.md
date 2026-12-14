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
| **A3** Exports sin uso en `src/` → `A3-EXPORTS-SIN-USO.csv` | 🔄 EN PROGRESO | — | Triple-check pendiente |
| **A4** Inventario TODO/FIXME/HACK/XXX → `A4-TODOS.csv` | ⏳ PENDIENTE | — | — |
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
**A3: Completar triple-check (chequeo 3) de 10 filas aleatorias del CSV `A3-EXPORTS-SIN-USO.csv` (1718 filas).**

### Chequeos A3 ya hechos:
- ✅ Chequeo 1: Script `a3-exports-sin-uso.mjs` (single-pass, índice de uso) → 1718 exports sin uso
- ✅ Chequeo 2: Verificación con `git show` vs `grep` (script `a3-verificar.mjs` usa `git show`)
- 🔄 Chequeo 3: **PENDIENTE** - 10 filas aleatorias, verificación manual línea por línea

### Próximo push
Después de completar chequeo 3 de A3 → commit + push `nemotron/trabajo-1` + actualizar este archivo.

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
- Luego: A4, A8, B2, D2, D3, E2, E3, E4 (en ese orden o paralelo)
- Luego: H3 (mutación 10 funciones puras macros/metas)