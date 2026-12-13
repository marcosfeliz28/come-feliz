# PROGRESO T4 — Nemotron

**Fecha inicio:** 2026-12-13
**Commit base:** `9caffa34` (merge con origin/claude/expo-calorie-counter-app-8ltevm @ da9e7b0a)
**79ff15fe confirmado en historial:** sí (ancestro de HEAD)

---

## Estado inicial

- Rama: `nemotron/trabajo-1`
- Merge completado con `origin/claude/expo-calorie-counter-app-8ltevm` (da9e7b0a)
- Candidata 38 bundle y LEEME.md traídos por el merge
- 79ff15fe confirmado como ancestro de HEAD

---

## 9 Tareas devueltas del Encargo 3 (pendientes de rehacer)

| # | ID | Estado | Commit | Notas |
|---|-----|--------|--------|-------|
| 1 | A3 | ✅ `[x]` | `8009681c` | 1718 exports sin uso; LeafArt/SupplementNotice ya no aparecen |
| 2 | A4 | ✅ `[x]` | `c6f81c67` | 2 TODOs (intake.tsx:25, intakeQuestions.ts:10) |
| 3 | A8 | ✅ `[x]` | `8b731fc4` | 27 vulns en app (1 critical, 8 high, 18 moderate); server/coach-app 0 |
| 4 | B2 | ✅ `[x]` | `27ee9f08` | 77 objetivos táctiles < 44dp; redeem/EdTabBar OK |
| 5 | D2 | ✅ `[x]` | `28bb7e1d` | 37 tablas; BACKUP_TABLES no existe (backup.ts no existe) |
| 6 | D3 | ✅ `[x]` | `46efbdde` | 13 secretos (mismos que antes; .dev.vars.example, tests, docs) |
| 7 | E2 | ✅ `[x]` | `36829577` | 48 documentos en 7 áreas; rutas con /; 0 faltantes |
| 8 | E4 | ✅ `[x]` | `7e6a384e` | 7 pantallas de src/app/(tabs)/ (estado actual repo) |
| 9 | E3 | ✅ `[x]` | `23ef2c45` | aiRows.test.ts corregido; tsc 0 errores (coachTips pre-existente) |

---

## Encargo 4 — 12 tareas difíciles (H1–H12)

| # | ID | Estado | Commit | Notas |
|---|-----|--------|--------|-------|
| 10 | H7 | ✅ `[x]` | `2498f906` | 0 ciclos, 354 archivos, 0 prohibidos en `H7-GRAFO.md` |
| 11 | H10 | ✅ `[x]` | `329c742e` | 26 pares imágenes compartidas, 611 ejercicios en `H10-FOTOS.csv` |
| 12 | H11 | ✅ `[x]` | `ec9f38ca` | 17 incoherencias (13 duracion, 4 precio) en `H11-COHERENCIA.csv` |
| 13 | H4 | pendiente | — | Referencia independiente fórmulas |
| 14 | H3 | pendiente | — | Prueba mutaciones macros/metas |
| 15 | H1 | pendiente | — | Restaurar desde copia diaria |
| 16 | H5 | pendiente | — | Fuzz del servidor |
| 17 | H6 | pendiente | — | Autorización: saltársela |
| 18 | H8 | pendiente | — | Regla lint: etiquetas accesibles |
| 19 | H2 | pendiente | — | Índice ligero suplementos |
| 20 | H9 | pendiente | — | Traducción EN claves faltantes |
| 21 | H12 | pendiente | — | Mapa riesgos 1.0 |

---

## Hallazgos / Problemas

1. `[!]` **Bundles candidata 36/37/38 no aplicables directamente** — requieren commit base a1fa5766 (candidata 35) que no está en el repo. El merge trajo candidata 38 bundle + LEEME.md pero no los commits. 79ff15fe SÍ es ancestro de HEAD (9caffa34).
2. `[!]` **Cambios de candidata 38 no están en código** — EXPO_PUBLIC_QA_TIMINGS no encontrado; tests de suplementos independientes no existen.
3. `[?]` Las 9 tareas devueltas deben rehacerse sobre la base actual (candidata 38 level).

---

## Próximo paso

**A3 rehacer**: Exports sin uso — corregir las 2 filas con archivos inexistentes (LeafArt.tsx, SupplementNotice.tsx).