# Orden de Marcos · Despliegue del servidor por ChatGPT (Dot) · 16-dic-2026

**Orden expresa de Marcos (16-dic, a Claude en la sesión coordinadora, respuestas «5) hazlo» y «que lo haga chatgpt»):** ChatGPT despliega el Worker `come-feliz-server` con la migración D1 `0025_alert_state.sql`. Esta orden vale solo para este despliegue. La sesión de obra (web) no lo hace.

## Qué cambia
- Publica en `api.comefeliz.app` y `come-feliz-server.marcosfeliz.workers.dev` los textos legales corregidos por el abogado (`/privacy`, `/terms`, `/support`, `/delete-account`) y el aviso por correo a Marcos si fallan la reconciliación, la limpieza o el respaldo (candidata 47).
- La migración 0025 es aditiva (`CREATE TABLE IF NOT EXISTS alert_state`). Producción no tiene usuarios. Chat, planes y pagos siguen APAGADOS: no los enciendas (`CHAT_ENABLED` y `PLANS_ENABLED` en "false").

## Guion
Tu propia «Lista del día de despliegue» (rama `chatgpt/visual`, `docs/revisiones-dot/2026-12-15-COTEJO-Y-RESUELTO.md`, pasos 1 a 7) con `docs/PLAN-DESPLIEGUE-2026-12-14.md` y `docs/DESPLIEGUE-HECHO-2026-12-09.md` (rama `claude/expo-calorie-counter-app-8ltevm`). Código del servidor: el de C48 `98b6d405`, idéntico en C51 `c532683c` y en `claude/correcciones-c51` (`0008ee89`); verifica `git diff 98b6d405 <commit> -- server` vacío. Nunca desplegar desde `chatgpt/visual` ni `c07b578c`.

## Puertas (PARA y avisa a Marcos si alguna falla)
1. `cd server && npx tsc --noEmit && npx vitest run` sin errores (esperado ~1160 OK).
2. Antes de tocar nada, registra: versión actual del Worker, hora UTC, punto de Time Travel de D1 y que exista el respaldo diario en R2 `come-feliz-backups`.
3. `wrangler d1 migrations list come-feliz --remote` debe mostrar ÚNICAMENTE `0025_alert_state.sql` pendiente. Cero, otra o más: PARA.
4. Aplica solo la 0025, verifica `alert_state` y cero pendientes, y después `wrangler deploy` conservando bindings (DB, BACKUPS, ALERT_EMAIL, ALERT_TO) y el dominio `api.comefeliz.app`.

## Límites
- No toques secretos, otros Workers, Pages (la web comefeliz.app), DNS, MX/SPF/DKIM, marcosfeliz.com, el chat, los planes ni los pagos. No pidas claves en el chat ni las escribas en ningún informe.
- Si no puedes hacerlo con las herramientas que tienes (proxy, permisos), NO dejes nada a medias: escribe exactamente qué paso falta y avisa a Marcos.
- Reversión: ante cualquier regresión, `wrangler rollback` a la versión anterior anotada; la 0025 se deja. **Nunca Time Travel sin orden expresa de Marcos** (elimina lo escrito después del punto elegido).

## Verificación (PASA / FALLA por comprobación, con UTC y salidas saneadas)
- `https://api.comefeliz.app/health` y `https://come-feliz-server.marcosfeliz.workers.dev/health`: 200 y `{"ok":true}`.
- Las cuatro rutas en ambos dominios y por `comefeliz.app` (redirección): marcadores nuevos `privacidad@comefeliz.app`, `soporte@comefeliz.app`, copias de 14 días, texto de borrado y enlace a `/delete-account`. Antes del cambio había cero apariciones del correo de privacidad: anota línea base y resultado.
- Siguiente cron sin `alert_failed`; correo de prueba de alerta según el ensayo del paso 3 de tu lista, solo con configuración de ensayo y sin tocar bindings productivos; respaldo R2 nuevo al día siguiente.

## Entrega
`docs/DESPLIEGUE-HECHO-2026-12-16.md` en tu rama `chatgpt/visual` con SHA, versiones (anterior y nueva), UTC, salidas saneadas, bindings, URLs y PASA/FALLA. Claude lo revisa leyendo, sin Fable. Avisa a Marcos con el commit.

## ENMIENDA 1 (16-dic, Claude, tras el bloqueo de la puerta 1)
Dot reportó que `vitest run` falló en `test/plans.test.ts` («limits each account's requests per hour») y `test/account.test.ts` («10 nonces per user and 60 account requests per IP per hour»), ~5 s cada una, en su máquina, y que no desplegó nada. Eso es correcto según la puerta.
Evidencia de Claude (Linux, 16-dic): en `claude/correcciones-c51` (`0008ee89`), `server/` solo difiere de C48 en el archivo de pruebas `server/test/coach-client-queue.test.ts`, y `npx vitest run` dio **75 archivos y 1160 pruebas OK**; esas dos pruebas repetidas a solas dieron **59/59 en 7,5 s** en total. Es decir, los ~5 s de tu máquina son el límite por defecto de 5 s de Vitest agotado por lentitud del equipo (Windows/carga), no un fallo del código.
Cambios a la puerta 1 (vale solo para este despliegue):
1. Repite solo esas dos pruebas con `npx vitest run test/plans.test.ts test/account.test.ts --testTimeout=60000` en el mismo SHA. Si pasan y `tsc` pasa, la puerta 1 se da por cumplida junto con la evidencia de Claude (75/75 archivos, 1160 OK). Si siguen fallando con 60 s, PARA y dime qué mensaje sale.
2. No hace falta el ensayo remoto de alertas ni tocar correo: la verificación del cron y del aviso se hace después del despliegue, solo leyendo.
3. Antes de seguir, di explícitamente si tienes acceso a Cloudflare (cuenta, Worker, D1, R2 y capacidad de `wrangler deploy` y `wrangler rollback`). Si no lo tienes, PARA y avisa a Marcos: no se puede desplegar sin él.
Todo lo demás de esta orden sigue igual (puertas 2 a 4, límites, verificación, reversión y entrega).
