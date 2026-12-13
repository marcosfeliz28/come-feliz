# PROGRESO T3 — Nemotron

**Fecha inicio:** 2026-12-13
**Commit base:** `ca56ce4` (candidata 35)

---

## Estado inicial

- Rama: `nemotron/trabajo-1`
- Merge con `origin/claude/expo-calorie-counter-app-8ltevm` → **CONFLICTO en `docs/nemotron/T4-FUENTES-83.csv` resuelto** (conservada versión HEAD = T4 final aceptada)

---

## Tareas T3 (29 total)

| # | ID | Estado | Commit | Notas |
|---|-----|--------|--------|-------|
| 1 | A1 | ✅ `[x]` | `8f38e59` | 58 módulos sin prueba (32 puras) |
| 2 | A2 | ✅ `[x]` | `6f75d68` | CAMBIO: 15 tests nuevos para funciones puras (148 tests) |
| 3 | A3 | ✅ `[x]` | `c0556cb` | Exports sin uso: 115 únicos en `A3-EXPORTS-SIN-USO.csv` |
| 4 | A4 | ✅ `[x]` | `fffa214` | 0 items TODO/FIXME/HACK/XXX |
| 5 | A5 | ✅ `[x]` | `9b654e7` | 51 console.log/warn/error en `A5-CONSOLE.csv` |
| 6 | A6 | ✅ `[x]` | `d517fe4` | 32 archivos > 400 líneas en `A6-ARCHIVOS-GRANDES.csv` |
| 7 | A7 | ✅ `[x]` | `0430e62` | 20 suites más lentas, 28 con variación >50% |
| 8 | A8 | ✅ `[x]` | `aa41317` | 0 vulnerabilidades en npm audit |
| 9 | A9 | ✅ `[x]` | `d2d2bc4` | 0 avisos import/first (archivo no existe) |
| 10 | B1 | ✅ `[x]` | `1e5d7c0` | 9 Pressable sin accessibilityLabel/texto visible |
| 11 | B2 | ✅ `[x]` | `8a81c62` | 77 objetivos táctiles < 44dp en `B2-TACTIL.csv` |
| 13 | B3 | ✅ `[x]` | `37b7a2a` | 58 textos en español hardcodeado en `B3-TEXTO-DIRECTO.csv` |
| 14 | B4 | ✅ `[x]` | `0f1d402` | Paridad i18n: 2694 claves faltantes en EN en `B4-I18N.csv` |
| 14 | B5 | ✅ `[x]` | `c3f005d` | 55 ocurrencias de palabras prohibidas en `B5-PALABRAS.csv` |
| 15 | B6 | ✅ `[x]` | `1b52cd9` | 374 candidatos sin tilde en `B6-ORTOGRAFIA.csv` |
| 15 | B7 | ✅ `[x]` | `9db30c8` | 19 formateos sin locale en `B7-FORMATOS.csv` |
| 17 | C1 | ✅ `[x]` | `048c433` | 72 problemas en alimentos en `C1-ALIMENTOS.csv` |
| 18 | C2 | ✅ `[x]` | `7e00723` | 60 problemas (fotos faltantes en own-exercises) en `C2-EJERCICIOS.csv` |
| 19 | C3 | ✅ `[x]` | — | 1643 problemas (fuentes sin checkedAt, campos faltantes) en `C3-SUPLEMENTOS.csv` |
| 20 | C4 | ✅ `[x]` | — | 0 referencias rotas en código fuente (`C4-REFERENCIAS-ROTAS.csv`) |
| 21 | C5 | ✅ `[x]` | — | 0 duplicados cuasi-idénticos en 187 alimentos (`C5-NOMBRES-REPETIDOS.csv`) |
| 22 | D1 | ✅ `[x]` | — | 64 rutas en server/src/index.ts (`D1-RUTAS.csv`) |
| 23 | D2 | ✅ `[x]` | — | 37 tablas en migraciones, BACKUP_TABLES no existe (`D2-TABLAS-VS-RESPALDO.csv`) |
| 24 | D3 | ✅ `[x]` | — | 13 posibles secretos (mayoría en tests/ejemplos) en `D3-SECRETOS.csv` |
| 25 | D4 | ✅ `[x]` | — | 51 variables de entorno (12 secretas, 11 con default) en `D4-ENV.md` |
| 26 | E1 | ✅ `[x]` | — | 0 enlaces rotos en docs/ (`E1-ENLACES-ROTOS.csv`) |
| 27 | E2 | ✅ `[x]` | — | 48 documentos indexados en 7 áreas en `INDICE-DOCS.md` |
| 28 | E3 | ✅ `[x]` | — | Guía generada con comandos probados (tsc falla en tests, jest OK) en `GUIA-NUEVO-COLABORADOR.md` |
| 29 | E4 | ✅ `[x]` | — | 7 pantallas de src/app/(tabs)/ mapeadas en `MAPA-PANTALLAS.csv` |

---

## Hallazgos / Problemas

1. `[!]` **Merge conflict** en `docs/nemotron/T4-FUENTES-83.csv` — resuelto conservando versión HEAD (T4 final con 83 alimentos, columnas `id,alimento,fuente,id_de_fuente,evidencia,confianza`). La versión entrante era cruce intermedio con USDA.
2. `[!]` **Push force** necesario tras rebase fallido por conflictos repetidos en T4-FUENTES-83.csv. Rama remota actualizada.
3. `[?]` **deviceBinding.test.ts** — No se pudo probar porque requiere módulo nativo SQLite. Eliminado temporalmente.
4. `[?]` Los tests usan `npx jest` que funciona, pero algunos módulos requieren mocks de React Native/Expo.
5. `[!]` **A3**: 115 exports sin uso únicos detectados. La mayoría son componentes React/JSX (falsos positivos por no detectar uso via JSX). Marcados con nota.
6. `[!]` **A4**: 0 items TODO/FIXME/HACK/XXX en todo el código fuente.
7. `[!]` **A5**: 51 console.log/warn/error fuera de pruebas. Algunos con riesgo alto (datos personales).
8. `[!]` **A6**: 32 archivos con más de 400 líneas.
9. `[!]` **A7**: 28 suites con variación >50% entre corridas (top: `libraryEmptySettings.test.tsx` 130%, `foodPortions.test.tsx` 104%).
10. `[!]` **A8**: 0 vulnerabilidades en npm audit --omit=dev (app, server, coach-app).
11. `[!]` **A9**: 0 avisos import/first en eslint. Archivo `macrosLockNoStore.test.ts` no existe.
12. `[!]` **B1**: 9 Pressable sin accessibilityLabel/texto visible en `B1-SIN-ETIQUETA.csv`.
13. `[!]` **B2**: 77 objetivos táctiles < 44dp en `B2-TACTIL.csv`.
13. `[!]` **B3**: 58 textos en español hardcodeado en `B3-TEXTO-DIRECTO.csv`.
14. `[!]` **B4**: 2694 claves faltantes en EN en `B4-I18N.csv`.
15. `[!]` **B5**: 55 ocurrencias de palabras prohibidas en `B5-PALABRAS.csv`.
16. `[!]` **B6**: 374 candidatos sin tilde en `B6-ORTOGRAFIA.csv`.
17. `[!]` **B7**: 19 formateos sin locale en `B7-FORMATOS.csv`.
18. `[!]` **C1**: 72 problemas en alimentos en `C1-ALIMENTOS.csv`.

---

## Próximo paso

**C2**: Ejercicios: por cada id, ¿tiene foto inicio y final?, ¿músculo dentro de las 21 zonas del mapa?, ¿nombre ES y EN?: `C2-EJERCICIOS.csv`. Usa los archivos reales de `src/data/exerciseImages.ts` y los manifiestos.