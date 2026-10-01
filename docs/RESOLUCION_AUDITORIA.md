# Estado de la resolución de la doble auditoría

Respuesta a `COME_FELIZ_RESOLUCION_FINAL_PARA_CLAUDE.md` (resolución consolidada de ChatGPT y Gemini,
recibida el 1 de octubre de 2026) y a la segunda revisión del dueño (11 puntos, el mismo día).

> **La auditoría no está cerrada y la app no está lista para publicar.** Faltan las verificaciones de
> la sección 9 (Android, iPhone, D1 y sandbox de compras), la revisión nutricional y la legal.

- **Primera ronda:** commit verificado `3d19f7d`; arreglos en `f9f22f0` (datos), `39baee3` (privacidad
  y accesibilidad), `bb12983` (servidor) y `1d9ae07` (este documento y una prueba de XSS).
- **Segunda ronda:** `9a910b6` (V05), `8dd574c` (D-2, D-3, V12), `cffb8fc` (V10, V07), `3c91fee` (D05,
  punto 10), `b31abd3` (SQLite, diagnóstico, V13/P5) y el commit de este documento.
- **Líneas citadas en la sección 0:** las del commit final (el de este documento; el código no cambia
  en él). Las de las secciones 2 a 4 que dicen «en `3d19f7d`» son del commit verificado en la primera
  ronda.

**Método.** Primera ronda: tres revisiones de solo lectura, en paralelo, compararon cada punto con el
código y sus pruebas, con archivo y línea. Segunda ronda: cada punto del dueño se corrigió en el código
cuando se podía verificar aquí, con su prueba, y lo que necesita teléfono, tiendas o D1 real quedó
como pendiente concreto.

**Esto no es una auditoría clínica ni legal**, ni sustituye las pruebas en teléfonos reales, en D1 real
ni en el sandbox de las tiendas.

**Estados** (los de la resolución):
- **corregido y probado** (cambio de código con prueba automática)
- **no reproducido** (el código ya lo cubre y hay prueba)
- **cubierto sin prueba**
- **propuesto**
- **bloqueado por decisión**
- **no aplicable** (con justificación)
- **pendiente de verificación nativa / D1 / sandbox** (lo automático no lo puede demostrar)

## 0. Segunda ronda: los 11 puntos del dueño

| # | Punto | Estado | Dónde (commit final) | Cambio | Prueba ejecutada | Límite |
|---|---|---|---|---|---|---|
| 1 | V05: revocar cualquier teléfono, también el primero | **corregido y probado**; pendiente en teléfonos | `server/src/lib/accounts.ts:88` (`deviceMayUse`), `:95` (`standaloneAppUserId`), `:249` (`revokeDevice`); `server/src/lib/session.ts:132`; `server/src/routes/session.ts:89`; `server/src/routes/account.ts:235` y `:253`; app: `src/lib/session.ts:64`, `src/lib/accountState.ts:81`, `src/lib/account.ts:316`, `src/components/AccountCard.tsx:142` | Cada sesión lleva su teléfono y cada petición comprueba que puede usar el id: un teléfono quitado pierde el acceso al momento, aunque su sesión no haya caducado. El que fundó la cuenta recibe un id nuevo derivado de su clave; la cuenta y las compras se quedan. Lista de teléfonos y «Quitar» (con inicio de sesión nuevo) en Ajustes | Servidor `account.test.ts:474`, `:502`, `:530` (devices/revoke, 3 casos); app `account.test.ts:482` («removed phones (V05)», 9 casos: fundador quitado, sesión viva rechazada, sin bucles, reinicio, lista, quitar otro y a sí mismo, almacenamiento solo del teléfono) | Probado con D1 simulado y el cliente con servidor falso. Pendiente: dos teléfonos reales con Apple/Google |
| 2 | D-2: presupuesto aparte para sandbox | **corregido y probado**; pendiente en sandbox real | `server/src/lib/credits.ts:93` (`spendablePools`); `server/src/lib/idempotency.ts:56`; `server/src/routes/analyze.ts:279`; `server/migrations/0009_budgets.sql`; `server/wrangler.jsonc` (`SANDBOX_*`) | Quien solo tiene compras de prueba usa `global:sandbox` (30/día) y 10 fotos/día por probador; nunca el contador de producción. Quien tiene compras reales solo gasta las reales. Devoluciones al contador de su presupuesto; `ai_calls.budget` separa costos | `server/test/budgets.test.ts:92` (9 casos: contadores separados, uno lleno no bloquea al otro, tope por probador, apagado con 0, devolución, compras mixtas, `/v1/credits`, límites) | Depende de que RevenueCat envíe `is_sandbox` en `non_subscriptions` (A VERIFICAR con una compra de prueba) |
| 3 | D-3: intentos, fallos y simultaneidad por usuario | **corregido y probado** | `server/src/lib/idempotency.ts:282` (fallos cobrables), `:517` (`billedFailure`); `server/src/routes/analyze.ts:292` y `:296` | Además de los intentos (3 × tope diario) y del tope global: máx. 5 fallos cobrables por usuario y día (`429 too_many_failures`) y 2 fotos a la vez (`429 too_many_in_progress`), comprobados en la misma transacción. Devolver el crédito **no** borra el intento, su marca `billed_failure` ni el costo en `ai_calls` | `budgets.test.ts:207` (6 casos): `max_tokens`, JSON inválido, tiempo agotado y desenlace perdido cuentan; 529 no; fila, intento, marca y costo se conservan; al día siguiente se reabre; fotos en curso; filas atascadas no bloquean | Claude y D1 simulados; concurrencia real de D1 pendiente |
| 4 | V12: créditos tras vencer Coach | **corregido y probado** | `server/src/lib/identity.ts:131`; `src/lib/tiers.ts:26` (`canUseAiPhotos`); `src/app/photo.tsx`; términos en `server/src/pages/legal.ts` | Lo prometido al comprar: el paquete dice «no vencen» y el mes de Coach no da fecha a sus fotos. Ahora las fotos de paquetes y meses de Coach siguen sirviendo sin Plus; vence el plan Coach, no las fotos. Términos y `PUBLICAR.md` lo dicen (no solo la documentación: el servidor y la app cambiaron) | `credits.test.ts:423`, `:436`; `budgets.test.ts:330`; `logic.test.ts:222` | Pendiente: canjear un mes de Coach en sandbox y esperar al vencimiento |
| 5 | D05: tope de 500 g de proteína | **corregido y probado**; revisión nutricional pendiente | `src/lib/validate.ts:80` (origen: `GOAL_LIMITS`); `src/lib/nutrition.ts:72`, `:81`, `:121`; `src/app/onboarding.tsx:115`; `src/app/goals.tsx:73` | Viene del **validador** de metas (lo que se guarda, edita y restaura), no de un criterio clínico. Mensaje propio («límite técnico de la app, no una recomendación de salud»), distinto del tope de 3 g/kg; los campos de metas muestran su rango. Tabla de qué pasa y qué se ve en `docs/AUDITORIA.md`, «El máximo de 500 g» | `logic.test.ts:121` («D05», 5 casos): 3.992/4.000/4.008 kcal → 499/500/501 g pedidos; empate de topes; validación y respaldo con 499/500/501; perfil real de 200 kg | No dice si 500 g son adecuados para nadie: eso es de un profesional |
| 6 | Integridad de SQLite | **corregido y probado** en SQLite de Node; **pendiente de verificación nativa** | `src/db/integrity.ts:23` (todas las relaciones); `src/db/migrate.ts:25`; `src/db/index.ts:19`; `src/lib/validate.ts:370`; `src/lib/diagnostics.ts:43`; `src/app/diagnostics.tsx` | Inventario de todas las referencias (ingredientes, favoritos de alimentos y recetas, borradores); limpieza al iniciar; respaldos con favoritos colgantes los dejan fuera. Ejecutor de migraciones único y probado. Pantalla «Diagnóstico técnico» para hacer en el teléfono lo que aquí no se puede | `sqlite-integrity.test.ts` (8 casos): migración que falla a mitad (deshecha, datos intactos, reintento), varias versiones, primera que falla, huérfanos de las 4 relaciones, cascada no aplicada sin claves foráneas, borrados del repo, restauración con favoritos colgantes | Simulado: la conexión de expo-sqlite, su transacción exclusiva en otra conexión, WAL y bloqueos. Ver sección 7 |
| 7 | V13/P5: comunicaciones según el consentimiento | **corregido** (política) y **pendiente de captura de red** | `app.config.ts:134`; `src/lib/ads.ts:37` (registro de pasos); `server/src/pages/legal.ts:75`; `docs/PRIVACIDAD.md`; `docs/AUDITORIA.md`, «Comunicaciones según el consentimiento» | Inventario por momento (antes, sin formulario, rechazo, retiro, planes de pago), sacado del código. Encontrado y corregido: la política decía «siempre sujeto a tu consentimiento», falso en Android sin formulario exigido (usa el ID de publicidad por defecto). `TIENDAS.md` ya lo declaraba bien | `ads.test.ts` (orden consentimiento → `initialize`, sin anuncios sin consentimiento) | La configuración no demuestra qué envían los SDK: falta la captura de red (protocolo en `AUDITORIA.md`) |
| 8 | V10: instrucciones dentro de las fotos | **corregido y probado** (formato y coherencia); comportamiento del modelo real **pendiente** | `server/src/ai/prompt.ts:10`; `server/src/ai/sanitize.ts:55` (`isInconsistent`); `src/lib/aiRows.ts:10`; `src/app/photo.tsx` | La afirmación «solo `name` y `notes`» era **falsa**: una instrucción en la foto puede cambiar alimentos, gramos y macros dentro del formato. Instrucción de sistema endurecida; los alimentos físicamente imposibles se marcan y salen sin seleccionar. Se separa validación de formato de exactitud del contenido | `server/test/injection.test.ts` (8 casos), incluidos los errores plausibles que **pasan a propósito** («0 kcal», «pesa 20 g», alimento inventado); `audit-fixes.test.ts:171` | Claude simulado. Faltan las 7 fotos adversarias con el modelo real (lista en `AUDITORIA.md`) |
| 9 | V07: ventanas y razón de 300/300/60 | **corregido y probado**; adecuación al tráfico real **no demostrada** | `server/src/routes/session.ts:76`; `server/src/lib/session.ts:34`; `server/src/lib/http.ts:146`; `docs/AUDITORIA.md`, «Límites por IP» | Ventanas: hora de reloj UTC (hasta 2× en el cambio de hora). Razón de cada número documentada como estimación. Mejora: los teléfonos ya conocidos no gastan el cupo de su IP (tope propio de 30/h); solo cuentan por IP los nuevos y las firmas inválidas. Cada 429 deja `rate_limited` en los registros, sin IP | `session.test.ts:216`, `:236`, `:248`, `:261` | Sin prueba de carga ni datos de CGNAT de RD: revisar los registros tras el lanzamiento |
| 10 | Nombres: moro y «arroz con habichuelas» | **corregido y probado** | `src/lib/voice.ts:150` (`AMBIGUOUS_DISHES`), `:558`; `src/app/voice.tsx:287`; `src/data/foods-latam.ts` | «Arroz con habichuelas» (y «arroz con frijoles», «rice and beans», las de negras) ya no se asigna a moro: la app pregunta «¿cómo era?» con las dos preparaciones (moro, o arroz blanco con habichuelas guisadas aparte) y no anota nada hasta que la persona elige. Se quitaron esos alias de los moros | `voice.test.ts:61` (5 casos): nunca en silencio, negras e inglés, porciones de cada opción, frases explícitas sin pregunta, el alimento propio del usuario gana | — |
| 11 | Precisión del informe | **hecho** | Este documento | Se separan defectos corregidos, pruebas añadidas, cambios solo de documentación y verificaciones pendientes (abajo). V08: solo se añadió una prueba de XSS, sin cambio de código | — | — |

### Defectos corregidos en el código (segunda ronda)

1. V05: el primer teléfono no se podía quitar; un teléfono quitado seguía con su sesión hasta caducar.
2. D-2: las compras de prueba gastaban el tope de producción.
3. D-3: un usuario podía provocar fallos cobrables sin límite propio (solo el de intentos) y lanzar
   muchas fotos a la vez.
4. V12: las fotos de paquetes y meses de Coach quedaban bloqueadas al vencer Coach, contra lo prometido.
5. D05: el mensaje del tope hablaba solo de 3 g/kg aunque actuara el de 500 g; el campo de metas no decía
   su rango.
6. Integridad: favoritos de alimentos y recetas borrados y borradores de recetas borradas no se
   limpiaban; un respaldo podía restaurar favoritos colgantes.
7. V13/P5: la política pública describía mal los anuncios en Android.
8. V10: la salida imposible del modelo se guardaba marcada como cualquier otra.
9. V07: los teléfonos ya conocidos gastaban el cupo por IP de los demás con IP compartida.
10. Punto 10: «arroz con habichuelas» se convertía en moro sin preguntar.

### Pruebas añadidas (segunda ronda)

Servidor: `budgets.test.ts` (17), `injection.test.ts` (8), casos nuevos en `account.test.ts` (V05),
`session.test.ts` (V07), `credits.test.ts` (V12) y `sanitize.test.ts`. App: `sqlite-integrity.test.ts`
(8), casos nuevos en `account.test.ts` (V05), `logic.test.ts` (D05, V12), `voice.test.ts` (punto 10) y
`audit-fixes.test.ts` (V10).

### Cambios solo de documentación

- `docs/AUDITORIA.md`: «Límites por IP (V07)», «Instrucciones dentro de las fotos (V10)», «El máximo de
  500 g de proteína (D05)», «Integridad de SQLite», «Comunicaciones según el consentimiento (V13/P5)».
- `docs/API.md`: sesiones con `dev`, `device_revoked`, `/v1/account/devices` y `/revoke`, presupuestos,
  controles por usuario, `check` en los resultados, límites por IP corregidos (decía 30 y 60).
- `docs/PUBLICAR.md` y `server/README.md`: V12, sandbox y las variables nuevas.
- `docs/PRIVACIDAD.md` y la política (`legal.ts`): Android y AdMob; contadores por teléfono.

### Verificaciones pendientes

Ver la sección 9 (lista concreta por plataforma). Ninguna se puede hacer en este entorno: no hay
teléfono, ni cuenta de Apple Developer, ni acceso a D1 real o al sandbox de las tiendas, y no se ha
autorizado ningún despliegue ni llamada real a Anthropic o RevenueCat.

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
| V05 | **corregido y probado** (segunda ronda) | `session.ts:70-78`; nonce de un solo uso `account.ts:113-141` | El primer teléfono no se podía revocar. Resuelto en `9a910b6`: ver sección 0, punto 1 |
| V06 | no reproducido | Legacy desactivado por defecto; 503 JSON y 404; comparación en tiempo constante | `legacy.test.ts`, `token.test.ts`. Doc de `AUDITORIA.md` corregida (cuerpo del 503) |
| V07 | **corregido y probado**; adecuación no demostrada | Límites de bytes por ruta; Zod; cupos de intentos, diario y global; límites por IP | Primera ronda: 30/60/30 → 300/300/60, configurables. Segunda ronda: ventanas y razones documentadas, y los teléfonos conocidos ya no gastan el cupo por IP (sección 0, punto 9). `/v1/products` sin límite por IP: **propuesto** con una regla de Cloudflare |
| V08 | no reproducido (**solo se añadió una prueba**) | Todo escapado (`legal.ts`, `layout.ts`, `admin.ts`); SQL con `bind`; ningún `console.*` con ids | No hubo cambio de código: faltaba una prueba de XSS y se añadió en `products.test.ts:159` («an app or coach name with HTML is shown as text on every page»). No cubre otras clases de inyección |
| V09 | no reproducido | `RcBudget` y `AbortController`; 429, 5xx y JSON inválido → 502 | `revenuecat-timeouts.test.ts` |
| V10 | **corregido y probado** (formato y coherencia); modelo real pendiente | Modelo configurable; prompt fijo; solo `es`/`en` llegan al modelo; salida saneada | La afirmación de la primera ronda («solo `name` y `notes`») **era falsa**. Ver sección 0, punto 8 |
| V11 | no reproducido | Límite de bytes y tipos reales; la imagen no se guarda; costo por llamada en `ai_calls` | `validation.test.ts`, `attempts.test.ts:576`. Los timeouts quedan con costo `NULL` (no hay datos de uso) |
| V12 | **corregido y probado** (segunda ronda) | Día de RD (UTC-4) fijo por petición; compensación al mismo día | Al vencer un mes de Coach sin Plus, `analyze-photo` respondía 401 con créditos. Ahora siguen sirviendo (sección 0, punto 4) |
| Documentación | **corregido** | `API.md` decía que una repetición no consulta RevenueCat | La identidad se comprueba antes de buscar la clave; documentado (401, 429 o 502 posibles en una repetición, sin perder el resultado). Mover la búsqueda antes queda **propuesto** |

## 3. Datos del teléfono, respaldos y migraciones

| ID | Estado | Evidencia en `3d19f7d` | Cambio y prueba / qué falta |
|---|---|---|---|
| D01 | **corregido y probado** | Validación completa antes de borrar, una transacción, `foreign_key_check`, INSERT simple; pero la copia para deshacer no se validaba, y el límite de 20 MB no se comprobaba si el teléfono no daba el tamaño | La copia y la restauración van en una sola transacción. Solo se guarda una copia que se pueda restaurar, y si no, la app dice que no hay deshacer. Se mide el texto cuando no hay tamaño. Pruebas en `backup.sqlite.test.ts`: «keeps no undo copy when the current data could not be restored itself…» y «undoes a restore with the copy it kept…» |
| D02 | **corregido y probado** | `repo.ts:215-224` devolvía cualquier JSON como alimento, y `food.tsx:79` fallaba | `sanitizeFoodItem` en `validate.ts`. Prueba «only uses well-formed foods from the download cache» |
| D03 | cubierto sin prueba | Cola de escrituras más transacción exclusiva | La copia y la restauración ya no van en dos turnos separados. Las pruebas simulan `src/db/index.ts`; falta probarlo en un teléfono |
| D04 | **corregido y probado** (segunda ronda) en SQLite de Node; nativo pendiente | Cada migración con su `user_version` en una transacción | El ejecutor salió a `src/db/migrate.ts` y se prueba el fallo a mitad (sección 0, punto 6) |
| D05 | **corregido y probado** | `weight.tsx` recalculaba metas sin validarlas (175 kg → 525 g de proteína → respaldos rechazados); con el reparto por defecto, personas de unos 167 kg o más no podían terminar la bienvenida | `goalsForProfile` (solo guarda metas válidas) y tope de 500 g de proteína. Segunda ronda: el origen (validador, no clínico), el mensaje propio y las pruebas 499/500/501 (sección 0, punto 5) |
| D06 | **corregido y probado** | Las entradas guardan su copia de nutrientes; pero editar una entrada vieja pisaba la caché del producto con esa copia | Al editar ya no se guarda en caché, y el favorito usa la versión actual (`food.tsx`). Queda una deriva de redondeo (0,1 g y 2 decimales) al reabrir y guardar: **propuesto** |
| D07 | no aplicable | Perfiles de familia: no existen (fase 9) | — |
| D08 | no aplicable | Respaldo en la nube: no existe (fase 9) | — |
| Nuevo | **corregido y probado** | Borrar una receta en el teléfono dejaba sus ingredientes: la conexión exclusiva de expo-sqlite no aplica `ON DELETE CASCADE`, y luego ningún respaldo se podía importar | `deleteRecipe` borra los ingredientes explícitamente, y al abrir la base se limpian los ya huérfanos. Prueba «deleting a recipe removes its ingredients even where foreign keys are not enforced» |
| Nuevo | **corregido y probado** | Un perfil guardado con 100 años se perdía al año siguiente | Margen de 120 años para perfiles guardados. Prueba en `audit-fixes.test.ts` |
| M03 | no reproducido | Cambio de día al volver a primer plano y a medianoche (`dayChange.ts`) | `dayChange.test.ts`. Por diseño, una pantalla de añadir abierta antes de medianoche anota en el día en que se abrió |

## 4. Privacidad, tiendas y experiencia

| ID | Estado | Cambio y prueba / qué falta |
|---|---|---|
| V13 | **corregido**; captura de red pendiente | El SDK de anuncios medía al abrir, antes del formulario de consentimiento. Ahora `delayAppMeasurementInit: true` en `app.config.ts`, y la app solo llama a `initialize()` si el consentimiento lo permite. Prueba: `ads.test.ts`. Segunda ronda: inventario por momento y política corregida (sección 0, punto 7) |
| Formulario de privacidad de anuncios | **corregido** | Sin conexión, la app avisa en vez de dejar un error sin manejar |
| P1 Permiso de IA | **corregido** | Se puede retirar en Ajustes → «Fotos con IA». La política (es/en) y `PRIVACIDAD.md` lo explican |
| P2 Registros | **corregido** | Los errores del SDK de compras se registran solo con su código (podían llevar el id de compras). El servidor ya tenía pruebas de registros |
| P3 Dictado | **corregido** | El texto ya no dice que el teléfono convierte la voz en texto: dice que el dictado del teclado puede usar servidores de Apple o Google. La política explica el dictado |
| P4 Código de barras | no reproducido | `products.test.ts` (servidor primero, luego Open Food Facts) |
| P5 Datos de salud y anuncios | cubierto sin prueba; captura pendiente | No hay SDK de analítica ni de actualizaciones. AdMob no recibe datos del diario. La marca de anuncios no personalizados solo aplica en iPhone sin ATT; en Android se usa el ID de publicidad por defecto (corregido en la política) |
| F5 Licencias de Open Food Facts | **corregido** | Las fotos de productos (CC BY-SA) llevan su crédito en la ficha y en `/data`. **A VERIFICAR** con un abogado, junto con la ODbL |
| M04 Accesibilidad | **corregido** en parte | El botón «día siguiente» se anuncia desactivado. El error de un campo siempre se lee. No hay pruebas automáticas de accesibilidad: **propuesto** para la fase 6 (mejora 29) |
| M06 Idiomas | **corregido** | Los errores de compra salen en el idioma de la app (sin conexión, pago pendiente, reintentar o restaurar). Las abreviaturas de macros vienen de traducciones |
| M07 Resultados de IA editables | cubierto sin prueba | Se pueden cambiar los gramos y quitar alimentos. Falta editar el nombre y un «añadir a mano» cuando no se reconoce nada: **propuesto** (fase 6) |
| M13 Analítica | no aplicable | No existe. Diseño mínimo y sin datos de salud: **propuesto** |

## 5. Decisiones del dueño

| ID | Pregunta | Estado |
|---|---|---|
| D-1 (V12) | ¿Se pueden usar las fotos que quedan cuando vence un mes de Coach sin Plus? | **Decidido (sí) e implementado** (sección 0, punto 4) |
| D-2 | ¿Las compras de prueba gastan el presupuesto real? | **Decidido (no) e implementado**: presupuesto aparte (punto 2) |
| D-3 | ¿Controles por usuario además del tope global? | **Decidido (sí) e implementado** (punto 3) |
| D-4 | Reparto «Alta en proteína» (50 %) y menús de los retos | **Pendiente**: revisión de un nutricionista o un médico antes de publicar |
| D-5 | Licencias de Open Food Facts (base y fotos) | **Pendiente**: revisión de un abogado antes de activar los productos de marca |
| D-6 | «Arroz con habichuelas» | **Decidido (que elija la persona) e implementado** (punto 10) |

## 6. Pruebas ejecutadas (1 de octubre de 2026, commit final)

Entorno: Linux x86_64 (contenedor), Node 22.22.2, npm 10.9.7. App: Expo SDK 57.0.26, React Native
0.86.3, expo-sqlite 57.0.3, TypeScript 6.0.3, Jest 29.7.0. Servidor: TypeScript 7.0.2, Vitest 5.0.2,
Wrangler 4.144.0. Registros completos en la entrega (`pruebas/`).

| Dónde | Comando | Resultado | Usa simulaciones |
|---|---|---|---|
| App | `npx tsc --noEmit` | Sin errores | — |
| App | `npx eslint src --max-warnings=0` | Sin errores ni avisos | — |
| App | `npx jest` | 19 archivos, 216 pruebas: todas pasan | Sí: ver sección 7 |
| App | `npx expo export --platform android` | Empaqueta (JavaScript de Android, 6,6 MB) | No es una compilación nativa |
| Servidor | `npx tsc --noEmit` | Sin errores | — |
| Servidor | `npx vitest run` | 30 archivos, 528 pruebas: todas pasan (también en 3 ejecuciones seguidas durante el trabajo) | Sí: ver sección 7 |
| Servidor | `npx wrangler deploy --dry-run` | Empaqueta (745 KiB) con las variables nuevas; **no despliega** | — |

## 7. Límites de esta verificación y qué está simulado

- **No se ejecutó:** compilaciones nativas de estos cambios, pruebas en teléfonos, compras en el sandbox
  de Apple, Google o RevenueCat, llamadas reales a Claude o a RevenueCat, D1 real, ni ningún despliegue.
- **Simulado en las pruebas de la app (Jest):** expo-sqlite (las pruebas de datos usan el SQLite de Node
  con el mismo esquema y SQL; la transacción exclusiva en otra conexión, WAL y los bloqueos no se
  reproducen), SecureStore (en memoria), RevenueCat (SDK falso), inicio de sesión con Apple y Google
  (módulos falsos), el servidor (un `fetch` falso), AdMob y UMP (módulo falso), la hoja de compartir y el
  selector de archivos.
- **Simulado en las pruebas del servidor (Vitest):** D1 (FakeD1 sobre el SQLite de Node, con inyección
  de fallos; el aislamiento y `batch` de D1 real no se certifican), Claude (transporte falso del SDK),
  RevenueCat (`fetch` falso), las claves JWKS de Apple y Google (generadas en la prueba) y el reloj.
- **No simulado:** el SQL propio, los validadores, la fórmula de metas, el intérprete de voz, el
  ejecutor de migraciones y las comprobaciones de integridad.
- **IDs históricos:** los N1–N16, S1–S5, L1–L9 y D1–D5 no se dan por cerrados aquí. Su estado está en
  `docs/AUDITORIA.md`.

## 8. Archivos de la entrega

ZIP del código (sin secretos, datos de usuario ni `node_modules`; con dependencias declaradas,
`package-lock.json`, migraciones y pruebas), los diffs de `f9f22f0`, `39baee3`, `bb12983` y de todos los
commits posteriores, y los registros de pruebas con su entorno.

## 9. Verificaciones pendientes, por plataforma

**Android** (build `preview` nueva con estos commits; la instalada es anterior):

1. Ajustes → «Diagnóstico técnico» → «Ejecutar pruebas» → «Compartir resultado». Todo debe salir OK;
   anotar `foreign_keys_in_exclusive_transaction` y `write_while_exclusive`.
2. Respaldo: exportar, restaurar, deshacer; restaurar un respaldo de una versión anterior.
3. Borrar una receta favorita y un alimento propio favorito; volver a correr el diagnóstico (sin huérfanos).
4. Voz: «arroz con habichuelas» pregunta; elegir cada opción; «moro» no pregunta.
5. Cuenta vinculada con Google en dos teléfonos: desde B quitar A (A pierde las compras al momento y
   conserva su diario); A vuelve a entrar; el fundador se desvincula.
6. Fotos con IA contra un servidor de prueba (cuando se autorice): resultado normal; uno imposible sale
   sin marcar; 3 fotos a la vez → la tercera espera.
7. Anuncios: captura de red según el protocolo de `AUDITORIA.md` (RD, VPN del EEE rechazando, retirar,
   plan de pago). Comparar con `PRIVACIDAD.md` y `TIENDAS.md`.
8. TalkBack en las pantallas nuevas (teléfonos vinculados, pregunta de la voz, diagnóstico, metas).

**iPhone** (pendiente de la cuenta de Apple Developer): los puntos 1 a 8 en TestFlight, más:
9. Inicio de sesión con Apple: que el `nonce` del token sea el que envió el servidor (A VERIFICAR en
   `API.md`).
10. ATT permitido y denegado, con captura de red.
11. Código de oferta del mes de Coach; al vencer, las fotos siguen (V12).
12. VoiceOver en las mismas pantallas.

**D1** (una base de prueba, nunca la de producción, cuando se autorice):
13. Aplicar `0008_request_hash.sql` y `0009_budgets.sql`; comprobar columnas e índice.
14. Una foto con compra de prueba: `ai_requests.budget = 'sandbox'`, contador `global:sandbox`,
    `ai_calls.budget`.
15. Peticiones simultáneas del mismo usuario (`429 too_many_in_progress`) y fallos cobrables provocados
    contra un Claude de prueba (`429 too_many_failures`) con el aislamiento real de D1.
16. La comparación de filas `(usage_key, day) = (SELECT …)` de la devolución en D1 real.
17. La tarea programada de reconciliación y las líneas `rate_limited` en los registros del Worker.

**Sandbox de compras** (RevenueCat + App Store + Google Play):
18. Que RevenueCat envíe `is_sandbox` en `non_subscriptions` para compras de prueba de las dos tiendas
    (el presupuesto aparte depende de ello).
19. Plus, paquete y mes de Coach de prueba: créditos en el presupuesto de prueba; los de producción no
    cambian.
20. Reembolso: la bolsa deja de contar. Restaurar en otro teléfono: las mismas bolsas, sin duplicar.
21. Webhook de RevenueCat: invalida la caché del usuario.
