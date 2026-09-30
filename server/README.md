# Servidor de Come Feliz

Este es el "cerebro en la nube" de la app **Come Feliz**. Funciona en **Cloudflare Workers** (gratis
para empezar) y se encarga de:

- **Analizar fotos de comida** con Claude (la IA de Anthropic) para usuarios Plus y Coach.
- **Canjear y validar los códigos de coach** (`MF-XXXX-XXXX`).
- El **panel de administración** en `/admin`, para que Marcos cree y gestione los códigos desde el móvil.
- Las **páginas públicas** que piden Apple y Google: `/privacy`, `/terms` y `/support`
  (en español; en inglés añadiendo `?lang=en`).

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

Tienes que hacerlo cuatro veces:

| Nombre | De dónde sale |
|---|---|
| `ANTHROPIC_API_KEY` | [Anthropic Console](https://console.anthropic.com) → **API keys** → **Create Key**. Copia la clave (empieza con `sk-ant-`). En **Billing** añade crédito: sin crédito la foto con IA no funciona. |
| `REVENUECAT_SECRET_KEY` | RevenueCat → tu proyecto → **Project settings** → **API keys** → clave **secreta** (empieza con `sk_`). Si tienes que crear una nueva y te pregunta la versión de la API, elige **V1**. ¡No uses la clave pública de la app! |
| `TOKEN_SECRET` | Una cadena larga y aleatoria que tú inventas. Puedes generarla con `openssl rand -hex 32`. Sirve para firmar los códigos canjeados. **No la cambies después**: si la cambias, todos los clientes con código tendrán que volver a escribirlo. |
| `ADMIN_PASSWORD` | La contraseña del panel `/admin`. Usa otra cadena larga y aleatoria (por ejemplo, `openssl rand -hex 32`) y guárdala en tu gestor de contraseñas. |

Ejemplo:

```bash
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler secret put REVENUECAT_SECRET_KEY
npx wrangler secret put TOKEN_SECRET
npx wrangler secret put ADMIN_PASSWORD
```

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

## Cómo usar el panel `/admin`

1. Abre `https://come-feliz-server.<tu-subdominio>.workers.dev/admin` (funciona en el móvil;
   puedes añadirlo a la pantalla de inicio).
2. Escribe tu `ADMIN_PASSWORD`. Se recuerda solo mientras la pestaña esté abierta.
3. **Nuevo código**: escribe el nombre del cliente, elige la duración (1 a 12 meses), el máximo de
   dispositivos (1 a 5, normalmente 2) y, si quieres, una nota para ti.
4. Pulsa **Crear código**. Verás el código en grande con dos botones:
   - **Copiar**: lo copia para pegarlo donde quieras.
   - **Enviar por WhatsApp**: abre WhatsApp con un mensaje listo para tu cliente.
5. En la lista de **Códigos** puedes buscar por nombre y, en cada código:
   - **+1 mes**: alarga el código un mes (desde su vencimiento, o desde hoy si ya venció).
   - **Revocar**: lo desactiva de inmediato (por ejemplo, si el cliente dejó de pagar).
   - **Liberar dispositivos**: borra los teléfonos vinculados. Úsalo cuando el cliente cambie de
     teléfono; tendrá que volver a escribir el código.
   - **WhatsApp** / **Copiar**: para reenviar el código.
   - **Eliminar** (solo en códigos revocados o vencidos): lo borra para siempre, por ejemplo si el
     cliente pide que borres sus datos.

Cómo funcionan los códigos:

- El cliente lo escribe en la app → pestaña **Coach** → **«Tengo un código»**. No importan mayúsculas,
  espacios ni guiones.
- Vence al final del día (hora de República Dominicana) de la fecha indicada.
- Cada vez que el cliente abre la app con internet, la app consulta el servidor: así recibe las
  extensiones y las revocaciones.
- Por seguridad, cada conexión (IP) puede intentar canjear como máximo 20 códigos por hora, y el
  panel se bloquea hasta la hora siguiente tras 20 contraseñas incorrectas (usarlo con la contraseña
  correcta no cuenta).
- Recomendado: protege además `/admin` con **Cloudflare Access** (Cloudflare → Zero Trust → Access →
  Applications → añade la ruta `/admin*` de tu Worker y permite solo tu correo). Así, aunque alguien
  adivinara la contraseña, no podría ni ver el panel.

---

## Cambiar el modelo de IA o el límite diario

Estos valores están en `wrangler.jsonc`, en la sección `"vars"`. Cámbialos y vuelve a publicar con
`npx wrangler deploy`.

| Variable | Qué hace | Valor actual |
|---|---|---|
| `CLAUDE_MODEL` | Modelo de Claude que analiza las fotos. | `claude-opus-5-5` |
| `CLAUDE_EFFORT` | Cuánto "piensa" el modelo: `low`, `medium` o `high`. Más esfuerzo = más preciso, pero más lento y caro. | `medium` |
| `DAILY_PHOTO_LIMIT` | Fotos con IA por usuario y por día (día de República Dominicana). | `10` |
| `GLOBAL_DAILY_PHOTO_LIMIT` | Tope de fotos con IA por día para **todo** el servicio (todos los usuarios juntos). Al llegar, la app muestra que el servicio llegó a su límite de hoy. `0` = sin tope. Es tu freno de emergencia de gasto. | `300` |
| `WHATSAPP_NUMBER` | Número de soporte (solo dígitos, con código de país). | `18296101655` |
| `APP_NAME`, `COACH_NAME` | Nombres que aparecen en las páginas y en el mensaje de WhatsApp. | `Come Feliz`, `Marcos Feliz` |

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
suele estar entre 1.000 y 3.000 tokens de salida. Como estimación **aproximada**, con Opus 5.5 eso da
unos 3 a 7 centavos de dólar por foto; con Sonnet 5.5, más o menos la mitad; con Haiku 4.5, bastante
menos. Revisa el gasto real en Anthropic Console → **Usage**. Cambiar a un modelo más barato reduce el
costo a cambio de algo de precisión: la decisión es tuya. El límite diario (`DAILY_PHOTO_LIMIT`)
y el tope global (`GLOBAL_DAILY_PHOTO_LIMIT`) sirven para controlar el gasto: con 300 fotos al día
como máximo, el peor caso con Opus 5.5 ronda los 10–20 dólares al día. El plan gratuito de
Cloudflare suele bastar para empezar.

Cómo se cuentan las fotos:

- El cupo se reserva **antes** de llamar a Claude, así que ni muchas peticiones a la vez pueden pasarse
  del límite.
- Si Claude falla sin cobrar nada (error de Anthropic o de conexión), la foto se devuelve al cupo. Si
  Claude respondió (aunque la respuesta no sirviera) o tardó más de 60 segundos, la foto cuenta,
  porque Anthropic sí la cobra.
- Cada usuario tiene además un máximo de intentos al día (3 × `DAILY_PHOTO_LIMIT`), para que un
  teléfono que reintenta en bucle no genere gasto sin fin.
- Si la app reintenta la misma foto con la misma `Idempotency-Key`, el servidor devuelve el resultado
  guardado sin volver a llamar a Claude.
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
- Los tokens de cada análisis también se guardan 2–3 días en la tabla `ai_requests`:
  `npx wrangler d1 execute come-feliz --remote --command "SELECT model, SUM(input_tokens), SUM(output_tokens), COUNT(*) FROM ai_requests WHERE status = 'done' GROUP BY model"`

`max_tokens` (el máximo de tokens que Claude puede escribir por foto) está en 16000 por seguridad.
Cuando tengas unos días de datos reales, mira el `output_tokens` más alto en los registros: solo
entonces conviene bajarlo (dejando margen), porque si se queda corto la foto falla y cuenta igual.

---

## Mantenimiento

- **Ver errores en vivo**: `npx wrangler tail` (o en Cloudflare → Workers → come-feliz-server → Logs).
- **Copia de seguridad de la base de datos** (códigos y clientes):
  `npx wrangler d1 export come-feliz --remote --output respaldo.sql`
- Una tarea automática diaria borra los datos viejos: registros de análisis (2–3 días), intentos por IP
  (48–72 horas), caché de RevenueCat vencida y contadores de fotos (45 días).
- **Al actualizar el servidor** (por ejemplo, tras cambios en `migrations/`), aplica primero las
  migraciones nuevas y luego publica:
  `npx wrangler d1 migrations apply come-feliz --remote` y `npx wrangler deploy`.
- Para borrar los datos de un cliente que lo pida: en `/admin`, **revoca** su código y luego pulsa
  **Eliminar** (el botón aparece en los códigos revocados o vencidos). Se borran su nombre, la nota,
  los dispositivos, sus contadores y sus registros de análisis.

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

Las pruebas de `test/quota.test.ts`, `test/idempotency.test.ts`, `test/identity.test.ts` y
`test/limiter.test.ts` ejecutan las rutas reales con el SQL real sobre SQLite (`node:sqlite`, ver
`test/helpers/d1.ts`) y un transporte falso para Claude y RevenueCat: no llaman a ninguna API externa.

Prueba manual con un Claude falso: pon `ANTHROPIC_BASE_URL=http://127.0.0.1:8788` en `.dev.vars` y
levanta en ese puerto un servidor que responda a `POST /v1/messages` con un mensaje de ejemplo.
**Solo para pruebas**: el Worker ignora esta variable si no apunta a `localhost`/`127.0.0.1`, y nunca
debe configurarse en producción.

Estructura:

- `src/index.ts` — rutas y manejo de errores.
- `src/routes/` — `analyze-photo`, códigos de coach y API del panel.
- `src/ai/` — llamada a Claude (SDK oficial `@anthropic-ai/sdk`), instrucciones y limpieza de la respuesta.
- `src/lib/revenuecat.ts` — comprobación de compras en RevenueCat (fácil de ajustar).
- `src/lib/` — tokens firmados, códigos, fechas (hora de RD), límites.
- `src/pages/` — panel `/admin` y páginas públicas.
- `migrations/` — esquema de la base de datos D1.

Detalles que completan `docs/API.md`:

- `POST /admin/api/codes/:id/delete` borra un código con sus dispositivos y contadores (botón **Eliminar**).
- Si RevenueCat no responde, `/v1/analyze-photo` devuelve `502 { "error": "entitlement_error" }`.
- Cliente de Claude: timeout de 60 s y sin reintentos automáticos (un reintento oculto podría cobrarse dos veces).
- Tras **Liberar dispositivos**, los tokens de esos teléfonos dejan de valer
  (`/v1/code-status` → `{ "valid": false, "reason": "invalid" }`) y hay que volver a canjear el código.
- La firma del token es HMAC-SHA256 sobre el segmento base64url del payload (estilo JWT).
