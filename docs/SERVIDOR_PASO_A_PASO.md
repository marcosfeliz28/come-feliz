# Servidor de Come Feliz, paso a paso (con Claude)

El servidor es un Worker de Cloudflare con una base de datos D1 (`server/`). Este documento reparte el
trabajo: **lo que solo puede hacer el dueño** (la cuenta y la llave son suyas) y **lo que hace Claude** desde
la sesión, con un permiso explícito antes de cada paso que crea o publica algo.

**Regla fija:** la llave de Cloudflare, la de Anthropic y la de RevenueCat **nunca se escriben en el chat**.
Van en la configuración del entorno de Claude o en el panel de Cloudflare.

## Estado (5 de octubre de 2026)

| Paso | Estado |
|---|---|
| Cuenta de Cloudflare | **Hecho** (dueño) |
| Llave guardada como «API credential» del entorno | **Hecho** (dueño). Claude nunca la vio |
| A. Comprobar la llave | **Hecho**: válida y activa; `wrangler whoami` entra en la cuenta |
| Subdominio `workers.dev` | **Hecho**: `marcosfeliz` (elegido por el dueño). El servidor quedará en `https://come-feliz-server.marcosfeliz.workers.dev` |
| B. Base D1 `come-feliz` | **Hecho**: región ENAM (este de Norteamérica), `database_id` en `server/wrangler.jsonc` |
| C. Migraciones 0001 a 0013 | **Hecho**: 13 aplicadas; 25 tablas, todas vacías |
| D. Publicar el Worker | **Hecho** con la palabra «despliega» del dueño: `https://come-feliz-server.marcosfeliz.workers.dev`, versión `e26992d8`, con los dos crons. Pesa 177 KB comprimido |
| E. Secretos | **Hecho**: `TOKEN_SECRET` y `PLANS_SIGNING_KEY`, generados sin mostrarlos. La clave pública está en `PLANS_PUBLIC_KEY` (`src/config.ts`) |
| F. Comprobar las páginas | **Pendiente**: la red del entorno de Claude bloquea `workers.dev`. Hace falta que el dueño añada `come-feliz-server.marcosfeliz.workers.dev` en *Network access* → *Custom*, o que abra las páginas desde su teléfono |
| G. Dirección anotada | **Hecho** en `PUBLICAR.md` (pasos 2 y 6) |
| Secretos del dueño en el panel | **Pendiente**: `ANTHROPIC_API_KEY` cuando se pruebe la foto con IA; RevenueCat y Apple, más adelante |


| Plan de Cloudflare | Qué da | Cuándo |
|---|---|---|
| Gratis | 100.000 peticiones al día y 10 ms de CPU por petición. D1: 5 millones de filas leídas y 100.000 escritas al día, 5 GB | Para montarlo y probarlo |
| Workers Paid | Mínimo 5 USD al mes por cuenta, con límites mucho más altos | Recomendado antes de publicar. Claude lo pedirá con tiempo; lo contrata el dueño |

Precios según la página de Cloudflare el 5 de octubre de 2026
([developers.cloudflare.com/workers/platform/pricing](https://developers.cloudflare.com/workers/platform/pricing/)).
Se confirman al contratar.

## Lo que hace el dueño (una vez, unos 15 minutos)

1. **Cuenta.** Crea la cuenta en [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) y
   confirma el correo.
2. **Subdominio.** En el panel, entra en **Workers y Pages** (Compute → Workers & Pages). Si pide elegir
   un subdominio `workers.dev`, elige uno corto (por ejemplo `comefeliz`). El servidor quedará en
   `https://come-feliz-server.<subdominio>.workers.dev`. El subdominio no es secreto: díselo a Claude.
3. **Llave (token) para Claude.**
   1. Arriba a la derecha: tu perfil → **My Profile** → **API Tokens** → **Create Token**.
   2. Plantilla **Edit Cloudflare Workers** → **Use template**.
   3. En *Permissions*, **+ Add more**: `Account` · `D1` · `Edit`.
   4. *Account Resources*: `Include` · tu cuenta. *Zone Resources*: `All zones`.
   5. Opcional: en *TTL*, una fecha de fin (la llave deja de servir ese día).
   6. **Continue to summary** → **Create Token**. Cópiala: Cloudflare la muestra una sola vez.
4. **Dársela a Claude sin escribirla en el chat.** En la app de Claude, el menú del entorno en la barra de
   título de la sesión → **Edit**:
   - **API credentials** → **Add credential**:
     - *Name*: `Cloudflare`.
     - *Allowed websites*: `api.cloudflare.com`.
     - *Custom headers*: `Authorization`, prefijo `Bearer`, y en *Value* pegas la llave.
     - **Connect**.

     Claude nunca ve la llave: el proxy del entorno la añade a cada petición a Cloudflare.
   - Si tu plan no muestra **API credentials**, hazlo así:
     1. En *Environment variables*, escribe `CLOUDFLARE_API_TOKEN=` seguido de la llave.
     2. En *Network access*, elige **Custom**, añade `api.cloudflare.com` y deja marcada
        «Also include default list of common package managers».
     3. Abre una sesión nueva.

     Por este camino la llave queda visible para quien use el entorno.
   - Para que Claude compruebe las páginas al final (opcional): en *Network access*, **Custom**, añade
     `*.workers.dev` y deja marcada la lista por defecto. Este cambio llega a la sesión abierta en un minuto.
5. Escribe a Claude: «listo».

## Si Claude trabaja en la computadora del dueño

Con la app de Claude para escritorio (pestaña **Code**, entorno **Local**) y el proyecto en una carpeta de la
computadora, los puntos 3 y 4 no hacen falta: Claude ejecuta `npx wrangler login`, se abre el navegador del
dueño, este pulsa **Allow** y `wrangler` queda conectado sin llave. Los pasos A a G siguen igual, con el mismo
permiso antes de publicar.

## Lo que hace Claude

Cada paso dice si crea algo. Ninguno toca datos de usuarios: todavía no hay.

| Paso | Qué | Crea o publica | Permiso |
|---|---|---|---|
| A | Comprobar la llave (`/user/tokens/verify`) y la cuenta (`wrangler whoami`) | No | El «listo» del dueño |
| B | Crear la base D1 `come-feliz` (gratis) y poner su `database_id` en `server/wrangler.jsonc` | Una base vacía | Sí |
| C | Crear las tablas: migraciones 0001 a 0013 (`wrangler d1 migrations apply come-feliz --remote`) | Tablas vacías | Sí |
| D | Publicar el Worker (`npx wrangler deploy`) | **Sí: el servidor queda en internet** | **Sí, con la palabra «despliega»** |
| E | Secretos que Claude genera sin mostrarlos: `TOKEN_SECRET` (`openssl rand -hex 32`) y `PLANS_SIGNING_KEY` (`node server/scripts/plans-signing-key.mjs`). La clave pública va a `PLANS_PUBLIC_KEY` en `src/config.ts` | Secretos en Cloudflare | Va con el paso D |
| F | Comprobar `/privacy`, `/terms`, `/support` y `/delete-account`, y que `/v1/plans/sync` responde `503 not_enabled` (la fase B sigue apagada) | No | — |
| G | Anotar la dirección en `docs/PUBLICAR.md` y en `EXPO_PUBLIC_API_URL` para EAS (paso 10 de `PUBLICAR.md`) | No | — |

Cómo llama Claude a `wrangler` con la llave del proxy:

```bash
cd server
export CLOUDFLARE_API_TOKEN=proxy-injected   # el proxy pone la llave real; la variable solo evita el inicio de sesión
export WRANGLER_SEND_METRICS=false           # sin estadísticas de uso hacia Cloudflare
npx wrangler whoami
```

Si `wrangler` no funciona así, Claude lo dice y usa la API de Cloudflare con `curl` para A, B y C. Para el paso D
puede hacer falta la variable `CLOUDFLARE_API_TOKEN` del camino alternativo del punto 4.

## Lo que pone el dueño en el panel de Cloudflare

Panel de Cloudflare → **Workers y Pages** → `come-feliz-server` → **Settings** → **Variables and Secrets** →
**Add** → tipo **Secret**:

| Secreto | Cuándo | De dónde sale |
|---|---|---|
| `ANTHROPIC_API_KEY` | Cuando se quiera probar la foto con IA | [console.anthropic.com](https://console.anthropic.com) → API Keys |
| `REVENUECAT_SECRET_KEY` y `REVENUECAT_WEBHOOK_SECRET` | Paso 4 de `PUBLICAR.md` | RevenueCat |
| `APPLE_TEAM_ID`, `APPLE_SIGNIN_KEY_ID`, `APPLE_SIGNIN_PRIVATE_KEY` | Paso 4.4 de `PUBLICAR.md` (O6) | Apple Developer |

`ADMIN_PASSWORD` no hace falta: el panel `/admin` está apagado (`COACH_CODES_ENABLED = "false"`).

## Lo que queda apagado

- `PLANS_ENABLED = "false"`: las rutas de retos y planes responden `503` hasta que se encienda la fase B
  (`docs/FASE_B.md`, «Lo que necesita el dueño antes de encenderla»).
- `CONTACT_EMAIL` = `marcos.feliz@gmail.com` (dueño, 5 de octubre de 2026): sale en los términos y en `/delete-account`.
