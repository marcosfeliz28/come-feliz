# QA 52 · Agente J: servidor en local (candidata-19)

## Resumen

- Copia propia: `C:\Users\marco\cf-noche\a52-J` (worktree en `wt/cand19`, commit c4723f06). Nada desplegado. Nada en `--remote`.
- Worker local con `npx wrangler dev --local` en 127.0.0.1:8799. Ya está parado.
- Migraciones 0001–0024 aplicadas a la D1 local `come-feliz`: las 24 con ✅. Ninguna falló.
- Unas 300 peticiones con curl. **Ningún error 500.** El registro del Worker no muestra ids, tokens ni datos de clientes.
- Suite del servidor: **1060 pruebas pasan, 4 saltadas.** Tuve que repetir 11 archivos con más tiempo, porque la PC estaba cargada (ver «Suite»).
- **Lo más grave:**
  1. La compra real no se puede probar en local. `/v1/plans/sync` responde 503 sin `REVENUECAT_SECRET_KEY`, y la URL de RevenueCat está fija en el código. No hay modo de prueba ni simulador. Las cuentas y los servicios los creé a mano en la D1 local.
  2. `/v1/plans/capacity` gasta el mismo cupo por hora («change», 30) que activar, pausar, reanudar, borrar y liberar. Si la app consulta mucho el cupo, el cliente se queda sin poder **activar o borrar su plan** durante una hora (429). Lo vi en la prueba.
  3. Validaciones menores: `chat/read` con `upTo` no válido responde 200. Un mensaje repetido (mismo id) gasta cupo de envío. Los 429 no traen `Retry-After`.
- Lo demás funciona como dice el código: cupo semanal, un solo plan a la vez, chat cifrado de punta a punta, límites de tamaño, archivos por partes y borrado.

## Preparación

- `npm ci` en `server/` (npm 12.2.0). npm bloqueó los scripts de instalación de `esbuild` y `workerd`. **No los aprobé.** No hacen falta: los binarios llegan como dependencias opcionales (`@esbuild/win32-x64` y `@cloudflare/workerd-windows-64/bin/workerd.exe`). `wrangler 4.144.0` y `workerd 2026-09-26` funcionan.
- `.dev.vars` (en .gitignore) con valores **inventados**: TOKEN_SECRET, PLANS_SIGNING_KEY, COACH_APP_PUBLIC_KEY, COACH_BOX_KEY, REVENUECAT_WEBHOOK_SECRET y ADMIN_PASSWORD. También `PLANS_ENABLED=true` y `CHAT_ENABLED=true`. Las llaves las generé en local con node:crypto. No hay claves de Anthropic ni de RevenueCat.
- Ayudante propio (en el scratchpad, fuera del repo): firma la sesión del teléfono (Ed25519) y las peticiones del programa del coach (`X-Coach-Timestamp` y `X-Coach-Signature`). También arma cajas cf-box-v1 falsas con la forma correcta. El servidor no las abre: solo revisa su forma.
- Ojo en Git Bash: convierte rutas como `/v1/...` en argumentos. Hace falta `MSYS_NO_PATHCONV=1`. Si no, la firma del coach falla con 401.
- Creado a mano en la D1 local (no se puede crear por HTTP sin Apple, Google ni RevenueCat):
  - filas en `accounts` y `account_devices` para los teléfonos A, B y C;
  - filas en `plan_purchases` y `plan_services` (plan_4, plan_8, plan_12 como renovación y reto guide_cut).

## 0. Sesión

| Petición | Respuesta |
|---|---|
| POST /v1/session firmado bien | 200 `{token, expiresAt}` |
| firma mala | 401 `session_invalid`, reason `signature` |
| hora de hace 10 min | 401 `session_invalid`, reason `timestamp` |
| `{}` | 400 `bad_request` |
| cuerpo que no es JSON | 400 «El cuerpo no es JSON válido.» |
| Bearer basura en /v1/plans/sync | 401 `session_invalid` |
| sin Bearer en /v1/chat/info | 401 `session_required` |
| GET /v1/session | 405 |
| /nope | 404 |

## 1. Compra de plan

Camino posible en local: cuenta (creada a mano) → compra y servicio (creados a mano) → formulario → el coach sube el plan → entregar → activar.

```
curl -X POST localhost:8799/v1/plans/capacity -H "authorization: Bearer …" -d '{"product":"plan_4"}'
```

| Paso | Respuesta |
|---|---|
| P1 capacity sin cuenta | 403 `account_required` |
| P2 sync sin cuenta | 403 `account_required` |
| P3 sync con cuenta, sin clave de RevenueCat | **503 `not_configured`** (no se puede leer ninguna compra) |
| P4 capacity `plan_999` | 400 «Producto no válido.» |
| P5 capacity de un reto | 200 `limited:false` (los retos no tienen cupo) |
| F1 intake sin llave del chat | 409 `key_required` |
| F2 chat/key con llave mala | 400 |
| F3 chat/key | 200 |
| F4 intake firmado con otra llave | 400 `wrong_sender` |
| F5 intake no cifrado para el coach | 400 `wrong_recipient` |
| F6 intake de un reto | 409 `not_a_plan` |
| F7 intake correcto | 200 `state: in_review` |
| F8 intake de un servicio que no existe | 404 |
| F9 intake de 60 001 caracteres / 60 000 | 400 / 200 (el tope exacto funciona) |
| F10 el coach entrega sin plan subido | 409 `plan_missing` |
| F11 el coach pide el estado `active` | 400 «Estado no válido.» |
| F12 coach-app/plan-put con serviceId | 200 `notified:false` (no hay token push) |
| F13 el coach entrega | 200 `state: delivered` |
| F14 activar con fecha 2020-01-01 | 400 `bad_start_date` |
| F15 activar hoy | 200 `active`, endDate +27 días, con `signature` |
| F16 activar otra vez | 409 `wrong_state` |
| D4 pausar / D6 reanudar | 200 / 200 |
| D7 pausar por segunda vez | 409 `cannot_pause` |
| D9 eventos: 1 válido, `day:999` y época vieja | 200: acepta 1, rechaza `bad_day` y `stale_epoch` |
| D9b mismos eventos otra vez | 200, idempotente |
| D9c B manda eventos al servicio de A | 200 `rejected: not_found` |
| D9d 201 eventos | 413 `too_many_events` |
| D10 `events` no es una lista | 400 |
| D11/D12 B pausa o activa el plan de A | 404 (no filtra que existe) |
| D13 serviceId `../x` | 400 |

Webhook de RevenueCat (sin clave de RevenueCat no llama afuera):

| Petición | Respuesta |
|---|---|
| W1 sin Authorization | 401 |
| W2 secreto malo | 401 |
| W3 evento TEST correcto | 200 `duplicate:false` |
| W4 el mismo evento otra vez | 200 `duplicate:true` |
| W5 evento sin id | 400 |

No se pudo probar en local: la verificación de compra con RevenueCat, el paso de compra a servicio (`ensureServices`) ni el modo demo de revisión (`REVIEW_DEMO_ENABLED`). Todo eso depende de la respuesta real de RevenueCat. La suite lo cubre con un fetch falso (`plans.test.ts`, `review-demo.test.ts`, `cobro.test.ts`: pasan).

## 2. Cupo semanal (plan-limit) y un solo plan a la vez

```
curl -X POST localhost:8799/v1/coach-app/plan-limit -H "X-Coach-Timestamp: …" -H "X-Coach-Signature: …" -d '{"limit":2}'
```

| Petición | Respuesta |
|---|---|
| L1 sin firma | 401 `coach_unauthorized` |
| L2 firma de hace 10 min | 401 `coach_clock` |
| L3 leer | 200 `{limit:10, usedThisWeek, resetsAt, history}` |
| L4 `-1` · L5 `501` · L6 `1.5` · L7 `"2"` | 400 «El cupo debe ser un número entero entre 0 y 500.» |
| L8 `2` | 200, queda en el historial (`central_audit`) |
| L9 repetir la misma firma | 1.ª 200, 2.ª 401 `coach_replay` |
| L10 firma de otra ruta | 401 |

Cupo con límite 10 y luego 2:

| Paso | Respuesta |
|---|---|
| Q1 A reserva | 200 `held:true, used:0` |
| Q2 B reserva | 200 `held:true, used:1` |
| Q5 A libera / Q6 otra vez | 200 `released:true` / `released:false` |
| Q8 A manda el `appUserId` de B en la liberación | 200 `released:false` (no libera la de otro) |
| Hay 2 reservas (B y C) y el límite pasa a 2 | |
| Q9 A reserva | 200 **`full:true, held:false`** (lleno) |
| Q10 A pide un reto con el cupo lleno | 200 `limited:false` (bien) |
| Q11 B, que ya tenía reserva | 200 `held:true, full:false` |
| L11 límite 0 → Q13 A | 200 `full:true` |
| L11 límite 0 → Q12 B con reserva | 200 `held:true` (la reserva viva se respeta) |
| L13 tras crear servicios | `usedThisWeek: 3` (cuenta plan_4, plan_8 y plan_12; el reto no) |
| Cada reserva dura | 30 min (`expires_at − created_at = 1 800 000 ms`) |

Dos planes a la vez:

| Paso | Respuesta |
|---|---|
| D1 activar la renovación (plan_12) con plan_4 activo | 409 `plan_running` |
| D5 lo mismo con plan_4 en pausa | 409 `plan_running` |
| D3 el coach entrega otro plan (plan_8, no es renovación) | 409 `plan_concurrent` («no puede tener dos planes a la vez») |
| D8 activar un reto con un plan activo | 200 (permitido: es un reto) |

**Hallazgo:** capacity, release, activate, pause, resume y delete comparten el límite «change» (30 por hora y usuario). En la prueba se agotó y activate e intake respondieron 429. Si la app llama a capacity cada vez que se abre la tienda, puede bloquear al cliente. Propuesta: un contador aparte para capacity.

## 3. Chat

Cliente A con plan (puede usar el chat). Cliente B sin plan.

| Petición | Respuesta |
|---|---|
| C1 info A | 200 `{coachBoxKey, myKey, coach:{id:marcos}}` |
| C2 info B | 200 `myKey:null` (info no exige plan, como dice el código) |
| C3/C4 B key / B send | 403 `plan_required` |
| C5 A manda texto | 200 `{seq:1}` |
| C6 mismo id con otro contenido | 200 con el seq original (idempotente; el contenido nuevo se descarta en silencio) |
| C7 A manda un pdf | 403 `coach_only` |
| C8 kind `video` | 400 |
| C9 id `x` | 400 |
| C10 no cifrado para el coach | 400 `wrong_recipient` |
| C11 llave que no es la suya | 400 `wrong_sender` |
| C12 texto de 16 001 caracteres | 400 |
| C13 / C14 audio de 560 000 / 560 001 | 200 / 400 (tope exacto) |
| C15–C17 list `{}`, `after:1`, `latest` | 200, paginan bien |
| C18 `after:-5` · C19 `after:"1 OR 1=1"` | 200, se tratan como «desde el principio»; no hay inyección |
| C20 coach threads | 200, `unread:2` |
| C21 coach messages A | 200 |
| C22 coach responde | 200 `{seq:4, notified:false}` |
| C23 coach no cifra para el cliente | 400 `wrong_recipient` |
| C24/C25 read del coach y del cliente | 200 |
| C26 read con `upTo:"x"` | **200 `{ok:true}` (falta validar; no rompe nada)** |
| C28 messages de un cliente que no existe | 404 |
| C29 61 textos en una hora | 58 × 200 y luego 429. El mensaje repetido (C6) **también gastó cupo**. |
| 429 | **sin `Retry-After`** |

Archivos (PDF del coach por partes y fotos del cliente):

| Petición | Respuesta |
|---|---|
| K1 parte 0 de 2 | 200 |
| K2 send pdf con una parte sola | 409 `file_incomplete` |
| K3 idx=2 con total=2 · K4 total=29 | 400 |
| K6 el cliente pide una parte antes del send | 404 |
| K7 send pdf completo | 200 |
| K8 el cliente lee la parte 1 | 200 |
| K9 parte 5 | 404 |
| K10 B lee el pdf de A | 403 `plan_required` |
| K11 subir parte con un id ya enviado | 409 `id_in_use` |
| K12 foto del cliente 1/1 | 200 |
| K13 foto con total=4 | 400 (máximo 3) |
| K14 el coach lee la foto | 200 |
| K15 B sube foto | 403 |
| K16 / K17 chat/plans A / B | 200 con el plan entregado / 200 `[]` |

El plan de plan_8 (todavía `in_review`) no se le muestra al cliente. Bien.

## 4. Borrar datos

| Petición | Respuesta |
|---|---|
| X1 D (teléfono sin cuenta) manda un reporte de IA | 200 |
| X3 A (con cuenta) device/delete-data | 409 `account_linked` |
| X4 sin sesión | 401 |
| X5 D device/delete-data · X6 otra vez | 200 `deleted:true` · 200 (idempotente) |
| X7 account/delete con nonce `abc` | 400 |
| X7b Apple con token basura y nonce real | 401 `identity_invalid` (`format`) |
| X8b Google sin `GOOGLE_CLIENT_IDS` | 503 `not_configured` |
| X13 plans/delete del reto · X14 del plan_4 | 200 `epoch:1` |
| X15 borrar plan_4 otra vez | 200 (idempotente) |
| X16 B borra el plan de A | 404 |

Comprobado en la base local (`wrangler d1 execute come-feliz --local`):

- `plan_services`: plan_4 y el reto quedan `deleted`, epoch 1, sin fechas ni plantilla. plan_8 y plan_12 no cambian.
- `plan_marks` y `plan_events` de esos servicios: 0. `plan_intakes` de plan_4: 0 (el de plan_8 sigue: 1).
- `coach_plans`: el plan ligado a plan_4 ya no está. Tampoco sus versiones en `coach_plan_versions`. Solo queda el de plan_8.
- Teléfono D: `ai_reports`, `plan_slot_holds` y `chat_keys` en 0.
- Queda: 1 fila de D en `session_timestamps` (contra repeticiones; sin contenido). La borra la limpieza diaria (`lib/usage.ts`, RETENTION). Es a propósito.
- Queda: `central_audit` (el registro de la Central) y `plan_purchases` (contabilidad). Es a propósito.
- «Borrar mis datos del plan» no borra el chat (A sigue con 62 mensajes). El chat se borra al borrar la cuenta. Conviene que la app lo diga.

El borrado de la cuenta completa (`/v1/account/delete`) necesita un token real de Apple o Google. Por eso solo probé los caminos de error. La suite lo cubre (`account-delete-atomic.test.ts` y `account.test.ts` pasan).

## Tareas programadas

- Ejecuté en local `*/10 * * * *` y `17 8 * * *` (desde la API local de wrangler): `outcome: ok` las dos.

## Suite del servidor (`npx vitest run`)

1. Primera corrida: 55 archivos fallan al cargar. Faltan `jsdom`, `@noble/curves` (de `coach-app/`) y `expo/tsconfig.base` (de la raíz). **El `npm ci` de `server/` solo no alcanza.** Hice `npm ci --ignore-scripts` en la raíz y en `coach-app/`.
2. Segunda corrida: 1039 pasan, 21 fallan, 4 saltadas (68 archivos, 17,5 min). Las 21 fallas son **todas por tiempo** («Test timed out» a 5 s), con el Worker y la D1 corriendo a la vez.
3. Repetí esos 11 archivos con el Worker parado y `--testTimeout=60000`: **155 de 155 pasan** (43 s).

Total: 1060 pasan, 4 saltadas, 0 fallas reales. Sugerencia: si la PC está cargada, subir `testTimeout` en `vitest.config.ts`.

## Cosas que dejé

- `.dev.vars` en `a52-J/server` (valores inventados; no se sube a git).
- D1 local en `a52-J/server/.wrangler/state`.
- `node_modules` en la raíz, en `coach-app/` y en `server/` de la copia.
- No hice commit ni push. No aprobé los scripts de instalación de npm.
