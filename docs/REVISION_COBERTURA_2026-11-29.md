# Revisión de cobertura de pruebas, 29 de noviembre de 2026

Alcance: `src/lib/**/*.ts` (lógica de la app). Solo se añadieron pruebas (`src/lib/__tests__/*.coverage.test.ts`); no se cambió ningún comportamiento de la app, no se tocó `src/app/**` y no hay pruebas dentro de `src/app`.

Medición: `npx jest --coverage --coverageReporters=json-summary --collectCoverageFrom='src/lib/**/*.ts'`, excluyendo las propias pruebas. Rama base: `origin/claude/expo-calorie-counter-app-8ltevm` (7a6ac4b).

## Resultado global de `src/lib`

| Métrica | Antes | Después |
|---|---|---|
| Líneas | 88,48 % | 96,17 % |
| Sentencias | 86,52 % | 94,08 % |
| Ramas | 84,92 % | 90,39 % |
| Funciones | 85,01 % | 94,11 % |

Pruebas añadidas: 194 en 16 archivos nuevos (193 activas y 1 `it.skip` por un error real, ver más abajo).

## Cómo se eligieron los módulos

Las áreas prioritarias del encargo (metas y nutrición, respaldos y restauración, fechas, validación, planes y niveles) ya estaban casi completas antes de empezar: `nutrition`, `dates`, `backup`, `validate`, `tiers`, `plans`, `planSync` y similares estaban entre el 97 % y el 100 %. Los módulos con menos cobertura y lógica real eran otros, así que se tomaron los 15 más bajos con lógica propia, y se añadió `credits.ts` por estar en el área de compras.

Quedaron fuera, a propósito: `chatDeps.ts`, `routineStore.ts` y `useNow.ts` (cableado o gancho de 3 a 20 líneas sin decisiones), y `chatAudio.ts`, `ads.ts`, `webAlert.ts` y `foreground.ts` (envoltorios de módulos nativos o de interfaz). `openfoodfacts.ts`, `genericFoods.ts`, `accountState.ts`, `startup.ts` e `intakeDraft.ts` siguen entre el 77 % y el 94 %.

## Antes y después por módulo

| Módulo | Líneas antes | Líneas después | Ramas antes → después | Pruebas |
|---|---|---|---|---|
| `diagnostics.ts` | 0 % (0/89) | 100 % (89/89) | 0 % → 81,25 % | 11 |
| `chatKeys.ts` | 0 % (0/13) | 100 % (13/13) | 0 % → 100 % | 5 |
| `guideTemplateSync.ts` | 0 % (0/8) | 100 % (8/8) | 0 % → 100 % | 6 |
| `guideTemplateRuntime.ts` | 0 % (0/17) | 100 % (17/17) | 0 % → 100 % | 6 |
| `files.ts` | 4,34 % (1/23) | 100 % (23/23) | 0 % → 100 % | 8 |
| `backupExclusionNative.ts` | 9,09 % (1/11) | 100 % (11/11) | 0 % → 100 % | 7 |
| `notifications.ts` | 12,5 % (7/56) | 100 % (56/56) | 2,27 % → 100 % | 18 |
| `coachMessages.ts` | 16,66 % (4/24) | 100 % (24/24) | 24 % → 100 % | 15 |
| `meals.ts` | 16,66 % (1/6) | 100 % (6/6) | 30,76 % → 100 % | 5 |
| `purchases.ts` | 69,47 % (66/95) | 100 % (95/95) | 61,42 % → 98,57 % | 18 |
| `foods.ts` | 70 % (21/30) | 100 % (30/30) | 63,26 % → 100 % | 21 |
| `format.ts` | 70,37 % (19/27) | 100 % (27/27) | 73,68 % → 100 % | 13 |
| `api.ts` | 73,91 % (51/69) | 100 % (69/69) | 75 % → 95,83 % | 38 |
| `pendingPhotos.ts` | 75 % (6/8) | 100 % (8/8) | 100 % → 100 % | 5 |
| `planSyncRunner.ts` | 80 % (28/35) | 100 % (35/35) | 70,96 % → 96,77 % | 14 |
| `credits.ts` (extra) | 80 % (4/5) | 100 % (5/5) | 40 % → 100 % | 4 |

## Qué se probó (casos límite)

- Fechas y zonas horarias: todas las pruebas corren en `America/New_York` (`jest.global-setup.js`). `format.ts` se probó en los días de cambio de hora (8 de marzo y 1 de noviembre de 2026) y `meals.ts` en cada frontera horaria (10:59/11:00, 14:59/15:00, 17:59/18:00, 21:59/22:00) y en el día de 23 horas. `notifications.ts` usa un reloj fijo y comprueba la zona del teléfono y su respaldo a UTC.
- Entradas inválidas y datos vacíos: números no finitos, recetas sin ingredientes o con 0 porciones, entradas con 0 g, listas de dispositivos con elementos corruptos, identificadores de cuenta mal formados, mensajes del coach corruptos o con fecha futura.
- Límites: archivo de respaldo de exactamente 20 MB frente a un byte más, con tamaño conocido y desconocido; trozos de 200 eventos; plantilla de más de 300 000 caracteres.
- Compras: sin clave, sin módulo nativo (Expo Go), arranque fallido, catálogo de la tienda, canje de códigos por plataforma, y que los registros solo lleven el código de error (nunca el identificador del usuario).
- Seguridad de planes y retos: firma ed25519 de la plantilla y de los servicios (clave errónea, cuerpo alterado, JSON roto, cuenta distinta).
- Respaldos: `files.ts` (copia previa a restaurar) y `diagnostics.ts` sobre SQLite real (`node:sqlite`): migración que falla y se revierte, huérfanos, respaldo propio inválido o que no se puede crear.
- Red: reintento único de la sesión, tiempo agotado, cuerpos de error sin JSON.

## Errores encontrados (no corregidos)

1. **`planSyncRunner.runPlanSync`: una respuesta sin lista `services` borra los servicios comprados del teléfono.**
   Línea: `verifiedServices(account, Array.isArray(answer.services) ? answer.services : [], ...)`. Si el servidor responde 200 con un cuerpo mal formado (sin `services`, por ejemplo una página intermedia de un portal cautivo con JSON vacío), el resultado es «cero servicios» y `saveServerServices` elimina de la base local todos los servicios de pago con sus marcas y su cola, y devuelve `status: 'ok'`. El encabezado del archivo promete lo contrario («nada local se elimina por una respuesta en la que no se puede confiar»). Arreglo sugerido: tratar un `services` que no sea lista como error (`status: 'error'`) y no guardar.
   Prueba: `src/lib/__tests__/planSyncRunner.coverage.test.ts`, «BUG: an answer whose `services` is not a list stores nothing», marcada `it.skip`. Se comprobó que falla al quitar el `skip`.

Observación sin confirmar (no es un `it.skip`): `diagnostics.ts`, en la versión web, ejecuta la comprobación `orphan_cleanup` con `withTransactionAsync` y no con una transacción exclusiva; si en la web las claves foráneas están activas, insertar huérfanos a propósito fallaría y la comprobación saldría como fallo falso. No se pudo verificar sin un navegador.

## Notas

- `src/lib/voice.ts` no se puede instrumentar para cobertura (`babel-plugin-istanbul`: «Container is falsy»), por lo que `jest --coverage` marca su suite como fallida y `voice.ts` no aparece en las cifras de antes ni de después. Sin `--coverage` la suite pasa. Ya ocurría antes de este trabajo.
- Los nuevos archivos siguen el estilo existente (`jest.mock` de módulos nativos, SQLite real donde ya se usaba, `jest.isolateModules` para estado de módulo). Cada uno se puede ejecutar solo.
- Comprobaciones finales: `npx tsc --noEmit && npx eslint . --max-warnings=0 && npx jest`, ejecutado dos veces, sin errores.
