# Estado de la resolución de la doble auditoría

Respuesta a `COME_FELIZ_RESOLUCION_FINAL_PARA_CLAUDE.md` (resolución consolidada de ChatGPT y Gemini,
recibida el 1 de octubre de 2026).

- **Commit verificado:** `3d19f7d`. Las líneas citadas son de ese commit; los arreglos vienen después.
- **Commits de arreglos:** `f9f22f0` (datos), `39baee3` (privacidad y accesibilidad), `bb12983`
  (servidor) y el de este documento.

**Método.** Tres revisiones de solo lectura, en paralelo, compararon cada punto con el código y sus
pruebas: servidor (V01–V12), datos del teléfono (D01–D08) y privacidad y experiencia (V13, P, M). Se
exigió archivo y línea, y solo se marcó «probado» cuando existía la prueba. Después corregí lo
confirmado, con una prueba por arreglo.

**Esto no es una auditoría clínica ni legal**, ni sustituye las pruebas en teléfonos reales ni en el
sandbox de las tiendas (ver «Límites» al final).

**Estados** (los de la resolución):
- **corregido y probado**
- **no reproducido** (el código ya lo cubre y hay prueba)
- **cubierto sin prueba**
- **propuesto**
- **bloqueado por decisión**
- **no aplicable** (con justificación)

## 1. Errores de las auditorías (R01–R13)

| ID | Estado | Qué se hizo |
|---|---|---|
| R01 | Aceptado | Este documento separa evidencia, desacuerdo y pendientes con los estados de la resolución. |
| R02 | Aceptado | No se aplica 2,2 g/kg ni 35 % como límite. Se mantiene la decisión del dueño (45–55 %), pendiente de un profesional. |
| R03 | **corregido y probado** (`3d19f7d`) | Con el tope de 3 g/kg, las calorías liberadas van a carbohidratos hasta el 26 % y el resto a grasa. La app muestra el porcentaje real y explica el tope. Prueba de 4.320 perfiles extremos: sin negativos ni NaN, y los macros suman las kcal (±10). |
| R04 | Aceptado | El ejemplo de 60 kg y 2.400 kcal está en las pruebas: 180 g de proteína (30 %), 156 g de carbohidratos (26 %) y 117 g de grasa (44 %, antes 47 %). |
| R05 | Aceptado | No hay umbral de 5 días. El gasto estimado pasa a la fase 7, con requisitos de datos por diseñar y probar. |
| R06 | Aceptado | GLP-1 y glucosa (32 y 33) quedan como «pendiente clínico» en `docs/HOJA_DE_RUTA.md`. |
| R07 | Aceptado | Coach sigue con las compras de las tiendas; no se pasa a cobro externo. |
| R08 | Aceptado | Avisos en contexto (reparto alto en proteína, permiso de IA); no hay un aviso obligatorio antes de pagar. |
| R09 | Aceptado | 13 y 14 siguen en la fase 6. |
| R10 | Aceptado | 34 (texto a IA) es distinta de la foto con IA actual. |
| R11 | Aceptado | El respaldo en la nube sigue en la fase 9. |
| R12 | Aceptado | No se declara ninguna auditoría completada. |
| R13 | **corregido** | El catálogo viejo con PRO quedó marcado como sustituido en `CLAUDE.md`, sin borrarlo. |

## 2. Seguridad, identidad, pagos y costos (servidor)

| ID | Estado | Evidencia en `3d19f7d` | Cambio y prueba / qué falta |
|---|---|---|---|
| V01 | no reproducido | `lib/session.ts:101-121` (usuario del `sub` firmado); `X-App-User-Id` ignorado | `session.test.ts` «knowing a real appUserId without the private key gives no access», `credits.test.ts:523`, `account.test.ts:398,454` |
| V02 | **corregido y probado** | La clave no estaba ligada al contenido: K con foto A y luego K con foto B devolvía el resultado de A | Migración `0008_request_hash.sql` y `requestHash` (SHA-256 de foto, tipo e idioma). Otra petición con una clave usada recibe `422 idempotency_key_reused`. Pruebas en `idempotency.test.ts`: «the same key with another photo or language is refused…» y «rows from before request hashes keep replaying» |
| V03 | no reproducido | `idempotency.ts:452-669`, `maintenance.ts:14-31` | `attempts.test.ts` (respuesta perdida, fallo de `markDone`, ambiguo, compensación exactamente una vez); `quota.test.ts:182` |
| V04 | no reproducido | Catálogo fijo `credits.ts:30-34`; Bearer en tiempo constante `webhooks.ts:32-40`; dedupe de eventos `revenuecat.ts:398-420` | `webhook.test.ts`, `credits.test.ts`. Las compras sandbox dan créditos: ver decisiones |
| V05 | no reproducido, con un hueco de diseño | `session.ts:70-78`; nonce de un solo uso `account.ts:113-141` | Hueco: el primer teléfono vinculado no se puede revocar (su id es el de la cuenta). **Propuesto** para la fase 9 |
| V06 | no reproducido | Legacy desactivado por defecto; 503 JSON y 404; comparación en tiempo constante | `legacy.test.ts`, `token.test.ts`. Doc de `AUDITORIA.md` corregida (cuerpo del 503) |
| V07 | no reproducido, con un ajuste | Límites de bytes por ruta; Zod; cupos de intentos, diario y global; límites por IP | **Corregido:** los límites por IP (30 sesiones, 60 consultas a RevenueCat, 30 de cuenta) bloquearían a clientes reales detrás de la IP compartida de una operadora (CGNAT). Ahora valen 300/300/60 y se configuran en `wrangler.jsonc`. Prueba en `session.test.ts`. `/v1/products` y `analyze-photo` no tienen límite por IP (la segunda exige sesión y créditos): **propuesto** con una regla de Cloudflare |
| V08 | **corregido y probado** | Todo escapado (`legal.ts`, `layout.ts`, `admin.ts`); SQL con `bind`; ningún `console.*` con ids | Faltaba una prueba de XSS: añadida en `products.test.ts` («an app or coach name with HTML is shown as text on every page») |
| V09 | no reproducido | `RcBudget` y `AbortController`; 429, 5xx y JSON inválido → 502 | `revenuecat-timeouts.test.ts` |
| V10 | no reproducido | Modelo configurable; prompt fijo; solo `es`/`en` llegan al modelo; salida saneada | `sanitize.test.ts`, `analyze.test.ts`. El texto dentro de una foto solo puede influir en `name` y `notes`, que ve el mismo usuario |
| V11 | no reproducido | Límite de bytes y tipos reales; la imagen no se guarda; costo por llamada en `ai_calls` | `validation.test.ts`, `attempts.test.ts:576`. Los timeouts quedan con costo `NULL` (no hay datos de uso) |
| V12 | **bloqueado por decisión** | Día de RD (UTC-4) fijo por petición; compensación al mismo día | Al vencer un mes de Coach sin Plus, los créditos que quedan se ven pero `analyze-photo` responde 401. Contradecía «las fotos no vencen»; `PUBLICAR.md` ya lo dice. Ver decisión D-1 |
| Documentación | **corregido** | `API.md` decía que una repetición no consulta RevenueCat | La identidad se comprueba antes de buscar la clave; documentado (401, 429 o 502 posibles en una repetición, sin perder el resultado). Mover la búsqueda antes queda **propuesto** |

## 3. Datos del teléfono, respaldos y migraciones

| ID | Estado | Evidencia en `3d19f7d` | Cambio y prueba / qué falta |
|---|---|---|---|
| D01 | **corregido y probado** | Validación completa antes de borrar, una transacción, `foreign_key_check`, INSERT simple; pero la copia para deshacer no se validaba, y el límite de 20 MB no se comprobaba si el teléfono no daba el tamaño | La copia y la restauración van en una sola transacción. Solo se guarda una copia que se pueda restaurar, y si no, la app dice que no hay deshacer. Se mide el texto cuando no hay tamaño. Pruebas en `backup.sqlite.test.ts`: «keeps no undo copy when the current data could not be restored itself…» y «undoes a restore with the copy it kept…» |
| D02 | **corregido y probado** | `repo.ts:215-224` devolvía cualquier JSON como alimento, y `food.tsx:79` fallaba | `sanitizeFoodItem` en `validate.ts`. Prueba «only uses well-formed foods from the download cache» |
| D03 | cubierto sin prueba | Cola de escrituras más transacción exclusiva | La copia y la restauración ya no van en dos turnos separados. Las pruebas simulan `src/db/index.ts`; falta probarlo en un teléfono |
| D04 | no reproducido, en parte | Cada migración con su `user_version` en una transacción | Prueba de migración con datos (`backup.sqlite.test.ts:274`). Falta probar un fallo a mitad de migración |
| D05 | **corregido y probado** | `weight.tsx` recalculaba metas sin validarlas (175 kg → 525 g de proteína → respaldos rechazados); con el reparto por defecto, personas de unos 167 kg o más no podían terminar la bienvenida | `goalsForProfile` (solo guarda metas válidas) y tope absoluto de 500 g de proteína. Pruebas: «a weight far above the profile never saves goals a backup would refuse», la malla de `logic.test.ts` y el viaje de ida y vuelta con los dos repartos |
| D06 | **corregido y probado** | Las entradas guardan su copia de nutrientes; pero editar una entrada vieja pisaba la caché del producto con esa copia | Al editar ya no se guarda en caché, y el favorito usa la versión actual (`food.tsx`). Queda una deriva de redondeo (0,1 g y 2 decimales) al reabrir y guardar: **propuesto** |
| D07 | no aplicable | Perfiles de familia: no existen (fase 9) | — |
| D08 | no aplicable | Respaldo en la nube: no existe (fase 9) | — |
| Nuevo | **corregido y probado** | Borrar una receta en el teléfono dejaba sus ingredientes: la conexión exclusiva de expo-sqlite no aplica `ON DELETE CASCADE`, y luego ningún respaldo se podía importar | `deleteRecipe` borra los ingredientes explícitamente, y al abrir la base se limpian los ya huérfanos. Prueba «deleting a recipe removes its ingredients even where foreign keys are not enforced» |
| Nuevo | **corregido y probado** | Un perfil guardado con 100 años se perdía al año siguiente | Margen de 120 años para perfiles guardados. Prueba en `audit-fixes.test.ts` |
| M03 | no reproducido | Cambio de día al volver a primer plano y a medianoche (`dayChange.ts`) | `dayChange.test.ts`. Por diseño, una pantalla de añadir abierta antes de medianoche anota en el día en que se abrió |

## 4. Privacidad, tiendas y experiencia

| ID | Estado | Cambio y prueba / qué falta |
|---|---|---|
| V13 | **corregido** | El SDK de anuncios medía al abrir, antes del formulario de consentimiento. Ahora `delayAppMeasurementInit: true` en `app.config.ts`, y la app solo llama a `initialize()` si el consentimiento lo permite. Prueba: `ads.test.ts`. Falta verificarlo en una compilación nativa |
| Formulario de privacidad de anuncios | **corregido** | Sin conexión, la app avisa en vez de dejar un error sin manejar |
| P1 Permiso de IA | **corregido** | Se puede retirar en Ajustes → «Fotos con IA». La política (es/en) y `PRIVACIDAD.md` lo explican |
| P2 Registros | **corregido** | Los errores del SDK de compras se registran solo con su código (podían llevar el id de compras). El servidor ya tenía pruebas de registros |
| P3 Dictado | **corregido** | El texto ya no dice que el teléfono convierte la voz en texto: dice que el dictado del teclado puede usar servidores de Apple o Google. La política explica el dictado |
| P4 Código de barras | no reproducido | `products.test.ts` (servidor primero, luego Open Food Facts) |
| P5 Datos de salud y anuncios | cubierto sin prueba | No hay SDK de analítica. AdMob solo recibe la marca de anuncios no personalizados |
| F5 Licencias de Open Food Facts | **corregido** | Las fotos de productos (CC BY-SA) llevan su crédito en la ficha y en `/data`. **A VERIFICAR** con un abogado, junto con la ODbL |
| M04 Accesibilidad | **corregido** en parte | El botón «día siguiente» se anuncia desactivado. El error de un campo siempre se lee. No hay pruebas automáticas de accesibilidad: **propuesto** para la fase 6 (mejora 29) |
| M06 Idiomas | **corregido** | Los errores de compra salen en el idioma de la app (sin conexión, pago pendiente, reintentar o restaurar). Las abreviaturas de macros vienen de traducciones |
| M07 Resultados de IA editables | cubierto sin prueba | Se pueden cambiar los gramos y quitar alimentos. Falta editar el nombre y un «añadir a mano» cuando no se reconoce nada: **propuesto** (fase 6) |
| M13 Analítica | no aplicable | No existe. Diseño mínimo y sin datos de salud: **propuesto** |

## 5. Decisiones pendientes del dueño

| ID | Pregunta | Recomendación |
|---|---|---|
| D-1 (V12) | Cuando vence un mes de Coach sin Plus, ¿se pueden seguir usando las fotos que quedan? | Sí: son créditos comprados o regalados; dejarlos bloqueados confunde y puede dar reclamos |
| D-2 | Las compras de prueba (sandbox) dan créditos reales, a propósito, para la revisión de Apple. Quien pruebe en TestFlight gasta IA real | Mantenerlo y vigilar el tope global diario (300) |
| D-3 | Los fallos de la IA devuelven el crédito, así que alguien podría provocar fallos y agotar el tope global | Añadir un tope de fallos por usuario y día |
| D-4 | Reparto «Alta en proteína» (50 %) y menús de los retos | Revisión de un nutricionista o un médico antes de publicar |
| D-5 | Licencias de Open Food Facts (base y fotos) | Revisión de un abogado antes de activar los productos de marca |
| D-6 | «Arroz con habichuelas» | ¿Moro, o arroz blanco con habichuelas guisadas? |

## 6. Pruebas ejecutadas (1 de octubre de 2026)

| Dónde | Comando | Resultado |
|---|---|---|
| App | `npx tsc --noEmit` | Sin errores |
| App | `npx eslint src --max-warnings=0` | Sin errores ni avisos |
| App | `npx jest` | 18 archivos, 187 pruebas: todas pasan (con SQLite real, incluida una base sin claves foráneas) |
| Servidor | `npx tsc --noEmit` | Sin errores |
| Servidor | `npx vitest run` | 28 archivos, 496 pruebas: todas pasan |
| Servidor | `npx wrangler deploy --dry-run` | Empaqueta; las nuevas variables aparecen |

## 7. Límites de esta verificación

- **No se ejecutó:**
  - compilaciones nativas de estos cambios;
  - pruebas en teléfonos;
  - compras en sandbox de Apple, Google o RevenueCat;
  - llamadas reales a Claude o RevenueCat;
  - ningún despliegue.
- La transacción exclusiva de expo-sqlite y `src/db/index.ts` no se ejecutan en las pruebas (están
  simuladas). La limpieza de ingredientes huérfanos al abrir hay que verla en un teléfono.
- **D1 real:** su comportamiento (transacciones, `batch`) se prueba con SQLite local, que no lo
  certifica.
- **IDs históricos:** los N1–N16, S1–S5, L1–L9 y D1–D5 no se dan por cerrados aquí. Su estado está en
  `docs/AUDITORIA.md`.
