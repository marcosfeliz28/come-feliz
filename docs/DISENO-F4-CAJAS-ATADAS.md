# Diseño F4: cajas cifradas atadas a su mensaje

**Estado:** solo diseño (7 dic. 2026). No hay código. Cierra el hallazgo **F4** de `docs/AUDITORIA-SEGURIDAD-2026-12-07.md`
(punto 66 de `docs/AUDITORIA-PLANES.md`). Requiere una salida coordinada de **app, servidor y Central de Marcos**, por eso
no se implementa junto con el resto del punto 66.

## 1. El problema

Hoy una caja `cf-box-v1` (`src/lib/e2e.ts`) autentica **quién** la envió y **a quién** va, pero no **a qué mensaje
pertenece**. Los datos autenticados del contenido (`contentAad`) son solo `come-feliz/cf-box-v1 \n from \n eph`. El
identificador del mensaje (`id`), su tipo (`kind`: `text`, `audio`, `pdf`) y el hilo (el cliente) viajan **fuera** de la caja,
en el JSON que guarda el servidor, y el servidor los elige o puede cambiarlos.

Un servidor malicioso o comprometido, que no puede leer ni fabricar una caja, sí puede:

| Ataque | Ejemplo | Hoy |
|---|---|---|
| **Reetiquetar el tipo** | Mostrar la caja de un audio como `text`, o la cabecera de un PDF como mensaje | La app falla al decodificar o muestra basura; no hay detección criptográfica |
| **Mover entre hilos** | Entregar a un cliente B una caja que Marcos envió al cliente A, si ambos tienen la llave del coach como destinatario | **Se abre**: la caja va del coach y lleva una entrada para la llave del coach; para B la entrada propia es la de B, así que en la práctica solo se abre si B es destinatario. Con cajas multidestinatario o una llave repetida, se abre en el hilo equivocado |
| **Repetir** | Reenviar la misma caja con otro `id` y `seq` (un mensaje "nuevo" que Marcos o el cliente nunca enviaron) | Se abre y se muestra como mensaje nuevo |
| **Intercambiar partes de PDF** | Mezclar partes de dos PDF del mismo remitente o repetir una parte | La cabecera trae un resumen (`joinPdf`), pero las partes no están atadas a su `id` ni a su posición |
| **Cambiar el plan o el formulario de sitio** | Entregar el plan de otro servicio del mismo cliente (`plan-put` con otro `id` o `serviceId`) | El `id` del plan no está en la caja |

El texto del mensaje, el remitente y la integridad de cada caja **sí** están protegidos; lo que falta es la **atadura al
contexto**.

## 2. Qué se ata

Cada caja nueva lleva un **contexto** (`ctx`) dentro de los datos autenticados. El destinatario lo reconstruye con lo que
recibió del servidor (`id`, `kind`, hilo) y la caja solo se abre si coincide.

| Uso | `t` | Campos atados |
|---|---|---|
| Mensaje de texto, audio, cabecera de PDF | `msg` | `id`, `kind`, `thread` |
| Parte de PDF | `part` | `id` del mensaje, `idx`, `total`, `thread` |
| Plan o dieta del coach | `plan` | `id` del plan, `kind` (`diet`, `routine`, `full`), `serviceId` (si hay), `thread` |
| Formulario de salud | `intake` | `serviceId`, `thread` |

- **`thread`** = el id de app del cliente (`cf_` + 43 caracteres, el mismo que la Central ya usa como clave de sus datos por
  cliente). Un hilo es siempre un par (cliente, coach): la llave del coach ya está en `from` o en los destinatarios.
- **`id`** lo elige el remitente **antes** de sellar (hoy `newId` en `src/lib/chatClient.ts` y `this.newId()` en
  `coach-app/src/core.ts`), así que se puede atar sin cambiar el orden de operaciones. El texto pendiente
  (`chatTextOutbox`) ya guarda `id`, caja y dueño juntos: no cambia el reintento exacto.
- Lo que **no** se ata, porque lo pone el servidor: `seq`, `createdAt`, `readAt`. Quedan sin autenticar (ver §7).

## 3. Formato `cf-box-v2`

```
SealedBox v2 = SealedBox v1 + { v: 2, ctx: { t, id, kind?, thread, idx?, total?, serviceId? } }
```

- Datos autenticados del contenido: `come-feliz/cf-box-v2 \n from \n eph \n ctxCanon`.
- **`ctxCanon`**: forma canónica, sin ambigüedad: campos en orden fijo, cada uno como `nombre=valor` con longitud previa
  (`len:valor`), sin JSON (el orden de las claves de JSON no es estable entre motores). Los números como enteros decimales sin
  ceros. Un campo ausente se escribe vacío, nunca se omite.
- La **envoltura de cada destinatario** (`xchacha20poly1305(kek, n, utf8(to))`) pasa a llevar también `ctxCanon`, y el HKDF de
  `wrapKey` lo incluye en su `info`. Así una caja con otro contexto falla **al abrir la llave**, antes de tocar el contenido.
- `ctx` viaja dentro de la caja guardada. El servidor lo valida solo en forma (tipos, largos, `thread` con el patrón de id, `id`
  con el patrón actual) y comprueba que **coincida con el `id`, `kind` y cliente de la petición**: es una comprobación de
  coherencia y para que errores de cliente se vean pronto, no una defensa (la defensa es del destinatario).
- Límite de tamaño: `ctx` ocupa menos de 300 bytes; los topes por tipo de `server/src/lib/chat.ts` se suben lo mismo.
- `open(box, me, expectedSender, expectedCtx)`: con `expectedCtx` obligatorio para v2. Una caja v2 abierta sin contexto
  esperado lanza `ctx_required`. Una caja v1 sigue abriéndose sin él (§4, §5).

## 4. Compatibilidad y despliegue

La app sale por las tiendas con días de retraso y los clientes tardan semanas en actualizarse; la Central se actualiza a mano.
Nunca puede haber un momento en que alguien **escriba** v2 y su destinatario no pueda **leerlo**. Por eso el orden es:

| Fase | Qué sale | Qué escribe | Qué lee |
|---|---|---|---|
| **0. Servidor tolerante** | Servidor: acepta cajas `v: 1` y `v: 2` (valida `ctx` si es v2), guarda tal cual. Bandera `CHAT_BOX_V2` apagada para anunciar | v1 | v1 |
| **1. Lectores** | App y Central: saben abrir v2 (y v1). **No escriben v2 todavía** | v1 | v1 y v2 |
| **2. Anuncio de capacidad** | App y Central publican `boxMax: 2`: la app en el registro de su llave (`/v1/chat/key`), la Central en sus peticiones firmadas. El servidor lo guarda y lo devuelve junto a la llave del otro lado (`chat/info`, `threads`) | v1 | v1 y v2 |
| **3. Escritores** | Cada lado escribe v2 **solo si el otro anunció `boxMax >= 2`**; si no, v1 | v2 o v1 | v1 y v2 |
| **4. Cierre** | Ver §5 | v2 | v2 (v1 solo historia) |

- El anuncio de capacidad lo da el **otro extremo** a través del servidor: un servidor malicioso puede ocultarlo (se queda en
  v1, que es el estado de hoy) pero no puede hacer que alguien escriba v2 a un lector que no lo entiende **a menos** que
  falsifique `boxMax: 2` de un cliente viejo: por eso el lector viejo falla con un error claro (`bad_box`), no con datos
  mal interpretados, y la fase 1 debe estar completa en la Central **antes** de la fase 3 en las apps.
- La Central abre las dos versiones siempre. La app, también: el historial v1 nunca se pierde.
- `SCHEMA` de las tablas del servidor: no cambia (la caja es un JSON opaco). Sí cambia la validación (`isBox`,
  `server/src/lib/chat.ts:65`: `raw.v !== 1`) y los topes.
- Texto pendiente (`chatTextOutbox`): su validación exige `box.v === 1`; debe aceptar 2. Un texto v1 pendiente al actualizar
  se envía como v1 (se mantiene exacto; no se vuelve a sellar).

## 5. Contra la degradación («downgrade»)

Un servidor puede quitar `ctx` y reemplazar una caja v2 por una v1 **solo si tiene una caja v1 válida** del mismo
remitente: no puede fabricarla. Pero sí puede reenviar una v1 vieja con un `id` nuevo. Mitigación, en la fase 4:

1. Cada lado guarda por cliente, en su almacenamiento protegido (SecureStore en la app, `settings.bin` en la Central), el
   `v2Desde` del otro: el `createdAt` y la posición de la primera caja v2 verificada que recibió de él.
2. Desde entonces, una caja **v1 del mismo remitente** con `seq` o `createdAt` posterior a `v2Desde` se marca «sin verificar» y
   **no se muestra como mensaje** (la Central la lista aparte; la app la oculta con un aviso en diagnóstico). Las anteriores
   se muestran como siempre.
3. `seq` y `createdAt` los pone el servidor, así que esto reduce el ataque pero no lo elimina para el historial v1: se dice
   así en la documentación. La protección completa es para lo que se escriba desde la fase 3.
4. Cuando la versión mínima de la app (`MIN_APP_VERSION`, si se define) y la Central superen la fase 3, el servidor deja de
   aceptar cajas v1 nuevas (`CHAT_BOX_V1_ACCEPT=false`) y los lectores muestran las v1 solo como historial.

## 6. Pruebas necesarias (cuando se implemente)

- `e2e`: un vector de prueba fijo (clave, `ctx`, caja) que app, Central y servidor comparten (mismos bytes en `ctxCanon`).
- Una caja v2 **no se abre** con cada campo cambiado por separado: `id`, `kind`, `thread`, `idx`, `total`, `serviceId`, `t`.
- Una caja v2 con `ctx` quitado o con v1 forzada pasa por la regla de §5.
- v1 sigue abriéndose en lectores v2; v2 falla con error claro en un lector v1 (prueba con el código actual).
- Servidor: acepta v1 y v2; rechaza v2 con `ctx` malformado o que no coincide con la petición; respeta los topes.
- Reintento exacto del texto pendiente con v2 (mismo `id` y misma caja, sin sellar de nuevo).
- Matriz de versiones app × servidor × Central (v1/v2 en cada extremo) en `server/test/chat-e2e.test.ts`.

## 7. Qué no cubre

- **Orden, omisión y retraso:** el servidor sigue pudiendo ocultar, retrasar o reordenar mensajes (`seq` no está
  autenticado). Para eso haría falta una cadena de hashes entre mensajes del mismo remitente (`prev` en `ctx`); queda
  fuera de F4 y se puede añadir en una `cf-box-v3` con el mismo mecanismo.
- **Servidor que controla la llave que se anuncia:** la fijación de llaves (B1) ya lo trata (llave del coach fija en la app,
  código de seguridad en la Central).
- **Asistente encendido (F5):** el texto pasa descifrado por el Worker; F4 no cambia eso.

## 8. Riesgos y reversa

- **Riesgo principal:** un bug en la forma canónica hace que cajas v2 válidas no se abran. Mitigación: vectores de prueba
  compartidos y fase 2 con `boxMax` apagado por bandera; la fase 3 se enciende por servidor (`CHAT_BOX_V2`) sin publicar
  una versión nueva.
- **Reversa:** apagar `CHAT_BOX_V2` hace que todos vuelvan a escribir v1 (los lectores v2 siguen abriendo lo ya enviado). No
  hay migración de datos que deshacer.
- **Orden de entrega:** servidor (fase 0) → Central y app con lectores (fase 1; la Central primero, porque se actualiza en
  minutos y la app en días) → capacidad (fase 2) → encender (fase 3). Cada paso se puede revertir solo.

## 9. Trabajo estimado y dueños

| Pieza | Archivos | Quién |
|---|---|---|
| Primitiva `seal`/`open` v2, `ctxCanon`, vectores | `src/lib/e2e.ts` (compartido por la app y la Central) | Claude código |
| Servidor: validación, `boxMax`, banderas | `server/src/lib/chat.ts`, `routes/chat.ts`, `routes/intake.ts`, `routes/plans.ts` | Claude código |
| App: contexto al enviar y abrir, `v2Desde`, texto pendiente | `src/lib/chatClient.ts`, `chatTextOutbox.ts`, `intakeSend.ts`, `chatPayload.ts` | Claude código |
| Central: contexto al enviar y abrir, `v2Desde`, aviso | `coach-app/src/core.ts`, `main.ts` | Claude código → PC-prueba |
| Salida | Versión nueva de la app (tiendas) y de la Central (`.exe`) | Marcos |
