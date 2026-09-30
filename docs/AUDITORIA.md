# Auditoría externa: resolución de hallazgos

Respuesta al documento «Come Feliz: auditoría y plan de corrección para Claude» (auditoría del 29 de
septiembre de 2026). Se revisó cada hallazgo contra el código real antes de cambiarlo.

**Estado general: todavía no está lista para publicar.** Los errores de programación confirmados
están corregidos y cubiertos por pruebas automáticas. Faltan las pruebas en teléfonos reales y en las
tiendas (sección «Bloqueadores»). Nada de lo que sigue se probó en un iPhone ni en un Android.

Estados: **Corregido** (confirmado y arreglado) · **Parcial** (arreglado en parte; se explica qué
falta) · **Mitigado** (el riesgo sigue, pero acotado) · **Descartado** (con evidencia) · **Opcional**
· **A VERIFICAR** (necesita teléfono, tiendas o un profesional).

## Decisiones del dueño (ya tomadas)

1. **Fotos con IA por créditos.** Los planes Plus y Coach incluyen 150 fotos. Hay paquetes de 100
   fotos (`comefeliz_fotos_100`, US$3.99, consumible). Las fotos no vencen. Sustituye al «pago único
   con fotos diarias ilimitadas en el tiempo» (hallazgo C1).
2. **Códigos oficiales para los clientes de coaching.** Los clientes de coaching reciben un código
   oficial de Apple (*offer code*) o de Google (*promo code*) por cada mes. El código es para el
   producto `comefeliz_coach_1m` (30 días de Coach + 60 fotos, acumulables). El sistema propio de
   códigos `MF-XXXX` queda apagado en el servidor (`COACH_CODES_ENABLED=false`) y la app ya no lo usa
   (hallazgos P1, S2).

## Seguridad

| ID | Sev. | Hallazgo | Estado | Qué se hizo / evidencia | Prueba |
|---|---|---|---|---|---|
| S1 | Crítico | El ID de RevenueCat funciona como credencial | **Corregido** (directiva, fase 1) | El teléfono crea una clave Ed25519 en su almacenamiento seguro y su ID es `cf_` + SHA-256 de la clave pública; RevenueCat usa ese mismo ID. `POST /v1/session` solo da una sesión firmada (1 h) a quien firma con la clave privada; hay protección contra repetición de firmas. `/v1/analyze-photo` y `/v1/credits` exigen `Authorization: Bearer <sesión>`; `X-App-User-Id` solo ya no da acceso. | `server/test/session.test.ts` (conocer el ID sin la clave no da acceso), `src/lib/__tests__/identity.test.ts` |
| S2 | Alto | Los tokens de coach se pueden reproducir desde otros equipos | **Corregido** (por eliminación) | Los códigos `MF-…`, `/v1/redeem-code`, `/v1/code-status` y `/admin` quedan desactivados (`COACH_CODES_ENABLED=false`) y la app ya no los llama. El acceso de los clientes de coaching llega por la tienda. | `server/test/legacy.test.ts` |
| S3 | Medio | Límite de intentos del login de admin no atómico | **Corregido** | Reserva atómica del intento antes de comprobar la contraseña. Además `/admin` queda apagado por defecto. | `server/test/limiter.test.ts` (peticiones simultáneas) |
| S4 | Alto | Se lee el cuerpo completo antes de autenticar; se cuentan caracteres, no bytes | **Corregido** | La identidad se valida solo con cabeceras; el cuerpo se lee como stream contando bytes y se corta al máximo. | `server/test/analyze.test.ts` |
| S5 | Alto | Sin límite de consultas de IDs; solo caché positiva | **Corregido** | 60 consultas a RevenueCat por IP y hora, caché negativa de 60 s y caché positiva limitada por el vencimiento. | `server/test/identity.test.ts` |

## Lógica y compras

| ID | Sev. | Hallazgo | Estado | Qué se hizo / evidencia | Prueba |
|---|---|---|---|---|---|
| L1 | Crítico | Cupo no atómico (leer → Claude → sumar) | **Corregido** | Reserva atómica (`UPDATE … WHERE usado < límite RETURNING`) antes de llamar a Claude, e `Idempotency-Key` por foto. Con los créditos, la reserva del crédito también es atómica. | `server/test/quota.test.ts`: con 9/10 y 20 peticiones simultáneas, solo 1 llega a la IA; `server/test/idempotency.test.ts` |
| L2 | Alto | Los análisis fallidos no gastan cupo aunque se facturen | **Corregido** | Se cuentan por separado las fotos y los intentos (3 × el límite diario). Desde la fase 1 de la directiva, el crédito y la foto del día solo se gastan si el usuario recibe un resultado; ante cualquier fallo se devuelven. Los intentos nunca se devuelven y el tope global solo se devuelve si Anthropic no facturó, así que el gasto sigue acotado. | `server/test/quota.test.ts`, `server/test/credits.test.ts` |
| L3 | Alto | El contador usa el ID enviado, no una identidad canónica | **Corregido** | El cupo diario usa `original_app_user_id`, así que los alias lo comparten. Los créditos se guardan por compra de la tienda (`credit_pools`, clave = número de transacción), no por usuario: reinstalar y «Restaurar compras» devuelve lo que quedaba y no regala otras 150 fotos. | `server/test/identity.test.ts`; `server/test/credits.test.ts` (A gasta 40 de 150 → el nuevo ID B ve 110; lo mismo con un mes de Coach) |
| L4 | Medio | Caché sin vencimiento ni invalidación por devolución | **Corregido** | La caché positiva dura 1 h como máximo y nunca pasa del vencimiento. Las compras devueltas (`refunded_at`) no suman créditos. Invalidación inmediata con webhooks de RevenueCat: opcional, no implementada (una devolución se nota en ≤ 1 h). | `server/test/identity.test.ts`, `server/test/credits.test.ts` |
| L5 | Medio | Código de coach refrescado solo al arrancar; el reloj no actualiza la pantalla | **Corregido** | El acceso Coach por meses viene de las compras de la tienda (`coachUntil`). Se refresca al volver a primer plano y se reevalúa al vencer, con un temporizador. | `src/lib/__tests__/logic.test.ts` (`coachUntilFrom`, `resolveTier`) |
| L6 | Medio | Porciones de receta < 1 incoherentes | **Corregido** | Se exigen ≥ 1 porciones en el editor, en la validación y en los respaldos. | `src/lib/__tests__/audit-fixes.test.ts` |
| L7 | Medio | Peso validado antes de convertir; perfil no se sincroniza al borrar | **Corregido** | Se valida en kg (30–300, los mismos límites que el perfil). Al borrar la última medición, el perfil toma la anterior. | `src/lib/__tests__/audit-fixes.test.ts` |
| L8 | Medio | Editar una entrada usa el alimento actual | **Corregido** | Se usa la instantánea guardada en la entrada. | Revisión de código (`src/app/food.tsx`) |
| L9 | Medio | Productos cargados antes de RevenueCat | **Corregido** | Espera a que RevenueCat esté listo; estados cargando / error / reintentar; no muestra precios sin confirmar. | Recorrido web |

## Integridad de datos

| ID | Sev. | Hallazgo | Estado | Qué se hizo / evidencia | Prueba |
|---|---|---|---|---|---|
| D1 | Alto | Respaldo incompleto aceptado; restaurar borra todo | **Corregido** | Validación completa (versión, tablas, cada fila, claves duplicadas, relaciones) **antes** de borrar; resumen previo; copia automática (`restoreBackupKeepingCopy`) y «Deshacer la restauración». Antes de confirmar, la transacción comprueba el número de filas de cada tabla y `PRAGMA foreign_key_check`; si algo no cuadra, se deshace todo. | `src/lib/__tests__/backup.test.ts` (17 pruebas) |
| D2 | Alto | Transacción compartida sin excluir otras escrituras | **Corregido** | Todas las escrituras pasan por una cola; las de varias sentencias usan `withExclusiveTransactionAsync`. | `src/lib/__tests__/backup.test.ts` |
| D3 | Medio | Exportación sin instantánea; perfil y metas por separado | **Corregido** | Exportación dentro de una transacción; perfil y metas en una sola escritura (`kvSetMany`). | `src/lib/__tests__/backup.test.ts` |
| D4 | Medio | Datos leídos sin validar en ejecución | **Corregido** | Saneadores de perfil, metas, recordatorios, plan, idioma y fechas. | `src/lib/__tests__/audit-fixes.test.ts` |
| D5 | Medio | Borrador de receta solo en memoria | **Corregido** (directiva, fase 2) | El borrador se guarda en el teléfono (kv, un espacio por receta) medio segundo después de cada cambio; al abrir el editor se ofrece continuarlo. Se borra al guardar, descartar o eliminar la receta; no viaja en los respaldos. | `src/lib/__tests__/recipeDraft.test.ts`; recorrido web (recargar la página recupera la receta) |

## Publicación y privacidad

| ID | Sev. | Hallazgo | Estado | Qué se hizo / evidencia | Prueba |
|---|---|---|---|---|---|
| P1 | Alto | Se afirmaba que los códigos externos cumplen las reglas | **Corregido** (aprobación **A VERIFICAR**) | Las funciones digitales solo se desbloquean con productos de la tienda: compras o códigos oficiales. El coaching humano se cobra fuera (Apple 3.1.3(d)). Ya no se afirma que la aprobación esté garantizada (docs/PUBLICAR.md). | Revisión de documentos |
| P2 | Alto | Foto enviada a Anthropic sin permiso explícito | **Corregido** | Aviso con destinatario, propósito y tratamiento antes del primer envío; se guarda la versión aceptada. Sin aceptar no se envía nada. | Recorrido web |
| P3 | Medio | Cambiar opciones de anuncios no recalcula el estado | **Corregido** (comportamiento nativo **A VERIFICAR**) | Se vuelve a consultar el consentimiento y se refresca la opción de privacidad en Ajustes. | Revisión de código |
| P4 | Medio | Retención descrita ≠ borrado real | **Corregido** | La política distingue validez y retención con los plazos reales y menciona los registros de Cloudflare. | `server/src/pages/legal.ts` |
| P5 | Medio | Nombre opcional y edad 13–17 incoherentes | **Corregido** | Solo mayores de 18; la política explica el nombre opcional y que se guarda en el teléfono. | `src/lib/__tests__/audit-fixes.test.ts` (`MIN_AGE`) |
| P6 | Medio | Declaración de salud de Google como opcional | **Corregido** | Paso obligatorio en docs/PUBLICAR.md. | — |

## Costos y nutrición

| ID | Sev. | Hallazgo | Estado | Qué se hizo / evidencia | Prueba |
|---|---|---|---|---|---|
| C1 | Alto | Pago único que financia IA diaria sin tope | **Corregido** (decisión 1) | Créditos: 150 incluidos con Plus/Coach, paquetes de 100 y 60 por mes de coaching. Cada foto gasta 1 crédito con reserva atómica. Se mantienen el límite diario por usuario y el tope global. | `server/test/credits.test.ts` |
| C2 | Alto | `max_tokens` alto, sin registro de uso, tiempos desalineados | **Corregido** | Se guardan en `ai_requests` los tokens, el modelo y el resultado de cada llamada, también de las fallidas. Tiempos: servidor 30 s sin reintentos, app 40 s. `max_tokens` = `CLAUDE_MAX_TOKENS` (2 000 por defecto; incluye el razonamiento, que en Opus 5.5 siempre está activo). Si en los registros aparece a menudo `ai_error:max_tokens`, subirlo. | `server/test/analyze.test.ts` |
| C3 | Medio | Macros ausentes de Open Food Facts se vuelven 0 | **Corregido** | Se marcan como incompletos y se avisa al registrar. | `src/lib/__tests__/logic.test.ts` |
| C4 | Medio | Sin fuente ni receta por alimento | **A VERIFICAR** | No se inventaron fuentes ni se cambiaron cifras. Necesita revisión de un nutricionista, registro por registro (fuente o FDC ID, preparación, aceite, rendimiento cocido). | — |

## Experiencia y accesibilidad

| ID | Sev. | Hallazgo | Estado | Qué se hizo / evidencia | Prueba |
|---|---|---|---|---|---|
| U1 | Medio | El día no cambia después de medianoche | **Corregido** | «Hoy» sigue la fecha al volver a primer plano; una fecha elegida a mano se respeta. | Revisión de código |
| U2 | Medio | Gramos inválidos se ignoran en silencio; servidor admite 0 g | **Corregido** | Error en el campo y bloqueo de guardar; el servidor descarta alimentos de 0 g o menos. | `server/test/sanitize.test.ts` |
| U3 | Medio | Notificaciones sin serializar | **Corregido** | Aplicaciones en cola; solo cuenta el último estado. | Revisión de código |
| U4 | Medio | `Field` sin etiqueta accesible | **Corregido** | `accessibilityLabel ?? label` y error anunciado en región viva. VoiceOver/TalkBack: **A VERIFICAR**. | Revisión de código |
| U5 | Bajo | Textos sin traducir y botones +/− ambiguos | **Corregido** | Traducidos; «Aumentar/Reducir cantidad». | `src/i18n/__tests__/translations.test.ts` |

## Mejoras opcionales

| ID | Estado | Nota |
|---|---|---|
| O1 Contraseña de admin en `sessionStorage` | Opcional | `/admin` queda apagado por defecto. Si se reactiva, proteger con Cloudflare Access (server/README.md). |
| O2 Sin cifrado propio de la base | Opcional | Ya no se guarda ningún token de coach. El ID de RevenueCat lo gestiona su SDK. |
| O3 Supuestos de la fórmula de metas | Opcional | Se aclaró el comentario de mínimos; revisión clínica pendiente (ver C4). |
| O4 Peso final cocido de recetas | Opcional | No implementado. |
| O5 Listas largas sin virtualizar | Opcional | No implementado; medir con datos reales primero. |
| O6 Precios fijos cuando no hay producto | Corregido | Ver L9. |

## Puntos A VERIFICAR (necesitan teléfono, tiendas o un profesional)

| ID | Qué | Cómo se cierra |
|---|---|---|
| V1 | Compatibilidad exacta de versiones y módulos nativos | Compilar con EAS (`development` y `production`) para iOS y Android y abrir cada pantalla. Aquí solo se comprobó TypeScript, pruebas, lint y el empaquetado JavaScript. |
| V2 | Sandbox/producción y devoluciones | Las compras de sandbox cuentan a propósito, porque Apple revisa con sandbox. Probar compra, devolución y restauración en TestFlight y en *Prueba de licencias* de Google. |
| V3 | Privacidad declarada frente a tráfico real | Inspeccionar el tráfico con y sin consentimiento; revisar las condiciones de retención de Anthropic en su consola. |
| V4 | Permisos, manifiestos, ATT y UMP nativos | Instalación limpia en cada sistema; aceptar, rechazar y cambiar las opciones. |
| V5 | Yuca, aguacate y porciones domésticas | Nutricionista (ver C4). |
| V6 | Canje de códigos oficiales | En iPhone, probar la hoja de Apple y comprobar que llega el mes de Coach. En Android, canjear en Google Play, volver a la app y comprobar que se confirma antes de 3 días. |
| V7 | ¿Los paquetes de fotos y los meses de Coach vuelven al reinstalar? | Los planes (no consumibles) sí vuelven con «Restaurar compras». Los consumibles pueden no volver, sobre todo en Android. Si un cliente pierde fotos o días, se le compensa con un código oficial del mismo producto. |

## Costo de la IA con créditos

No hay consumo medido todavía: el servidor ya registra los tokens de cada foto. Con los supuestos de
la auditoría (US$0.028–0.068 por foto, tarifa de Opus 5.5 a US$4/US$20 por millón de tokens, **sin
verificar**):

| Producto | Ingreso neto (comisión 15 %) | Fotos | Costo de Claude | Punto de equilibrio por foto |
|---|---|---|---|---|
| Paquete de 100 fotos, US$3.99 | US$3.39 | 100 | US$2.80–6.80 | US$0.034 |
| Plus, US$9.99 | US$8.49 | 150 | US$4.20–10.20 | US$0.057 |
| Coach, US$19.99 | US$16.99 | 150 | US$4.20–10.20 | US$0.113 |
| Mes de coaching (código gratis) | Lo cobras fuera de la app | 60 | US$1.68–4.08 | — |

**Si cada foto cuesta menos de 3.4 centavos, el paquete deja ganancia; si cuesta más, deja pérdida.**
Con 30 % de comisión, el umbral baja a 2.8 centavos. Antes de fijar precios definitivos, mide unas 50
fotos reales en TestFlight o en la prueba interna, en la tabla `ai_requests` o en Anthropic Console →
*Usage*. Si sale caro, las opciones son `CLAUDE_EFFORT=low`, un modelo más barato (probado antes con
platos dominicanos) o subir el precio del paquete.

## Configuración fuera del código y orden de despliegue

1. Crear el secreto `TOKEN_SECRET` y aplicar las migraciones en orden (`0002_hardening.sql`,
   `0003_credits.sql`, `0004_credit_pools.sql`, `0005_sessions.sql`)
   con `npx wrangler d1 migrations apply come-feliz --remote`, **antes** de desplegar el Worker.
   La app y el servidor de esta versión van juntos: el servidor ya no acepta `X-App-User-Id` solo.
   Nunca borrar la tabla `credit_pools`: guarda cuántas fotos se gastaron de cada compra.
2. Variables en `server/wrangler.jsonc`: `CLAUDE_MAX_TOKENS`, `PLUS_INCLUDED_PHOTOS`, `PACK_PHOTOS`, `COACH_MONTH_PHOTOS`,
   `COACH_MONTH_DAYS`, `DAILY_PHOTO_LIMIT`, `GLOBAL_DAILY_PHOTO_LIMIT` y `COACH_CODES_ENABLED="false"`.
3. Crear en las tiendas y en RevenueCat `comefeliz_fotos_100` y `comefeliz_coach_1m` (docs/PUBLICAR.md,
   paso 4).
4. Contrato cliente/servidor actualizado en docs/API.md: `POST /v1/session`, `Authorization: Bearer`,
   `Idempotency-Key` obligatoria, `POST /v1/credits`, error `402 no_credits` y `creditsRemaining`.

## Bloqueadores de publicación

1. Compilar y probar en iPhone y Android reales: compras, restauración, devolución, canje de códigos,
   fotos con IA, consentimiento, anuncios (UMP/ATT), respaldo y restauración, recordatorios (V1–V7).
2. Medir el costo real por foto antes de fijar el precio del paquete (sección de costos).
3. Revisión nutricional de la base de alimentos (C4, V5).
4. Cuentas y productos de las tiendas, RevenueCat y AdMob creados (docs/PUBLICAR.md).

## Decisiones pendientes (del dueño)

1. **Precio final del paquete** tras medir el costo por foto.
2. **Precio de `comefeliz_coach_1m`** en las tiendas (tus clientes no lo pagan) y si mostrarlo a la
   venta, si la revisión lo pide.

## Directivas de arquitectura: fases 0 y 1

| Punto | Estado | Evidencia / solución |
|---|---|---|
| F0 · Rutas de canje en el servidor | **Corregido** | Con `COACH_CODES_ENABLED="false"`, `/v1/redeem-code` y `/v1/code-status` responden `503 {"error":"maintenance","message":"El canje de códigos se encuentra temporalmente en mantenimiento"}`; `/admin` sigue en 404. `server/test/legacy.test.ts`. |
| F0 · Interfaz de código en la app | **Corregido** | Interruptor `FEATURES.codeRedemption = false` (`src/config.ts`): oculta la tarjeta de canje en Planes y los botones de código en la pestaña Coach. Ajustes no tenía campo de código. Los meses de Coach ya activos se respetan. |
| F1.1 · Autenticación real e identidad estable | **Corregido** | Ver S1. |
| F1.2 · Reserva atómica antes de Claude; 429 sin gasto | **Ya estaba corregido** (L1) | Reserva condicional atómica antes de llamar a Claude. Sin cupo diario → `429 daily_limit`; sin créditos → `402 no_credits` (se mantiene 402 porque no es un límite de frecuencia); en ninguno de los dos casos se llama a Claude. |
| F1.2 · Clave de idempotencia obligatoria | **Corregido** | `Idempotency-Key` o `X-Idempotency-Key` obligatoria → si falta, `400 idempotency_key_required` antes de leer el cuerpo. `server/test/idempotency.test.ts`. |
| F1.3 · Bytes reales, autenticar antes del cuerpo, login atómico | **Ya estaba corregido** (S3, S4) | Lectura por stream contando bytes; sesión e idempotencia se comprueban solo con cabeceras; intento de login reservado de forma atómica. |
| F1.4 · Telemetría, timeout y `max_tokens` | **Corregido** | Ver C2. |

## Directivas de arquitectura: fase 2

| Punto | Estado | Evidencia / solución |
|---|---|---|
| F2.1 · Validación estricta y prueba previa antes de restaurar | **Corregido** (equivalente, sin Zod ni base temporal) | 1) Validador estricto por fila (`checkBackupTables`, `BACKUP_SCHEMA`), ahora también rechaza claves primarias duplicadas. 2) En vez de una base temporal, la restauración ocurre en una transacción exclusiva que, antes de confirmar, comprueba el conteo de filas y `PRAGMA foreign_key_check`: si falla, SQLite deshace todo (comprobado con SQLite real: una receta huérfana se detecta y no queda ninguna fila). 3) Copia automática del estado actual antes de borrar (`restoreBackupKeepingCopy`); si la copia falla, no se reemplaza nada. Zod no añade garantías sobre el validador actual, que ya está cubierto por pruebas: descartado. |
| F2.2 · `withExclusiveTransactionAsync` y uso exclusivo de `txn` | **Corregido** | Todas las escrituras de varias sentencias pasan por `runInTransaction` (transacción exclusiva y el objeto `tx`): restauración, exportación, recetas, borrado de alimentos y recetas, entradas múltiples y ajustes múltiples. Las migraciones de la base ahora también son exclusivas y usan `tx`. En web, expo-sqlite no tiene transacciones exclusivas: ahí la cola de escrituras (`withWriteLock`) es la que impide que se mezclen. |
| F2.3 · Borradores de recetas persistentes | **Corregido** | Ver D5. |

## Comandos ejecutados (30 de septiembre de 2026)

| Dónde | Comando | Resultado |
|---|---|---|
| App | `npx tsc --noEmit` | Sin errores |
| App | `npx jest` | 7 archivos, 78 pruebas: todas pasan |
| App | `npx eslint src --max-warnings=0` | Sin errores ni avisos |
| App | `npx expo export --platform all` | Web, iOS y Android empaquetan (solo JavaScript, no es una compilación nativa) |
| App | `npx expo-doctor` | 19 de 21 comprobaciones pasan. Las 2 restantes no se pudieron ejecutar: la red de este entorno bloquea sus servidores. Repetir en tu computadora. |
| App | Recorrido en navegador (Playwright), español e inglés | Onboarding, Planes, Coach y canje de código sin errores en consola. En la web no hay compras, así que la tarjeta de fotos y el contador no se vieron en pantalla. |
| Servidor | `npx tsc --noEmit` | Sin errores |
| Servidor | `npx vitest run` | 14 archivos, 187 pruebas: todas pasan (con SQLite real y Claude/RevenueCat simulados) |
| Servidor | Prueba de mutación | Con la reserva de créditos no atómica, la prueba de concurrencia falla (10 llamadas en vez de 3). Se restauró la versión atómica. |
| Servidor | `wrangler deploy --dry-run` y `wrangler dev` local | Empaqueta. Con 3 créditos y 10 peticiones simultáneas: 3 × 200, 7 × 402 y 3 llamadas a Claude (falso). En el runtime real de Workers: migraciones 0001–0005, `POST /v1/session` con Ed25519 de Web Crypto, rechazo de firmas repetidas, 401 sin sesión y 503 en las rutas de canje. |

**No se ejecutó:** compilaciones nativas (EAS), pruebas en teléfonos, compras reales o de sandbox,
llamadas reales a Anthropic o RevenueCat, ni ningún despliegue.
