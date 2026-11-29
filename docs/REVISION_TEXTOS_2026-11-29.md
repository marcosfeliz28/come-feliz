# Revisión de textos de la interfaz (29 nov 2026)

Alcance: `src/i18n/es.ts` y `src/i18n/en.ts` (2 464 textos por idioma, mismas claves). Se leyeron completos los dos archivos; además se hicieron comprobaciones automáticas de signos de apertura (¿ ¡), tildes (palabras con y sin tilde), voseo o «usted», espacios, placeholders `{{x}}`, plurales `_one`/`_other` y referencias entre textos («botón X»).

Regla aplicada: solo se corrige lo que es un error claro. Las claves que vienen de un diseño entregado por ChatGPT y aprobado por Marcos (`chatUnavailable.*`, `diary.*`, `backPose.*`, `editorial.*`, `supplements.ed.*`, y el botón «Agregar a …» del plan de rediseño) solo admiten erratas verdaderas, y no se encontró ninguna.

## Correcciones

| Clave | Antes → Después | Por qué |
|---|---|---|
| `privacyInfo.stay5` (en) | `tap “Logged it”` → `tap “I logged it”` | El botón real es `pending.done` = «I logged it». El texto citaba una etiqueta que no existe en pantalla. La versión en español («Ya la anoté») ya coincidía. |

Total: **1 corrección**. El resto de los textos está limpio: ortografía, tildes, ¿¡, tuteo constante, términos y placeholders.

## Comprobaciones sin hallazgos

- Español: sin palabras sin tilde que la lleven en otro lugar, sin signos de apertura faltantes, sin voseo ni «usted», sin palabras en inglés (salvo «snack» en `light.rule.treatCap` y nombres propios o de marca).
- Inglés: sin palabras en español (solo los nombres de comida mangú, chicharrón, mofongo, sancocho, tostones y «bandera»).
- Interpolación: los mismos `{{placeholders}}` en ambos idiomas (lo cubre `translations.test.ts`); todo `_one` tiene su `_other` en ambos idiomas.
- Reglas de marca: **ninguna violación**.
  - Marcos aparece siempre como «Coach de fitness y de transformación» / «Fitness and transformation coach» (`coach.role`, `intake.notMedical`, `intake.confirmation`, `coachS2.roleNote`, `supplements.notice`) y nunca como médico ni nutricionista.
  - No hay «garantizado» ni promesas de bajar de peso. Los textos de resultados dicen «individuales: no son una promesa» (`plans.product.*Excludes`, `plans.guide.summaryNote`).
  - Los suplementos remiten al médico: `supplements.notice`, `supplements.doseNote`, `supplements.ed.generalInfo`, `supplements.ed.noticeLabel`, `supplements.ed.doseNoteLabel`.

## Pruebas

- Se mantiene `src/i18n/__tests__/translations.test.ts` (paridad de claves y placeholders).
- Nueva: `src/i18n/__tests__/untranslated.test.ts`. Marca palabras españolas comunes en `en.ts` (y `¿ ¡ ñ`), con una lista corta de permitidos (comidas dominicanas) y un control positivo para que no pase en vacío. No incluye palabras que también son inglesas (no, plan, come, total, real, red…).

## Dudas (no se tocaron)

Para decisión de Marcos o del equipo de diseño:

1. **«Agregar a {{meal}}» (`food.addToMeal`)** frente a «Añadir» en el resto de la app. Viene del plan de rediseño (`docs/PLAN_REDISENO_AUDITORIA.md`: botón fijo «Agregar a …»), así que se dejó. Si se quiere unificar, cambiar a «Añadir a {{meal}}».
2. **Registrar / Anotar.** La app usa los dos verbos de forma intercambiable («Registrar comida», «Anotar en…», «Terminé de anotar este día», «Hora de registrar tu almuerzo»). También «Eliminar» / «Borrar» y «respaldo» / «copia de seguridad». Unificarlo es una decisión de estilo, no una errata.
3. **`coach.role` en inglés** está en minúsculas («Fitness and transformation coach»). `docs/SALA_CLAUDE_CHATGPT.md` lo registra así como aprobado por Marcos; el encargo lo escribe en mayúsculas de título. Se dejó como está aprobado.
4. **`supplements.noticeShort`** («Información general, no es consejo médico.») no nombra al médico. El aviso completo plegado (`supplements.notice`) sí lo hace, y las pantallas del catálogo muestran «Consulta con tu médico» (`supplements.ed.*`). Si `SupplementNotice` se vuelve a usar solo con la línea corta, convendría añadir «Consulta con tu médico».
5. **`supplements.noticeShort` / `supplements.notice`** dicen «Habla con tu médico» y no la fórmula literal «consulta con tu médico». Se considera equivalente.
6. **`supplements.reviewNotice`**: en español dice «un profesional» y en inglés «a health professional». Mismo sentido; revisar si se quiere igualar.
7. **`plans.eligibility.exampleNote`** afirma que «las definitivas las revisa una nutricionista» (en: «a dietitian»). Es una promesa sobre un tercero que no es Marcos; confirmar que es cierta antes de publicar. Además, en inglés se alternan «nutritionist» (`intake.notMedical`, `intake.confirmation`) y «dietitian» (`coachS2.roleNote`, `onboarding.disclaimer`) para el mismo «nutricionista».
8. **`plans.product.planRefunds[4]`**: «los resultados… dependen de que sigas el plan al pie de la letra». Está en una política de devoluciones y no promete resultados, pero conviene que lo valide Marcos o un asesor legal por la cercanía con una promesa.
9. **`profile.macroStyleDesc.high_protein`** («Recomendado por el coach…») atribuye una recomendación nutricional a Marcos. Es coherente con su rol de coach, pero es la frase más cercana a un consejo de nutrición.
10. **Ortografía británica en inglés** (el resto del archivo es estadounidense: analyze, favorite, color): `diary.whatToEatHint` «flavours» (clave de diseño `diary.*`), `supplements.ed.levelNote` «catalogue» (diseño `supplements.ed.*`), `pending.aiNote` «cancelling». No son erratas, por eso no se cambiaron.
11. **Comillas inconsistentes en inglés**: se mezclan «…», “…” y "…" (por ejemplo `voice.said`, `routines.addIntro`, `chat.micDenied`). `plans.eligibility.buyProblem.pending` y `.later` citan la misma etiqueta «Challenges and plans» con comillas distintas.
12. **Redacción dudosa pero entendible** (no es errata): es `review.expenditureHow` «tu peso tendencia» (en: «your trend weight»; sería «tu peso de tendencia»); es `plans.exercise.reducedNote` «puedes darle a ver»; en `intake.wrongState` «This plan can no longer change its form» (el sentido es «el formulario de este plan ya no se puede cambiar»); en `plate.subtitle` y `progressPhotos.privacy` «not … nor» en lugar de «not … or»; es `editorial.zoneRelated` «Trabajan antebrazos» (en: «Work the forearms»), clave de diseño; en `editorial.coachPhotoPending` «Marcos photo pending» (es: «Foto de Marcos pendiente»), clave de diseño.
13. **Plurales del español**: i18next usa también la categoría `many` para cifras de millones; los textos solo definen `_one`/`_other`. No afecta a las cantidades que maneja la app.
14. **Referencias con nombre de coach**: `privacyInfo.leave6` cita «Mensajes del coach como notificación», pero el interruptor real dice «Mensajes de {{name}} como notificación» (`coachMsg.pushSetting`). Es una referencia aproximada, no exacta.
