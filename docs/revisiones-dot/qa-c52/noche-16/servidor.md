# Come Feliz · Servidor y respaldo · Noche del 16-dic-2026

## Alcance

Informe de despliegue `docs/DESPLIEGUE-HECHO-2026-12-16.md` en a466ed34. Declara C51 `c532683c10c4f6d7cf70a51ce6f8b39a14bb8f7e` más 0025 y Worker de5f7bae-b058-47a8-884e-9703fbe1e407. Las pruebas locales usan ese árbol de servidor, sin diferencias rastreadas. No se consultó el panel de producción para reconfirmar la versión actual.

### Lectura pública · PASA

16-dic, desde las 22:00 UTC−4. GET sin autenticación ni envío de formularios. [Resultados por URL y SHA-256 del cuerpo](serverEvidence/get.json).

| Ruta | api.comefeliz.app y come-feliz-server.marcosfeliz.workers.dev | Marcadores |
|---|---|---|
| /health | 200 en ambos | JSON ok=true |
| /privacy | 200 en ambos | 14 días, copias de seguridad y /delete-account |
| /terms | 200 en ambos | 14 días, privacidad y soporte |
| /support | 200 en ambos | WhatsApp, preguntas frecuentes y /delete-account |
| /delete-account | 200 en ambos | 14 días, copias de seguridad y eliminar |

En las cuatro rutas legales, comefeliz.app devuelve 301 a www.comefeliz.app y luego 302 a api.comefeliz.app conservando la ruta. Destino 200 verificado por separado. En API, /panel sin sesión devolvió 404 como indica server/src/index.ts L221–223 y server/wrangler.jsonc L93 con mensajes apagados. Esto no demuestra las rutas protegidas **móviles** de p314. La comprobación web solo acredita disponibilidad y marcadores, sin dictamen legal.

## Pruebas locales · datos ficticios

Vitest en Node 24.21.0, 19 archivos explícitos con 2 trabajadores. [Resultados resumidos](serverEvidence/tests.json). Para repetir desde server, usar node node_modules/vitest/vitest.mjs run con las rutas de la tabla precedidas por test/ y --maxWorkers=2.

**Primer pase 321/322.** FALLA por tiempo en plans.test.ts, caso “limits each account's requests per hour”. Superó 5 s dos veces (5015 ms y 5047 ms). Al repetir el archivo con --maxWorkers=1 --testTimeout=60000, PASA 26/26 y ese caso tardó 8344 ms. Se pudo verificar el resultado funcional con más tiempo. El límite original sigue sin pasar y no se modificó. Una ejecución exploratoria con filtros parciales también seleccionó suites de estrés y se detuvo sin computar sus resultados. No se establece causa de la latencia.

| Archivo | Primer pase |
|---|---|
| alerts.test.ts | 6/6 |
| backup.test.ts | 11/11 |
| central-broadcasts.test.ts | 3/3 |
| central-copy-days.test.ts | 7/7 |
| chat-pdf.test.ts | 8/8 |
| chat.test.ts | 8/8 |
| client-care.test.ts | 12/12 |
| coach-assistant.test.ts | 21/21 |
| coach-keys.test.ts | 8/8 |
| coach-messages.test.ts | 108/108 |
| cobro.test.ts | 25/25 |
| delete-account-page.test.ts | 4/4 |
| maintenance.test.ts | 3/3 |
| plan-pdf-two-coaches.test.ts | 15/15 |
| plan-resend.test.ts | 4/4 |
| plans.test.ts | 25/26 |
| push.test.ts | 22/22 |
| review-demo.test.ts | 8/8 |
| session.test.ts | 23/23 |

p100 y p258. PASA local la notificación simulada, intervalo de seis horas y recuperación (alerts.test.ts). NO PROBADO el correo real. No se provocaron errores.
 
p107/166/212. PASA local el reenvío tras cambio de llave en plan-resend.test.ts L112 en adelante. PDF de plan p53 en plan-pdf-two-coaches.test.ts L110 y retención L203. Demo p106 en review-demo.test.ts L62. Ajustes de 28 días p139 en cobro.test.ts L260. NO PROBADO en producción el chat, cobro, PDF, notificaciones push y cambios reales de cuenta. Permanecen apagadas las funciones solicitadas. Estas suites no acreditan una entrega física, ni los recordatorios o el cierre del reto en Android.

## p318 · Copia del 17-dic NO PROBADO

Cron 08:17 UTC (04:17 RD) según server/wrangler.jsonc L19 y L46. Verificar después de esa hora la presencia, fecha UTC, tamaño positivo y ejecución del cron sin error para `come-feliz-backups/backups/come-feliz-2026-12-17.json.gz`. La existencia no prueba que se pueda restaurar. El informe de despliegue solo acredita la copia del 16-dic, 251 bytes a las 08:17:49 UTC.

**PASA la simulación de escritura, lectura y descompresión.** [Prueba](serverEvidence/simulation.mjs) y [resultado](serverEvidence/simulation.json). Se ejecutó backupDatabase con SQLite vacío, migraciones 0001–0025 y almacenamiento en memoria. Formato come-feliz-backup-v1, 20 tablas, cero filas. No se restauró D1 ni se accedió al contenido de R2.

**19 tablas excluidas, una más de las 18 registradas.** [Comparación reproducible](serverEvidence/schema.py) y [listas exactas](serverEvidence/schema.json). El esquema tiene 39 tablas y BACKUP_TABLES declara 21 nombres, pero solo 20 existen. photo_credits se crea en 0003 L6 y se elimina en 0004 L5. server/src/lib/backup.ts L78–89 consulta qué existe y la salta. La simulación confirmó cero consultas a esa tabla. No bloquea el respaldo.

| Tablas fuera del respaldo | Recomendación antes de cambiar la lista |
|---|---|
| chat_files, chat_file_parts | Prioridad alta. Las migraciones 0020 y 0022 reutilizan estas tablas para PDF y fotos. Decidir si se debe preservar el material entregado. Si se incluye, limitarlo a adjuntos vigentes y completos con sus referencias, cifrado y plazos de borrado. Excluir cargas temporales. |
| coach_messages | Considerar guardar contenido activo y estado de baja para recuperar avisos sin reenviar notificaciones antiguas. |
| ai_requests, usage, revenuecat_events | Evaluar mínimos contables e identificadores de operaciones para conciliar cuotas y evitar duplicaciones. Evitar restaurar procesos abiertos automáticamente. |
| ai_calls, ai_reports | Mantener fuera del respaldo general. Definir política separada de métricas y conservación de reportes si se requieren. |
| auth_nonces, auth_used_tokens, session_timestamps, coach_app_state | Excluir del archivo general. Documentar renovación de sesiones y estado de sincronización tras recuperación. |
| codes, code_devices, push_tokens | Mantener fuera. Reemitir o registrar otra vez cuando proceda. |
| entitlement_cache, entitlement_invalidations | Recalcular derechos desde la fuente autorizada antes de habilitar compras. |
| redeem_attempts | Excluir contadores efímeros y reinicializar en recuperación. |
| alert_state | Mantener fuera si se acepta repetir un aviso. Solo registra el último envío por tipo de alerta según migración 0025. |

Ninguna modificación de políticas, código, registros remotos o servicios. Para ejecutar schema.py y simulation.mjs se necesita el directorio local cf-worker-deploy-20261216 en la raíz de trabajo con el commit indicado.

## SHA-256 de archivos adjuntos

- get.json `5571dc119227618214f5d4778e3fadeb294fa314b7c6873b88b25358cf18d534`
- tests.json `7162ae45c6afe6efb12b2f997c2151ac0c7c2f685443ef028d20fc3927c29146`
- simulation.mjs `56ade178a2ec5a9011653848b90fcdd52e1a2114499cca13f526efde9e4cced1`
- simulation.json `d8b1212535d07d1911b01f107aebea6cf29bc1faa173e4d33ccecb3a7ee5145f`
- schema.py `aded02c2a5190470c6d3c1f2d1046eae00597880190ea3dec462ceec82c3bdc2`
- schema.json `52fe4f86397bf6ba49fb102c662ff226b9728ad6b42d8d0109909b140a736bc8`
