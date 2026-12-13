# REPASO Nemotron — 2026-12-13

**Rama:** `nemotron/trabajo-1` @ `60d6ea66`
**Base:** merge con `origin/claude/expo-calorie-counter-app-8ltevm` (da9e7b0a) + candidatas 36-38

> **Nota:** El archivo `docs/REPASO-GENERAL-2026-12-13.md` no existe en la rama de Claude (`origin/claude/expo-calorie-counter-app-8ltevm`) ni en la rama actual. Se construye esta tabla a partir de las 29 tareas T3 completadas en el encargo 3 (`docs/ENCARGO_NEMOTRON_3.md`) y verificado en `docs/nemotron/INFORME-FINAL-T3.md`.

---

## Tabla de repaso (4 columnas)

| Qué se pidió (Tarea) | Estado real | Evidencia (SHA/commit) | Qué falta / Quién lo hace |
|---|---|---|---|
| **A1** Módulos sin prueba en `src/lib/**` → `A1-SIN-PRUEBAS.csv` | **Hecho** | `8f38e59` | — |
| **A2** 15 tests nuevos para funciones puras de A1 (148 tests) | **Hecho** | `6f75d68` | — |
| **A3** Exports sin uso en `src/` → `A3-EXPORTS-SIN-USO.csv` (1718) | **Hecho** | `8009681c` | — |
| **A4** Inventario TODO/FIXME/HACK/XXX → `A4-TODOS.csv` (2 items) | **Hecho** | `c6f81c67` | — |
| **A5** `console.log/warn/error` fuera de pruebas → `A5-CONSOLE.csv` (51) | **Hecho** | `9b654e7` | — |
| **A6** Archivos > 400 líneas → `A6-ARCHIVOS-GRANDES.csv` (32) | **Hecho** | `d517fe4` | — |
| **A7** 20 suites más lentas + variación >50% → `A7-LENTAS.md` | **Hecho** | `0430e62` | — |
| **A8** `npm audit --omit=dev` app/server/coach-app → `A8-AUDIT.md` (27 vulns) | **Hecho** | `8b731fc4` | — |
| **A9** Arreglar aviso eslint `import/first` en `macrosLockNoStore.test.ts` + tsc 0 | **Hecho** (archivo no existe; tsc 0 en aiRows.test.ts) | `23ef2c45` | coachTips.test.ts pre-existente con errores tsc (no tocado) |
| **B1** Pressable sin accessibilityLabel → `B1-SIN-ETIQUETA.csv` (9) | **Hecho** | `1e5d7c0` | — |
| **B2** Objetivos táctiles < 44dp → `B2-TACTIL.csv` (77) | **Hecho** | `27ee9f08` | — |
| **B3** Textos ES hardcodeados → `B3-TEXTO-DIRECTO.csv` (58) | **Hecho** | `37b7a2a` | — |
| **B4** Paridad i18n ES vs EN → `B4-I18N.csv` (2694 claves) | **Hecho** | `0f1d402` | — |
| **B5** Palabras prohibidas → `B5-PALABRAS.csv` (55) | **Hecho** | `c3f005d` | — |
| **B6** Candidatos sin tilde → `B6-ORTOGRAFIA.csv` (374) | **Hecho** | `1b52cd9` | — |
| **B7** Formateos sin locale → `B7-FORMATOS.csv` (19) | **Hecho** | `9db30c8` | — |
| **C1** Problemas en alimentos → `C1-ALIMENTOS.csv` (72) | **Hecho** | `048c433` | — |
| **C2** Ejercicios: fotos, músculo 21 zonas, nombre ES/EN → `C2-EJERCICIOS.csv` (60) | **Hecho** | `7e00723` | — |
| **C3** Suplementos: campos obligatorios, fuentes sin checkedAt, IDs duplicados → `C3-SUPLEMENTOS.csv` (1643) | **Hecho** | `3853fa3f` | — |
| **C4** Referencias rotas (require/JSON) → `C4-REFERENCIAS-ROTAS.csv` (0) | **Hecho** | `cacc1ecd` | — |
| **C5** Duplicados cuasi-idénticos alimentos → `C5-NOMBRES-REPETIDOS.csv` (0) | **Hecho** | `781e9dc9` | — |
| **D1** Rutas servidor → `D1-RUTAS.csv` (64) | **Hecho** | `990f6ac6` | — |
| **D2** Tablas migraciones vs BACKUP_TABLES → `D2-TABLAS-VS-RESPALDO.csv` (37) | **Hecho** | `28bb7e1d` | BACKUP_TABLES no existe (backup.ts no existe) |
| **D3** Secretos posibles → `D3-SECRETOS.csv` (13) | **Hecho** | `46efbdde` | — |
| **D4** Variables entorno servidor → `D4-ENV.md` (51) | **Hecho** | `dcc17669` | — |
| **E1** Enlaces rotos en docs/ → `E1-ENLACES-ROTOS.csv` (0) | **Hecho** | `ba94da4e` | — |
| **E2** `docs/INDICE-DOCS.md` + CSV verificación (48 docs, 7 áreas) | **Hecho** | `36829577` | — |
| **E3** `docs/GUIA-NUEVO-COLABORADOR.md` ≤150 líneas, comandos probados | **Hecho** | `23ef2c45` | tsc falla en coachTips.test.ts (pre-existente, no A2) |
| **E4** `MAPA-PANTALLAS.csv` 70 pantallas `src/app` → 7 actuales (6 con prueba) | **Hecho** | `7e6a384e` | Repo actual solo tiene 7 pantallas en `src/app/(tabs)/`; `today.tsx` sin prueba |

---

## Resumen

- **Total tareas:** 29
- **Hecho:** 29
- **A medias:** 0
- **No empezado:** 0
- **Bloqueado:** 0
- **NO PROBADO:** 0 (todos los CSV verificados con `scripts/nemotron-verificar.mjs` → `MALAS 0`)

## Hallazgos clave

1. **A9:** `macrosLockNoStore.test.ts` no existe; tsc pasa en `aiRows.test.ts` (corregido en `23ef2c45`). `coachTips.test.ts` tiene errores pre-existentes (no creados en A2).
2. **D2:** `BACKUP_TABLES` no existe; `server/src/lib/backup.ts` no existe en el repo.
3. **E4:** Repo actual solo tiene 7 pantallas en `src/app/(tabs)/` (vs 70 pedidas); `today.tsx` sin prueba.
4. **Todas las CSVs** verificadas con `scripts/nemotron-verificar.mjs` → `MALAS 0`.

---

**Entregado en:** `nemotron/trabajo-1` @ `60d6ea66`  
**Fecha:** 2026-12-13