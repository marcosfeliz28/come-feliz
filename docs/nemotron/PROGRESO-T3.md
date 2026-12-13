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
| 2 | A2 | ✅ `[x]` | `HEAD` | CAMBIO: 15 tests nuevos para funciones puras |
| 3 | A3 | pendiente | — | |
| 4 | A4 | pendiente | — | |
| 5 | A5 | pendiente | — | |
| 6 | A6 | pendiente | — | |
| 7 | A7 | pendiente | — | |
| 8 | A8 | pendiente | — | |
| 9 | A9 | pendiente | — | CAMBIO |
| 10 | B1 | pendiente | — | |
| 11 | B2 | pendiente | — | |
| 12 | B3 | pendiente | — | |
| 13 | B4 | pendiente | — | |
| 14 | B5 | pendiente | — | |
| 15 | B6 | pendiente | — | |
| 16 | B7 | pendiente | — | |
| 17 | C1 | pendiente | — | |
| 18 | C2 | pendiente | — | |
| 19 | C3 | pendiente | — | |
| 20 | C4 | pendiente | — | |
| 21 | C5 | pendiente | — | |
| 22 | D1 | pendiente | — | |
| 23 | D2 | pendiente | — | |
| 24 | D3 | pendiente | — | |
| 25 | D4 | pendiente | — | |
| 26 | E1 | pendiente | — | |
| 27 | E2 | pendiente | — | |
| 28 | E3 | pendiente | — | |
| 29 | E4 | pendiente | — | |

---

## Resumen A2 completado (15 tests creados)

| Test | Archivo | Tests | Función probada |
|------|---------|-------|-----------------|
| 1 | decorativeSvg.test.ts | 2 | decorativeSvg |
| 2 | aiRows.test.ts | 5 | aiRows |
| 3 | diaryNavigation.test.ts | 6 | diaryNavigation |
| 4 | chartLayout.test.ts | 6 | chartLayout |
| 5 | ads.web.test.ts | 10 | ads.web |
| 6 | dataSources.test.ts | 9 | dataSources |
| 7 | exerciseThumb.test.ts | 4 | exerciseThumb |
| 8 | backupExclusionNative.test.ts | 4 | backupExclusionNative |
| 9 | bodyFat.test.ts | 17 | bodyFat |
| 10 | chartData.test.ts | 17 | chartData |
| 11 | chatDeps.test.ts | 6 | chatDeps |
| 12 | coachTips.test.ts | 17 | coachTips |
| 13 | foodArt.test.ts | 30 | foodArt |
| 14 | deviceDataPolicy.test.ts | 8 | deviceDataPolicy |
| 15 | foodRowLayout.test.ts | 7 | foodRowLayout |
| **Total** | | **147** | **15 funciones puras** |

---

## Hallazgos / Problemas

1. `[!]` **Merge conflict** en `docs/nemotron/T4-FUENTES-83.csv` — resuelto conservando versión HEAD (T4 final con 83 alimentos, columnas `id,alimento,fuente,id_de_fuente,evidencia,confianza`). La versión entrante era cruce intermedio con USDA.
2. `[!]` **Push force** necesario tras rebase fallido por conflictos repetidos en T4-FUENTES-83.csv. Rama remota actualizada.
3. `[?]` **deviceBinding.test.ts** — No se pudo probar porque requiere módulo nativo SQLite. Eliminado temporalmente.
4. `[?]` Los tests usan `npx jest` que funciona, pero algunos módulos requieren mocks de React Native/Expo.

---

## Próximo paso

**A3**: Exports sin uso en `src/`: `A3-EXPORTS-SIN-USO.csv` (archivo, nombre, comprobación por grep). Solo informe.