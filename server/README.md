# Servidor de Come Feliz

Este es el "cerebro en la nube" de la app **Come Feliz**. Funciona en **Cloudflare Workers** (gratis
para empezar) y se encarga de:

- **Analizar fotos de comida** con Claude (la IA de Anthropic) para usuarios Plus y Coach, gastando
  **créditos de fotos**.
- **Calcular los créditos y los meses de Coach** de cada usuario a partir de sus compras en RevenueCat
  (`POST /v1/credits`).
- **Comprobar que cada petición viene del teléfono dueño de las compras** (`POST /v1/session`): la app
  guarda una clave secreta en el almacenamiento seguro del teléfono y firma con ella; el servidor solo
  da acceso a quien tiene esa clave (no hay cuentas ni contraseñas).
- **Vincular compras con Apple o Google, si el usuario quiere** (`/v1/account/*`): para usar sus compras,
  créditos y meses de Coach en otro teléfono. El servidor verifica el token de Apple o Google y guarda
  solo el identificador opaco de esa cuenta (nunca correo ni nombre). Configuración: `APPLE_BUNDLE_ID` y
  `GOOGLE_CLIENT_IDS` (tabla de variables) y [`../docs/PUBLICAR.md`](../docs/PUBLICAR.md), paso 4.4.
- Las **páginas públicas** que piden Apple y Google: `/privacy`, `/terms` y `/support`
  (en español; en inglés añadiendo `?lang=en`).

Los códigos para clientes de coach ahora son **códigos oficiales de Apple y Google** (ver
«Códigos de coach oficiales» más abajo). Los antiguos códigos `MF-XXXX-XXXX` y el panel `/admin`
están **desactivados** (`COACH_CODES_ENABLED = "false"`); el código sigue en el proyecto por si algún
día se quieren reactivar.

Los datos del usuario (diario, peso, agua, perfil) **no** pasan por aquí: se guardan en el teléfono.
El contrato exacto entre la app y el servidor está en [`../docs/API.md`](../docs/API.md).

---

## Lo que necesitas

- Una computadora con **Node.js 20 o más reciente** ([nodejs.org](https://nodejs.org)).
- Una cuenta de **Cloudflare** (gratis).
- Una cuenta de **Anthropic** con crédito (para la foto con IA).
- Acceso al proyecto de **RevenueCat** que usa la app.

Todos los comandos se escriben en la Terminal (Mac) o en PowerShell (Windows), dentro de la carpeta
del proyecto.

---

## Paso a paso (la primera vez)

### 1. Crea tu cuenta de Cloudflare

Entra en [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) y crea una cuenta.
El plan gratuito de Workers es suficiente para empezar.

### 2. Instala las dependencias

```bash
cd server
npm install
```

### 3. Conecta tu computadora con Cloudflare

```bash
npx wrangler login
```

Se abrirá el navegador: inicia sesión y pulsa **Allow**.

### 4. Crea la base de datos

```bash
npx wrangler d1 create come-feliz
```

El comando muestra un bloque con un `database_id` (algo como `3f2a9c1e-....`). Abre el archivo
`wrangler.jsonc`, busca la línea

```jsonc
"database_id": "00000000-0000-0000-0000-000000000000",
```

y reemplaza los ceros por tu `database_id`. Guarda el archivo.

### 5. Crea las tablas

```bash
npx wrangler d1 migrations apply come-feliz --remote
```

Responde que sí (`y`) si te lo pregunta.

### 6. Guarda las claves secretas

Cada clave se guarda con este comando (te pedirá que pegues el valor; no se verá en pantalla):

```bash
npx wrangler secret put NOMBRE_DE_LA_CLAVE
```

Tienes que hacerlo con estas tres claves:

| Nombre | De dónde sale |
|---|---|
| `ANTHROPIC_API_KEY` | [Anthropic Console](https://console.anthropic.com) → **API keys** → **Create Key**. Copia la clave (empieza con `sk-ant-`). En **Billing** añade crédito: sin crédito la foto con IA no funciona. |
| `REVENUECAT_SECRET_KEY` | RevenueCat → tu proyecto → **Project settings** → **API keys** → clave **secreta** (empieza con `sk_`). Si tienes que crear una nueva y te pregunta la versión de la API, elige **V1**. ¡No uses la clave pública de la app! |
| `TOKEN_SECRET` | Invéntala tú: una cadena larga y aleatoria, por ejemplo la que da `openssl rand -hex 32`. **Mínimo 32 caracteres**: una más corta, o la de ejemplo de `.dev.vars.example`, cuenta como si faltara (`503`). Firma las sesiones de la app; **sin ella no funcionan la foto con IA ni los créditos**. Si la cambias, las sesiones abiertas dejan de valer y la app pide otras sola (no se pierde nada). |

```bash
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler secret put REVENUECAT_SECRET_KEY
npx wrangler secret put TOKEN_SECRET
```

Y una cuarta para el aviso automático de RevenueCat (ver «Aviso de RevenueCat (webhook)» más abajo):

| Nombre | De dónde sale |
|---|---|
| `REVENUECAT_WEBHOOK_SECRET` | Invéntala tú, como `TOKEN_SECRET` (`openssl rand -hex 32`). La misma cadena se pega en RevenueCat. Sin ella, `/v1/webhooks/revenuecat` responde `503` (lo demás funciona). |

```bash
npx wrangler secret put REVENUECAT_WEBHOOK_SECRET
```

Para los mensajes del coach (`/panel`, ver «Mensajes del coach» más abajo) o si algún día reactivas los
códigos antiguos y el panel `/admin`, necesitarás también `ADMIN_PASSWORD` (la contraseña del panel).

Opcionales, para que al «Eliminar cuenta vinculada» el servidor revoque también el token de «Iniciar
sesión con Apple» (Apple Developer → *Keys* → clave con *Sign in with Apple*; ver docs/PUBLICAR.md, paso 4.4):
`APPLE_TEAM_ID`, `APPLE_SIGNIN_KEY_ID` y `APPLE_SIGNIN_PRIVATE_KEY` (el contenido completo del `.p8`).
Sin las tres, la cuenta se borra igual pero el token no se revoca.

> Si no tienes `openssl` (Windows), usa cualquier generador de contraseñas con 40 caracteres o más.

Si falta alguna clave, el servidor no se cae: responde `503 not_configured` en la función que la necesita.

### 7. Publica el servidor

```bash
npm run deploy
```

`npm run deploy` aplica primero las migraciones pendientes (`wrangler d1 migrations apply come-feliz
--remote`) y después publica (`wrangler deploy`): este código necesita sus tablas (auditoría del 3 de
octubre de 2026). `npx wrangler deploy` a secas publica sin migrar.

Al terminar verás una dirección como:

```
https://come-feliz-server.<tu-subdominio>.workers.dev
```

Ábrela en el navegador añadiendo `/health` al final. Debe mostrar `{"ok":true}`.

### 8. Conecta la app

En la configuración de la app, pon esa dirección (sin `/` al final) en la variable
`EXPO_PUBLIC_API_URL`:

```
EXPO_PUBLIC_API_URL=https://come-feliz-server.<tu-subdominio>.workers.dev
```

### 9. Enlaces para App Store y Google Play

- Política de privacidad: `https://come-feliz-server.<tu-subdominio>.workers.dev/privacy`
- Términos de uso: `https://come-feliz-server.<tu-subdominio>.workers.dev/terms`
- Soporte: `https://come-feliz-server.<tu-subdominio>.workers.dev/support`
- En inglés: añade `?lang=en` (por ejemplo `.../privacy?lang=en`).

---

## Productos en RevenueCat y créditos de fotos

En RevenueCat (y en App Store Connect / Play Console) tienen que existir estos productos, con estos
identificadores exactos:

| Producto | Tipo | Entitlements | Qué da |
|---|---|---|---|
| `comefeliz_basic` | Compra única (no consumible) | `basic` | Plan Básico |
| `comefeliz_plus` | Compra única (no consumible) | `basic` + `plus` | Plan Plus + 150 créditos |
| `comefeliz_coach` | Compra única (no consumible) | `basic` + `plus` + `coach` | Plan Coach + 150 créditos |
| `comefeliz_fotos_100` | **Consumible** (US$3.99) | ninguno | 100 créditos por compra |
| `comefeliz_coach_1m` | Apple: suscripción **no renovable**; Google: producto **consumible** | ninguno | 30 días de Coach + 60 créditos por compra |

Importante: a `comefeliz_fotos_100` y `comefeliz_coach_1m` **no** les asignes ningún entitlement en
RevenueCat; el servidor los cuenta leyendo la lista de compras.

Cómo se calculan los créditos de cada usuario:

- **Créditos** = 150 si tiene Plus o Coach de compra única + 100 por cada paquete + 60 por cada mes de
  Coach. Las compras reembolsadas no cuentan; las compras de prueba (sandbox) sí.
- Los créditos se llevan **por compra**, no por usuario: cada compra (identificada por su número de
  transacción de la tienda) es una "bolsa" con sus créditos y los que ya se usaron. Así, si alguien
  borra la app, la reinstala y pulsa «Restaurar compras», recupera **lo que le quedaba**, no un cupo
  nuevo. Quien tiene Plus y Coach de compra única recibe 150 una sola vez. Las fotos se descuentan de
  la bolsa más antigua que tenga créditos.
- **Meses de Coach**: cada compra de `comefeliz_coach_1m` da 30 días desde que se canjea; si se canjea
  otra antes de que termine, los días se suman.
- Para usar la foto con IA hace falta el plan Plus o Coach (de compra única o por meses) **y** tener
  créditos. Cada foto analizada gasta uno, **solo si el usuario recibe el resultado**. Si la foto falla
  por cualquier motivo (tiempo agotado, respuesta cortada, error de Anthropic…), el crédito se devuelve.
- Si alguien se queda sin créditos justo después de comprar un paquete, el servidor vuelve a preguntar
  a RevenueCat antes de decir que no le quedan.
- Los números (150, 100, 60 y 30) se cambian en `wrangler.jsonc` (ver la tabla de variables).

## Aviso de RevenueCat (webhook)

Cuando alguien compra, se le devuelve el dinero (reembolso), se cancela, vence o se transfiere una
compra, RevenueCat puede avisar al servidor al momento. El servidor entonces olvida lo que tenía guardado
de ese usuario (la caché de hasta 1 hora) y en su siguiente foto vuelve a preguntar a RevenueCat; así un
reembolso deja de contar enseguida. El aviso no cambia créditos por sí mismo. Con los retos y planes
encendidos (`PLANS_ENABLED`), además vuelve a leer en RevenueCat las compras de la cuenta vinculada y aplica al
momento una compra nueva (crea su servicio) o un reembolso (lo pasa a «reembolsado»); si RevenueCat no
responde, contesta `503` y RevenueCat reenvía el aviso.

1. En RevenueCat → tu proyecto → **Project settings** → **Integrations** → **Webhooks** → **Add new
   configuration** (o *+ New*).
2. **Webhook URL**: `https://come-feliz-server.<tu-subdominio>.workers.dev/v1/webhooks/revenuecat`
3. **Authorization header value**: `Bearer ` seguido de tu `REVENUECAT_WEBHOOK_SECRET`
   (por ejemplo `Bearer 3f9a…`; con la palabra `Bearer` y un espacio).
4. **Environment**: *Both Production and Sandbox* (Apple revisa la app con compras sandbox).
   **Events**: todos (*All events*). El servidor trata igual cualquier evento: `INITIAL_PURCHASE`,
   `NON_RENEWING_PURCHASE`, `RENEWAL`, `CANCELLATION` (los reembolsos llegan así), `UNCANCELLATION`,
   `EXPIRATION`, `BILLING_ISSUE`, `PRODUCT_CHANGE`, `TRANSFER`, `TEST`, etc.
5. Guarda y pulsa **Send test event**: debe responder `200`. En los registros verás
   `revenuecat_webhook` con el tipo de evento (nunca ids).

Si RevenueCat reintenta el mismo evento, el servidor lo reconoce por su id y no cambia nada más (solo repite,
sin efecto doble, la lectura de compras de retos y planes).

> Los nombres de los menús de RevenueCat cambian de vez en cuando; si no encuentras una opción, busca
> «webhooks» en su documentación.

## Códigos de coach oficiales (Apple y Google)

En lugar de los antiguos códigos `MF-XXXX-XXXX`, Marcos regala meses de Coach con códigos oficiales de
las tiendas para el producto `comefeliz_coach_1m`. Cada código = 30 días de Coach + 60 créditos.

**iPhone (App Store Connect):**

1. Entra en [App Store Connect](https://appstoreconnect.apple.com) → **Apps** → **Come Feliz**.
2. Ve a las compras dentro de la app, abre **`comefeliz_coach_1m`** y busca **Códigos de oferta**
   (*Offer Codes*).
3. Crea una oferta: ponle un nombre (por ejemplo «Coach 1 mes gratis»), precio **gratis**, y elige
   cuántos códigos de un solo uso quieres generar.
4. Cuando estén listos, descarga los códigos (archivo `.csv`).
5. Envía **un código a cada cliente** por WhatsApp. Anota en tu propia hoja de cálculo qué código le
   diste a quién (los códigos no llevan el nombre del cliente).

**Android (Google Play Console):**

1. Entra en [Play Console](https://play.google.com/console) → **Come Feliz**.
2. Ve a **Monetizar** → **Promociones** (*Promo codes*) y crea una promoción.
3. Elige el producto **`comefeliz_coach_1m`**, el número de códigos y las fechas de validez.
4. Descarga los códigos y envía **uno a cada cliente**. Google limita cuántos códigos se pueden crear
   por trimestre.

**El cliente** lo canjea desde la app (pestaña **Coach** → **«Tengo un código»**) o en la tienda:
App Store → foto de perfil → «Canjear tarjeta regalo o código»; Google Play → foto de perfil →
«Pagos y suscripciones» → «Canjear código». Al volver a la app, sus 30 días de Coach y sus 60 créditos
aparecen en unos segundos. Para alargar el plan, dale otro código: los días se suman.

> Los menús de Apple y Google cambian de nombre de vez en cuando; si no encuentras una opción,
> busca «offer codes» o «promo codes» en la ayuda de cada consola.

### Los códigos antiguos y el panel `/admin`

Están desactivados: `/v1/redeem-code` y `/v1/code-status` responden `503` con
`{"error":"El canje de códigos se encuentra temporalmente en mantenimiento","code":"maintenance"}`
(con cualquier método y cualquier forma de escribir la ruta: mayúsculas, `/` doble o final, `%2D`…),
`/admin` y `/admin/api/*` responden `404`, y la cabecera `X-Coach-Token` se ignora. Para reactivarlos habría que poner
`COACH_CODES_ENABLED` en `"true"`, configurar `TOKEN_SECRET` y `ADMIN_PASSWORD`, publicar de nuevo y
volver a añadir la función a la app. Los códigos antiguos no usan créditos (solo el límite diario) ni
necesitan sesión.

---

## Mensajes del coach (todavía sin activar)

Panel `/panel` para escribir mensajes cortos que la app muestra al abrirse, para todos o solo para tus
clientes del plan Coach, y que también pueden llegar como notificación a quien las activó en la app
(detalles y privacidad: `docs/API.md`, «Mensajes del coach»). Mientras `COACH_MESSAGES_ENABLED` sea
`"false"`, `/panel` responde `404` y la app no muestra nada de esto. Para activarlo:

1. `npx wrangler d1 migrations apply come-feliz --remote` (crea `coach_messages` y `push_tokens`).
2. `npx wrangler secret put ADMIN_PASSWORD` (la contraseña del panel, **de al menos 16 caracteres**; con
   una más corta el panel no abre), si no la tienes.
3. Opcional: `npx wrangler secret put EXPO_ACCESS_TOKEN`, solo si en Expo activas «Enhanced push
   security» (el token se crea en expo.dev, en *Access tokens*).
4. Pon `"COACH_MESSAGES_ENABLED": "true"` en `wrangler.jsonc` y publica (`npx wrangler deploy`).
5. Abre `https://<tu-servidor>/panel` en el teléfono y entra con la contraseña.

Un mensaje borrado deja de verse en la app al momento, pero una notificación que ya llegó no se puede
quitar.

---

## Cambiar el modelo de IA, los créditos o los límites

Estos valores están en `wrangler.jsonc`, en la sección `"vars"`. Cámbialos y vuelve a publicar con
`npx wrangler deploy`.

| Variable | Qué hace | Valor actual |
|---|---|---|
| `CLAUDE_MODEL` | Modelo de Claude que analiza las fotos. | `claude-opus-5-5` |
| `CLAUDE_EFFORT` | Cuánto "piensa" el modelo: `low`, `medium` o `high`. Más esfuerzo = más preciso, pero más lento y caro. | `medium` |
| `CLAUDE_MAX_TOKENS` | Máximo de tokens que Claude puede escribir por foto, contando lo que "piensa" (entre 1000 y 16000). Ver «Ver el consumo de tokens». | `2000` |
| `CLAUDE_TIMEOUT_MS` | Tiempo máximo (milisegundos) que se espera a Claude por foto (entre 5000 y 120000). La meta es `15000` cuando el benchmark del modelo lo confirme. Si lo cambias, ajusta también el tiempo de espera de la app (ver «Tiempos»). | `30000` |
| `RC_TIMEOUT_MS` | Tiempo máximo (milisegundos) para consultar RevenueCat en cada petición (entre 100 y 30000). | `8000` |
| `DAILY_PHOTO_LIMIT` | Tope anti-abuso de fotos con IA por usuario y por día (día de República Dominicana). Las fotos se pagan con créditos; esto solo frena usos anormales. | `30` |
| `GLOBAL_DAILY_PHOTO_LIMIT` | Tope de fotos con IA por día para **todo** el servicio (todos los usuarios juntos). Al llegar, la app muestra que el servicio llegó a su límite de hoy. `0` = sin tope. Es tu freno de emergencia de gasto. Las compras de prueba no cuentan aquí. | `300` |
| `SANDBOX_DAILY_PHOTO_LIMIT` | Tope diario **aparte** para quien solo tiene compras de prueba (sandbox: TestFlight, el revisor de Apple, cuentas de prueba de Google). Nunca gasta el tope de producción. `0` = fotos con compras de prueba apagadas (no lo pongas en `0` mientras Apple o Google revisan la app). | `30` |
| `SANDBOX_USER_DAILY_PHOTO_LIMIT` | Fotos al día para **un** probador con compras de prueba (nunca más que `DAILY_PHOTO_LIMIT`). | `10` |
| `FAILED_PHOTOS_PER_USER_PER_DAY` | Fotos de un usuario que fallaron **después** de llamar a Claude (Anthropic pudo cobrarlas: respuesta cortada, ilegible, rechazada o sin respuesta a tiempo). Al usuario se le devuelve el crédito, pero al llegar a este número ese día no puede intentar más (`429 too_many_failures`). | `5` |
| `PARALLEL_PHOTOS_PER_USER` | Fotos de un mismo usuario analizándose a la vez (`429 too_many_in_progress` si manda más). | `2` |
| `SESSIONS_PER_IP_PER_HOUR`, `RC_LOOKUPS_PER_IP_PER_HOUR`, `ACCOUNT_REQUESTS_PER_IP_PER_HOUR` | Límites por dirección IP y hora de reloj contra abusos (sesiones de teléfonos **nuevos**, consultas a RevenueCat que no salen de la caché, vincular cuenta). Claro, Altice y otras operadoras comparten una misma IP entre muchos clientes, así que son altos. Si en los registros ves errores 429 de gente real, súbelos. Por qué esos números: `docs/AUDITORIA.md`, «Límites por IP». | `300`, `300`, `60` |
| `PRODUCT_LOOKUPS_PER_IP_PER_HOUR`, `CONTENT_READS_PER_IP_PER_HOUR` | Límites por IP (IPv6: por /64) y hora de reloj de las dos rutas públicas sin sesión, `GET /v1/products/:code` y `GET /v1/content/guide-template` (auditoría de seguridad del 7 dic. 2026). Al pasarlos: `429 too_many_requests`. | `600`, `120` |
| `SESSIONS_PER_DEVICE_PER_HOUR` | Sesiones por hora de un teléfono ya conocido (no gasta el cupo de su IP). | `30` |
| `PLUS_INCLUDED_PHOTOS` | Créditos incluidos con Plus o Coach de compra única. | `150` |
| `PACK_PHOTOS` | Créditos por cada paquete `comefeliz_fotos_100`. | `100` |
| `COACH_MONTH_PHOTOS` | Créditos por cada mes de Coach `comefeliz_coach_1m`. | `60` |
| `COACH_MONTH_DAYS` | Días de Coach por cada `comefeliz_coach_1m`. | `30` |
| `COACH_CODES_ENABLED` | `"true"` reactiva los códigos antiguos `MF-XXXX` y el panel `/admin`. | `"false"` |
| `COACH_MESSAGES_ENABLED` | `"true"` activa los mensajes del coach y su panel `/panel` (ver «Mensajes del coach»). | `"false"` |
| `WHATSAPP_NUMBER` | Número de soporte (solo dígitos, con código de país). | `18296101655` |
| `APP_NAME`, `COACH_NAME` | Nombres que aparecen en las páginas públicas. | `Come Feliz`, `Marcos Feliz` |
| `APPLE_BUNDLE_ID` | Bundle ID de la app iOS que se acepta en «Iniciar sesión con Apple» (varios separados por comas, p. ej. también el `.dev`). Vacío = el botón de Apple responde `503`. | `com.marcosfeliz.comefeliz` |
| `GOOGLE_CLIENT_IDS` | IDs de cliente OAuth de Google aceptados, separados por comas: el de tipo «Web» y el de tipo «iOS» (docs/PUBLICAR.md, paso 4.4). Vacío = el botón de Google responde `503`. | vacío |

Modelos posibles para `CLAUDE_MODEL`:

- `claude-opus-5-5` — el más preciso (recomendado).
- `claude-sonnet-5-5` — más barato, buena precisión.
- `claude-haiku-4-5` — el más barato y rápido, menos preciso. (Con este modelo `CLAUDE_EFFORT` se ignora.)

> Cambia estos valores en `wrangler.jsonc`, no en el panel de Cloudflare: cada `wrangler deploy`
> vuelve a aplicar lo que dice el archivo.

### ¿Cuánto cuesta cada foto?

Cada foto analizada es **una** petición a Claude con una imagen. Anthropic cobra por "tokens"
(trocitos de texto) de entrada y de salida; los precios están en
[anthropic.com/pricing](https://www.anthropic.com/pricing). Por millón de tokens (entrada / salida):

| Modelo | Entrada | Salida |
|---|---|---|
| Claude Opus 5.5 | $4 | $20 |
| Claude Sonnet 5.5 | $2 | $10 |
| Claude Haiku 4.5 | $1 | $5 |

Una foto reducida a 1024 px más las instrucciones son unos 2.000 tokens de entrada, y la respuesta
suele estar entre 1.000 y 2.000 tokens de salida (nunca más de `CLAUDE_MAX_TOKENS`). Como estimación
**aproximada**, con Opus 5.5 eso da unos 3 a 5 centavos de dólar por foto; con Sonnet 5.5, más o menos la mitad; con Haiku 4.5, bastante
menos. Revisa el gasto real en Anthropic Console → **Usage**. Cambiar a un modelo más barato reduce el
costo a cambio de algo de precisión: la decisión es tuya. Los créditos, el tope anti-abuso por
usuario (`DAILY_PHOTO_LIMIT`) y el tope global (`GLOBAL_DAILY_PHOTO_LIMIT`) controlan el gasto: con
300 llamadas al día como máximo (incluidas las que fallan pero Anthropic cobra), el peor caso con Opus 5.5
y `CLAUDE_MAX_TOKENS = 2000` ronda los 15 dólares al día. El plan
gratuito de Cloudflare suele bastar para empezar.

> **Revisa los números del paquete de fotos.** Con la estimación de arriba, 100 fotos con Opus 5.5
> cuestan unos 3–5 dólares de Anthropic (más las fotos que fallaron y Anthropic cobró, que al usuario
> no le cuestan crédito), y de un paquete de US$3.99 te llegan unos 2.80–3.40 dólares
> después de la comisión de Apple/Google (15–30 %). Cuando tengas datos reales de tokens (ver abajo),
> comprueba el costo por foto; si no sale a cuenta, puedes bajar `CLAUDE_EFFORT` a `low`, cambiar a
> `claude-sonnet-5-5`, dar menos fotos por paquete (`PACK_PHOTOS`) o subir el precio.

Cómo se cuentan las fotos:

- El crédito y los cupos se reservan **antes** de llamar a Claude, así que ni muchas peticiones a la vez
  pueden gastar más créditos de los que hay ni pasarse de los límites.
- El usuario solo paga (1 crédito y 1 foto de su tope diario) cuando recibe un resultado. Si la foto
  falla por cualquier motivo (Claude tardó más de 30 segundos, la respuesta se cortó por
  `CLAUDE_MAX_TOKENS`, no se pudo leer, Anthropic la rechazó o dio error), el crédito y el cupo diario
  se devuelven.
- Esos fallos a veces sí los cobra Anthropic (si Claude llegó a responder o se agotó el tiempo): por eso
  siguen contando en el tope global (`GLOBAL_DAILY_PHOTO_LIMIT`), que es tu freno de gasto. Solo los
  errores que Anthropic no cobra (errores de su API o de conexión) devuelven también el tope global.
- Cada usuario tiene además un máximo de intentos al día (3 × `DAILY_PHOTO_LIMIT`), que nunca se
  devuelven, para que un teléfono que reintenta en bucle no genere gasto sin fin.
- Y dos frenos más por usuario (auditoría D-3): como mucho `FAILED_PHOTOS_PER_USER_PER_DAY` fotos al día
  que fallen después de llamar a Claude (aunque se le devuelva el crédito, el intento, la marca de fallo
  y el costo estimado de la llamada se quedan guardados), y como mucho `PARALLEL_PHOTOS_PER_USER` fotos
  analizándose a la vez. Así un solo usuario no puede gastar el tope global con fotos que fallan a
  propósito.
- Las compras de prueba (sandbox) usan su propio tope (`SANDBOX_DAILY_PHOTO_LIMIT`, auditoría D-2): los
  probadores y el revisor de Apple pueden usar las fotos, pero nunca gastan el tope de producción. Quien
  tiene compras reales y alguna de prueba usa solo las reales. El costo de cada llamada queda anotado
  con su presupuesto (`ai_calls.budget`).
- Si la app reintenta la misma foto con la misma `Idempotency-Key` (obligatoria), el servidor devuelve
  el resultado guardado, o el mismo error de la primera vez, **sin volver a llamar a Claude**. Con la
  misma clave Claude se llama como máximo una vez, aunque pasen minutos.
- Cada análisis anota en la base de datos, en el mismo paso en que los toma, qué crédito (de qué compra)
  y qué cupos usó. Si algo falla a mitad, se sabe exactamente qué devolver y a dónde. Si un análisis
  queda atascado (por ejemplo, el teléfono cortó la conexión y Cloudflare detuvo el trabajo después de
  llamar a Claude), una tarea automática cada 10 minutos lo cierra como `ambiguous` y devuelve el crédito
  y el cupo diario al usuario; el tope global no se devuelve porque Anthropic pudo cobrar esa llamada.

### Tiempos

- RevenueCat: como mucho `RC_TIMEOUT_MS` (8 s) por petición; si no contesta a tiempo, `502
  entitlement_error` y no se gasta nada.
- Claude: como mucho `CLAUDE_TIMEOUT_MS` (30 s).
- **Peor caso total del servidor ≈ 41 s** (8 + 30 + ~3 s de base de datos), más la subida de la foto. Con
  `CLAUDE_TIMEOUT_MS = 15000`, ≈ 26 s. El tiempo de espera de la app tiene que ser mayor (50 s con 30 s de
  IA; 35 s con 15 s): si la app corta antes, el análisis puede terminar como `ambiguous` (sin cobro, pero
  el usuario tiene que repetirlo).
- Las compras de prueba (sandbox) de Apple y Google también dan acceso: Apple revisa la app con
  compras sandbox.

### Ver el consumo de tokens

Cada foto deja **una línea** en los registros del Worker con el modelo, los tokens de entrada y salida,
la duración y el resultado (nunca la foto ni las claves), por ejemplo:

```
{ event: 'analyze_photo', identity: 'revenuecat', model: 'claude-opus-5-5', input_tokens: 1800,
  output_tokens: 950, ai_ms: 8400, outcome: 'ok', status: 200, total_ms: 8650 }
```

- En vivo desde tu computadora: `npx wrangler tail --search analyze_photo`
- En Cloudflare → Workers → come-feliz-server → **Logs** (puedes filtrar por `output_tokens`, etc.).
- Cada llamada a Claude deja una fila en la tabla `ai_calls` (90 días; sin datos de la persona) con el
  modelo, el resultado, el motivo de parada, los tokens y el **costo estimado en micro-dólares**
  (millonésimas de dólar; precios en `src/ai/pricing.ts`, consultados el 25/09/2026):
  `npx wrangler d1 execute come-feliz --remote --command "SELECT model, outcome, COUNT(*), SUM(cost_micro_usd) / 1e6 AS usd FROM ai_calls GROUP BY model, outcome"`
- Los tokens y el resultado (`outcome`) de cada análisis también se guardan 2–3 días en la tabla
  `ai_requests`, también cuando la foto falla:
  `npx wrangler d1 execute come-feliz --remote --command "SELECT model, outcome, SUM(input_tokens), SUM(output_tokens), COUNT(*) FROM ai_requests GROUP BY model, outcome"`

`max_tokens` (el máximo de tokens que Claude puede escribir por foto, contando lo que "piensa") es
**`CLAUDE_MAX_TOKENS`** (por defecto **2000**, entre 1000 y 16000): limita el costo máximo de salida de
una foto (con Opus 5.5 y 2000 tokens, unos 4 centavos de dólar). La respuesta JSON cabe de sobra, pero
con Claude Opus 5.5 el razonamiento está siempre activo y cuenta dentro de ese máximo, así que a veces
se corta. Si en los registros ves a menudo `outcome: 'ai_error:max_tokens'` (la foto falla; el usuario
recupera su crédito, pero Anthropic cobra la llamada), sube `CLAUDE_MAX_TOKENS` (por ejemplo a `3000`)
o baja `CLAUDE_EFFORT` a `low`.

---

## Productos de marca (opcional, todavía sin activar)

Con esto, al escanear un código de barras la app pregunta primero a tu servidor, que tiene unos
**2,1 millones de productos** de todo el mundo: 398.452 del USDA (etiqueta del fabricante, dominio
público) y 1.696.125 de Open Food Facts (licencia ODbL). Si el producto no está, o si esto no está
activado, la app pregunta directamente a Open Food Facts, como hasta ahora. **Mientras no hagas estos
pasos no cambia nada.**

Van en una base de datos **aparte** (`come-feliz-productos`): no se mezclan con los datos de los
usuarios y se pueden borrar y volver a cargar enteros.

**Costo (A VERIFICAR con los precios actuales de Cloudflare D1):** la base ocupa unos 270 MB y la carga
escribe unos 2,1 millones de filas una sola vez. El plan gratis limita las filas escritas por día y el
tamaño de cada base, así que probablemente necesites el plan **Workers Paid** (unos US$5 al mes).
Cada escaneo lee 1 o 2 filas.

1. Crea la base (una sola vez):

   ```bash
   npx wrangler d1 create come-feliz-productos
   ```

2. Abre `wrangler.jsonc`, busca el bloque comentado de `"PRODUCTS"`, quita las `//` del principio de
   esas líneas y pon el `database_id` que te mostró el paso 1.
3. Crea las tablas:

   ```bash
   npm run products:migrate:remote
   ```

4. Prepara los archivos con tu paquete de datos (la carpeta donde descomprimiste
   `productos_marca_usda.csv.gz` y `openfoodfacts_mundial_parte1de4.csv.gz` … `parte4de4`). Tarda
   un minuto y crea `productos-d1/` (unos 520 MB; no se sube a git):

   ```bash
   npm run products:build -- "C:\ruta\de\la\carpeta\del\paquete"
   ```

5. Sube los archivos de `productos-d1/sql/` uno por uno (son 6; responde `y` si te lo pregunta). Si
   uno se corta, vuelve a ejecutar ese mismo archivo: no duplica nada.

   ```bash
   npx wrangler d1 execute come-feliz-productos --remote --file productos-d1/sql/001.sql
   npx wrangler d1 execute come-feliz-productos --remote --file productos-d1/sql/002.sql
   ```

   …y así hasta el último.
6. Comprueba que están todos (deben salir las mismas cifras que mostró el paso 4):

   ```bash
   npx wrangler d1 execute come-feliz-productos --remote --command "SELECT key, value FROM products_meta"
   ```

7. Publica el servidor: `npx wrangler deploy`.
8. Prueba en el navegador: `https://TU-SERVIDOR/v1/products/049000028904` debe mostrar la lata de
   Coca-Cola. Y `https://TU-SERVIDOR/data` muestra las fuentes y la licencia.

**Licencia de Open Food Facts (ODbL):** la página `/data` (enlazada desde Ajustes → «Fuentes de los
datos de alimentos») da la atribución y explica cómo se hizo nuestra copia. Si alguien la pide, hay que
enviarle la base derivada: guarda `productos-d1/productos.db`. Antes de activarlo, que un abogado
revise este punto (**A VERIFICAR**).

**Actualizar la lista más adelante:** crea otra base (por ejemplo `come-feliz-productos-2`), haz los
pasos 3 a 6 con ella (en el paso 3, con
`npx wrangler d1 migrations apply come-feliz-productos-2 --remote`), cambia el `database_id` y el
`database_name` en `wrangler.jsonc`, publica, y después borra la base vieja. Así la app nunca ve una
lista a medio cargar.

**Desactivarlo:** vuelve a poner las `//` en el bloque de `"PRODUCTS"` y publica.

---

## Mantenimiento

- **Ver errores en vivo**: `npx wrangler tail` (o en Cloudflare → Workers → come-feliz-server → Logs).
- **Copia de seguridad de la base de datos** (sobre todo las bolsas de créditos `credit_pools`):
  `npx wrangler d1 export come-feliz --remote --output respaldo.sql`
- **Copia diaria automática (R2, últimos 14 días)**: el cron diario guarda `backups/come-feliz-AAAA-MM-DD.json.gz` en
  el bucket `come-feliz-backups` (binding `BACKUPS`, `src/lib/backup.ts`); sin tokens ni claves. Para activarla crea el
  bucket (`npx wrangler r2 bucket create come-feliz-backups`) **antes** de publicar. Cómo restaurar:
  `docs/RESTAURAR-SERVIDOR.md`, sección 6.
- Tareas automáticas (`triggers.crons` en `wrangler.jsonc`):
  - **cada 10 minutos** (`*/10 * * * *`): reconciliación de análisis — cierra los que quedaron atascados
    y completa devoluciones de crédito o cupo que fallaron. Solo escribe en los registros una línea
    `reconcile_attempts` con cuántos arregló (sin ids);
  - **cada día** (`17 8 * * *`, hora UTC): lo mismo y además borra los datos viejos: registros de análisis
    (2–3 días; nunca los que siguen abiertos o deben una devolución), llamadas a Claude `ai_calls` (90 días),
    avisos de RevenueCat `revenuecat_events` (30 días), intentos por IP (48–72 horas), caché de RevenueCat
    vencida, contadores de fotos (45 días), la hora de la última sesión de cada teléfono (1–2 días), tokens
    de notificaciones sin usar en 60 días (`push_tokens`) y mensajes del coach 30 días después de dejar de
    mostrarse (`coach_messages`).
- Qué guarda cada tabla que sirve para no cobrar dos veces, y cuánto tiempo:
  `ai_requests` (usuario de RevenueCat, clave de la foto, bolsa de la que salió el crédito, resultado o
  error, tokens: 2–3 días), `credit_pools` (número de transacción de la tienda y créditos usados: mientras
  exista la compra; no la borres), `revenuecat_events` (id del aviso: 30 días), `ai_calls` (sin ids: 90
  días). Los registros del Worker nunca llevan ids de usuario, de compra ni de bolsa.
- **Al actualizar el servidor** (por ejemplo, tras cambios en `migrations/`), aplica primero las
  migraciones nuevas y luego publica:
  `npx wrangler d1 migrations apply come-feliz --remote` y `npx wrangler deploy`.
  Wrangler aplica las pendientes en orden (`0002_hardening` → `0003_credits` → `0004_credit_pools` →
  `0005_sessions` → `0006_attempts` → `0007_accounts` → … → `0010_coach_messages` →
  `0011_device_revocations` → `0012_entitlement_invalidations`). `npm run deploy` hace los dos pasos.
- **`0012_entitlement_invalidations.sql` va antes del `deploy` de esta versión** (auditoría del 3 de
  octubre de 2026): guarda cuándo un aviso de RevenueCat invalidó cada id, para que una lectura ya en
  marcha no vuelva a guardar en caché una respuesta vieja (por ejemplo, tras un reembolso). Solo añade una
  tabla; sus filas se borran a las dos horas.
- **`0011_device_revocations.sql` va antes del `deploy` de esta versión** (revisión de seguridad del 3 de
  octubre de 2026): el código nuevo consulta la tabla `device_revocations` en cada sesión y escribe la
  columna `push_tokens.key_hash`; si se publica sin la migración, las sesiones fallan. Solo añade una tabla
  y una columna: no cambia ni borra filas.
- **Esta versión necesita `0006_attempts.sql` antes del `deploy`** (reconstruye `ai_requests` conservando
  sus filas y crea `ai_calls` y `revenuecat_events`). Orden: 1) `npx wrangler secret put
  REVENUECAT_WEBHOOK_SECRET`; 2) `npx wrangler d1 migrations apply come-feliz --remote`; 3) `npx wrangler
  deploy` (publica también la nueva tarea cada 10 minutos); 4) configurar el webhook en RevenueCat.
  Entre los pasos 2 y 3 el servidor anterior sigue funcionando con la tabla nueva; hazlo en un momento de
  poco uso: un análisis que el servidor anterior deje a medias en ese minuto no queda anotado y no se
  devuelve automáticamente. Antes del paso 2, comprueba que no hay bolsas con la clave antigua de
  producto y fecha (debe dar 0):
  `npx wrangler d1 execute come-feliz --remote --command "SELECT COUNT(*) FROM credit_pools WHERE pool_key LIKE 'rc:comefeliz_%'"` **Esta versión necesita `0005_sessions.sql` y el secreto `TOKEN_SECRET` antes del
  `deploy`**: sin la tabla `session_timestamps` nadie puede abrir sesión, y sin `TOKEN_SECRET` la foto
  con IA y los créditos responden `503`.
- **Esta versión cambia cómo se identifica la app**: las versiones anteriores de la app (que enviaban
  `X-App-User-Id`) dejan de poder usar la foto con IA y los créditos; hay que publicar la app nueva a la
  vez.
- **Vincular compras (opcional)** necesita la migración `0007_accounts.sql` aplicada antes del `deploy`
  (tablas `accounts`, `account_identities`, `account_devices`, `auth_nonces`, `auth_used_tokens`). No
  borres `accounts` ni `account_devices`: son lo que permite a un teléfono vinculado usar las compras.
  La tarea diaria borra los nonces y los hashes de tokens caducados.
- **No borres la tabla `credit_pools`**: guarda cuántos créditos se gastaron de cada compra; sin ella,
  todos volverían a tener sus créditos completos.
- Si alguien pide borrar sus datos del servidor, necesitas su identificador de compras de RevenueCat
  (RevenueCat → Customers; en la app nueva empieza por `cf_`). Con él (`ID`) puedes borrar sus registros
  de análisis, contadores, caché y la hora de su última sesión:
  `npx wrangler d1 execute come-feliz --remote --command "DELETE FROM ai_requests WHERE usage_key = 'rc:ID'; DELETE FROM usage WHERE usage_key IN ('rc:ID', 'attempts:rc:ID'); DELETE FROM entitlement_cache WHERE canonical_id = 'ID' OR app_user_id = 'ID'; DELETE FROM session_timestamps WHERE app_user_id = 'ID'; DELETE FROM push_tokens WHERE app_user_id = 'ID'"`.
  Las bolsas de créditos (`credit_pools`) no guardan el identificador de la persona (solo el número de
  transacción de la tienda); no las borres o esa compra volvería a dar sus créditos.
  Si vinculó sus compras con Apple o Google, lo normal es que lo haga él mismo en la app (Ajustes →
  «Eliminar cuenta vinculada»). A mano, con el `ID` de la cuenta:
  `npx wrangler d1 execute come-feliz --remote --command "DELETE FROM account_identities WHERE account_id IN (SELECT id FROM accounts WHERE app_user_id = 'ID'); DELETE FROM account_devices WHERE account_id IN (SELECT id FROM accounts WHERE app_user_id = 'ID'); DELETE FROM accounts WHERE app_user_id = 'ID'"`.
  Las filas de `device_revocations` (id de compras de la cuenta, huella de la clave del teléfono quitado y
  fecha; nunca nombres ni correos) **se conservan**: sin ellas, un teléfono quitado de una cuenta podría
  volver a usar sus compras. La política de privacidad lo dice. `entitlement_invalidations` solo guarda
  ids por dos horas y se borra sola.

---

## Para desarrolladores

```bash
cp .dev.vars.example .dev.vars          # claves locales (no se sube a git)
npm run db:migrate:local                # crea las tablas en la base de datos local
npm run dev                             # servidor local en http://localhost:8787
npm test                                # pruebas unitarias (vitest)
npm run typecheck                       # comprobación de tipos
npx wrangler deploy --dry-run --outdir /tmp/come-feliz-dry   # comprobar que empaqueta
```

Las pruebas de `test/quota.test.ts`, `test/credits.test.ts`, `test/idempotency.test.ts`,
`test/identity.test.ts`, `test/session.test.ts`, `test/account.test.ts`, `test/legacy.test.ts`, `test/limiter.test.ts`,
`test/coach-messages.test.ts` y `test/push.test.ts` ejecutan las rutas reales con el SQL real sobre SQLite (`node:sqlite`, ver
`test/helpers/d1.ts`) y un transporte falso para Claude, RevenueCat y Expo: no llaman a ninguna API externa.
Las sesiones de prueba se firman con claves Ed25519 reales (Web Crypto de Node, como en Workers);
`auth(id)` en `test/helpers/setup.ts` crea un token de sesión directamente para las demás pruebas.
`test/products.test.ts` usa la base de productos con su esquema real (`migrations-products/`), y
`test/products-build.test.ts`, el importador con archivos pequeños comprimidos como los del paquete.
`test/oidc.test.ts` y `test/account.test.ts` usan claves RSA generadas en la prueba y un JWKS falso
(`test/helpers/oidc.ts`): no llaman a Apple ni a Google.

Prueba manual con un Claude falso: pon `ANTHROPIC_BASE_URL=http://127.0.0.1:8788` en `.dev.vars` y
levanta en ese puerto un servidor que responda a `POST /v1/messages` con un mensaje de ejemplo.
**Solo para pruebas**: el Worker ignora esta variable si no apunta a `localhost`/`127.0.0.1`, y nunca
debe configurarse en producción.

Estructura:

- `src/index.ts` — rutas y manejo de errores.
- `src/routes/` — `session`, `analyze-photo`, `credits`, y los códigos antiguos y el panel (desactivados).
- `src/lib/session.ts` — sesiones: id derivado de la clave (o de la cuenta vinculada), firma Ed25519 (Web Crypto), anti-replay por clave y `Authorization: Bearer`.
- `src/routes/account.ts`, `src/lib/accounts.ts` — cuenta vinculada opcional (nonce, vincular, desvincular, eliminar).
- `src/lib/oidc.ts` — verificación de tokens de Apple y Google (RS256, JWKS en caché). `src/lib/appleRevoke.ts` — revocación opcional del token de Apple.
- `src/ai/` — llamada a Claude (SDK oficial `@anthropic-ai/sdk`), instrucciones y limpieza de la respuesta.
- `src/lib/revenuecat.ts` — comprobación de compras en RevenueCat (fácil de ajustar).
- `src/lib/credits.ts` — productos, bolsas de créditos por compra (`credit_pools`) y meses de Coach.
- `src/lib/idempotency.ts` — registro durable de cada análisis (estados, dueño, reservas y devoluciones);
  `src/lib/maintenance.ts` — tareas programadas; `src/routes/webhooks.ts` — webhook de RevenueCat;
  `src/ai/pricing.ts` — precios para el costo estimado de cada llamada.
- `src/lib/` — tokens firmados, códigos, fechas (hora de RD), límites.
- `src/pages/` — páginas públicas, el panel de mensajes `/panel` y el panel `/admin` (desactivado).
- `src/routes/coachMessages.ts`, `src/routes/panel.ts`, `src/lib/coachMessages.ts`, `src/lib/push.ts` —
  mensajes del coach: lo que pide la app, el API del panel y el envío de notificaciones por Expo.
- `migrations/` — esquema de la base de datos D1.
- `src/routes/products.ts`, `src/lib/barcode.ts` — productos de marca por código de barras (opcional).
  `migrations-products/` — esquema de su base aparte; `products/` — el importador del paquete de datos.

Detalles que completan `docs/API.md`:

- Si RevenueCat no responde, `/v1/analyze-photo` devuelve `502 { "error": "entitlement_error" }`.
- Cliente de Claude: timeout `CLAUDE_TIMEOUT_MS` (30 s) y sin reintentos automáticos (un reintento oculto
  podría cobrarse dos veces). RevenueCat: `AbortController` con `RC_TIMEOUT_MS` (8 s) por llamada y por
  petición, sin reintentos. La app debería esperar 50 s (hoy espera 40 s).
- Máquina de estados de los análisis (`pending → reserved → calling → done | failed | ambiguous`, con
  dueño `attempt_id` y devoluciones exactamente una vez): comentario inicial de `src/lib/idempotency.ts`
  y `docs/API.md` («Estados de un análisis y reintentos»). Pruebas: `test/attempts.test.ts`
  (20 peticiones con 3 créditos, misma clave concurrente, repetición de éxito y error, fallos después de
  reservar, fallo al guardar el resultado, TTL, respuesta perdida, devolución fallida, bolsa correcta,
  intento viejo y nuevo a la vez), `test/revenuecat-timeouts.test.ts`, `test/webhook.test.ts` y
  `test/maintenance.test.ts`. `test/helpers/d1.ts` permite simular fallos de D1 antes o después de
  escribir. La atomicidad de `batch()` en D1 real queda por comprobar en staging.
- Sesiones: el token es HMAC-SHA256 con `TOKEN_SECRET` sobre `"session." + payload` (el de coach firma el
  payload sin prefijo), así que un tipo de token nunca vale como el otro.
- Códigos antiguos (solo con `COACH_CODES_ENABLED = "true"`): tras **Liberar dispositivos**, los tokens
  de esos teléfonos dejan de valer; la firma del token es HMAC-SHA256 sobre el segmento base64url del
  payload (estilo JWT); `POST /admin/api/codes/:id/delete` borra un código con sus datos. Con los códigos
  desactivados, `/v1/redeem-code` y `/v1/code-status` responden `503 maintenance`.
