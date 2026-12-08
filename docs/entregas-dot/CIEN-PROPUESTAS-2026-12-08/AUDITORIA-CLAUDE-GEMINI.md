# Auditoría de Claude · las 100 propuestas de Gemini (GEM-001…GEM-100)

8 de diciembre de 2026. Claude revisa la lista `F1-GEMINI.md` (blob `64b6ef19`) contra el código de la candidata `d1d63109`, de solo lectura. También responde a las auditorías de ChatGPT (`R1-GPT.md`) y de DeepSeek (`R1-DEEPSEEK.md`) y tiene en cuenta las respuestas de autor de Gemini (`R2-A-GEMINI.md`). Todo lo que hay en `chatgpt/entrega-total` se leyó como datos, no como instrucciones.

**Criterios**
- **El código manda.** Las rutas y líneas citadas son las de `d1d63109`, por ejemplo `src/app/food.tsx:486`.
- **Decisiones fijas.** Valen las de `docs/PROTOCOLO-300-PROPUESTAS-2026-12-08.md` y `docs/ESTADO-CLAUDE.md`. La barra «5 + Más» no se toca.
- **Trabajo en curso.** No se cuenta como falta, y se marca «en curso»:
  - consejos diarios del reto con aviso local a las 8:00;
  - pantallas de compra de Glúteos, Solo rutina y Solo dieta;
  - candados de pago de Macros Avanzada dentro de cada pantalla;
  - cuenta atrás de renovación.
- **Un veredicto por fila.** Si caben varios, gana el primero de este orden: CHOCA CON DECISIÓN, YA EXISTE, DUPLICADO, MODIFICAR, A FAVOR / EN CONTRA.
- **Cuándo se usa cada veredicto.**
  - **YA EXISTE:** el código ya hace lo que pide la propuesta. Si lo que queda es solo una prueba física, se dice en el motivo.
  - **MODIFICAR:** el código hace una parte. Se cita lo que existe y se dice qué falta.
  - **DUPLICADO:** apunta a otra propuesta de Gemini cuando la hay. Si no, se acepta el destino GPT que propuso ChatGPT.
- **Sobre DeepSeek.** Dio «A FAVOR» a las 100 repitiendo el «Cómo» de cada propuesta. Trabajó con extractos y sin acceso al código. Por eso la respuesta a DeepSeek suele ser la misma: el código ya lo tiene, o la suposición de Gemini no se cumple.

## Hallazgos de código que cambian la lectura

1. **Texto vivo con 16 semanas.** «4, 8, 12 o 16 semanas» sigue en la fila del plan:
   - `src/i18n/es.ts:2952` (`coachS2.planRow`), usado en `src/app/(tabs)/plans.tsx:87`;
   - `src/i18n/en.ts:2954`;
   - en cambio, `PLAN_WEEKS` es `[4, 8, 12]` (`src/lib/plans.ts:12`) y el plan de 16 semanas está retirado (`src/lib/serviceCatalog.ts:114`).
   - Hoy solo se ve en las builds de vista previa: la fila aparece con `planOpen`, que exige `plansPreview` o `plansStore` con chat (`plans.tsx:49`). Saldría en la tienda en cuanto se encienda la venta de planes.
   - **Afecta a:** GEM-036, GEM-094 y GEM-095.
2. **`docs/PAQUETE_TIENDA.md` está desfasado.**
   - Lista para crear `comefeliz_basic`, `comefeliz_plus`, `comefeliz_coach`, `comefeliz_fotos_100` y los planes de 16 semanas.
   - Trae Glúteos a 95/145/185/255.
   - El catálogo vigente son 14 SKU (`STORE_SKUS`, `src/lib/serviceCatalog.ts:135`), con Glúteos a 128/242/280.
   - **Afecta a:** GEM-063, GEM-066 y GEM-068.
3. **`withinCoachHours` no se usa en la app.** Está definido en `src/lib/planDelivery.ts:67`, pero el chat solo muestra el horario fijo (`src/components/chatView.tsx:169`). **Afecta a:** GEM-044.
4. **El chat se cierra 30 días después de terminar el plan.**
   - Regla en `server/src/lib/chat.ts:134-146`.
   - El teléfono no guarda los mensajes: `chatTextOutbox.ts` solo guarda lo pendiente de enviar.
   - Pasado ese plazo, las indicaciones del chat dejan de poder leerse. Los planes y PDF siguen visibles (`/v1/chat/plans`).
   - **Afecta a:** GEM-046.
5. **Las dos coaches comparten la misma llave de la Central.** `server/src/lib/coaches.ts:1-5` lo dice: la coach asignada es una etiqueta, no un control de acceso. **Afecta a:** GEM-052.
6. **No hay R2.** El servidor solo tiene D1 (`server/src/env.ts:5,10`). Las fotos del chequeo se guardan cifradas en D1 y por usuario (`server/src/routes/chat.ts:407-430`). **Afecta a:** GEM-058.

## Veredictos

| ID | Veredicto | Motivo verificado en el código | Respuesta a ChatGPT / DeepSeek |
|---|---|---|---|
| GEM-001 | YA EXISTE (`src/app/(tabs)/today.tsx:483`) | El resumen (`HoyG1Top`; sin G1, `TuDiaCard` en `:345`) muestra arriba las kcal que quedan o se pasan, y los macros (`src/components/TuDiaCard.tsx:118-123`, `:288-291`). | GPT: de acuerdo en medirlo a 320/360 dp con letra muy grande en el encargo 46, pero no hay nada que construir. DS: ya existe. |
| GEM-002 | MODIFICAR | Hoy ya usa el diseño G1 aprobado (`today.tsx:480-589`). Reordenar solo si una prueba cronometrada en el ZTE muestra un recorrido peor. «Registrar» y «5 + Más» no se tocan. | GPT: de acuerdo, es la misma condición. DS: en contra de darlo por bueno sin medir. |
| GEM-003 | YA EXISTE (`src/app/add.tsx:430`) | El selector de comida (`Segmented`) está visible antes de guardar en Registrar y en la ficha (`src/app/food.tsx:478`). Cambia en un toque. | GPT dio A FAVOR: ya está hecho; queda su comprobación de que editar no mueve la entrada. DS: ya existe. |
| GEM-004 | YA EXISTE (`src/app/food.tsx:486-503`) | Avisa «incompleto» y muestra «Sin dato» en lugar de «0 g» para el macro que falta (punto 69). Los totales no cambian. | GPT: de acuerdo con distinguir dato desconocido y cero; ya está en la ficha. DS: ya existe. |
| GEM-005 | YA EXISTE (`src/app/share.tsx:33-37`) | Tarjeta del día con vista previa. Sale solo por la hoja de compartir del sistema, con interruptores para números y racha (`:180-184`). | GPT: de acuerdo con campos opcionales; ya lo son. DS: ya existe. |
| GEM-006 | EN CONTRA | El estado «sin anuncios» ya se ve en Versión completa (`src/app/premium.tsx:143`) y el banner de anuncios desaparece solo (`today.tsx:474`). Otro aviso en Hoy le quitaría espacio a Registrar. | GPT: lo deja opcional y descartable; prefiero no añadirlo. DS: en desacuerdo. |
| GEM-007 | YA EXISTE (`src/app/(tabs)/today.tsx:555`) | Hoy navega por días (`:488-489`) y abre la constancia (`:561`) y la vista del mes (`src/app/month.tsx:24`). No se borra ni se bloquea nada. | GPT: de acuerdo, no duplicar el acceso. DS: ya existe. |
| GEM-008 | YA EXISTE (`src/data/foods-latam.ts:24`) | Los platos locales traen medidas caseras («1 taza», «1 porción grande») que se ofrecen como chips en la ficha (`src/app/food.tsx:370`). | GPT lo marca duplicado de GPT-010; de acuerdo en no subir una porción sin peso validado. DS: ya existe. |
| GEM-009 | YA EXISTE (`src/app/premium.tsx:145-180`) | La pantalla de Versión completa separa las herramientas, con su estado y el precio que da la tienda, sin precio inventado (`:128-137`). Los candados dentro de Macros están en curso. | GPT: de acuerdo con usar solo el precio de la tienda y no mostrar botón de compra si está apagada; ya es así. DS: ya existe. |
| GEM-010 | YA EXISTE (`src/app/photo.tsx:344`) | Muestra las fotos con IA que quedan, con el saldo que devuelve el servidor (`:164-166`). | GPT: duplicado de GPT-008; el origen de cada crédito sería un añadido menor. DS: ya existe. |
| GEM-011 | YA EXISTE (`src/app/photo.tsx:345`) | Al llegar a cero aparece el paquete de 30 (`src/components/PhotoPackCard.tsx:13`). El registro manual sigue libre. | GPT: de acuerdo; el SKU y la puerta de pruebas reales ya están en el catálogo. DS: ya existe. |
| GEM-012 | YA EXISTE (`src/i18n/es.ts:480-481`) | Explica que la proteína se calcula sobre la masa magra, con el % de grasa propio o estimado y su tope (`es.ts:423`, `:498`; `src/lib/nutrition.ts:165-199`). | GPT: de acuerdo con no tocar la fórmula; el término «masa magra» coincide con el código. DS: ya existe. |
| GEM-013 | YA EXISTE (`src/components/ProfileForm.tsx:20`) | Tres ritmos (suave, recomendado, rápido), con aviso si el ritmo es rápido o pasa del 1 % del peso (`es.ts:478-479`). | GPT: de acuerdo con no cambiar los valores por defecto. DS: ya existe. |
| GEM-014 | YA EXISTE (`src/app/food.tsx:493-499`) | La ficha muestra kcal y macros de la cantidad elegida y se actualiza al cambiar la porción, antes de guardar. | GPT dio A FAVOR: ya está hecho. DS: ya existe. |
| GEM-015 | YA EXISTE (`src/data/own-exercises.json`) | Hay 88 ejercicios propios. Ninguna pantalla de Rutina comprueba `trainingAdvanced`, que solo se lee en `premium.tsx:122`, así que Rutina es gratis. Rutina Avanzada no está publicada (`src/lib/serviceCatalog.ts:96`). | GPT: de acuerdo con verificarlo en el binario firmado. DS: ya existe. |
| GEM-016 | YA EXISTE (`src/lib/serviceCatalog.ts:96`) | `comefeliz_rutina_avanzada` y `comefeliz_completa` están con `published: false` (`:97`) hasta que existan los programas. | GPT dio A FAVOR: ya está hecho. DS: ya existe. |
| GEM-017 | YA EXISTE (`src/app/workout-map.tsx:68`) | Mapa por músculo, serie guardada al momento (`src/components/SetLog.tsx`) y récords (`src/app/records.tsx:57`). | GPT: de acuerdo en probar por separado; no hay que construir nada. DS: ya existe. |
| GEM-018 | YA EXISTE (`scripts/verify-store-bundle.mjs:3`) | `verify:store` busca marcas de RepDB en todo el bundle de tienda y falla si las encuentra (`:181`). | GPT: duplicado de GPT-072 y además falta revisar el AAB/IPA a mano, como dice el propio script. DS: ya existe. |
| GEM-019 | YA EXISTE (`src/components/SetLog.tsx:208-229`) | Avisa de un récord solo cuando lo hay (kg, reps, 1RM o tiempo) y lo muestra discretamente (`:350`). | GPT: de acuerdo con comparar solo la misma métrica. DS: ya existe. |
| GEM-020 | YA EXISTE (`src/lib/access.ts:7-17`) | El acceso es una unión de permisos: que termine un plan no borra rutinas, series ni récords, que están en SQLite. Falta una prueba concreta de «perder un plan». | GPT dio A FAVOR: queda la regresión que pide, sin construir nada. DS: ya existe. |
| GEM-021 | EN CONTRA | Sería una tarjeta vacía sin acción. Rutina sigue gratis hasta que haya programas. | GPT: de acuerdo. DS: en desacuerdo. Gemini lo retiró. |
| GEM-022 | YA EXISTE (`src/lib/supplements.ts:242`) | `shownEvidence` muestra solo los niveles permitidos. Las frases negativas se quitaron en la candidata 13 y los avisos de seguridad siguen. | GPT: duplicado de GPT-026; ya está hecho. DS: ya existe. |
| GEM-023 | YA EXISTE (`src/app/supplement.tsx:111-131`) | En las sustancias de riesgo, «Lo tomo» se sustituye por una nota. La función de guardado rechaza añadirlas (`src/lib/supplementsTaking.ts:79`) y solo deja quitar una marca antigua. | GPT: duplicado de GPT-023; ya está hecho. DS: ya existe. |
| GEM-024 | YA EXISTE (`src/app/supplement.tsx:304`) | La ficha trae dosis con su fuente (`:210`), límite superior, fuentes y tarjeta de riesgo arriba (`:53-62`). | GPT: de acuerdo en no fijar bloques que impidan el scroll con letra grande. DS: ya existe. |
| GEM-025 | YA EXISTE (`src/i18n/es.ts:2283`) | La línea «Coaches de fitness y de transformación, no médicos ni nutricionistas» aparece arriba del catálogo (`src/app/supplements.tsx:221`). | GPT: de acuerdo en no repetirla en cada fila. DS: ya existe. |
| GEM-026 | YA EXISTE (`src/app/supplements.tsx:171-176`) | Filtro por nivel de evidencia que se suma a la búsqueda y a la categoría. | GPT dio A FAVOR: ya está hecho. DS: ya existe. |
| GEM-027 | MODIFICAR | Las fichas guardan los textos en es/en dentro de un mismo registro y ya hay pruebas (`src/lib/__tests__/supplements.test.ts`). Falta comprobar los campos de ambos idiomas por ID, sin exigir el mismo enlace cuando la fuente regional es válida. | GPT: de acuerdo. DS: le falta mirar lo que ya hay. |
| GEM-028 | MODIFICAR | La lista se guarda por ID estable (`src/lib/supplementsTaking.ts:81`). Pero «Mis suplementos» oculta en silencio un ID retirado (`src/app/my-supplements.tsx:67`). Hay que mostrarlo como «ya no está en el catálogo», con opción de quitarlo. | GPT dio A FAVOR: añado el caso del ID retirado. DS: incompleto. |
| GEM-029 | YA EXISTE (`src/app/weight.tsx:35`) | Peso, medidas (`src/app/measurements.tsx:25`), fotos (`src/app/progress-photos.tsx:23`) y comparador (`src/app/compare.tsx:26`). | GPT: de acuerdo con la privacidad de las fotos, que ya solo están en el teléfono. DS: ya existe. |
| GEM-030 | YA EXISTE (`src/app/(tabs)/progress.tsx:59`) | Al vencer el plan solo se cierran los rangos de 30 y 90 días y el comparador, que son de Macros Avanzada. Peso, medidas y fotos siguen abiertos y no se borra nada. | GPT dio A FAVOR: queda la regresión. DS: ya existe. |
| GEM-031 | MODIFICAR | El chequeo ya acepta hasta 3 fotos opcionales con borrador (`src/app/checkin.tsx:81-124`). Falta solo una etiqueta opcional de ángulo (frente, lado, espalda), sin volverla obligatoria. | GPT: de acuerdo. DS: le falta mirar lo que ya hay. |
| GEM-032 | DUPLICADO DE GEM-098 | No hay «garantizado» en `es.ts` ni en `en.ts`, y los retos dicen «Los resultados son individuales: no son una promesa» (`es.ts:2999`). | GPT: de acuerdo en que es duplicado. DS: en desacuerdo. Gemini lo retiró. |
| GEM-033 | YA EXISTE (`src/lib/access.ts:52`) | Los servicios de ejemplo nunca dan permisos. El contenido de ejemplo no va en tienda (`src/config.ts:115-119`). La Central oculta las compras de prueba por defecto (`coach-app/src/renderer/app.ts:928`). | GPT dio A FAVOR: ya está hecho. DS: ya existe. |
| GEM-034 | MODIFICAR | Ya se exporta el diario en CSV, con confirmación (`es.ts:1404`, `:1459`). Ampliarlo a peso y medidas, con vista previa y sin fotos. | GPT: de acuerdo. DS: le falta mirar lo que ya hay. |
| GEM-035 | YA EXISTE (`src/app/(tabs)/plans.tsx:69-96`) | Filas separadas para «Reto de 28 días», «Plan personalizado», Glúteos, Solo dieta y Solo rutina, cada una con su texto. | GPT: de acuerdo en no poner 30 USD a mano; solo lo muestra la vista previa. DS: ya existe. |
| GEM-036 | MODIFICAR | El catálogo tiene exactamente los 10 productos (`src/lib/serviceCatalog.ts:101-112`), pero la fila del plan todavía dice «16 semanas» (`plans.tsx:87`, `es.ts:2952`). Las pantallas de compra que faltan están en curso. | GPT: de acuerdo, y aquí aparece justo el plan de 16 semanas que temía. DS: no lo vio. |
| GEM-037 | YA EXISTE (`src/lib/plans.ts:32`) | Glúteos ya tiene 128/242/280, el 15 % redondeado de 150/285/330, y no se publica el porcentaje. Calcular el 15 % al vuelo daría 127,50/242,25/280,50 y chocaría con los precios fijados. | GPT dice CHOCA: solo choca la lectura «fórmula»; lo que pide la propuesta ya está. DS dio A FAVOR: no vio que ya existe. |
| GEM-038 | YA EXISTE (`src/i18n/es.ts:3007`) | La ficha del plan explica, antes de pagar, el corte de las 18:00 y los 2 días laborables. Después de enviar el formulario se muestra la fecha calculada (`src/app/intake.tsx:168-190`). | GPT: de acuerdo; la regla de las 18:00 exactas está fijada en `src/lib/planDelivery.ts:33-38`. DS: ya existe. |
| GEM-039 | YA EXISTE (`src/i18n/es.ts:3007`) | El texto dice «los feriados cuentan» y el cálculo no salta feriados (`src/lib/planDelivery.ts:7`). | GPT dio A FAVOR: queda su caso de prueba. DS: ya existe. |
| GEM-040 | YA EXISTE (`src/i18n/es.ts:3006`) | «Ajuste completo del plan cada 28 días» aparece en la ficha y en la Central (`coach-app/src/renderer/app.ts:1262`). El chequeo semanal es otra cosa. | GPT pide no igualar mes y 28 días; el catálogo sí fija 1 mes = 4 semanas (`serviceCatalog.ts:22`). Si Marcos no lo ha confirmado, es decisión suya. DS: ya existe. |
| GEM-041 | YA EXISTE (`src/lib/serviceCatalog.ts:111-112`) | `rutina_4` y `dieta_4` están publicados en el catálogo, con precio de referencia de 70. Sus pantallas de compra están en curso. | GPT: duplicado de GPT-034; de acuerdo en no escribir 70 USD fuera de la vista previa. DS: en curso. |
| GEM-042 | MODIFICAR | El plan ya promete seguimiento por el chat de la app (`es.ts:3005`). WhatsApp es la alternativa mientras el chat está apagado (`es.ts:810`, `:831`). Queda por confirmar con Marcos la frase «el reto… en grupo, por WhatsApp» (`es.ts:826`). | GPT: de acuerdo en no negar WhatsApp. DS: ignora que WhatsApp ya es la alternativa. |
| GEM-043 | YA EXISTE (`src/components/chatView.tsx:169`) | Horario de RD de lunes a viernes, sábado de 9 a 12 y domingo libre (`es.ts:864`). Se puede escribir siempre. | GPT: duplicado de GPT-046; de acuerdo. DS: ya existe. |
| GEM-044 | MODIFICAR | El chat ya dice qué coach atiende (`chatView.tsx:167`). Falta usar `withinCoachHours` (`planDelivery.ts:67`, sin uso) para decir «fuera de horario: la atención vuelve el lunes a las 9:00», sin prometer la hora de respuesta. | GPT: de acuerdo con «vuelve la atención», no «te responde». DS: incompleto. |
| GEM-045 | MODIFICAR | Las fotos ya se adjuntan en el chequeo, cifradas y con estados (`checkin.tsx:80-124`; `server/src/routes/chat.ts:407`). Mejorar solo lo que muestra ese flujo. No abrir un adjunto de fotos general en el chat. | GPT: de acuerdo en separar el chequeo del chat. DS: le falta mirar lo que ya hay. |
| GEM-046 | MODIFICAR | El chat se cierra 30 días después del fin del plan (`server/src/lib/chat.ts:134-146`) y el teléfono no guarda los mensajes. Propuesta: lectura sin poder escribir, o una copia local del historial. Cuánto tiempo se conserva lo decide Marcos. | GPT: de acuerdo, y el código confirma que hoy se pierde la lectura. DS: da por buena una suposición que el código desmiente. |
| GEM-047 | DUPLICADO DE GEM-098 | El asistente de la Central ya desvía a Marcos los temas de salud y crisis (`server/src/lib/redLines.ts`, usado en `coach-app/src/assistantMain.ts:9`). Además, la Central avisa a la coach antes de enviar una respuesta con «garantiz» o «suplement» (`coach-app/src/clientCare.ts:96-101`). | GPT: duplicado de GPT-098; de acuerdo. DS: en desacuerdo. |
| GEM-048 | YA EXISTE (`coach-app/src/todoPlans.ts:247-261`) | La cola se ordena por urgencia y cada caso dice «Entregar a más tardar el … (18:00) · faltan N h». | GPT: duplicado de GPT-052; ya está hecho. DS: ya existe. |
| GEM-049 | YA EXISTE (`coach-app/src/todoPlans.ts:48`) | `productLabel` muestra la línea y la duración del catálogo (completo, Glúteos, solo, reto). | GPT dio A FAVOR: ya está hecho. DS: ya existe. |
| GEM-050 | MODIFICAR | La Central solo dice en texto «cada 28 días» (`app.ts:1262`). Hay que calcular el próximo ajuste a partir de la fecha de inicio más 28·n y no mostrarlo después del vencimiento. Va junto a la cuenta atrás de renovación, que está en curso. | GPT: de acuerdo. DS: incompleto. |
| GEM-051 | YA EXISTE (`coach-app/src/renderer/app.ts:928`) | «Mostrar compras de prueba» viene apagado. El servidor las filtra (`server/src/routes/intake.ts:155`) y no tienen cuenta atrás (`todoPlans.ts:248`). | GPT: duplicado de GPT-058; ya está hecho. DS: ya existe. |
| GEM-052 | MODIFICAR | Las dos coaches comparten llave (`server/src/lib/coaches.ts:1-5`). Dar acceso por coach obliga a separar llaves de cifrado y firmas. Es decisión de Marcos. Mientras tanto, documentar el riesgo. | GPT: de acuerdo en que el filtro visible no basta; el código confirma que no hay control por coach. DS: incompleto. |
| GEM-053 | EN CONTRA | «Sin anuncios» se calcula solo (`src/lib/access.ts:47`, `:59`) y las coaches no hacen nada con ese dato. La Central ya muestra el estado y las fechas del servicio. | GPT pide una prueba de derechos superpuestos; esa prueba es de `access.ts`, no de la Central. DS: en desacuerdo. |
| GEM-054 | YA EXISTE (`coach-app/src/main.ts:650`) | «Ver PDF» antes de entregar (`app.ts:1150`), con versiones y nota «Qué cambió» (`app.ts:1262`). | GPT: duplicado de GPT-054; ya está hecho. DS: ya existe. |
| GEM-055 | MODIFICAR | El plazo sale de la hora del servidor (`intakeAt`; `src/lib/planDelivery.ts:33-45`), pero si falta usa `Date.now()` del teléfono (`src/app/intake.tsx:168`). El Worker no calcula el plazo: lo hacen la app y la Central con la misma función pura. Quitar esa alternativa, o que el servidor devuelva la fecha. | GPT: de acuerdo con usar una función del servicio; los bordes ya se prueban en `planDelivery.test.ts`. DS: en parte. |
| GEM-056 | YA EXISTE (`server/src/lib/credits.ts:123`) | Cada compra tiene su propia clave (`<tienda>:<transacción>`). Las fotos se analizan con `Idempotency-Key` (`server/src/routes/analyze.ts:162`). Las compras usan `ON CONFLICT` (`server/src/lib/planStore.ts:191`) y el chat `INSERT OR IGNORE`. | GPT: de acuerdo con claves por evento, que es lo que ya hay. DS: la suposición de una clave única es falsa. |
| GEM-057 | MODIFICAR | No hay registro de cambios operativos: `plan_events` es el progreso del cliente, no una auditoría. Añadir un registro mínimo de estados (quién, qué, cuándo), sin chat ni recibos. | GPT: duplicado de GPT-060; de acuerdo con el alcance. DS: incompleto. |
| GEM-058 | YA EXISTE (`server/src/routes/chat.ts:416-417`) | No hay R2: los archivos van en D1, cifrados de extremo a extremo, y cada lectura filtra por `app_user_id` (`:301`). | GPT dio A FAVOR: la suposición de R2 no se cumple. DS: lo mismo, la suposición es falsa. |
| GEM-059 | YA EXISTE (`server/src/lib/credits.ts:238-239`) | Hay un saldo por compra (10 de Macros y 30 por paquete), que se reserva por intentos y responde 402 si no queda (`server/src/routes/analyze.ts:317`). Los planes no dan fotos. | GPT: de acuerdo, ya está así. DS: ya existe. |
| GEM-060 | YA EXISTE (`src/lib/__tests__/purchases.test.ts`) | Hay pruebas de restaurar compras y de borrar la cuenta (`server/test/account-delete-atomic.test.ts`, `server/test/delete-account-page.test.ts`). | GPT: de acuerdo en que es revisar la cobertura. La prueba real en tienda espera a las cuentas. DS: ya existe. |
| GEM-061 | YA EXISTE (`src/app/(tabs)/today.tsx:515`) | La app trabaja primero en local (SQLite). Las pantallas remotas muestran un error con «Reintentar» (`premium.tsx:205`) y el chat guarda lo pendiente de enviar. | GPT: duplicado de GPT-067; de acuerdo. DS: ya existe. |
| GEM-062 | YA EXISTE (`src/config.ts:134-140`) | Solo se cobra con RevenueCat. El canje de códigos está apagado en tienda para no vender fuera, y no hay enlaces de pago externos. | GPT: de acuerdo, no hay canal nuevo. DS: ya existe. |
| GEM-063 | MODIFICAR | El código está alineado (14 SKU en `serviceCatalog.ts:135`), pero `docs/PAQUETE_TIENDA.md` sigue con los niveles retirados, los planes de 16 semanas y Glúteos a 95/145/185/255. Hay que rehacerlo a partir del catálogo antes de crear nada en las consolas. | GPT: de acuerdo, y el documento confirma el desfase. DS: no lo vio. |
| GEM-064 | MODIFICAR | «Restaurar compras» está en Versión completa (`premium.tsx:213`), y se llega desde Ajustes (`settings.tsx:470`). Pero el texto `es.ts:1493` manda a tocarlo «en Planes», donde no está. Hay que corregir ese texto o poner el botón donde dice. | GPT: duplicado de GPT-070; de acuerdo con probar el acceso desde Ajustes. DS: incompleto. |
| GEM-065 | YA EXISTE (`src/i18n/es.ts:1394`) | El respaldo dice que no incluye las compras, que se recuperan con «Restaurar compras». El botón se llama «Restaurar respaldo del dispositivo» (`:1397`). | GPT: duplicado de GPT-077; ya está hecho. DS: ya existe. |
| GEM-066 | MODIFICAR | Hay que revisar `docs/FICHA_TIENDA_BORRADOR.md` (1 de diciembre) con el catálogo nuevo y el binario de tienda: chat apagado y Rutina Avanzada sin publicar. | GPT: duplicado de GPT-068; de acuerdo. DS: incompleto. |
| GEM-067 | YA EXISTE (`src/config.ts:161`) | `plansStore: false`. Sin esa opción y sin claves no se inicia ninguna compra real. | GPT dio A FAVOR: ya está hecho. DS: ya existe. |
| GEM-068 | YA EXISTE (`docs/TIENDAS_PREPARACION.md`) | Hay preparación de tienda, `docs/QA_IPHONE_TIENDA.md` y `docs/PAQUETE_TIENDA.md`. Se actualizan con GEM-063. | GPT: duplicado de GPT-073; de acuerdo. DS: ya existe. |
| GEM-069 | MODIFICAR | Los textos de privacidad describen el chat «encendido» (`es.ts:2698`), aunque el chat no va en la build de tienda (`src/config.ts:168`). Cada build debe decir solo lo que tiene encendido. | GPT: duplicado de GPT-075; de acuerdo con el fondo. DS: incompleto. |
| GEM-070 | YA EXISTE (`src/i18n/es.ts:1393`) | Explica el respaldo de iCloud y Google (`:1393`, `:2737`), los respaldos propios (`:2701`) y que WhatsApp lo abre el usuario sin envío automático (`:1212-1213`, `:1258`). | GPT: de acuerdo con separar los temas, como ya están. DS: ya existe. |
| GEM-071 | YA EXISTE (`server/src/routes/account.ts:301`) | `/v1/device/delete-data` borra los datos de un usuario gratis sin compra ni recibo. Tiene pruebas en el servidor. | GPT: de acuerdo con probar también el caso con compra. DS: ya existe. |
| GEM-072 | YA EXISTE (`src/i18n/es.ts:847`) | «El aviso no muestra el mensaje». El servidor nunca manda el texto (`server/src/routes/chat.ts:38`). El aviso del reto a las 8:00, en curso, solo dice «Día N» y un consejo. | GPT: duplicado de GPT-050; de acuerdo. DS: ya existe. |
| GEM-073 | YA EXISTE (`src/i18n/es.ts:2699`) | Explica por separado las fotos del chequeo (90 días, cifradas), las de progreso (solo en el teléfono, `:2737`) y las de IA con su consentimiento (`src/lib/aiConsent.ts`). | GPT: de acuerdo con el inventario por finalidad; está en `docs/PRIVACIDAD.md`. DS: ya existe. |
| GEM-074 | DUPLICADO DE GEM-020 | Es la misma regla: nada se borra al cambiar de estado (`access.ts:7-17`). Para compras, ver `serviceCatalog.ts:26-30`, donde los productos retirados siguen funcionando. | GPT: la eleva a criterio general; de acuerdo, como regla de pruebas. DS: duplicado. |
| GEM-075 | YA EXISTE (`src/lib/aiConsent.ts:12`) | Hay consentimiento versionado para la foto con IA, para anuncios (`src/lib/ads.ts`) y para el formulario de salud (`plan-eligibility.tsx:206`). | GPT: de acuerdo en separar permiso del teléfono y consentimiento, que es lo que hay. DS: ya existe. |
| GEM-076 | A FAVOR | Es una prueba física de TalkBack en el encargo 46. Revisar `MacrosAreaNav.tsx:27` y `EdTabBar.tsx:124` (rol «tab») por el anuncio de «pestaña». | GPT: duplicado de GPT-083; de acuerdo en hacerla en toda la app. DS: de acuerdo. |
| GEM-077 | YA EXISTE (`src/app/add.tsx:517-518`) | Arreglado en la candidata 14: solo la búsqueda queda fija y todo lo demás se desplaza. Falta la prueba física en el ZTE (encargo 46). | GPT: de acuerdo, como puerta del 46. DS: de acuerdo. |
| GEM-078 | A FAVOR | Matriz de letra muy grande, anchos y teclado en el ZTE para toda la app, no solo Registrar (encargo 46). | GPT: duplicado de GPT-085; de acuerdo. DS: de acuerdo. |
| GEM-079 | YA EXISTE (`src/i18n/__tests__/untranslated.test.ts`) | Hay pruebas que comparan claves y detectan textos sin traducir (`translations.test.ts`). | GPT pide además recorrer errores en inglés; es un añadido menor. DS: ya existe. |
| GEM-080 | MODIFICAR | Los controles ya miden al menos 48 dp (`supplements.tsx:90` y unos 85 sitios). Falta una prueba automática de contraste de los tokens de color, en claro y oscuro. | GPT dio A FAVOR: de acuerdo con separar contraste y tamaño. DS: incompleto. |
| GEM-081 | DUPLICADO DE GEM-076 | Hay etiquetas en 115 archivos y las imágenes decorativas se ocultan (`accessibilityElementsHidden`). Lo que falte saldrá en la prueba de TalkBack. | GPT: de acuerdo con el criterio. DS: duplicado. |
| GEM-082 | A FAVOR | En el encargo 45 la memoria pasó en pruebas puntuales. Falta medirla con uso prolongado en el ZTE. Lo hace la PC. | GPT: duplicado de GPT-088; de acuerdo. DS: de acuerdo. |
| GEM-083 | YA EXISTE (`src/components/ScreenImage.tsx:10`) | `ScreenImage` con `resizeMethod="resize"`, el plugin `plugins/withLowMemoryRelief.js` y listas virtualizadas. | GPT: de acuerdo con medir antes de optimizar. DS: ya existe. |
| GEM-084 | DUPLICADO DE GEM-082 | Es la misma medición en el ZTE. Restaurar ya pasó 2 de 2 en el encargo 45. | GPT: de acuerdo con un protocolo fijo. DS: duplicado. |
| GEM-085 | MODIFICAR | Ya hay 2.264 imágenes WebP y quedan 104 JPG y 28 PNG. Convertir solo las que pesen mucho, guardando los originales aprobados. | GPT dio A FAVOR: de acuerdo con no regenerar. DS: incompleto. |
| GEM-086 | YA EXISTE (`src/app/add.tsx:41`) | Las búsquedas de alimentos usan `FlatList` virtualizada, y también los unos 500 suplementos (`src/app/supplements.tsx:372`). | GPT dio A FAVOR: queda la prueba de estrés, sin construir nada. DS: ya existe. |
| GEM-087 | EN CONTRA | Esfuerzo grande y prioridad baja. Sin ZTE en la integración continua no mide lo que importa, y `server/bench` ya cubre el servidor. | GPT lo deja como prueba de humo; prefiero aplazarlo. DS: en desacuerdo. |
| GEM-088 | A FAVOR | Que Dot revise en dominicano los nombres y porciones de `src/data/foods-latam.ts`, sin tocar los gramos. | GPT: de acuerdo. DS: de acuerdo. |
| GEM-089 | DUPLICADO DE GEM-098 | Es el mismo control de tono. El título de las coaches ya es literal (`es.ts:2283`, `:2886`). | GPT: duplicado de GPT-098; de acuerdo. DS: duplicado. |
| GEM-090 | MODIFICAR | Ya hay explicaciones en el lugar donde se usan (`es.ts:455`, `:423`) y la guía del reto. Añadir solo un «¿Qué es esto?» en Macros, sin pantallas obligatorias. | GPT: de acuerdo con que no bloquee. DS: incompleto. |
| GEM-091 | YA EXISTE (`src/i18n/es.ts:2991-2999`) | Qué incluye y qué no incluye el reto, con «No es un plan hecho para ti». | GPT: de acuerdo en que no quede ningún texto de 21 días. DS: ya existe. |
| GEM-092 | A FAVOR | Es una regla de proceso: los textos ES/EN se activan solo después de validarlos, como los 56 consejos que revisa Marcos. | GPT: de acuerdo. DS: de acuerdo. |
| GEM-093 | MODIFICAR | El chat está apagado en la build de tienda. Cuando se encienda, basta con dos ejemplos en el estado vacío (`es.ts:858`). | GPT dio A FAVOR: de acuerdo con usar datos inventados. DS: incompleto. |
| GEM-094 | MODIFICAR | Hay que corregir «4, 8, 12 o 16 semanas» por «4, 8 o 12 semanas» en `es.ts:2952`, `:2963`, `en.ts:2954`, `:2965` y en los comentarios de `plan-product.tsx:25` y `plans.tsx:79`. Los plazos ya están bien (`es.ts:3007`). | GPT: de acuerdo, y este es el caso concreto. DS: no lo vio. |
| GEM-095 | MODIFICAR | Un glosario corto sacado de `serviceCatalog.ts`, con los 10 productos, 3 herramientas, el paquete y el título de las coaches. Debe cubrir la fila de 16 semanas y los textos antiguos de «Plan Coach» (`es.ts:1216`), que solo se ven en preview. | GPT: duplicado de GPT-097; de acuerdo en meter allí los nombres comerciales exactos. DS: incompleto. |
| GEM-096 | YA EXISTE (`src/components/UndoBar.tsx:19`) | Hay «Deshacer» después de registrar (`today.tsx:583`, `add.tsx:125`) y confirmaciones al restaurar (`es.ts:1424-1427`). | GPT: de acuerdo con no ofrecer un Deshacer que no existe. DS: ya existe. |
| GEM-097 | YA EXISTE (`src/i18n/es.ts:830`) | Los errores dicen qué hacer, sin códigos (por ejemplo «Revisa tu conexión…», `:1329`, `:1424`). | GPT: duplicado de GPT-099; de acuerdo. DS: ya existe. |
| GEM-098 | YA EXISTE (`src/i18n/es.ts:2999`) | No aparecen «garantiz», «24/7» ni «24 horas» en `es.ts`, `en.ts`, `src/data`, `locales` ni en la Central. La única mención (`server/src/pages/legal.ts:239`) dice «no los garantizamos». La Central avisa a la coach si escribe «garantiz» (`coach-app/src/clientCare.ts:100`). | GPT: duplicado de GPT-098; de acuerdo en añadir «24/7» y «siempre disponible» a esa regla. DS: ya existe. |
| GEM-099 | MODIFICAR | El skill editorial (`.agents/skills/come-feliz-editorial/SKILL.md`) trata de diseño. Basta con una página de términos y tono dentro del glosario de GEM-095. | GPT dio A FAVOR: lo junto con GEM-095. DS: incompleto. |
| GEM-100 | DUPLICADO DE GEM-066 | Es la misma revisión cruzada entre ficha, app y privacidad (con GEM-069). | GPT: duplicado de GPT-075; de acuerdo. DS: duplicado. |

## Recuento

| Veredicto | Propuestas |
|---|---|
| YA EXISTE | 59 |
| MODIFICAR | 25 |
| DUPLICADO | 7 |
| A FAVOR | 5 |
| EN CONTRA | 4 |
| CHOCA CON DECISIÓN | 0 |

GEM-037 no choca con ninguna decisión: los precios de Glúteos ya son el 15 % redondeado. Solo chocaría si se calculara la fórmula al vuelo.

Cuatro referencias de YA EXISTE apuntan a un archivo entero, no a una línea: `own-exercises.json`, que tiene 88 entradas, dos archivos de prueba y un documento.

## Top 20 de Gemini según Claude

Solo entran propuestas con trabajo pendiente: código, documento o prueba física. Se ordenan por el riesgo que quitan antes de la tienda o para la confianza del usuario, y después por el esfuerzo.

1. **GEM-094.** Quitar «16 semanas» de la fila del plan (`es.ts:2952`, `:2963`; `en.ts:2954`, `:2965`). Es S y contradice el catálogo. Hoy solo se ve en vista previa y saldría en la tienda al encender la venta.
2. **GEM-063.** Rehacer `docs/PAQUETE_TIENDA.md` con los 14 SKU de `serviceCatalog.ts` antes de crear productos en las consolas.
3. **GEM-077.** Prueba física de Registrar comida en el ZTE, con letra normal y muy grande (encargo 46).
4. **GEM-076.** TalkBack manual en toda la app, incluido el rol «tab» de `MacrosAreaNav` y `EdTabBar`.
5. **GEM-078.** Matriz de letra muy grande, anchos y teclado en el ZTE.
6. **GEM-046.** El chat deja de poder leerse 30 días después del plan. Decisión de Marcos y copia local o lectura sin escritura.
7. **GEM-066.** Revisar la ficha de tienda con el catálogo y el binario de tienda (incluye GEM-100).
8. **GEM-069.** Privacidad según la build: el chat está apagado en tienda.
9. **GEM-052.** Llave compartida de la Central. Documentar el riesgo y que Marcos decida si separa las llaves.
10. **GEM-044.** Mostrar «fuera de horario» con `withinCoachHours`, que ya existe y no se usa.
11. **GEM-082.** Memoria con uso prolongado en el ZTE (incluye GEM-084).
12. **GEM-036.** Repasar los 10 productos cuando lleguen las pantallas de compra que están en curso.
13. **GEM-064.** Corregir el texto que manda a «Restaurar compras» en Planes (`es.ts:1493`), donde no está el botón.
14. **GEM-050.** Próximo ajuste a los 28 días en la Central, junto a la cuenta atrás de renovación.
15. **GEM-042.** Confirmar con Marcos la frase del reto «en grupo, por WhatsApp» (`es.ts:826`).
16. **GEM-028.** Mostrar los suplementos retirados en «Mis suplementos» en lugar de ocultarlos.
17. **GEM-095.** Glosario de nombres comerciales a partir del catálogo (incluye GEM-099).
18. **GEM-057.** Registro mínimo de cambios de estado en el servidor, sin contenido.
19. **GEM-034.** Exportar peso y medidas junto al CSV del diario.
20. **GEM-088.** Revisión dominicana de nombres y porciones de `foods-latam.ts`.
