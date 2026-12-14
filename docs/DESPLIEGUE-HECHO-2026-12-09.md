# Despliegue del servidor hecho (9 de diciembre de 2026)

Orden de Marcos: «te autorizo a hacer todo». Ejecutado por Claude con el token de Cloudflare «Edit Cloudflare Workers», guardado como Network secret del entorno (nunca en el chat ni en el repositorio).

1. **Respaldo (Time Travel)** antes de tocar nada: `000024cd-00000000-0000513c-6b2ed923a19f98873f364f9e1df4e3c7`.
   Para volver atrás: `wrangler d1 time-travel restore come-feliz --bookmark=000024cd-00000000-0000513c-6b2ed923a19f98873f364f9e1df4e3c7`.
2. **Ensayo:**
   - se exportó producción a SQL;
   - se creó la D1 temporal `come-feliz-ensayo` y se importó la copia;
   - se aplicaron 0019–0024: las 6 ✅, las 7 tablas y el trigger presentes, 24 migraciones registradas y `coach_app_state` conservado;
   - la D1 de ensayo se borró al terminar.
3. **Comprobación previa en producción:** `chat_messages` 0, `accounts` 0 y `plan_services` 0. Sin datos reales.
4. **Migraciones en producción:** 0019–0024 aplicadas. `d1_migrations` = 24, con los 8 objetos nuevos presentes.
5. **Worker:**
   - `come-feliz-server` desplegado desde `wt/cand11` en el commit `7a61985c`, versión **99590669-c61f-47b5-bbc4-87926cf67533** al 100 %;
   - la anterior era la 7f833246, del 24 de noviembre;
   - las variables son iguales a las de producción, más `REVIEW_DEMO_ENABLED = "false"`;
   - no se cambió ningún secreto;
   - los crons son los mismos.
6. **Prueba de humo:**
   - `/health` 200, `/privacy` 200, `/terms` 200 y `/support` 200;
   - `/v1/chat/file` responde 503 `not_enabled`, como se esperaba: el chat y los planes siguen apagados.

**Sigue pendiente, decisión aparte:**
- encender el chat y los planes (`CHAT_ENABLED`, `PLANS_ENABLED` y las llaves de la Central);
- los secretos `ANTHROPIC_API_KEY`, `REVENUECAT_SECRET_KEY` y `REVENUECAT_WEBHOOK_SECRET`;
- la alerta de fallos en Cloudflare.

## Segundo despliegue (10 dic 2026) — autorizado por Marcos («3) sí»)
- Punto de restauración antes: `000025ad-00000000-0000513d-7027972a757481edf2c9de1c1cc98513`.
- Sin migraciones nuevas (última 0024). Variables idénticas a producción. Secretos sin tocar.
- Código: candidata 23 (`6c51f042`). Versión del Worker: `cfe72418-b61d-4ba9-84b5-0914956a0938`.
- Incluye: textos legales nuevos, rutas de reenvío de plan (L1-17), bloqueo del panel por IP con espera progresiva, límite a `/v1/coach-app/*`, regla de `CF-Connecting-IP`.
- Prueba rápida: /health, /privacy, /terms, /support = 200; /v1/chat/file, /v1/chat/plan-resend y /v1/coach-app/plan-resend-list = 503 (chat y planes apagados, como debe ser). Aparece el texto «estimados».
- Chat y planes siguen APAGADOS.

## Tercer despliegue (13 dic 2026, 05:4x UTC) — autorizado por Marcos («OK a todo», R2 activado por él)
- Punto de restauración antes: `00002734-00000000-00005140-f45cd4b4e2b980f39aabccfd67cd1b97`.
- Bucket R2 creado: `come-feliz-backups` (ENAM). Sin migraciones nuevas (última 0024). Secretos y variables sin tocar.
- Código: candidata 36 (`39cd3e9f`); frente al despliegue del 10-dic solo cambia la copia diaria (server/src/lib/backup.ts) y sus pruebas.
- Versión del Worker: `360caa01-770a-4609-8c3f-92ce7cc6fca9`.
- Prueba rápida: /health, /privacy, /terms, /support = 200. Chat y planes siguen APAGADOS.
- Falta comprobar: que tras el cron de las 08:17 UTC exista `backups/come-feliz-2026-12-13.json.gz` en el bucket.

## Dominio propio del servidor (14-dic-2026)
- Marcos compró `comefeliz.app` en Cloudflare (zona activa, `3f0c4a89…`).
- Claude conectó `api.comefeliz.app` al Worker `come-feliz-server` (Workers, dominio personalizado). Respondió `200` en `/health` unos minutos después (el certificado tarda en emitirse). La dirección `come-feliz-server.marcosfeliz.workers.dev` sigue funcionando.
- No se tocó la app, `eas.json` ni el webhook de RevenueCat: siguen apuntando a la dirección `workers.dev`. Cambiarlos es un paso aparte (nueva compilación).
- Pendiente: Email Routing (`soporte@`, `privacidad@`): falta el buzón de destino que decida Marcos.
