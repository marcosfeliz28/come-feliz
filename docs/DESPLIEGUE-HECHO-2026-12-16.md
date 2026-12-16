# Despliegue del servidor hecho · 16-dic-2026

## Resultado

**DESPLEGADO.** Se aplicó únicamente la migración D1 `0025_alert_state.sql` y se publicó exclusivamente el Worker `come-feliz-server` desde C51 exacta. Las verificaciones inmediatas de D1, versión, salud, páginas legales y redirecciones pasaron. No fue necesaria la reversión.

- Inicio de puertas remotas: `2026-12-16T11:16:31Z`.
- Despliegue registrado por Cloudflare: `2026-12-16T11:18:07.432Z`.
- Versión anterior: `360caa01-770a-4609-8c3f-92ce7cc6fca9`.
- Versión nueva, 100 %: `de5f7bae-b058-47a8-884e-9703fbe1e407`.

## Fuente y ejecutor

- Repositorio: `marcosfeliz28/come-feliz`.
- Orden original: commit `f0d9ce107f5401f0eecee0cb03ec80a22e0903ed`, blob `2292da0be6f6ef060f66f06f668db482d206c46e`.
- ENMIENDA 1: commit `b527edd264fd08aadd48d858c903dcd1fab1dc2a`, blob `bc38ace3799360742ff8d7f0d7347b12a92a7f6e`.
- Worktree aislado, HEAD desacoplado en C51 exacta `c532683c10c4f6d7cf70a51ce6f8b39a14bb8f7e`.
- `git diff 98b6d405 c532683c -- server`: vacío, **PASA**.
- El tip `0008ee89ca0ae952dabafb8a7dd50378a455bbdb` agrega `server/test/coach-client-queue.test.ts`; no fue el ejecutor.

## Puertas previas

| Comprobación | Estado | Evidencia saneada |
|---|---|---|
| Origen exacto y árbol rastreado limpio | PASA | C51 y paridad de `server/` confirmadas. |
| TypeScript | PASA | `npx tsc --noEmit`, sin diagnósticos. |
| Prueba exacta de ENMIENDA 1 | PASA | `plans.test.ts` + `account.test.ts`, timeout 60 s: 2 archivos, 59/59 pruebas, 31,72 s. |
| Evidencia de Claude, separada | RECIBIDA | La enmienda declara en Linux 75/75 archivos y 1160 pruebas OK; las aisladas, 59/59 en 7,5 s. No se atribuye por esa sola evidencia la causa del primer timeout de Dot. |
| Cuenta Cloudflare | PASA | Cuenta de Marcos, ID `875b3a7f9fedd9dc99ac6fe723ad8dd5`. |
| OAuth limitado y seguro | PASA | Scopes efectivos: usuario lectura, cuenta lectura, Worker scripts escritura y D1 escritura; credenciales en archivo cifrado con clave en Windows Credential Manager. No se concedieron scopes de Pages, DNS, correo, rutas u otros servicios. |
| Worker actual y rollback | PASA | `come-feliz-server`; versión anterior al 100 % anotada y visible en deployments. El scope `workers_scripts:write` permite publicar y revertir el script. |
| D1 exacta | PASA | `come-feliz`, ID `d9d9d303-c88f-4402-ba2f-ae7c7eecaf4f`, región ENAM. |
| Bookmark previo | PASA | `0000290a-00000000-00005143-4e42bd696b717c612ee79935449d8bf3`. Solo se registró; no se ejecutó Time Travel. |
| Respaldo diario R2 | PASA | Panel oficial, bucket `come-feliz-backups`: `backups/come-feliz-2026-12-16.json.gz`, 251 B, 08:17:49 UTC. Solo lectura. |
| Única migración pendiente | PASA | Antes de mutar, Wrangler mostró solo `0025_alert_state.sql`. |
| Chat y planes apagados | PASA | `CHAT_ENABLED` y `PLANS_ENABLED` permanecieron en `"false"`. |

## Migración D1

- `wrangler d1 migrations apply come-feliz --remote` aplicó únicamente `0025_alert_state.sql`: **PASA**.
- Verificación en la primaria ENAM: tabla `alert_state` presente, consulta sin escrituras: **PASA**.
- Listado posterior: `No migrations to apply`: **PASA**.
- La migración es aditiva y se conserva ante una eventual reversión del Worker.

## Publicación del Worker

- `wrangler deploy` publicó `come-feliz-server`: **PASA**.
- Bindings enumerados por Wrangler: `DB`, `BACKUPS`, `ALERT_EMAIL`, `ALERT_TO`: **PASA**.
- `CHAT_ENABLED`, `PLANS_ENABLED` y `REVIEW_DEMO_ENABLED`: `"false"`.
- Triggers conservados: diario `17 8 * * *` y reconciliación `*/10 * * * *`.
- Workers.dev publicado: `https://come-feliz-server.marcosfeliz.workers.dev`.
- Dominio `api.comefeliz.app` conservado; no se tocó DNS.

## Verificación inmediata

| Superficie | Estado | Resultado |
|---|---|---|
| `https://api.comefeliz.app/health` | PASA | HTTP 200, `{"ok":true}`. |
| `https://come-feliz-server.marcosfeliz.workers.dev/health` | PASA | HTTP 200, `{"ok":true}`. |
| `/privacy` en API y Workers.dev | PASA | HTTP 200; correo de privacidad, 14 días, copias de seguridad y enlace de borrado presentes. |
| `/terms` en API y Workers.dev | PASA | HTTP 200; correos de privacidad/soporte y mención de 14 días presentes. |
| `/support` en API y Workers.dev | PASA | HTTP 200; WhatsApp, preguntas frecuentes y enlace `/delete-account` presentes. |
| `/delete-account` en API y Workers.dev | PASA | HTTP 200; soporte, texto de eliminación, copias de seguridad y hasta 14 días presentes. |
| Cuatro rutas desde `comefeliz.app` | PASA | HTTP 200 tras redirección a la ruta equivalente en `api.comefeliz.app`; mismos marcadores. |

La línea base histórica del cotejo anterior registraba cero apariciones del correo de privacidad en las cuatro rutas de API. Tras este despliegue aparece en las dos páginas previstas (`/privacy` y `/terms`) en ambos dominios del Worker.

## Seguimiento posterior

- Siguiente cron de diez minutos: **PASA**. El panel oficial de Observability registró la ejecución programada de `*/10 * * * *` a `2026-12-16T11:20:06.931Z`, ya después del despliegue. El evento corresponde a `come-feliz-server`, versión `de5f7bae-b058-47a8-884e-9703fbe1e407`, tipo `scheduled`, con `outcome: "ok"`, 262 ms de pared y 3 ms de CPU. La ventana mostraba 21 eventos correctos, 0 errores y el evento expandido no contenía `alert_failed`.
- Reverificación inmediata solicitada por Marcos: **PASA** a `2026-12-16T11:27:07.803Z`. Los dos `/health` y las cuatro rutas legales en API y Workers.dev devolvieron HTTP 200 con los marcadores previstos. Las cuatro rutas de `comefeliz.app` siguieron redirigiendo a su equivalente en `api.comefeliz.app` y terminaron en HTTP 200.
- Estado de alertas en D1: **PASA** en lectura. `alert_state` conserva el esquema `key` + `last_sent_at`; la consulta a la primaria ENAM devolvió cero filas, cero cambios y cero escrituras. No se generó ni se envió alerta durante estas comprobaciones.
- Respaldo R2 del día siguiente tras las 08:17 UTC: **NO PROBADO**; sigue siendo una comprobación futura y no se declara por anticipado.
- Correo de alerta: **NO PROBADO**; no se envió correo ni se modificaron bindings o configuración de correo.

## Reversión

**NO NECESARIA.** No se observó regresión en las comprobaciones inmediatas. Si apareciera una regresión atribuible a la versión nueva, la reversión autorizada es únicamente el Worker a `360caa01-770a-4609-8c3f-92ce7cc6fca9`; la migración 0025 se deja. Nunca ejecutar Time Travel sin una orden nueva y expresa de Marcos.

## Límites respetados

No se tocaron secretos, correo, Pages, DNS, otros Workers, otros servicios, chat, planes ni pagos. No se gastó dinero. No se usó Time Travel. No se modificaron los checkouts de trabajo ni los equipos de QA.
