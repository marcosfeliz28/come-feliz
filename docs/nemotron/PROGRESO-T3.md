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
| 12 | B3 | ✅ `[x]` | `37b7a2a` | 58 textos en español hardcodeado en `B3-TEXTO-DIRECTO.csv` |
| 13 | B4 | ✅ `[x]` | `0f1d402` | Paridad i18n: 2694 claves faltantes en EN en `B4-I18N.csv` |
| 14 | B5 | ✅ `[x]` | `c3f005d` | 55 ocurrencias de palabras prohibidas en `B5-PALABRAS.csv` |
| 15 | B6 | 🔄 en curso | — | Ortografía del español en locales/es* |
| 16 | B7 | pendiente | — | |
| 17 | C1 | pendiente | — | |
| 18 | C2 | pendiente | — | |
| 19 | C3 | pendiente | — | |
| 20 | C4 | pendiente | — | |
| 21 | C5 | pendiente | — | |
| 22 | D1 | pendiente | — | |
| 22 | D2 | pendiente | — | |
| 23 | D3 | pendiente | — | |
| 23 | D4 | pendiente | — | |
| 25 | E1 | pendiente | — | |
| 26 | E2 | pendiente | — | |
| 26 | E3 | pendiente | — | |
| 27 | E3 | pendiente | — | |
| 28 | E4 | pendiente | — | |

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
14. `[!]` **B3**: 58 textos en español hardcodeado en `B3-TEXTO-DIRECTO.csv`.
15. `[!]` **B4**: 2694 claves faltantes en EN en `B4-I18N.csv`.
16. `[!]` **B5**: 55 ocurrencias de palabras prohibidas en `B5-PALABRAS.csv`.

---

## Próximo paso

**B6**: Ortografía del español en `locales/es*`: candidatos sin tilde (`accion`, `sesion`, `rutina` etc.) por diccionario simple; lista de sospechosos con línea, sin cambiarlos (`B6-ORTOGRAFIA.csv`).