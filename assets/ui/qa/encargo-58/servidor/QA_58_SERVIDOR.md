# QA 58: seguridad del servidor (pruebas solo en local)

- **Rama probada:** `origin/claude/expo-calorie-counter-app-8ltevm` (commit `b76dc12a`), en la carpeta de trabajo `C:\Users\marco\cf-noche\e58\srv` (separada, sin commits).
- **Servidor:** `npx wrangler dev --local` en `http://127.0.0.1:8858`, con D1 local.
- **Secretos:** todos falsos y escritos en `server/.dev.vars`, que git ignora y no se subió. Apple, Google, RevenueCat y Anthropic quedaron vacíos a propósito, para que ninguna ruta pudiera llamar fuera del PC.
- **Migraciones:** el encargo habla de 0001–0024, pero la rama solo tiene **0001–0019**. Se aplicaron las 19 en local y todas dieron ✅. Las 0020–0024 no existen en esta rama.
- **Resultado:** 267 pruebas automáticas más 3 extra. **No hay hallazgos graves.** Lo de abajo son hallazgos medios o bajos y observaciones.

## Hallazgos (primero los más serios)

| # | Severidad | Ruta | Petición (resumida) | Respuesta | Código | Arreglo sugerido |
|---|---|---|---|---|---|---|
| 1 | medio | `/admin/api/*`, `/panel/api/*` | 100 contraseñas malas en una hora, desde 5 IP o más | Bloqueo global de 1 hora, **también para Marcos** (429 `too_many_attempts`). Comprobado en local el tope de 20 por IP: el 429 llega en el intento 19, porque ya había 2 fallos antes | `server/src/routes/admin.ts:16` y `:42` | Dejar al dueño una vía de entrada que no dependa del contador global (Cloudflare Access o una lista de IP permitidas para /panel) |
| 2 | bajo | `/v1/coach-app/*` (15 rutas) | 200 peticiones con firma basura | 200 × 401 `coach_unauthorized` y ningún 429. Antes de verificar la firma no hay tope: cada petición lee hasta 600 KB y hace una verificación Ed25519 | `server/src/routes/chat.ts:224-227` | Poner un `reserveAttempt` por IP antes de `verifyCoachRequest` |
| 3 | bajo (solo en local) | todos los topes por IP (`/v1/session`, cuenta, admin) | 150 firmas inválidas, cada una con una cabecera `CF-Connecting-IP` distinta | 150 × 401 y ningún 429. Con la misma IP el 429 llega cuando se pasa de 300 en la hora | `server/src/lib/http.ts:152` | En producción Cloudflare reescribe esa cabecera, así que no se puede explotar. Si falta, todos caen en la clave `"unknown"`; conviene no exponer el Worker fuera de Cloudflare |
| 4 | bajo | `/v1/analyze-photo` | Petición sin sesión | 503 `not_configured` antes de mirar la sesión, porque en local no hay `ANTHROPIC_API_KEY` | `server/src/routes/analyze.ts:149-155` | Ninguno. No se pudo probar la sesión ni el cuerpo de 2 MB porque eso habría llamado a Anthropic. El código lee la identidad antes del cuerpo |
| 5 | bajo / informativo | `wrangler.jsonc` | — | `CONTACT_EMAIL` (correo personal) y `WHATSAPP_NUMBER` están en el repositorio. Son públicos a propósito porque salen en los términos, no son secretos | `server/wrangler.jsonc` (vars) | Usar un correo de soporte en vez del personal |
| 6 | informativo | `/v1/coach-app/assistant/*` | Sin firma, firma de otra clave y firma basura | 503 `not_enabled`: la petición se rechaza antes de mirar la firma porque el asistente está apagado | `server/src/routes/assistant.ts:36-39` | Ninguno. Al encenderlo, la firma se comprueba con `coachRequest` |

**No se encontró:**
- Ninguna fuga de datos entre usuarios (IDOR).
- Ninguna inyección SQL.
- Ninguna caída por cuerpos grandes.
- Ningún CORS `*`.
- Ninguna traza de error ni SQL en las respuestas.
- Ninguna clave escrita en el código.

## Detalle por prueba

### 1. Sin sesión o con sesión falsa: todo rechazado
- **Rutas `/v1/*` con sesión (25 rutas):** sin `Authorization` dan 401 `session_required`, y con "Bearer basura" dan 401 `session_invalid`.
- **Tokens falsos:** también dan 401. Se probaron tres:
  - firmado con un secreto inventado,
  - sin firma (estilo `alg none`),
  - vencido (`session_expired`).
- **Paneles:** `/admin/api/codes` y `/panel/api/messages` sin contraseña dan 401.
- **Webhook de RevenueCat:** sin Bearer o con un Bearer incorrecto da 401.
- **`/v1/session`:** da 401 en estos tres casos:
  - firma de otra clave,
  - el teléfono C pide sesión con el id de A (`key_mismatch`),
  - se repite un cuerpo ya firmado (`replay`).

### 2. IDOR con dos usuarios falsos (A y B, cuentas y planes creados en el D1 local)
- **Chat:** A lista su chat y no ve el mensaje de B. Si A reutiliza el id de un mensaje de B recibe 409. Si A envía con la llave de B como remitente recibe 400 `wrong_sender`.
- **PDF:** B lee su propio PDF (200). Cuando A pide ese mismo PDF recibe **404**.
- **Planes:** `/v1/chat/plans` de A no muestra el plan de B.
- **Retos y planes:** en `/v1/plans/pause`, `resume`, `delete`, `activate` e `intake` con el serviceId de B, A recibe **404**. En `/v1/plans/events` el evento se rechaza (`bad_event`) y se comprobó en D1 que el servicio de B tiene 0 marcas.
- **Leídos:** `/v1/chat/read` de A no marca como leído el PDF de B (`read_at` sigue en null).
- **Dispositivos:** `/v1/account/devices` de A no lista el teléfono de B.
- **Por qué funciona:** todas las consultas filtran por el `sub` de la sesión, por ejemplo `getService(env.DB, caller.appUserId, id)` y `WHERE app_user_id = ?`.

### 3. Cuerpos enormes: con tope, sin caídas
- **Peticiones probadas:** JSON de 1, 10 y 50 MB contra `/v1/session`, `/v1/chat/send`, `/v1/plans/intake`, `/v1/coach-app/send`, `/v1/coach-app/template-put`, `/v1/webhooks/revenuecat` y `/v1/ai/report`.
- **Resultado:** todas dieron **413** `payload_too_large`.
- **Envío por trozos:** con 20 MB enviados por trozos (*chunked*), sin `Content-Length`, también dio 413, porque el lector corta el flujo a mitad.
- **Código:** `server/src/lib/http.ts:75-106`.
- **Estado del servidor:** siguió vivo (`/health` respondía 200) y no hubo ningún 500 en el registro.
- **Fallo de conexión aislado:** una sola petición posterior (`/v1/coach-app/threads` sin firma) recibió un `ECONNRESET` de la conexión reutilizada. Al repetirla dio 401 normal; no fue una caída.

### 4. Inyección SQL: sin efecto
- **Valores probados:** `' OR 1=1 --`, `"; DROP TABLE chat_messages; --`, `1; DELETE FROM accounts`, comillas Unicode, `UNION SELECT … push_tokens`, `\u0000'--`, emoji y valores codificados con %.
- **Campos probados:**
  - `appUserId`, el id, el tipo y los cursores del chat,
  - el id de archivo y el serviceId,
  - `client` del programa del coach (texto libre de hasta 128 caracteres),
  - `:code` de productos, `:id` de admin y el código de canje.
- **Resultado:** las respuestas fueron 400 o 404 y no se filtró ningún dato.
- **Comprobación en D1:** las tablas siguen intactas y las cuentas de prueba siguen ahí.
- **Panel:** el texto con inyecciones se guardó tal cual (201).
- **Lectura del código:** todas las `prepare()` usan `?` o `bind`. Las únicas interpolaciones son constantes:
  - `COLUMNS`, `OWNER`, `TARGETS_SQL` y `col`/`keySql` en `lib/idempotency.ts:285`,
  - las listas `IN (?,?,…)` que se generan con marcadores en `lib/planStore.ts:182`, `:243` y `:255`.

### 5. Límites de peticiones
| Ruta | Prueba | Resultado | Qué pretende el código |
|---|---|---|---|
| `/v1/session` | 200 sesiones del mismo teléfono | 30 × 200 y luego 429 desde la #31 | 30 por teléfono y hora (`lib/session.ts:236`) |
| `/v1/session` | 350 firmas inválidas desde una IP | 429 al pasar de 300 en la hora | 300 por IP y hora, 1000 por /48 y 3000 teléfonos nuevos en total |
| `/admin/api/codes` | 200 contraseñas malas | 429 desde la #19 (ya había 2 fallos antes) | 20 por IP y 100 en total por hora |
| `/v1/chat/send` | 200 mensajes de texto | 429 desde la #60 (ya había 1 mensaje antes) | 60 textos y 20 audios por hora |
| `/v1/chat/list` | 200 listados | todos 200 | 240 por hora (200 no llega al tope) |
| `/v1/coach-app/*` | 200 firmas inválidas | todos 401 y ningún 429 | 2000 por hora, pero solo **después** de la firma (hallazgo 2) |

En local los contadores viven en el D1 local, que se comporta igual que el de producción.

### 6. Rutas del programa del coach (Central): firma obligatoria
- **Rechazos en las 12 rutas activas:** sin firma, con la firma de otra clave Ed25519 o con una firma basura, todas dan 401 `coach_unauthorized`.
- **Firma válida:** da 200.
- **Ataques con una firma válida, todos con 401:**
  - repetir exactamente la misma petición (`coach_replay`),
  - usar la firma de `/threads` en `/plan-list`,
  - cambiar el cuerpo después de firmar (de cliente A a cliente B),
  - poner la hora 10 minutos atrás (`coach_clock`).
- **Ruta en mayúsculas:** da 404.
- **Qué cubre la firma:** la ruta, la hora y el SHA-256 del cuerpo exacto (`lib/chat.ts:93-116`). La hora solo puede avanzar (`lib/chat.ts:119-122`).

### 7. Otros puntos
- **CORS:** un OPTIONS desde `https://evil.example` da 405 sin `Access-Control-Allow-Origin`. Un POST con un Origin ajeno tampoco recibe ninguna cabecera CORS. No hay CORS `*` en ningún sitio, porque la app nativa no lo necesita.
- **Errores:** JSON roto, UTF-8 inválido, JSON de 1000 niveles, una ruta inexistente, un método no permitido y un `%` roto dan 400, 404 o 405 con un mensaje corto en español. No aparece traza, SQL ni ruta de archivo. Los errores no previstos devuelven 500 `internal_error`, y la traza solo va al registro (`src/index.ts:292`).
- **Cabeceras:** `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` y `Cache-Control: no-store` en el JSON.
- **Secretos en el código:** no se encontraron claves `sk-ant`, `sk_live`, contraseñas ni tokens. `TOKEN_SECRET` rechaza el valor de ejemplo y los que tienen menos de 32 caracteres (`env.ts:285-297`). `ADMIN_PASSWORD` exige al menos 16 caracteres.

## Tabla: ruta → prueba → resultado
| Ruta | Prueba | Resultado |
|---|---|---|
| 25 rutas `/v1/*` con sesión | sin sesión / basura / token falso / vencido | 401 ✅ |
| `/admin/api/*`, `/panel/api/*` | sin contraseña / 200 contraseñas malas | 401 y luego 429 ✅ (hallazgo 1) |
| `/v1/webhooks/revenuecat` | sin Bearer / Bearer malo / 50 MB | 401 / 413 ✅ |
| `/v1/session` | firma ajena, id ajeno, replay, 50 MB, chunked, inyección | 401 / 413 / 400 ✅ |
| `/v1/chat/*` | IDOR A↔B, 50 MB, inyección, 60 por hora | aislado / 413 / 400 / 429 ✅ |
| `/v1/plans/*` | IDOR con el serviceId de B, inyección, 50 MB | 404 / 400 / 413 ✅ |
| `/v1/account/devices` | A no ve los teléfonos de B | ✅ |
| `/v1/coach-app/*` | sin firma, firma ajena, replay, otra ruta, cuerpo cambiado, hora vieja | 401 ✅; sin tope antes de la firma (hallazgo 2) |
| `/v1/coach-app/assistant/*` | sin firma | 503 `not_enabled` (apagado) ℹ️ |
| `/v1/analyze-photo` | sin sesión | 503 (sin clave en local) ℹ️ |
| `/v1/products/:code`, `/admin/api/codes/:id/*`, `/v1/redeem-code` | inyección | 400 / 404 ✅ |
| `/health` y los errores | cabeceras, sin traza, sin CORS | ✅ |

## Archivos en `C:\Users\marco\cf-noche\e58\SRV\`
- `qa.mjs`: las 267 pruebas. Se niega a usar cualquier URL que no sea 127.0.0.1.
- `qa_extra.mjs`: la prueba de rotar la IP y el reintento.
- `gen_dev_vars.mjs`: genera el `.dev.vars` falso y las claves de prueba.
- `netmon.ps1`: registra cualquier conexión TCP no local de los procesos de esta carpeta (wrangler y workerd).
- Resultados: `results.json`, `qa_run.log`, `qa_extra.log`, `wrangler_dev.log` y `netmon.log`.
- `test_keys_LOCAL_ONLY.json`: clave Ed25519 de usar y tirar, solo para estas pruebas. No es de producción y se puede borrar.

## Confirmación: nada salió de este PC
- Todas las peticiones fueron a `http://127.0.0.1:8858`; los scripts se niegan a usar otra URL.
- No se usó `wrangler deploy`, `--remote` ni `login`. Cada `d1 execute` fue con `--local`.
- **wrangler** corrió sin métricas (`WRANGLER_SEND_METRICS=false`) y sin descargar `cf.json` (`CLOUDFLARE_CF_FETCH_ENABLED=false`). El registro de npm y el proxy apuntaban a 127.0.0.1:9, para que no pudiera buscar actualizaciones.
- `netmon.log` termina con `external_count=0`: ninguna conexión no local durante toda la sesión. Revisaba cada 300 ms, así que una conexión muy corta podría no verse. Aun así, todas las rutas que llaman fuera estaban desactivadas por configuración y no había tokens de push registrados.
- `wrangler dev` y sus procesos `workerd` quedaron detenidos.
