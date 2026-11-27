# Formularios y chat · implementación editorial de Sesión 2 v2

27 de noviembre de 2026. Responsable: `/root/editorial_forms_chat`, autor del módulo. Este documento consolida las notas de implementación y sus correcciones. La revisión independiente de la interfaz corresponde a otros agentes; esta descripción no cierra capturas ni constituye aprobación de Marcos.

**Fuente vigente:** `modules/forms-chat.js`, SHA-256 `6c2bb998148356e243561be42742f2485205b1c91d09f468bd90e7fe4a557d52`. El cierre del conjunto de **42 PNG y de los PDF sigue pendiente**. No se modificó la interfaz ni se exportaron imágenes durante esta actualización documental.

## Fuentes y alcance

Se leyeron el skill editorial del repositorio, el prompt por pieza, el recuento, el contrato de módulos, `assets/AGENTS.md`, el prompt maestro y la auditoría anterior. El módulo registra tres páginas: `formulario`, `elegibilidad` y `chat`. El trabajo de este autor no cambia `src`, CSS, core ni los módulos de otros autores.

| Fuente cotejada | Uso y límite |
| --- | --- |
| `src/lib/intakeForm.ts`, `PROVISIONAL_QUESTIONS` e `INTAKE_CONFIRMATION` | Ocho preguntas y opciones españolas del snapshot inicial `b30103f7`; se cotejó después contra Claude `191584d23a8a4dacf452bc7c91c1018ea431641b`. Son provisionales, sin validación clínica acreditada. |
| `src/lib/plans.ts` y `plan-eligibility.tsx` | Cinco preguntas de salud, filtro de perfil, consentimiento y exclusión. El texto propuesto se neutraliza cuando el original sugiere idoneidad clínica o una política de datos no comprobada. |
| `src/app/chat.tsx`, traducciones y utilidades de chat | Estados y límite de texto de 4000 caracteres. El código de app describe audio y cuenta, pero `FEATURES.chat=false`; la maqueta no activa esos servicios ni acredita seguridad o sincronización. |
| Traducción EN | Traducción de diseño cotejada en el prototipo. No equivale a traducción aprobada de un cuestionario clínico. |

## Comportamiento vigente

### Formulario

El recorrido presenta ocho preguntas, revisión de las ocho respuestas, edición con retorno directo al resumen, confirmación obligatoria y un resultado explícito de demostración. Las preguntas opcionales aceptan una respuesta vacía. El error conserva las respuestas para revisar o corregir. El borrado pide confirmación y vacía el cuestionario de la muestra; no se presenta como borrado seguro de un sistema real.

La lede vigente es «Preguntas para preparar un plan de entrenamiento.» / «Questions to help prepare a training plan.». Se retiró «Marcos leerá tus respuestas…» porque prometía lectura de respuestas de muestra que no se envían. La clasificación anterior APP / DISEÑO previsto fue insuficiente y se conserva únicamente en el historial de auditoría.

El resumen usa otro encabezado: «Revisa tus respuestas» y «Puedes corregirlas antes de confirmar». El cambio de lede afecta a los dos arranques ES y al control de arranque EN de 320 px, no a los dos resúmenes ES, al error desplazado ni al resumen EN al 200 %. El helper `reviewQuestion` une «tienes entrenando?» solo en el rótulo ES del resumen; la pregunta inicial, sus opciones y el nombre ARIA conservan sus espacios originales.

El resultado dice «No se enviaron datos. Puedes volver a revisar las respuestas de esta muestra.». El error y la acción llevan su propio contexto: «No se pudo enviar · Ejemplo» / «Could not send · Example» y «Reintentar · Ejemplo» / «Retry · Example». No se crea un recibo de servidor ni una entrega falsa.

### Requisitos

El perfil desconocido conserva las cinco preguntas. `sex=male` omite únicamente la pregunta de embarazo/lactancia. Es necesario responder todas las preguntas mostradas y confirmar el consentimiento. Cualquier respuesta excluyente retira el acceso a compra; no hay atajo al formulario que eluda el requisito.

La lede es «Responde antes de continuar.» / «Answer before continuing.» y la acción «Comprobar requisitos» / «Check requirements». El identificador sintético `eligible` muestra «Respuestas completas» / «Answers complete», con compra deshabilitada. Ese resultado describe únicamente la finalización de las preguntas, sin acreditar idoneidad clínica. El resultado restrictivo dice «Revisión de salud necesaria» / «Health review needed», explica que las respuestas activaron una restricción de esta vista previa y recomienda consultar al médico. Su anuncio ARIA mantiene ese alcance.

El consentimiento de plan declara que lo prepara un coach y que no sustituye la atención médica; ya no promete una finalidad exclusiva para las respuestas. El consentimiento de guía conserva su alcance orientativo. La guía de ejemplo solo se menciona como capacidad de la app; aquí no se crea una guía ni un servicio real.

### Chat

Los escenarios modelados son `ready`, `empty`, `loading`, `load_error`/`error`, `send_error`, `off`, `no_account`, `mic_blocked`, `audio_error` y `sending`. Son selecciones de demostración, no resultados recibidos de una cuenta o servidor.

Las conversaciones previstas se identifican como ejemplo. El vacío dice únicamente «Todavía no hay mensajes.» / «No messages yet.». El estado `off` muestra la insignia «Vista de ejemplo» / «Sample view», sin llamarlo conversación. No se inventa una respuesta de Marcos. El borrador se mantiene en el textarea tras el intento local, sin añadir una burbuja o recibo de envío exitoso. El estado sin cuenta conserva el gate, pero ya no promete conservar un historial al cambiar de teléfono.

Privacidad muestra: «Chat de ejemplo. Estos controles no activan avisos ni envío de mensajes.» / «Sample chat. These controls do not enable notifications or send messages.». No se afirma cifrado presente o futuro, confidencialidad, recuperación entre dispositivos ni una política de datos de la app real. El interruptor cambia una preferencia de ejemplo y empieza apagado.

Audio bloqueado y error de audio se declaran estados de ejemplo. La muestra no graba, reproduce notas, solicita permisos ni abre Ajustes. El aviso de la acción Audio describe la grabación como diseño previsto para la app. WhatsApp conserva su acceso propuesto y, al pulsarlo en la muestra, explica que no abre la aplicación ni envía mensajes.

## Datos y transmisión: alcance exacto

Las respuestas y el borrador se representan temporalmente mediante `CF.memory` en esta página. Los handlers inspeccionados no contienen una API de envío ni una operación de guardado persistente. Eso no acredita una política global de privacidad, ausencia de toda red o persistencia, cifrado o borrado seguro. El visor carga HTML, estilos, fuentes e imágenes del servidor web local.

Las pruebas dirigidas registran las solicitudes y llamadas observadas durante acciones concretas. «Cero solicitudes causadas por la acción» no significa que toda la plataforma sea desconectada ni demuestra las propiedades del backend o de la app móvil. La revisión no ejecutó un servidor de chat, enlazó una cuenta, probó una política de conservación o verificó un teléfono. Se utilizan datos sintéticos; los parámetros de URL seleccionan escenarios de muestra.

## Verificación y versiones de prueba

Los resultados se atribuyen a los bytes medidos. Los pases anteriores no se renombran como pruebas completas de la fuente actual. La última comprobación dirigida usa la fuente `6c2bb998…a557d52`; las anteriores conservan su SHA en sus registros.

| Registro | Resultado y alcance |
| --- | --- |
| `validacion-funcional-independiente.md` | Barrido independiente histórico: 528 combinaciones nominales, 88 al 200 %, 18 estados ampliados y 11 recorridos. Incluye revalidaciones posteriores y reconoce que el pase inicial omitió la lede de privacidad de Requisitos. No sustituye el pase de cada PNG. |
| `/workspace/verify-forms-chat-integrated.cjs` y notas archivadas | Recorrido ES/EN de ocho preguntas, edición, consentimiento, exclusión, filtro, escapado y borrador. Se registraron cero solicitudes externas y errores JS en ese recorrido local. Es evidencia histórica de ingeniería, no una prueba móvil o de seguridad de producción. |
| `/workspace/forms-parameters-focus.json` | 24 parámetros de paso adversos y 12 comprobaciones de foco. `step=1.5` se normaliza; valores no finitos vuelven a 0, negativos a 0 y números finitos grandes a 7. El retorno enfoca título, grupo o contenido, no BODY. Registro local histórico. |
| `elegibilidad-tipografia-autor.json` | Ocho casos a 320/390, ES/EN, texto 100/200; grupo «o atracones?» sin desborde. Fuente `176699ce…b0f4e`. |
| `revision-privacidad-prueba-dirigida.json` | Catorce casos ES/EN, fuente `1132a8c0…dfd1c1e`. PASS del autor: cero solicitudes causadas por acciones, llamadas a las APIs restringidas instrumentadas o errores JS. No es auditoría independiente de seguridad. |
| `formulario-review-tipografia-autor.json` | Ocho casos a 320/390, ES/EN, texto 100/200, fuente `e517013d…955abec`: rótulo sin desborde, pregunta inicial y ARIA intactos, Editar de al menos 48 px y retorno a ocho filas. |
| `formulario-error-contexto-autor.json` | Ocho casos `scroll=end`, fuente `74a3bdcd…e296476`: PASS para Ejemplo/Example visible en la CTA. No afirma que todo el título o botón quede visible al 200 %. |
| `delta-chat-vacio-copy.json` | Seis casos ES/EN de `empty`, `ready` y `off`; gate y campos conservados, cero errores JS. Fuente `9d97a08e…097966`. |
| `delta-chat-off-contexto.json` | Ocho casos en claro a 320/390, ES/EN, texto 100/200: insignia completa, compositor ausente y aviso de muestra intacto; cero solicitudes de la acción, ventanas nuevas o errores JS. Fuente `951c05b1…81ba56a`. |
| `alcance-lede-formulario-antes.json`, `alcance-lede-formulario-despues.json`, `delta-lede-formulario-neutral.json` | Siete vistas antes/después. Solo cambian tres encabezados de arranque; los cuatro resúmenes/error conservan encabezado y ocho filas. La fuente posterior es `6c2bb998…a557d52`. Restaurar solo la lede anterior reconstruye `951c05b1…81ba56a`. |

`node --check` pasó sobre la fuente actual cuando se guardó el último delta. No se repitió un barrido general durante esta actualización documental.

En la prueba del error al 200 %, el título queda fuera del final absoluto en 320 ES/EN y 390 ES. En 320 ES, parte superior del botón también queda fuera, pero la palabra «Ejemplo» aparece completa en su segunda línea; todo el control sigue disponible por desplazamiento. A 100 %, título y botón están completos en las cuatro combinaciones. Estos límites están registrados y no se ocultan bajo un PASS genérico de captura.

## Selección de escenarios para revisión

| Parámetros | Contenido de muestra |
| --- | --- |
| `page=formulario` | Primer paso sin respuesta preseleccionada. |
| `page=formulario&stage=review` | Ocho respuestas sintéticas, confirmación inicialmente apagada. |
| `page=formulario&state=send_error` | Resumen con respuestas conservadas y error de ejemplo. |
| `page=formulario&state=sent` | Resultado local explícito, sin recibo de servidor. |
| `page=elegibilidad&state=eligible` | Respuestas completas de ejemplo y compra deshabilitada. |
| `page=elegibilidad&state=not_eligible` | Restricción de muestra, sin compra. |
| `page=elegibilidad&sex=male` | Cuatro preguntas; perfil desconocido conserva cinco. |
| `page=chat&state=send_error` | Mensaje previo diferente y borrador localizado. |
| `page=chat&state=mic_blocked` | Estado de micrófono de ejemplo y acción de Ajustes simulada. |

Estos parámetros no activan chat, compras, una cuenta o grabación en la app real.

## Historial trazable del módulo

| SHA-256 | Hito histórico; no equivale a archivo actual salvo la última fila |
| --- | --- |
| `8cfe39da542dd1e1e0f92e3f2441f3c1ce5ef2db76ac97284e57534f7150e862` | Párrafo de chat de ejemplo sin promesa de cifrado futuro. |
| `9753c1c450a2d70499b52996da36c0b2431c25e47b468239752012c89800d761` | Consentimiento de plan y resultado restrictivo neutrales. |
| `176699ce5119d366caac825d8f6802a0266053b711de78a9b59fed0bfb3b0f4e` | Ajuste de espacio no separable en Requisitos. |
| `3bca6a49940e0d06216187619a7d20d2ccf6a8d15777e6a4fe955cdff72fba93` | Lede de Requisitos sin promesa de residencia en teléfono. |
| `6d975bbd4394bf85d01d9d7e462da853fe5d3db653b2b85abf2c976399ce079f` | Retirada de persistencia entre teléfonos y alcance de audio/Ajustes. |
| `1132a8c03d45e958cfc642579981056a05e1a8c6a208a74d73bd53d86dfd1c1e` | Cierre semántico de privacidad y CTA Comprobar requisitos. |
| `e517013d7d217ec6282d12779d2cc49d4e485626a582210253531b172955abec` | Helper tipográfico exclusivo del rótulo de resumen. |
| `b1062b5554eab73f85d4331f6117b0a63d70f55df94b65ad50ad588e3776ef2c` | Ejemplo en el título del error de formulario. |
| `74a3bdcda65267247dc31bdb0f530e55de126f3eb3cb77f1171039a56e296476` | Ejemplo en la CTA de reintento. |
| `9d97a08e2fb5c77b08814910d0cfd8b470c4815dd0fa9bfe52a014e169097966` | Retirada de la invitación a escribir en chat vacío. |
| `951c05b1f3fbc97734ba1970f42f0416dc5259cda671cbc26ed98003b81ba56a` | Insignia Vista de ejemplo en chat no disponible. |
| `6c2bb998148356e243561be42742f2485205b1c91d09f468bd90e7fe4a557d52` | Fuente actual: lede neutral del formulario. |

`privacidad-comparacion-versiones.json` verifica la reconstrucción exacta de 74a3 → b106 → e517 → 1132 al retirar únicamente sus respectivos deltas. Los registros de chat vacío, chat off y lede neutral comprueban las tres reversiones posteriores. Los SHA de fuente registrados en una captura anterior no se sustituyen por el del módulo nuevo.

Las notas de origen y las versiones documentales previas se guardan sin alteración en `historial/`; su inventario y SHA están en `historial/documentacion-antes-actualizacion.json`. Contienen afirmaciones luego corregidas y no deben usarse como descripción vigente. El detalle de las retiradas está en `revision-privacidad-copy-completo.md`.

## Corrección de interpretación sobre Suplementos

El encargo exacto en Claude `191584d` dice: «Las dosis que ya están en el catálogo (con su fuente oficial o la etiqueta del fabricante) se mantienen; no las quites del diseño». La interpretación anterior de una instrucción directa «sin dosis» fue incorrecta. No se mantiene como criterio de trabajo. Root y el autor de Suplementos cotejan el bloque exacto de las dos fichas y sus nuevas revisiones; ese cierre sigue pendiente. Este documento no modifica el catálogo de la app ni prescribe cantidades.

## Estado de entrega y límites

Hay HTML/CSS/SVG editables y escenarios locales implementados. Los 42 PNG previstos y los PDF digitales siguen pendientes de cierre consolidado por root y sus revisores. Una captura aprobada técnicamente no acredita el conjunto, su integración o un servicio real.

Siguen separados: revisión técnica, revisión editorial, aprobación de Marcos, integración por Claude, ejecución de la app, dispositivo e impresión. No se acreditaron validación clínica, lector de pantalla real, teclado móvil, teléfono, cifrado de producción o impresión física. La preparación para revista requiere además tamaño físico, resolución efectiva, fuentes y flujo de color verificados; no se deduce de un PNG móvil.
