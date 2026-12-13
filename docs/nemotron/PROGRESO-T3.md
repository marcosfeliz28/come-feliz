# PROGRESO T3 — Nemotron

**Fecha inicio:** 2026-12-13
**Commit base:** `ca56ce4` (candidata 35)

---

## Estado inicial

- Rama: `nemotron/trabajo-1`
- Merge con `origin/claude/expo-calorie-counter-app-8ltevm` → **CONFLICTO en `docs/nemotron/T4-FUENTES-83.csv`**

### Detalle del conflicto

```
CONFLICT (add/add): Merge conflict in docs/nemotron/T4-FUENTES-83.csv
```

**HEAD (mi versión T4):** 83 alimentos con columnas `id,alimento,fuente,id_de_fuente,evidencia,confianza` — datos detallados de fuentes (INABIE, MIREX, FNDDS, FDC, primarias).

**Incoming (Claude):** 83 alimentos con columnas `id_pendiente,alimento,coincidencia,id_csv,nombre_csv,fuente_csv,estado_verificacion_csv,nota` — tabla de cruce con USDA, estado "sin coincidencia" / "exacta" / "aproximada".

**Diferencia:** Son dos vistas distintas de los mismos 83 alimentos. Mi versión es el resultado final de T4 (fuentes validadas). La de Claude es el cruce intermedio con USDA.

**Acción requerida:** Decidir qué versión conservar o cómo fusionar. No resuelvo a ciegas — espero instrucción.

---

## Tareas T3 (29 total)

| # | ID | Estado | Notas |
|---|-----|--------|-------|
| 1 | A1 | pendiente | |
| 2 | A2 | pendiente | CAMBIO |
| 3 | A3 | pendiente | |
| 4 | A4 | pendiente | |
| 5 | A5 | pendiente | |
| 6 | A6 | pendiente | |
| 7 | A7 | pendiente | |
| 8 | A8 | pendiente | |
| 9 | A9 | pendiente | CAMBIO |
| 10 | A10 | pendiente | |
| 11 | A11 | pendiente | |
| 12 | A12 | pendiente | |
| 13 | A13 | pendiente | |
| 14 | A14 | pendiente | |
| 15 | A15 | pendiente | |
| 16 | A16 | pendiente | |
| 17 | A17 | pendiente | |
| 18 | A18 | pendiente | |
| 19 | A19 | pendiente | |
| 20 | A20 | pendiente | |
| 21 | B1 | pendiente | |
| 22 | B2 | pendiente | |
| 23 | B3 | pendiente | |
| 24 | B4 | pendiente | |
| 25 | B5 | pendiente | |
| 26 | C1 | pendiente | |
| 27 | C2 | pendiente | |
| 28 | D1 | pendiente | |
| 29 | E4 | pendiente | |

---

## Hallazgos / Problemas

1. `[!]` **Merge conflict** en `docs/nemotron/T4-FUENTES-83.csv` — dos formatos distintos para los mismos 83 alimentos. Esperando instrucción para resolver.

---

## Próximo paso

Leer `docs/ENCARGO_NEMOTRON_3.md` completo para ver las 29 tareas y el PROTOCOLO ANTI-ERROR.