# Levantamiento: áreas de la app y cómo se cobran

Para: Marcos Feliz, Coach de fitness y de transformación.
Fecha: 7 de diciembre de 2026.

Cómo leerlo:
- Todo va en puntos numerados del 1 al final, en una sola numeración.
- Esta numeración es **propia de este documento**. No continúa la de los puntos 27 a 90 de las auditorías (Suplementos 27–46, Planes 47–66, Macros 67–90).
- Las rutas de archivos van al final de cada punto, entre paréntesis, para quien programe. Puedes saltarlas.

Base revisada:
- La carpeta `/home/user/wt/cand12` **no existía**. Leí la rama `wt/cand12` en el commit `9fdedc7b` (el mismo que `wt/cand11`), copiada aparte. No modifiqué código.
- También leí los documentos de `docs/`: `AUDITORIA-PLANES.md` (escrita sobre la candidata 8, así que comprobé de nuevo cada dato en la 12), las auditorías de Macros y de Suplementos, `FASE_B.md`, `FASE_C_PLAN_PERSONALIZADO.md`, `DEVOLUCIONES.md`, `PUBLICAR.md`, `FICHA_TIENDA_BORRADOR.md`, `MEJORAS_COMPETENCIA.md`, `PROPUESTA-PUNTOS-67-90-MACROS.md` y `BENCHMARK-COBRO-APPS-FITNESS.md`.

Marcas de estado que uso:
- **[Tienda]**: está en la versión que iría a la tienda.
- **[Ejemplo en tienda]**: se ve también en la versión de tienda, pero como ejemplo y sin compra.
- **[Solo prueba]**: solo en la versión de prueba (perfil `preview`).
- **[Apagado]**: está programado pero apagado con un interruptor.

---

## A. Resumen en un minuto

**1.** **Hoy no se ha vendido nada.** Las cuentas de Apple Developer y de RevenueCat no existen todavía y no hay ningún producto creado en las tiendas. Por eso es el mejor momento para reorganizar los cobros: lo que se cree ahora en las tiendas ya no se puede cambiar de nombre ni de tipo (sin verificar en cada consola; ver punto 90). (`docs/PENDIENTES.md` O1 y O3; `docs/PASOS_DEL_DUENO.md` §1.1)

**2.** **El cobro de hoy no sigue tus áreas.** Es una escalera única, Básico → Plus → Coach, que mezcla de todo:
- Básico: sin anuncios, historial y gráficas.
- Plus: foto con IA.
- Coach: WhatsApp contigo.

Ningún escalón es «Macros» ni «Rutina». Rutina es 100 % gratis y Macros Avanzado no tiene producto. (`src/lib/tiers.ts`, `src/config.ts:57-81`)

**3.** **Planes y retos ya tienen casi todo el motor:** 10 productos con su identificador de tienda, servidor, formulario, entrega, chat, versiones y PDF. Pero la compra está apagada. Glúteos sale como «Aún no se ofrece» aunque ya tiene productos. «Solo dieta» y «solo rutina» no tienen producto. (`src/config.ts:170-182`, `server/src/lib/plans.ts:22-34`, `src/app/(tabs)/plans.tsx:81-83`)

**4.** **Hay nombres que chocan:**
- «Básico» hoy es de pago, y tú quieres que la «Básica» sea gratis.
- «Avanzado» es a la vez un modo gratis de toda la app y la pestaña de pago de Macros.
- «Planes» es el título de la pantalla de compra y también el de la pestaña de planes.

**5.** **Propuesta corta:**
- Macros y Rutina, cada una con BÁSICA gratis y AVANZADA de pago único.
- Una «Versión completa» con las dos.
- Un catálogo de planes y retos de pago único, entregados por ti o por Génesis en 2 días hábiles.
- Todo con compra dentro de la app (Apple o Google).

Los precios los decides tú (sección F).

---

## B. Estado actual, área por área

### Hoy / diario

**6.** **Lo que existe:**
- El diario del día por comidas, con «Deshacer».
- El buscador con comida dominicana y latina.
- El escáner de código de barras, contra la base del servidor.
- El registro por voz con el catálogo de alimentos del teléfono.
- «Arma tu plato», comidas guardadas, copiar comida, alimentos propios y recetas.
- «¿Qué como ahora?», agua, peso, hábitos, recordatorios y la tarjeta para compartir el día.

Todo es **[Tienda]** y gratis. (`src/app/(tabs)/today.tsx`, `src/app/(tabs)/log.tsx`, `src/app/add.tsx`, `src/app/scan.tsx`, `src/app/voice.tsx`, `src/app/plate.tsx`, `src/app/saved-meals.tsx`, `src/app/copy-meal.tsx`, `src/app/custom-food.tsx`, `src/app/recipe.tsx`, `src/app/what-to-eat.tsx`, `server/src/routes/products.ts`)

**7.** **Lo que hoy es de pago dentro de Hoy:**
- **Historial:** gratis solo los últimos 7 días. Más atrás sale un candado y el botón «Ver planes». Lo abre el escalón Básico o superior.
- **Anuncios:** se quitan con Básico o superior.
- **Foto con IA:** la abre Plus o Coach, o los créditos de fotos que queden.

(`src/config.ts:185` `FREE_HISTORY_DAYS = 7`; `src/app/(tabs)/today.tsx:128`; `src/components/AdBanner.tsx:17`; `src/app/photo.tsx:98`; `src/lib/tiers.ts:7-13`)

**8.** **El modo «Avanzado» de la app es gratis.** Es un interruptor de pantalla, no una compra. Con él se ven en Hoy los micronutrientes, la proteína repartida por comida, el ayuno y la revisión semanal. (`src/store/app.ts:310` `useAdvanced`; `src/app/(tabs)/today.tsx:411-425`)

### Macros

**9.** **Macros Simple [Tienda], gratis:**
- Calcula calorías y macros con el perfil, o con lo que escribe un invitado.
- Enseña sus avisos.
- Desde el punto 74 de Macros (`PROPUESTA-PUNTOS-67-90-MACROS.md`) deja «Usar como mi meta diaria», con confirmación y «Deshacer».

(`src/app/macros.tsx`, `src/components/macros/MacrosSimple.tsx`, `src/components/macros/UseAsGoal.tsx`)

**10.** **Herramientas de Macros que ya existen y son gratis:**
- Las metas escritas a mano.
- La revisión semanal: propone mover la meta como mucho 150 kcal por semana, solo si la persona acepta.
- El reparto de proteína por comida.
- Los micronutrientes.
- El ayuno.

Las cuatro últimas solo aparecen con el modo Avanzado gratis (punto 8). (`src/app/goals.tsx:105`, `src/app/weekly-review.tsx:39-43`, `src/app/protein-split.tsx`, `src/app/fasting.tsx:32-36`)

**11.** **Macros Avanzado, el área de pago, está casi vacío y sin producto:**
- Tiene tres pestañas: Metas (solo lectura), Distribución (porcentajes, solo lectura) e Historial (vacío).
- Solo se abre en la versión interna de QA, sin conexión.
- En tienda no se muestra, por el punto 75 de Macros (`PROPUESTA-PUNTOS-67-90-MACROS.md`).
- El borrador de cobro dice `published: false`, sin modelo elegido, sin identificadores de tienda y con un permiso de desarrollo `macros_advanced_dev`.

(`src/app/macros.tsx:17-51`, `src/components/macros/MacrosAdvanced.tsx`, `src/lib/accessContract.ts:119-125`, `src/config.ts:104`)

**12.** **Ya existe un «contrato de acceso» por capacidad, pensado para cobrar por área sin tocar las pantallas:**
- Funciona con `resolveAccess`: concedido, denegado, pendiente, reembolsado, caducado o sin conexión.
- Solo lo usa Macros, y con una decisión fija («no lo tiene»).

Es la pieza correcta para la propuesta. (`src/lib/accessContract.ts:1-117`)

### Rutina / Entrenar

**13.** **Entrenar [Tienda], todo gratis:**
- «Mis rutinas»: crear, editar, duplicar, empezar y la pantalla de entreno en curso.
- La biblioteca propia de **88 ejercicios**, con sus videos propios, que van en todas las versiones por tu decisión del 7 dic.
- El **mapa corporal 2D** (zonas simples o 13 músculos).
- «Anotar series» y los récords por ejercicio.

El propio código dice: «Free for everyone: the exercise library and the set log are not part of the plans». (`src/app/(tabs)/training.tsx`, `src/app/routines.tsx`, `src/app/routine-edit.tsx`, `src/app/routine-run.tsx`, `src/app/workout-library.tsx`, `src/app/workout-map.tsx`, `src/app/workout.tsx`, `src/app/records.tsx`, `src/data/own-exercises.json`, `metro.store-stubs.js` `OWN_MEDIA_FILES`)

**14.** **Solo con el modo Avanzado gratis:** la agenda semanal de entrenos, «Herramientas» y «Comparar récords». (`src/app/workout-agenda.tsx:21`, `src/app/workout-tools.tsx`, `src/app/records-compare.tsx`)

**15.** **[Solo prueba] La biblioteca RepDB de 609 ejercicios** con dibujos. En la versión de tienda se cambia por una lista vacía, así que nunca va a la tienda. Su licencia: gratis dentro de la app con el crédito visible, nunca como base de datos. (`src/lib/exerciseLibrary.ts:4-10,43-46`; `metro.store-stubs.js`; `eas.json`: `preview` tiene `EXPO_PUBLIC_INCLUDE_REPDB=1` y `production` no)

**16.** **[Solo prueba] El atlas muscular 3D**, hasta que lo apruebes. (`src/config.ts:150`)

**17.** **Nada de Rutina se cobra hoy.** No hay ningún control de compra en Entrenar. (`hasFeature` no aparece en ningún archivo de `src/app/workout*`, `routine*` ni `(tabs)/training.tsx`)

### Planes y retos

**18.** **La pestaña Planes** muestra:
- El reto de 21 días **[Ejemplo en tienda]**, con contenido de ejemplo.
- El plan personalizado de 4, 8, 12 o 16 semanas **[Ejemplo en tienda]**: ficha y requisitos, sin compra.
- Glúteos, «Dieta personalizada» y «Rutina personalizada del mes», como «Aún no se ofrece en la app».
- «Mi plan» **[Solo prueba]**: solo con el chat encendido.

(`src/app/(tabs)/plans.tsx:51-89`; textos en `src/i18n/es.ts:223-228`)

**19.** **Productos de planes ya definidos.** Tienen identificador de tienda y duración en el servidor, pero no existen en las tiendas:

Retos de 21 días:
- `comefeliz_reto_secado`.
- `comefeliz_reto_aumento`.

Plan personalizado:
- `comefeliz_plan_4`, `_8`, `_12` y `_16` (28, 56, 84 y 112 días).

Plan aumento de glúteos:
- `comefeliz_plan_gluteos_4`, `_8`, `_12` y `_16`.

En Apple van como «suscripción no renovable» y en Google como «consumible». (`src/config.ts:170-182`, `src/lib/plans.ts:30`, `server/src/lib/plans.ts:22-34`, `docs/FASE_B.md`)

**20.** **Precios de referencia que ya están en el código.** No son finales: los muestra solo la vista previa y la tienda pone el precio real.
- Reto: 30 USD.
- Plan personalizado: 150, 285, 330 y 420 USD (4, 8, 12 y 16 semanas).
- Glúteos: 95, 145, 185 y 255 USD.

(`src/lib/plans.ts:20-28` `REFERENCE_PRICES_USD`; `docs/DEVOLUCIONES.md`)

**21.** **Recorrido de compra programado [Apagado]:**
1. Requisitos de salud antes de pagar: 5 preguntas. Cualquier «sí» excluye, y el embarazo solo se pregunta a mujeres.
2. Cuenta de Apple o de Google vinculada.
3. Compra en la tienda.
4. El servidor lee la compra en RevenueCat. Nunca le cree al teléfono, y cada compra crea un solo servicio.
5. La app solo da la compra por buena cuando aparece el servicio nuevo. Si no, «Revisar de nuevo», nunca «comprar otra vez».

Está detrás de `FEATURES.plansStore = false` y de `PLANS_ENABLED = "false"` en el servidor. (`src/app/plan-eligibility.tsx:60-140`, `src/lib/plans.ts:60-90`, `src/lib/planPurchaseConfirm.ts`, `src/config.ts:137`, `server/wrangler.jsonc:87`)

**22.** **Plan personalizado, lo que recibe hoy el cliente cuando se encienda [Apagado]:**
- Un formulario cifrado, que solo tú puedes leer.
- El plan por días: comidas con «Lo comí» y rutina con «Anotar series».
- «Empezar día 1» y «Pausar» (una vez, hasta 14 días).
- «Agregar a Mis rutinas».
- El PDF.
- Las versiones anteriores, con «Qué cambió».
- El chequeo semanal, con fotos opcionales.
- El chat cifrado: texto, notas de voz y PDF.

(`src/app/intake.tsx`, `src/app/my-plan.tsx:12-160`, `src/app/checkin.tsx`, `server/migrations/0021_plan_versions.sql`, `0022_checkin_photos.sql`)

**23.** **Plazo de entrega:** **2 días hábiles** desde el formulario, por tu decisión del 7 dic. La misma cifra decide la devolución por retraso y la cuenta atrás de la Central. (`src/lib/refunds.ts:24-29` `DELIVERY_WORKING_DAYS = 2`)

**24.** **Retos:**
- 21 días de comidas y rutina, con contenido de ejemplo (`ejemplo-1`) hasta que esté revisado.
- Se pueden comprar varias veces (rondas) y reiniciar una vez.
- No tienen chat individual: la app dice que el acompañamiento es en grupo, por WhatsApp.
- La Central no los ve.

(`src/lib/guideExample.ts:16`, `server/src/lib/plans.ts:41`, `src/lib/refunds.ts:33`, `src/i18n/es.ts:821`, `server/src/routes/intake.ts:146`)

**25.** **Devoluciones:**
- 14 días para cambiar de opinión, con todo el dinero.
- Después: todo si no se ha mandado nada, o la parte proporcional.
- Todo, sin que el cliente lo pida, si el plan no es viable o llega tarde. Esto es la regla interna del código.
- Pero lo que ve el cliente en la ficha es más prudente: la devolución se pide a la tienda, «la tienda decide si procede» y tu apoyo es «caso por caso, y no una devolución automática».
- La devolución la hace la tienda: en iPhone la pide el cliente a Apple y Apple decide.
- El webhook de RevenueCat **ya aplica** los reembolsos en el servidor; en la candidata 8 no lo hacía.

(`src/lib/refunds.ts:47-54`, `src/i18n/es.ts` `guideRefunds` y `planRefunds`, `docs/DEVOLUCIONES.md`, `server/src/routes/webhooks.ts:40-54`)

### Suplementos

**26.** **Suplementos [Tienda], todo gratis:**
- Catálogo de 512 fichas, con ficha, fuentes y avisos.
- «Mis suplementos».
- Se abre desde Hoy y desde Progreso.

No hay nada de pago, ni enlace con los servicios. Lo pendiente está en los puntos 27–46 de su auditoría. (`src/app/supplements.tsx`, `src/app/supplement.tsx`, `src/app/my-supplements.tsx`, `src/app/(tabs)/today.tsx:472`, `src/app/(tabs)/progress.tsx:310`, `docs/AUDITORIA-SUPLEMENTOS.md`)

### Progreso

**27.** **Progreso [Tienda]:**
- Gráficas, peso, «Tu mes», constancia, hábitos y logros.
- Accesos a entreno y rutinas.
- Con el modo Avanzado gratis: medidas y fotos de progreso.

**De pago hoy:**
- Las gráficas de más de 7 días (30 y 90).
- «Comparar» semanas.

Las dos con Básico o superior. (`src/app/(tabs)/progress.tsx:58,202,305-336`)

### Chat con el coach y pestaña Coach

**28.** **Chat cifrado con el coach [Solo prueba]:**
- Encendido solo en el perfil `preview`.
- El servidor solo deja entrar a quien tiene un **plan personalizado** («plan», no reto) comprado y no reembolsado, más 30 días después de terminar.

(`src/config.ts:144`, `server/src/lib/chat.ts:131-153` `chatEligible`)

**29.** **Pestaña Coach [Tienda]:**
- «Enviar resumen al coach» por WhatsApp, revisando antes el texto. Necesita el escalón Coach o un mes de Coach.
- «Tengo un código» para canjear meses de Coach con códigos oficiales de Apple o Google.
- Los mensajes del coach desde el servidor siguen **[Apagado]**.

(`src/app/coach-send.tsx:41`, `src/app/(tabs)/coach.tsx:49,127`, `src/app/redeem.tsx`, `src/config.ts:115,121`)

### Central (programa de tu PC)

**30.** **Central de Marcos:**
- Chat cifrado con texto, audio y PDF.
- «Necesitan atención».
- Asistente que redacta borradores, con barrera de líneas rojas.
- Respuestas guardadas.
- «Planes por hacer», con cuenta atrás de 2 días hábiles.
- Lectura del formulario.
- Editor del plan, con 6 plantillas: base 4, continuidad 8, secado, aumento, glúteos casa y glúteos gimnasio.
- Borrador guardado.
- Entregar y «Nueva versión».
- Vista previa del PDF.
- Elegir quién atiende: tú o Génesis.

(`coach-app/src/main.ts` canales `services:*`, `drafts:*`, `template:*`, `assistant:*`, `chat:*`; `src/data/planTemplates/`)

**31.** **Lo que la Central ve de una compra:** solo los servicios de tipo «plan», con producto, semanas, estado, fecha del formulario y quién atiende. No ve:
- los retos;
- los escalones Básico, Plus o Coach;
- los paquetes de fotos;
- los meses de Coach.

(`server/src/routes/intake.ts:139-160`, `coach-app/src/todoPlans.ts:44-50` `productLabel`)

### Lo que hoy es de pago: productos, permisos y restaurar

**32.** **Productos de herramientas de hoy.** Todos son de pago único. Hay precios de referencia en `PUBLICAR.md`; ninguno está creado en las tiendas.
- `comefeliz_basic`, no consumible, permiso `basic`: sin anuncios, historial completo, gráficas de 30 y 90 días. Referencia 4.99 USD.
- `comefeliz_plus`, no consumible, permisos `basic` + `plus`: además, foto con IA con 150 fotos incluidas (hasta 30 al día). Referencia 9.99 USD.
- `comefeliz_coach`, no consumible, permisos `basic` + `plus` + `coach`: además, WhatsApp contigo y enviar el resumen. Referencia 19.99 USD.
- `comefeliz_fotos_100`, consumible: 100 fotos con IA. Solo se ofrece a quien tiene Plus o Coach. Referencia 3.99 USD.
- `comefeliz_coach_1m`: 30 días de Coach y 60 fotos. Solo con código oficial; no se ve a la venta.

(`src/config.ts:57-81`, `server/src/lib/credits.ts:1-41`, `server/src/env.ts:167-193`, `docs/PUBLICAR.md:86-112`, `src/i18n/es.ts:1285-1330`)

**33.** **La pantalla de compra** («Planes», `premium.tsx`):
- Enseña Básico, Plus y Coach con el precio que da la tienda, y nunca un precio inventado.
- Tiene «Restaurar compras».
- Ofrece el paquete de fotos a quien tiene Plus o Coach, y el canje de código.
- Dice «Pago único. Sin mensualidades.».

(`src/app/premium.tsx`, `src/i18n/es.ts:1287`)

**34.** **Cómo desbloquea una compra:**
- La app lee los permisos activos en RevenueCat y saca el escalón: el mejor entre lo comprado y los meses de Coach vigentes. Los meses se suman por fecha de compra.
- El servidor hace lo mismo para la foto con IA y lleva las fotos **por compra**, no por usuario, para que restaurar nunca dé fotos dos veces.

(`src/lib/purchases.ts:40-48`, `src/lib/tiers.ts:35-75`, `server/src/lib/credits.ts:1-35`, `server/src/lib/identity.ts:115-134`)

**35.** **Cómo se restaura:**
- «Restaurar compras» llama a RevenueCat solo después de confirmar que es la misma cuenta. Así nunca se muestra lo de otra cuenta.
- Las compras de planes se recuperan de otra forma: con la cuenta Apple o Google vinculada, el servidor vuelve a leer RevenueCat al sincronizar.
- Los servicios llegan firmados por el servidor y valen 7 días sin conexión.

(`src/lib/purchases.ts:95-110,231-237`, `src/lib/planSyncRunner.ts`, `server/src/routes/plans.ts:137-165`, `docs/FASE_B.md`)

**36.** **Solo se leen compras de pago único.** La app pide los productos como `NON_SUBSCRIPTION` y el servidor solo lee `non_subscriptions`. **No hay ningún camino para suscripciones.** (`src/lib/purchases.ts:178,194`; `server/src/lib/plans.ts:74-79`)

---

## C. Qué falta para tu modelo y qué está mezclado

**37.** **Macros y Rutina no son áreas de cobro.** El cobro es una escalera única que cruza áreas:
- Básico toca Hoy, Progreso y los anuncios.
- Plus toca la foto con IA.
- Coach toca el WhatsApp.

Hay que pasar a un permiso por área. (`src/lib/tiers.ts:5-13`)

**38.** **Macros AVANZADA no tiene nada que vender todavía.** Sus tres pestañas son de solo lectura o están vacías. En cambio, lo valioso (revisión semanal, reparto de proteína, micronutrientes, ayuno) está **gratis** en el modo Avanzado. (Puntos 10 y 11)

**39.** **Rutina no tiene versión de pago ni «versión completa».** Todo es gratis, sin límites. (Punto 17)

**40.** **Nombres que chocan, que hay que resolver antes de crear productos:**
- «Básico» (hoy de pago) frente a «Básica» (gratis en tu modelo).
- «Avanzado» como modo gratis frente a «Macros Avanzado» de pago.
- Dos pantallas llamadas «Planes»: la de compra y la pestaña.
- Tres productos de «coach» que se pisan: el escalón Coach de pago único, el «Coach mensual» con código y el plan personalizado.

(`src/i18n/es.ts:392-397,1286`; `src/store/app.ts:310`; `docs/AUDITORIA-PLANES.md` punto 62)

**41.** **Lo que se cobra hoy no encaja en ninguna de tus áreas:**
- El historial de más de 7 días y las gráficas de 30 y 90 días son de Macros, pero se venden en «Básico».
- La foto con IA, también de Macros, se vende en «Plus» junto al coach.

(Puntos 7 y 27)

**42.** **Progreso mezcla áreas:** reúne cosas de Rutina (entreno, rutinas, récords), de Macros (gráficas de comida) y Suplementos. No es un problema para cobrar, pero el candado de Progreso hoy depende de «Básico» y no de un área. (`src/app/(tabs)/progress.tsx:305-336`)

**43.** **Mezclas buscadas, que están bien:**
- El reto y el plan personalizado llevan dieta y rutina juntas.
- Macros no depende de Rutina: el cálculo usa el nivel de actividad del perfil, no los entrenos anotados.

No encontré ninguna función de Macros que necesite Rutina. (`src/lib/nutrition.ts:34`)

**44.** **Faltan «solo dieta» y «solo rutina» personalizadas:**
- No tienen producto, ficha ni formulario propio.
- La entrega sí está preparada: el servidor guarda planes de tipo `diet` o `routine`.
- Pero la tabla de servicios solo admite `guide` o `plan`, y el chat y la Central solo miran `plan`.

(`server/migrations/0016_coach_plans.sql`, `server/migrations/0013_plans.sql:26`, `server/src/lib/chat.ts:141-153`, `server/src/routes/intake.ts:146`)

**45.** **Glúteos está listo por dentro y apagado por fuera:**
- Tiene productos, servidor, precios de referencia y dos plantillas en la Central.
- Pero la pestaña dice «Aún no se ofrece» y la ficha solo arma `plan_N`.

(`src/app/(tabs)/plans.tsx:81`, `src/app/plan-product.tsx:31`, `src/data/planTemplates/gluteos-*.json`)

**46.** **Duraciones:**
- Tú hablas de **meses**. El código usa **semanas** (4, 8, 12 y 16) y el reto, **21 días**.
- Un mes de calendario no es exactamente 4 semanas.
- No hay versión de reto de otra duración.

(`src/lib/plans.ts:10`, `server/src/lib/plans.ts:22-34`)

**47.** **Las promesas de la ficha no coinciden con el código:**
- La ficha dice «Seguimiento por WhatsApp: responde todos los días», pero el diseño es el chat de la app, de lunes a sábado.
- Dice «Entrega de 24 a 48 horas», pero el código dice 2 días hábiles, y `DEVOLUCIONES.md` todavía dice 3.
- Dice «Ajuste completo cada 21 días», sin decisión tomada (21 o 28).
- La regla interna dice «devolución sin pedirla» si el plan no es viable o llega tarde, y la ficha dice «no una devolución automática» (punto 25). Hay que decir lo mismo en los dos sitios.

(`src/i18n/es.ts:2986-2994`, `src/lib/refunds.ts:29`, `docs/DEVOLUCIONES.md` §2)

**48.** **El escalón Coach de pago único promete un servicio personal para siempre.** Incluye «WhatsApp directo con Marcos» sin fecha de fin, por un pago único. Por WhatsApp, además, viajan datos de salud. (`src/i18n/es.ts:1303`, `docs/AUDITORIA-PLANES.md` §3)

**49.** **La Central no ve qué compró cada cliente:** ni los retos, ni las herramientas, ni las fotos, ni los meses de Coach. (Punto 31)

**50.** **La vista previa con «contenido de ejemplo» está encendida en la versión de tienda.** Incluye filas «Aún no se ofrece» y «Precio por definir». (`src/config.ts:131`; `src/i18n/es.ts:224-226`; `docs/FICHA_TIENDA_BORRADOR.md:40`)

---

## D. Propuesta de organización

### Principios

**51.** **«Básica con todo lo necesario»** significa que una persona puede llevar su alimentación y su entrenamiento sin pagar nunca:
- registrar todo;
- calcular su meta;
- ver su día y su semana;
- entrenar con rutinas y anotar series.

Se cobra lo que ahorra tiempo, lo que analiza a largo plazo y, sobre todo, a la persona: tú y Génesis. Es el patrón de Cronometer, Strong, Hevy y Caliber. (`docs/BENCHMARK-COBRO-APPS-FITNESS.md` §1 y §5)

**52.** **Todo con compra dentro de la app** (Apple o Google). Herramientas y planes, de **pago único**. Las suscripciones quedan para después (punto 81). Para todos los planes del catálogo (puntos 62 a 68):
- se entregan en **2 días hábiles** desde el formulario, salvo los retos, que son inmediatos;
- los atiendes tú o Génesis, y la app dice quién;
- son de pago único: en Apple, «suscripción no renovable»; en Google, «consumible», como ya está diseñado;
- se pueden comprar otra vez al terminar. (`docs/AUDITORIA-PLANES.md` §4; `docs/BENCHMARK-COBRO-APPS-FITNESS.md` §3)

### Macros

**53.** **MACROS BÁSICA (gratis):**
- Diario completo, con buscador, comida dominicana, escáner, voz, «Arma tu plato», comidas guardadas, copiar, alimentos propios y recetas.
- Agua y peso.
- Macros Simple con «Usar como mi meta» y metas escritas a mano.
- El semáforo y «¿Qué como ahora?».
- El resumen de hoy y de los últimos 7 días.
- **Recomendado:** ver el diario de cualquier día pasado. Son sus datos, y esconderlos da la sensación de tenerlos de rehenes. Decisión 92.

(Puntos 6 y 9)

**54.** **MACROS AVANZADA (de pago):**
- **Revisión semanal**: el ajuste de la meta según cómo se mueve el peso.
- **Reparto de proteína por comida**.
- **Micronutrientes**.
- **Gráficas de 30 y 90 días** y «Comparar».
- **Distribución de macros a tu gusto**, con porcentajes que se pueden editar. Hoy es de solo lectura.
- **Historial de metas**.
- **Ayuno**: recomiendo ponerlo aquí, con su aviso de salud.
- **Medidas y fotos de progreso**: hoy salen con el modo Avanzado gratis (punto 27). Decisión 111.
- Sin anuncios.

Razón: es análisis y ajuste fino, lo que paga la gente que ya registra. Ninguna de estas herramientas hace falta para empezar.

**55.** **Foto con IA, aparte:** cada foto le cuesta dinero al servidor. Recomiendo:
- seguir con créditos por compra, como hoy;
- unas fotos incluidas con Macros Avanzada y con la Versión completa (la cantidad la decides tú);
- unas pocas de regalo para probar, una sola vez por teléfono, contadas en el servidor.

Decisión 94. (`server/src/lib/credits.ts`; `docs/MEJORAS_COMPETENCIA.md` punto 34)

**56.** **El modo «Avanzado» de pantalla** se queda solo como «Vista completa» o «más datos en pantalla». Lo de pago se llama «Macros Avanzada» y se abre con su compra, no con el interruptor. Así desaparece el choque del punto 40.

### Rutina

**57.** **RUTINA BÁSICA (gratis):**
- La biblioteca propia de 88 ejercicios, con videos propios.
- El mapa corporal 2D.
- «Anotar series» sin límite.
- Récords por ejercicio.
- «Mis rutinas», con un tope recomendado de 3 rutinas propias (el patrón de Strong). Decisión 95.

Con eso se entrena completo.

**58.** **RUTINA AVANZADA (de pago):**
- Rutinas propias **sin límite**.
- **Agenda semanal** de entrenos.
- **Comparar récords** y el **progreso por ejercicio** con gráficas.
- **Programas prediseñados por Marcos**: casa o gimnasio, de 3 a 6 días, a partir de las plantillas de la Central y revisados por ti.
- El **atlas 3D** cuando lo apruebes.
- Sin anuncios.

**Nunca** contenido de RepDB (punto 86).

**59.** **Si alguien ya tiene más de 3 rutinas cuando llegue el tope**, no se borra ninguna. Las que pasen del tope se pueden abrir y usar, pero no se crean nuevas sin Avanzada. Las rutinas que llegan de un plan pagado (puntos 22 y 64 a 66) **nunca cuentan** para el tope gratis. (Ver migración, punto 77)

### Versión completa

**60.** **VERSIÓN COMPLETA (de pago único):**
- Macros Avanzada y Rutina Avanzada.
- Sin anuncios.
- Las fotos con IA incluidas que decidas.

Un solo producto que da los dos permisos, igual que hoy `comefeliz_plus` da `basic` y `plus`. Recomiendo que cueste menos que las dos por separado.

**61.** **Pasar de una área a la completa:**
- Las tiendas no descuentan solas lo ya pagado en compras únicas (sin verificar en cada consola).
- Si quieres «paga solo la diferencia», hace falta un producto de mejora aparte, por ejemplo de Macros Avanzada a Completa.
- Recomiendo empezar sin productos de mejora y añadirlos si lo piden.

Decisión 96. (`docs/MEJORAS_COMPETENCIA.md` punto 35)

### Catálogo de planes y retos

Las reglas comunes están en el punto 52.

**62.** **Reto Secado:**
- Duración: 21 días, como hoy. Opción: otra duración en el futuro, decisión 99.
- Recibe el menú de cada día y la rutina diaria dentro de la app, con «Lo comí» y «Anotar series».
- Recibe un PDF del reto (nuevo).
- Sin formulario personal, sin chat individual y sin chequeo.
- Entrega inmediata, porque es prediseñado y no lleva los 2 días.
- Necesita que revises y valides el contenido: hoy hay solo el ejemplo `ejemplo-1`.

(`comefeliz_reto_secado`)

**63.** **Reto Aumento:** igual que el punto 62, con su propio menú y rutina. (`comefeliz_reto_aumento`)

**64.** **Plan aumento de glúteo:**
- Duración: 1, 2, 3 o 4 meses (4, 8, 12 o 16 semanas).
- Recibe el formulario, la dieta y la rutina de glúteos hechas desde la plantilla (casa o gimnasio) y ajustadas a la persona.
- Recibe el PDF, las versiones con «Qué cambió», el chequeo semanal y el chat.
- El código ya lo trata como plan personalizado.

(`comefeliz_plan_gluteos_4/8/12/16`)

**65.** **Plan personalizado (dieta + rutina):**
- Duración: 1, 2, 3 o 4 meses (4, 8, 12 o 16 semanas).
- Recibe el formulario, la dieta y la rutina hechas para la persona y el PDF.
- Un **ajuste completo cada 3 o 4 semanas** como versión nueva, y un ajuste menor en las primeras 72 horas.
- Chequeo semanal y chat en la app, con respuesta en menos de 24 horas de lunes a sábado.
- Al terminar, 30 días más de chat.

(`comefeliz_plan_4/8/12/16`)

**66.** **Rutina personalizada (sola):**
- Duración recomendada: 1, 2 o 3 meses.
- Recibe un formulario corto de entrenamiento, la rutina hecha para la persona, que entra en «Mis rutinas», y el PDF.
- Una versión nueva cada 4 semanas, el chequeo semanal y el chat.
- No incluye dieta.

Productos nuevos (punto 72).

**67.** **Dieta personalizada (sola):**
- Duración recomendada: 1, 2 o 3 meses.
- Recibe el formulario de alimentación y salud, la dieta por días con «Lo comí» y el PDF.
- Una versión nueva cada 4 semanas, el chequeo semanal y el chat.
- No incluye rutina, y no obliga a contar macros (la app ya lo dice: «Puedes tener un plan sin contar macros»).

Productos nuevos.

**68.** **Continuación mensual** (lo que hoy es «Coach mensual»):
- Solo para quien terminó un plan.
- 4 semanas más de ajustes, chequeo y chat.
- Pago único de un mes.

Ojo: el producto que existe hoy, `comefeliz_coach_1m`, **no sirve tal cual**:
- da días del escalón Coach (que el punto 69 retira) y 60 fotos;
- dura 30 días, no 4 semanas;
- no está en la lista de productos de planes, así que no crea un servicio y no abre el chat.

Hay que convertirlo en un producto de plan más, con su alcance (`scope = continuation`, punto 74), o crear uno nuevo. Decisión 101. (`docs/AUDITORIA-PLANES.md` punto 62; `server/src/lib/credits.ts:11`; `server/src/lib/plans.ts:22-34`; `server/src/lib/chat.ts:141-153`)

**69.** **Retirar el escalón Coach de pago único.** Un servicio personal no debe venderse «para siempre» por un pago (punto 48). Su lugar lo ocupan el plan personalizado y la continuación mensual. Decisión 102.

### Forma técnica

**70.** **Permisos por área en RevenueCat** (los nombres son propuesta):
- `macros_avanzada`.
- `rutina_avanzada`.
- `sin_anuncios`: lo da cualquier compra de herramienta.
- La Versión completa da los tres.
- La foto con IA sigue por créditos de cada compra.

(`src/lib/purchases.ts:40-48`, `docs/PUBLICAR.md:168-173`)

**71.** **En la app**, cambiar la escalera `tiers.ts` por capacidades del contrato de acceso: `macros.advanced`, `training.advanced`, `ads.off` y `photo.ai`.
- Un adaptador convierte lo que dice RevenueCat en el formato del contrato.
- `macros.tsx` deja de usar la decisión fija «no lo tiene».
- Cada área tiene su propia pantalla de compra con «Restaurar compras», y la Versión completa aparece en las dos.
- En el servidor también hay que cambiarlo: hoy las fotos incluidas salen de las compras `comefeliz_plus` y `comefeliz_coach`, y la foto con IA se permite por escalón. Para que Macros Avanzada y la Completa traigan fotos (punto 55), las fotos incluidas deben salir de esas compras nuevas, y el permiso de foto, de `photo.ai` o de los créditos.

(`src/lib/accessContract.ts`, `src/app/macros.tsx:49`, `server/src/lib/credits.ts:20-24`, `server/src/lib/identity.ts:115-134`)

**72.** **Productos de tienda nuevos.** Son nombres propuestos y se fijan antes de crearlos, porque después no se pueden cambiar:

Herramientas (no consumibles):
- `comefeliz_macros_avanzada`.
- `comefeliz_rutina_avanzada`.
- `comefeliz_completa`.

Planes nuevos (no renovable en Apple, consumible en Google):
- Rutina sola: `comefeliz_rutina_pers_4`, `_8` y `_12`.
- Dieta sola: `comefeliz_dieta_pers_4`, `_8` y `_12`.

Se quedan como están:
- Los 10 productos de planes y retos del punto 19.
- `comefeliz_fotos_100`.
- `comefeliz_coach_1m` solo si se convierte en la continuación mensual (punto 68).

No se crean en las tiendas: `comefeliz_basic`, `comefeliz_plus` y `comefeliz_coach`.

**73.** **Un solo catálogo de servicios para la app, el servidor y la Central.** Hoy la lista está repetida en tres sitios: `src/config.ts`, `src/lib/plans.ts` y `server/src/lib/plans.ts`. Propuesta: un archivo común (como ya se comparte `guideExample` con la Central) con, por producto:
- el identificador de tienda;
- el área;
- el tipo y el alcance (`full`, `glutes`, `diet`, `routine` o `continuation`);
- los días;
- qué incluye: PDF, chat, chequeo y versiones;
- el plazo de entrega.

**Sin precios**: el precio lo pone la tienda.

**74.** **Servidor:** para «solo dieta» y «solo rutina», **mantener `kind = 'plan'`** y añadir una columna `scope`, en lugar de ampliar la regla `CHECK (kind IN ('guide','plan'))`. En SQLite, ampliar esa regla obliga a rehacer la tabla. Así:
- el chat (`chatEligible`), la lista de la Central y las devoluciones siguen funcionando sin cambios;
- la Central solo añade la etiqueta del alcance.

(`server/migrations/0013_plans.sql:26`, `server/src/lib/chat.ts:141`, `server/src/routes/intake.ts:146`)

**75.** **La Central ve lo comprado.** Una ruta nueva y firmada de la Central devolvería, por cliente:
- los permisos de herramientas, solo con nombre y fecha;
- los retos y sus rondas;
- los planes.

Nunca datos de pago ni recibos. La lista «Planes por hacer» añadiría los retos solo para leer. (`server/src/routes/intake.ts:139-160`)

**76.** **Orden de encendido:**
1. Tus decisiones de la sección F.
2. Código: permisos y contrato de acceso, catálogo común, `scope` y pantallas de compra por área.
3. Crear en las tiendas **solo** los productos definitivos.
4. Pruebas de compra en sandbox y TestFlight.
5. Encender `plansStore`, `PLANS_ENABLED` y el chat.

### Que nadie pierda lo que ya tiene

**77.** **Usuarios y compras de hoy:**
- No hay compras reales (punto 1). La regla principal es **no crear en las tiendas ningún producto viejo** (`basic`, `plus`, `coach`).
- Las compras de prueba (sandbox) no cuentan.
- Si algún producto viejo llegara a existir, en RevenueCat se le asignan los permisos nuevos sin tocar código:
  - `comefeliz_basic` pasa a `sin_anuncios` + `macros_avanzada`, porque da lo que tenía: historial y gráficas.
  - `comefeliz_plus` pasa a la Versión completa.
  - `comefeliz_coach` pasa a la Versión completa, más el chat por el tiempo que se decida.

**78.** **Créditos de fotos y meses de Coach:** se siguen contando por compra, como hoy. Ningún cambio de productos borra créditos ni días. (`server/src/lib/credits.ts:13-35`)

**79.** **Planes y retos:** sus 10 identificadores no cambian, así que no hace falta migrarlos. Los servicios, las versiones, los formularios y el chat siguen en sus tablas. Las columnas nuevas (`scope`) tienen un valor por defecto. (`server/migrations/0013`, `0016`, `0018`, `0021`)

**80.** **Datos del teléfono:** si una herramienta que hoy es gratis en el modo Avanzado pasa a Macros Avanzada (revisión semanal, ayuno, medidas):
- **sus datos no se borran**;
- se pueden ver y exportar;
- solo se piden la compra para seguir usándola;
- y quien la usaba antes del cambio recibe un aviso.

Lo mismo con las rutinas por encima del tope (punto 59). (`src/lib/backup.ts`, `src/app/routines.tsx`)

**81.** **Suscripciones, más adelante.** Una suscripción que se renueva sola obliga a un camino de código nuevo: hoy solo se leen compras de pago único (punto 36). Además, cambia el mensaje «Sin mensualidades» y tiene sus propias reglas (Apple 3.1.2). Recomiendo valorarla solo para la continuación mensual, cuando haya clientes. (`docs/BENCHMARK-COBRO-APPS-FITNESS.md` §3.1, §3.4)

---

## E. Riesgos

**82.** **Apple, contenido digital o servicio personal:**
- La regla 3.1.1 obliga a usar la compra de la tienda para desbloquear funciones o contenido.
- La 3.1.3(d) permite cobrar fuera solo servicios **en tiempo real** entre dos personas (el ejemplo es «fitness training»).
- Un plan escrito con chat sin horario fijo **probablemente no** es tiempo real, así que va con la compra de la app.
- No está confirmado por Apple: «no verificado».

(`docs/AUDITORIA-PLANES.md` §4; `docs/BENCHMARK-COBRO-APPS-FITNESS.md` §3.1)

**83.** **Google:** los dos documentos se contradicen.
- `AUDITORIA-PLANES.md` no encontró una regla como la de Apple.
- El benchmark sí cita un texto de Google: un servicio 1 a 1 queda exento de su sistema de cobro solo si **no se puede volver a ver después**.
- Un plan escrito sí se vuelve a ver, así que en los dos casos va con Google Play.

La cláusula exacta está «no verificada»: hay que cotejarla en vivo. (`docs/AUDITORIA-PLANES.md` §4; `docs/BENCHMARK-COBRO-APPS-FITNESS.md` §3.2)

**84.** **`PUBLICAR.md` contradice «solo compra en la app».** Dice que «tu coaching online se cobra fuera de la app» por la 3.1.3(d) y propone dar meses de Coach con códigos. Hay que corregirlo para que diga lo mismo que este documento. (`docs/PUBLICAR.md:466-474`)

**85.** **Devoluciones:**
- Con 14 días para cambiar de opinión, alguien puede recibir el plan y pedir todo el dinero.
- En iPhone la devolución la decide Apple, no tú. Puede devolver aunque ya hayas trabajado.
- La tienda devuelve el pago completo de la compra, salvo Google, que admite devoluciones parciales desde Play Console.
- Ahora el servidor sí ve el reembolso por el webhook. Falta que la Central lo destaque en el momento.

(`src/lib/refunds.ts`, `docs/DEVOLUCIONES.md`, `server/src/routes/webhooks.ts`)

**86.** **RepDB nunca en la tienda.** La Rutina Avanzada se construye **solo** con la biblioteca propia (88 ejercicios), los videos propios y tus plantillas. La protección actual cambia los datos de RepDB por una lista vacía en toda versión de producción sin `EXPO_PUBLIC_INCLUDE_REPDB=1`, y `production` no la pone. No hay que añadirla nunca. (`metro.store-stubs.js`, `eas.json`)

**87.** **Edad mínima:**
- La app pide 18 años en el perfil, pero calcula la edad solo con el año de nacimiento: quien nació en diciembre de 2008 pasa como 18.
- La calculadora Simple de invitado no pide confirmar la mayoría de edad: acepta cualquier año de nacimiento (comprobado en la candidata 12).
- La clasificación 18+ en App Store Connect está «a verificar».
- La edad mínima legal sigue pendiente de ti.

Para vender planes, la ficha ya pide 18 años, pero el formulario todavía no tiene una pregunta que marque a los menores como «no viable»: está recomendada en el punto 59 de `AUDITORIA-PLANES.md`. (`src/lib/validate.ts:43`; `src/components/macros/guestMacros.ts:94-126`; `docs/AUDITORIA-MACROS-CALCULOS.md` M2; `docs/PUBLICAR.md:421-423`; `docs/ESTADO-CLAUDE.md` «Pendiente de Marcos»)

**88.** **Contenido de ejemplo en la versión de tienda.** Apple suele rechazar apps con funciones a medias o «próximamente» (sin verificar para este caso). Recomiendo apagar la vista previa en la versión de tienda, o esconder las filas que no se pueden comprar, hasta poder vender. (Punto 50; `src/config.ts:131`)

**89.** **Salud y lenguaje:**
- Siempre «Coach de fitness y de transformación».
- Nada «garantizado» ni promesas de resultados.
- Los textos de la ficha ya dicen «Los resultados son individuales: no son una promesa».
- Los menús de los retos esperan una revisión profesional.

(`src/i18n/es.ts:2981-2995`; `docs/PENDIENTES.md` O5)

**90.** **Lo que no tiene marcha atrás:**
- El identificador y el tipo de cada producto no se pueden cambiar una vez creados (confírmalo en cada consola).
- Compartir en familia, en Apple, no se puede apagar después.

Por eso, primero las decisiones y después los productos. (`docs/MEJORAS_COMPETENCIA.md` punto 33)

**91.** **Moneda:** en la República Dominicana las tiendas parecen cobrar en dólares. No está verificado si hay precios en pesos. Plantea los precios en USD y revisa cómo se ven en cada consola. (`docs/BENCHMARK-COBRO-APPS-FITNESS.md` §2.2)

---

## F. Decisiones para Marcos

Cada una lleva mi recomendación. Los precios son tuyos. Las cifras que aparecen son solo las que ya están en el código o en `PUBLICAR.md`, como referencia.

**92.** **¿El diario de días pasados es gratis?** Recomiendo **sí, completo**. Las gráficas de 30 y 90 días van en Macros Avanzada.

**93.** **¿Anuncios en la versión gratis?** Recomiendo dejarlos solo en la versión gratis y quitarlos con cualquier compra de herramienta.

**94.** **Foto con IA:** ¿cuántas fotos incluidas con Avanzada y con la Completa, y cuántas de regalo para probar? Recomiendo pocas de regalo, una vez por teléfono, y los paquetes de 100 como están.

**95.** **Tope de rutinas gratis.** Recomiendo **3 rutinas propias**, con «Anotar series» sin límite.

**96.** **Productos de mejora** («paga la diferencia»). Recomiendo **no** al principio.

**97.** **Precio de cada herramienta** (Macros Avanzada, Rutina Avanzada, Completa). Decisión tuya. Referencias del código viejo: Básico 4.99, Plus 9.99 y Coach 19.99 USD (`PUBLICAR.md`). Rangos del mercado como referencia: de 24 a 80 USD al año en apps de suscripción, y compras «de por vida» de 50 a 100 USD (benchmark §2.1 y §4).

**98.** **Duraciones en meses.** Recomiendo mostrar «1 mes (4 semanas)» … «4 meses (16 semanas)» y mantener las 4 opciones. ¿Se queda el de 16 semanas?

**99.** **Retos: ¿21 días o 4 semanas?** Recomiendo **21 días** como hoy, porque los productos y el contenido de ejemplo ya existen. Otra duración sería otro producto.

**100.** **¿Los retos tienen chat individual?** Recomiendo **no**. Que el apoyo en grupo siga fuera de la app, sin datos de salud.

**101.** **Coach mensual.** Recomiendo convertirlo en **«Continuación mensual»** después de un plan, de pago único de 4 semanas.

**102.** **Escalón Coach de pago único con WhatsApp.** Recomiendo **retirarlo**.

**103.** **Solo rutina y solo dieta.** ¿Duraciones de 1, 2 y 3 meses, con chat y chequeo semanal? Recomiendo **sí** a las dos cosas.

**104.** **Precio de cada plan y reto.** Decisión tuya. Referencia del código: reto 30; plan 150, 285, 330 y 420; glúteos 95, 145, 185 y 255 USD. Para solo rutina y solo dieta no hay referencia: no la invento.

**105.** **Ajuste del plan: ¿cada 21 o cada 28 días?** Recomiendo cada 3 o 4 semanas, dicho igual en la ficha, con respuesta en menos de 24 horas de lunes a sábado. Hay que quitar «WhatsApp todos los días» y «24 a 48 horas».

**106.** **¿Encender ya Glúteos?** Recomiendo **sí**, como plan personalizado desde plantilla, cuando revises su rutina.

**107.** **¿Vista previa en la versión de tienda?** Recomiendo **apagarla** o esconder lo que no se puede comprar hasta que se pueda vender.

**108.** **¿Compartir en familia** las herramientas en iPhone? Recomiendo **no por ahora**, porque no se puede deshacer.

**109.** **Vender fuera de la app** (web, Instagram). Recomiendo **más adelante**, con consulta al abogado o a App Review. Nunca con códigos que se tecleen dentro de la app.

**110.** **¿Pago único o suscripción para las herramientas?** El benchmark (`BENCHMARK-COBRO-APPS-FITNESS.md` §5, recomendación 3) propone suscripción anual más una opción «de por vida» para las herramientas, y suscripción para el coaching continuo. Este documento recomienda **pago único** por ahora: el código ya lo tiene (punto 36), la app promete «Sin mensualidades» y el cobro por suscripción es la queja n.º 1 de la competencia (`MEJORAS_COMPETENCIA.md`). La suscripción se puede añadir después para la continuación mensual (punto 81).

**111.** **¿Pasan a pago las herramientas que hoy son gratis con el modo Avanzado?** Son la revisión semanal, el reparto de proteína, los micronutrientes, el ayuno, la agenda, comparar récords, y las medidas y fotos de progreso. Recomiendo **sí**, como Macros Avanzada y Rutina Avanzada, sin borrar nunca los datos de nadie (punto 80).
