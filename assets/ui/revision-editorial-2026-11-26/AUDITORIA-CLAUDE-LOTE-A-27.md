# Auditoría Claude del Lote A (Coach/chat/requisitos V4, Progreso V4 y G3 V1)

**Fecha:** 2026-11-27 · **Pedido:** auditoría independiente de tres conjuntos candidatos de ChatGPT (diseñador visual de «Come Feliz»). ChatGPT pidió auditoría, no integración.

**Qué es esto:** una **revisión de archivo**. Leí los tres informes, abrí PNG con el lector de imágenes y cotejé textos y rutas con `src/app/**`, `src/lib/**`, `src/i18n/es.ts` y `src/config.ts`. **No** corrí la app, **no** hay prueba en teléfono, Expo/React Native, lector de pantalla, texto ampliado, teclado móvil ni contraste medido con herramienta (los contrastes son lectura visual o los que declara ChatGPT, no re-medidos). No cambié nada en `src/` ni hice commit. Ningún ID está aprobado por Marcos para integrar.

**Cobertura de imágenes (muestra, no el total):**
- Conjunto 1: 14 PNG abiertos (Coach claro/oscuro 390, Chat claro/oscuro 390, Error de envío claro 390, Requisitos inicio claro 390, final claro/oscuro 390, estados «no elegible» claro y «elegible» oscuro, y 320: Chat claro abajo, Coach oscuro, Requisitos oscuro medio, Error oscuro abajo). De los 60 PNG, **46 sin abrir**; no afirmo nada sobre ellos.
- Conjunto 2: 13 PNG (los 5 principales claros, más Tendencia claro abajo, Fotos oscuro abajo, Metas oscuro abajo y, a 320: Error oscuro, Tendencia oscuro medio, Fotos claro medio, Metas claro medio, Vacío oscuro abajo). Los 5 principales en oscuro a 390 **sin abrir** salvo los citados.
- Conjunto 3: 10 PNG (los 5 principales claros, más 320: Rutina oscuro abajo, Récords oscuro abajo, Mes claro abajo, Medidas oscuro abajo, Comparar oscuro arriba). Los 5 principales oscuros a 390 **sin abrir**; el veredicto de cada pantalla vale para claro y oscuro solo en lo que vi.

**Referencias comparadas:** `aprobados/27-coach-v2-claro.png`, `28-coach-v2-oscuro.png`, `29/30-navegacion-v2-*`, la auditoría previa `AUDITORIA-CLAUDE-01-20.md` y los informes de cada conjunto.

PASS significa «aceptable como candidato visual, con las notas»; no significa aprobado ni integrable.

## Resumen

| Conjunto | PASS | REVISAR |
| --- | --- | --- |
| 1. Coach/chat/requisitos V4 (01–10) | 10 | 0 |
| 2. Progreso V4 (11–20) | 8 | 2 |
| 3. G3 V1 (5 pantallas, claro y oscuro) | 2 | 3 |

---

## 1. Coach, chat y requisitos V4 (01–10)

Cotejo de cada REVISAR de la auditoría previa:

| Auditoría previa | ¿Corregido en V4? | Evidencia |
| --- | --- | --- |
| 02: botón crema con reflejo diagonal en Coach oscuro | **Sí** | `v4-coach-ready-dark-390.png` y `-320.png`: crema plano, sin brillo diagonal. |
| 05/06: «tu borrador permanece» y «Reintentar» inexistentes | **Sí** | Ahora: «Ejemplo de error de envío: este mensaje no se envió. El chat de la app sigue desactivado.»; «Enviar no disponible» y «Audio no disponible». El texto sigue en el campo tras el fallo: coincide con `chat.tsx` (`setText('')` solo tras envío correcto), sin prometer que persista. |
| 07/08: «revisión profesional» no verificada | **Sí** (con la nota de Marcos) | «Una nutricionista revisa el contenido. Marcos es coach de entrenamiento.» Separa los dos roles. Aceptado: Marcos confirmó que una nutricionista real revisa. |
| 09/10: CTA parecía activo, sin resultados, consentimiento ajeno | **Sí** | CTA «Ver si es para mí» deshabilitado (verde apagado/claro y oscuro); consentimiento copiado de `consentPlan`; cuatro láminas de resultado añadidas. |
| 09: ¿está la pregunta de riñones? | **Sí** | Visible a 320 («¿Tienes una enfermedad de los riñones?»). Cinco preguntas como `ELIGIBILITY_QUESTIONS`. |
| 01: `scaleX` en las pestañas a 320 | **Sí** | Sin compresión; 16 px. Ver nota de holgura abajo. |

| ID | Veredicto | Hallazgo concreto | Ruta / clave |
| --- | --- | --- | --- |
| 01 | **PASS** | Foto aprobada (`aprobados/24`): manos, tableta y rostros sin deformidad; «Escena ilustrativa» rotulado; «Foto de Marcos pendiente. Marcos Feliz · Coach de entrenamiento.» Marcos no es médico ni nutricionista. Barra de 5 pestañas con el orden e iconos de la V2. Notas: (a) «Foto de Marcos pendiente» es lenguaje de proceso, no debe llegar a producción; la app muestra el distintivo `BRAND.coachInitials` («MF»), no «M»; (b) **la app contradice la regla de marca:** `es.ts` `coach.role` dice «Coach de fitness, nutricional y de transformación», que hay que cambiar a «Coach de entrenamiento» al integrar; (c) a 320 «Progreso» y «Registrar» quedan a ≈6 px y «Ajustes» pegado al borde: legible, sin solape, pero justo. | `src/app/(tabs)/coach.tsx`, `src/i18n/es.ts` (`coach.role`, `editorial.coachSubtitleLight`), `src/config.ts` (`BRAND`) |
| 02 | **PASS** | Corregido el botón (ver arriba). Resto igual que 01; contraste claro sobre bosque correcto a simple vista. | `(tabs)/coach.tsx` |
| 03 | **PASS** | «Vista de diseño / el chat todavía no está disponible / mensajes de ejemplo»; «Tú · Ejemplo»; sin promesa de cifrado (la app sí la tiene en `chat.private`, ver Top 3). Enviar y Audio inactivos y rotulados. Notas: «Vista de diseño» es lenguaje de proceso; el interruptor «Avisos al habilitar el chat» no existe con el chat apagado (la app tiene «Avisarme cuando Marcos responda», solo con el chat encendido); no se muestra la ruta real con el chat apagado (`chat.off` + botón de WhatsApp). | `src/app/chat.tsx` (`FEATURES.chat` = `false` en `src/config.ts`), `src/lib/pushPrefs.ts` |
| 04 | **PASS** | Igual que 03 en oscuro; los controles inactivos se leen como inactivos. | `src/app/chat.tsx` |
| 05 | **PASS** | Estado futuro rotulado. «Estado de ejemplo, aún no implementado» es texto de desarrollador: sirve para revisión, no para producción. En producción usar `chat.sendError`, que dice «Revisa tu conexión» (correcto aquí porque el chat sí usa red). | `src/app/chat.tsx` (`sendError`, `ErrorNote`), `src/lib/chatClient.ts` |
| 06 | **PASS** | Igual que 05; error salmón sobre bosque legible a 320. | `src/app/chat.tsx` |
| 07 | **PASS** | Preguntas completas y consentimiento literales del código; «Vista previa: contenido de ejemplo. Todavía no se puede comprar.» coincide con la vista previa. La nota de nutricionista sustituye la de la app: hay que cambiar **también** `plans.eligibility.exampleNote` («las definitivas las revisa una nutricionista») para que app y diseño digan lo mismo. Nota de privacidad: «Esta revisión inicial permanece en tu teléfono» concuerda con el comentario del archivo (respuestas en memoria), pero la casilla dice «mis respuestas se usarán solo para prepararlo»; pedir al dueño que confirme que ambas frases son compatibles antes de publicar. | `src/app/plan-eligibility.tsx`, `src/lib/plans.ts`, `src/i18n/es.ts` (`plans.eligibility.*`) |
| 08 | **PASS** | Igual que 07 en oscuro; radios salmón con buen contraste. | igual que 07 |
| 09 | **PASS** | Casilla sin marcar y CTA deshabilitado como `disabled={result === 'incomplete'}`; pie «Marcos es coach de entrenamiento, no médico ni nutricionista». El diseño muestra siempre el caso general (con pregunta de embarazo); la app la omite si el perfil es masculino (lo declara el informe). | `src/app/plan-eligibility.tsx`, `src/lib/plans.ts` (`questionsFor`) |
| 10 | **PASS** | Igual que 09 en oscuro. Láminas «Puedes seguir» (oscuro) y «Ahora no es para ti» (claro) abiertas: textos iguales a `eligibleText`/`notEligibleText`; «Comprar · Próximamente» deshabilitado como en la app. Las láminas aisladas no son navegables: en la app el resultado aparece **debajo** del formulario, no lo reemplaza (el informe lo dice). Falta el estado `needs_review` (hoy inalcanzable: ninguna pregunta tiene `effect: 'review'`) y los avisos de compra. | `src/app/plan-eligibility.tsx` (`shown && result === …`), `src/lib/plans.ts` (`evaluateEligibility`) |

**Principales problemas del conjunto 1:**
1. **El texto de la app y el diseño ya no coinciden.** `coach.role` dice «nutricional» (choca con «Marcos nunca es nutricionista») y `plans.eligibility.exampleNote` usa la redacción anterior de la nutricionista. Hay que actualizar `es.ts` al integrar.
2. **Lenguaje de proceso en pantalla:** «Foto de Marcos pendiente», «Vista de diseño», «Estado de ejemplo, aún no implementado». Correcto para revisar, nunca para producción.
3. **Las pantallas de chat y de compra dependen de funciones apagadas** (`FEATURES.chat`, `FEATURES.plansStore` en `false`; `plansPreview` solo en desarrollo o vista previa). No se pueden ver en una versión de tienda.

---

## 2. Progreso V4 (11–20)

Cotejo de cada REVISAR de la auditoría previa (IDs 13, 14, 17, 18, 19, 20 y las notas de 11, 15, 16):

| Auditoría previa | ¿Corregido en V4? | Evidencia |
| --- | --- | --- |
| 13/14: ejemplo solo de pérdida, meses inventados | **Sí** | Cuatro pesajes 80.0 → 80.2 → 79.9 → 80.1, «Cambio +0.1 kg», puntos numerados 1–4 sin meses; «Variación ilustrativa. El peso no distingue agua de grasa.» Neutro. |
| 17/18: «comprueba tu conexión» | **Sí** (texto) | «Los datos de este teléfono no están disponibles ahora…»: ya no culpa a la red. |
| 19/20: poses, nota de desarrollador, recordatorios ajenos | **Sí** | Sin poses; «Tomar foto» y «De la galería» como en `progressPhotos.take/pick`; recordatorios «Desayuno · Almuerzo · Cena · Agua» como `ReminderKind`. |
| 15/16, 18, 20: botón primario apagado/caqui | **Sí** | Primario pleno en claro (verde) y oscuro (crema). Degradado vertical sutil, no el reflejo diagonal del Coach; difiere del crema plano del conjunto 1 (ver nota). |
| 11: «maqueta» | **Sí** | Ya no aparece. |

| ID | Veredicto | Hallazgo concreto | Ruta / clave |
| --- | --- | --- | --- |
| 11 | **PASS** | «Datos ilustrativos… no pertenecen a una persona». 120×4 + 220×4 + 60×9 = 1 900 kcal, correcto. Formato «1,900» y «2.0» corresponde a `es-DO` de `formatNumber`. Campos y etiquetas ≥ 16 px, sin cortes a 320. Notas: la app muestra la línea «Proteína + Carbohidratos + Grasa = N kcal» y el reparto en %, y tiene «Recalcular» y el aviso de límites, que el diseño no incluye; «Macros calculados» y «Guardar metas» no son los textos de la app (`common.save`). | `src/app/goals.tsx`, `src/lib/validate.ts` (`GOAL_LIMITS`), `src/lib/format.ts` |
| 12 | **PASS** | Igual que 11; campos oscuros sobre tarjeta verde, lectura clara; «Guardar metas» crema con degradado vertical leve. | `src/app/goals.tsx` |
| 13 | **PASS** | Ejemplo neutro, rotulado, con el matiz agua/grasa. La app requiere ≥ 3 pesajes para mostrar tendencia (`trendShown`), como el estado vacío del diseño. Notas: el resumen Actual/Inicio/Cambio **no existe** hoy (hay que componerlo con `listWeights` y `weeklyRate`); el eje 78–81 con relleno hasta 78 exagera variaciones de décimas: usar un eje que arranque en una base honesta o sin relleno; la tarjeta «Medidas» solo existe en la app con modo Avanzado (`advanced`). | `src/app/(tabs)/progress.tsx` (`WeekWeightCard`, `advanced`), `src/components/WeightTrendNote.tsx`, `src/lib/trend.ts`, `src/app/measurements.tsx` |
| 14 | **PASS** | Igual que 13 en oscuro; relleno bajo la curva ya no marrón apagado, ejes a 20 px legibles a 320. | igual que 13 |
| 15 | **PASS** | «Cuando registres peso al menos tres veces, podrás ver la tendencia. No mostramos ceros como resultados.» Coincide con `WeightTrendNote` y `progress.noZero`. «Registrar peso» ya no parece deshabilitado. La tarjeta «Tu referencia» no parece tocable: si enlaza a `/goals`, que lo parezca. | `src/app/(tabs)/progress.tsx`, `src/app/weight.tsx`, `src/i18n/es.ts` (`progress.noZero`) |
| 16 | **PASS** | Igual que 15; botón crema legible a 320. | igual que 15 |
| 17 | **PASS** | Texto honesto (lectura local). **El estado de error y «Reintentar lectura» no existen:** `progress.tsx` hoy hace `catch` silencioso y deja las tarjetas vacías. «No mostraremos cifras incompletas» es un compromiso que hay que implementar. El informe lo declara; la pantalla no. Condición para integrar: construir el estado en código. | `src/app/(tabs)/progress.tsx` (líneas 75–104, `catch` con comentario «Not readable now»), `src/db/repo.ts` |
| 18 | **PASS** | Igual que 17 en oscuro. | igual que 17 |
| 19 | **REVISAR** | (a) La pantalla compone «Fotos» y «Recordatorios» como un solo centro que **no es ninguna ruta actual**: las fotos viven en `/progress-photos` y los recordatorios en `/reminders`, y en la app las fotos y medidas solo aparecen con modo Avanzado (`advanced`); aquí salen sin condición. (b) Ofrece «Tomar foto» y «De la galería» como acciones directas, pero en web las fotos no se guardan (`WEB` en `progress-photos.tsx`) y la pantalla no lo dice. (c) «Privadas en este teléfono, salvo que decidas compartir una» refleja `progressPhotos.rowHint` y la exclusión de iCloud en `backupExclusion.ts`, pero esa exclusión depende de un módulo nativo que no probé: no repetir la frase sin verificarla en un iPhone. (d) La lista «Desayuno · Almuerzo · Cena · Agua» es solo texto estático. Corregir: tarjetas que enlacen a cada ruta, con la condición `advanced`. | `src/app/progress-photos.tsx`, `src/lib/progressPhotos.ts`, `src/lib/backupExclusion.ts`, `src/app/reminders.tsx`, `src/lib/reminderPlan.ts`, `(tabs)/progress.tsx` (`advanced`) |
| 20 | **REVISAR** | Mismo hallazgo que 19; botón «Tomar foto» crema con degradado vertical, legible. | igual que 19 |

**Principales problemas del conjunto 2:**
1. **Estado de error de Progreso inexistente (17/18).** La app no tiene pantalla de error ni reintento; el texto de la maqueta describe algo que hay que construir primero.
2. **Fotos y recordatorios (19/20) como centro que no existe, sin condición Avanzado y sin aviso de web.** Además una frase de privacidad apoyada en código nativo no probado.
3. **Tendencia (13/14):** el resumen Actual/Inicio/Cambio es nuevo y el eje truncado con relleno exagera variaciones mínimas.

---

## 3. G3 V1: récords, rutina, mes y medidas

El informe no numera las piezas; uso **G3-01 a G3-05** (cada una en claro y oscuro). Las rutas existen todas como pantallas de la pila (`records`, `records-compare`, `routine-run`, `month`, `measurements`), sin barra de pestañas, igual que Metas del conjunto 2.

| ID | Veredicto | Hallazgo concreto | Ruta / clave |
| --- | --- | --- | --- |
| G3-01 Mis récords | **REVISAR** | (a) La tarjeta de héroe «Mejor serie · Ejemplo» con trofeo no existe: la app lista una tarjeta por ejercicio con mejor peso, mejores repeticiones, 1RM y mejor tiempo, cada uno con fecha, y un estado vacío distinto (`workout.records.empty`). (b) La pantalla mezcla un ejemplo (10 repeticiones) con la frase «La marca aparece al guardar una serie», que describe un estado vacío: ambigua. (c) «Peso registrado: —» no muestra la fecha (`onDate`). (d) Encabezado propio («Come Feliz» en título y flecha en recuadro) distinto del «‹ Atrás · COME FELIZ» de los conjuntos 1 y 2. Positivo: el chip «Vista de ejemplo · datos ficticios» marca los datos; el 1RM se rotula como estimación. | `src/app/records.tsx`, `src/lib/compareRecords.ts`, `src/i18n/es.ts` (`workout.records.*`) |
| G3-02 Comparar récords | **REVISAR** | (a) Los pares «Sin registro / —» y «10 / —» no indican cuál valor es el actual y cuál el anterior; la app muestra «Anterior: …» y una línea de diferencia (`noDiff`, `up`, `down`). (b) «Última sesión: ejemplo · Anterior: sin registro» queda pegado a la línea divisoria (visto a 390 y 320). (c) La tarjeta «Sin comparación aún» aparece a la vez que la tabla de comparación; en la app el vacío total y la comparación son estados distintos. Los chips «Flexiones/Sentadillas» sí son los `Chip` reales. | `src/app/records-compare.tsx`, `src/lib/compareRecords.ts` |
| G3-03 Ejecutar rutina | **PASS** | Foto aprobada (`aprobados/18-flexion-hero`): cuerpo, manos planas y calzado sin deformidad visible a 780 px; el hallazgo vale para la composición, no para integrarla (usar `OwnExerciseMedia` con el poster y video del ID exacto, como indica el informe). «Rutina de ejemplo · ejercicio 1 de 3», «Las series objetivo no son registros completados», «Hoy: todavía no hay series guardadas» son honestos y coinciden con la estructura real (Anterior/Siguiente, series y repeticiones). Notas: el campo Repeticiones sale con «10» ya escrito sin que se haya registrado nada; «Video del ejercicio» con triángulo promete un video que depende del ID. | `src/app/routine-run.tsx`, `src/components/OwnExerciseMedia.tsx`, `src/components/SetLog.tsx`, `src/lib/exerciseVideos.ts` |
| G3-04 Tu mes | **PASS** | Estado vacío honesto con los cinco conteos reales (días con registro, racha, metas de agua, logros, hábitos) y la nota del resumen del mes anterior en los primeros tres días. Notas: (a) el chip «datos ficticios» sobra: en un estado vacío no hay cifras inventadas; (b) falta el estado con datos, que es el útil, y el promedio de calorías queda solo en la nota; (c) las fichas «0» contrastan con el principio «no mostramos ceros como resultados» del conjunto 2: la app hoy sí los muestra, hay que decidir un criterio único; (d) la app escribe «0 días», el diseño solo «0». | `src/app/month.tsx`, `src/lib/monthSummary.ts`, `src/i18n/es.ts` (`month.*`) |
| G3-05 Mis medidas | **REVISAR** | (a) La ilustración del torso se lee como una camiseta o chaleco de silueta extraña, ajena al lenguaje editorial (la app usa el icono `body-outline`); revisar o sustituir. (b) Medidas solo es alcanzable con modo Avanzado (`advanced` en `progress.tsx`); el diseño no lo dice. (c) Seis campos (cintura, cadera, pecho, brazo, muslo, cuello) y «Guardar medida» deshabilitado: coincide con el formulario, aunque el texto de la app es `common.save`. (d) «La grasa corporal solo se muestra como estimación con los datos suficientes» es correcto (`fatNote`). (e) No aparece el aviso de privacidad de la app («solo se guarda en este teléfono (y en tus respaldos)»), que además contrasta con las fotos, que no van en respaldos. | `src/app/measurements.tsx`, `src/lib/bodyFat.ts`, `src/i18n/es.ts` (`measurements.*`), `(tabs)/progress.tsx` (`advanced`) |

**Principales problemas del conjunto 3:**
1. **Récords y Comparar no reflejan la estructura real** (tarjeta de héroe inexistente; pares actual/anterior sin etiquetar).
2. **Medidas:** ilustración de torso dudosa y acceso solo en modo Avanzado sin indicar.
3. **Encabezado propio** («Come Feliz» centrado con flecha en recuadro) frente al «‹ Atrás · COME FELIZ» del resto; decidir uno.

---

## Reglas de marca (revisión transversal)

- **Salud, privacidad y cifrado sin verificar:** los diseños nuevos no afirman cifrado ni garantías. **Pero la app sí lo afirma hoy:** `es.ts` `chat.private` («Cifrado de extremo a extremo: solo tú y {{coach}} pueden leer este chat. Ni Come Feliz ni nadie más.») y `checkin.private` («Va cifrada por el chat»). Con el chat apagado no se ve, pero hay que decidir si esa promesa se verifica antes de encender `FEATURES.chat`.
- **Marcos nunca médico ni nutricionista:** respetado en todos los diseños; el conflicto está en `coach.role` de la app (ver conjunto 1).
- **«Garantizado», pérdida de peso como único marco, nombres de clientes o marcas:** no encontré ninguno en los tres conjuntos.
- **Números ilustrativos:** rotulados («Datos ilustrativos», «Peso de ejemplo», «datos ficticios», «Ejemplo»).
- **Fotos:** solo dos fotos aprobadas reutilizadas (Coach y flexiones); sin deformidades visibles. Sin fotos personales.

## Qué falta o no existe en la app

- **Chat, error de envío:** requieren `FEATURES.chat` (hoy `false`).
- **Requisitos:** `FEATURES.plansPreview` (desarrollo o vista previa) y compra con `FEATURES.plansStore` (`false`).
- **Progreso 13/14:** resumen Actual/Inicio/Cambio inexistente.
- **Progreso 17/18:** estado de error y reintento inexistentes.
- **Progreso 19/20:** centro «Fotos y avisos» inexistente; fotos sin web; Medidas y fotos condicionadas a Avanzado.
- **G3:** tarjeta de héroe de Récords inexistente; resto viable restilizando las pantallas actuales.
- **Transversal:** las pantallas de planes usan componentes «Galaxy» (`GButton`, `GCard`), no el estilo editorial; integrar es restilizar, no solo cambiar textos.
- **Botones:** Coach oscuro usa crema plano y Progreso usa degradado vertical leve; fijar un solo token de primario.

## No auditado

Teléfono físico, app Expo, rendimiento, lector de pantalla, texto ampliado, teclado, gestos, contraste medido con herramienta; 46 de 60 PNG del conjunto 1, los PNG de Progreso y G3 no listados arriba; los `TRIPLE-QA-*` no revalidados por mí; el comportamiento nativo de fotos y copias de seguridad.
