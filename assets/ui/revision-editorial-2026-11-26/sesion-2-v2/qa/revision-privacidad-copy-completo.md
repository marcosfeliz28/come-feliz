# Revisión completa del copy de privacidad · Formulario, Requisitos y Chat

27 de noviembre de 2026 · responsable: `/root/editorial_forms_chat`, autor del módulo. Alcance: lectura integral de las **329 líneas** de `modules/forms-chat.js`, ES/EN, textos visibles, estados, mensajes de acción y anuncios ARIA. Este informe no es una auditoría independiente de seguridad ni una política de privacidad de la app.

**Resultado:** se retiraron las promesas detectadas de privacidad, persistencia entre teléfonos y disponibilidad de audio no acreditadas. El cierre semántico de privacidad quedó congelado en SHA-256 **`1132a8c03d45e958cfc642579981056a05e1a8c6a208a74d73bd53d86dfd1c1e`**. No hay modificaciones de lógica, preguntas, contratos/precios, IDs, filtros, gates, tamaños, CSS o `src`. No se generó ni exportó ninguna imagen desde esta revisión.

## Origen y criterio

Root detectó al abrir el PNG que «Tus respuestas no salen del teléfono» era una promesa que A y B habían pasado. Se acepta el defecto: una frase copiada de la app no queda acreditada por existir en el código ni por un PASS visual. Root retiró del cierre ambas capturas de Requisitos y encargó a C archivarlas y repetir exportación/revisiones. Este informe no atribuye el hash de una fuente nueva a un PNG emitido antes.

Se releen el skill editorial y el prompt por pieza. Se revisa el módulo completo, además de una búsqueda de `privacidad/privacy`, `cifrado/encrypt`, `teléfono/phone`, datos, permisos, conservación, borrador, persistencia y servidor. Las coincidencias se cotejan con los handlers y `CF.memory` en `core.js`; no se consideran pruebas de la infraestructura real. La rama Claude `191584d23a8a4dacf452bc7c91c1018ea431641b` contiene diseño/código de chat y referencias a cuenta, cifrado y audio; `FEATURES.chat=false`. Esa documentación no permite prometer aquí seguridad, conservación o activación futuras.

Clasificaciones:

- **MUESTRA verificada:** comportamiento de los controles locales inspeccionados, delimitado explícitamente a la demostración.
- **APP / DISEÑO previsto:** descripción de un acceso o flujo propuesto; no prueba activación, operación del servidor, permiso, lectura humana ni persistencia.
- **SIN POLÍTICA:** texto de preguntas, navegación, salud o rol, que no declara tratamiento de datos.
- **RETIRADO:** promesa que no se mantiene como copy vigente.

## Deltas exactos ES/EN

| Zona | Texto retirado | Texto vigente / decisión |
| --- | --- | --- |
| Lede Requisitos | ES: «Tus respuestas no salen del teléfono.» EN: «Your answers stay on your phone.» | ES: **«Responde antes de continuar.»** EN: **«Answer before continuing.»** SIN POLÍTICA. No promete residencia de datos ni hace pasar la muestra web por teléfono. |
| Chat sin cuenta | ES: «Así tu chat no se pierde si cambias de teléfono.» EN: «This keeps your chat if you change phones.» | Se suprime esa segunda oración. Permanece ES: «Para escribirle al coach, inicia sesión con Apple o Google en Ajustes.» EN: «To write to your coach, sign in with Apple or Google in Settings.» Se conserva el gate de cuenta, sin promesa de historial, sincronización o recuperación. |
| Resultado del formulario | ES: «No se enviaron datos. Tus respuestas permanecen solo en esta muestra mientras la mantengas abierta.» EN: «No data was sent. Your answers remain only in this demonstration while it stays open.» | ES: **«No se enviaron datos. Puedes volver a revisar las respuestas de esta muestra.»** EN: **«No data was sent. You can review the answers in this sample again.»** MUESTRA: describe el resultado local y la acción disponible; evita una frase absoluta de residencia/duración. |
| Micrófono bloqueado | ES: «Actívalo en los ajustes del teléfono para grabar un audio.» EN: «Enable it in your phone settings to record audio.» | ES: **«Estado de ejemplo: acceso al micrófono desactivado. La muestra no graba ni cambia permisos.»** EN: **«Sample state: microphone access disabled. The demonstration does not record or change permissions.»** MUESTRA; no atribuye un permiso real observado. |
| Error de audio | ES: «Vuelve a intentarlo desde la app del teléfono.» EN: «Please try again from the phone app.» | ES: **«Estado de audio de ejemplo. La muestra no graba ni reproduce notas de voz.»** EN: **«Sample audio state. The demonstration does not record or play voice notes.»** MUESTRA. |
| Acción de Ajustes en chat | ES: «En el teléfono, esta acción abre Ajustes. La muestra no cambia permisos ni cuentas.» EN: «On your phone, this opens Settings. The demonstration does not change permissions or accounts.» | ES: **«La apertura de Ajustes es una acción prevista para la app. La muestra no abre ajustes ni cambia permisos o cuentas.»** EN: **«Opening Settings is a planned action for the app. The demonstration does not open settings or change permissions or accounts.»** APP / DISEÑO + límite de MUESTRA. |
| Acción Audio | ES: «Esta muestra no graba ni solicita acceso al micrófono. En la app del teléfono podrás grabar una nota de voz.» EN: «This demonstration does not record or request microphone access. You can record a voice note in the phone app.» | ES: **«Esta muestra no graba ni solicita acceso al micrófono. La grabación de notas de voz es un diseño previsto para la app.»** EN: **«This demonstration does not record or request microphone access. Voice-note recording is a planned design for the app.»** No promete disponibilidad actual o futura al usuario. |
| CTA de Requisitos | ES: «Ver si es para mí». EN: «Check suitability». | ES: **«Comprobar requisitos»**. EN: **«Check requirements»**. SIN POLÍTICA; corrección semántica coherente con preguntas provisionales, sin juicio de idoneidad clínica. ID `eligibility-submit`, gate y tamaño intactos. |

También se cotejan los deltas éticos anteriores que ya estaban guardados antes de este hallazgo:

| Zona | Copy actual cotejado | Clasificación |
| --- | --- | --- |
| Privacidad de chat | ES: «Chat de ejemplo. Estos controles no activan avisos ni envío de mensajes.» EN: «Sample chat. These controls do not enable notifications or send messages.» | MUESTRA. Sustituyó la promesa de cifrado futuro; no acredita cifrado, confidencialidad o acceso exclusivo en la app. |
| Consentimiento de plan | ES: «Entiendo que el plan lo prepara un coach, no un médico, y que no sustituye la atención médica.» EN: «I understand that a coach, not a doctor, prepares the plan, and that it does not replace medical care.» | SIN POLÍTICA. Ya no contiene la promesa de que las respuestas se usarían únicamente para preparar el plan. |
| Resultado completo / restrictivo | «Respuestas completas» / «Answers complete»; «Revisión de salud necesaria» / «Health review needed», restricción de **esta vista previa** y consulta médica. | SIN POLÍTICA; no diagnóstico ni idoneidad clínica acreditados. Se mantienen preguntas, filtro y exclusión. |

## Cotejo del resto del copy, no limitado al consentimiento o resultado

| Texto concreto ES / EN | Clasificación y límite |
| --- | --- |
| «Cuestionario de muestra» / «Sample questionnaire»; «Requisitos de ejemplo» / «Sample requirements»; «Conversación de ejemplo» / «Sample conversation»; «Mensajes de ejemplo» / «Sample messages» | MUESTRA. Identifican contenido sintético; no aval clínico o garantía de seguridad. |
| «Marcos leerá tus respuestas antes de preparar el plan.» / «Marcos will read your answers before preparing your plan.» | APP / DISEÑO de flujo, junto a la insignia de cuestionario de muestra. No es recibo de envío ni prueba de lectura por Marcos; este prototipo no entrega respuestas a una persona. No declara finalidad exclusiva, seguridad, plazo de conservación ni política de uso. |
| Ocho preguntas y sus opciones, cinco preguntas de salud y filtro por perfil; «Si dices que sí, cuéntaselo a Marcos en la siguiente pregunta.» / «If you answer yes, tell Marcos in the next question.» | SIN POLÍTICA: solicitan información en el flujo propuesto. Son provisionales, no cuestionario clínico validado. No se alteraron sus palabras por esta auditoría. No se deben introducir datos personales reales en la muestra. |
| Consentimiento de formulario sobre rol de coach y consulta médica; consentimiento de guía «es orientativa y no sustituye a mi médico ni a un nutricionista» / «is general guidance and does not replace my doctor or a nutritionist» | SIN POLÍTICA. No dicen cómo se almacenan, comparten o protegen respuestas. No acreditan un consentimiento de tratamiento de datos para una app real. |
| «Tus respuestas siguen aquí. Revisa la conexión y vuelve a intentarlo.» / «Your answers are still here. Check your connection and try again.» | MUESTRA / estado propuesto de error. Las ocho respuestas están efectivamente renderizadas y editables; no promete recuperación después de recarga, cierre o cambio de dispositivo. La muestra no consulta una conexión para enviar. |
| «Borrar respuestas» / «Clear answers»; «Esta acción vacía el cuestionario de la muestra.» / «This clears the demonstration questionnaire»; «Respuestas borradas» / «Answers cleared» | MUESTRA: vacía `CF.memory.intake` y restaura el cuestionario. No equivale a borrado seguro del navegador, del sistema o de copias de servidor. |
| «Demostración: no se enviaron datos.» / «Demonstration: no data was sent.» | MUESTRA: anuncio del handler local sin API de envío. No es garantía general sobre conexiones, telemetría o privacidad de una app alojada. |
| «No se pudo enviar. Tu borrador sigue aquí. Revisa la conexión e inténtalo otra vez.» / «Could not send. Your draft is still here. Check your connection and try again.» | MUESTRA / error propuesto: el texto sigue en el textarea. No promete persistencia del borrador tras recarga, otra sesión o dispositivo. |
| «No se envió ningún mensaje. Tu borrador se conserva en esta muestra.» / «No message was sent. Your draft is kept in this demonstration.» | MUESTRA: el handler no añade un mensaje entregado ni borra el valor en RAM. No se interpreta como almacenamiento duradero o protección criptográfica. |
| «Se muestra la conversación de ejemplo. No se consultó un servidor.» / «The sample conversation is shown. No server was contacted.» | MUESTRA: el reintento solo hace `CF.refresh` local. Se refiere a esa acción; cargar HTML/fuentes/recursos del visor sí usa el servidor web local. No es una declaración global de ausencia de red. |
| «Privacidad y avisos» / «Privacy and notifications»; «Avisarme cuando Marcos responda» / «Notify me when Marcos replies» | Título y control de un diseño de preferencia, subordinados al párrafo explícito de chat de ejemplo. No afirman cifrado ni un aviso activado. El interruptor solo cambia el booleano de muestra. |
| «Preferencia de ejemplo actualizada. No se activaron avisos en el teléfono.» / «Sample preference updated. No phone notifications were activated.» | MUESTRA: no se invoca API de notificaciones o permisos. No es prueba realizada en un teléfono ni descripción de una política futura. |
| «En la app, esta acción abre WhatsApp. La muestra no abre la aplicación ni envía mensajes.» / «In the app, this opens WhatsApp. The demonstration does not open the app or send messages.» | APP / DISEÑO del acceso externo cotejado + límite de MUESTRA. El handler de este prototipo no abre enlace, aplicación ni mensaje. No promete privacidad del servicio externo. |
| «En la app, esta acción abre Ajustes. La muestra no inicia sesión ni abre cuentas.» / «In the app, this opens Settings. The demonstration does not sign in or open accounts.» | APP / DISEÑO del acceso del formulario + límite de MUESTRA. No se enlazó cuenta ni se verificó proveedor o política de autenticación. |
| «Abrir ajustes del teléfono» / «Open phone settings», «Audio en el teléfono» / «Audio on your phone» | Etiquetas de acciones/estados propuestos, ahora acompañadas del cuerpo explícito de muestra o diseño previsto. No indican que se haya abierto un ajuste, recibido un permiso o probado un teléfono. |
| Resto de títulos, progreso, edición, revisión, campos opcionales, estados vacío/carga/no disponible, enlaces a Coach/Servicios y acciones de navegación | SIN POLÍTICA. Se leyeron también esas cadenas; no contienen otra promesa de privacidad, cifrado, conservación, acceso exclusivo o sincronización. Los estados son ejemplos, no operaciones de un servidor. |

El comentario de desarrollo inicial «no network, storage, microphone or permissions» es una abreviación sobre operaciones de este módulo, no copy de producto ni política. El dato se guarda temporalmente en **RAM (`CF.memory`)**; no se interpreta «storage» como ausencia de toda memoria o comunicación del entorno. No se acreditó borrado forense ni seguridad del navegador. No hay `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, almacenamiento persistente, grabación o solicitud de permisos en los handlers inspeccionados. Esto no demuestra las propiedades de un backend o aplicación móvil distintos.

## Prueba dirigida sobre el hash congelado

`qa/revision-privacidad-prueba-dirigida.json` registra **14 casos PASS**, siete flujos en ES y EN:

1. Lede/CTA de Requisitos, gate de respuestas/consentimiento y compra apagada.
2. Restricción de ejemplo, ausencia de compra y filtro masculino intacto.
3. Formulario en error con ocho respuestas; confirmación local; resultado de demostración y regreso a revisión.
4. Chat sin cuenta sin promesa de historial entre teléfonos; gate intacto y acción de Ajustes de muestra.
5. Micrófono bloqueado como estado de ejemplo y acción de Ajustes sin permisos.
6. Error de audio y aviso de diseño previsto, sin grabar o reproducir.
7. Privacidad de ejemplo, interruptor de avisos, envío simulado y borrador conservado en el textarea.

Se observaron **cero solicitudes de red provocadas por esas acciones**, cero llamadas a las APIs restringidas instrumentadas (`fetch`, beacon, micrófono, notificaciones y apertura de ventana) y cero errores JS. `node --check` PASS. La inspección de código complementa esa instrumentación; la prueba no representa una auditoría universal de seguridad. Core cotejado: SHA-256 `22c540d92d1cd81a969e0ee7282c850b6d64f80c3a06cd0ff00e0fc846176ede`.

## Versiones y comunicación

- Antes de la nueva lede: módulo `176699ce5119d366caac825d8f6802a0266053b711de78a9b59fed0bfb3b0f4e`.
- Solo lede neutral: `3bca6a49940e0d06216187619a7d20d2ccf6a8d15777e6a4fe955cdff72fba93`. C confirmó que una nueva captura clara salió con esta fuente; se conserva esa traza real.
- Retirada de persistencia y alcance de audio/ajustes/resultado: `6d975bbd4394bf85d01d9d7e462da853fe5d3db653b2b85abf2c976399ce079f`.
- CTA neutral y **cierre semántico de privacidad**: `1132a8c03d45e958cfc642579981056a05e1a8c6a208a74d73bd53d86dfd1c1e`.

Se informó directamente a root y C al guardar, y a A (`/root/auditoria_paridad`) y B (`/root/auditoria_imagenes_b`) tras el CTA final. C/root gestionan las capturas afectadas y sus nuevos pases; este informe no cierra un PNG ni hereda su PASS por equivalencia de fuentes. El propio autor no sustituye las dos revisiones independientes. No se afirma aprobación de Marcos, integración, prueba en app/teléfono, cifrado efectivo o impresión física.


## Delta tipográfico posterior · resumen, sin cambio de copy ético

Tras la corrección CSS de filas realizada por root, el diseñador detectó «entrenando?» sola en la segunda pregunta del resumen. Se añadió `reviewQuestion(q)` únicamente para unir «tienes entrenando?» con `\u00a0` en el rótulo ES de esa fila. Se conserva `intakeQuestions` sin mutación, la pregunta inicial y el nombre ARIA con sus espacios originales, EN, vocabulario visible, tamaño, respuestas y gates. No se tocó CSS ni se exportaron imágenes desde este pase.

Módulo actual SHA-256 **`e517013d7d217ec6282d12779d2cc49d4e485626a582210253531b172955abec`**. Este delta no contiene nuevas afirmaciones de privacidad; la prueba de privacidad de 14 casos conserva su hash original `1132a8c0…`, sin atribuirla a bytes posteriores. `node --check` PASS. `qa/formulario-review-tipografia-autor.json` registra 8 casos DOM PASS a320/390 ES/EN texto100/200: cero desborde, cero errores JS, Editar de al menos48px, pregunta inicial exacta, ARIA sin NBSP y regreso a las ocho filas. A390 ES el rótulo queda «¿Cuánta experiencia» / «tienes entrenando?». C y root recibieron hash y evidencia para la nueva exportación/revisión; no se hereda un PASS del PNG anterior.


## Anexo de versiones verificadas por reconstrucción

`1132a8c03d45e958cfc642579981056a05e1a8c6a208a74d73bd53d86dfd1c1e` fue el archivo del cierre semántico de privacidad y de su prueba dirigida de14casos; **no se identifica como archivo actual**. La siguiente versión `e517013d7d217ec6282d12779d2cc49d4e485626a582210253531b172955abec` incorporó exclusivamente el helper `reviewQuestion` y su única llamada en el rótulo del resumen. No son los mismos bytes.

Se verificó la diferencia exactamente: en memoria se retiró la línea del helper y se restauró `E(reviewQuestion(q))` a `E(T(q.text[0], q.text[1]))`; el resultado reconstruye SHA-256 **1132a8c03d45e958cfc642579981056a05e1a8c6a208a74d73bd53d86dfd1c1e**. El módulo no se reescribió para esta comprobación. Evidencia: `qa/privacidad-comparacion-versiones.json`. La historia de las pruebas y capturas conserva su hash real y no se hereda a un archivo distinto.


## Etiqueta de ejemplo en el error desplazado

El diseñador y B detectaron antes de exportar el error de formulario que la insignia de muestra de cabecera quedaba fuera de la captura con `scroll=end`. Se cambió **solo** el título `m.problem` de «No se pudo enviar» / «Could not send» a **«No se pudo enviar · Ejemplo» / «Could not send · Example»**. El contexto ahora acompaña la alerta sin crear otro aviso. No cambia lógica, datos, preguntas, gate, CSS o tamaño.

Archivo actual tras este delta: SHA-256 **`b1062b5554eab73f85d4331f6117b0a63d70f55df94b65ad50ad588e3776ef2c`**. La cadena de versiones se verificó por bytes: al retirar únicamente el sufijo de ejemplo ES/EN se reconstruye `e517013d…955abec`; al retirar de esa versión solo el helper/call tipográfico se reconstruye el cierre semántico `1132a8c0…dfd1c1e`. Véase `qa/privacidad-comparacion-versiones.json`. Los hashes de las pruebas históricas siguen refiriéndose a sus versiones respectivas. `node --check` PASS; no se produjeron imágenes.

Prueba `qa/formulario-error-contexto-autor.json`: a100% el título y Reintentar son visibles en `scroll=end` a320/390 ES/EN; la captura objetivo390ESoscuro tiene título y445..465, Reintentar y567..621. Al200%, el final absoluto coloca la alerta por encima del área visible en320ES/EN y parcialmente en390ES, por altura de los controles inferiores;390EN200 sí la mantiene. Se registra **REVISAR para esa condición de captura**, sin convertir la disponibilidad del contenido por desplazamiento en pérdida de respuestas ni atribuir PASS al final absoluto. Ocho respuestas y cero errores JS en todos los casos. C y root recibieron el hallazgo; no se modificó CSS/lógica para encajar una captura.


## Contexto final en CTA de error y versión vigente

Root aceptó la corrección localizada de la misma rama de error: «Reintentar envío» / «Retry sending» pasa a **«Reintentar · Ejemplo» / «Retry · Example»**, con el título de alerta que ya contiene Ejemplo. Archivo vigente: **SHA-256 `74a3bdcda65267247dc31bdb0f530e55de126f3eb3cb77f1171039a56e296476`**. Gate, consentimiento, datos, ID, tamaño y CSS intactos. La cadena inversa de bytes se comprobó completa: retirar solo el nuevo rótulo de CTA reconstruye `b1062b55…776ef2c`; retirar después solo Ejemplo del título reconstruye `e517013d…955abec`; retirar helper/call reconstruye el cierre semántico `1132a8c0…dfd1c1e`. Esas versiones no se identifican como archivo vigente. Evidencia: `qa/privacidad-comparacion-versiones.json`.

`qa/formulario-error-contexto-autor.json` corresponde ahora a **74a3**: ocho controles `scroll=end`,320/390,ES/EN,texto100/200, **PASS para la palabra de contexto Ejemplo/Example visible por entero en la CTA**, ocho respuestas preservadas y cero errores JS. No significa que toda la sección o todo el botón estén a la vez dentro de la captura: al200 el título sigue fuera en320ES/EN y390ES; en320ES200 el botón se ve parcialmente por arriba, pero Ejemplo está entero en y152.7..196.7 dentro del contenido y112.6..684. A100% título y botón están enteros en los cuatro escenarios; la captura nominal390ES muestra título y445..465 y CTA y567..621. Este límite se declaró a C y root antes de exportar; no se reduce la letra ni se oculta contenido para encajar. El resto sigue disponible por scroll. C produce el único PNG nominal, con revisión independiente de sus bytes. Este pase no produjo imágenes.


## Delta de contexto · chat vacío

A rechazó la captura de chat vacío por una invitación que sugería disponibilidad: se retiró únicamente «Escríbele a Marcos cuando quieras.» / «Write to Marcos whenever you like.». Copy vigente del estado vacío: **«Todavía no hay mensajes.» / «No messages yet.»**. Campo, acciones, flag, nominal y resto de estados se mantienen; no se toca CSS ni lógica. C archiva y reexporta la pieza afectada con los nuevos pases independientes.

Archivo vigente tras este delta: **SHA-256 `9d97a08e2fb5c77b08814910d0cfd8b470c4815dd0fa9bfe52a014e169097966`**. Restaurar solo la invitación retirada reconstruye exactamente `74a3bdcda65267247dc31bdb0f530e55de126f3eb3cb77f1171039a56e296476`, sin escribir esa versión en el módulo. Evidencia `qa/delta-chat-vacio-copy.json`: seis casos DOM ES/EN de empty/ready/off PASS, campo e insignia presentes en empty/ready, gate off intacto y cero errores JS. `node --check` PASS. Las pruebas históricas conservan sus hashes respectivos; no se atribuyen por ello a este archivo. Sin nuevas imágenes desde este pase. C y root informados al guardar.


## Delta de contexto · chat no disponible

B marcó REVISAR la captura aislada de chat off claro por falta de identificación de muestra. Se añadió **solo** la insignia compacta «Vista de ejemplo» / «Sample view» en esa rama, inmediatamente antes del estado. Se usa Vista y no Conversación porque no hay conversación. Copy, CTA, flag y aviso al clic permanecen intactos. C archiva y reexporta la pieza afectada con revisión independiente nueva.

Archivo vigente tras este delta: **SHA-256 `951c05b1f3fbc97734ba1970f42f0416dc5259cda671cbc26ed98003b81ba56a`**. Retirar solo esa llamada a `badge` reconstruye exactamente `9d97a08e2fb5c77b08814910d0cfd8b470c4815dd0fa9bfe52a014e169097966`. Evidencia `qa/delta-chat-off-contexto.json`: ocho casos DOM en claro,320/390,ES/EN,texto100/200 PASS; insignia legible y completa en el inicio del área desplazable, sin desborde; compositor ausente; CTA conserva el aviso explícito de muestra y no abre WhatsApp. Cero solicitudes causadas por la acción, ventanas nuevas o errores JS. `node --check` PASS. Las pruebas históricas mantienen sus hashes y no se atribuyen al archivo nuevo. Sin imágenes nuevas desde este pase. C y root informados al guardar.


## Clasificación elevada a RETIRADO · lectura de respuestas de muestra

La clasificación anterior de «Marcos leerá tus respuestas antes de preparar el plan.» / «Marcos will read your answers before preparing your plan.» como APP / DISEÑO previsto se conserva arriba como historia de esta auditoría, pero **ya no es el criterio vigente**. A y B detectaron que seguía prometiendo lectura de respuestas de muestra que no se envían. Se acepta ese límite: la frase se eleva a **COPY RETIRADO**, sin defenderla por paridad con la app o por la insignia de muestra. Root autorizó sustituir solo la lede por **«Preguntas para preparar un plan de entrenamiento.» / «Questions to help prepare a training plan.»**. No se alteraron preguntas, opciones, contratos, lógica, estados o estilos.

Archivo vigente: **SHA-256 `6c2bb998148356e243561be42742f2485205b1c91d09f468bd90e7fe4a557d52`**. Restaurar únicamente esa lede reconstruye el hash anterior `951c05b1f3fbc97734ba1970f42f0416dc5259cda671cbc26ed98003b81ba56a`. Evidencia de alcance: `qa/alcance-lede-formulario-antes.json`, `qa/alcance-lede-formulario-despues.json` y `qa/delta-lede-formulario-neutral.json`, siete vistas de la cola cotejadas en DOM sin capturas. Solo cambian los encabezados de **formulario-light-390**, **formulario-dark-390** y **formulario-en-dark-320**. Los resúmenes ES claro/oscuro, error/end y resumen EN200 usan otro `U.head`; conservan encabezado idéntico y ocho filas. Por tanto, de los PNG ES anteriores afectados son **dos arranques**, no los resúmenes. Los otros estados del formulario que reutilizan `title` reciben también la lede neutral por la misma única sustitución.

`node --check` y cotejo dirigido PASS. Se informó a C, A, B y root con fuente y alcance para archivar/reexportar solo las piezas afectadas y repetir sus revisiones. No se produjeron imágenes desde este pase ni se atribuye la nueva fuente a un PNG anterior.
