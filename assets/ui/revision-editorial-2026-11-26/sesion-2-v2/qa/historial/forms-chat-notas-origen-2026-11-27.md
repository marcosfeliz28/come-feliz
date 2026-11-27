# Formularios y chat · implementación editorial de Sesión 2 v2

Archivo único modificado: `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/modules/forms-chat.js`.

Leídos el skill `.agents/skills/come-feliz-editorial/SKILL.md`, prompt por pieza, recuento, contrato de módulos, `assets/AGENTS.md`, prompt maestro y auditoría anterior. No generé ni exporté imágenes; root hace la producción secuencial y el triple chequeo de cada archivo final. No cambié `src`, CSS, core ni módulos ajenos.

## Cotejo

- Español de las ocho preguntas, opciones y confirmación: `src/lib/intakeForm.ts` / `PROVISIONAL_QUESTIONS`, `INTAKE_CONFIRMATION`, ref `origin/claude/expo-calorie-counter-app-8ltevm` del snapshot b30103f7.
- Salud previa: cinco preguntas y efectos exclude de `src/lib/plans.ts`; `sex=male` omite embarazo, perfil desconocido conserva cinco. Consentimiento distingue guide/plan.
- Textos chat: `i18n/es.ts`; límite TEXT_MAX_CHARS 4000, límite real de grabación 110 s de chatAudio confirmado pero no implementado como grabación. El prototipo no usa micrófono.
- Inglés: traducción fiel de diseño, no revisión clínica ni traducción aprobada de cuestionario.

## Recorridos resueltos

Formulario: ocho preguntas → revisión de ocho respuestas → edición con retorno directo a revisión → confirmación obligatoria → resultado explícito «No se enviaron datos». Opcionales aceptan blanco. Error de envío conserva las ocho respuestas; reintento también termina como demostración inequívoca. Borrado tiene confirmación en línea. Sin cuenta/off/empty/loading se presentan sin eludir acceso.

Requisitos: preguntas completas, consentimiento y filtro por perfil. Una respuesta excluyente nunca deja un botón de compra ni un atajo al formulario. Resultado es un paso propio con opción de revisar respuestas. Producto apto conserva compra desactivada; la guía de ejemplo solo se menciona como función de la app, no se inventa su recorrido dentro de esta muestra.

Chat: ready/empty/loading/load_error/send_error/off/no_account/mic_blocked/audio_error/sending. Una insignia compacta identifica las conversaciones de ejemplo; no se inventa una respuesta de Marcos. Borrador EN y ES localizado, no se vacía tras intentar enviar y no se crea recibo ni burbuja falsamente enviada. Audio, permisos, Ajustes y WhatsApp explican la demostración en forma visible/accesible sin abrir servicios. Avisos de respuesta desactivados inicialmente; checkbox estilizable por CSS de root. Privacidad en futuro explícito cuando el chat se habilite.

## Controles de ingeniería

- `node --check` PASS.
- Harness DOM aislado en Chromium, y repetición con `core.js` / `editorial.css` reales: PASS ES/EN de flujo ocho preguntas, edición, consentimiento, exclusión y filtro por sexo, escape de respuesta `<script>`, borrador conservado y gates off/no_account. Cero peticiones externas, cero errores JS.
- Scripts de prueba y resultados en `/workspace/verify-forms-chat.cjs`, `/workspace/verify-forms-chat-integrated.cjs` y `/workspace/forms-chat-measurements.json`. Son utilidades de verificación fuera de producción.
- No se probó teléfono, sistema de permisos, cifrado real, servidor ni envío. No se validaron clínicamente los cuestionarios; badges de muestra mantienen ese límite.

## Hooks para capturas de root

- `page=formulario` primer paso sin respuesta preseleccionada.
- `page=formulario&stage=review` ocho respuestas sintéticas de ejemplo, confirmación inicialmente apagada.
- `page=formulario&state=send_error` revisión con error conservando respuestas.
- `page=formulario&state=sent` resultado explícito de demostración, sin envío.
- `page=elegibilidad&state=eligible` resultado apto de ejemplo con compra disabled.
- `page=elegibilidad&state=not_eligible` resultado excluido, sin compra.
- `page=elegibilidad&sex=male` cuatro preguntas; desconocido cinco.
- `page=chat&state=send_error` mensaje previo distinto y borrador localizado del fallo.
- `page=chat&state=mic_blocked` compositor con micrófono bloqueado y acción de Ajustes simulada.

No hay red, localStorage, IndexedDB ni persistencia. CF.memory conserva datos solo mientras no se recargue la muestra. Stage/state de URL seleccionan escenarios sintéticos; no son resultados de servidor.

## Corrección de parámetros y foco solicitada por QA

- `step` se normaliza con `Number.isFinite`, `Math.floor` y límites 0–7. Cadenas inválidas e infinitos vuelven a 0; negativos a 0; números grandes a 7. Se probó el caso original `step=1.5` (se normaliza a 1) y once casos más en ambos idiomas: 24 entradas correctas, sin main vacío ni TypeError.
- `refreshAtStart` enfoca el título de pregunta/revisión; al volver de requisitos, el primer h2 de su grupo (embarazo para perfil desconocido, trastorno de alimentación para masculino). Si no hay un título específico, enfoca `#content` con tabindex −1. Este fallback se usa tras la demostración de envío y al reintentar carga de chat.
- Verificación de teclado Enter en ambos idiomas, ambos perfiles y ambos resultados: 12 casos de foco PASS, ningún retorno a BODY. Registro `/workspace/forms-parameters-focus.json`, harness `/workspace/verify-forms-parameters-focus.cjs`. No imágenes producidas.

## Refinamiento ético antes de exportación

El resultado apto de requisitos usa ahora «Respuestas completas» / «Answers complete» y declara únicamente que se completaron las preguntas de la vista previa. Es una diferencia deliberada respecto al copy actual de la app («Según tus respuestas, esto es para ti»): el cuestionario provisional no se presenta como evaluación de idoneidad clínica. Se conservan los filtros de perfil, exclusión por cualquier sí, consentimiento obligatorio y compra desactivada. No cambia la lógica ni se crean imágenes.

## Retirada de promesa de cifrado futuro

Por sincronización del criterio de privacidad, se cambia únicamente el párrafo ES/EN de `chatPrivacy()` a «Chat de ejemplo. Estos controles no activan avisos ni envío de mensajes.» / «Sample chat. These controls do not enable notifications or send messages.». No se modifica checkbox, estado, envío, audio ni navegación. Aunque el código de app describe cifrado, esta maqueta no acredita cifrado ni ofrece una promesa futura de privacidad; el texto se limita a sus controles de ejemplo. No se exportan imágenes desde esta subtarea.

## Delta ético de elegibilidad · 27 nov 2026

Por instrucción del root se sustituyó solo el consentimiento de plan ES/EN: ya no atribuye una política futura de uso exclusivo de respuestas; declara rol del coach y límite frente a atención médica. Guía sin cambios. El resultado excluyente y su anuncio ARIA pasan a «Revisión de salud necesaria» / «Health review needed»: una restricción de la vista previa con consulta médica antes de contratar, conservando contador disponible. No declara diagnóstico ni seguridad clínica. Diferencia deliberada frente al copy de la app; guardas, filtros, respuestas, acciones y compra apagada intactos. `node --check` PASS. Sin nuevas imágenes.

## Delta tipográfico · Requisitos

Solo espacio no separable entre «o» y «atracones?» en ES de segunda pregunta. Elige el grupo corto para evitar desborde en320/texto200. EN, vocabulario visible, tamaño y lógica intactos. node --check PASS; 8casos DOM320/390 ES/EN texto100/200 PASS sin desborde. Evidencia repositorio qa/elegibilidad-tipografia-autor.json. SHA módulo actual176699ce5119d366caac825d8f6802a0266053b711de78a9b59fed0bfb3b0f4e. C reexporta/reaudita PNG afectado; este pase no produce imágenes.

## Revisión completa de privacidad · copy congelado

329líneas ES/EN revisadas; lede Requisitos neutral, eliminada persistencia del chat entre teléfonos, audio/ajustes como diseño previsto y límites de muestra, resultado formulario sin frase absoluta de residencia, CTA Comprobar requisitos. Gate/ID/tamaños/preguntas/lógica intactos. Informe qa/revision-privacidad-copy-completo.md; prueba dirigida qa/revision-privacidad-prueba-dirigida.json:14casos PASS,0solicitudes de acciones,0APIs restringidas,0erroresJS; node --check PASS. Hash final1132a8c03d45e958cfc642579981056a05e1a8c6a208a74d73bd53d86dfd1c1e. Copys congelados; C/root gestionan reexportación y A+B sobre bytes nuevos.


## Delta tipográfico posterior · resumen, sin cambio de copy ético

Tras la corrección CSS de filas realizada por root, el diseñador detectó «entrenando?» sola en la segunda pregunta del resumen. Se añadió `reviewQuestion(q)` únicamente para unir «tienes entrenando?» con `\u00a0` en el rótulo ES de esa fila. Se conserva `intakeQuestions` sin mutación, la pregunta inicial y el nombre ARIA con sus espacios originales, EN, vocabulario visible, tamaño, respuestas y gates. No se tocó CSS ni se exportaron imágenes desde este pase.

Módulo actual SHA-256 **`e517013d7d217ec6282d12779d2cc49d4e485626a582210253531b172955abec`**. Este delta no contiene nuevas afirmaciones de privacidad; la prueba de privacidad de 14 casos conserva su hash original `1132a8c0…`, sin atribuirla a bytes posteriores. `node --check` PASS. `qa/formulario-review-tipografia-autor.json` registra 8 casos DOM PASS a320/390 ES/EN texto100/200: cero desborde, cero errores JS, Editar de al menos48px, pregunta inicial exacta, ARIA sin NBSP y regreso a las ocho filas. A390 ES el rótulo queda «¿Cuánta experiencia» / «tienes entrenando?». C y root recibieron hash y evidencia para la nueva exportación/revisión; no se hereda un PASS del PNG anterior.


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
