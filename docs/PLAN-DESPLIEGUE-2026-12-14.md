# Plan de despliegue del servidor (preparado, NO ejecutado)

**Solo se ejecuta con orden expresa de Marcos.** Reúne: contacto `soporte@comefeliz.app` y `/delete-account` (candidata 45), política y términos nuevos (48), aviso por correo del servidor (47, migración 0025) y el dominio `api.comefeliz.app` (ya conectado).

## Antes (comprobaciones, 5 min)
1. Rama de código: `wt/cand11` en la candidata 48 (+ comentario del índice de videos). `cd server && npx tsc --noEmit && npx vitest run` → 0 errores, 1154 OK.
2. Restauración lista: punto de Time Travel de D1 anotado en `docs/DESPLIEGUE-HECHO-2026-12-09.md` (`00002734-…`); tomar uno nuevo con `wrangler d1 time-travel info come-feliz` y anotarlo.
3. Chat, planes y pagos siguen en `"false"` en `server/wrangler.jsonc` (`CHAT_ENABLED`, `PLANS_ENABLED`): no se tocan.
4. Respaldo del día en R2 (`come-feliz-backups`, objeto `backups/come-feliz-AAAA-MM-DD.json.gz`) existe.

## Despliegue (orden)
1. `cd server && npx wrangler d1 migrations apply come-feliz --remote` (aplica **0025_alert_state.sql**, solo agrega una tabla).
2. `CLOUDFLARE_API_TOKEN=dummy npx wrangler deploy` (el proxy inyecta el token real). Debe listar los bindings `DB`, `BACKUPS`, `ALERT_EMAIL` y `ALERT_TO`, y el dominio `api.comefeliz.app`.
3. Anotar el ID de versión en `docs/DESPLIEGUE-HECHO-2026-12-09.md` (sección «Cuarto despliegue»).

## Después (verificación)
1. `curl https://api.comefeliz.app/health` y `https://come-feliz-server.marcosfeliz.workers.dev/health` → `{"ok":true}` los dos.
2. Abrir `/privacy`, `/terms` y `/delete-account` en ambos dominios: ver `privacidad@comefeliz.app`, la línea de copias de 14 días y el aviso de «copias de seguridad» en el borrado.
3. **Prueba del correo de aviso:** en el panel de Cloudflare, o con un script local `wrangler dev --remote`, forzar una vuelta con un problema falso y confirmar que llega UN correo a Marcos y que luego llega el de «todo en orden». Si no llega: revisar que la remitente `alertas@comefeliz.app` sea válida para Email Routing; el aviso nunca debe romper el cron (está probado).
4. Esperar la corrida de las `*/10` y revisar los registros: sin `alert_failed`.
5. Comprobar que el respaldo diario sigue escribiendo en R2 tras el despliegue (a las 08:17 UTC del día siguiente).

## Marcha atrás
- Código: `npx wrangler rollback` a la versión anterior (anotada en el documento de despliegues).
- Datos: la migración 0025 solo agrega `alert_state`; no hace falta deshacerla. Si hiciera falta restaurar D1, usar el punto de Time Travel anotado y el respaldo de R2.

## Lo que NO cambia
La app de las tiendas sigue con la URL `workers.dev`; pasarla a `api.comefeliz.app` es otra compilación aparte (cuando Marcos lo decida).
