# Diseño: anuncio del coach a todos sus clientes en el hilo (L3-30, ampliación)

Estado: IMPLEMENTADO en la Central (solo coach-app, sin tocar el servidor) con las decisiones del dueño: se SUMA al aviso corto;
cliente activo = plan personalizado vigente y llave sin cambiar; horario 8:00 a 20:00 de Santo Domingo. Reglas y pruebas:
`coach-app/src/broadcastSend.ts`, `server/test/central-broadcast-send.test.ts`, `coach-app/README.md`. Nada se envió ni se desplegó.

## Qué existe hoy

- **Ya hecho (L3-30, decisión del 8 dic 2026):** «📣 Mensajes para todos» en la Central
  (`coach-app/src/renderer/app.ts`, `broadcastsPane`) y rutas firmadas `/v1/coach-app/broadcast-list|create|delete`
  (`server/src/routes/coachBroadcasts.ts`, pruebas en `server/test/central-broadcasts.test.ts`).
  Es un **aviso corto arriba en la app** (1, 3 o 7 días, notificación opcional), un único registro en el servidor,
  NO un mensaje por cliente en su chat.
- Ya tiene: tope de 280 caracteres, confirmación previa con `confirm()`, avisos de marca (`brandWarnings`),
  interruptor `COACH_MESSAGES_ENABLED` (apagado = 503 `not_enabled` y la Central lo dice).
- El chat (`/v1/chat/*`, `/v1/coach-app/send`) va con cajas cifradas `cf-box-v1`: el servidor no puede leer ni escribir
  texto en un hilo; solo el programa del coach puede sellar un mensaje para la llave de cada cliente
  (`CoachClient.sendText(client, clientKey, text)` en `coach-app/src/core.ts`). Interruptor del chat: `CHAT_ENABLED`
  (`chatEnabled(env)` en `server/src/env.ts`).
- No encontré en `docs/` texto de «p164» ni de un horario permitido de envío para mensajes masivos.

## Qué falta (lo pedido: un mensaje por cliente en su hilo)

Hay que sellar el mismo texto una vez por cliente activo, en el programa del coach. Es posible sin cambiar el servidor,
pero no es «mínimo seguro» porque:

1. **Ambigüedad de producto:** el aviso de arriba ya cubre «anuncio único para todos». Duplicarlo en cada hilo cambia
   lo que ve el cliente (N notificaciones «Marcos te respondió», sin texto) y puede confundirse con una respuesta personal.
   Marcos debe decidir si quiere esto, o si basta el aviso actual.
2. **Cambio de llave:** `sendText` lanza `ClientKeyChanged` si la llave de un cliente cambió sin aceptarse; el envío debe
   saltar a esos clientes y contarlos, no abortar todo.
3. **Límites:** 60 textos por hora por cliente (`CHAT_LIMITS.textPerHour`) y 2000 peticiones por hora del coach
   (`coachRequestsPerHour`), más 300 por minuto por IP. Con muchos clientes hay que enviar en tandas con pausa.
4. **Elegibles:** el chat exige plan personalizado (`chatEligible`, 403 `plan_required`); «clientes activos» necesita
   una definición (hilo con actividad en X días + plan vigente + no de prueba/sandbox).
5. **Envío parcial:** si se corta a medias, hay que guardar en la Central quién ya lo recibió (idempotencia con un `id`
   de mensaje fijo por cliente y anuncio) para poder reanudar sin duplicar.
6. **Horario:** no hay regla escrita; falta que Marcos fije horas permitidas (p. ej. no de noche).

## Plan propuesto (cuando Marcos confirme 1 y 6)

- Solo `coach-app` (sin tocar servidor ni Cloudflare): botón «Enviar a todos en su chat» dentro de «Mensajes para todos».
- Deshabilitado, con mensaje claro, si el chat está apagado (`CHAT_ENABLED` off: la lista de hilos ya responde 503
  `not_enabled`; mostrar «El chat está apagado; no se puede enviar») o si falta la llave de algún cliente.
- Texto único, máximo 280 caracteres, mismos avisos de marca, sin promesas médicas ni «garantizado».
- Pantalla previa: «Se enviará a N clientes» con la lista de nombres y los N omitidos (llave cambiada, sin plan);
  el envío arranca solo con un segundo clic en «Enviar ahora»; nunca automático ni programado.
- Envío en tandas (p. ej. 20 por minuto), id determinista `bc-<anuncio>-<cliente>`, informe final «enviados / omitidos / fallidos»,
  botón «Reintentar solo los fallidos».
- Función pura `planBroadcastSend(threads, now)` en `coach-app/src/core.ts` con pruebas (conteo, omitidos, tope, chat apagado);
  `coach-app` no tiene hoy runner de pruebas propio, habría que añadirlo o probarla desde `server/test`.

## Pendiente de decidir

- ¿Sustituye al aviso de arriba o se suma?
- Definición de «cliente activo» y horario permitido.
- Si las notificaciones a N teléfonos a la vez son aceptables.
