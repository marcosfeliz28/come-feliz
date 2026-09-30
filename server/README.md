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
| `TOKEN_SECRET` | Invéntala tú: una cadena larga y aleatoria, por ejemplo la que da `openssl rand -hex 32`. Firma las sesiones de la app; **sin ella no funcionan la foto con IA ni los créditos**. Si la cambias, las sesiones abiertas dejan de valer y la app pide otras sola (no se pierde nada). |

```bash
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler secret put REVENUECAT_SECRET_KEY
npx wrangler secret put TOKEN_SECRET
```

Solo si algún día reactivas los códigos antiguos y el panel `/admin` (`COACH_CODES_ENABLED = "true"`)
necesitarás también `ADMIN_PASSWORD` (la contraseña del panel).

> Si no tienes `openssl` (Windows), usa cualquier generador de contraseñas con 40 caracteres o más.

Si falta alguna clave, el servidor no se cae: responde `503 not_configured` en la función que la necesita.

### 7. Publica el servidor

```bash
npx wrangler deploy
```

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

Están desactivados: `/v1/redeem-code` y `/v1/code-status` responden `503` con el mensaje «El canje
de códigos se encuentra temporalmente en mantenimiento», `/admin` y `/admin/api/*` responden `404`, y la
cabecera `X-Coach-Token` se ignora. Para reactivarlos habría que poner
`COACH_CODES_ENABLED` en `"true"`, configurar `TOKEN_SECRET` y `ADMIN_PASSWORD`, publicar de nuevo y
volver a añadir la función a la app. Los códigos antiguos no usan créditos (solo el límite diario) ni
necesitan sesión.

---

## Cambiar el modelo de IA, los créditos o los límites

Estos valores están en `wrangler.jsonc`, en la sección `"vars"`. Cámbialos y vuelve a publicar con
`npx wrangler deploy`.

| Variable | Qué hace | Valor actual |
|---|---|---|
| `CLAUDE_MODEL` | Modelo de Claude que analiza las fotos. | `claude-opus-5-5` |
| `CLAUDE_EFFORT` | Cuánto "piensa" el modelo: `low`, `medium` o `high`. Más esfuerzo = más preciso, pero más lento y caro. | `medium` |
| `CLAUDE_MAX_TOKENS` | Máximo de tokens que Claude puede escribir por foto, contando lo que "piensa" (entre 1000 y 16000). Ver «Ver el consumo de tokens». | `2000` |
| `DAILY_PHOTO_LIMIT` | Tope anti-abuso de fotos con IA por usuario y por día (día de República Dominicana). Las fotos se pagan con créditos; esto solo frena usos anormales. | `30` |
| `GLOBAL_DAILY_PHOTO_LIMIT` | Tope de fotos con IA por día para **todo** el servicio (todos los usuarios juntos). Al llegar, la app muestra que el servicio llegó a su límite de hoy. `0` = sin tope. Es tu freno de emergencia de gasto. | `300` |
| `PLUS_INCLUDED_PHOTOS` | Créditos incluidos con Plus o Coach de compra única. | `150` |
| `PACK_PHOTOS` | Créditos por cada paquete `comefeliz_fotos_100`. | `100` |
| `COACH_MONTH_PHOTOS` | Créditos por cada mes de Coach `comefeliz_coach_1m`. | `60` |
| `COACH_MONTH_DAYS` | Días de Coach por cada `comefeliz_coach_1m`. | `30` |
| `COACH_CODES_ENABLED` | `"true"` reactiva los códigos antiguos `MF-XXXX` y el panel `/admin`. | `"false"` |
| `WHATSAPP_NUMBER` | Número de soporte (solo dígitos, con código de país). | `18296101655` |
| `APP_NAME`, `COACH_NAME` | Nombres que aparecen en las páginas públicas. | `Come Feliz`, `Marcos Feliz` |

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
- Si la app reintenta la misma foto con la misma `Idempotency-Key` (obligatoria), el servidor devuelve
  el resultado guardado sin volver a llamar a Claude.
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

## Mantenimiento

- **Ver errores en vivo**: `npx wrangler tail` (o en Cloudflare → Workers → come-feliz-server → Logs).
- **Copia de seguridad de la base de datos** (sobre todo las bolsas de créditos `credit_pools`):
  `npx wrangler d1 export come-feliz --remote --output respaldo.sql`
- Una tarea automática diaria borra los datos viejos: registros de análisis (2–3 días), intentos por IP
  (48–72 horas), caché de RevenueCat vencida, contadores de fotos (45 días) y la hora de la última
  sesión de cada teléfono (1–2 días).
- **Al actualizar el servidor** (por ejemplo, tras cambios en `migrations/`), aplica primero las
  migraciones nuevas y luego publica:
  `npx wrangler d1 migrations apply come-feliz --remote` y `npx wrangler deploy`.
  Wrangler aplica las pendientes en orden (`0002_hardening` → `0003_credits` → `0004_credit_pools` →
  `0005_sessions`). **Esta versión necesita `0005_sessions.sql` y el secreto `TOKEN_SECRET` antes del
  `deploy`**: sin la tabla `session_timestamps` nadie puede abrir sesión, y sin `TOKEN_SECRET` la foto
  con IA y los créditos responden `503`.
- **Esta versión cambia cómo se identifica la app**: las versiones anteriores de la app (que enviaban
  `X-App-User-Id`) dejan de poder usar la foto con IA y los créditos; hay que publicar la app nueva a la
  vez.
- **No borres la tabla `credit_pools`**: guarda cuántos créditos se gastaron de cada compra; sin ella,
  todos volverían a tener sus créditos completos.
- Si alguien pide borrar sus datos del servidor, necesitas su identificador de compras de RevenueCat
  (RevenueCat → Customers; en la app nueva empieza por `cf_`). Con él (`ID`) puedes borrar sus registros
  de análisis, contadores, caché y la hora de su última sesión:
  `npx wrangler d1 execute come-feliz --remote --command "DELETE FROM ai_requests WHERE usage_key = 'rc:ID'; DELETE FROM usage WHERE usage_key IN ('rc:ID', 'attempts:rc:ID'); DELETE FROM entitlement_cache WHERE canonical_id = 'ID' OR app_user_id = 'ID'; DELETE FROM session_timestamps WHERE app_user_id = 'ID'"`.
  Las bolsas de créditos (`credit_pools`) no guardan el identificador de la persona (solo el número de
  transacción de la tienda); no las borres o esa compra volvería a dar sus créditos.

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
`test/identity.test.ts`, `test/session.test.ts`, `test/legacy.test.ts` y `test/limiter.test.ts` ejecutan las rutas reales con el SQL real sobre SQLite (`node:sqlite`, ver
`test/helpers/d1.ts`) y un transporte falso para Claude y RevenueCat: no llaman a ninguna API externa.
Las sesiones de prueba se firman con claves Ed25519 reales (Web Crypto de Node, como en Workers);
`auth(id)` en `test/helpers/setup.ts` crea un token de sesión directamente para las demás pruebas.

Prueba manual con un Claude falso: pon `ANTHROPIC_BASE_URL=http://127.0.0.1:8788` en `.dev.vars` y
levanta en ese puerto un servidor que responda a `POST /v1/messages` con un mensaje de ejemplo.
**Solo para pruebas**: el Worker ignora esta variable si no apunta a `localhost`/`127.0.0.1`, y nunca
debe configurarse en producción.

Estructura:

- `src/index.ts` — rutas y manejo de errores.
- `src/routes/` — `session`, `analyze-photo`, `credits`, y los códigos antiguos y el panel (desactivados).
- `src/lib/session.ts` — sesiones: id derivado de la clave, firma Ed25519 (Web Crypto), anti-replay y `Authorization: Bearer`.
- `src/ai/` — llamada a Claude (SDK oficial `@anthropic-ai/sdk`), instrucciones y limpieza de la respuesta.
- `src/lib/revenuecat.ts` — comprobación de compras en RevenueCat (fácil de ajustar).
- `src/lib/credits.ts` — productos, bolsas de créditos por compra (`credit_pools`) y meses de Coach.
- `src/lib/` — tokens firmados, códigos, fechas (hora de RD), límites.
- `src/pages/` — páginas públicas y el panel `/admin` (desactivado).
- `migrations/` — esquema de la base de datos D1.

Detalles que completan `docs/API.md`:

- Si RevenueCat no responde, `/v1/analyze-photo` devuelve `502 { "error": "entitlement_error" }`.
- Cliente de Claude: timeout de 30 s y sin reintentos automáticos (un reintento oculto podría cobrarse dos
  veces). La app espera 40 s.
- Sesiones: el token es HMAC-SHA256 con `TOKEN_SECRET` sobre `"session." + payload` (el de coach firma el
  payload sin prefijo), así que un tipo de token nunca vale como el otro.
- Códigos antiguos (solo con `COACH_CODES_ENABLED = "true"`): tras **Liberar dispositivos**, los tokens
  de esos teléfonos dejan de valer; la firma del token es HMAC-SHA256 sobre el segmento base64url del
  payload (estilo JWT); `POST /admin/api/codes/:id/delete` borra un código con sus datos. Con los códigos
  desactivados, `/v1/redeem-code` y `/v1/code-status` responden `503 maintenance`.
