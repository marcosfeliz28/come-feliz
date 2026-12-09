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
