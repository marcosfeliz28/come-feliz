# Revisión de las correcciones de Dot y de los formularios de privacidad (7 dic 2026)

Solo lectura. Fuente: rama `origin/chatgpt/entrega-total`, carpeta `docs/entregas-dot/2026-12-07/`. Código contrastado: candidata 11 (`/home/user/wt/cand11`, commit `9fdedc7b`). Dot citó la candidata 9. Comprobé contra la 11 y, en lo que toca a privacidad, no cambia nada salvo lo que se indica abajo. También consulté las páginas oficiales de AdMob «data disclosure» para Android e iOS (7 dic 2026).

Etiquetas: **[Dot]** = corrige Dot en el documento. **[código/Marcos]** = no es fallo de Dot: hay que cambiar el código o lo decide Marcos.

## Veredictos

| Documento | Veredicto |
|---|---|
| `19-tienda/FICHA-TIENDA-ES-EN.md` (original) | SUSTITUIDO por `correcciones/CF-Correccion-19a.md` |
| `correcciones/CF-Correccion-19a.md` (ficha) | ACEPTADO, con 1 comprobación |
| `19-tienda/FORMULARIOS-PRIVACIDAD-GOOGLE-APPLE.md` (original) | SUSTITUIDO por `CF-Correccion-19b.md` |
| `correcciones/CF-Correccion-19b.md` + `-Checklist.md` (formularios) | **CORREGIR**: 3 omisiones (una posible declaración incompleta en Play) y 3 incoherencias |
| `20-64-legal/BASE-PARA-APLICAR-ADENDA/P20-PRIVACIDAD-ES/EN` | **CORREGIR** (Génesis no figura como destinataria; el asistente pasa por el servidor; faltan plazos) |
| `20-64-legal/BASE-PARA-APLICAR-ADENDA/P20-TERMINOS-ES/EN` | CORREGIR (menor) |
| `20-64-legal/Come-Feliz-20-64-Addendum-Horario-Definitivo-ES-EN.md` | CORREGIR (una frase contradice la app) |
| `20-64-legal/BASE-PARA-APLICAR-ADENDA/CF-64-Privacidad-delta-revision.md` | CORREGIR (menor) |
| `P20-TRAZABILIDAD.md`, `20-64-legal/LEEME.md` | ACEPTADO |
| `correcciones/CF-Correccion-39.json` | ACEPTADO, con 2 ajustes menores |
| `Come-Feliz-58-Correo-Transaccional.md` → `CF-Correccion-58.md` | ACEPTADO |
| `CF-59-Formulario-revision.md` → `CF-Correccion-59.md` | ACEPTADO, con 2 añadidos |
| `Come-Feliz-62-Orden-Coach.md` → `CF-Correccion-62.md` | ACEPTADO |

En ninguna entrega se presenta a Marcos como médico o nutricionista. Ninguna usa «garantizado» como promesa: solo aparece negado («no garantizan resultados»). Tampoco hay afirmaciones médicas. Los horarios (L–V 9:00–18:00, sáb 9:00–12:00, domingo sin atención, hora RD) y la entrega en 2 días laborables (L–V) son correctos donde aparecen. Coinciden con `src/lib/refunds.ts:30,77-86` (`DELIVERY_WORKING_DAYS = 2`, sáb y dom no cuentan) y `src/i18n/es.ts:859`.

---

## 1. Lo que hace de verdad el binario de tienda (perfil `production`, candidata 11)

| Flujo | ¿Activo en tienda? | Evidencia |
|---|---|---|
| AdMob, solo en el nivel gratis, con UMP; en iOS, ATT (sin ATT pide anuncios no personalizados) | Sí | `src/lib/startup.ts:76` (`!hasFeature(tier,'noAds')`), `src/lib/ads.ts:109-140`, `src/components/AdBanner.tsx:17`, `app.config.ts:227-241` |
| RevenueCat con un ID seudónimo `cf_…` | Sí | `src/lib/purchases.ts:74`, `src/config.ts:57-82` |
| Sesión firmada con la clave del teléfono: servidor guarda la hora de la última sesión (1 día) y el hash de la clave si hay cuenta | Sí | `src/lib/session.ts:88`, `server/src/lib/usage.ts:91,127` |
| Cuenta vinculada Apple/Google, opcional | Sí | `src/lib/account.ts:186-202` (Apple sin scopes; Google `scopes: []`, aunque el token de Google trae su perfil básico) y `server/src/routes/account.ts:13` (no guarda correo ni nombre) |
| Foto con IA → servidor → Anthropic; servidor no guarda la foto; resultado ligado al ID 2–3 días; EXIF eliminado | Sí, con consentimiento | `src/lib/api.ts:127-137`, `src/lib/photoCompress.ts:3`, `server/src/lib/usage.ts:84,121-124` |
| Reporte de resultado IA (motivo, nota, alimentos), 180 días | Sí, opcional | `server/migrations/0014_ai_reports.sql`, `server/src/lib/usage.ts:100,138` |
| Código de barras → nuestro servidor (no guarda el código; cuenta por IP 48 h) → si no está, Open Food Facts; texto de búsqueda → OFF | Sí | `src/lib/products.ts:71-101`, `server/src/routes/products.ts:56-60`, `src/lib/openfoodfacts.ts:10,163-178` |
| Resumen a Marcos por WhatsApp (nombre, fechas, kcal y macros, días, agua; peso solo si se activa) | Sí, lo envía la persona | `src/app/coach-send.tsx:25` (`DEFAULT_INCLUDE`), `src/lib/summary.ts:50-96` |
| Push remoto (token de Expo) | **No** | `coachMessages:false` oculta el interruptor (`src/app/(tabs)/settings.tsx:539`). `chatPush` devuelve `off` sin chat (`src/lib/chatPush.ts:32`) y `planPush` usa `chatPush` |
| Chat, PDF, notas de voz, fotos de chequeo, formulario de plan | **No** | `src/config.ts` (`chat` solo si `EXPO_PUBLIC_PLANS_PREVIEW==='1'`, que `production` no fija; `plansStore:false`), `src/app/checkin.tsx:157`, `src/app/my-plan.tsx:40`; servidor `CHAT_ENABLED`/`PLANS_ENABLED` `"false"` (`server/wrangler.jsonc:87-88`) |
| Analítica o crash reporting propios (Sentry, Firebase…) | No existe | `package.json`: ninguno |
| Copias: Android solo el diario cifrado de extremo a extremo; iOS con exclusión de iCloud A VERIFICAR | Sí (las hace el SO) | `plugins/withBackupRules.js:1-12` |
| Borrar cuenta: borra cuenta, planes, formularios, reportes IA, chat, planes del coach y token push en una transacción | Sí | `server/src/lib/accounts.ts:287-312`, `server/src/routes/account.ts:228-251` |
| «Borrar todos mis datos de este teléfono»: solo borra lo local; conserva la clave del teléfono y no toca el servidor | Sí | `src/lib/deleteAllData.ts:16-28`, `src/i18n/es.ts:1425-1429` |
| Datos de servidor de un usuario **sin** cuenta vinculada (reportes IA 180 d, análisis 2–3 d, contadores 45 d): se borran pidiéndolo por WhatsApp | Sí | `server/src/pages/legal.ts:125` |

`plansPreview` **está encendido en producción** (`src/config.ts`, decisión del 29 nov). Muestra fichas de planes con contenido de ejemplo, pero no hay servicios, así que el formulario de salud no se puede enviar (`src/app/intake.tsx:93,127`; `my-plan.tsx:40`).

---

## 2. Formularios 19b · `CF-Correccion-19b.md` → CORREGIR

### Cabecera de Play

| Respuesta de Dot | Código | Veredicto |
|---|---|---|
| Recopila: Sí. Comparte: Sí | AdMob comparte (ver tabla) | ✅ |
| Cifrado en tránsito: Sí | `secureApiUrl` solo acepta `https://` (`src/config.ts:33-36`); OFF por `https://` (`openfoodfacts.ts:10`) | ✅ |
| Creación de cuenta: Sí (vinculación opcional). Eliminación en Ajustes y en `/delete-account` | `accounts.ts:287`, `legal.ts:447-513` | ✅ La URL de producción sigue siendo `workers.dev` (`eas.json`) **[código/Marcos]** |
| Solicitud de borrado de datos: Sí | Sí, pero Dot solo describe la vía con cuenta | **CORREGIR [Dot]**: añadir «Sin cuenta vinculada: los datos que el servidor asocia al ID de compras (reportes IA, registros de análisis, contadores) se borran pidiéndolo por WhatsApp/correo de soporte (`legal.ts:125`); además caducan solos (2–3 días, 45 días y 180 días)». |
| Borrado local: «Borrar todos mis datos de este teléfono» | `deleteAllData.ts` | ✅ Precisar que no borra nada del servidor (`es.ts:1429`) |

### Tabla de Play (base)

| Tipo | Declarado (Rec./Comp./Opc./Fin.) | Evidencia en código | Veredicto |
|---|---|---|---|
| Ubicación aproximada (AdMob, IP) | Sí / Sí / No / Publicidad, análisis, fraude | AdMob Android: «IP address … estimate the general location» | ✅ |
| IDs de dispositivo u otros (AdMob; ID de compras) | Sí / Sí / No / Publicidad, análisis, fraude, funcionalidad | AdMob: ad ID y app set ID; `cf_…` a RevenueCat y servidor | ✅ |
| Interacciones (AdMob) | Sí / Sí / No / … | AdMob: «user product interactions» | ✅ |
| Registros de fallos y Diagnóstico (AdMob) | Sí / Sí / No / … | AdMob: «diagnostic information … including crash logs» | ✅ |
| Historial de compras | Sí / No / Sí / Funcionalidad | RevenueCat (proveedor) + `photo_credits`/`plan_purchases` | ✅ |
| IDs de usuario (vinculación) | Sí / No / Sí / Cuenta y funcionalidad | `account_identities` (subject opaco) | ✅ |
| Fotos (Anthropic) | Sí / Sí / Sí / Funcionalidad, no efímero | `api.ts:127`; Anthropic puede retener → no efímero ✅ | ✅ Conservador. Anthropic es proveedor de servicios (`legal.ts:64`); con el mismo criterio que RevenueCat sería «Compartido: No». Se acepta «Sí», pero hay que **dejarlo explicado** en el checklist. |
| Información de salud (resultado nutricional) | Sí / No / Sí / Funcionalidad | `ai_requests` 2–3 días con el ID | ✅ |
| Otro contenido generado (reporte IA) | Sí / No / Sí / Funcionalidad | `ai_reports` 180 días | ✅ |
| Historial de búsqueda en la app (OFF) | Sí / Sí / Sí / Funcionalidad | `openfoodfacts.ts:163-178`; código de barras primero a nuestro servidor (`products.ts:71`) | ✅ Declaración conservadora aceptada (sustituye mi petición anterior de «No»). **[Dot]** Añadir en la nota que el código de barras pasa antes por nuestro servidor, que no lo guarda; solo cuenta la IP 48 h (`server/src/routes/products.ts:59`, `usage.ts:81`). |
| **Falta: salud y nombre enviados a Marcos por WhatsApp** | Dot aplica la excepción de Play para lo que el usuario comparte | El resumen lleva nombre, kcal, macros y agua por defecto, y peso si se activa (`coach-send.tsx:25`). El **destinatario es el propio desarrollador** (Marcos) | **CORREGIR [Dot]**. La excepción de Play cubre «compartir» iniciado por el usuario, no la «recopilación» cuando quien recibe es el desarrollador. Además, en Apple Dot sí lo declara (fila Health): hay incoherencia. Respuesta única para las dos tiendas: Play → Información de salud **y** Nombre: Recopilado, no compartido, opcional, Funcionalidad. Apple → ver abajo. |
| **Falta o hay que decidir: correo y nombre del token de Google** | No declarado | `account.ts:55,199-202`: el token de Google incluye su perfil básico. El servidor lo verifica y no guarda correo ni nombre (`routes/account.ts:13`) | **CORREGIR [Dot]**. El correo **sale del teléfono** hacia nuestro servidor. En Play declarar «Dirección de correo» (y Nombre si el token lo trae): Recopilado, **procesado de forma efímera: Sí**, opcional, Gestión de cuenta. Si no, justificar por escrito en el checklist por qué no aplica. En Apple no hace falta: se procesa en tiempo real. |
| Procesamiento efímero: No (filas declaradas) | — | — | ✅ (salvo la fila nueva del token de Google) |

### Tabla de Apple (base)

| Tipo | Declarado (Uso / Vinc. / Rastreo) | Evidencia | Veredicto |
|---|---|---|---|
| Device ID | 3P Advertising + App Functionality / Sí / Sí | AdMob (IDFA con ATT); `cf_…` | ✅ |
| Coarse Location, Advertising Data | 3P Ads, Analytics / **No** / Sí | AdMob iOS no dice si van vinculados; viajan en la misma petición que el Device ID | **CORREGIR [Dot]**: «Vinculado: No» con «Rastreo: Sí» es incoherente con un Device ID vinculado que se usa para rastreo. Marcar Vinculado: **Sí** (conservador). Rastreo amplio aceptado: sustituye mi petición de «solo IDFA». |
| Product Interaction | 3P Ads, Analytics / No / Sí | Igual | **CORREGIR [Dot]**: Vinculado: Sí |
| Crash Data / Performance Data / Other Diagnostic Data | Analytics / No / No | AdMob iOS: crash logs «non-user related» (no vinculado ✅); **performance data «user-associated»** | **CORREGIR [Dot]**: Performance Data → Vinculado: **Sí**. Crash Data se queda en No. |
| Purchases, User ID | App Functionality / Sí / No | RevenueCat + cuenta | ✅ |
| Photos or Videos, Fitness, Other User Content (IA) | App Functionality / Sí / No | `api.ts:127`, `ai_reports` | ✅. **[Dot]** En Play el resultado nutricional va como «Información de salud». Para ser coherente, declarar en Apple también **Health** (no solo Fitness). |
| Search History (OFF) | App Functionality / No / No | Sin ID (`openfoodfacts.ts`) | ✅ |
| Health (resumen por WhatsApp) | App Functionality / Sí / No | `coach-send.tsx` | ✅, pero **falta Contact Info → Name** (el resumen lleva el nombre por defecto) **[Dot]**. Y Play debe decir lo mismo (ver arriba). |

### Variante futura (chat, planes, push, correo, asistente) → CORREGIR [Dot]

1. **Falta la fila de Fotos de chequeo.** Existen en código detrás de `chat`. Se guardan cifradas en el servidor 90 días y las recibe el coach (`server/migrations/0022_checkin_photos.sql`; `usage.ts:108,160-161`). Play: Fotos, recopilado, opcional, Funcionalidad. Apple: Photos, vinculado, sin rastreo.
2. **PDF del plan y versiones del plan.** Hay que añadir «Otro contenido» (planes del coach y sus versiones, `coach_plans`/`coach_plan_versions`), con retención: PDF 90 días (`usage.ts:106,150-156`). El formulario de salud (`plan_intakes`) **no tiene borrado por tiempo**: se borra con «Borrar mis datos del plan» o con la cuenta (`server/src/lib/planStore.ts:349,357`). Dot escribe «12 meses / 90 días» solo para el chat.
3. **Destinatarios: dos coaches.** Marcos y Génesis comparten la misma llave de la Central (`server/src/lib/coaches.ts:1-5`). Hay que nombrar a los dos como quienes pueden leer chat, formulario y fotos.
4. **Asistente.** Dot dice que «envía extractos a Anthropic». En el código, la Central manda el texto descifrado y el nombre del cliente a **nuestro servidor** (`coach-app/src/assistantMain.ts:12,240`). El servidor quita correo, teléfono y nombre «lo mejor que puede» (`server/src/lib/assistant.ts:106-109`), lo reenvía a Anthropic y no lo guarda (no hay escrituras en BD). Debe decir: «pasa descifrado por nuestro servidor, sin guardarse, hacia Anthropic».
5. Push: correcto (Expo, APNs, FCM; solo con preferencia). ✅

### Checklist 19b → ACEPTADO
Añadir dos comprobaciones **[Dot]**:
- En el binario firmado, comprobar que el perfil `production` no fija `EXPO_PUBLIC_PLANS_PREVIEW=1`, porque eso encendería el chat.
- Ver qué campos trae el token de Google que llega a `/v1/account/link`.

---

## 3. Legal 20/64

### `P20-PRIVACIDAD-ES.md` / `P20-PRIVACY-EN.md` → CORREGIR [Dot]
Las dos versiones (ES y EN) tienen la misma estructura (14 secciones). Lo que dicen de AdMob, IA, OFF, RevenueCat, cuenta, Cloudflare y retenciones coincide con `legal.ts` y con `usage.ts`. Los marcadores pendientes (operador, edad, iCloud) se mantienen como pendientes. Cambios:
1. **§6 «Chat con tu coach»** y **«Planes personalizados»**: dice «el equipo de Marcos Feliz» y «tu coach». Debe nombrar a **Génesis Vargas, coach**, como destinataria junto a Marcos Feliz, Coach de fitness y de transformación. Las dos personas pueden leer chat, formulario, fotos y planes (`coaches.ts:1-5`).
2. **§6 asistente**: «nuestro servidor solo guarda texto cifrado y no puede leerlos» y después «se envía a Anthropic». Añadir: «Cuando el coach usa el asistente, ese texto pasa descifrado por nuestro servidor, que no lo guarda, y de allí a Anthropic». Fuente: `assistantMain.ts:12`, `server/src/lib/assistant.ts:106`.
3. **§8 retención**: faltan las **fotos de chequeo (90 días)**, el **PDF del plan (90 días)** y el formulario de salud («hasta que lo borres o elimines la cuenta; no hay borrado por tiempo»). §6 dice «durante el servicio», pero el código no lo borra al terminar el servicio: hay que alinear el texto con el código o pedir que se cambie el código.
4. **§11**: aclarar que «Borrar todos mis datos de este teléfono» no borra nada del servidor.

### `P20-TERMINOS-ES.md` / `P20-TERMS-EN.md` → CORREGIR (menor) [Dot]
- §1: añadir «Génesis Vargas, coach» y la frase explícita «No somos médicos ni nutricionistas». Hoy solo dice «no sustituye a un médico».
- EN §1: «fitness and transformation coach» va en minúscula. Usar «Fitness and Transformation Coach», como en la 19a.
- El horario y los 2 días laborables llegan por la adenda (bien). Al aplicarla, comprobar que se elimina cualquier «24–48 horas».

### Adenda de horario → CORREGIR [Dot]
Los horarios, el sábado, el domingo y la entrega en 2 días laborables desde el pago y el formulario están bien en ES y EN. **Pero** el bloque PRIVACY dice «evita enviar datos de salud, respuestas del formulario o fotos por WhatsApp». La propia app **prepara** el resumen de WhatsApp con kcal, macros, agua y, opcionalmente, peso (`coach-send.tsx:25`; descrito en P20 §6). Cambiar por: «El resumen que prepara la app solo lleva lo que tú eliges. No envíes por WhatsApp las respuestas del formulario de salud, fotos ni detalles médicos». Igual en EN.

### `CF-64-Privacidad-delta-revision.md` → CORREGIR (menor) [Dot]
- Fila «Fotos»: el envío de fotos de chequeo ya existe en el código (oculto). Dejar el texto preparado con «las recibe tu coach (Marcos Feliz o Génesis Vargas), se guardan cifradas 90 días y se borran con la cuenta».
- Fila «Versiones»: indicar que se borran con el plan y la cuenta (`accounts.ts:299-300`).

---

## 4. Correcciones de los demás puntos

**19a · ACEPTADO.** Comprobé todas mis peticiones:
- (1) Título EN: ✅.
- (2) «Génesis Vargas, coach»: ✅. Mi petición de quitar «Vargas» queda anulada, porque lo confirman Marcos y `coaches.ts:25`.
- (3) «Contiene anuncios» obligatorio: ✅.
- (4) Pagos y horario reservado: ✅.
- (5) 18+ y territorios: ✅.
- (6) Referencias 1.4.1 y Health Content: ✅.

Longitudes: nombre 29/29, subtítulo 27/23, corta 77/56, promoción 83/83, palabras clave 69/55 bytes, todo dentro de límite.

Comprobación pendiente **[Dot/QA]**: la ficha anuncia «biblioteca de ejercicios» y «explora ejercicios por zona muscular». La tienda sustituye por vacíos los datos e imágenes de RepDB (`metro.store-stubs.js:14,21-23`). Confirmar en el binario firmado que esas funciones se ven con la biblioteca propia. Si no se ven, quitar esas frases.

**39 · ACEPTADO**, con 2 ajustes **[Dot]**:
- Los 12 ids existen y sus niveles coinciden con el catálogo (comprobados uno a uno). El bicarbonato está retirado y las dos fichas «insuficiente» van al final y marcadas.
- Ajuste 1: el campo `fuente` cita NIH ODS, pero la ficha de la app cita MedlinePlus/DSLD (p. ej. `whey-protein`, `creatine`). Renombrarlo a `fuenteContexto`, o poner la fuente de la ficha.
- Ajuste 2: `avisoVisible` dice «coach de fitness y de transformación» en minúscula. Usar «Coach de fitness y de transformación».
- Quitar `enRevision: true` de `whey-protein` o explicarlo.

**58 · ACEPTADO.** Están mis 3 añadidos: estado beta sin confirmar, impacto de privacidad con DPA y Ley 172-13, y plantilla EN + pie de horario + sin Gmail personal. Nota: «inicia sesión» solo tiene sentido con cuenta vinculada. Sirve, porque el chat la exige.

**59 · ACEPTADO**, con 2 añadidos **[Dot]**:
- Ya están: introducción con los dos coaches y «no somos médicos ni nutricionistas», Q1 18+, cribado cardiaco (Q9–Q10), Q7 neutra, texto libre solo en 2 y 6, plazos y horario.
- Falta 1: en la nota previa al envío, poner la retención real («hasta que lo borres en “Borrar mis datos del plan” o elimines la cuenta») y la ruta de borrado (`planStore.ts:349`).
- Falta 2: nombrar a las dos personas que leen las respuestas (Marcos y Génesis).

**62 · ACEPTADO.** Comprobado contra el código:
- Están los 15 SKU, con los ids exactos de `src/config.ts:57-82,170-182`.
- Los tres niveles son no consumibles.
- `coach_1m` es una compra y además se canjea con códigos.
- Están la entrega en 2 días, el horario y el pago solo en la app.
- Mi recomendación de empezar por planes no aparece: queda como decisión de Marcos.

---

## 5. Hallazgos en el código (no son de Dot) [código/Marcos]

1. **La tienda muestra promesas que contradicen el horario y el plazo.** `plansPreview` está encendido en producción, así que se ve `plan-product.tsx:32`, que pinta `plans.product.planIncludes`:
   - `src/i18n/es.ts:2990` «{{coach}} responde todos los días» y `:2992` «Entrega de 24 a 48 horas».
   - `src/i18n/en.ts:2992` y `:2994`, con el mismo error en inglés.

   Deben decir «L–V 9:00–18:00 y sáb 9:00–12:00 (hora RD), domingo sin atención» y «Entrega en 2 días laborables después del pago y del formulario».
2. URL pública de producción: sigue en `workers.dev` (`eas.json`). El correo de contacto sigue siendo el Gmail personal (`src/config.ts:23`, `server/wrangler.jsonc:84`).
3. `/delete-account` («Qué se borra») no menciona que los registros de análisis IA (2–3 días) y los contadores (45 días) no se borran con la cuenta y caducan solos (`accounts.ts:287-312` no los toca). Basta con añadirlo a «Qué se conserva».
