# Copy general y coordinación de producto

**BORRADOR · Requiere visto bueno del profesional para los textos que corresponden a salud.**

Responsables principales: Marcos, producto/editorial y quienes operan el servicio. El nutricionista interviene en el significado de salud cuando corresponda. No se pide que certifique almacenamiento, pagos, derechos comerciales, accesibilidad o impresión.

## G01 · Fecha «Consultada/Accessed» y citas

Páginas de referencia: 39, 40, 41, 42, 54, 62. Estado: **REVISAR · decisión de Marcos/producto/editorial pendiente**. Prioridad: Normal.

**Diferencia o motivo:** El cotejo histórico señaló ausencia. La implementación vigente no inventa Consultada; los resúmenes de catálogo y los títulos de cita están separados de la fecha.

**Rótulo compuesto del diseñoV2 (fecha de consulta documental)**

ES: Consultada: 27 nov 2026

EN: Accessed: 27 Nov 2026

**Pregunta de revisión:** ¿Se conserva una fecha de consulta junto a estas dos citas, vinculada al registro real, o se omite? No llamarla revisión clínica ni asignar fechas a512 fichas. En fuentes/QA figura la consulta documental previa; verificar formato exacto en el editable y aprobar su rotulación.

Trazabilidad: `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/modules/supplements.js` → `fuentes y ui.source`; `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/core.js` → `CF.ui.source; rótulo de consulta documental`. Hash/commit en [matriz-copy.json](matriz-copy.json).

Respuesta: **pendiente**. Decisión: conservar / corregir / información adicional. Texto autorizado ES y EN: ______. Justificación/cita: ______. Profesional y fecha: ______.

## G02 · Cargo confirmado y consentimiento

Páginas de referencia: 21, 22, 31, 32, 43, 44, 51, 53, 55. Estado: **REVISAR · decisión de Marcos/producto/editorial pendiente**. Prioridad: Normal.

**Diferencia o motivo:** Cambio autorizado de cargo; no se considera una credencial clínica ni se pide restaurar automáticamente el texto anterior.

**Diseño original**

ES: Marcos es coach de entrenamiento, no médico ni nutricionista.

EN: Marcos is a training coach, not a doctor or a dietitian.

**Cargo vigente**

ES: Marcos es coach de fitness y de transformación, no médico ni nutricionista.

EN: Marcos is a fitness and transformation coach, not a doctor or a dietitian.

**Consentimiento vigente**

ES: Entiendo que Marcos es coach de fitness y de transformación, no médico ni nutricionista, y que si tengo una condición de salud debo consultar con mi médico antes de empezar.

EN: I understand that Marcos is a fitness and transformation coach, not a doctor or a nutritionist, and that if I have a health condition I must consult my doctor before starting.

**Pregunta de revisión:** Marcos/producto: confirmar el cargo ya decidido y mantener consistencia en todas las zonas. Nutricionista: revisar solamente la delimitación de función, sin negar su participación. Las capturas antiguas no acreditan el copy posterior.

Trazabilidad: `src/i18n/es.ts` → `coachS2.roleNote / intake.confirmation`; `src/i18n/en.ts` → `coachS2.roleNote / intake.confirmation`; `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/modules/coach-services.js` → `roleNote`. Hash/commit en [matriz-copy.json](matriz-copy.json).

Respuesta: **pendiente**. Decisión: conservar / corregir / información adicional. Texto autorizado ES y EN: ______. Justificación/cita: ______. Profesional y fecha: ______.

## G03 · Acuse de borrador guardado y consentimiento real

Páginas de referencia: 43, 44, 45, 55. Estado: **Antecedente técnico corregido en fuente · retest acotado PASS**. Prioridad: Normal.

**Diferencia o motivo:** La regresión de acuse obsoleto fue corregida en817e659 y retesteada en e6afdec; no se presenta como pérdida de datos comprobada ni pendiente clínico. Captura nueva de ese arreglo no se atribuye por este borrador.

**Acuse actual**

ES: Tus respuestas están guardadas en este teléfono.

EN: Your answers are saved on this device.

**Helper vigente condicionado a falta de consentimiento**

ES: La confirmación es necesaria para continuar.

EN: Confirmation is required to continue.

**Pregunta de revisión:** Producto: mostrar cada afirmación únicamente cuando corresponde al estado real. El acuse debe describir la versión actual guardada, no una anterior. No requiere que el nutricionista valide almacenamiento. Después de cambios de copy, preservar que no se anuncie envío/guardado sin confirmación.

Trazabilidad: `src/app/intake.tsx` → `draftOk / confirmed`; `src/i18n/es.ts` → `intake.draftSaved / confirmNeeded`. Hash/commit en [matriz-copy.json](matriz-copy.json).

Respuesta: **pendiente**. Decisión: conservar / corregir / información adicional. Texto autorizado ES y EN: ______. Justificación/cita: ______. Profesional y fecha: ______.

## G04 · Privacidad y recepción del formulario

Páginas de referencia: 31, 32, 33, 34, 43, 44, 53, 55, 60. Estado: **REVISAR · decisión de Marcos/producto/editorial pendiente**. Prioridad: Normal.

**Diferencia o motivo:** El seguimiento de ejemplo fue identificado y la localización corregida en revisiones posteriores. Esta pregunta se refiere a coherencia del proceso declarado, no afirma una vulneración de privacidad.

**Subtítulo de formulario**

ES: Para tu plan personalizado. Solo lo leen tú y {{coach}}.

EN: For your personal plan. Only you and {{coach}} can read it.

**Confirmación de envío**

ES: Formulario enviado. Marcos está preparando tu plan.

EN: Form sent. Marcos is preparing your plan.

**Requisitos de salud · intro**

ES: Unas preguntas de salud para saber si esto es para ti. Tus respuestas no salen del teléfono.

EN: A few health questions to see if this is for you. Your answers don’t leave your phone.

**Requisitos de salud · consentPlan**

ES: Entiendo que el plan lo arma un coach, no un médico, y que mis respuestas se usarán solo para prepararlo.

EN: I understand the plan is made by a coach, not a doctor, and my answers will only be used to prepare it.

**Pregunta de revisión:** Producto/Marcos: comprobar destinatarios reales, tratamiento y recepción antes de prometer «solo lo leen» o «está preparando». Nutricionista: aclarar si debe tener acceso y cómo se explica ese flujo, sin inventar acceso técnico. No usar un fixture como recibo real. Distinga expresamente requisitos locales de salud y formulario de plan que sí se envía: no son la misma recogida de respuestas.

Trazabilidad: `src/i18n/es.ts` → `intake.subtitle / done`; `src/i18n/en.ts` → `intake.subtitle / done`. Hash/commit en [matriz-copy.json](matriz-copy.json).

Respuesta: **pendiente**. Decisión: conservar / corregir / información adicional. Texto autorizado ES y EN: ______. Justificación/cita: ______. Profesional y fecha: ______.

## G05 · WhatsApp, mensajes y disponibilidad

Páginas de referencia: 21, 22, 35, 36, 46, 47, 48, 49, 50, 51, 61. Estado: **REVISAR · decisión de Marcos/producto/editorial pendiente**. Prioridad: Normal.

**Diferencia o motivo:** Las diferencias legítimas de fixture, fecha/hora y disponibilidad de audio web no son traducciones clínicas faltantes. Este paquete no envía comunicaciones.

**Diseño de acompañamiento**

ES: Come Feliz no manda nada por su cuenta.

EN: Come Feliz sends nothing on its own.

**Compromiso comercial**

ES: Seguimiento por WhatsApp: {{coach}} responde todos los días

EN: Follow-up on WhatsApp: {{coach}} answers every day

**Pregunta de revisión:** Marcos/producto: confirmar canal, disponibilidad y compromiso de respuesta diaria; distinguir el enlace que abre WhatsApp de enviar un mensaje. Mantener claros los ejemplos y estados apagados. Nutricionista: determinar qué asuntos de salud deben derivarse en lugar de resolverse por chat, sin inventar atención urgente.

Trazabilidad: `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/modules/coach-services.js` → `howItWorks / planIncludes`; `src/config.ts` → `FEATURES.chat/plansStore`; `src/i18n/es.ts` → `plans.product.planIncludes`; `src/i18n/es.ts` → `coach.howSteps[2] / plans.product.planIncludes[3]`; `src/i18n/en.ts` → `coach.howSteps[2] / plans.product.planIncludes[3]`. Hash/commit en [matriz-copy.json](matriz-copy.json).

Respuesta: **pendiente**. Decisión: conservar / corregir / información adicional. Texto autorizado ES y EN: ______. Justificación/cita: ______. Profesional y fecha: ______.

## G06 · Precios, entrega y devoluciones

Páginas de referencia: 23, 24, 25, 26, 27, 28, 56, 57, 58. Estado: **REVISAR · decisión de Marcos/producto/editorial pendiente**. Prioridad: Normal.

**Vista previa**

ES: Vista previa con contenido de ejemplo: los textos finales están pendientes y el precio definitivo lo pone la tienda. Todavía no se puede comprar.

EN: Preview with example content: the final texts are pending and the store sets the final price. You can’t buy yet.

**Plazo publicado**

ES: Entrega de 24 a 48 horas después del pago y de enviar tus datos

EN: Delivered 24 to 48 hours after you pay and send your details

**Devolución por no entrega**

ES: Te devolvemos todo sin que lo pidas si {{coach}} ve que el plan no es adecuado para ti, o si no te lo manda en 3 días hábiles desde que envías el formulario.

EN: You get all of it back without asking if {{coach}} sees the plan is not right for you, or does not send it within 3 working days of your form.

**Pregunta de revisión:** Marcos/producto: verificar compatibilidad de plazos24–48horas y3días hábiles, disponibilidad real, proceso de devolución y precio final de tienda. No pedir aprobación clínica de cifras comerciales ni convertir una vista previa en una oferta activada.

Trazabilidad: `src/i18n/es.ts` → `plans.product`; `src/i18n/en.ts` → `plans.product`; `src/config.ts` → `FEATURES`. Hash/commit en [matriz-copy.json](matriz-copy.json).

Respuesta: **pendiente**. Decisión: conservar / corregir / información adicional. Texto autorizado ES y EN: ______. Justificación/cita: ______. Profesional y fecha: ______.

## G07 · Localización de nombres de fuente y términos de búsqueda

Páginas de referencia: 1, 2, 3, 4, 37, 38, 52. Estado: **REVISAR · decisión de Marcos/producto/editorial pendiente**. Prioridad: Normal.

**Diferencia o motivo:** ZMA visible/buscable ya se corrigió. Queda el criterio de título de fuente localizado, sin nuevo rótulo autorizado aquí.

**Rótulo de fabricante**

ES: Etiqueta del fabricante

EN: Manufacturer label

**Fuente guardada en inglés de interfaz**

ES: Health Canada: monografía de vitamina D (concentración alta)

**Pregunta de revisión:** Producto/editorial: mantener ID/URL y localizar solo un título de presentación fiel. El nombre de organismo y el origen fabricante no se cambian por el dominio del repositorio. El cotejo focal añadió un casoZMA fuera de las62 vistas: distinguir ese alcance del índice aprobado y no alterar nombre/alias del catálogo.

Trazabilidad: `src/lib/supplements.ts` → `sourceDisplayName / supplementName`; `src/data/supplements/batch-01.json` → `vitamin-d`. Hash/commit en [matriz-copy.json](matriz-copy.json).

Respuesta: **pendiente**. Decisión: conservar / corregir / información adicional. Texto autorizado ES y EN: ______. Justificación/cita: ______. Profesional y fecha: ______.

## G08 · Redacción, reflujo y contexto visible

Páginas de referencia: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62. Estado: **Control editorial posterior al visto bueno, no aprobación clínica**. Prioridad: Normal.

**Grupo localizado**

ES: tu médico

EN: your doctor

**Pregunta de revisión:** Editorial/producto: conservar unidades, edades, negaciones y el contexto de seguridad al componer líneas; no reducir letra ni eliminar cautelas para igualar un encuadre. Los cambios de texto autorizados requieren cotejo nuevo de ES/EN y estados afectados. Nutricionista valida el sentido, no una promesa de impresión o prueba nativa.

Trazabilidad: `src/components/supplementsEditorial.tsx` → `Meta / BodyText / SuppNotice`; `src/app/supplement.tsx` → `cuerpo y fuentes`. Hash/commit en [matriz-copy.json](matriz-copy.json).

Respuesta: **pendiente**. Decisión: conservar / corregir / información adicional. Texto autorizado ES y EN: ______. Justificación/cita: ______. Profesional y fecha: ______.

