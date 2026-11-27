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

Requisitos: preguntas completas, consentimiento y filtro por perfil. Una respuesta excluyente nunca deja un botón de compra ni un atajo al formulario. Resultado es un paso propio con opción de revisar respuestas. El resultado «Respuestas completas» conserva compra desactivada; la guía de ejemplo solo se menciona como función de la app, no se inventa su recorrido dentro de esta muestra.

Chat: ready/empty/loading/load_error/send_error/off/no_account/mic_blocked/audio_error/sending. Una insignia compacta identifica las conversaciones de ejemplo; no se inventa una respuesta de Marcos. Borrador EN y ES localizado, no se vacía tras intentar enviar y no se crea recibo ni burbuja falsamente enviada. Audio, permisos, Ajustes y WhatsApp explican la demostración en forma visible/accesible sin abrir servicios. Avisos de respuesta desactivados inicialmente; checkbox estilizable por CSS de root. Privacidad descrita como configuración de ejemplo, sin promesa de cifrado futuro.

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
- `page=elegibilidad&state=eligible` resultado de respuestas completas de ejemplo con compra deshabilitada.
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
