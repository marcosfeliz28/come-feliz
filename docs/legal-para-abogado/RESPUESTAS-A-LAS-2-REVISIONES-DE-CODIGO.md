# Respuestas a las dos revisiones de código que pidió el abogado (14-dic-2026)

## 1. Plazo exacto del PDF del plan (`server/src/lib/usage.ts:117-126` y `:168-178`)
El PDF de un plan se borra cuando se cumplen **las dos condiciones a la vez**: (a) pasaron 90 días desde que se subió, y (b) el servicio del plan ya no está en curso. «En curso» significa: formulario pendiente, en revisión, entregado o en pausa; o activo/terminado con su último día (`end_date`) dentro de los últimos `CHAT_GRACE_DAYS` (los 7 días de gracia del chat). Es decir, se borra **al cumplirse lo último de ambos plazos**, no a los 90 días tras los 7 días. Excepciones: si el plan se retiró o nunca llegó, el PDF se borra al día siguiente de subirlo; un plan sin servicio, reembolsado, no viable o borrado: 90 días desde el envío.
Texto sugerido: «PDF del plan: se conserva mientras el plan se prepara, está entregado, en curso o en pausa y durante 7 días después de su último día; se borra cuando, además, hayan pasado 90 días desde su envío (lo que ocurra más tarde). Si el plan se retira, el PDF se borra al día siguiente.»

## 2. Suplementos de riesgo (`src/app/supplement.tsx:110-125` y `:387`)
Una ficha marcada con riesgo (`s.risk`): muestra una tarjeta de advertencia arriba del título, con la nota antidopaje. **No se puede marcar «Lo tomo»**: en lugar del botón sale una nota neutra (`supplements.mine.blockedNote`). Si una lista vieja ya la tenía, se puede quitar desde la ficha o desde «Mis suplementos». Además estas fichas no aparecen como «Relacionados» y en la lista salen aparte, al final, bajo «Evita».
