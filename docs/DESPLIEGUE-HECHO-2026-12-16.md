# Acta del despliegue del servidor · 16-dic-2026

## Resultado

**NO DESPLEGADO.** La puerta 1 quedó cumplida bajo la ENMIENDA 1 y el respaldo R2 del día quedó acreditado por lectura del panel oficial en la misma cuenta. Wrangler aún no pudo autenticar Worker/D1 ni acreditar deploy/rollback. Conforme a la enmienda y a la orden directa posterior de publicar solo si pasan todas las puertas, se detuvo antes de cualquier mutación: no se aplicó `0025_alert_state.sql`, no se ejecutó `wrangler deploy`, no se cambió ningún binding y no se efectuó reversión.

Corte actualizado de esta acta: **2026-12-16 10:48:30 UTC**.

## Fuente cotejada

- Repositorio: `marcosfeliz28/come-feliz`.
- Orden original: commit `f0d9ce107f5401f0eecee0cb03ec80a22e0903ed`, documento `docs/ENCARGO-CHATGPT-DESPLIEGUE-SERVIDOR-2026-12-16.md`, blob `2292da0be6f6ef060f66f06f668db482d206c46e`.
- ENMIENDA 1 confirmada en `claude/expo-calorie-counter-app-8ltevm`, commit `b527edd264fd08aadd48d858c903dcd1fab1dc2a`, mismo documento, blob `bc38ace3799360742ff8d7f0d7347b12a92a7f6e`.
- Guion cotejado: `docs/revisiones-dot/2026-12-15-COTEJO-Y-RESUELTO.md` en `origin/chatgpt/visual`, `docs/PLAN-DESPLIEGUE-2026-12-14.md` y `docs/DESPLIEGUE-HECHO-2026-12-09.md` en la rama de la orden.
- Ejecutor aislado: worktree separado, HEAD desacoplado en C51 exacta `c532683c10c4f6d7cf70a51ce6f8b39a14bb8f7e`.
- `git diff 98b6d405 c532683c -- server`: **PASA**, vacío.
- El tip citado `0008ee89ca0ae952dabafb8a7dd50378a455bbdb` no es idéntico a C48 bajo `server/`: agrega `server/test/coach-client-queue.test.ts`. No se usó como ejecutor.
- Árbol de trabajo rastreado del ejecutor tras la prueba: limpio.

## Puertas y comprobaciones

| Comprobación | Estado | Evidencia saneada |
|---|---|---|
| Origen exacto C51 y paridad con C48 | PASA | SHA completo anterior; diff de `server/` vacío. |
| Identidad declarada del Worker | PASA | `come-feliz-server` en `server/wrangler.jsonc`. |
| Identidad declarada de D1 y R2 | PASA | D1 `come-feliz`; bucket `come-feliz-backups`. |
| Chat y planes apagados | PASA | `CHAT_ENABLED` y `PLANS_ENABLED` permanecen en `"false"`. |
| TypeScript | PASA | Tras instalar los lockfiles del checkout aislado, `cd server; npx tsc --noEmit` terminó sin diagnóstico. |
| Vitest inicial en este equipo | FALLA histórica | Con timeout predeterminado se observaron los dos agotamientos de ~5 s ya registrados. La salida por sí sola no demostró la causa y no se atribuye aquí a lentitud. |
| Prueba exacta de la ENMIENDA 1 | PASA | En C51 exacta: `npx vitest run test/plans.test.ts test/account.test.ts --testTimeout=60000` → **2 archivos, 59 pruebas PASA**, duración 31,72 s. |
| Evidencia de Claude, separada | RECIBIDA | La enmienda declara una ejecución Linux sobre `0008ee89`: 75 archivos y 1160 pruebas OK; las dos pruebas aisladas, 59/59 en 7,5 s. No se presenta como ejecución de Dot ni se usa para inferir por sí sola la causa del primer resultado. |
| Puerta 1 bajo la enmienda | PASA | TypeScript sin diagnósticos + 59/59 de Dot con 60 s, junto con la evidencia de suite completa atribuida a Claude, según la regla expresa de la enmienda. |
| Versión actual del Worker | NO PROBADO | La consulta remota no pudo autenticarse. La última versión histórica del acta del 9-dic no se presenta como estado actual. |
| Hora UTC de esta comprobación previa | PASA | `2026-12-16T10:42:56Z`; no hubo mutación remota. |
| Bookmark actual de D1 | NO PROBADO | No pudo leerse por falta de autenticación válida. |
| Respaldo diario actual en R2 | PASA | Panel oficial ya autenticado, cuenta `875b3a7f9fedd9dc99ac6fe723ad8dd5`, bucket `come-feliz-backups`: existe `backups/come-feliz-2026-12-16.json.gz`, 251 B, modificado 16-dic 04:17:49 GMT-4 (08:17:49 UTC). Solo lectura; no se abrió, descargó ni modificó el objeto. |
| Identidad de cuenta en panel | PASA | El panel muestra la cuenta de Marcos y el mismo ID anterior; el bucket está dentro de esa cuenta. |
| Identidad de cuenta en Wrangler | FALLA | `wrangler whoami` respondió que no había autenticación. Con el valor literal `dummy` del procedimiento histórico, `/user/tokens/verify` respondió encabezado de autorización inválido (códigos 6003/6111). No se leyó ni creó ningún token. |
| Versión/listado remoto de bindings | NO PROBADO | No se consultó; la configuración local solo declara `DB`, `BACKUPS`, `ALERT_EMAIL` y `ALERT_TO`, sin modificar valores. |
| Worker y D1 remotos por Wrangler | FALLA / NO ACREDITADO | `wrangler deployments list` y `wrangler d1 info come-feliz` no pudieron consultar `/accounts` por falta de autenticación válida. |
| R2 remoto por panel oficial | PASA | Cuenta, bucket y objeto diario cotejados sin nueva autorización y sin escritura. Esta evidencia no sustituye Wrangler para Worker/D1/deploy/rollback. |
| Capacidad real de migrar, desplegar y revertir | FALLA / NO ACREDITADA | El CLI ofrece los comandos `deploy` y `rollback`, pero disponer de ayuda local no acredita permisos efectivos. Sin una sesión Wrangler autenticada no se demostraron permisos de escritura ni capacidad de rollback. |
| Única migración pendiente = 0025 | NO PROBADO | No se ejecutó `wrangler d1 migrations list ... --remote` porque la identidad y el acceso Cloudflare no quedaron acreditados. |
| Ensayo local de alertas con datos simulados | NO PROBADO | No se envió correo. La orden más reciente prohíbe tocar correo o bindings; no se hizo ensayo remoto. |
| Migración 0025 aplicada y `alert_state` verificada | NO PROBADO | No ejecutado. |
| Despliegue y versión nueva | NO PROBADO | No ejecutado. |
| Salud, rutas legales y redirecciones posteriores | NO PROBADO | No existe despliegue nuevo que validar. |
| Cron posterior y respaldo del día siguiente | NO PROBADO | Son comprobaciones futuras; no se declaran pasadas. |
| Reversión | NO PROBADO / NO NECESARIA | No hubo mutación productiva ni regresión causada por esta ejecución. |

## Bloqueo concreto y siguiente paso

La ENMIENDA 1 permitió repetir solo las dos pruebas con 60 s. Esa repetición pasó 59/59 y TypeScript pasó, por lo que la puerta 1 se considera **PASA** bajo la regla expresa de la enmienda. El respaldo R2 también pasa por lectura del panel oficial. El bloqueo vigente es Wrangler: no está autenticado y el procedimiento literal `dummy` no fue aceptado por Cloudflare. No fue posible leer el Worker/D1 ni acreditar permisos efectivos de deploy y rollback.

La orden manda parar si no se acredita ese acceso. Para continuar hace falta restaurar por el procedimiento oficial una sesión Wrangler ya autorizada, sin compartir secretos en el chat. Después deben repetirse desde cero las lecturas remotas: cuenta/Worker/D1/R2, versión anterior, UTC, bookmark, respaldo diario, bindings, permisos de deploy/rollback y listado que muestre únicamente `0025_alert_state.sql` pendiente. Solo si todo pasa se podrá aplicar la migración y desplegar.

### Preparación de OAuth oficial

Se comprobó `wrangler 4.144.0` y la documentación primaria de Cloudflare antes de iniciar el flujo:

- `wrangler login --scopes-list` permite elegir scopes y ofrece `account:read`, `user:read`, `workers_scripts:write` y `d1:write`. La instrucción posterior autorizó separar R2: la lectura del respaldo se hizo en el panel ya autenticado, por lo que OAuth puede limitarse a cuenta, Worker y D1.
- Ejecutar `wrangler login` sin `--scopes` solicitaría todos los scopes disponibles, incluidos ámbitos de Pages, correo, rutas, zonas y otros servicios fuera del encargo. No se ejecutó.
- `--use-keyring` existe, pero en Windows requiere `@napi-rs/keyring`. No está instalado ni local ni globalmente; la documentación indica una instalación diferida al usarlo por primera vez. Como esta vuelta prohíbe instalaciones o upgrades, no se activó y no se permitió el almacenamiento TOML en texto plano.
- No se abrió navegador, no se generó ni mostró URL/código OAuth y no se pidió a Marcos aceptar consentimiento alguno.

**Bloqueo actual:** falta autorización expresa para que Wrangler descargue una vez el componente oficial `@napi-rs/keyring` (aprox. 1,9 MB) al ejecutar `--use-keyring` en Windows. Sin él, Wrangler usaría el archivo TOML en texto plano, que no se acepta. Tras autorizar esa instalación, el único flujo preparado es `npx wrangler login --scopes account:read user:read workers_scripts:write d1:write --use-keyring`; Marcos debe aprobar personalmente la pantalla. No se debe usar el conjunto predeterminado ni añadir Pages, DNS, correo, rutas u otros scopes.

## Límites respetados

No se tocaron secretos, correo, bindings productivos, D1, R2, Worker, Pages, DNS, otros servicios, chat, planes ni pagos. No se gastó dinero. No se usó Time Travel. No se modificaron los checkouts de trabajo ni los equipos de QA.
