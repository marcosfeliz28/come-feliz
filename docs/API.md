# API del servidor (Cloudflare Worker)

Contrato entre la app (`src/lib/api.ts`) y el Worker (`server/`). Todas las respuestas son JSON
(`Content-Type: application/json`) salvo las páginas HTML. Los errores siempre tienen la forma
`{ "error": "<codigo>", "message": "<texto opcional>", ...campos extra }`.

La app envía siempre la cabecera `X-App-Version: <versión>` (informativa).

## Identidad del dispositivo y sesiones

No hay cuentas de usuario. La identidad es una **clave Ed25519 del dispositivo**:

- Al usarla por primera vez, la app genera una semilla aleatoria de 32 bytes (`expo-crypto`) y la guarda
  en el almacenamiento seguro del teléfono (`expo-secure-store`, clave `cf_identity_seed_v1`,
  `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`: no se sincroniza ni pasa a copias de seguridad; en Android el
  plugin de `expo-secure-store` la excluye de Auto Backup).
- **App user id** = `"cf_" + base64url(SHA-256(clave pública))` (43 caracteres sin relleno;
  `^cf_[A-Za-z0-9_-]{43}$`). Es también el *app user id* de RevenueCat (`Purchases.configure({ appUserID })`).
- Para usar `/v1/analyze-photo` y `/v1/credits` la app pide una **sesión** (`POST /v1/session`) firmando
  con su clave privada, y envía `Authorization: Bearer <token de sesión>`. Quien solo conoce el app user
  id (sin la clave privada) no obtiene nada. `X-App-User-Id` ya no da acceso a nada.
- Sin identidad (web, o si el almacenamiento seguro no está disponible) no hay sesión: la app no llama
  a esas rutas.
- Si el usuario borra la app en Android (o cambia de teléfono), se crea una clave nueva: con «Restaurar
  compras» RevenueCat pasa las compras al nuevo id y, como los créditos van por compra, conserva los
  que le quedaban.

## Productos, niveles y créditos

Niveles (tiers): `free` < `basic` < `plus` < `coach`.

Productos en RevenueCat (ids fijos):

| Producto | Tipo en la tienda | Entitlements | Efecto |
|---|---|---|---|
| `comefeliz_basic` | No consumible | `basic` | nivel `basic` |
| `comefeliz_plus` | No consumible | `basic`, `plus` | nivel `plus` + `PLUS_INCLUDED_PHOTOS` créditos |
| `comefeliz_coach` | No consumible | `basic`, `plus`, `coach` | nivel `coach` + `PLUS_INCLUDED_PHOTOS` créditos |
| `comefeliz_fotos_100` | Consumible (US$3.99) | ninguno | `PACK_PHOTOS` créditos por compra |
| `comefeliz_coach_1m` | Apple: suscripción no renovable · Google: consumible | ninguno | `COACH_MONTH_DAYS` días de `coach` + `COACH_MONTH_PHOTOS` créditos por compra |

`comefeliz_coach_1m` se obtiene normalmente con códigos oficiales (Apple *Offer Codes* / Google *Promo
codes*) que regala el coach; se canjean en la tienda (o desde la app, que abre el canje de la tienda).

Cálculo (fuente: RevenueCat REST v1 `GET /subscribers/{app_user_id}`):

- Nivel por entitlements: `coach` > `plus` > `basic` > `free` (un entitlement está activo si su
  `expires_date` es `null` o futuro, o si `grace_period_expires_date` es futuro).
- Meses de Coach: compras de `comefeliz_coach_1m` en `subscriber.non_subscriptions`, ordenadas por
  `purchase_date`; `hasta = max(hasta, purchase_date) + COACH_MONTH_DAYS días` (se acumulan).
- **Nivel efectivo** = el mayor entre el nivel por entitlements y `coach` si `hasta` > ahora.
- **Créditos por compra ("bolsas")**, no por usuario. Cada bolsa se identifica por la compra:
  `pool_key = "<store>:<store_transaction_id>"` de la entrada de `subscriber.non_subscriptions`
  (si falta `store_transaction_id`: `"rc:<id>"`). Bolsas actuales del usuario:
  - una bolsa "incluida" de `PLUS_INCLUDED_PHOTOS`, identificada por la compra más antigua de
    `comefeliz_plus` / `comefeliz_coach`, solo mientras el entitlement `plus` o `coach` esté activo
    (una sola aunque tenga los dos productos; si el entitlement está activo sin compra listada, p. ej.
    un acceso regalado desde RevenueCat, se usa `"entitlement:<original_app_user_id>"`);
  - una bolsa de `PACK_PHOTOS` por cada compra de `comefeliz_fotos_100`;
  - una bolsa de `COACH_MONTH_PHOTOS` por cada compra de `comefeliz_coach_1m`.
- Se ignoran las compras con `refunded_at` no nulo (su bolsa deja de contar). Las compras de sandbox cuentan.
- Los créditos de una bolsa (`granted`) se fijan al crearla; `used` cuenta los gastados. Como la bolsa
  sigue a la compra, **restaurar compras en una instalación nueva o usar un alias no duplica créditos**:
  el nuevo id ve las mismas bolsas con su `used`.
- Saldo = suma sobre las bolsas actuales de `max(0, granted - used)`. Cada foto gasta 1 crédito de la
  bolsa más antigua (`purchased_at`) que tenga saldo; si falla sin cobro, se devuelve a esa misma bolsa.
- La caché guarda la lista de bolsas; una lectura nueva de RevenueCat añade bolsas nuevas y deja de
  contar las reembolsadas.
- **Foto con IA**: requiere nivel efectivo `plus` o `coach` **y** saldo > 0.

Caché de RevenueCat (por app user id): con nivel efectivo `plus`/`coach` vale hasta 1 hora y nunca
más allá del fin de ese acceso (vencimiento del entitlement o fin de los meses de Coach); sin acceso,
60 segundos. `refresh: true` en `/v1/credits` la salta.

## `GET /health`

`200 { "ok": true }`

## `POST /v1/session`

Prueba de posesión de la clave del dispositivo. Devuelve un token de sesión de 1 hora.

Cuerpo:

```json
{
  "appUserId": "cf_<43 caracteres base64url>",
  "publicKey": "<base64url sin relleno de los 32 bytes de la clave pública Ed25519>",
  "timestamp": 1790747594949,
  "signature": "<base64url sin relleno de los 64 bytes de la firma>"
}
```

- `signature` = Ed25519 sobre el mensaje UTF-8 exacto
  `"come-feliz/session/v1\n" + appUserId + "\n" + timestamp` (`timestamp` en decimal, milisegundos desde epoch).
- Comprobaciones, en este orden: `TOKEN_SECRET` configurado → límite por IP (30 por hora) → cuerpo
  (máx. 2 KiB) → formato → `appUserId` = `"cf_" + base64url(SHA-256(publicKey))` → `|ahora − timestamp| ≤ 5 min`
  → firma → **anti-replay**: `timestamp` estrictamente mayor que el último aceptado para ese `appUserId`
  (tabla `session_timestamps`, una sola sentencia atómica; solo se escribe si la firma es válida).
- `publicKey` y `signature` deben ser base64url canónico (sin `=`, sin bits sobrantes distintos de cero).

Respuesta `200`:

```json
{ "token": "<token de sesión>", "expiresAt": "2026-10-01T16:00:00.000Z" }
```

La app guarda el token en memoria y pide otro 5 minutos antes de `expiresAt` (o si una ruta responde
`session_expired` / `session_invalid`, una sola vez).

Errores:

| Código HTTP | `error` | Cuándo |
|---|---|---|
| 400 | `bad_request` | Cuerpo que no es JSON, falta un campo, `appUserId` con otro formato, `publicKey`/`signature` de otra longitud o no canónicos, `timestamp` que no es un entero positivo |
| 401 | `session_invalid` + `reason: "key_mismatch"` | `appUserId` no corresponde a `publicKey` |
| 401 | `session_invalid` + `reason: "timestamp"` + `serverTime` | `timestamp` a más de 5 minutos del reloj del servidor. `serverTime` (epoch ms) permite a la app corregir un reloj mal puesto y reintentar una vez |
| 401 | `session_invalid` + `reason: "signature"` | La firma no es válida |
| 401 | `session_invalid` + `reason: "replay"` | `timestamp` no es mayor que el último aceptado para ese `appUserId` |
| 413 | `payload_too_large` | Cuerpo de más de 2 KiB |
| 429 | `too_many_requests` | Más de 30 peticiones por IP y hora |
| 503 | `not_configured` | Falta `TOKEN_SECRET` |

### Token de sesión

`base64url(JSON payload) + "." + base64url(HMAC-SHA256("session." + base64url(payload), TOKEN_SECRET))`

Payload: `{ "typ": "session", "sub": "<appUserId>", "iat": <epoch ms>, "exp": <epoch ms> }` (1 hora).
**Separación de dominios** con el token de coach antiguo: el de coach firma el segmento del payload tal
cual y el de sesión firma `"session." + segmento` (un segmento base64url nunca contiene `.`), y además
se exige `typ: "session"`. Un token de coach nunca vale como sesión ni una sesión como token de coach.

### Rutas protegidas (`/v1/analyze-photo`, `/v1/credits`)

Cabecera `Authorization: Bearer <token de sesión>`; el app user id es su `sub`. Se comprueba solo con
las cabeceras, antes de leer el cuerpo:

| Código HTTP | `error` | Cuándo |
|---|---|---|
| 401 | `session_required` | Falta `Authorization: Bearer …` (enviar solo `X-App-User-Id` o `X-Coach-Token` también da esto) |
| 401 | `session_invalid` | Token mal formado, firma incorrecta o de otro tipo (p. ej. un token de coach) |
| 401 | `session_expired` | Token válido pero vencido |
| 503 | `not_configured` | Falta `TOKEN_SECRET` |

## `POST /v1/credits`

Nivel, créditos y meses de Coach del usuario. La app lo llama al abrirse y **justo después de una
compra o de canjear un código** (con `refresh: true`).

Cabeceras: `Authorization: Bearer <token de sesión>` (obligatoria). `X-App-User-Id` y `X-Coach-Token`
no se usan aquí.

Cuerpo (opcional, puede ir vacío): `{ "refresh": true }` — también vale `?refresh=1` o `?refresh=true`.
`refresh` salta la caché de RevenueCat; como máximo 10 por app user id y hora. Pasado ese límite la
respuesta sale de la caché con `"refreshed": false` (no es un error).

Respuesta `200`:

```json
{
  "tier": "plus",
  "credits": { "granted": 250, "used": 12, "remaining": 238 },
  "coachUntil": "2026-11-19T00:00:00.000Z",
  "refreshed": true
}
```

- `tier`: nivel efectivo `free` | `basic` | `plus` | `coach`. Un usuario sin compras recibe `free` y
  créditos `{0, 0, 0}`.
- `credits`: sumas sobre las bolsas actuales del usuario (`granted`, `used`, `remaining`).
- `coachUntil`: fin de los meses de Coach si todavía están vigentes; `null` si no hay o ya terminaron
  (un Coach de compra única no tiene fecha: `tier: "coach"` y `coachUntil: null`).
- `refreshed`: `true` si los datos se acaban de leer de RevenueCat, `false` si salieron de la caché.

Errores:

| Código HTTP | `error` | Cuándo |
|---|---|---|
| 400 | `bad_request` | Cuerpo que no es JSON válido |
| 401 | `session_required` / `session_invalid` / `session_expired` | Ver «Rutas protegidas» |
| 413 | `payload_too_large` | Cuerpo de más de 4 KiB |
| 429 | `too_many_requests` | Demasiadas consultas a RevenueCat desde la misma IP (60 por hora; la caché no cuenta) |
| 502 | `entitlement_error` | No se pudo consultar RevenueCat |
| 503 | `not_configured` | Falta `TOKEN_SECRET` o `REVENUECAT_SECRET_KEY` |

## `POST /v1/analyze-photo`

Analiza la foto de un plato con Claude y devuelve los alimentos estimados. Gasta **1 crédito** solo si
devuelve un resultado (`200`).

Cabeceras:

- `Authorization: Bearer <token de sesión>` (obligatoria; ver «Rutas protegidas»). `X-App-User-Id` se ignora.
- `X-Coach-Token`: solo para los códigos antiguos; se **ignora** mientras `COACH_CODES_ENABLED` sea
  `"false"` (valor por defecto). Si estuviera activo y el token fuera válido, se usaría en lugar de la
  sesión y esa foto no gastaría créditos (`creditsRemaining: null`).
- `Idempotency-Key` (**obligatoria**; también se acepta `X-Idempotency-Key`): un UUID nuevo por foto
  (formato `^[A-Za-z0-9-]{8,64}$`). Si falta → `400 idempotency_key_required`; si no cumple el formato →
  `400 bad_request`. Al reintentar la **misma** foto la app reenvía la **misma** clave.
  - La clave es por usuario. Si esa petición ya terminó bien, se devuelve la misma respuesta `200` sin
    volver a llamar a Claude ni gastar crédito ni cupo (`remainingToday` y `creditsRemaining` se
    recalculan con los valores actuales).
  - Si todavía se está procesando (menos de 3 minutos) → `409 in_progress` (reintentar en unos
    segundos con la misma clave).
  - Si falló, o lleva más de 3 minutos sin terminar, se vuelve a procesar.
  - Los registros se guardan 2–3 días.

Cuerpo:

```json
{ "image": "<jpeg en base64, sin prefijo data:>", "mediaType": "image/jpeg", "locale": "es" }
```

- `mediaType`: `image/jpeg` | `image/png` | `image/webp`.
- `locale`: `es` | `en` (idioma de los nombres devueltos).
- Tamaño máximo de `image`: 2 000 000 caracteres base64 (la app reduce la foto a 1024 px de lado máximo).
  El cuerpo completo puede tener como máximo 2 000 000 + 64 KiB bytes.
- El servidor detecta el tipo real de la imagen por sus bytes, acepta un prefijo `data:` y usa `es` si falta `locale`.

Orden de comprobación: configuración (`503 not_configured`) → identidad, solo con las cabeceras y sin leer
el cuerpo (`401 session_*` / `401 not_entitled` / `429 too_many_requests` / `502 entitlement_error`) →
`Idempotency-Key` (`400`) → tamaño del cuerpo (`413`) → cuerpo (`400`) → idempotencia (`200` repetido /
`409`) → reservas atómicas **en este orden**: intentos → tope diario del usuario → tope global → 1 crédito
(`429 daily_limit` / `503 service_busy` / `402 no_credits`; si una reserva falla se liberan las
anteriores, salvo los intentos) → Claude.

- Sin créditos: si el dato venía de la caché, el servidor vuelve a leer RevenueCat **una vez** (quizá
  acaba de comprar un paquete; máximo 10 lecturas así por usuario y hora) antes de responder `402`.
- Tope anti-abuso por usuario y día: `DAILY_PHOTO_LIMIT` (30). "Día" = fecha de República Dominicana (UTC-4).
- Intentos por usuario y día (éxitos + fallos): 3 × `DAILY_PHOTO_LIMIT`. Al superarlo → `429 daily_limit`.
- Tope global del servicio: `GLOBAL_DAILY_PHOTO_LIMIT` (300 fotos al día entre todos; `"0"` = sin tope).
- **El crédito y la unidad del tope diario del usuario solo se gastan si el usuario recibe un resultado**
  (`200` con el análisis, también si `items` viene vacío con `notes`). Ante cualquier fallo (tiempo de
  espera agotado, respuesta cortada por `max_tokens`, rechazo, respuesta ilegible, error de la API o de
  conexión) se devuelven el crédito (a su misma bolsa) y la unidad diaria (`502 ai_error`).
- Los **intentos** (3 × `DAILY_PHOTO_LIMIT`) nunca se devuelven.
- El **tope global** solo se devuelve si Anthropic no facturó nada (error de la API: 429, 401, 403, 400,
  5xx/529, o de conexión). Si Claude respondió (rechazo, respuesta cortada o ilegible) o se agotó el
  tiempo de espera, esa llamada sigue contando en el tope global, que así limita el gasto real.
- Tiempo máximo de la llamada a Claude: 30 s (la app espera 40 s). Sin reintentos automáticos.
- La salida de Claude está limitada por `CLAUDE_MAX_TOKENS` (por defecto 2000, entre 1000 y 16000; incluye
  el razonamiento, que en Claude Opus 5.5 siempre está activo). Una respuesta cortada por ese límite es
  `502 ai_error` (`outcome: "ai_error:max_tokens"` en los registros) y no gasta crédito.
- Cada petición deja una fila en `ai_requests` con `model`, `input_tokens`, `output_tokens` y `outcome`
  (`ok`, `ai_error:<detalle>` o el código del error si no llegó a Claude); los tokens se guardan en toda
  llamada a Claude que devolvió `usage`, también si falló.

Respuesta `200`:

```json
{
  "items": [
    {
      "name": "Arroz blanco",
      "portion": "1 taza",
      "grams": 160,
      "calories": 208,
      "protein": 4.3,
      "carbs": 45,
      "fat": 0.5,
      "confidence": "medium"
    }
  ],
  "notes": "Texto corto opcional con advertencias (por ejemplo, aceite no visible).",
  "remainingToday": 27,
  "creditsRemaining": 237
}
```

- `confidence`: `low` | `medium` | `high`.
- Máximo 15 alimentos; se descartan los que no tienen nombre o tienen `grams` ≤ 0.
- `items` puede venir vacío si no se detecta comida (con `notes` explicando). Es un resultado: esa foto también gasta crédito.
- `remainingToday`: fotos que quedan hoy bajo el tope anti-abuso.
- `creditsRemaining`: créditos que quedan después de esta foto (`null` solo con un código antiguo).

Errores:

| Código HTTP | `error` | Cuándo |
|---|---|---|
| 400 | `bad_request` | Cuerpo inválido, tipo de imagen no permitido o `Idempotency-Key` mal formada |
| 400 | `idempotency_key_required` | Falta `Idempotency-Key` (o `X-Idempotency-Key`) |
| 401 | `session_required` / `session_invalid` / `session_expired` | Ver «Rutas protegidas» |
| 401 | `not_entitled` | Sin nivel efectivo Plus/Coach |
| 402 | `no_credits` | Sin créditos (`remaining: 0` en la respuesta); ofrecer un paquete |
| 409 | `in_progress` | Ya hay una petición en curso con la misma `Idempotency-Key` |
| 413 | `image_too_large` | Imagen o cuerpo demasiado grande |
| 429 | `daily_limit` | Se alcanzó el tope anti-abuso diario o de intentos (`limit` en la respuesta) |
| 429 | `too_many_requests` | Demasiadas consultas a RevenueCat desde la misma IP (60 por hora; la caché no cuenta) |
| 502 | `ai_error` | Falló la llamada a Claude o su respuesta no se pudo leer (no gasta crédito) |
| 502 | `entitlement_error` | No se pudo consultar RevenueCat |
| 503 | `not_configured` | Faltan secretos en el servidor |
| 503 | `service_busy` | Se alcanzó el tope diario global de fotos del servicio (volver a intentar mañana) |

## Códigos antiguos `MF-XXXX-XXXX` y panel `/admin` (desactivados)

Sustituidos por los códigos oficiales de Apple y Google para `comefeliz_coach_1m`. Con
`COACH_CODES_ENABLED = "false"` (por defecto), con cualquier método:

- `/v1/redeem-code` y `/v1/code-status` responden
  `503 { "error": "maintenance", "message": "El canje de códigos se encuentra temporalmente en mantenimiento" }`;
- `GET /admin` y todo `/admin/api/*` responden `404 { "error": "not_found" }`;
- `X-Coach-Token` se ignora.

La app ya no los usa. Se documentan por si se reactivan (`"true"`):

### `POST /v1/redeem-code`

Canjea un código de coach en un dispositivo.

Cuerpo: `{ "code": "MF-AB7K-9QXZ", "deviceId": "<uuid generado por la app>" }`

- El código no distingue mayúsculas/minúsculas y se ignoran espacios y guiones (si falta el prefijo `MF`, se añade).
- Máximo 20 intentos por IP y hora (`429 too_many_attempts`).
- Cada código admite como máximo `max_devices` dispositivos (2 por defecto).

Respuesta `200`:

```json
{ "token": "<token firmado>", "tier": "coach", "expiresAt": "2026-12-31T23:59:59.000Z", "clientName": "Ana" }
```

Errores: `400 bad_request`, `404 invalid_code`, `410 expired`, `403 revoked`, `409 device_limit`, `429 too_many_attempts`.

### `POST /v1/code-status`

La app lo llama al abrirse (si hay internet) para refrescar el vencimiento. Así el coach puede
extender o revocar un código.

Cuerpo: `{ "token": "<token>" }`

Respuesta `200`:

- `{ "valid": true, "token": "<token renovado>", "tier": "coach", "expiresAt": "..." }`
- `{ "valid": false, "reason": "expired" | "revoked" | "invalid" }`

Si el coach libera los dispositivos de un código, sus tokens dejan de valer (`invalid`) y el cliente
tiene que volver a canjear el código.

### Token de coach

`base64url(JSON payload) + "." + base64url(HMAC-SHA256(base64url(payload), TOKEN_SECRET))`

Payload: `{ "cid": "<id del código>", "did": "<deviceId>", "tier": "coach", "exp": <epoch ms> }`.
La app no puede verificar la firma: solo guarda el token y lee `expiresAt` de las respuestas. No es
intercambiable con el token de sesión (ver «Token de sesión»).

### Panel de administración (para Marcos)

- `GET /admin`: página HTML en español (funciona en el móvil). Pide la contraseña de administrador
  (`ADMIN_PASSWORD`) y la guarda en `sessionStorage`.
- API del panel, con cabecera `Authorization: Bearer <ADMIN_PASSWORD>`:
  - `GET /admin/api/codes`: lista de códigos con estado y dispositivos.
  - `POST /admin/api/codes` `{ "clientName": "Ana", "months": 3, "note": "opcional", "maxDevices": 2 }`: crea un código.
  - `POST /admin/api/codes/:id/extend` `{ "months": 1 }`: extiende desde el vencimiento actual (o desde hoy si ya venció).
  - `POST /admin/api/codes/:id/revoke`: revoca el código.
  - `POST /admin/api/codes/:id/reset-devices`: libera los dispositivos vinculados.
  - `POST /admin/api/codes/:id/delete`: borra un código con sus dispositivos, contadores y registros de IA (el panel
    solo lo ofrece en códigos vencidos o revocados; por ejemplo, si un cliente pide borrar sus datos).
- Respuestas: la lista es `{ "codes": [...] }` y crear devuelve `201 { "code": {...} }`. Cada código trae
  `id, code, clientName, note, createdAt, expiresAt, expiresOn (dd/mm/aaaa), status, devices, maxDevices`.
- Límite de fuerza bruta: 20 contraseñas incorrectas por IP y hora; después, `429 too_many_attempts` hasta la
  hora siguiente (incluso con la contraseña correcta). Las peticiones con la contraseña correcta no cuentan.

## Variables de configuración (`server/wrangler.jsonc` → `vars`)

| Variable | Por defecto | Uso |
|---|---|---|
| `CLAUDE_MODEL` | `claude-opus-5-5` | Modelo de Claude |
| `CLAUDE_EFFORT` | `medium` | Esfuerzo del modelo (`low`/`medium`/`high`) |
| `CLAUDE_MAX_TOKENS` | `2000` | Máximo de tokens de salida por foto, razonamiento incluido (se ajusta a 1000–16000) |
| `DAILY_PHOTO_LIMIT` | `30` | Tope anti-abuso de fotos por usuario y día |
| `GLOBAL_DAILY_PHOTO_LIMIT` | `300` | Tope de fotos por día de todo el servicio (`0` = sin tope) |
| `PLUS_INCLUDED_PHOTOS` | `150` | Créditos incluidos con un entitlement `plus` o `coach` |
| `PACK_PHOTOS` | `100` | Créditos por compra de `comefeliz_fotos_100` |
| `COACH_MONTH_PHOTOS` | `60` | Créditos por compra de `comefeliz_coach_1m` |
| `COACH_MONTH_DAYS` | `30` | Días de `coach` por compra de `comefeliz_coach_1m` |
| `COACH_CODES_ENABLED` | `false` | Reactiva los códigos antiguos y `/admin` |
| `WHATSAPP_NUMBER`, `APP_NAME`, `COACH_NAME` | — | Textos de las páginas públicas |

Secretos: `ANTHROPIC_API_KEY`, `REVENUECAT_SECRET_KEY`, `TOKEN_SECRET` (firma las sesiones; obligatorio)
y `ADMIN_PASSWORD` (solo para los códigos antiguos).

Tablas de D1 relacionadas: `session_timestamps` (último `timestamp` aceptado por app user id, para el
anti-replay; se borra 1–2 días después de la última sesión) y la columna `ai_requests.outcome`
(migración `0005_sessions.sql`).

## Páginas públicas (para las tiendas)

- `GET /privacy` (español) y `GET /privacy?lang=en`: política de privacidad.
- `GET /terms` y `GET /terms?lang=en`: términos de uso.
- `GET /support` y `GET /support?lang=en`: soporte, con enlace a WhatsApp.
