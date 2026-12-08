# API del servidor (Cloudflare Worker)

Contrato entre la app (`src/lib/api.ts`) y el Worker (`server/`). Todas las respuestas son JSON
(`Content-Type: application/json`) salvo las páginas HTML. Los errores siempre tienen la forma
`{ "error": "<codigo>", "message": "<texto opcional>", ...campos extra }` (única excepción: el `503` de
mantenimiento de los códigos antiguos, ver al final).

La app envía siempre la cabecera `X-App-Version: <versión>` (informativa).

## Identidad del dispositivo y sesiones

No hace falta ninguna cuenta. La identidad es una **clave Ed25519 del dispositivo** (y, solo si el usuario
lo decide, una cuenta vinculada con Apple o Google: ver «Cuenta vinculada (opcional)»):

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
  que le quedaban. Si vinculó sus compras con Apple o Google, en el teléfono nuevo basta con volver a
  vincular: la clave nueva queda registrada en su cuenta y el teléfono pasa a usar el app user id de la
  cuenta (compras, créditos y meses de Coach).

## Productos, niveles y créditos

**Catálogo vigente (7 dic 2026):** la fuente única es `src/lib/serviceCatalog.ts` y la tabla completa con los 10 SKU de
planes, las herramientas (`comefeliz_macros_avanzada`, `comefeliz_rutina_avanzada`, `comefeliz_completa`; permisos
`macros_avanzada` y `rutina_avanzada`) y el paquete `comefeliz_fotos_30` está en `docs/FASE_B.md`. Macros Avanzada y la
Versión completa dan 10 créditos (un solo pool por cuenta); cada `comefeliz_fotos_30`, 30; los planes no dan fotos. Lo que
sigue describe además los productos RETIRADOS (`comefeliz_basic`, `_plus`, `_coach`, `_coach_1m`, `comefeliz_fotos_100`):
no se crean, pero el servidor los sigue leyendo para quien ya los tenga (datos de prueba).

Niveles retirados (tiers): `free` < `basic` < `plus` < `coach`.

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
  (si falta `store_transaction_id`: `"rc:<id>"`, el id de RevenueCat de esa compra). Una entrada sin
  ninguno de los dos **no crea bolsa ni da días de Coach** (producto + fecha no es un identificador
  único probado): se omite y se cuenta en el registro `revenuecat_purchases_skipped` (sin ids).
  Bolsas actuales del usuario:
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

`appUserId` es el id propio del dispositivo (`"cf_" + base64url(SHA-256(publicKey))`) o, si el
dispositivo está vinculado a una cuenta (`POST /v1/account/link`), el `appUserId` de esa cuenta: se
acepta solo si `SHA-256(publicKey)` está registrado en la cuenta cuyo id de compras es ese `appUserId`
(tabla `account_devices`).

**Id propio ocupado por una cuenta (V05).** La cuenta que crea un teléfono usa su id propio como id de
compras. Si ese teléfono sale de la cuenta (desvincular, o quitado desde otro teléfono con
`POST /v1/account/revoke`), ya no puede usar ese id: la cuenta y sus compras se quedan en él. Sus ids
independientes son entonces, por orden, `cf_<hash>` y `cf_` + base64url(SHA-256(`"come-feliz:detached:<n>:" + hash`))
para n = 1…5; usa el primero que no sea el id de una cuenta («id independiente»). Con 5 cuentas
creadas y abandonadas, crear otra da `409 too_many_accounts`.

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
  (máx. 2 KiB) → formato → `|ahora − timestamp| ≤ 5 min` → firma → `appUserId` = `"cf_" + base64url(SHA-256(publicKey))`
  **o** la clave está registrada en la cuenta de ese `appUserId` → **anti-replay**: `timestamp`
  estrictamente mayor que el último aceptado **para esa clave** (tabla `session_timestamps`, fila con el
  id propio del dispositivo aunque firme para una cuenta vinculada; una sola sentencia atómica; solo se
  escribe si la firma es válida).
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
| 401 | `session_invalid` + `reason: "key_mismatch"` | `appUserId` no es un id independiente de `publicKey` ni el de una cuenta en la que esa clave esté registrada (también tras desvincular o quitar este teléfono, o eliminar la cuenta; la app vuelve entonces a su id independiente) |
| 401 | `session_invalid` + `reason: "device_revoked"` + `appUserId` | `appUserId` es uno de los ids propios de esta clave, pero hoy es el id de una cuenta en la que la clave ya no está (el teléfono fundó la cuenta y salió de ella). `appUserId` de la respuesta es el id independiente que debe usar desde ahora; la app lo guarda (solo en el teléfono) y pide la sesión otra vez |
| 401 | `session_invalid` + `reason: "timestamp"` + `serverTime` | `timestamp` a más de 5 minutos del reloj del servidor. `serverTime` (epoch ms) permite a la app corregir un reloj mal puesto y reintentar una vez |
| 401 | `session_invalid` + `reason: "signature"` | La firma no es válida |
| 401 | `session_invalid` + `reason: "replay"` | `timestamp` no es mayor que el último aceptado para esa clave |
| 413 | `payload_too_large` | Cuerpo de más de 2 KiB |
| 429 | `too_many_requests` | En la misma hora de reloj (UTC): más de `SESSIONS_PER_IP_PER_HOUR` (300) sesiones de teléfonos que el servidor no vio en el último día, o con firma inválida, desde la misma IP; o más de `SESSIONS_PER_DEVICE_PER_HOUR` (30) de un mismo teléfono ya conocido, que no gasta el cupo de su IP. Se comprueba después de verificar la firma (ver «Límites por IP» en `docs/AUDITORIA.md`) |
| 503 | `not_configured` | Falta `TOKEN_SECRET` |

### Token de sesión

`base64url(JSON payload) + "." + base64url(HMAC-SHA256("session." + base64url(payload), TOKEN_SECRET))`

Payload: `{ "typ": "session", "sub": "<appUserId>", "dev": "<base64url(SHA-256(publicKey))>", "iat": <epoch ms>, "exp": <epoch ms> }`
(1 hora). Todas las sesiones llevan `dev` (las emitidas antes de V05 para el id propio no lo llevan y se
lee del `sub`). En **cada** petición protegida se comprueba que esa clave aún puede usar `sub`: si `sub`
es el id de una cuenta, la clave debe seguir registrada en ella (también la del teléfono que la fundó);
si no, `sub` debe ser uno de sus ids propios. Al desvincular o quitar el teléfono, o eliminar la cuenta,
sus sesiones dejan de valer al momento (`401 session_invalid`, `reason: "device_revoked"`), aunque no
hayan caducado.
**Separación de dominios** con el token de coach antiguo: el de coach firma el segmento del payload tal
cual y el de sesión firma `"session." + segmento` (un segmento base64url nunca contiene `.`), y además
se exige `typ: "session"`. Un token de coach nunca vale como sesión ni una sesión como token de coach.

### Rutas protegidas (`/v1/analyze-photo`, `/v1/credits`, `/v1/account/*`, `/v1/coach/messages`, `/v1/push/*`)

Cabecera `Authorization: Bearer <token de sesión>`; el app user id es su `sub`. Se comprueba solo con
las cabeceras, antes de leer el cuerpo:

| Código HTTP | `error` | Cuándo |
|---|---|---|
| 401 | `session_required` | Falta `Authorization: Bearer …` (enviar solo `X-App-User-Id` o `X-Coach-Token` también da esto) |
| 401 | `session_invalid` | Token mal formado, firma incorrecta o de otro tipo (p. ej. un token de coach); con `reason: "device_revoked"`: el teléfono ya no está en la cuenta de `sub` (la app pide otra sesión y recibe su id independiente) |
| 401 | `session_expired` | Token válido pero vencido |
| 503 | `not_configured` | Falta `TOKEN_SECRET` |

## Cuenta vinculada (opcional): `/v1/account/*`

Vincular es **opcional** y nunca hace falta para usar la app; el diario no sale del teléfono. Sirve para
usar en otro teléfono las compras, los créditos de fotos con IA y los meses de Coach (todo cuelga del
app user id de RevenueCat).

Modelo (migración `0007_accounts.sql`):

- `accounts(id, app_user_id UNIQUE, created_at)`: `app_user_id` es el id de compras de la cuenta = el
  id independiente del teléfono que vinculó primero (normalmente su `cf_…` propio). No cambia mientras
  la cuenta exista, aunque ese teléfono salga de ella.
- `account_identities(provider, subject, account_id, created_at)`: `provider` = `apple` | `google`,
  `subject` = el `sub` del token. Como máximo una identidad de cada proveedor por cuenta. **No se guarda
  correo, nombre ni token.**
- `account_devices(account_id, key_hash, created_at, last_seen)`: claves de dispositivo que pueden abrir
  sesiones para `app_user_id` (`key_hash` = `base64url(SHA-256(publicKey))`). Una clave pertenece como
  máximo a una cuenta.
- `auth_nonces(nonce_hash, app_user_id, expires_at)` y `auth_used_tokens(token_hash, expires_at)`:
  nonces de un solo uso (se guarda su hash) y hashes de tokens ya aceptados (hasta que caducan). La
  limpieza diaria borra los caducados.

**Seguridad**: una clave solo se registra en una cuenta con un token de identidad de esa cuenta
verificado por el servidor. Conocer un app user id (o una clave pública) no permite registrar otra
clave ni obtener sesiones para ese id.

Todas las rutas: `POST`, cabecera `Authorization: Bearer <sesión>` (ver «Rutas protegidas»), cuerpo JSON de
máx. 16 KiB, y un límite común de **`ACCOUNT_REQUESTS_PER_IP_PER_HOUR` peticiones (60 por defecto) por IP y hora de reloj** entre todas (`429 too_many_requests`,
comprobado justo después de la sesión).

### Verificación del token de identidad

- JWT **RS256** (solo RS256; se rechazan `none`, `HS256`, `RS512`…) verificado con Web Crypto contra el
  JWKS del proveedor, buscado por `kid`:
  - Apple: `https://appleid.apple.com/auth/keys`; `iss` = `https://appleid.apple.com`;
    `aud` ∈ `APPLE_BUNDLE_ID` (lista separada por comas).
  - Google: `https://www.googleapis.com/oauth2/v3/certs`; `iss` = `https://accounts.google.com` o
    `accounts.google.com`; `aud` ∈ `GOOGLE_CLIENT_IDS` (lista separada por comas).
  - `aud` debe ser una cadena (no una lista). `exp`, `nbf` e `iat` con 60 s de margen; `sub` no vacío
    (máx. 255).
  - JWKS en caché en memoria según su `Cache-Control: max-age` (entre 5 min y 24 h; 1 h si no hay),
    tiempo máximo de 5 s por descarga, máx. 64 KiB. Un `kid` desconocido provoca otra descarga como
    mucho una vez por minuto (rotación de claves). Si el proveedor no responde se usa una copia de menos
    de 24 h; sin copia → `502 identity_unavailable`.
- **Nonce**: el cuerpo lleva el nonce `N` de `POST /v1/account/nonce` (de un solo uso, 10 minutos,
  emitido para el `sub` de la misma sesión); se gasta antes de verificar el token.
  - El claim `nonce` del token se acepta si es exactamente `N` **o** el hex en minúsculas de `SHA-256(N)`
    (la forma que devuelve Apple cuando el cliente le pasa el nonce ya hasheado, como hace Firebase).
    La app pasa `N` tal cual a `expo-apple-authentication`, que lo entrega sin cambios a
    `ASAuthorizationAppleIDRequest.nonce` (**A VERIFICAR** en un iPhone real que el claim sea `N`).
  - **Apple**: el claim `nonce` es obligatorio.
  - **Google**: `@react-native-google-signin/google-signin` 16.x (versión gratuita) **no puede pasar un
    nonce** (ni en Android ni en iOS), así que sus tokens no lo llevan. Sin claim `nonce`, el token debe
    haberse emitido hace **5 minutos o menos** (`iat`); si trae `nonce`, debe coincidir como arriba. Es una
    protección más débil que la de Apple (el token no queda atado a esta sesión): la cubren el tiempo
    corto, el uso único del token y que `aud` sea uno de nuestros IDs de cliente.
- **Uso único**: todo token aceptado (Apple o Google) guarda su hash hasta que caduca; el mismo token no
  se acepta dos veces (`reason: "reused"`).

### `POST /v1/account/nonce`

Cuerpo opcional: `{ "provider": "apple" | "google" }` (si viene y ese proveedor no está configurado →
`503 not_configured`, antes de que el usuario inicie sesión).

Respuesta `200`: `{ "nonce": "<43 caracteres base64url>", "expiresAt": "<ISO, +10 min>" }`.
Máximo **10 nonces por app user id y hora**.

### `POST /v1/account/link`

Cuerpo: `{ "provider": "apple" | "google", "idToken": "<JWT>", "nonce": "<N>" }`.

Orden: sesión → límite por IP → cuerpo (`400`) → proveedor configurado (`503`) → nonce (`401 nonce_invalid`)
→ token (`401 identity_invalid` / `502 identity_unavailable`) → nonce del token o antigüedad → uso único → vínculo.

Semántica (la clave es la del teléfono que hace la petición, sacada de la sesión):

- Identidad ya vinculada a la cuenta X → este teléfono se registra en X. Respuesta
  `{ "appUserId": X, "switched": X !== sub }` (idempotente si ya estaba).
- Identidad nueva y el teléfono ya está en una cuenta Y → `409 already_linked` (`reason: "device"`).
  Un teléfono de la cuenta no puede añadirle una identidad propia: con ella podría quitar los demás
  teléfonos o borrar la cuenta (auditoría del 3 de octubre de 2026). La app nunca lo ofrece; para usar
  las compras en un Android, se entra con Google en los dos teléfonos desde el principio.
- Identidad nueva y teléfono sin cuenta → cuenta nueva con `app_user_id` = id independiente del
  teléfono; `{ "appUserId": <ese id>, "switched": <ese id ≠ sub> }`. Un teléfono que salió de una
  cuenta (aunque la fundara) **no** vuelve a ella añadiendo otra identidad: solo entrando con una
  identidad de esa cuenta (primer caso).
- El teléfono está en otra cuenta distinta de la de la identidad → `409 already_linked` (`reason: "device"`).

Con `switched: true` la app hace `Purchases.logIn(appUserId)`, pide sesiones para ese id, relee las
compras y llama a `/v1/credits` con `refresh: true`.

### `POST /v1/account/unlink`

Cuerpo vacío o `{}`. Quita este teléfono de su cuenta (la cuenta y sus identidades se quedan). Respuesta
`{ "appUserId": "<id independiente del teléfono>", "unlinked": true | false }`. Sus sesiones para la
cuenta dejan de valer al momento; la app guarda ese id y lo usa (`Purchases.logIn(appUserId)`). Si el
teléfono fundó la cuenta, ese id ya no es su id propio (que sigue siendo el de la cuenta) sino el
siguiente id independiente: las compras de la cuenta, también las que hizo ese teléfono antes de
vincular, se quedan en la cuenta.

Salir de la cuenta queda registrado como «teléfono quitado» (`device_revocations`): el teléfono no vuelve
a usar el id de compras de la cuenta, aunque la fundara, hasta que entre otra vez con la identidad de la
cuenta. Si ese teléfono había registrado el token de notificaciones del coach en ese id, se borra
(auditoría del 3 de octubre de 2026).


### `POST /v1/account/delete`

Cuerpo: `{ "provider", "idToken", "nonce", "authorizationCode"? }` — un inicio de sesión **nuevo** (con su
nonce) con una identidad de la cuenta, y una sesión cuyo `sub` sea el `app_user_id` de esa cuenta.
Borra la cuenta, sus identidades y sus teléfonos; las compras siguen en las tiendas y en RevenueCat (y el
id de compras queda libre: vuelve a ser el id independiente del teléfono que la fundó, **salvo que ese
teléfono se hubiera quitado** con `revoke`: entonces nadie lo recupera). El identificador de notificaciones
de la cuenta se borra si lo registró un teléfono que ya no puede usar ese id. Respuesta
`{ "deleted": true, "appUserId": "<id independiente del teléfono>", "appleTokenRevoked": true | false | null }`.

`appleTokenRevoked`: con Apple y `authorizationCode`, si están configurados `APPLE_TEAM_ID`,
`APPLE_SIGNIN_KEY_ID` y `APPLE_SIGNIN_PRIVATE_KEY`, el servidor canjea el código en
`https://appleid.apple.com/auth/token` (con un `client_secret` ES256 firmado con esa clave) y revoca el
token en `https://appleid.apple.com/auth/revoke` (5 s por llamada): `true` si Apple lo confirmó, `false`
si falló (la cuenta se borra igual). `null` si no está configurado o no se aplica. **A VERIFICAR** con la
documentación de Apple antes de activarlo (Guideline 5.1.1(v)).

### `POST /v1/account/devices`

Cuerpo vacío o `{}`, con una sesión cuyo `sub` sea el id de una cuenta. Respuesta
`{ "devices": [{ "deviceId": "<16 caracteres>", "thisDevice": true | false, "createdAt": <ms>, "lastSeen": <ms> }] }`,
del uso más reciente al más antiguo. `deviceId` son los 16 primeros caracteres del hash de la clave
(identifica el teléfono dentro de la cuenta; no sirve para abrir sesiones). `lastSeen` se actualiza al
abrir cada sesión para la cuenta. `404 account_not_found` si `sub` no es el id de una cuenta.

### `POST /v1/account/revoke`

Cuerpo: `{ "deviceId", "provider", "idToken", "nonce" }` — como delete, un inicio de sesión **nuevo** con
una identidad de la cuenta de la sesión (así quien tenga un teléfono vinculado pero no la cuenta de
Apple/Google no puede quitar los teléfonos del dueño). Quita ese teléfono de la cuenta, **incluido el que
la fundó**. La cuenta, sus identidades, sus compras y los demás teléfonos se quedan. El teléfono quitado
pierde el acceso al momento: su siguiente petición da `401 session_invalid` (`device_revoked`) aunque su
sesión no haya caducado, y su siguiente `POST /v1/session` para la cuenta da `key_mismatch` (o
`device_revoked` con su nuevo id independiente si la fundó). Solo vuelve iniciando sesión con una
identidad de la cuenta. La retirada **queda registrada** (`device_revoked`, migración 0011): aunque
después se elimine la cuenta, ese teléfono no recupera el id de compras de la cuenta (ni siquiera si era
su propio id porque la fundó); usa otro id independiente. Si vuelve a iniciar sesión con una identidad de
la cuenta, el registro se borra. Si el teléfono quitado era el que registró el identificador de
notificaciones de la cuenta, ese identificador se borra. Respuesta
`{ "revoked": true, "thisDevice": true | false, "appUserId": "<id que usa ahora este teléfono>" }`
(igual que antes, salvo que se haya quitado a sí mismo). `404 device_not_found` si ese teléfono no está
en la cuenta.

### Errores de `/v1/account/*`

| Código HTTP | `error` | Cuándo |
|---|---|---|
| 400 | `bad_request` | Cuerpo inválido: proveedor desconocido, `idToken` vacío o de más de 8 KiB, `nonce` con otro formato, `deviceId` (revoke) que no tiene 16 caracteres base64url |
| 401 | `session_required` / `session_invalid` / `session_expired` | Ver «Rutas protegidas» |
| 401 | `nonce_invalid` | Nonce desconocido, caducado, ya usado o emitido para otra sesión |
| 401 | `identity_invalid` + `reason` | Token rechazado: `format`, `algorithm`, `unknown_key`, `signature`, `issuer`, `audience`, `expired`, `not_yet_valid`, `issued_at`, `subject`, `nonce`, `stale` (Google sin nonce de más de 5 min), `reused` |
| 403 | `account_mismatch` | (delete, revoke) La identidad es de otra cuenta que la de la sesión |
| 404 | `account_not_found` | (delete, revoke) Esa identidad no está vinculada; (devices) la sesión no es de una cuenta |
| 404 | `device_not_found` | (revoke) Ese teléfono no está en la cuenta |
| 409 | `already_linked` + `reason` | (link) `device`: el teléfono ya está en una cuenta (otra, o la suya con otra identidad); `conflict`: carrera que no se resolvió |
| 409 | `too_many_accounts` | (link, unlink, delete, revoke) El teléfono ya fundó y dejó 5 cuentas: no le queda id independiente libre |
| 413 | `payload_too_large` | Cuerpo de más de 16 KiB |
| 429 | `too_many_requests` | Más de `ACCOUNT_REQUESTS_PER_IP_PER_HOUR` peticiones (60 por defecto) por IP y hora, o más de 10 nonces por usuario y hora |
| 502 | `identity_unavailable` | No se pudieron descargar las claves del proveedor |
| 503 | `not_configured` | Falta `TOKEN_SECRET`, o `APPLE_BUNDLE_ID` / `GOOGLE_CLIENT_IDS` para ese proveedor |

Los registros del Worker nunca incluyen tokens, nonces, `sub` ni app user ids (solo el proveedor, el
resultado y el motivo del rechazo).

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
  "creditSources": { "macros": 0, "pack": 0, "legacy": 238 },
  "coachUntil": "2026-11-19T00:00:00.000Z",
  "refreshed": true,
  "sandbox": false
}
```

- `tier`: nivel efectivo `free` | `basic` | `plus` | `coach`. Un usuario sin compras recibe `free` y
  créditos `{0, 0, 0}`.
- `credits`: sumas sobre las bolsas que el usuario **puede gastar** (`granted`, `used`, `remaining`),
  tenga el nivel que tenga: las fotos de paquetes y de meses de Coach no vencen con los días de Coach
  (V12) y siguen sirviendo sin Plus/Coach.
- `creditSources` (L2-10): lo que queda de `credits.remaining` según de dónde sale, y suma exactamente eso:
  `macros` (las fotos incluidas con Macros Avanzada o la Versión completa), `pack` (los paquetes de 30) y `legacy`
  (compras retiradas: fotos incluidas de Plus/Coach, meses de Coach y paquetes de 100). Sin fechas ni estados. Un servidor
  anterior no lo envía; la app muestra entonces solo el total.
- `sandbox` (D-2): `true` si todas sus bolsas vienen de compras de prueba de la tienda (TestFlight,
  revisión de Apple, cuentas de prueba de Google): sus fotos usan el presupuesto de prueba. Quien tiene
  alguna compra real usa solo las bolsas reales (las de prueba no se cuentan ni se gastan).
- `coachUntil`: fin de los meses de Coach si todavía están vigentes; `null` si no hay o ya terminaron
  (un Coach de compra única no tiene fecha: `tier: "coach"` y `coachUntil: null`).
- `refreshed`: `true` si los datos se acaban de leer de RevenueCat, `false` si salieron de la caché.

Errores:

| Código HTTP | `error` | Cuándo |
|---|---|---|
| 400 | `bad_request` | Cuerpo que no es JSON válido |
| 401 | `session_required` / `session_invalid` / `session_expired` | Ver «Rutas protegidas» |
| 413 | `payload_too_large` | Cuerpo de más de 4 KiB |
| 429 | `too_many_requests` | Demasiadas consultas a RevenueCat desde la misma IP (`RC_LOOKUPS_PER_IP_PER_HOUR`, 300 por hora; la caché no cuenta) |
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
  - La clave es por usuario y **nunca se procesa dos veces**: con la misma clave Claude se llama como
    máximo una vez. Ver «Estados de un análisis y reintentos» más abajo.
  - Los registros se guardan 2–3 días (más si todavía deben una devolución).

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
`Idempotency-Key` (`400`) → tamaño del cuerpo (`413`) → cuerpo (`400`) → idempotencia (respuesta
guardada repetida / `409 in_progress` / `502 ambiguous`) → reservas atómicas **en este orden**, en una sola
transacción de D1 que además anota en el registro del análisis qué tomó: intentos (solo si el usuario
tiene menos de `PARALLEL_PHOTOS_PER_USER` fotos en curso y menos de `FAILED_PHOTOS_PER_USER_PER_DAY` fallos
cobrables hoy) → tope diario del usuario → tope diario de su presupuesto → 1 crédito
(`429 too_many_in_progress` / `429 too_many_failures` / `429 daily_limit` / `503 service_busy` /
`402 no_credits`; si una reserva falla se devuelven las anteriores, salvo los intentos) → Claude.

**Quién puede pedir fotos (V12).** Con nivel efectivo Plus o Coach, o con fotos que le queden de
paquetes o de meses de Coach: esas fotos no vencen cuando terminan los 30 días de Coach. Sin nivel y
sin fotos → `401 not_entitled`.

**Presupuestos (D-2).** Quien solo tiene compras de prueba de la tienda (sandbox) usa el presupuesto de
prueba: su propio tope diario (`SANDBOX_DAILY_PHOTO_LIMIT`, 30; `0` = apagado → `503 service_busy`),
su propio contador (`global:sandbox`) y un tope por usuario menor (`SANDBOX_USER_DAILY_PHOTO_LIMIT`, 10).
Nunca gasta el tope de producción (`GLOBAL_DAILY_PHOTO_LIMIT`), y llenar uno no bloquea el otro. El
registro del análisis (`ai_requests.budget`) y el costo de su llamada (`ai_calls.budget`) guardan el
presupuesto; una devolución vuelve al contador de ese presupuesto.

**Controles por usuario (D-3)**, además del tope global:

- Intentos al día: 3 × su tope diario; nunca se devuelven.
- Fallos cobrables al día (`FAILED_PHOTOS_PER_USER_PER_DAY`, 5): análisis que terminaron sin resultado
  **después** de llamar a Claude y que Anthropic pudo cobrar (rechazo, respuesta cortada, ilegible o con
  otra forma, tiempo agotado, desenlace perdido). Al usuario se le devuelven crédito y unidad diaria, pero
  el registro, su intento, su marca `billed_failure` y el costo de la llamada en `ai_calls` se quedan.
  Al llegar al tope, `429 too_many_failures` hasta el día siguiente, sin llamar a Claude. Los errores
  que Anthropic no cobra (429, 5xx, conexión) no cuentan.
- Fotos en curso a la vez (`PARALLEL_PHOTOS_PER_USER`, 2): análisis `reserved` o `calling` no atascados.
  Uno más → `429 too_many_in_progress` sin tomar nada.

### Estados de un análisis y reintentos

Cada `(usuario, Idempotency-Key)` es un registro con dueño (`attempt_id`) y estado:
`pending` (reclamado) → `reserved` (cupos y crédito tomados y anotados) → `calling` (se llamó a Claude:
puede estar facturado) → `done` (resultado guardado). Sin resultado termina en `failed` (error guardado)
o `ambiguous` (se llamó a Claude pero se perdió el desenlace). Cada cambio de estado comprueba el dueño,
así que un Worker antiguo nunca completa ni libera un análisis que ya no es suyo.

Lo que ve la app al enviar **la misma clave** otra vez:

| Estado guardado | Respuesta | Qué debe hacer la app |
|---|---|---|
| `done` | El mismo `200` (cabecera `Idempotency-Replayed: true`; `remainingToday` y `creditsRemaining` recalculados, o `null` si no se pudieron leer). No gasta nada más | Mostrar el resultado |
| `failed` | El mismo error que la primera vez (mismo código HTTP y mismo `error`, con `Idempotency-Replayed: true`). No vuelve a llamar a Claude | Para intentarlo otra vez: **clave nueva** |
| `pending` / `reserved` / `calling`, reciente | `409 in_progress` | Esperar unos segundos y reintentar **con la misma clave** |
| `pending` / `reserved` / `calling`, atascado (más de `CLAUDE_TIMEOUT_MS` + `RC_TIMEOUT_MS` + 30 s sin avanzar, 68 s por defecto) | `502 ambiguous`. Se devuelven el crédito y la unidad diaria (y el tope global si nunca se llamó a Claude). **No se vuelve a ejecutar** | Ofrecer un análisis nuevo con **clave nueva** |
| `ambiguous` | `502 ambiguous` repetido | Clave nueva |
| Cualquiera, pero la clave llega con **otra foto, otro tipo de imagen u otro idioma** | `422 idempotency_key_reused`. No se reserva ni se gasta nada | Clave nueva para la foto nueva |

La identidad y el plan se comprueban **antes** de buscar la clave (pueden consultar RevenueCat si la
caché venció). Por eso una repetición puede responder `401`, `429` o `502 entitlement_error` aunque la
respuesta esté guardada: no se pierde, y la misma clave la devuelve cuando el error pase. El servidor
guarda un resumen (SHA-256) del contenido de cada petición junto a su clave (`request_hash`,
migración `0008`); las peticiones anteriores a esa migración se repiten como antes.

Regla para la app: **reutilizar la clave solo si no llegó ninguna respuesta HTTP** (sin red, tiempo de
espera del cliente agotado) **o si llegó `409 in_progress`** (las renovaciones de sesión `session_*` ya
reintentan solas con la misma clave; esos errores ocurren antes de reclamar la clave). Ante cualquier
otra respuesta de error, un nuevo intento es un análisis nuevo con una clave nueva (si sale bien, gasta
un crédito; el intento fallido no gastó ninguno).

- `409 in_progress` también se usa si Claude respondió pero el servidor no pudo guardar el resultado
  (fallo de D1 dos veces seguidas): nunca se entrega un resultado que no quedó guardado. Reintentando con
  la misma clave, la app recibe el resultado guardado (si la escritura sí llegó a D1) o, cuando el
  análisis queda atascado, `502 ambiguous` con el crédito devuelto.
- Si el cliente corta la conexión, Cloudflare puede detener el Worker a mitad del análisis; el registro
  queda `calling` y la tarea programada (cada 10 minutos) lo cierra como `ambiguous` y devuelve el crédito
  y la unidad diaria. El tope global y el intento se mantienen porque la llamada pudo facturarse.
- Si una devolución falla, queda anotada (`release_pending`) y la tarea programada la reintenta; cada
  unidad se devuelve exactamente una vez y siempre a su bolsa y a su día originales.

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
- Tiempo máximo de la llamada a Claude: `CLAUDE_TIMEOUT_MS` (30 s por defecto). Sin reintentos
  automáticos. Un tiempo agotado no demuestra que Anthropic no procesó la petición: cuenta como facturable
  (se devuelven crédito y unidad diaria; el tope global se mantiene).
- RevenueCat: cada llamada tiene un tiempo máximo y todas las de una petición comparten un presupuesto
  total (`RC_TIMEOUT_MS`, 8 s). En la práctica hay como mucho una llamada por foto (la relectura sin
  créditos solo ocurre si el dato venía de la caché). Tiempo agotado, error de red, 429, 5xx, JSON
  inválido o forma inesperada → `502 entitlement_error`, sin reintentos y sin gastar créditos.
- **Tiempo total en el peor caso** (servidor): RevenueCat 8 s + Claude 30 s + D1 (~12 viajes, ≲ 3 s)
  ≈ **41 s**, más lo que tarde en subir la foto. Con `CLAUDE_TIMEOUT_MS = 15000`: ≈ 26 s. El tiempo de
  espera de la app debe superarlo (recomendado: 50 s con 30 s de IA; 35 s con 15 s).
- La salida de Claude está limitada por `CLAUDE_MAX_TOKENS` (por defecto 2000, entre 1000 y 16000; incluye
  el razonamiento, que en Claude Opus 5.5 siempre está activo). Una respuesta cortada por ese límite es
  `502 ai_error` (`outcome: "ai_error:max_tokens"` en los registros) y no gasta crédito.
- Cada petición deja una fila en `ai_requests` con `model`, `input_tokens`, `output_tokens` y `outcome`
  (`ok`, `ai_error:<detalle>`, `ambiguous`, `interrupted` o el código del error si no llegó a Claude);
  los tokens se guardan en toda llamada a Claude que devolvió `usage`, también si falló.
- Además, **una fila por llamada externa** en `ai_calls` (sin identidad): `attempt_id`, modelo, `outcome`
  (`ok`, `ai_error:<detalle>`, `internal_error` o `lost`), `stop_reason`, tokens de entrada y salida,
  costo estimado en micro-USD (`src/ai/pricing.ts`) y horas de inicio y fin. Nunca se sobrescriben los
  tokens de otra llamada. Se guarda 90 días.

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
- `check` (opcional, V10): `"inconsistent"` cuando los números del alimento son físicamente imposibles
  (más macros que gramos, más de 9,1 kcal/g, o mucha menos energía que la de sus macros); viene con
  `confidence: "low"` y la app lo muestra sin marcar y con un aviso. **No** garantiza que los demás sean
  correctos: un valor equivocado pero posible no se detecta (`docs/AUDITORIA.md`, «Instrucciones dentro
  de las fotos (V10)»).
- Máximo 15 alimentos; se descartan los que no tienen nombre o tienen `grams` ≤ 0.
- `items` puede venir vacío si no se detecta comida (con `notes` explicando). Es un resultado: esa foto también gasta crédito.
- `remainingToday`: fotos que quedan hoy bajo el tope anti-abuso.
- `creditsRemaining`: créditos que quedan después de esta foto (`null` con un código antiguo, o si no se
  pudo leer el saldo después de guardar el resultado: la foto sí se cobró; la app puede pedir
  `/v1/credits`).

Errores:

| Código HTTP | `error` | Cuándo |
|---|---|---|
| 400 | `bad_request` | Cuerpo inválido, tipo de imagen no permitido o `Idempotency-Key` mal formada |
| 400 | `idempotency_key_required` | Falta `Idempotency-Key` (o `X-Idempotency-Key`) |
| 401 | `session_required` / `session_invalid` / `session_expired` | Ver «Rutas protegidas» |
| 401 | `not_entitled` | Sin nivel efectivo Plus/Coach y sin fotos que le queden de paquetes o meses de Coach |
| 402 | `no_credits` | Sin créditos (`remaining: 0` en la respuesta); ofrecer un paquete |
| 409 | `in_progress` | Ya hay una petición en curso con la misma `Idempotency-Key`, o el resultado aún no quedó guardado: reintentar con la **misma** clave |
| 413 | `image_too_large` | Imagen o cuerpo demasiado grande |
| 429 | `daily_limit` | Se alcanzó el tope anti-abuso diario o de intentos (`limit` en la respuesta) |
| 429 | `too_many_failures` | Hoy ya hubo `FAILED_PHOTOS_PER_USER_PER_DAY` análisis de este usuario que fallaron después de llamar a Claude (D-3). Volver a intentar mañana |
| 429 | `too_many_in_progress` | El usuario ya tiene `PARALLEL_PHOTOS_PER_USER` fotos analizándose (D-3). Esperar y reintentar con una clave nueva |
| 429 | `too_many_requests` | Demasiadas consultas a RevenueCat desde la misma IP (`RC_LOOKUPS_PER_IP_PER_HOUR`, 300 por hora; la caché no cuenta) |
| 500 | `internal_error` | Error inesperado después de reclamar la clave (se guarda y se repite con la misma clave; no gasta crédito) |
| 502 | `ai_error` | Falló la llamada a Claude o su respuesta no se pudo leer (no gasta crédito) |
| 502 | `ambiguous` | Un análisis anterior con esta clave quedó atascado y no se sabe si Claude respondió. No gasta crédito. Usar una clave nueva |
| 502 | `entitlement_error` | No se pudo consultar RevenueCat |
| 503 | `not_configured` | Faltan secretos en el servidor |
| 503 | `service_busy` | Se alcanzó el tope diario de fotos de su presupuesto (producción o prueba), o las fotos con compras de prueba están apagadas (volver a intentar mañana) |

Todo error respondido después de reclamar la clave (`402`, `429 daily_limit`, `429 too_many_failures`,
`429 too_many_in_progress`, `503 service_busy`, `401
not_entitled` tras releer RevenueCat, `502 entitlement_error` al releer, `502 ai_error`, `502 ambiguous`,
`500 internal_error`) queda guardado y se repite igual con la misma clave.

## `GET /v1/products/:code`

Producto de marca por código de barras. **Pública** (sin sesión ni cabeceras de la app): solo lee datos
públicos y no guarda nada. Necesita la base aparte `PRODUCTS` (ver `server/README.md`, «Productos de
marca»); sin ella responde 503 y la app pregunta directamente a Open Food Facts.

- `:code`: de 8 a 14 dígitos (EAN-8, UPC-E, UPC-A, EAN-13 o GTIN-14). Da igual cómo venga escrito: se
  quitan los ceros a la izquierda y un UPC-E se lee también como su UPC-A (`src/lib/barcode.ts`).
- Los códigos con dígito de control incorrecto y los de tienda, peso variable, cupón o caja (prefijos
  02, 04, 05, 2, 98 y 99, y EAN-8 que empiezan por 0 o 2) responden 404 sin consultar la base, porque
  el mismo número es otro producto en cada tienda.
- Si el código está en las dos fuentes, gana la etiqueta del fabricante (USDA).
- Límite por IP (IPv6: por /64) y hora de reloj: `PRODUCT_LOOKUPS_PER_IP_PER_HOUR` (600 por defecto). Pasado el límite responde `429 too_many_requests`. Los códigos mal formados (400) y el 503 por falta de la base no gastan cupo; los 404 por código de tienda o dígito de control sí (auditoría de seguridad del 7 dic. 2026).

Respuesta `200` (`Cache-Control: public, max-age=86400`):

```json
{
  "product": {
    "code": "049000028904",
    "name": "Coca-Cola Fridge Pack Cans, 12 fl oz, 12 Pack",
    "brand": "Coca-Cola",
    "per100g": { "kcal": 39, "protein": 0, "carbs": 10.6, "fat": 0, "sugar": 10.6, "sodium": 13 },
    "serving": { "label": "1 Can", "grams": 355 },
    "source": "usda",
    "ref": "2182832"
  }
}
```

- `code`: el mismo que se pidió. `per100g`: por 100 g (o 100 ml en bebidas, como la etiqueta); sodio en
  mg. `fiber`, `sugar`, `sodium` y `brand` faltan si la fuente no los tiene. `serving` es `null` si la
  etiqueta no da la porción en gramos o mililitros (`label` puede ser `null`).
- `source`: `usda` (USDA Branded Foods, dominio público; `ref` = FDC id) u `off` (Open Food Facts,
  ODbL; `ref` = código tal como lo publica Open Food Facts). La atribución está en `GET /data`.

| Estado | `error` | Cuándo | La app |
|---|---|---|---|
| 400 | `invalid_barcode` | No son 8–14 dígitos | Pregunta a Open Food Facts |
| 404 | `product_not_found` | No está, o es un código de tienda (`Cache-Control: public, max-age=3600`) | Pregunta a Open Food Facts |
| 503 | `products_unavailable` | La base `PRODUCTS` no está configurada | Pregunta a Open Food Facts y no vuelve a intentarlo en 10 min |

## `POST /v1/webhooks/revenuecat`

Webhook de RevenueCat (lo llama RevenueCat, no la app). Configuración: `server/README.md`.

- Cabecera `Authorization: Bearer <REVENUECAT_WEBHOOK_SECRET>` (comparación en tiempo constante).
  Sin secreto configurado → `503 not_configured`; cabecera ausente o distinta → `401 unauthorized`.
- Cuerpo JSON de RevenueCat `{ "api_version": "1.0", "event": { "id", "type", "app_user_id",
  "original_app_user_id", "aliases", "transferred_from", "transferred_to", … } }`, máximo 128 KiB
  (`413 payload_too_large`); sin `event.id` → `400 bad_request`.
- Con **cualquier** tipo de evento (compra inicial, compra no renovable, renovación, cancelación y
  reembolso, vencimiento, transferencia, `TEST`…) borra la caché de RevenueCat de todos los ids del evento
  (`app_user_id`, `original_app_user_id`, `aliases`, `transferred_from`, `transferred_to`; como id enviado
  por la app o como id canónico). La siguiente petición de ese usuario vuelve a leer RevenueCat, y una
  compra reembolsada deja de contar. No toca créditos.
- «Retos y planes» (7 dic 2026): con `PLANS_ENABLED` y `REVENUECAT_SECRET_KEY`, para cada id del evento que
  sea una cuenta vinculada (como mucho 3) vuelve a leer RevenueCat y aplica sus compras de retos y planes
  como `/v1/plans/sync`: una compra nueva crea su servicio y un reembolso lo pasa a `refunded` al momento,
  sin esperar a que el cliente abra la app. Nunca se fía del cuerpo del evento. Si RevenueCat no responde →
  `503 revenuecat_unavailable`, para que RevenueCat reenvíe el evento; el reenvío (duplicado) repite este
  paso, que es idempotente. Sin esas dos variables no llama a RevenueCat.
- Idempotente por `event.id` (tabla `revenuecat_events`, 30 días): una entrega repetida no cambia nada más.
- Respuesta: `200 { "ok": true, "duplicate": false }` (`true` si el evento ya se había recibido).
- Registra solo el tipo de evento, nunca ids.

## Mensajes del coach (`COACH_MESSAGES_ENABLED`)

Decisión del propietario (2 de octubre de 2026): Marcos escribe mensajes cortos desde un panel web
(`/panel`), para **todos los que usan la app** o **solo para sus clientes del plan Coach**; la app muestra
el mensaje vigente al abrirse y, si la persona activó las notificaciones, también le llega como
notificación.

Con `COACH_MESSAGES_ENABLED = "false"` (por defecto):

- `POST /v1/coach/messages` responde `200 { "enabled": false, "message": null }` sin mirar la sesión ni
  el cuerpo, sin leer la base de datos y sin llamar a RevenueCat;
- `POST /v1/push/register` responde `503 { "error": "not_enabled" }` y no guarda nada;
- `POST /v1/push/unregister` **sigue funcionando** (para que la app siempre pueda borrar su token);
- `GET /panel` y todo `/panel/api/*` responden `404 { "error": "not_found" }`, con cualquier método; la
  ruta se compara decodificada y en minúsculas, sin segmentos vacíos (igual que `/admin`: `/PANEL`,
  `//panel`, `/%70anel`, `/panel%2Fapi/messages` reciben lo mismo).

Para activarlo: aplicar la migración `0010_coach_messages.sql`, configurar `ADMIN_PASSWORD`, poner la
variable en `"true"` y publicar.

### `POST /v1/coach/messages`

El mensaje del coach que le toca a este usuario ahora. La app lo pide al abrirse.

Cabeceras: `Authorization: Bearer <token de sesión>` (obligatoria con la función activada).

Cuerpo (opcional): `{ "locale": "es" | "en" }`. Cualquier valor que empiece por `en` cuenta como inglés;
lo demás (o sin cuerpo), español.

Respuesta `200`:

```json
{
  "enabled": true,
  "message": { "id": "6f1c…", "text": "¡Buenos días! Hoy toca tomar mucha agua 💧", "createdAt": "2026-10-02T12:00:00.000Z", "audience": "all" }
}
```

- `message`: el **más reciente** que no esté borrado ni vencido y cuyo `audience` sea `all`, o `coach` si
  el nivel efectivo del usuario es `coach` (compra única de Coach o meses de Coach vigentes). `null` si
  no hay ninguno.
- `text`: el texto en inglés si `locale` es inglés y el coach lo escribió; si no, el español.
- `audience`: `all` (todos) o `coach` (solo clientes del plan Coach).
- El nivel sale de la consulta a RevenueCat **con caché**, como `/v1/credits`. Si RevenueCat no está
  configurado, falla o se pasó el límite por IP, el usuario cuenta como **no Coach**: recibe los mensajes
  para todos y la petición no falla por eso.
- Si el usuario tiene un token de notificaciones guardado, se actualiza su fila (`updated_at`, si es
  cliente Coach y hasta cuándo, y el idioma si el cuerpo trae `locale`), para que las notificaciones
  `coach` lleguen a quien corresponde y el token no caduque. Si RevenueCat no respondió, solo se
  actualizan la fecha y el idioma.

Errores: `400 bad_request` (cuerpo que no es JSON), `401` de sesión (ver «Rutas protegidas»), `413
payload_too_large` (más de 4 KiB), `503 not_configured` (falta `TOKEN_SECRET`).

### `POST /v1/push/register`

Guarda el token de notificaciones de Expo de este usuario. La app lo envía **solo si la persona activa
las notificaciones del coach**.

Cabeceras: `Authorization: Bearer <token de sesión>`.
Cuerpo: `{ "token": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]", "locale": "es" | "en" }`.

- `token` debe cumplir `^Expo(nent)?PushToken\[[A-Za-z0-9_-]{10,200}\]$` (se ignoran espacios
  alrededor); si no, `400 bad_request`.
- Un token por app user id: el último registrado reemplaza al anterior (con una cuenta vinculada en
  varios teléfonos, solo el último recibe las notificaciones). Si el mismo token estaba guardado con otro
  app user id (por ejemplo, el teléfono pasó a usar el id de su cuenta vinculada), se quita de ese.
- Guarda también si es cliente Coach y hasta cuándo (RevenueCat con caché). Si RevenueCat no responde,
  una fila nueva queda como no Coach y una existente conserva lo que tenía.
- Máximo **10 por app user id y hora** (también cuentan los inválidos): después, `429 too_many_requests`.
- Respuesta `200 { "ok": true }`.

Errores: `400 bad_request`, `401` de sesión, `413 payload_too_large` (más de 4 KiB), `429
too_many_requests`, `503 not_enabled` (función desactivada) o `503 not_configured` (falta `TOKEN_SECRET`).

### `POST /v1/push/unregister`

Borra el token de notificaciones de este usuario (la app lo llama al desactivarlas). No lee el cuerpo.
Funciona aunque la función esté desactivada. Respuesta `200 { "ok": true }` (también si no había token).
Errores: los de sesión.

### Notificaciones (Expo)

Cuando Marcos crea un mensaje con «Enviar también como notificación», el servidor responde enseguida y
envía las notificaciones después (`ctx.waitUntil`, `server/src/lib/push.ts`):

- `POST https://exp.host/--/api/v2/push/send` con una lista JSON de **máximo 100** mensajes por
  petición (cabeceras `Accept` y `Content-Type: application/json`, y
  `Authorization: Bearer <EXPO_ACCESS_TOKEN>` si ese secreto existe). Cada mensaje:
  `{ "to": "<token>", "title": "<COACH_NAME>", "body": "<texto en el idioma del token, o español>",
  "sound": "default", "data": { "type": "coach_message", "id": "<id del mensaje>" } }`.
- Destinatarios: tokens actualizados en los **últimos 60 días**. Para `coach`, solo los marcados como
  clientes Coach cuyos meses de Coach no han terminado (`coach_until` vacío = Coach de compra única).
  Como máximo **5000** por mensaje (los usados más recientemente); si hay más, se registra cuántos.
- Cada respuesta (*ticket*) de Expo cuenta como enviada (`ok`) o fallida (error, o petición entera
  fallida); los totales se guardan en el mensaje (`push_sent`, `push_failed`) y el panel los muestra.
  Los tokens con error `DeviceNotRegistered` (app desinstalada o notificaciones desactivadas en el
  teléfono) se borran. No se consultan los recibos (*receipts*) de Expo.
- Los registros del Worker solo llevan conteos: nunca tokens, app user ids ni el texto.

### Panel `/panel` (para Marcos)

- `GET /panel`: página HTML en español (funciona en el móvil, CSP con nonce, todo el texto se pinta con
  `textContent`). Pide la contraseña de administrador (`ADMIN_PASSWORD`) una vez y la guarda en
  `sessionStorage`. Formulario: «Mensaje (español)» (obligatorio, máximo 280 caracteres), «Mensaje en
  inglés (opcional)» (máximo 280), «¿Para quién?» («Todos los que usan la app» / «Solo mis clientes del
  plan Coach»), «Mostrar durante» (1, 3 o 7 días; 1 por defecto) y «Enviar también como notificación»,
  con contador de caracteres. Debajo, «Mensajes recientes» (los últimos 30) con texto, para quién,
  fechas, notificaciones enviadas/fallidas y el botón «Borrar».
- API del panel, con cabecera `Authorization: Bearer <ADMIN_PASSWORD>` (mismo límite de fuerza bruta que
  `/admin`: 20 contraseñas incorrectas por dirección IPv4 o red IPv6 /64 y hora, y 100 entre todas;
  después `429 too_many_attempts`; sin `ADMIN_PASSWORD`, `503 not_configured`; con una de menos de 16
  caracteres, `503 weak_password`):
  - `GET /panel/api/messages` → `{ "messages": [...] }`: los 30 más recientes, borrados incluidos.
  - `POST /panel/api/messages` `{ "textEs": "…", "textEn": "…", "audience": "all" | "coach", "days": 1 | 3 | 7, "push": false }`
    → `201 { "message": {...} }`. Los textos se limpian (los caracteres de control y saltos de línea pasan
    a ser un espacio, se quitan los espacios de los extremos) y se cuentan por caracteres Unicode (un
    emoji = 1): más de 280 → `400 bad_request`. `textEn` vacío = sin texto en inglés.
  - `POST /panel/api/messages/:id/delete` → `{ "message": {...} }`: borrado suave; la app deja de
    mostrarlo al momento (su fin pasa a ser la hora del borrado). Las notificaciones ya enviadas no se
    pueden quitar. Id desconocido → `404 not_found`.
- Cada mensaje trae `id, textEs, textEn, audience, createdAt, expiresAt, push, pushSent, pushFailed` y
  `status`: `active` (se está mostrando), `expired` (terminó) o `deleted` (borrado).
- Errores de validación (`400 bad_request`, con `message` en español): falta el texto en español, un
  texto de más de 280 caracteres, `audience` distinto de `all`/`coach`, `days` distinto de 1/3/7, `push`
  que no es booleano.

### Privacidad

- El token de notificaciones se guarda con el app user id **solo si la persona activa las
  notificaciones del coach en la app**, junto con su idioma y si es cliente del plan Coach (y hasta
  cuándo). Nada más: ni nombre, ni correo, ni datos del diario.
- Se borra al desactivarlas (`POST /v1/push/unregister`), cuando Expo dice que el teléfono ya no está
  registrado (`DeviceNotRegistered`) o, si no, **60 días después de la última vez que se abrió la app**
  (tarea diaria).
- El texto del mensaje viaja por el servicio de notificaciones de **Expo**, que lo entrega a **Apple**
  (APNs) o **Google** (FCM) junto con el token del teléfono.
- Los mensajes del coach se borran de la base 30 días después de dejar de mostrarse (vencidos o
  borrados).

## Códigos antiguos `MF-XXXX-XXXX` y panel `/admin` (desactivados)

Sustituidos por los códigos oficiales de Apple y Google para `comefeliz_coach_1m`. Con
`COACH_CODES_ENABLED = "false"` (por defecto), con cualquier método:

- `/v1/redeem-code` y `/v1/code-status` responden exactamente
  `503 {"error":"El canje de códigos se encuentra temporalmente en mantenimiento","code":"maintenance"}`
  (aquí `error` es el mensaje literal y `code` el código para la app; no se lee el cuerpo, no se llama a
  RevenueCat ni se toca ningún saldo);
- `GET /admin` y todo `/admin/api/*` responden `404 { "error": "not_found" }`;
- la ruta se compara decodificada y en minúsculas, sin segmentos vacíos: `//v1//redeem-code`,
  `/V1/REDEEM-CODE`, `/v1/redeem%2Dcode`, una `/` final o cualquier método (también `HEAD` y `OPTIONS`)
  reciben la misma respuesta;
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
  Desde el 3 de octubre de 2026 una dirección IPv6 cuenta por su red /64 (quien tiene una conexión suele
  tener millones de direcciones de la misma /64) y hay además un tope de 100 contraseñas incorrectas por
  hora entre todas las direcciones: si se alcanza, el panel espera a la hora siguiente también para su
  dueño (queda en los registros como `{ event: "rate_limited", limiter: "admin_all" }`).
- `ADMIN_PASSWORD` debe tener **al menos 16 caracteres**; si es más corta, el panel no abre
  (`503 weak_password`).

## Retos y planes, fase B (`PLANS_ENABLED`)

Diseño y reglas en [FASE_B.md](FASE_B.md). Todas las rutas son `POST` con
`Authorization: Bearer <sesión>`, y la sesión debe ser de una **cuenta vinculada** (si no, `403
account_required`). Con `PLANS_ENABLED` apagado responden `503 not_enabled` antes de nada. Sin
`PLANS_SIGNING_KEY`, `503 not_configured`. Límites por cuenta y hora: `sync` 60, `events` 240 y el resto 30
en total (`429 too_many_requests`).

| Ruta | Cuerpo | Respuesta | Errores propios |
|---|---|---|---|
| `/v1/plans/sync` | `{ refresh? }` | `{ serverTime, accountEpoch, purchasesChecked, services: [Servicio] }` | — (si RevenueCat falla: `purchasesChecked: false`) |
| `/v1/plans/activate` | `{ serviceId, startDate }` (`YYYY-MM-DD`, hoy o mañana en RD) | `{ serverTime, service }` | `400 bad_start_date`, `404 not_found`, `409 wrong_state` |
| `/v1/plans/pause` | `{ serviceId }` | `{ serverTime, service }` | `404`, `409 cannot_pause` |
| `/v1/plans/resume` | `{ serviceId }` | `{ serverTime, service }` | `404`, `409 wrong_state` |
| `/v1/plans/events` | `{ events: [{ id, serviceId, target, done, epoch, at }] }`, hasta 200 | `{ serverTime, accepted: [id], rejected: [{ id, reason }] }` | `413 too_many_events` |
| `/v1/plans/delete` | `{ serviceId }` | `{ ok: true, epoch }` | `404` |

**Servicio:** `{ id, product, kind, state, round, template, startDate, endDate, pausesUsed, pausedAt, epoch,
validUntil, serverTime, signature, marks: [{ target, done }] }`. `product`: `guide_cut`, `guide_bulk`,
`plan_4`… `plan_16`. `state`: los de `src/lib/planService.ts`.

**Firma:** Ed25519 sobre este texto, con `\n` entre campos y los vacíos como cadena vacía:
`come-feliz/plan-service/v1`, appUserId, id, product, state, startDate, endDate, validUntil, epoch,
serverTime. La app la comprueba con `PLANS_PUBLIC_KEY`. `validUntil` = ahora + 7 días sin pasar del fin del
último día (hora de RD); en los estados sin acceso, `serverTime`.

**`target`:** `meal:<día>:<breakfast|lunch|snack|dinner>`, `set:<día>:<ejercicio>:<serie>` o `day:<día>`.
**Motivos de rechazo:** `bad_event` (mal formado), `not_found` (no es de esta cuenta), `stale_epoch` (el
teléfono tiene datos de antes de un borrado: debe borrar su copia), `not_markable` (el servicio no está en
curso, pausado ni terminado) y `bad_day` (día fuera del servicio).

Tablas (migración `0013_plans.sql`): `plan_purchases` (una por transacción, se conserva al borrar),
`plan_services` (una por compra; al borrar queda como «borrado» con la época subida), `plan_events` (cada
evento una vez, con el orden del servidor), `plan_marks` (estado actual de cada marca) y `plan_accounts`
(época de la cuenta). Al eliminar la cuenta vinculada se borran sus marcas y eventos y sube su época.

### Catálogo de diciembre de 2026: cupo, renovaciones y borrado sin cuenta

- `POST /v1/plans/capacity { product, hold? }` → `{ serverTime, limit, used, full, resetsAt, held, limited }`. Cupo semanal
  de planes nuevos (10 por defecto; lunes a domingo, hora dominicana; las compras de prueba no cuentan). Con `hold: true` y
  cupo libre, reserva uno 30 minutos para ese cliente (`plan_slot_holds`, en una sola sentencia); la app no abre el pago si
  `full`. Los retos no tienen cupo (`limited: false`). Al convertirse la compra en servicio, se libera la reserva.
- `POST /v1/plans/capacity/release {}` → `{ serverTime, released }`. La app devuelve su reserva en cuanto el pago se cancela
  o falla con seguridad (cancelado, error de la tienda, sin producto); no lo hace si se perdió la respuesta o el pago quedó
  pendiente. Misma sesión, cuenta y límite que la reserva. Solo suelta la reserva de quien llama (por su sesión, nunca por
  el cuerpo) y es idempotente: sin reserva responde `released: false`. Si la app no llega, la reserva caduca a los 30 min.
- `POST /v1/coach-app/plan-limit { limit? }` (Central, firmado) → `{ limit, usedThisWeek, resetsAt }`. Sin `limit`, lo lee;
  con un entero 0–500, lo cambia (`coach_settings`).
- `POST /v1/coach-app/services` añade `line`, `label`, `renewalOf`, `concurrent` a cada plan y `clientPurchases` (retos y
  compras de herramientas/fotos por cliente, solo lectura; las de prueba solo con `includeTest`).
- `POST /v1/coach-app/services` añade también `adjustmentDays` y `nextAdjustment` a cada plan (decisión del 8 de diciembre
  de 2026, L3-05): los días del ajuste del coach, cada 28 días desde el día 1 y nunca el último (`[]` en 4 semanas, `[28]`
  en 8, `[28, 56]` en 12), y el próximo de un plan en curso o en pausa, `{ day, date }` (`date` en hora dominicana, `null`
  mientras está en pausa), o `null`. Sale de `src/lib/planAdjustments.ts`, la misma regla que «Mi plan».
- `POST /v1/coach-app/service-status` con `to: "delivered"` responde `409 plan_concurrent` si el cliente ya tiene otro plan
  entregado o en curso que no es el que renueva. `POST /v1/plans/activate` responde `409 plan_running` si otro plan del
  cliente está en curso o pausado (una renovación empieza al terminar el anterior).
- Renovación: una compra de la misma línea con un plan anterior entregado (en curso, pausado o terminado) y con formulario
  nace en `in_review` con `renewal_of`; `POST /v1/coach-app/intake` devuelve el formulario del plan que renueva.
- `POST /v1/device/delete-data` (sesión de un teléfono SIN cuenta vinculada; no hace falta compra ni recibo) →
  `{ deleted: true }`. Borra `ai_reports`, `push_tokens`, `entitlement_cache`, `plan_slot_holds` y, si los hubiera,
  `chat_*` de ese id. Con cuenta vinculada: `409 account_linked` (se borra con `/v1/account/delete`). 5 por hora (`429`).
  Se quedan, sin contenido, hasta caducar: contadores diarios de fotos (45 días; borrarlos reiniciaría el límite diario),
  registro de peticiones de IA (2 días), marcas de sesión (1 día) y contadores por hora (48 h).

## Reportes de la foto con IA: `POST /v1/ai/report`

«Reportar un problema con este resultado», debajo de cada resultado de la foto con IA (`src/app/photo.tsx`). Google
Play pide que las apps con contenido generado por IA dejen reportarlo sin salir de la app, y Apple lo revisa igual.
Necesita la sesión (`Authorization: Bearer`). **Nunca recibe la foto.**

```json
{ "reason": "wrong_food", "note": "Era moro, no arroz", "requestKey": "<Idempotency-Key del análisis>",
  "items": [{ "name": "Arroz blanco", "grams": 180, "kcal": 234 }] }
```

| Campo | Regla |
|---|---|
| `reason` | `wrong_food`, `wrong_amount`, `offensive` u `other` (obligatorio) |
| `note` | Opcional, hasta 500 caracteres; se quitan los caracteres de control |
| `requestKey` | Opcional, la clave del análisis reportado |
| `items` | Opcional, hasta 20: lo que respondió la IA (nombre ≤ 120 caracteres, gramos 0–5000, kcal 0–20 000) |

Responde `{ "ok": true }`. Errores: `400 bad_request`, `401` sin sesión, `413 payload_too_large` (más de 8 KB),
`429 too_many_requests` (más de 10 por hora y ID). Se guarda en `ai_reports` (migración 0014) 180 días y se borra al
eliminar la cuenta vinculada. Para leerlos: panel de Cloudflare → D1 → `come-feliz` → *Console*:
`SELECT created_at, reason, note, result FROM ai_reports ORDER BY created_at DESC;` (o pídeselo a Claude).

## Chat con el coach (`CHAT_ENABLED`): `/v1/chat/*` y `/v1/coach-app/*`

Tanda C2 de `docs/CENTRAL_COACH.md`. **Apagado** (`CHAT_ENABLED = "false"`): todas las rutas responden `503 not_enabled`
antes de nada. Los mensajes van cifrados de extremo a extremo (cf-box-v1, `src/lib/e2e.ts`): el servidor guarda cajas que
no puede leer.

| Ruta | Quién | Envía | Responde |
|---|---|---|---|
| `/v1/chat/info` | Cliente (sesión + cuenta vinculada) | — | `{ coachBoxKey, myKey }` |
| `/v1/chat/key` | Cliente | `{ publicKey }` (X25519) | `{ ok }`; 10 por hora |
| `/v1/chat/send` | Cliente | `{ id, kind: "text" \| "audio", box }` | `{ seq, createdAt }`; 60 textos y 20 audios por hora |
| `/v1/chat/list` | Cliente | `{ after? }` | `{ messages, more }`, de 100 en 100 |
| `/v1/chat/read` | Cliente | `{ upTo }` | `{ ok }` |
| `/v1/coach-app/threads` | Programa del coach (firma) | — | `{ threads: [{ client, clientKey, lastSeq, lastAt, unread }] }` |
| `/v1/coach-app/messages` | Programa | `{ client, after? }` | `{ messages, more, clientKey }` |
| `/v1/coach-app/send` | Programa | `{ client, id, kind, box }` | `{ seq, createdAt, notified }` |
| `/v1/coach-app/read` | Programa | `{ client, upTo }` | `{ ok }` |

**Lo que el servidor comprueba sin leer:**
- la forma de la caja;
- el tamaño: texto ≤ 16 000 caracteres cifrados, audio ≤ 560 000, unos 2 minutos;
- que `from` sea la llave registrada del cliente o `COACH_BOX_KEY`;
- que el otro lado esté entre los destinatarios.

Un mismo `id` se guarda una sola vez.

**Firma del programa:**
- cabeceras `X-Coach-Timestamp` (ms) y `X-Coach-Signature`: Ed25519 con la llave cuya pública es `COACH_APP_PUBLIC_KEY`;
- texto firmado: `come-feliz/coach-app/v1\n<ruta>\n<timestamp>\n<sha256 hex del cuerpo>`;
- la hora puede ir como mucho 5 minutos desviada y cada timestamp tiene que ser mayor que el anterior, así que una petición
  no sirve dos veces (`coach_app_state`);
- 2000 peticiones por hora.

**Aviso:**
- al responder Marcos, el teléfono del cliente recibe «Marcos Feliz te respondió en el chat.» (Expo), sin el texto;
- solo si el cliente activó las notificaciones (`push_tokens`).

**Retención (A VERIFICAR con el abogado):** textos 365 días, audios 90; todo se borra al eliminar la cuenta vinculada.
Tablas `chat_keys`, `chat_messages` y `coach_app_state` (migración 0015).

**Planes por cliente (tanda C6, migración 0016, tabla `coach_plans`):**
- **Rutas del programa:**
  - `/v1/coach-app/plan-put` `{ client, id, kind: "diet" | "routine", box }`. Crea, o reemplaza si se repite el `id`. Hasta 50 planes por cliente y 200 000 caracteres cifrados por plan;
  - `/v1/coach-app/plan-list` `{ client }`;
  - `/v1/coach-app/plan-delete` `{ client, id }`. El plan se retira y su contenido se borra.
- **Ruta del cliente:** `/v1/chat/plans` devuelve `{ plans }`.
- **El contenido** va cifrado (cf-box-v1). Es el JSON de `src/lib/planContent.ts`: una dieta (días, comidas y alimentos con su cantidad) o una rutina (días y ejercicios con series, repeticiones y descanso).
- **Comprobación:** la app y el programa comprueban el plan con `parsePlanContent`.
- **Aviso al teléfono:** «Marcos Feliz te envió un plan.», sin el contenido.

## Reto de 28 días publicado (`/v1/content/guide-template`)

Tanda C7 de `docs/CENTRAL_COACH.md`. Migración 0017, tabla `content_templates`.

- **`POST /v1/coach-app/template-put`** `{ template }`. Solo el programa del coach, con firma; no depende de `CHAT_ENABLED`.
  - Guarda una versión nueva del reto: 28 días de Secado (21 hasta el 7 de diciembre de 2026: un reto publicado de 21 días ya no se acepta; la Central lo abre con los días 22 a 28 del ejemplo para revisarlo y publicarlo otra vez) (y opcionalmente de Aumento), cada uno con sus comidas (alimentos de la app y gramos) y su rutina (ejercicios del reto con series y repeticiones, segundos o minutos).
  - Cada día puede llevar un consejo opcional (8 de diciembre de 2026): `tip` `{ es, en }` y, cuando Aumento se deriva de los días de Secado, `tipBulk` `{ es, en }`, con un máximo de 160 caracteres por idioma. Si no cumple, responde `400 bad_request`. Un reto publicado antes, sin consejos, sigue siendo válido. La app muestra el consejo arriba del día y lo envía como notificación local a las 8:00 (`src/lib/retoTips.ts`).
  - Tamaño máximo: 300 000 caracteres.
- **`GET /v1/content/guide-template`**. Pública y sin datos personales.
  - Devuelve `{ body, signature, publishedAt }`, o `404` si no hay ninguno publicado.
  - Límite por IP (IPv6: por /64) y hora de reloj: `CONTENT_READS_PER_IP_PER_HOUR` (120 por defecto); pasado el límite responde `429 too_many_requests`. La app lo guarda 5 minutos, así que un teléfono no se acerca.
  - `signature` es Ed25519 con `PLANS_SIGNING_KEY` sobre `come-feliz/guide-template/v1\n<body>`.
- **En la app**, `src/lib/guideTemplateSync.ts` y `guideTemplateRuntime.ts`:
  - comprueban la firma con `PLANS_PUBLIC_KEY` y cada alimento y ejercicio (`parseGuideTemplate`);
  - guardan la última versión buena y la usan en lugar del ejemplo.

## Plan personalizado, fase C (`PLANS_ENABLED` y `CHAT_ENABLED`)

Diseño en `docs/FASE_C_PLAN_PERSONALIZADO.md`. El formulario va cifrado de extremo a extremo (cf-box-v1) para la
llave del coach y la del cliente; el servidor guarda la caja y no puede leerla. Necesita la llave del chat del
cliente (`/v1/chat/key`), así que hay que encender los dos interruptores.

| Ruta | Quién | Cuerpo → respuesta |
|---|---|---|
| `POST /v1/plans/intake` | Cliente (sesión y cuenta) | `{ serviceId, box }` → `{ ok, state, serverTime, intakeAt }` (`intakeAt`: primer formulario recibido; el teléfono muestra «Tu plan llega a más tardar el …»). Solo planes en `form_pending` o `in_review`; pasa a `in_review`. 10 por hora. Errores: 404, 409 `not_a_plan`, `wrong_state`, `key_required`; 400 caja inválida; 413; 429 |
| `POST /v1/coach-app/services` | Central (firmada) | `{}` → `{ services: [{ id, client, product, state, weeks, createdAt, startDate, endDate, hasIntake, intakeAt, coach, locale }] }`. Solo planes, sin borrados ni contenido. `intakeAt`: cuando llegó el primer formulario (no cambia al corregirlo); la Central cuenta desde ahí los 2 días laborables (`src/lib/planDelivery.ts`). `coach`: `"marcos"` o `"genesis"`, quién lo atiende (punto 65). `locale`: idioma del teléfono según su registro de avisos (`"es"`, `"en"` o `null`); el PDF del plan lo sigue (punto 53) |
| `POST /v1/coach-app/intake` | Central | `{ serviceId }` → `{ box, updatedAt }` o 404 |
| `POST /v1/coach-app/service-status` | Central | `{ serviceId, to: "delivered" \| "not_viable" }` → `{ ok, state, notified }`. Solo desde `in_review`; `delivered` exige un plan enviado y no retirado (409 `plan_missing`). Aviso sin contenido: «te envió un plan» o «Hay novedades sobre tu plan» |
| `POST /v1/coach-app/service-coach` | Central | `{ serviceId, coach: "marcos" \| "genesis" }` → `{ ok, coach }`. Quién atiende el plan (punto 65, `docs/DISENO-DOS-COACHES.md`): una etiqueta, no un permiso. Cualquier estado menos `deleted` (404) |
| `POST /v1/coach-app/service-history` | Central | `{ serviceId }` → `{ history: [{ seq, action, from, to, coach, source, at }] }`, lo más reciente primero (máx. 50). Registro solo de inserción de lo que hizo la Central con ese plan (migración 0024): `state` (Entregar / No viable; también el reembolso de la tienda y la renovación que vuelve a pedir el formulario, con `source` `store` o `server`), `coach`, `plan_version`. No hay ruta que lo cambie o lo borre; se borra solo con la cuenta del cliente. `plan-limit` devuelve además `history` con los últimos cambios del cupo semanal |
| `POST /v1/coach-app/file-part` con `planId` | Central | Igual que el PDF del chat, más `planId` (id del plan, `svcplan_<servicio>`): la subida es el PDF de ese plan (punto 53), sin mensaje ni aviso; nunca se puede enviar luego como mensaje `pdf`. El id es fijo por plan (`planpdf_<servicio>`): reintentar reemplaza las partes, también con otro número de partes. Se borra a los 90 días o un día después de que su plan desaparezca |
| `POST /v1/chat/plan-file` | Cliente (sesión y cuenta, sin exigir plan vigente, como `/v1/chat/plans`) | `{ id, idx }` → `{ box, total }`: una parte sellada del PDF de un plan suyo, solo mientras `/v1/chat/plans` se lo muestra (no `in_review`/`form_pending`/`not_viable`, no retirado). La cabecera (tamaño, partes, SHA-256) va dentro del plan sellado (`pdf`, `src/lib/planContent.ts`). 404 si ya no está |
| `POST /v1/coach-app/plan-put` | Central | Además de lo de C6: `kind` también `full` (plan v:2) y `serviceId` opcional, solo para un plan del mismo cliente en `in_review`, `delivered`, `active` o `paused` (409 `wrong_state`). Reenviar sin `serviceId` conserva el vínculo. Mientras la compra está en `in_review` no avisa (`notified: false`) y `/v1/chat/plans` no se lo muestra al cliente: el único aviso es el de `service-status` → `delivered` (la Central lo hace en un solo paso, «Entregar plan») |
| `POST /v1/coach-app/plan-version` | Central | Punto 48. `{ client, serviceId, version, box }` → `{ ok, version, notified }`. Nueva versión del plan entregado para una compra en `delivered`, `active` o `paused` (409 `wrong_state`; 404 sin plan entregado). `version` = la actual + 1 (409 `version_conflict` con `{ version }` si no). Reintentar una versión ya guardada responde `ok` sin guardar ni avisar otra vez. La versión anterior se conserva tal cual en `coach_plan_versions` (solo se inserta) y el cliente recibe «Tu plan se actualizó», sin contenido (`data.type` sigue siendo `plan`). Máximo 30 versiones (409 `too_many_versions`). La nota «Qué cambió» va dentro de la caja cifrada (`changes`, plan v:2) |
| `POST /v1/coach-app/plan-put` (punto 48) | Central | Reemplazar un plan que el cliente ya ve (sin compra, o con la compra entregada, activa o en pausa) también crea una versión nueva y conserva la anterior; la respuesta añade `version`. Mientras la compra está en `in_review` se reemplaza como borrador, sin historial |
| `POST /v1/chat/plans` | Cliente | Cada plan lleva `version` (1 = tal como se entregó) |
| `POST /v1/chat/plan-versions` | Cliente (sin exigir plan vigente, como `/v1/chat/plans`) | `{ id }` → `{ versions: [{ version, createdAt }] }`, la más nueva primero, sin contenido. 404 si el plan no es suyo, se retiró o su compra sigue en preparación. 120 por hora |
| `POST /v1/chat/plan-version` | Cliente | `{ id, version }` → `{ version, box, createdAt }`: una versión tal como se envió (solo lectura en «Mi plan»). 240 por hora |

| `POST /v1/chat/photo-part` | Cliente (con plan, como el resto del chat) | Punto 60. `{ id, idx, total, box }` → `{ ok }`: una parte de una foto de progreso de la revisión semanal, sellada por el teléfono para el coach y para sí mismo (400 `wrong_sender` / `wrong_recipient`). Como mucho 3 partes de 384 KB por foto, 30 partes por hora (429) y unos 20 MB de texto cifrado por cliente (409 `too_many_files`). Un id ya usado por un mensaje, un PDF del coach u otro cliente: 409 `id_in_use`. La foto solo se nombra dentro del texto cifrado de la revisión (id, tamaño, partes, SHA-256); se borra a los 90 días |
| `POST /v1/coach-app/photo-part` | Central | `{ client, id, idx }` → `{ box, total }`: una parte de una foto de ese cliente; 404 si no existe, es de otro cliente o es un PDF. La Central la abre con la llave del cliente y comprueba tamaño, SHA-256 y que sea JPEG; no la guarda en disco |

**Dos coaches (punto 65):** `/v1/chat/info` responde también `coach: { id, name }` (quién atiende al cliente: el coach
de su plan más reciente no reembolsado ni borrado; sin plan, Marcos) y los avisos push usan ese nombre. El servicio que
recibe el teléfono (`/v1/plans/sync`, activar, pausar…) lleva `coach` **fuera** del texto firmado: es una etiqueta para
mostrar, no decide acceso, y firmarlo haría que las apps instaladas rechazaran los servicios.

**Borrado:** «Borrar mis datos del plan» borra el formulario y el plan entregado para esa compra, con todas sus
versiones; «Borrar mi cuenta» borra todos los formularios, planes y versiones. Retirar un plan (`plan-delete`) borra también sus versiones.

## Variables de configuración (`server/wrangler.jsonc` → `vars`)

| Variable | Por defecto | Uso |
|---|---|---|
| `CLAUDE_MODEL` | `claude-opus-5-5` | Modelo de Claude |
| `CLAUDE_EFFORT` | `medium` | Esfuerzo del modelo (`low`/`medium`/`high`) |
| `CLAUDE_MAX_TOKENS` | `2000` | Máximo de tokens de salida por foto, razonamiento incluido (se ajusta a 1000–16000) |
| `CLAUDE_TIMEOUT_MS` | `30000` | Tiempo máximo de la llamada a Claude en ms (se ajusta a 5000–120000). Objetivo del propietario: 15000, pendiente del benchmark |
| `RC_TIMEOUT_MS` | `8000` | Presupuesto de RevenueCat por petición en ms: cada llamada y el total (se ajusta a 100–30000) |
| `DAILY_PHOTO_LIMIT` | `30` | Tope anti-abuso de fotos por usuario y día |
| `GLOBAL_DAILY_PHOTO_LIMIT` | `300` | Tope de fotos por día de todo el servicio (`0` = sin tope) |
| `PLUS_INCLUDED_PHOTOS` | `150` | Créditos incluidos con un entitlement `plus` o `coach` |
| `PACK_PHOTOS` | `100` | Créditos por compra de `comefeliz_fotos_100` |
| `COACH_MONTH_PHOTOS` | `60` | Créditos por compra de `comefeliz_coach_1m` |
| `COACH_MONTH_DAYS` | `30` | Días de `coach` por compra de `comefeliz_coach_1m` |
| `COACH_CODES_ENABLED` | `false` | Reactiva los códigos antiguos y `/admin` |
| `COACH_MESSAGES_ENABLED` | `false` | Activa los mensajes del coach: `/panel`, `/v1/coach/messages` y `/v1/push/register` (ver «Mensajes del coach») |
| `PLANS_ENABLED` | `false` | Activa las rutas de retos y planes (`/v1/plans/*`, fase B) |
| `CONTACT_EMAIL` | vacío | Correo para devoluciones y para pedir el borrado sin la app (términos y `/delete-account`) |
| `WHATSAPP_NUMBER`, `APP_NAME`, `COACH_NAME` | — | Textos de las páginas públicas; `COACH_NAME` es también el título de las notificaciones del coach |
| `APPLE_BUNDLE_ID` | `com.marcosfeliz.comefeliz` | `aud` aceptado para «Iniciar sesión con Apple» (varios separados por comas). Vacío → `503` |
| `GOOGLE_CLIENT_IDS` | vacío | `aud` aceptados para Google (IDs de cliente OAuth «Web» e «iOS», separados por comas). Vacío → `503` |

Secretos: `ANTHROPIC_API_KEY`, `REVENUECAT_SECRET_KEY`, `TOKEN_SECRET` (firma las sesiones; obligatorio),
`REVENUECAT_WEBHOOK_SECRET` (webhook de RevenueCat; sin él la ruta responde `503`) y `ADMIN_PASSWORD`
(contraseña de `/panel` y de los códigos antiguos). Para la fase B de retos y planes: `PLANS_SIGNING_KEY` (clave privada Ed25519, PKCS#8 en base64url; la
genera `node server/scripts/plans-signing-key.mjs`). Opcional: `EXPO_ACCESS_TOKEN` (se envía a Expo como
`Authorization: Bearer`; solo hace falta si el proyecto de Expo tiene activada «Enhanced push
security»). Opcionales, para revocar el token de Apple al
eliminar una cuenta vinculada: `APPLE_TEAM_ID`, `APPLE_SIGNIN_KEY_ID` y `APPLE_SIGNIN_PRIVATE_KEY`
(contenido del `.p8`).

Tablas de D1 relacionadas: `session_timestamps` (último `timestamp` aceptado por clave de dispositivo,
guardado con su id propio, para el anti-replay; se borra 1–2 días después de la última sesión) y la
columna `ai_requests.outcome` (migración `0005_sessions.sql`); `ai_requests` reconstruida como registro
durable de cada análisis (dueño `attempt_id`, estado, unidades tomadas, bolsa, error guardado,
`release_pending`), `ai_calls` (una fila por llamada a Claude, sin identidad, 90 días) y
`revenuecat_events` (ids de eventos del webhook, 30 días) (migración `0006_attempts.sql`); `accounts`, `account_identities`,
`account_devices`, `auth_nonces` y `auth_used_tokens` (migración `0007_accounts.sql`, ver «Cuenta
vinculada»); `coach_messages` (mensajes del coach: textos, para quién, fechas, conteo de notificaciones;
30 días después de dejar de mostrarse) y `push_tokens` (token de Expo por app user id, idioma y si es
cliente Coach; 60 días sin abrir la app) (migración `0010_coach_messages.sql`, ver «Mensajes del coach»).

## Páginas públicas (para las tiendas)

- `GET /privacy` (español) y `GET /privacy?lang=en`: política de privacidad.
- `GET /terms` y `GET /terms?lang=en`: términos de uso.
- `GET /support` y `GET /support?lang=en`: soporte, con enlace a WhatsApp.
- `GET /delete-account` y `GET /delete-account?lang=en`: cómo borrar la cuenta en la app y cómo pedirlo sin
  la app (Google Play pide este enlace).
- `GET /data` y `GET /data?lang=en`: fuentes y licencias de los datos de alimentos, y cómo se hizo la
  copia de Open Food Facts (la licencia ODbL lo pide). La app la enlaza desde Ajustes.
