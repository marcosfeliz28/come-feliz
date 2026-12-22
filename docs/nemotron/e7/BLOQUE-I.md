# Bloque I · Mejoras propuestas (solo propuesta con parche) · 8 tareas

Base `4b3d01bd`, rama `nemotron/trabajo-c51`, 21-dic-2026.
**Totales del bloque: HECHA 0 · PARCIAL 0 · NO VERIFICADO 8.**

Ninguna de las 8 tiene parche: una propuesta sin `.diff` comprobado (aplica, tsc y jest) no cumple el encargo, y no se marcan como hechas. Para quien las retome, lo que se encontró por el camino:

### I01 · Mensajes de error más claros en las 10 pantallas con más formularios — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### I02 · Estados vacíos con una acción útil — **NO VERIFICADO**
V1–V5: NO VERIFICADO. Ya existe un componente común, `EmptyState` (`src/components/ui.tsx`, citado en C09).

### I03 · Atajos en Hoy: repetir la comida de ayer y la última rutina — **NO VERIFICADO**
V1–V5: NO VERIFICADO. Existe la pantalla `src/app/copy-meal.tsx`, que habría que revisar antes de proponer otra.

### I04 · Resumen semanal compartible como imagen — **NO VERIFICADO**
V1–V5: NO VERIFICADO. Técnica de referencia: `src/lib/saveDietImage.ts` (sin revisar).

### I05 · Recordatorio de agua según la meta — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### I06 · Búsqueda de alimentos tolerante a tildes y errores — **NO VERIFICADO**
V1–V5: NO VERIFICADO. Lo de las tildes **ya existe**: `src/lib/search.ts:9` hace `.normalize('NFD')` (igual que `foodArt.ts:36` y `supplements.ts:714`). Falta saber si la búsqueda de alimentos pasa por ahí y si tolera errores de escritura.

### I07 · Mapa: directos primero, luego indirectos — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### I08 · Ideas de MyFitnessPal que faltan, con valor y costo — **NO VERIFICADO**
V1–V5: NO VERIFICADO. Antes de empezar conviene leer `docs/MEJORAS_COMPETENCIA.md`.
