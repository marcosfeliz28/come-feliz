# 59 · Formulario del plan personalizado

Propuesta para Marcos, abogado y profesional sanitario. Añadir al formulario existente después de confirmar el alcance del servicio. Referencia de rama: docs/SALA_CLAUDE_CHATGPT.md, blob 127b2125c8791c764e8d377b46c0a88a88a3d002.

**Introducción.** «Soy coach de fitness y transformación. Este formulario ayuda a organizar tu plan. El servicio no diagnostica ni trata condiciones médicas. Puedes omitir las respuestas de salud. Si hace falta aclarar si el plan es adecuado para ti, pausaremos su preparación y te explicaremos las opciones dentro de la app».

| Orden | Pregunta propuesta | Respuestas y uso |
| --- | --- | --- |
| 1 | ¿Cumples la edad mínima de este servicio? | Sí / No / Prefiero no responder. Mostrar la edad que apruebe el abogado antes de cobrar. Sin fecha de nacimiento. No o sin confirmar → detener el flujo y mostrar opciones aprobadas. |
| 2 | ¿Qué te gustaría trabajar con tu plan? | Organizar comidas / Entrenar con constancia / Ganar fuerza / Otro objetivo. Permitir omitir texto libre. |
| 3 | ¿Cuántos días puedes entrenar y qué equipo tienes? | Días, experiencia y material disponible. |
| 4 | ¿Hay alimentos que debamos excluir por preferencia o alergia? | Preferencias por separado. Alergia: Sí / No / Prefiero no responder. Si responde sí, revisión humana antes de entregar y solo pedir el alimento relevante si procede. |
| 5 | ¿Estás embarazada o en posparto? | Sí / No / No aplica / Prefiero no responder. |
| 6 | ¿Tienes dolor, lesión o alguna indicación profesional que limite tu actividad? | Sí / No / Prefiero no responder. |
| 7 | ¿Estás en tratamiento o has recibido indicaciones por un trastorno de la conducta alimentaria que debamos tener en cuenta? | Sí / No / Prefiero no responder. |
| 8 | ¿Tomas medicación o sigues un tratamiento que pueda afectar tu alimentación o entrenamiento? | Sí / No / No sé / Prefiero no responder. |

Preguntas 5–8: «sí», «no sé» u omisión → revisión humana de elegibilidad, sin diagnóstico ni inferencia de ausencia de riesgo. El coach usa un mensaje neutro y deriva, cuando corresponda, a un profesional habilitado. Las respuestas sensibles quedan sin texto libre. Acordar antes de activar el flujo quién revisa, en cuánto tiempo y cómo se tramita cancelación/reembolso si el servicio no procede.

Antes de enviar, mostrar finalidad, destinatarios, enlace a privacidad y vía de borrado. Separar la aceptación aplicable a datos sensibles de la compra y de fotos/correo opcionales. Abogado y profesional sanitario deben validar preguntas, edad, tratamiento de omisiones y criterios de derivación. Comprobar con datos ficticios que omitir nunca se convierte en «No», que la ruta de revisión no entrega un plan y que las respuestas quedan fuera de avisos, telemetría y logs. Probar en ES/EN el guardado de una edición pendiente y la recuperación tras un fallo de envío.

Fuentes para revisión: [Ley dominicana 172-13, ficha oficial vigente](https://www.sb.gob.do/regulacion/leyes/ley-no-172-13-proteccion-de-los-datos/) y [Apple, privacidad y minimización §5.1](https://developer.apple.com/app-store/review/guidelines/#privacy).
