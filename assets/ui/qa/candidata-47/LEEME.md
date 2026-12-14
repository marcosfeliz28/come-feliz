# Candidata 47 (30eb837d) — solo servidor

Base: candidata 46 (e984e116). Bundle: `candidata-47-30eb837d.bundle` SHA-256 `630dcba89b4ac55717977109ff33db510c981bdf4bd3ccf5a3cb9c8fda0baf12`. Aplicar: `git fetch candidata-47-30eb837d.bundle wt/cand11:cand47`. La app no cambia.

Punto 258, aviso propio si el servidor falla:
- `server/src/lib/alerts.ts`: cuando la corrida programada (cada 10 min y la diaria) detecta un problema (reconciliacion de fotos con errores o caida, limpieza diaria, copia diaria a R2), manda UN correo al dueno, lo repite cada 6 horas si sigue y manda un correo de «todo en orden» cuando se arregla. El cuerpo solo lleva la etiqueta del problema, el tipo de error y 160 caracteres del mensaje: nunca ids ni datos de clientes. Enviar nunca puede romper el trabajo programado.
- Migracion `0025_alert_state.sql` (tabla alert_state: etiqueta y hora del ultimo aviso), solo agrega.
- `wrangler.jsonc`: binding `send_email` (ALERT_EMAIL, solo puede enviar a marcos.feliz@gmail.com, la direccion ya verificada en Email Routing) y variable ALERT_TO.
- Limite real: si el Worker entero esta caido no puede avisar. Eso lo cubre la alerta de incidentes de Cloudflare ya activa.
Verificado: vitest del servidor 74 archivos, 1154 OK (6 pruebas nuevas); tsc del servidor 0; `wrangler deploy --dry-run` reconoce los dos bindings. NO desplegado: para activarlo hay que aplicar la migracion 0025 a D1 y desplegar, y la remitente alertas@comefeliz.app debe funcionar con Email Routing. Se hace solo con orden de Marcos y se prueba con un correo de prueba.
