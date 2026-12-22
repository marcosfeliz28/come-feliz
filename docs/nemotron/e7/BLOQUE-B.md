# Bloque B · Pruebas nuevas (sin tocar las existentes) · 15 tareas

Base `4b3d01bd`, rama `nemotron/trabajo-c51`, 21-dic-2026. Ninguna prueba existente se editó ni se borró (`git diff` sobre archivos rastreados = 0 líneas).
**Totales del bloque: HECHA 6 · PARCIAL 0 · NO VERIFICADO 9.**

## Qué módulos no tenían prueba (base de B01–B05)
`node docs/nemotron/scripts/e7-evidencia.mjs b01` → **13 de 247** módulos de `src/lib` sin ninguna prueba que los importe:
`creditSources`, `decorativeSvg`, `mealIcons`, `permissionsInfo`, `personalRoutineStorageScope`, `qaTiming`, `qaTimingMarks/core`, `qaTimingStart`, `relief`, `retoTipTaps`, `useAccountEpochVersion`, `useActiveSessionIdentity`, `useNow`.
Cruce (V5): para los 13, `git grep -l -E "/<nombre>['\"]"` en los archivos de prueba = 0, y en el código de la app cada uno tiene de 1 a 8 usos.
Corrección propia: la primera versión del script daba **125** porque solo reconocía imports con `lib/<nombre>`. La revisión cruzada de 3 al azar (`bodyFat`, `weighFrequency`, `supplementsTaking`) los encontró con prueba; se corrigió el patrón y quedaron 13.

Prueba nueva para B01–B05: `src/lib/__tests__/e7LibSinPrueba.test.ts` (9 casos). Con ella en el árbol, `e7-evidencia.mjs b01` baja a **8** (13 − 5), lo que confirma que los cinco quedaron cubiertos (`evidencia/verificar.txt`).

### B01 · `creditSources.ts` — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `CI=true npx jest src/lib/__tests__/e7LibSinPrueba.test.ts` → `Tests: 9 passed` |
| V2 | PASA | `--no-cache` → `9 passed` |
| V3 | PASA | `!== remaining` cambiado por `> remaining` en `src/lib/creditSources.ts:17` → falla «rechaza lo que no suma». Revertido, `git diff` = 0 |
| V4 | PASA | `creditSources.ts:8` (`count`: entero ≥ 0), `:17` (suma = `remaining`), `:23` (orden fijo, sin ceros) |
| V5 | PASA | El caso «suma 3 y el total dice 4» coincide con la regla del comentario `:10` («adds up to `remaining`; otherwise null») |

### B02 · `relief.ts` — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `9 passed` |
| V2 | PASA | `--no-cache`: `9 passed` |
| V3 | PASA | `translateY: pressed ? 2` → `1 failed, 8 passed`. Revertido, diff = 0 |
| V4 | PASA | `relief.ts:18` (`transform` siempre lista, aviso de caída en Android), `:17` (sombra de 1 o 4 px) |
| V5 | PASA | Los colores claro y oscuro de `LIPS` (`:8-11`) son distintos, como comprueba la prueba |

### B03 · `mealIcons.ts` — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `9 passed` |
| V2 | PASA | `--no-cache`: `9 passed` |
| V3 | PASA | Comentada la línea `snack` → `1 failed`. Revertido, diff = 0 |
| V4 | PASA | `mealIcons.ts:6-11` (4 comidas), `:13` (`MANUAL_ART`) |
| V5 | PASA | Las 4 claves coinciden con `MealType` (tsc limpio con la prueba) |

### B04 · `permissionsInfo.ts` — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `9 passed` (2 casos: los 3 botones y que un fallo al abrir los ajustes no lanza) |
| V2 | PASA | `--no-cache`: `9 passed` |
| V3 | PASA | Ruta cambiada a `/privacy` → `1 failed`. Revertido, diff = 0 |
| V4 | PASA | `permissionsInfo.ts:17-21` (aviso y botones), `:20` (`openSettings().catch(() => undefined)`) |
| V5 | PASA | Las claves de texto de la prueba existen en `src/i18n/es.ts` (la prueba de paridad `translations.test.ts` pasa) |

### B05 · `retoTipTaps.ts` — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `9 passed`: abre el día una sola vez; no abre toques de hace más de 24 h, del futuro (+2 min), sin fecha, sin ruta ni vacíos |
| V2 | PASA | `--no-cache`: `9 passed` |
| V3 | PASA | Quitada la condición de 24 h (`retoTipTaps.ts:45`) → falla el caso «más de un día». Revertido, diff = 0 |
| V4 | PASA | `retoTipTaps.ts:15` (`RECENT_TAP_MS`), `:45` (ventana de tiempo), `:47` (no repetir el mismo id) |
| V5 | PASA | `tsc --noEmit` de la app = exit 0 con la prueba nueva |

### B06 · `dailyHistory.ts` (bisiestos, cambio de hora, regla del año) — **NO VERIFICADO**
V1–V5: NO VERIFICADO. No se escribió.

### B07 · Bloqueo de macros por plan (`personalizedMacros.ts`) — **NO VERIFICADO**
V1–V5: NO VERIFICADO. No se escribió.

### B08 · Descarga de la dieta (`saveDietImage.ts`) — **NO VERIFICADO**
V1–V5: NO VERIFICADO. No se escribió.

### B09 · `preview21.ts`: 21 días completos — **NO VERIFICADO**
V1–V5: NO VERIFICADO. No se escribió.

### B10 · `zoneRoles.ts`: zonas, roles e ID únicos — **NO VERIFICADO**
V1–V5: NO VERIFICADO. No se escribió.

### B11 · `server/src/lib/backup.ts` con tablas vacías o ausentes — **NO VERIFICADO**
V1–V5: NO VERIFICADO. No se escribió. Ya existen `server/test/backup.test.ts` y `backup-tables.test.ts`, que no se revisaron para estos casos.

### B12 · Central: cola con 20 peticiones firmadas simultáneas — **NO VERIFICADO**
V1–V5: NO VERIFICADO. Existe `server/test/coach-client-queue.test.ts` (reintento tras `coach_replay`, líneas 62 y 69), pero no prueba 20 a la vez.

### B13 · Propiedades: kg/lb y cm/pulgadas con semilla fija — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### B14 · Propiedades: el orden de las comidas no cambia el total — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### B15 · Prueba que falla si un texto no tiene su traducción — **HECHA (ya existía)**
No hizo falta una prueba nueva: `src/i18n/__tests__/translations.test.ts:26` («have the same keys») ya lo exige en los dos sentidos.
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `CI=true npx jest src/i18n/__tests__/translations.test.ts src/i18n/__tests__/i18nUsage.test.ts` → `7 passed` |
| V2 | PASA | Pasa también en la corrida completa de la línea base |
| V3 | PASA | Con una clave `e7SoloEs` añadida solo en `src/i18n/es.ts` → `2 failed, 2 passed`. Revertido, `git diff` = 0 |
| V4 | PASA | `translations.test.ts:26` (mismas claves) y `:30` (mismos marcadores, sin textos vacíos) |
| V5 | PASA | Conteo independiente `e7-evidencia.mjs c07`: **3225** claves en es y **3225** en en, 0 de un solo lado |
