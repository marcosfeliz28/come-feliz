# Despliegue del servidor y de la Central (7 de diciembre de 2026)

Plan preparado, **no ejecutado**. No se hizo ningún cambio en Cloudflare: ni deploy, ni migraciones, ni escrituras,
ni secretos. Toda la información de producción se obtuvo con lecturas (API GET y `SELECT` de solo lectura) el
7 de diciembre de 2026.

> **Actualización del 8 de diciembre de 2026 (L1-09).** Las migraciones pendientes en producción son ahora **seis:
> 0019 a 0024** (la 0023 trae el catálogo de diciembre, la 0024 el registro de la Central). La **0024 debe aplicarse
> antes del Worker**: el código nuevo escribe en `central_audit` al cambiar el estado de un plan, su coach, su versión o
> el cupo semanal, y sin esa tabla esas operaciones fallan. Se ensayaron las seis en una D1 local con datos sintéticos
> (`server/scripts/rehearse-migrations.mjs`); resultado y vuelta atrás en
> [ENSAYO-MIGRACIONES-2026-12-08.md](ENSAYO-MIGRACIONES-2026-12-08.md). Los commits y la versión a desplegar de abajo
> son los del 7 de diciembre: el día del despliegue hay que usar la candidata aprobada en ese momento.

- **Código a desplegar:** rama `wt/cand13`, commit `2212a1c4` (worktree `/home/user/wt/cand11`, que tiene ese mismo
  commit; `wt/cand11` y `wt/cand13` apuntan al mismo commit).
  **Ojo:** ese commit **no está en ninguna rama remota** (`git branch -r --contains 2212a1c4` sale vacío). Hay que
  desplegar desde ese worktree en esta máquina, o subir antes la rama si se va a desplegar desde otra PC.
- **Servidor:** Worker `come-feliz-server`, URL `https://come-feliz-server.marcosfeliz.workers.dev` (sin dominios
  propios), base D1 `come-feliz`.
- **Central:** `coach-app/` («Central de Marcos», Electron, Windows).

---

## 1. Lo que dice el repositorio

### 1.1 Migraciones D1 (`server/migrations`)

| # | Archivo | En producción |
|---|---|---|
| 0001–0018 | `0001_init` … `0018_plan_intakes` | Aplicadas (la 0018 el 24-nov-2026 16:05 UTC) |
| 0019 | `0019_chat_pdf.sql` | **PENDIENTE** |
| 0020 | `0020_plan_pdf_two_coaches.sql` | **PENDIENTE** |
| 0021 | `0021_plan_versions.sql` | **PENDIENTE** |
| 0022 | `0022_checkin_photos.sql` | **PENDIENTE** |
| 0023 | `0023_services_catalog.sql` | **PENDIENTE** (añadida al plan el 8-dic) |
| 0024 | `0024_central_audit.sql` | **PENDIENTE** (añadida al plan el 8-dic; antes del Worker) |

**Diferencia con lo esperado:** no son tres migraciones nuevas sino **cuatro**. La 0019 (PDF en el chat) tampoco
está en producción. Producción no corre candidata-10: corre la versión del 24 de noviembre, anterior a la 0019.

Qué hace cada una:

- **0019** — Reconstruye `chat_messages` para aceptar `kind = 'pdf'`: crea `chat_messages_new`, copia todas las filas
  (conserva `seq`), **`DROP TABLE chat_messages`**, renombra y recrea los índices. Crea `chat_files` y
  `chat_file_parts`. **Es la única destructiva** (ver §3.1).
- **0020** — `ALTER TABLE chat_files ADD COLUMN plan_id TEXT` + índice; `ALTER TABLE plan_services ADD COLUMN coach TEXT`.
  Solo añade.
- **0021** — `ALTER TABLE coach_plans ADD COLUMN version INTEGER NOT NULL DEFAULT 1`; crea `coach_plan_versions` +
  índice. Solo añade.
- **0022** — `ALTER TABLE chat_files ADD COLUMN sender TEXT NOT NULL DEFAULT 'coach' CHECK (...)` + índice. Solo añade.
- **0023** — `ALTER TABLE plan_services ADD COLUMN renewal_of TEXT` + índice; crea `tool_purchases`, `coach_settings`
  (el cupo semanal) y `plan_slot_holds` (la reserva de cupo antes de pagar). Solo añade.
- **0024** — crea `central_audit` (registro de lo que hace la Central: estado, coach, versión del plan y cupo
  semanal), dos índices y el trigger `central_audit_insert_only`, que rechaza cualquier `UPDATE`. Solo añade.

Dependencias: 0020 y 0022 alteran `chat_files`, que crea la 0019. Deben ir en orden; `wrangler d1 migrations apply`
lo hace así.

### 1.2 Configuración (`server/wrangler.jsonc`)

- **Nombre del Worker:** `come-feliz-server` · `main`: `src/index.ts` · `compatibility_date`: `2026-09-25` · sin
  `compatibility_flags` · `observability` activada.
- **D1:** binding `DB` → `come-feliz` (`d9d9d303-c88f-4402-ba2f-ae7c7eecaf4f`), `migrations_dir: "migrations"`.
  El binding `PRODUCTS` (`come-feliz-productos`) sigue **comentado** (opcional; sin él `/v1/products/:code` responde 503).
- **R2:** **ninguno.** El código no usa R2 en ningún sitio (ni `R2Bucket` ni bindings R2 en `src/env.ts`). Los PDF y las
  fotos de check-in se guardan cifrados en D1 (`chat_files` / `chat_file_parts`), en partes de ≤530 000 caracteres.
  **No hay que crear ningún bucket.**
- **Crons:** `17 8 * * *` (limpieza diaria + reconciliación) y `*/10 * * * *` (reconciliación). Sin cambios respecto a
  producción.
- **Variables (`vars`), solo nombres:** `CLAUDE_MODEL`, `CLAUDE_EFFORT`, `CLAUDE_MAX_TOKENS`, `CLAUDE_TIMEOUT_MS`,
  `RC_TIMEOUT_MS`, `DAILY_PHOTO_LIMIT`, `GLOBAL_DAILY_PHOTO_LIMIT`, `SANDBOX_DAILY_PHOTO_LIMIT`,
  `SANDBOX_USER_DAILY_PHOTO_LIMIT`, `FAILED_PHOTOS_PER_USER_PER_DAY`, `PARALLEL_PHOTOS_PER_USER`,
  `PLUS_INCLUDED_PHOTOS`, `PACK_PHOTOS`, `COACH_MONTH_PHOTOS`, `COACH_MONTH_DAYS`, `COACH_CODES_ENABLED`,
  `COACH_MESSAGES_ENABLED`, `WHATSAPP_NUMBER`, `CONTACT_EMAIL`, `PLANS_ENABLED`, `CHAT_ENABLED`,
  `COACH_APP_PUBLIC_KEY`, `COACH_BOX_KEY`, `APP_NAME`, `COACH_NAME`, `APPLE_BUNDLE_ID`, `GOOGLE_CLIENT_IDS`,
  `SESSIONS_PER_IP_PER_HOUR`, `SESSIONS_PER_DEVICE_PER_HOUR`, `RC_LOOKUPS_PER_IP_PER_HOUR`,
  `ACCOUNT_REQUESTS_PER_IP_PER_HOUR`. Son **las mismas 31** que tiene hoy el Worker en producción, con los mismos valores.
- **Interruptores que importan para este despliegue** (en el repo y en producción, iguales):
  `CHAT_ENABLED = "false"`, `PLANS_ENABLED = "false"`, `COACH_APP_PUBLIC_KEY = ""`, `COACH_BOX_KEY = ""`.
  `ASSISTANT_ENABLED` no está definida (= apagado).
- **Secretos que el código lee** (`src/env.ts`):
  - necesarios para fotos con IA y créditos: `TOKEN_SECRET`, `ANTHROPIC_API_KEY`, `REVENUECAT_SECRET_KEY`;
  - webhook de RevenueCat: `REVENUECAT_WEBHOOK_SECRET`;
  - retos y planes: `PLANS_SIGNING_KEY`;
  - opcionales: `ADMIN_PASSWORD` (solo con `COACH_MESSAGES_ENABLED`/`COACH_CODES_ENABLED`), `EXPO_ACCESS_TOKEN`,
    `APPLE_TEAM_ID`, `APPLE_SIGNIN_KEY_ID`, `APPLE_SIGNIN_PRIVATE_KEY`, `ANTHROPIC_BASE_URL`.
  - **Este despliegue no añade ningún secreto ni variable nueva.**

### 1.3 Rutas nuevas respecto a producción

Comparando las rutas del código nuevo con las del bundle desplegado hoy (versión 12):

| Ruta | Viene de | Con la configuración actual responde |
|---|---|---|
| `POST /v1/chat/file` | 0019 | 503 `not_enabled` |
| `POST /v1/coach-app/file-part` | 0019 | 503 `not_enabled` |
| `POST /v1/chat/plan-file` | 0020 (PDF del plan) | 503 `not_enabled` |
| `POST /v1/coach-app/service-coach` | 0020 (dos coaches) | 503 `not_enabled` (depende de `PLANS_ENABLED`) |
| `POST /v1/chat/plan-versions`, `POST /v1/chat/plan-version` | 0021 | 503 `not_enabled` |
| `POST /v1/coach-app/plan-version` | 0021 | 503 `not_enabled` |
| `POST /v1/chat/photo-part`, `POST /v1/coach-app/photo-part` | 0022 | 503 `not_enabled` |
| `POST /v1/coach-app/assistant/{draft,summary,classify}` | asistente | 503 `not_enabled` (`ASSISTANT_ENABLED` sin definir) |

Todas comprueban el interruptor **antes** de leer la sesión o tocar la base (verificado handler por handler: las de
chat llaman primero a `enabledOrFail`, `service-coach` a la de planes y las del asistente a `assistantEnabled`). No se quitó ninguna ruta.
Cambios en rutas existentes (aditivos, salvo un caso más estricto: `plan-put` responde 409 `id_in_use` si se reutiliza
el id de un plan con otro `serviceId`): `/v1/chat/info` añade `coach: {id, name}`; `/v1/coach-app/services`
añade `coach` y `locale`; las vistas de `/v1/plans/*` añaden `coach` **fuera** de la firma; `plan-list` /
`/v1/chat/plans` añaden `version`. La limpieza diaria (`cleanup`) ahora borra en `chat_files` usando `sender` y
`plan_id`, y el borrado de cuenta borra `coach_plan_versions`: **el Worker nuevo necesita 0019–0024 aplicadas** (el
cupo usa `coach_settings` y `plan_slot_holds` de la 0023; los cambios de la Central escriben en `central_audit`, 0024).

---

## 2. Lo que hay en Cloudflare (solo lectura)

Cuenta `875b3a7f9fedd9dc99ac6fe723ad8dd5` (usuario del propietario). Lecturas hechas con el conector de Cloudflare.

- **Worker:** `come-feliz-server`, creado el 5-oct-2026, modificado el 24-nov-2026 16:06 UTC.
- **Despliegue activo:** `e3251523-bcfc-45a4-9d85-2b8d11853b5d` (24-nov-2026 16:06 UTC, wrangler) →
  **versión `7f833246-2ed7-44c5-9b18-41a796b5067f` (nº 12) al 100 %**.
  Anterior: versión `cdea26a7-ad57-444b-812c-0f8f337d1d84` (nº 11, 10-nov).
- **Commit del bundle en producción:** no identificado (no hay etiqueta ni anotación). Por su contenido es anterior
  a la 0019: no tiene `/v1/chat/file`, ni `chat_files`, ni `coach_plan_versions`.
- **Bindings en producción:** `DB` (D1 `d9d9d303-…`), las 31 variables de texto de §1.2 y 2 secretos. Sin R2, KV ni
  servicios.
- **Crons en producción:** `*/10 * * * *` y `17 8 * * *` (iguales al repo).
- **R2:** la API responde `10042 "Please enable R2 through the Cloudflare Dashboard"`: R2 **no está activado** en la
  cuenta. No es un permiso que falte, y no hace falta: el código no usa R2.
- **D1 `come-feliz`** (`d9d9d303-c88f-4402-ba2f-ae7c7eecaf4f`, región ENAM): `d1_migrations` tiene 18 filas (0001–0018).
  No existen `chat_files`, `chat_file_parts` ni `coach_plan_versions`; `plan_services` no tiene `coach`;
  `coach_plans` no tiene `version`; el `CHECK` de `chat_messages.kind` es `('text', 'audio')`.
- **Datos en producción (recuento del 7-dic, 15 de 31 tablas):** `chat_messages` 0, `coach_plans` 0, `plan_services` 0,
  `accounts` 0, `usage` 0, `ai_requests` 0, `ai_calls` 0, `session_timestamps` 0, `push_tokens` 0,
  `revenuecat_events` 0, `credit_pools` 0, `plan_purchases` 0, `content_templates` 0, `chat_keys` 0, `codes` 0;
  `coach_app_state` 1 fila (estado de la Central). **No hay usuarios ni compras reales todavía**; el resto de tablas
  no se contó una por una.

### Secretos: presentes vs. necesarios

| Secreto | En producción | Comentario |
|---|---|---|
| `TOKEN_SECRET` | Sí | |
| `PLANS_SIGNING_KEY` | Sí | |
| `ANTHROPIC_API_KEY` | **No** | Sin él no funcionan las fotos con IA (ya pasa hoy) |
| `REVENUECAT_SECRET_KEY` | **No** | Sin él no funcionan créditos/compras (ya pasa hoy) |
| `REVENUECAT_WEBHOOK_SECRET` | **No** | `/v1/webhooks/revenuecat` responde 503 (ya pasa hoy) |
| `ADMIN_PASSWORD`, `EXPO_ACCESS_TOKEN`, `APPLE_*` | No | Opcionales |

Esto **no lo causa ni lo bloquea este despliegue** (ya era así), pero hay que resolverlo antes de abrir la app al
público.

### Wrangler en este entorno

`npx wrangler` 4.144.0 está instalado en `server/node_modules`, pero `npx wrangler whoami` dice
**«You are not authenticated»**: no hay `wrangler login` ni `CLOUDFLARE_API_TOKEN`. Quien despliegue necesita
`npx wrangler login` (o un token con permisos Workers Scripts: Edit y D1: Edit) en la máquina desde la que lo haga.

---

## 3. Compatibilidad

### 3.1 ¿Las migraciones solo añaden?

- 0020, 0021, 0022, 0023 y 0024: **solo añaden** columnas (con `DEFAULT` o nulas), tablas e índices. Nada se altera ni se borra.
- **0019 es destructiva en la forma**: hace `DROP TABLE chat_messages` después de copiar sus filas a la tabla nueva. En
  D1 cada migración corre en una transacción, así que si falla a mitad no se aplica. Hoy `chat_messages` tiene **0
  filas**, así que el riesgo real es nulo; aun así se vuelve a contar justo antes (pre-check P6).
- Riesgo menor: si alguna `ALTER` fallara (columna ya existente por un cambio manual), `migrations apply` se detiene
  en esa migración y deja aplicadas las anteriores. Se verificó que hoy no existe ninguna de esas columnas ni tablas.

### 3.2 ¿Las apps del teléfono antiguas funcionan con el Worker nuevo?

- **candidata-10 (`210a476d`):** sí. Entre candidata-10 y `2212a1c4` el servidor solo **añade** rutas y campos en
  respuestas; no cambia validaciones de peticiones existentes. El campo `coach` en `/v1/plans/*` va fuera del texto
  firmado precisamente para que las apps instaladas no rechacen la firma.
- **App de las tiendas:** no hay ninguna versión en producción con usuarios (base vacía, productos aún no en tiendas).
  No hay nada que romper.
- Además, chat y planes siguen apagados (`CHAT_ENABLED`/`PLANS_ENABLED = false`): las rutas afectadas responden
  503 `not_enabled` igual que antes.

### 3.3 Central nueva ↔ Worker viejo, y viceversa

- **Central nueva + Worker viejo:** **no** sirve. Llama a `/v1/coach-app/plan-version`, `service-coach`,
  `photo-part` y `file-part`, que el Worker viejo no tiene (404).
- **Central vieja + Worker nuevo:** sí; las respuestas solo añaden campos.
- **Worker viejo sobre el esquema nuevo (caso de rollback de código):** sí. El bundle de la versión 12 inserta en
  `chat_messages`, `coach_plans` y `plan_services` con **lista explícita de columnas** (las columnas nuevas tienen
  `DEFAULT` o aceptan NULL); su `SELECT * FROM plan_services` solo recibe una columna más. No conoce `chat_files`,
  así que su limpieza no la toca.
- **Worker nuevo sobre el esquema viejo:** **no**. La limpieza diaria y el borrado de cuenta fallarían
  (`no such table: chat_files` / `coach_plan_versions`, `no such column: sender`), y sin 0023/0024 también el cupo
  semanal (`coach_settings`, `plan_slot_holds`) y los cambios de la Central (`central_audit`).
- **Hoy ninguna Central puede conectarse a producción:** `COACH_APP_PUBLIC_KEY` y `COACH_BOX_KEY` están vacías y
  `CHAT_ENABLED` está apagado. Este despliegue publica las funciones **apagadas**. Encenderlas (poner las dos llaves
  que muestra la Central y `CHAT_ENABLED`/`PLANS_ENABLED = "true"`) es un cambio de configuración aparte, decisión del
  propietario, fuera de este plan.

**Orden obligatorio: 1) migraciones → 2) Worker → 3) Central.**

---

## 4. Lista de pasos

Todo desde una terminal autenticada en Cloudflare. Directorio: `/home/user/wt/cand11/server` (o una copia limpia del
commit `2212a1c4`). Sin `--env`: `wrangler.jsonc` no define entornos; el Worker de producción es el de nivel superior.

```bash
cd /home/user/wt/cand11/server
export DB=come-feliz
export URL=https://come-feliz-server.marcosfeliz.workers.dev
```

### Pre-checks

- **P1. Commit correcto y árbol limpio:**
  `git rev-parse HEAD` → `2212a1c445d075078fbc488260a1ec16ab3d9d3e`; `git status --short` → vacío.
- **P2. Sesión de Cloudflare:** `npx wrangler whoami` → la cuenta `875b3a7f9fedd9dc99ac6fe723ad8dd5`. Si dice
  «not authenticated»: `npx wrangler login`.
- **P3. Pruebas y tipos:** `npm ci && npm run typecheck && npm test`.
- **P4. Empaquetado sin publicar:** `npx wrangler deploy --dry-run --outdir /tmp/come-feliz-dry`.
- **P5. Estado actual (anotar):**
  `npx wrangler deployments list` → la versión activa debe ser `7f833246-2ed7-44c5-9b18-41a796b5067f`.
  `npx wrangler d1 migrations list $DB --remote` → debe listar exactamente 0019, 0020, 0021, 0022, 0023 y 0024 como
  pendientes.
  `npx wrangler secret list` → `PLANS_SIGNING_KEY`, `TOKEN_SECRET` (y los que se hayan añadido después).
- **P6. 0019 sigue sin riesgo:**
  `npx wrangler d1 execute $DB --remote --command "SELECT count(*) AS n FROM chat_messages"` → `0`. Si ya no es 0,
  la migración igual conserva las filas, pero hay que tener el respaldo de B1 sí o sí.
- **P7. Ventana:** evitar los minutos :00/:10/:20… (cron de reconciliación) y las 08:17 UTC (limpieza diaria).

### Respaldo

- **B1. Exportar la base** (la base está casi vacía; la exportación bloquea la base unos segundos):
  `npx wrangler d1 export $DB --remote --output respaldo-come-feliz-2026-12-07-predeploy.sql`
  Guardar el archivo fuera del repositorio.
- **B2. Marcador de Time Travel justo antes de migrar (anotarlo):**
  `npx wrangler d1 time-travel info $DB --json`
  Copiar el `bookmark` (y la hora UTC). Es el punto al que volver si algo sale mal en la migración.

### Migraciones

`wrangler d1 migrations apply` **no permite aplicar un solo archivo**: aplica todas las pendientes en orden, cada una
en su propia transacción, y se detiene en la primera que falle (las anteriores quedan aplicadas). No usar
`d1 execute --file` para aplicarlas una a una: se saltaría la tabla `d1_migrations` y luego `migrations apply`
intentaría repetirlas.

- **M1.** `npx wrangler d1 migrations apply $DB --remote` → confirmar con «y». Debe mostrar 0019, 0020, 0021, 0022,
  0023 y 0024 con ✅.
- **M2. Verificar una por una:**
  - 0019: `npx wrangler d1 execute $DB --remote --command "SELECT sql FROM sqlite_master WHERE name IN ('chat_messages','chat_files','chat_file_parts')"`
    → `chat_messages` con `CHECK (kind IN ('text', 'audio', 'pdf'))`, y existen `chat_files` y `chat_file_parts`.
  - 0020: `npx wrangler d1 execute $DB --remote --command "SELECT name FROM pragma_table_info('plan_services') WHERE name='coach' UNION ALL SELECT name FROM pragma_table_info('chat_files') WHERE name='plan_id'"`
    → `coach`, `plan_id`.
  - 0021: `npx wrangler d1 execute $DB --remote --command "SELECT name FROM pragma_table_info('coach_plans') WHERE name='version' UNION ALL SELECT name FROM sqlite_master WHERE name='coach_plan_versions'"`
    → `version`, `coach_plan_versions`.
  - 0022: `npx wrangler d1 execute $DB --remote --command "SELECT name, dflt_value FROM pragma_table_info('chat_files') WHERE name='sender'"`
    → `sender`, `'coach'`.
  - 0023: `npx wrangler d1 execute $DB --remote --command "SELECT name FROM sqlite_master WHERE name IN ('tool_purchases','coach_settings','plan_slot_holds') UNION ALL SELECT name FROM pragma_table_info('plan_services') WHERE name='renewal_of'"`
    → `tool_purchases`, `coach_settings`, `plan_slot_holds`, `renewal_of`.
  - 0024: `npx wrangler d1 execute $DB --remote --command "SELECT type, name FROM sqlite_master WHERE name IN ('central_audit','central_audit_insert_only')"`
    → la tabla `central_audit` y el trigger `central_audit_insert_only`.
  - `npx wrangler d1 migrations list $DB --remote` → «No migrations to apply».
- Entre M1 y W1 el Worker viejo sigue sirviendo sobre el esquema nuevo, lo cual es compatible (§3.3).

### Deploy del Worker

- **W1.** Desde `/home/user/wt/cand11/server`: `npx wrangler deploy`
  (equivale a `npm run deploy`, que hace `migrations apply` + `deploy`; tras M1 la parte de migraciones no hace nada).
  Anotar el **nuevo Version ID** que imprime.
- **W2.** `npx wrangler deployments list` → la nueva versión al 100 %.
  Confirmar en la salida del deploy: binding `DB` → `come-feliz`, crons `17 8 * * *` y `*/10 * * * *`, sin R2.
- **W3.** Vigilar errores unos minutos: `npx wrangler tail --format pretty` (pasar al menos un `*/10`, el cron de
  reconciliación).
- **W4. Al día siguiente (después de las 08:17 UTC):** con chat y planes apagados, el único código que usa el esquema
  nuevo es la limpieza diaria (`chat_files.sender`, `plan_id`). Revisar en Cloudflare → Workers → come-feliz-server →
  Logs que el evento programado `17 8 * * *` terminó sin errores (`no such table` / `no such column` = falta una
  migración).

### Pruebas de humo (no crean datos)

Ninguna de estas peticiones escribe en la base: `/health` y las páginas legales no tocan D1, y las rutas de chat y
planes responden 503 antes de leer la sesión o tocar la base.

```bash
curl -sS "$URL/health"                                          # → {"ok":true}
curl -sS -o /dev/null -w '%{http_code}\n' "$URL/privacy"        # → 200
curl -sS -o /dev/null -w '%{http_code}\n' "$URL/terms"          # → 200
curl -sS -o /dev/null -w '%{http_code}\n' "$URL/support"        # → 200
curl -sS -o /dev/null -w '%{http_code}\n' "$URL/"               # → 302 (a /support)
# Ruta NUEVA: antes 404 {"error":"not_found"}, ahora 503 {"error":"not_enabled"} = el código nuevo está activo
curl -sS -X POST "$URL/v1/coach-app/service-coach" -H 'content-type: application/json' -d '{}'
#   → {"error":"not_enabled","message":"Los retos y planes todavía no están disponibles."}  (HTTP 503)
curl -sS -X POST "$URL/v1/coach-app/plan-version" -H 'content-type: application/json' -d '{}'
#   → {"error":"not_enabled",...} (HTTP 503)
curl -sS -X POST "$URL/v1/chat/photo-part" -H 'content-type: application/json' -d '{}'
#   → {"error":"not_enabled",...} (HTTP 503)
# Ruta que no existe → 404 not_found
curl -sS -o /dev/null -w '%{http_code}\n' "$URL/v1/no-existe"   # → 404
```

No usar en las pruebas `/v1/session`, `/v1/products/:code`, `/v1/content/guide-template` ni `/v1/account/*`: anotan
contadores por IP o crean filas.

Si la app candidata-10 está instalada en un teléfono de prueba: abrirla y comprobar que arranca y que no muestra
errores de servidor.

### Central: build y distribución

Solo después de W1–W3. Según `coach-app/README.md`, en una PC con Windows (o con Wine para empaquetar `win32`):

```bash
cd coach-app            # del mismo commit 2212a1c4
npm ci
npm run typecheck
npm run package:win     # fabrica out/Central de Marcos-win32-x64 (sin fuses)
```

`npm run package:win:secure` (apaga los fuses de Electron) **fallará tal cual**: `@electron/fuses` no está en
`devDependencies`. Usarlo solo si el propietario decide instalarla antes
(`npm install --save-dev @electron/fuses`, que cambia `package.json`; mejor hacerlo en un commit aparte).

Sale `coach-app/out/Central de Marcos-win32-x64/`. Comprimir esa carpeta a mano (no hay script en el repo) como
`Central-de-Marcos-win64.zip` (nombre que usa el README) y entregarla a Marcos (y a Génesis si va a usarla). Instalar: descomprimir y abrir
`Central de Marcos.exe` (sin firma de código: Windows avisará «Windows protegió su PC»). La Central apunta por defecto
a `https://come-feliz-server.marcosfeliz.workers.dev`. Mientras `CHAT_ENABLED` siga en `false` y las llaves vacías,
la Central abre pero el servidor responde `not_enabled`.

### Rollback

| Problema | Qué hacer |
|---|---|
| Falla la migración (M1) | `migrations apply` deja aplicadas las anteriores y deshace la que falló. **No desplegar el Worker.** Si el estado queda a medias y no se puede seguir: Time Travel al marcador de B2. |
| Errores del Worker nuevo (W2–W3 o pruebas de humo) | **Solo rollback de código** (abajo). **No** hace falta tocar la base: el Worker viejo funciona sobre el esquema nuevo (§3.3). |
| Datos dañados después del deploy | Time Travel, pero sabiendo que rebobina **toda** la base, incluidos los datos escritos después del marcador. |

**Rollback de código** (vuelve a la versión 12, que estaba activa antes). Según la documentación de Cloudflare
(Workers → Rollbacks), un rollback solo se rechaza si la versión destino enlaza un bucket R2, KV o cola que ya no
existe, o si hubo un cambio de clases de Durable Objects; nada de eso aplica (la versión 12 solo enlaza la misma D1).
Cambiar el esquema de D1 no lo impide, pero **el rollback no toca la base**. Como no se sabe de qué commit salió la
versión 12, `wrangler rollback` es la única forma de volver a ese código:

```bash
npx wrangler rollback 7f833246-2ed7-44c5-9b18-41a796b5067f --message "rollback deploy 2026-12-07"
npx wrangler deployments list     # comprobar la versión 7f833246 al 100 %
curl -sS -X POST "$URL/v1/coach-app/service-coach" -d '{}'   # → otra vez 404 {"error":"not_found"}
```

Si se vuelve al Worker viejo, **no** distribuir la Central nueva (sus rutas nuevas darían 404).

**Restaurar la base con Time Travel** (solo justo después de una migración fallida, o ante daño de datos):

```bash
npx wrangler d1 time-travel restore come-feliz --bookmark=<BOOKMARK_DE_B2>
#   o por hora: --timestamp=<RFC3339 de B2>   (máximo 30 días atrás)
#   La salida trae un bookmark nuevo para deshacer la restauración: anotarlo.
```

Después de restaurar la base al estado previo a 0019, el Worker **tiene** que ser el viejo (versión `7f833246`):
el nuevo no funciona sin 0019–0024. Orden: primero `wrangler rollback`, luego `time-travel restore`.
Hoy la base está vacía, así que restaurar no pierde datos de usuarios; en cuanto haya usuarios, eso cambia.

El archivo de B1 es el último recurso (restaurarlo exige vaciar la base; preferir siempre Time Travel).

---

## 5. Resumen del orden

1. Pre-checks P1–P7 (incluye `wrangler login`).
2. Respaldo: B1 `d1 export` + B2 marcador de Time Travel.
3. Migraciones 0019 → 0020 → 0021 → 0022 → 0023 → 0024 con `d1 migrations apply --remote` y verificación M2
   (la 0024, siempre antes del Worker).
4. `npx wrangler deploy` desde `server/` (sin `--env`).
5. Pruebas de humo.
6. Build y entrega de la Central.
7. (Aparte, decisión del propietario) encender chat/planes y cargar los secretos que faltan.
