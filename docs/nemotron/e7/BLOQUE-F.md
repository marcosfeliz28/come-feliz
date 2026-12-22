# Bloque F · Rendimiento · 8 tareas

Base `4b3d01bd`, rama `nemotron/trabajo-c51`, 21-dic-2026. Máquina: Windows 11, Node 24.21.0.
**Totales del bloque: HECHA 2 · PARCIAL 1 · NO VERIFICADO 5.**

### F01 · Pasos y orden del arranque — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### F02 · Listas largas virtualizadas — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### F03 · Peso en KB de cada imagen de ejercicio — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### F04 · Re-renderizados probables en Hoy y Entrenar — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### F05 · Consultas SQL repetidas en un mismo render — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### F06 · Temporizadores o suscripciones sin limpieza — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `e7-evidencia.mjs f06` → 3 sospechosos: `src/app/recipe.tsx`, `src/app/training-in-progress.tsx`, `src/lib/heavyMedia.ts`. Ningún `setInterval` sin `clearInterval` |
| V2 | PASA | Mismo sha256 `5eb919ae3c4c` |
| V3 | PASA | Una copia con `setInterval` sin limpiar → `setInterval 1 > clearInterval 0` |
| V4 | PASA | Los 3 son **falsos positivos** de la heurística: `recipe.tsx:103-105` devuelve directamente lo que da `navigation.addListener` desde `useEffect`, que es su limpieza; `training-in-progress.tsx:34-37` llama a `onFocus()` y `onBlur()` en la limpieza; `heavyMedia.ts:52` (`subscription.remove()`) y `:118` limpian |
| V5 | PASA | Cruce con `git grep -n "setInterval("`: hay 4 en la app y los 4 se limpian: `src/app/chat.tsx:208` y `:210` (`clearInterval` en `:214-215`), `src/lib/dayChange.ts:41` (`:44`) y `src/lib/useNow.ts:13` (`:16`) |

Resultado: no hay fugas en lo que detecta el script. Límite: la heurística compara cuentas por archivo y no sigue limpiezas que se hagan en otro archivo.

### F07 · Las 20 pruebas Jest más lentas — **PARCIAL**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | Desde `jest --json` de la línea base (`evidencia/f07-jest-lentas.txt`): 1.º `stress-app.test.ts` 104,8 s; 2.º `sw15Integration.test.tsx` 82,0 s; 3.º `flujos.test.tsx` 68,6 s; 4.º `loadErrorsFoodsPlans.test.tsx` 68,1 s; 5.º `supplement.test.tsx` 57,4 s… hasta el 20.º `storeStubs.test.ts` 18,3 s |
| V2 | NO VERIFICADO | No se repitió toda la suite |
| V3 | NO VERIFICADO | — |
| V4 | NO VERIFICADO | No se leyó el **porqué** de cada una |
| V5 | NO VERIFICADO | — |

Ojo: son tiempos de archivo con jest en paralelo; dependen de la carga de la máquina.

### F08 · Causa de las 2 pruebas del servidor que pasan de 5 s — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | En la línea base las 2 **fallan por tiempo**: `× limits each account's requests per hour 5021ms` (plans) y `× 10 nonces per user and 60 account requests per IP per hour 5023ms` (account) |
| V2 | PASA | Con `--testTimeout=60000` pasan: `Test Files 2 passed`, `Tests 59 passed (59)` |
| V3 | PASA | Medidas con `--reporter=verbose`: **6099 ms** y **5232 ms**. Superan el límite por defecto de vitest (5000 ms), lo que confirma que la causa es el tiempo y no un error de lógica |
| V4 | PASA | `server/test/plans.test.ts:147-152` hace **60** sincronizaciones seguidas (`PLANS_LIMITS.sync = 60`, `server/src/routes/plans.ts:58`) por el manejador completo antes de la petición 61, que espera 429. `server/test/account.test.ts:871` hace 10 nonces y 60 peticiones por IP (`server/src/routes/account.ts:56` y `:58`) |
| V5 | PASA | Las dos son las únicas de la suite que agotan el tiempo, y ambas repiten exactamente el número del límite en un bucle secuencial |

Propuesta, sin cambiar pruebas: subir el `testTimeout` solo en `server/vitest.config.ts` (p. ej. 15 s) o que esas pruebas fijen su propio límite. Editar las pruebas existentes está prohibido; decide Marcos.
