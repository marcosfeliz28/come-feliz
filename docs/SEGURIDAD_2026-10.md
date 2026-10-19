# Auditoría de seguridad — octubre de 2026

Fecha: 19 de octubre de 2026. Revisión **de solo lectura** del servidor (`server/`, Cloudflare Worker con
D1, publicado en `https://come-feliz-server.marcosfeliz.workers.dev`) y de la app (`src/`, Expo/React
Native). No se cambió código, no se desplegó nada y no se llamó a ningún servicio externo con claves. El
servidor publicado no se pudo probar desde aquí: todo lo dicho sale de leer el código de este repositorio
(si lo publicado es distinto, conviene repetir las comprobaciones). El historial de git ya se había
revisado en busca de secretos (limpio) y no se repitió.

## Resumen para el dueño

**No se encontró ninguna puerta abierta grave.** Nadie puede leer ni cambiar los datos de otra persona,
usar las compras o los créditos de otra persona, entrar al panel sin la contraseña ni hacerse pasar por
el servidor. Las funciones apagadas (códigos MF, mensajes del coach, retos y planes) de verdad están
apagadas y no enseñan nada. No hay contraseñas ni claves secretas dentro del código.

Lo que sí se encontró son **formas de molestar o de gastar recursos**, no de robar:

| Id | Gravedad | En pocas palabras |
|---|---|---|
| M-1 | Media | Alguien con muchas direcciones de internet puede crear «teléfonos falsos» sin límite total y gastar la cuota de la base de datos o de RevenueCat; los clientes que pagan podrían ver «No pudimos verificar tu compra». |
| B-1 | Baja | El tope de 300 fotos al día para todos lo pueden agotar unos pocos clientes de pago, y entonces nadie más puede analizar fotos ese día. |
| B-2 | Baja | Con Google, el inicio de sesión no queda atado a la petición del teléfono: si a alguien le roban un token de Google de hace menos de 5 minutos, otro podría unirse a su cuenta. Ya estaba aceptado. |
| B-3 | Baja | Una librería de la app (la que lee los enlaces `comefeliz://`) tiene un fallo conocido: un enlace preparado podría colgar la app. |
| B-4 | Baja | La clave del aviso de RevenueCat no tiene largo mínimo ni límite de intentos. Si fuera corta, alguien podría adivinarla, pero solo conseguiría borrar memorias temporales, no regalar compras. |
| B-5 | Baja | (Solo si se reactiva el panel.) Cualquiera puede dejar al dueño fuera del panel una hora seguida probando 100 contraseñas falsas. Ya estaba anotado. |
| I-1 a I-5 | Informativa | Detalles que hoy no se pueden aprovechar o que dependen de cosas fuera del código (ver abajo). |

Qué hacer primero: **M-1** (un tope total de teléfonos nuevos por hora y una regla de Cloudflare) y
**comprobar que la cuenta de Cloudflare está en el plan Workers Paid** (con el plan gratuito, M-1 puede
tumbar el servicio un día entero).

---

## Hallazgos

### M-1 · Media · Sin tope total para identidades nuevas (sesiones, consultas a RevenueCat, reportes)

**Dónde:**
- `server/src/lib/session.ts:29` (`SESSIONS_PER_IP_PER_HOUR = 300`) y `server/src/routes/session.ts:76-81`
  (el límite de sesiones de teléfonos nuevos es solo por IP).
- `server/src/lib/http.ts:160-173` (`limiterAddress`: una IPv6 cuenta por su red /64).
- `server/src/lib/identity.ts:31` y `:81` (consultas a RevenueCat: 300 por IP y hora, sin tope total).
- `server/src/routes/aiReport.ts:79-83` (reportes: 10 por hora **por identificador**, que es gratis de
  crear; se guardan 180 días, `server/src/lib/usage.ts:101`).

**Qué puede hacer un atacante.** Un identificador de la app (`cf_…`) es solo el hash de una clave Ed25519
que el propio teléfono inventa, así que crear miles cuesta nada. Cada uno abre sesión (`POST /v1/session`),
y con esa sesión puede:
- hacer que el servidor consulte RevenueCat (`POST /v1/credits`; la respuesta negativa solo se guarda 60 s),
- escribir filas en D1 (contadores, `session_timestamps`, `entitlement_cache`, `ai_reports` de hasta 8 KB).

El único freno es por dirección: 300 sesiones nuevas y 300 consultas a RevenueCat por hora por IPv4 o por
red IPv6 /64. Pero una red /48 (que dan gratis, por ejemplo, los túneles IPv6 de Hurricane Electric, o
muchos proveedores de servidores) contiene 65 536 redes /64, y alquilar decenas de IPv4 es barato. No hay
ningún tope **total**. Con eso alguien puede:
1. **Agotar la cuota diaria de D1** si la cuenta está en el plan gratuito (100 000 filas escritas al día):
   unas pocas direcciones bastan, y a partir de ahí **todo** el servidor falla hasta el día siguiente.
   En Workers Paid el efecto es una factura más alta.
2. **Saturar el límite de la API de RevenueCat** del proyecto: entonces las consultas de clientes reales
   fallan y la app les dice «No pudimos verificar tu compra» (502 `entitlement_error`).
3. Llenar `ai_reports` de basura durante 180 días.

No se pueden robar datos ni créditos con esto.

**Arreglo concreto.**
1. Añadir un **tope global por hora** para sesiones de teléfonos nuevos y otro para consultas a RevenueCat
   que no salen de la caché, con el mismo `reserveAttempt` y una clave fija (como ya hace el panel con
   `admin:*`), por ejemplo `session-new:*` (≈ 2 000/h) y `rc-lookup:*` (≈ 3 000/h), con variables en
   `wrangler.jsonc` para subirlos. Al llegar al tope, los teléfonos **ya conocidos** siguen funcionando
   (tienen su propio límite por dispositivo, que no se toca).
2. Para IPv6, contar además por red **/48** con un límite más alto (p. ej. 1 000/h): basta con una segunda
   llamada a `reserveAttempt` con la clave cortada a 3 grupos.
3. Una **regla de limitación de Cloudflare** (WAF → Rate limiting rules; el plan gratuito incluye una) sobre
   `/v1/session`, como red de seguridad que no gasta D1.
4. `/v1/ai/report`: aceptar solo si el `requestKey` corresponde a un análisis real de ese usuario en
   `ai_requests` (o si el usuario tiene derecho a fotos); así un identificador recién creado no puede
   escribir reportes.
5. Confirmar en el panel de Cloudflare que la cuenta está en **Workers Paid** (lo recomienda ya
   `docs/SERVIDOR_PASO_A_PASO.md:30`) y poner una alerta de uso de D1.
6. A más largo plazo: App Attest (iOS) / Play Integrity (Android) en `POST /v1/session` para que solo la
   app real pueda crear identidades.

### B-1 · Baja · El tope global diario de fotos se puede agotar a propósito

**Dónde:** `server/src/routes/analyze.ts:279-306` (`service_busy`), `:347` (el cupo global no se devuelve
si Anthropic facturó), `server/wrangler.jsonc:58` (`GLOBAL_DAILY_PHOTO_LIMIT = "300"`).

**Qué puede hacer un atacante.** Con 10 cuentas con créditos (30 fotos al día cada una) se gastan las 300
fotos del día y todos los demás clientes reciben «El servicio de fotos con IA llegó a su límite de hoy».
Cuesta dinero al atacante (gasta créditos), salvo las fotos que fallan después de llamar a Claude: esas le
devuelven el crédito pero gastan el cupo global y le cuestan a Anthropic al dueño (hasta
`FAILED_PHOTOS_PER_USER_PER_DAY = 5` por persona y día). Ya estaba anotado como riesgo de negocio
(`docs/AUDITORIA.md:2245`).

**Arreglo.** Vigilar en los registros `service_busy` y `ai_error:*` por usuario; subir el tope global
cuando crezca el uso; opcionalmente, que ningún usuario pueda gastar más de un porcentaje del cupo global
(p. ej. 5 %) y que las fallas cobrables cuenten contra el límite diario del usuario a partir de la segunda.

### B-2 · Baja · El token de Google no queda atado al nonce del servidor (ya aceptado)

**Dónde:** `server/src/lib/oidc.ts:269-276` (`checkNonce`: sin `nonce`, Google se acepta si el token tiene
menos de 5 minutos) y `server/src/routes/account.ts:447-475`.

**Qué puede hacer un atacante.** Si consigue un token de identidad de Google **de la víctima**, emitido para
esta app hace menos de 5 minutos y todavía sin usar (por ejemplo, desde un teléfono con malware o un
registro mal guardado), puede pedir su propio nonce y usar ese token en `POST /v1/account/link`: su teléfono
se une a la cuenta de la víctima y usa sus compras y créditos. Cada token vale una sola vez
(`auth_used_tokens`). Con Apple no pasa: el nonce es obligatorio. Está documentado y aceptado
(`docs/AUDITORIA.md:1614`).

**Arreglo.** Cuando se active Google (`GOOGLE_CLIENT_IDS` hoy está vacío, así que hoy responde 503), usar un
inicio de sesión que acepte `nonce` (Credential Manager en Android / la versión de
`@react-native-google-signin` que lo admite), pasar el nonce del servidor y exigirlo también para Google.

### B-3 · Baja · Dependencia de la app con un fallo conocido de denegación de servicio en enlaces

**Dónde:** `node_modules/decode-uri-component@0.2.2`, que usa `query-string@7.1.3`, que usa
`expo-router@57.0.24` en `build/fork/getStateFromPath.js` para leer cada enlace `comefeliz://…`.
Aviso GHSA-vcc3-ghjq-m6fr («exponential decoding of malformed percent-encoded input»).

**Qué puede hacer un atacante.** Mandar un enlace `comefeliz://add?q=%…` preparado (por WhatsApp, una web);
si la persona lo toca, la app puede quedarse colgada o cerrarse. No da acceso a datos.

**Arreglo.** Actualizar `expo-router` en cuanto haya una versión de la serie 57 (o del siguiente SDK) que
traiga `decode-uri-component` ≥ 0.5.0; mientras tanto, probar un `overrides` en `package.json` solo si la
versión corregida sigue funcionando con `query-string@7` (la 0.5 es ESM: hay que comprobarlo en un build).

### B-4 · Baja · La clave del webhook de RevenueCat no tiene largo mínimo ni límite de intentos

**Dónde:** `server/src/routes/webhooks.ts:32-40`.

**Qué puede hacer un atacante.** Probar claves sin límite contra `POST /v1/webhooks/revenuecat`. La
comparación es en tiempo constante y con hash (bien), pero no hay largo mínimo (`TOKEN_SECRET` y
`ADMIN_PASSWORD` sí lo tienen) ni límite de fallos. Si la clave fuera corta y la adivinara, solo podría
borrar la caché de compras de los identificadores que quiera (más consultas a RevenueCat, ver M-1) y
escribir filas en `revenuecat_events` / `entitlement_invalidations`. **No** puede dar créditos ni compras:
el webhook nunca los toca y RevenueCat no se llama desde ahí.

**Arreglo.** Rechazar con 503 una `REVENUECAT_WEBHOOK_SECRET` de menos de 32 caracteres (como
`usableTokenSecret` en `server/src/env.ts:258`), y contar los 401 por IP con `reserveAttempt`. Generarla con
`openssl rand -hex 32`.

### B-5 · Baja · (Solo con el panel activado) se puede dejar fuera al dueño (ya anotado)

**Dónde:** `server/src/routes/admin.ts:16`, `:37-45`.

**Qué puede hacer un atacante.** Con 100 contraseñas falsas por hora desde cualquier lugar, el panel
responde 429 a todos, también al dueño, hora tras hora. Hoy no aplica: `/panel` y `/admin` responden 404
porque `COACH_MESSAGES_ENABLED` y `COACH_CODES_ENABLED` son `"false"`. Ya anotado como C9
(`docs/AUDITORIA.md:2108`).

**Arreglo (antes de activar el panel).** Poner `/panel*` y `/admin*` detrás de **Cloudflare Access**
(Zero Trust, gratis hasta 50 usuarios, con el correo del dueño): nadie de fuera llega ni a probar
contraseñas, y la contraseña queda como segunda capa.

### Informativos

- **I-1 · Rutas viejas de códigos MF usan una comprobación más floja del secreto.**
  `server/src/routes/coach.ts:20` y `:63` usan `secret(env.TOKEN_SECRET)` en vez de `usableTokenSecret`
  (que rechaza secretos cortos o el de ejemplo), y el límite de canje usa como clave la IP sin prefijo
  (`:34`). Hoy no se llega ahí (503 por `COACH_CODES_ENABLED = "false"`). Si se reactivan, cambiar a
  `usableTokenSecret` y a una clave `redeem:${ip}`.
- **I-2 · Lo que la app desbloquea en el propio teléfono se puede trucar con el teléfono «rooteado».**
  El nivel comprado y los días de Coach se guardan como caché en SQLite (`src/store/app.ts:126-150`). Quien
  modifique la base en un teléfono con root/jailbreak podría ver funciones locales de Plus. **No** afecta a
  lo que hace el servidor (fotos con IA, créditos): eso siempre se comprueba con RevenueCat. Igual para los
  retos y planes de la fase B: la firma Ed25519 evita que el servidor sea suplantado, pero el contenido va
  dentro de la app. Es normal en apps así; se acepta.
- **I-3 · Cabeceras.** Las páginas HTML no envían `Strict-Transport-Security`. En `*.workers.dev` no hace
  falta (el dominio `.dev` está en la lista de precarga HSTS de los navegadores), pero si algún día se usa
  un dominio propio, añadir `Strict-Transport-Security: max-age=31536000; includeSubDomains`.
- **I-4 · Configuración pública.** `server/wrangler.jsonc` publica el `database_id` de D1, el correo
  `CONTACT_EMAIL` y el número de WhatsApp; `src/config.ts:113` publica `PLANS_PUBLIC_KEY`. Nada de eso es
  secreto (el `database_id` no sirve sin acceso a la cuenta de Cloudflare). Las claves `EXPO_PUBLIC_*` de
  RevenueCat que van en la app son las públicas del SDK, como debe ser.
- **I-5 · Dependencias (`npm audit --omit=dev`).**
  - `server/`: **0** avisos.
  - Raíz: 49 avisos (32 altos, 17 moderados, 0 críticos). Todos menos uno vienen de herramientas de
    **compilación** (Metro, Jest, Expo CLI): `braces`/`micromatch` (GHSA-vfj7-8cjw-p6xm), `node-forge`
    (GHSA-86w9-cpqp-85rv, solo en `@expo/code-signing-certificates`; el proyecto no usa `expo-updates`),
    `source-map-js` (GHSA-68fv-2mgg-jv7q, vía `postcss`), `js-yaml`, `sprintf-js`, `uuid`
    (GHSA-w5hq-g745-h8pq, vía `xcode`). Ninguno va dentro de la app publicada ni se expone a internet;
    los paquetes de la app (`react-native`, `react-native-purchases`, etc.) aparecen como «altos» solo por
    arrastre de esas herramientas. El que **sí** llega a la app es `decode-uri-component` (B-3). Las
    «soluciones» que propone `npm audit fix --force` (bajar a Expo 44 o React Native 0.72) son
    retrocesos de versión mayor: **no aplicarlas**.

---

## Lo que se revisó y está bien

**Autenticación de sesiones** (`server/src/lib/session.ts`, `lib/token.ts`, `routes/session.ts`).
- La sesión exige una firma Ed25519 de la clave del teléfono sobre `come-feliz/session/v1\n<id>\n<hora>`;
  la hora debe estar a ±5 min y ser estrictamente mayor que la última aceptada (sentencia atómica): no
  se puede repetir una petición capturada.
- El token es HMAC-SHA256 con dominio separado (`session.`), comparación en tiempo constante, forma
  base64url canónica, largo máximo, `typ`, `exp` y `dev` validados. Un token viejo de coach nunca vale como
  sesión. `TOKEN_SECRET` corto o el de ejemplo → 503 (falla cerrado).
- En **cada** petición se comprueba que el teléfono siga perteneciendo a la cuenta: quitar un teléfono o
  borrar la cuenta corta el acceso al instante. Un teléfono quitado no recupera nunca el ID de la cuenta
  (`device_revocations`).

**Autorización entre usuarios.** Todas las consultas a D1 filtran por el `sub` de la sesión: créditos y
compras (RevenueCat con la clave secreta, por el ID de la sesión; `X-App-User-Id` se ignora), análisis de
fotos y su idempotencia (la clave va unida al usuario), reportes de IA, mensajes y notificaciones, planes
(`getService … WHERE id = ? AND app_user_id = ?`, eventos validados contra los servicios del usuario),
cuenta vinculada (unirse solo con un token verificado de esa cuenta; borrar y quitar teléfonos exigen un
token **nuevo** de la cuenta y que coincida con la sesión; listar teléfonos solo muestra un prefijo de 16
caracteres). Un teléfono de la cuenta no puede añadirle otra identidad (evita que se quede con ella).

**Inyección SQL.** Todas las sentencias usan `prepare(...).bind(...)`. Los únicos textos interpolados en SQL
son constantes del código (`OWNER`, `TARGETS_SQL`, `COLUMNS`, nombres de columna fijos) o listas de `?`.
En la app, `backup.ts` toma los nombres de columnas del esquema propio, nunca del archivo.

**OIDC Apple/Google** (`server/src/lib/oidc.ts`). Solo RS256 (nunca `none` ni HS256), `kid` conocido,
claves del JWKS oficial con tiempo de espera y tamaño máximo, `iss` exacto, `aud` de la lista configurada,
`exp`/`nbf`/`iat` con 60 s de margen, `sub` no vacío, nonce de un solo uso atado a la sesión (Apple lo
exige), token de un solo uso. Sin `APPLE_BUNDLE_ID` / `GOOGLE_CLIENT_IDS` → 503.

**Webhook de RevenueCat.** `Authorization: Bearer` comparado en tiempo constante y con hash; sin secreto →
503; cuerpo ≤ 128 KiB; idempotente por id de evento; solo invalida la caché, nunca da créditos.

**Firmas de los planes.** El servidor firma con Ed25519 (PKCS#8 en el secreto `PLANS_SIGNING_KEY`; sin
clave → 503) un texto que incluye el ID de la cuenta, el servicio, el estado, las fechas, `validUntil`,
`epoch` y `serverTime`. La app (`src/lib/planSync.ts:103-112`) reconstruye el mismo texto con el ID de su
cuenta vinculada, exige clave de 32 bytes y firma de 64, y no guarda nada sin firma válida; con
`PLANS_PUBLIC_KEY` vacía falla cerrado. Los servicios no viajan en los respaldos.

**Funciones apagadas** (`server/src/index.ts:49-79`, `:161-167`).
- `COACH_CODES_ENABLED = "false"`: `/v1/redeem-code` y `/v1/code-status` → 503 `maintenance`; `/admin` y
  `/admin/*` → 404, con cualquier método y con cualquier forma de escribir la ruta (mayúsculas, `//`,
  `%61dmin`, `/x/../admin`; hay pruebas en `server/test/legacy.test.ts`). `X-Coach-Token` se ignora.
- `COACH_MESSAGES_ENABLED = "false"`: `/panel` y `/panel/*` → 404; `/v1/coach/messages` responde
  `{ enabled: false, message: null }` sin mirar la sesión ni D1; `/v1/push/register` → 503;
  `/v1/push/unregister` solo borra el token del propio usuario.
- `PLANS_ENABLED = "false"`: las seis rutas `/v1/plans/*` responden 503 `not_enabled` antes de leer la
  sesión o el cuerpo.

**Panel y administración** (cuando se activen). Contraseña de ≥ 16 caracteres (si no, 503), comparación en
tiempo constante, límite por IP (/64) y global, la contraseña se pide antes de leer el cuerpo. Se envía en
`Authorization` (guardada en `sessionStorage`), no en una cookie: **no hay CSRF** posible. Sin cabeceras
CORS, una web ajena no puede leer respuestas.

**XSS y cabeceras HTML** (`server/src/pages/*`). Páginas legales: CSP sin ningún script
(`default-src 'none'`), todo el texto variable pasa por `escapeHtml`, `lang` solo admite `es`/`en`.
Panel y admin: CSP con nonce aleatorio por respuesta, los datos se pintan con `textContent`, el JSON
embebido escapa `<`, los ids en rutas van con `encodeURIComponent`. Todas: `X-Frame-Options: DENY`,
`frame-ancestors 'none'`, `nosniff`, `Referrer-Policy: no-referrer`; la API usa `Cache-Control: no-store`.

**Tamaños y validación.** Cada ruta lee el cuerpo con límite de bytes en streaming (2 KB – 2,06 MB) y valida
tipos, rangos y largos; la imagen se comprueba por sus bytes (JPEG/PNG/WebP). La salida de la IA se recorta
y valida (`server/src/ai/sanitize.ts`) y la app la muestra como texto.

**Errores y registros.** Los errores no esperados devuelven un mensaje genérico; los mensajes de error son
fijos. Los registros solo llevan tipos de evento, códigos y contadores: nunca tokens, IDs de usuario,
imágenes ni claves (el error de RevenueCat evita a propósito el texto que contiene la URL).
`ANTHROPIC_BASE_URL` solo se acepta hacia `localhost`, así que la clave de Anthropic no puede ir a otro sitio.

**Secretos que faltan.** Todos fallan cerrado: sin `ANTHROPIC_API_KEY`, `TOKEN_SECRET` (o débil),
`REVENUECAT_SECRET_KEY`, `REVENUECAT_WEBHOOK_SECRET`, `ADMIN_PASSWORD` (o corta) o `PLANS_SIGNING_KEY` la
ruta responde 503. Sin las claves de Apple para revocar, la cuenta se borra igual (`appleTokenRevoked: null`).
Si RevenueCat falla, el usuario se trata como «sin Coach» (no gana nada).

**Tareas programadas.** `runScheduled` y `cleanupAccounts` no reciben datos de fuera; solo cierran intentos
atascados y borran filas viejas según `RETENTION`.

**App.**
- La clave del teléfono está en `expo-secure-store` con `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`, fuera de las
  copias de seguridad; la sesión solo vive en memoria. Nada secreto va en AsyncStorage ni en SQLite (allí
  solo hay IDs que el servidor comprueba).
- Enlaces `comefeliz://`: los parámetros se validan (por ejemplo `pending` solo acepta un número y busca la
  foto entre las guardadas en el teléfono); ninguno lanza un análisis ni gasta créditos solo.
- Abrir URLs: `openPage` solo acepta `http(s)` y las URLs se construyen con IDs numéricos validados
  (USDA/Open Food Facts) o constantes; `Linking.openURL` solo con WhatsApp (texto con
  `encodeURIComponent`) y Google Play. No hay WebView.
- Respaldos: tamaño máximo 20 MB, validación completa con zod antes de tocar nada, restauración en una
  transacción con comprobación final; no traen las claves propias del teléfono (cuenta vinculada, compras,
  consentimiento…). El CSV para el coach neutraliza fórmulas.
- Registros: `console.warn` con códigos de error, sin tokens ni IDs. El texto de diagnóstico solo tiene
  conteos.
- `src/config.ts` y `app.config.ts` no contienen secretos (solo IDs públicos, el número de WhatsApp, el correo
  de contacto, la clave **pública** de los planes y los IDs de ejemplo de AdMob).

## Comprobaciones pendientes fuera del código

1. Plan de Cloudflare (Workers Paid) y alertas de uso de D1 (ver M-1).
2. En el panel de Cloudflare → Workers → Logs, abrir una petición a `/v1/credits` y comprobar que la
   cabecera `Authorization` no aparece en claro en los registros de invocación (`observability` está
   activado en `server/wrangler.jsonc:8`).
3. Que `REVENUECAT_WEBHOOK_SECRET` y `ADMIN_PASSWORD` guardados en Cloudflare tengan al menos 32 caracteres
   aleatorios.
4. Que lo publicado en `come-feliz-server.marcosfeliz.workers.dev` es esta misma versión del código.
