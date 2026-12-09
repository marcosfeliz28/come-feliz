# Central de Marcos: el programa para la PC del coach

Diseño del 19 de octubre de 2026. Es la «Central de Marcos en su laptop» de la propuesta de «Retos y planes»
(fase C), ampliada con lo que pidió el dueño ese día:
- subir dietas por cliente y modificar rutinas;
- chat con los clientes, con mensajes escritos y de audio, y aviso en el teléfono cuando Marcos responde;
- remitir a WhatsApp cuando haga falta.

**Estado (19 de octubre de 2026):**
- **C1** hecha: el cifrado.
- **C2** hecha y publicada, pero apagada: el chat en el servidor.
- **C4**, primera parte, hecha: el programa de la PC con el chat de texto y audio (`coach-app/`).
- **C6** hecha, apagada: dietas y rutinas por cliente. Se escriben en el programa y el cliente las ve en «Mi plan».
- **C7** hecha: el reto de 21 días se edita en el programa (comidas y rutina de cada día) y se publica. La app usa la versión publicada, firmada por el servidor, en lugar del ejemplo.
- **C9** hecha (5 de noviembre): notas privadas y etiquetas por cliente, respuestas guardadas con `{nombre}` y la
  lista «Necesitan atención» (quien espera respuesta y quien lleva 7 días o más sin escribir; la etiqueta «pausa» lo
  saca de esa lista). Todo queda **solo en la PC**, cifrado por Windows; el servidor no lo ve. **Ojo:** la copia
  de la llave no incluye las notas: si se pierde la PC, se pierden las notas (los mensajes no).
- **Revisión semanal** hecha (5 de noviembre): el cliente la envía por el chat cifrado y la Central la muestra como
  tarjeta. Sale con el chat.
- **Fase C** hecha (24 de noviembre), apagada: formulario cifrado en la app, «Planes por hacer» en la Central,
  plan v:2, entregar y no viable (`FASE_C_PLAN_PERSONALIZADO.md`). Cubre C5 (formulario) salvo las preguntas
  definitivas de Marcos.
- **Falta** de C3 los audios y avisos en la app, y C8.

## Qué es

Un programa para Windows (también funciona en Mac) que Marcos instala en su PC. No es una página web: la
llave que abre los datos de los clientes vive **solo en esa PC**.

| Pantalla | Qué hace |
|---|---|
| Clientes | Lista de clientes con plan o reto: estado, días que lleva y último mensaje. Busca por nombre o apodo |
| Ficha del cliente | Formulario de salud, marcas del reto, peso si lo comparte, historial de planes entregados |
| Chat | Mensajes escritos y de audio con cada cliente. Escuchar, responder escribiendo o con audio, adjuntar el plan y botón «Sigamos por WhatsApp» |
| Planes y dietas | Crear el plan de un cliente desde una plantilla (menús, porciones y notas), cambiarlo, entregarlo, o marcarlo «en revisión» o «no viable» |
| Rutinas | Editar las rutinas de los retos y crear rutinas propias por cliente, con los ejercicios de la biblioteca |
| Mensajes del coach | Los avisos generales que ya existen (`/panel`), ahora dentro del programa |
| Reportes de la IA | Lo que los clientes reportaron de la foto con IA |
| Ajustes y seguridad | Llave del programa, copia de seguridad cifrada de la llave, sesiones abiertas, cerrar todo |

## Seguridad: las reglas

1. **Cifrado de extremo a extremo** de lo sensible: formulario de salud, fotos, mensajes, audios y planes.
   - El teléfono del cliente cifra con la llave pública de Marcos.
   - El programa de Marcos cifra con la llave pública de cada cliente.
   - El servidor (Cloudflare) guarda solo datos cifrados que no puede leer. Si alguien robara la base de datos,
     solo vería datos ilegibles.
2. **Sin contraseña que robar.**
   - El programa crea al instalarse una llave Ed25519 y firma cada petición.
   - El servidor solo acepta la llave pública que Marcos registra una vez (`COACH_PUBLIC_KEY`).
   - Si se pierde la PC: «Cerrar todo» desde otra PC con la copia de la llave, o cambiar la llave en el servidor.
3. **Copia de la llave.** Si se pierde la llave sin copia, no hay forma de leer lo cifrado. El programa obliga a
   guardar una copia cifrada con una frase que solo sabe Marcos, en un USB o en su nube.
4. **Notificaciones sin contenido.** El aviso al teléfono dice «Marcos te respondió», nunca el texto, porque
   las notificaciones pasan por Apple, Google y Expo.
5. **Audios.**
   - Hasta 2 minutos, comprimidos (unos 200 KB) y cifrados.
   - En el teléfono hace falta el permiso de micrófono, que hoy la app **no pide**. Hay que añadirlo con su
     texto y actualizar las declaraciones de privacidad de las tiendas.
6. **Retención.**
   - Los mensajes se borran a los 12 meses, o cuando el cliente borra su cuenta o sus datos del plan.
   - Los audios, a los 90 días.
   - Plazos **A VERIFICAR** con el abogado.
7. **Límites.** Por cliente y hora, mensajes y audios con tamaño máximo, como el resto del servidor.
8. **Lo que nunca hace:**
   - mostrar a Marcos como médico o nutricionista;
   - prometer resultados;
   - nombrar suplementos.

   Los textos del chat los escribe Marcos; la app del cliente no genera respuestas con IA. Opcional y apagado por defecto:
   el asistente de Marcos (docs/ASISTENTE_COACH_CLAUDE.md) redacta borradores que Marcos revisa, y solo con su
   interruptor responde preguntas básicas, siempre rotuladas «Asistente de Marcos».

## Cómo se conecta

```
Teléfono del cliente ──(cifrado)──▶ Servidor Cloudflare (D1: solo datos cifrados) ◀──(cifrado, firmado)── PC de Marcos
        ▲                                     │
        └──── aviso «Marcos te respondió» ◀───┘ (Expo push, sin contenido)
```

**Servidor:** rutas nuevas `/v1/chat/*`, `/v1/coach-app/*` y `/v1/plan-content/*`.
- Las del cliente, con la sesión del teléfono y una cuenta vinculada.
- Las de Marcos, con la firma de la llave del programa.

**Programa:** Electron + React + TypeScript, con el mismo código de cifrado que la app (`@noble/curves`). Se
fabrica un instalador `.exe` para Windows. **A VERIFICAR:** el instalador sin firma de código hace que Windows
avise «aplicación desconocida». La firma cuesta dinero; se decide antes de entregarlo.

## Tandas

| Tanda | Qué | Depende de |
|---|---|---|
| C1 | Llaves y cifrado compartidos (app, servidor y programa), con pruebas | — |
| C2 | Servidor: chat (texto y audio cifrados), llave del coach, límites, retención y borrado | C1 |
| C3 | App: chat del cliente (texto y audio), permiso de micrófono y aviso en el teléfono | C2, versión nueva de la app |
| C4 | Programa de la PC: instalación, llave y copia, clientes y chat | C2 |
| C5 | Formulario de salud cifrado y su lectura en el programa | C1, preguntas definitivas de Marcos |
| C6 | Planes y dietas por cliente: crear, entregar y verlos en la app | C4, C5 |
| C7 | Rutinas: editar las de los retos y crear rutinas por cliente | C4 |
| C8 | Revisión de seguridad completa, pruebas en teléfonos y en la PC | Todo |

Cada tanda termina con pruebas, la tabla de archivos (CLAUDE.md) y una entrada en `AUDITORIA.md`. Nada se
despliega ni se publica sin el permiso del dueño, que el 19 de octubre dio para todo lo que Claude pueda hacer.

## Cambio de llave de un cliente (L3-32) y reenvío del plan (L1-17)

Decisión del 8 de diciembre de 2026. CL-039 se queda en L3-32; CL-040 se separó y es L1-17 (puerta 1B).

- **L3-32, mitad del teléfono (hecha).** La app enseña el código de seguridad de la llave del chat de ese teléfono, el mismo
  que la Central calcula para el cliente (`safetyCode`, `src/lib/e2e.ts`), en «Código de seguridad del chat»
  (`src/app/key-check.tsx`). Son 3 pasos: el código, un texto listo para copiar o enviar por WhatsApp, y qué hace el coach.
  Se llega desde el chat y desde los avisos de llave cambiada de Mi plan y del chequeo. Si el teléfono avisó de que cambió la
  llave del coach, el texto lleva también el código que llegó. El teléfono nunca acepta una llave nueva del coach desde ahí.
- **L3-32, mitad de la Central (pendiente, lote de la Central).** Hoy el aviso `ClientKeyChanged`
  (`coach-app/src/main.ts`, `friendly`) pide comparar los códigos «por otro medio». Falta el asistente de 3 pasos:
  1. pedir por WhatsApp el código que el cliente ve en «Código de seguridad del chat», con un texto listo para copiar;
  2. comparar ese código con el «código nuevo» que muestra la Central;
  3. aceptar la llave solo si coinciden.
- **L1-17, teléfono y servidor (hecho, 9 dic 2026; la Central, en su propio lote).** Comprobado en el código y en la prueba
  `server/test/plan-resend.test.ts`: un plan y su PDF se sellan solo para la llave del cliente de ese momento y la del
  coach (`keys[].to` de la caja), así que un teléfono nuevo no puede abrirlos (`open` → `not_for_me`).
  - **Teléfono** (`src/app/my-plan.tsx`, `src/lib/chatClient.ts`): si un plan no abre porque no está sellado para su
    llave (`oldKey`; no si un byte cambió o viene de otra llave), pide el reenvío una vez por carga con
    `POST /v1/chat/plan-resend { publicKey }` (solo la llave pública) y, cuando el servidor lo confirma, dice «Tu plan se
    está volviendo a enviar…», con el botón «Comprobar mi código de seguridad». Si falla lo dice y deja reintentar.
  - **Servidor** (`server/src/routes/chat.ts`): comprueba el pedido con los destinatarios públicos de las cajas y guarda la
    llave nueva en `chat_keys` (sin migración: esa fila es el pedido y `updated_at` dice cuándo cambió). No borra ni
    re-sella nada y nunca ve contenido. Detrás de `CHAT_ENABLED`, como `/v1/chat/plans`.
  - **Nada se reenvía ni se re-sella solo** en la app ni en el servidor: el asistente de cambio de llave de la Central
    (otro lote) reenvía los planes por las rutas existentes (`plan-version` como versión N+1 con un PDF nuevo, `plan-put`
    para los demás; una vez por llave). Los PDF enviados por el chat no se reenvían solos; el coach puede mandarlos otra vez.
  - **Para la Central** (otro lote, `coach-app/`; opcional para el asistente): `POST /v1/coach-app/plan-resend-list {}` (firmada) devuelve, por
    cliente, la llave actual, cuándo cambió y los planes cuya última versión (`planStale`) o PDF (`pdfStale`) esa llave no
    abre. Lo esperado: al aceptar la llave nueva tras comparar los códigos (L3-32), ofrecer «Reenviar el plan, versión N»:
    volver a subir el PDF (`uploadPlanPdf`), luego `sendPlanVersion` (compra entregada, activa o en pausa) o `sendPlan`
    con el mismo id, con el contenido guardado y una nota «Qué cambió» del tipo «Reenviado para tu teléfono nuevo». El plan
    sale de la lista solo. Las versiones anteriores siguen selladas para la llave vieja (no se borran ni se re-sellan).
    Detalle del contrato en `docs/API.md` (fase C).
