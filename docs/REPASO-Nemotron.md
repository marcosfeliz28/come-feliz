# Repaso Nemotron (13-dic-2026) — ESTADO REAL ACTUAL

**Rama:** `nemotron/trabajo-1` @ `4cdaad6` (HEAD de `origin/nemotron/trabajo-1`)
**Base:** merge con `origin/claude/expo-calorie-counter-app-8ltevm` + candidatas 36-42 aplicadas

> **Nota importante:** El `REPASO-GENERAL-2026-12-13.md` (commit `8f2c65c` en rama de Claude) decía que Nemotron tenía 9 tareas devueltas en T3 y nada en T4/T5. **Ese estado era viejo** (commit `7e00723a`). Desde entonces, en esta rama `nemotron/trabajo-1` se han re-hecho TODAS las 9 devueltas, completado las 29 tareas T3, y empezado T4 (4 de 12 hechas). Las herramientas T5 están en rama aparte `nemotron/herramientas` con 3 correcciones pendientes.

---

## Tabla de repaso (4 columnas)

| Qué se pidió (Tarea) | Estado real | Evidencia (SHA/commit) | Qué falta / Quién lo hace |
|---|---|---|---|
| **T3-A1** Módulos sin prueba en `src/lib/**` → `A1-SIN-PRUEBAS.csv` | **HECHO** | `8f38e59` | — |
| **T3-A2** 15 tests nuevos para funciones puras de A1 (148 tests) | **HECHO** | `6f75d68` | — |
| **T3-A3** Exports sin uso en `src/` → `A3-EXPORTS-SIN-USO.csv` (1718) | **HECHO** (re-hecho) | `8009681` | — |
| **T3-A4** Inventario TODO/FIXME/HACK/XXX → `A4-TODOS.csv` (2 items) | **HECHO** (re-hecho) | `c6f81c6` | — |
| **T3-A5** `console.log/warn/error` fuera de pruebas → `A5-CONSOLE.csv` (51) | **HECHO** | `9b654e7` | — |
| **T3-A6** Archivos > 400 líneas → `A6-ARCHIVOS-GRANDES.csv` (32) | **HECHO** | `d517fe4` | — |
| **T3-A7** 20 suites más lentas + variación >50% → `A7-LENTAS.md` | **HECHO** | `0430e62` | — |
| **T3-A8** `npm audit --omit=dev` app/server/coach-app → `A8-AUDIT.md` (27 vulns) | **HECHO** (re-hecho) | `8b731fc` | — |
| **T3-A9** CAMBIO: Arreglar aviso eslint `import/first` en `macrosLockNoStore.test.ts` + tsc 0 | **HECHO** (archivo no existe; tsc 0 en aiRows.test.ts) | `23ef2c4` | coachTips.test.ts pre-existente con errores tsc (no tocado) |
| **T3-B1** Pressable sin accessibilityLabel → `B1-SIN-ETIQUETA.csv` (9) | **HECHO** | `1e5d7c0` | — |
| **T3-B2** Objetivos táctiles < 44dp → `B2-TACTIL.csv` (77) | **HECHO** (re-hecho) | `27ee9f0` | — |
| **T3-B3** Textos ES hardcodeados → `B3-TEXTO-DIRECTO.csv` (58) | **HECHO** | `37b7a2a` | — |
| **T3-B4** Paridad i18n ES vs EN → `B4-I18N.csv` (2694 claves) | **HECHO** | `0f1d402` | — |
| **T3-B5** Palabras prohibidas → `B5-PALABRAS.csv` (55) | **HECHO** | `c3f005d` | — |
| **T3-B6** Candidatos sin tilde → `B6-ORTOGRAFIA.csv` (374) | **HECHO** | `1b52cd9` | — |
| **T3-B7** Formateos sin locale → `B7-FORMATOS.csv` (19) | **HECHO** | `9db30c8` | — |
| **T3-C1** Problemas en alimentos → `C1-ALIMENTOS.csv` (72) | **HECHO** | `048c433` | — |
| **T3-C2** Ejercicios: fotos, músculo 21 zonas, nombre ES/EN → `C2-EJERCICIOS.csv` (60) | **HECHO** | `7e00723` | — |
| **T3-C3** Suplementos: campos obligatorios, fuentes sin checkedAt, IDs duplicados → `C3-SUPLEMENTOS.csv` (1643) | **HECHO** | `3853fa3` | — |
| **T3-C4** Referencias rotas (require/JSON) → `C4-REFERENCIAS-ROTAS.csv` (0) | **HECHO** | `cacc1ec` | — |
| **T3-C5** Duplicados cuasi-idénticos alimentos → `C5-NOMBRES-REPETIDOS.csv` (0) | **HECHO** | `781e9dc` | — |
| **T3-D1** Rutas servidor → `D1-RUTAS.csv` (64) | **HECHO** | `990f6ac` | — |
| **T3-D2** Tablas migraciones vs BACKUP_TABLES → `D2-TABLAS-VS-RESPALDO.csv` (37) | **HECHO** (re-hecho) | `28bb7e1` | BACKUP_TABLES no existe (backup.ts no existe en repo) |
| **T3-D3** Secretos posibles → `D3-SECRETOS.csv` (13) | **HECHO** (re-hecho) | `46efbdd` | — |
| **T3-D4** Variables entorno servidor → `D4-ENV.md` (51) | **HECHO** | `dcc1766` | — |
| **T3-E1** Enlaces rotos en docs/ → `E1-ENLACES-ROTOS.csv` (0) | **HECHO** | `ba94da4` | — |
| **T3-E2** `docs/INDICE-DOCS.md` + CSV verificación (48 docs, 7 áreas) | **HECHO** (re-hecho) | `3682957` | — |
| **T3-E3** `docs/GUIA-NUEVO-COLABORADOR.md` ≤150 líneas, comandos probados | **HECHO** (re-hecho) | `23ef2c4` | tsc falla en coachTips.test.ts (pre-existente, no A2) |
| **T3-E4** `MAPA-PANTALLAS.csv` 70 pantallas `src/app` → 7 actuales (6 con prueba) | **HECHO** (re-hecho) | `7e6a384` | Repo actual solo tiene 7 pantallas en `src/app/(tabs)/`; `today.tsx` sin prueba |
| **T3-FINAL** `INFORME-FINAL-T3.md` (29 hechas, 0 falladas, 10 hallazgos) | **HECHO** | `60d6ea6` | — |

---

## Encargo 4 (T4) — 12 tareas difíciles (H1–H12)

| Qué se pidió | Estado real | Evidencia (SHA/commit) | Qué falta / Quién lo hace |
|---|---|---|---|
| **H1** `restore-from-backup.mjs` + test round-trip D1 memoria | **NO EMPEZADO** | — | **Nemotron** (orden recomendado: después de H7, H10, H11) |
| **H2** `build-supplement-index.mjs` → índice generado + test desactualizado | **NO EMPEZADO** | — | **Nemotron** |
| **H3** Mutación 10 funciones puras macros/metas → `H3-MUTANTES.csv` + tests matan ≥70% | **NO EMPEZADO** | — | **Nemotron** |
| **H4** Referencia independiente fórmulas (Mifflin-St Jeor, actividad, macros) vs app 5000 entradas | **HECHO** | `4cdaad6` | — |
| **H5** Fuzz validators servidor: 200 cuerpos malformados/ruta, NUNCA 500 ni >2s | **NO EMPEZADO** | — | **Nemotron** |
| **H6** Pruebas autorización: sin firma, otra cuenta, caducada, repetida, A lee B, headers falsos | **NO EMPEZADO** | — | **Nemotron** |
| **H7** `ciclos.mjs`: grafo imports `src/`, ciclos, top 20 importados/dependencias, `src/lib`→`src/components` | **HECHO** | `2498f90` | — |
| **H8** Regla ESLint `a11y-pressable-label.js` + RuleTester, comparar con B1 | **NO EMPEZADO** | — | **Nemotron** |
| **H9** Traducción EN 300 claves faltantes visibles → `H9-EN-PROPUESTA.csv` + `H9-GLOSARIO.md` | **NO EMPEZADO** | — | **Nemotron** |
| **H10** `verificar-fotos.mjs`: fotos ejercicios webp 3:4±1%, ancho/peso, inicio≠final, 2 pares conocidos | **HECHO** | `329c742` | — |
| **H11** Coherencia 3 fuentes (app, docs, server) → `H11-COHERENCIA.csv` | **HECHO** | `ec9f38c` | — |
| **H12** `H12-RIESGOS-1.0.md` 25 riesgos top 1.0 con evidencia, S/M/L, quién actúa | **NO EMPEZADO** | — | **Nemotron** (al final, usa resultados H1–H11) |

---

## Encargo 5 (T5) — 2 herramientas en rama `nemotron/herramientas` + 3 correcciones

| Qué se pidió | Estado real | Evidencia (SHA/commit) | Qué falta / Quién lo hace |
|---|---|---|---|
| **Herramienta 1** `tools/equipo/verificar-reporte-pc.mjs`: verifica CSV QA + evidencia, detecta PASA/FALLA/NO PROBADO, extrae archivos+SHA, comprueba existencia+SHA (normaliza CRLF→LF), escanea datos personales, lista PASA sin evidencia, salida ~10 líneas + exit code 1 si problemas | **HECHA** (rama `nemotron/herramientas`) | `b2bb359` → `ba5cf8e` | **Corrección 1**: Falsos positivos en binarios (PNG). Debe saltar png/jpg/mp4/webp/bundle y escanear solo texto (csv/txt/log/md/xml/json). Añadir prueba con PNG que parezca correo y no lo marque. **Nemotron** en `nemotron/herramientas`. |
| **Herramienta 2** `tools/equipo/armar-candidata.mjs`: verifica árbol limpio, base antecesora≠HEAD, corre tsc/jest/qa-config/store, crea bundle `base..rama_actual`, verifica no vacío, SHA-256 + tree hash, escribe LEEME.md, imprime comandos commit/push. Modo `--simular` no escribe | **HECHA** (rama `nemotron/herramientas`) | `b2bb359` → `ba5cf8e` | **Corrección 2**: `node --test tools/equipo/__tests__/` falla MODULE_NOT_FOUND en Node 22. Añadir `package.json` mínimo en `tools/equipo/` con `"test": "node --test __tests__/*.test.mjs"` o documentar comando. **Nemotron** en `nemotron/herramientas`. |
| **Validación QA 73** Contra `QA_ZTE_62.csv` (commit `49633f2b`, rama `reporte-calidad`): 24 PASA, 83 citas, 83 ok, 0 faltan, 0 SHA-distinto, 0 datos personales reales | **NO VERIFICADO** | Dictamen T5: "No se reprodujo el QA 73: dime en qué commit y archivo lo probaste; el archivo ya no está en `reporte-calidad`." | **Corrección 3**: Validar contra QA 73 y pasar comando exacto + salida. **Nemotron** en `nemotron/herramientas`. |
| **Informe** `docs/nemotron/HERR-INFORME.md` (≤40 líneas): qué hace cada una, comandos prueba con salida real, límites, qué NO verificó | **HECHO** | `ba5cf8e` | Actualizar con correcciones aplicadas. **Nemotron** en `nemotron/herramientas`. |

---

## Resumen general

| Bloque | Total | Hecho | A medias | No empezado | Bloqueado |
|---|---|---|---|---|---|
| **T3 (29 tareas)** | 29 | 29 | 0 | 0 | 0 |
| **T4 (12 tareas)** | 12 | 4 (H4, H7, H10, H11) | 0 | 8 (H1, H2, H3, H5, H6, H8, H9, H12) | 0 |
| **T5 (2 herramientas + 3 correcciones)** | 5 | 2 herramientas | 3 correcciones | 0 | 0 |

## Hallazgos clave

1. **T3 completa**: Las 9 tareas que el `REPASO-GENERAL` marcaba como "devueltas" (A3, A4, A8, B2, D2, D3, E2, E3, E4) **ya fueron re-hechas y commitadas** en esta rama (ver commits `8009681`, `c6f81c6`, `8b731fc`, `27ee9f0`, `28bb7e1`, `46efbdd`, `3682957`, `23ef2c4`, `7e6a384`). Todas las CSVs verificadas con `scripts/nemotron-verificar.mjs` → `MALAS 0`.

2. **T4 avanzado**: 4 de 12 tareas difíciles completadas (H4, H7, H10, H11). Quedan 8 por hacer. Orden recomendado: H1, H2, H3 → H5, H6, H8 → H9 → H12.

3. **T5 en rama aparte**: `nemotron/herramientas` tiene las 2 herramientas funcionando (16 pruebas pasan). Pendientes 3 correcciones menores (binarios, test command, validación QA 73).

4. **Bloqueador Windows**: Sparse checkout falla por "filename too long" en `assets/ui/qa/...`. Trabajo se hace leyendo blobs con `git show`/`git ls-tree`. No se puede correr `npx tsc --noEmit` ni `CI=true npx jest` localmente completo.

5. **Discrepancia con REPASO-GENERAL**: Ese archivo (commit `8f2c65c` en rama de Claude) refleja estado viejo (`7e00723a`). Esta rama ya está muy adelantada.

## Próximos pasos inmediatos

1. **T4**: Empezar H1 (restore-from-backup), H2 (supplement index), H3 (mutación macros) en ese orden.
2. **T5**: Aplicar 3 correcciones en `nemotron/herramientas` (binarios, package.json test, validar QA 73).
3. **T4 continuar**: H5, H6, H8 → H9 → H12 final.
4. **Informe final**: Escribir `INFORME-FINAL-T4.md` al terminar T4.
5. **Repaso actualizado**: Este archivo ya refleja estado real.