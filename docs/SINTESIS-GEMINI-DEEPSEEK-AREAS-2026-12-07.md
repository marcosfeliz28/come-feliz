# Síntesis de las revisiones externas: áreas y cobro

Para: Marcos Feliz, Coach de fitness y de transformación.
Fecha: 7 de diciembre de 2026.

**Qué se revisó**

- Sobre áreas y cobro: una opinión de Gemini y una de DeepSeek, cada una con su seguimiento. Son cuatro archivos en `docs/entregas-dot/AUDITORIA-AREAS-2026-12-07/`, rama `chatgpt/entrega-total`.
- La consulta abierta sobre toda la app: una respuesta de Gemini y una de DeepSeek, más la contrarronda, en la que cada uno corrigió o retiró parte de lo que había dicho. Está en `docs/entregas-dot/CONSULTA-ABIERTA-2026-12-07/` y la trato en la sección 5. Uso siempre la posición final, después de la contrarronda.
- La auditoría anterior (`docs/entregas-dot/AUDITORIA-AREAS-ANTERIOR/`). Son tres documentos: el de Retos y planes del 3 de octubre, el resumen y los derechos del 2 de diciembre, y la evaluación de rutas del 4 de diciembre.
- Nuestros tres documentos: el levantamiento, el benchmark y la auditoría independiente. De la auditoría, la sección 7 es la que aprobaste.

**Contra qué código lo comprobé:** la rama `wt/cand13`, commit `2212a1c4`. Todas las líneas `archivo:línea` de este documento son de ese commit. No modifiqué código.

**Cómo traté las revisiones:** como opiniones que hay que comprobar, no como órdenes. Ni Gemini ni DeepSeek vieron el código: lo dicen ellos mismos. Por eso cada sugerencia suya está comprobada abajo contra el código.

**Lo que ya decidiste y aquí no se discute:**
- Los 10 productos de planes de §7. Los retos duran 28 días y cuestan 30 USD. El Plan completo es de 1, 2 o 3 meses, a 150, 285 y 330 USD. Glúteos cuesta un 15 % menos que el Plan completo. Solo rutina y Solo dieta son de 1 mes.
- Macros: la básica es gratis; la avanzada es de pago e incluye 10 fotos con IA.
- Rutina: gratis hasta que existan los programas.
- La Versión completa va incluida mientras haya un plan activo.
- El horario de atención: lunes a viernes de 9 a 18 y sábado de 9 a 12, hora de RD.
- La entrega: en 2 días laborables, y los feriados cuentan como días normales.
- Los suplementos de riesgo no se pueden marcar «Lo tomo».
- Solo se cobra dentro de la app.
- Los coaches son Marcos Feliz y Génesis Vargas. Nunca médicos y nada «garantizado».

**Las etiquetas de la sección 3:**
- **VÁLIDO**: hay que hacerlo y hoy no está en el código. Si §7 ya lo preveía, lo digo, pero sigue sin construir.
- **YA EXISTE**: ya está en `wt/cand13`, con la ruta del archivo. Ojo con lo que toca a compras y planes: está programado, pero la compra sigue apagada (`plansStore: false`, `src/config.ts:137`) y nunca se ha probado con tiendas reales.
- **INCORRECTO**: la sugerencia parte de un dato falso.
- **CONTRADICE DECISIÓN**: choca con algo que ya decidiste.

---

## 1. En qué coinciden

Al final de cada punto digo quién lo dice: **G** = Gemini, **D** = DeepSeek, **A** = la auditoría anterior, **N** = nuestra auditoría. Donde no aparece la A, la auditoría anterior no habla del tema.

1. **Solo se cobra dentro de la app.** Un plan escrito con un chat sin cita no es un servicio «en tiempo real» de persona a persona. Por eso no entra en la excepción 3.1.3(d) de Apple ni en la de Google. *G, D, N (T2 y T3). La A (E06) solo corrige una cita.*
2. **No se crea ningún producto en las tiendas hasta cerrar los nombres y los tipos.** Una vez creados, no se pueden cambiar. *G, D, N; A (V17: decidir antes de cambiar el catálogo).*
3. **Se retira la escalera Básico, Plus y Coach.** Los permisos pasan a ir por área: Macros, Rutina y foto con IA. «Coach para siempre» por un solo pago no se puede sostener. *G, D, N.*
4. **Las promesas tienen que coincidir con la realidad.** Fuera «24 horas», fuera «WhatsApp todos los días» y nada médico ni garantizado. El horario fijo debe decirse igual en todas partes. *G, D, N; A (V16: no prometer WhatsApp ilimitado).*
5. **Hay que quitar de la versión de tienda todo lo que diga «ejemplo», «aún no se ofrece» o «precio por definir».** Apple puede rechazar la app por eso. *G, D, N (T4); A, en la evaluación de rutas: «no ofrecer pagos o chat como activos si están deshabilitados».*
6. **Restaurar no debe duplicar nada.** El servidor manda en las compras. El teléfono no da permisos por su cuenta. *G, D, N; A (E05 y V06).*
7. **Nada de lo que la persona guardó se borra.** Lo que pase a ser de pago se puede seguir viendo y exportando. *G, D, N; A (en su instrucción final).*
8. **Las devoluciones las decide la tienda.** La ficha y los documentos internos tienen que decir lo mismo. *G, D, N.*
9. **La edad se calcula solo con el año de nacimiento**, y falta filtrar a los menores antes de vender planes. *G, D, N.*
10. **Los precios se ponen en USD.** No se promete ningún precio en pesos sin verlo antes en cada consola. *G, D, N.*
11. **Compartir en familia queda apagado al principio.** *G, D, N.*
12. **RepDB nunca va en la tienda.** *G, D, N.*
13. **Se enciende la venta por fases**, con pruebas en sandbox y restauración en un segundo teléfono antes de cada fase. *D, N; G (prioridad 3); A (§6, sus pruebas de aceptación).*

---

## 2. Desacuerdos y mi veredicto

| # | Tema | Quién dice qué | Veredicto | Por qué |
|---|---|---|---|---|
| D1 | Feriados en la entrega de 2 días | DeepSeek (seguimiento) pide un calendario de feriados de RD que no cuenten. Pone el ejemplo «feriado martes → vence jueves». Nuestra auditoría (E13) lo dejaba abierto | **Tu decisión: los feriados cuentan como días normales.** La propuesta de DeepSeek CONTRADICE DECISIÓN. DeepSeek retiró ese ejemplo en la contrarronda (sección 5). E13 queda cerrado | El código ya hace exactamente eso. Cuenta de lunes a viernes y no descuenta feriados (`src/lib/refunds.ts:77-86`; comentario en `src/lib/planDelivery.ts:8`). Lo único que falta es decirlo en la ficha |
| D2 | ¿El sábado cuenta para la entrega? | DeepSeek dice que no. Gemini dice «lun–vie» | Coinciden, y ya está así | `src/lib/refunds.ts:83` salta sábado y domingo. El ejemplo de DeepSeek «formulario lunes → vence miércoles» es correcto con el código |
| D3 | Columna `scope` en la base de datos | El levantamiento (punto 74) y DeepSeek proponen una columna nueva. Nuestra auditoría (E10) dice que no hace falta | **Nuestra auditoría** | La regla `CHECK` está solo en `kind` (`server/migrations/0013_plans.sql:26`). El alcance se añade en el mapa `PLAN_PRODUCTS` (`server/src/lib/plans.ts:22-34`), sin migración |
| D4 | Cuántos productos y cuáles | Gemini (primera opinión) propone una continuación mensual. DeepSeek propone rutina y dieta de 4, 8 y 12, `comefeliz_continuacion_4s` y conservar los de 16 semanas | **§7, ya aprobada** | Son 10 productos de planes, y «Renovar» sustituye a la continuación. Lo de DeepSeek y Gemini CONTRADICE DECISIÓN |
| D5 | «Mantener los 10 identificadores que ya existen» | DeepSeek, en su primera opinión. En su seguimiento ya dice «no crear _16». Gemini no lo dice | **INCORRECTO tal como estaba dicho al principio** | Los 10 del código no son los 10 aprobados. El código tiene `plan_16` y `gluteos_16`, y no tiene Solo rutina ni Solo dieta (`server/src/lib/plans.ts:9-34`, `src/lib/plans.ts:10,29`). Los retos están en 21 días (`server/src/lib/plans.ts:23-24`). Ver la acción 3 de la sección 6 |
| D6 | Medidas y fotos de progreso de pago | Gemini y DeepSeek (primera opinión), siguiendo el levantamiento | **Gratis (§7.2).** Lo de Gemini y DeepSeek CONTRADICE DECISIÓN | Son datos de la persona. Hoy no tienen ningún control dentro de su pantalla (E4) |
| D7 | Tope de 3 rutinas gratis | Gemini y DeepSeek (primera opinión) | **Rutina gratis y sin tope hasta que haya programas.** CONTRADICE DECISIÓN | Hoy no hay tope de 3. Solo hay un límite técnico de 30 (`src/lib/routines.ts:16-17`). Está bien así |
| D8 | El botón «Restaurar compras» | DeepSeek (seguimiento): que sirva solo para las herramientas, y que los planes se recuperen con la cuenta. Nuestra auditoría (T6): un solo botón que también sincroniza los planes | **Nuestra auditoría, con el texto de DeepSeek** | Un solo botón es lo que ve el revisor de Apple. Al lado, una línea: «Tus planes se recuperan con tu cuenta de Apple o Google» |
| D9 | Ajustes del plan cada 28 días | DeepSeek: 1 ajuste en el plan de 1 mes, 2 en el de 2 meses y 3 en el de 3 meses | **INCORRECTO por uno** | Si el plan de 1 mes dura 28 días, el día 28 es el final, no un ajuste. Lo coherente es: 1 mes, sin ajuste intermedio; 2 meses, un ajuste el día 28; 3 meses, ajustes los días 28 y 56. Además, «cada 28 días» no está en tu lista de decisiones. La ficha sigue diciendo 21 (`src/i18n/es.ts:2989`). En la contrarronda, DeepSeek deja como pendientes la duración exacta de «1 mes» y si hay ajuste al final. **Confírmalo** |
| D10 | Qué se vende primero | DeepSeek: herramientas y retos juntos. Nuestra auditoría: Macros Avanzada y fotos; después, retos | **Nuestra auditoría** | Los retos de 28 días todavía no tienen contenido. Solo existe un ejemplo de 21 días (`src/lib/guideExample.ts:10-16`), y el servidor rechaza cualquier reto que no tenga exactamente 21 días (`server/src/routes/content.ts:29,32`) |
| D11 | Permisos de tienda | DeepSeek: 3 (macros, training y ads). Nuestra auditoría: 2 (`macros_avanzada` y `rutina_avanzada`); «sin anuncios» se calcula | **Nuestra auditoría (§5.1)** | Con «sin anuncios mientras haya un plan activo», ese permiso depende del servidor, no de la tienda |
| D12 | Grupo de WhatsApp de los retos | Gemini (primera opinión) lo usa como acompañamiento. El seguimiento de Gemini pide «seguimiento por chat de la app» | **§7.10: el grupo puede seguir, con un aviso de no mandar datos de salud.** El chat de la app es solo para los planes | El servidor solo abre el chat a quien tiene un plan (`server/src/lib/chat.ts:137-152`). El texto de los retos no lleva el aviso (`src/i18n/es.ts:821`) |
| D13 | Probar precios con usuarios antes de fijarlos | Gemini | **Los precios ya los fijaste.** Gemini CONTRADICE DECISIÓN | Las ventas reales servirán como dato después, sin cambiar nada ahora |
| D15 | ¿Hace falta un chat dentro de la app? | La auditoría de octubre: «No hace falta un nuevo chat dentro de la app». Hoy hay chat y está decidido (§7.19) | **Superado** | El chat existe y es solo para quien tiene un plan (`server/src/lib/chat.ts:137-152`) |
| D14 | Pantalla `/premium` | La evaluación de rutas la mete «bajo Planes». Nuestra auditoría la renombra «Versión completa» y reserva «Planes» para los servicios con coach | **Nuestra auditoría (§2.4, aprobada)** | Se puede seguir llegando a ella desde Planes, pero con otro nombre |

---

## 3. Cada sugerencia, comprobada contra el código

### 3.1 Catálogo, duraciones y precios

| Sugerencia (origen) | Veredicto | Evidencia en `wt/cand13` |
|---|---|---|
| Retos de 28 días (Gemini y DeepSeek, seguimientos) | **VÁLIDO** | Hoy son 21 días en `server/src/lib/plans.ts:23-24`, `src/lib/guideExample.ts:16` y `server/src/routes/content.ts:29,32`. También en los textos `src/i18n/es.ts:498, 821, 2944, 2959, 2974, 3061, 3071, 3120`. Además faltan 7 días de comidas y rutina con contenido tuyo |
| No crear los de 16 semanas (DeepSeek, seguimiento) | **VÁLIDO** | `plan_16` y `gluteos_16` están en `server/src/lib/plans.ts:28,33` y `PLAN_WEEKS = [4, 8, 12, 16]` en `src/lib/plans.ts:10`. La ficha ofrece la opción de 16 (`src/app/plan-product.tsx:25-26,71`) |
| Productos Solo rutina y Solo dieta (las dos) | **VÁLIDO** (§7.13, falta construir) | No están en `PLAN_PRODUCTS` ni en `PRODUCT_IDS` (`src/lib/plans.ts:29`). Las versiones de la app sin ellos los descartan en silencio (`src/lib/planSync.ts:50`, `src/db/planRepo.ts:65`; nuestra E11). Tienen que estar en el código **antes de la primera versión de tienda**. El servidor ya admite entregas de tipo `diet` y `routine` |
| Glúteos al 15 % menos (Gemini y DeepSeek, seguimientos) | **VÁLIDO** | Los precios de referencia de glúteos siguen en 95, 145, 185 y 255 (`src/lib/plans.ts:26`). El 15 % menos de 150, 285 y 330 da 127,50, 242,25 y 280,50. Hay que redondear a un precio que acepte cada consola (sin verificar). **Decisión tuya** |
| No escribir «15 %» ni precios en los textos (las dos) | **VÁLIDO** | La ficha pinta «Precio previsto: … USD» (`src/i18n/es.ts:2998`; `src/app/plan-product.tsx:42`), también en la versión de tienda (nuestra E6) |
| Mostrar meses, no semanas | **VÁLIDO** (§3.2) | La ficha dice «{{count}} semanas» (`src/i18n/es.ts:2969`; `src/app/plan-product.tsx:71`) |
| Retirar `comefeliz_basic`, `_plus`, `_coach` y `_coach_1m` (DeepSeek) | **VÁLIDO** (§7.21, falta construir) | Siguen en `server/src/lib/credits.ts:37-41` y en `src/lib/tiers.ts:3-14,42`. El texto «WhatsApp directo con {{coach}}» sigue en `src/i18n/es.ts:1303` |
| Canje de códigos (DeepSeek: no usar códigos para saltarse la tienda) | **VÁLIDO** | `codeRedemption: true` (`src/config.ts:115`) para `comefeliz_coach_1m`, un producto que no se va a crear (nuestra E14) |
| Corregir `docs/PUBLICAR.md` (DeepSeek) | **VÁLIDO** | `docs/PUBLICAR.md:467-471` sigue diciendo que el coaching «se cobra fuera de la app» |

### 3.2 Macros, Rutina, anuncios y fotos

| Sugerencia (origen) | Veredicto | Evidencia en `wt/cand13` |
|---|---|---|
| Sin anuncios mientras haya un plan con coach activo; al vencer vuelven, y restaurar no alarga la fecha (las dos, seguimientos) | **VÁLIDO** | Hoy los anuncios solo dependen del escalón (`src/lib/tiers.ts:9`, `src/components/AdBanner.tsx:17`, `src/lib/startup.ts:76`). Un plan activo no los quita. La fecha de fin ya la firma el servidor, pero el contrato de acceso solo admite tiendas como origen (`src/lib/accessContract.ts:31`; nuestra §5.1) |
| La Versión completa incluida mientras haya un plan activo | **VÁLIDO** (tu decisión, falta construir) | La misma pieza que el punto anterior. `resolveAccess` no lo llama nadie en la app (`src/lib/accessContract.ts:70`; nuestra E2), y Macros usa una decisión fija (`src/app/macros.tsx:17-29`) |
| No vender Rutina Avanzada ni prometerla mientras no haya programas (DeepSeek) | **VÁLIDO** (§7.5 y §7.6, falta construir) | El código no tiene producto de Rutina Avanzada, así que no hay nada que apagar. Lo que falta es que la pantalla de compra enumere solo lo que existe |
| 10 fotos con IA en Macros Avanzada | **VÁLIDO** | Hoy se incluyen 150 (`server/src/env.ts:177`, `server/wrangler.jsonc:71`), atados a `comefeliz_plus` y `comefeliz_coach` (`server/src/lib/credits.ts:20-22`). Hay que pasarlas a `comefeliz_macros_avanzada` y bajar el número a 10 |
| Créditos que no se dupliquen al restaurar, con clave por compra y sin créditos si hubo reembolso (DeepSeek, seguimiento) | **YA EXISTE** | Los créditos se llevan por transacción de tienda, así que restaurar no duplica, y una compra reembolsada no da créditos (`server/src/lib/credits.ts:1-26`). Las compras de prueba van aparte |
| La foto con IA a la venta para cualquiera | **YA EXISTE en el servidor**, falta en la app | El servidor deja usar la foto con solo tener créditos (`server/src/lib/identity.ts:134-135`). La app solo ofrece el paquete a quien tiene Plus o Coach (`src/app/premium.tsx:192`) |
| Los controles de pago dentro de cada pantalla, no solo esconder el botón | **VÁLIDO** (nuestra E4) | Solo 3 pantallas rechazan el acceso. Las demás solo esconden su entrada |
| Renombrar el modo «Avanzado» a «Vista completa» (Gemini) | **VÁLIDO** (§7.8) | `src/i18n/es.ts:1332-1334` |

### 3.3 Suplementos

| Sugerencia (origen) | Veredicto | Evidencia en `wt/cand13` |
|---|---|---|
| Que los suplementos de riesgo no se puedan marcar «Lo tomo» (Gemini, seguimiento) | **VÁLIDO, y contradice tu regla tal como está hoy** | El código lo permite a propósito: «A risk-flagged entry can be marked too» (`src/app/supplement.tsx:107-108`). El botón sale en las dos variantes de la ficha sin mirar el riesgo (`src/app/supplement.tsx:453,482`). Hay 4 fichas marcadas: 1 «alto riesgo» y 3 «prohibido por dopaje» (`src/data/supplements/*.json`) |
| «Retirar la acción "Lo tomo"» (DeepSeek, seguimiento, en un punto titulado «Sustancias peligrosas») | **Ambiguo** | Si se refiere solo a las de riesgo, coincide con Gemini y con tu regla. Si se lee como «en todas», va más allá de lo que decidiste: en los demás suplementos, «Lo tomo» se queda |
| Qué pasa con un suplemento de riesgo que alguien ya marcó | **VÁLIDO** (nuevo) | Para no borrar nada guardado: ya no se puede marcar, pero quien lo tenía marcado puede verlo y quitarlo en «Mis suplementos» |

### 3.4 Entrega, horario, chat y devoluciones

| Sugerencia (origen) | Veredicto | Evidencia en `wt/cand13` |
|---|---|---|
| El plazo empieza con el pago y el formulario completo, y un formulario corregido no lo mueve (DeepSeek) | **YA EXISTE** | El plazo se ancla en la llegada del formulario al servidor. Corregirlo no lo mueve (`src/lib/planDelivery.ts:3-8,27-35`) |
| El mismo horario en todas partes (las dos) | **YA EXISTE en parte** | Está en el código (`src/lib/planDelivery.ts:18`), en el chat (`src/i18n/es.ts:859`) y en la ficha (`src/i18n/es.ts:2988`). Pero la ficha dice «Seguimiento por **WhatsApp**» (`src/i18n/es.ts:2988`), y lo correcto es el chat de la app |
| Respuesta automática fuera de horario (DeepSeek) | **VÁLIDO** | `withinCoachHours` existe (`src/lib/planDelivery.ts:52`), pero nadie la usa fuera de las pruebas. El chat muestra el horario como texto fijo |
| Quitar «24 horas» y «WhatsApp todos los días» de la ficha (Gemini y DeepSeek, primeras opiniones) | **YA EXISTE** en la ficha. **VÁLIDO** en los documentos | La ficha ya está corregida (nuestra E1). `docs/DEVOLUCIONES.md:49-51` sigue diciendo 3 días hábiles y «24 a 48 horas» |
| «Él mismo revisa» cuando también atiende Génesis | **VÁLIDO** (nuestra auditoría, §6.1) | `src/i18n/es.ts:2985` |
| Al reembolsar, el servicio queda marcado y el chat deja de abrirse (DeepSeek, seguimiento) | **YA EXISTE** | El servicio pasa a «reembolsado» (`server/src/lib/planStore.ts:125-126`). El chat exige que no haya reembolso (`server/src/lib/chat.ts:145`). La Central recibe el estado (`server/src/routes/intake.ts:150-154`). Falta el aviso al momento (nuestra §5.5) |
| Que la política de devolución diga lo mismo en la ficha y en las reglas internas (las dos) | **VÁLIDO** | La ficha dice bien que decide la tienda (`src/i18n/es.ts:2999-3012`). Pero `src/lib/refunds.ts:5-23` mantiene los 14 días con todo de vuelta y la devolución «sin pedirla», y eso no lo ejecuta nadie (nuestra E5) |
| Edad: no basta con el año de nacimiento (las dos) | **VÁLIDO** | `src/lib/validate.ts:52` |
| No afirmar que una nutricionista revisa el contenido (implícito en «nada médico») | **VÁLIDO** | `src/i18n/es.ts:3022` |
| Que no aparezcan como médicos (las dos) | **YA EXISTE** en parte | No hay «garantizado» en los textos. Pero varios avisos nombran solo a Marcos: `src/i18n/es.ts:2231, 2269, 2870, 2901, 2927`. El de la línea 2901 es el consentimiento del plan, y debe incluir a Génesis |

### 3.5 Tiendas, restauración y la Central

| Sugerencia (origen) | Veredicto | Evidencia en `wt/cand13` |
|---|---|---|
| Apagar la vista previa en la versión de tienda (las dos) | **VÁLIDO** (§7.22) | Está encendida en todas las versiones (`src/config.ts:131`). El perfil `production` no la apaga (`eas.json:50-56`). Siguen visibles «Aún no se ofrece» (`src/app/(tabs)/plans.tsx:47,81-83`) y «Precio por definir» (`src/i18n/es.ts:224,226`) |
| Que la ficha de compra y el chat no dependan de la vista previa | **VÁLIDO** (nuestra §5.3.7) | El chat se enciende con la misma variable (`src/config.ts:144`) |
| Botón «Restaurar compras» (Gemini) | **YA EXISTE** en la pantalla actual (`src/app/premium.tsx:190`). **VÁLIDO** en cada pantalla de compra nueva | — |
| Planes que se recuperan con la cuenta y el servidor (DeepSeek, seguimiento) | **YA EXISTE** | Los planes se leen del servidor para la cuenta vinculada (`server/src/routes/webhooks.ts:42-54`). El servicio firmado vale 7 días sin conexión (`server/src/lib/plans.ts:45`) |
| Esconder las compras de prueba en la Central | **VÁLIDO** (nuestra E8) | El servidor guarda si una compra es de prueba, pero la lista de la Central no lo mira (`server/src/routes/intake.ts:141-147`) |
| Que la Central muestre el alcance del plan (DeepSeek) | **VÁLIDO** | La Central solo recibe el producto y las semanas (`server/src/routes/intake.ts:150-163`) |
| Que no haya dos planes a la vez, y renovar sin repetir el formulario | **VÁLIDO** (nuestra E9, §7.14) | Cada compra crea un servicio nuevo en «falta el formulario» (`server/src/lib/planStore.ts:87-119`) |
| Que la Central vea también los retos y las herramientas, solo para leer (DeepSeek) | **VÁLIDO** (nuestra §5.5.3) | La consulta de la Central filtra `kind = 'plan'` (`server/src/routes/intake.ts:146`) |
| Un solo catálogo de productos para la app, el servidor y la Central (DeepSeek) | **VÁLIDO** | Hoy los productos se escriben dos veces: en `server/src/lib/plans.ts:22-34` y en `src/lib/plans.ts:29` |
| Una lista de casos de prueba en sandbox, con datos inventados (DeepSeek) | **VÁLIDO** | Todavía no existe |
| Compartir en familia apagado (las dos) | De acuerdo. No es código: es la configuración de la consola | — |
| Accesibilidad de los textos y controles (Gemini) | **VÁLIDO**, pero genérico | Las fichas ya llevan etiquetas de accesibilidad (por ejemplo `src/app/supplement.tsx:121-123`). Se revisa en las pantallas nuevas de compra |

---

## 4. Lo que la auditoría anterior dice y a nosotros se nos pasó

Busqué cada punto en nuestra auditoría antes de ponerlo aquí.

1. **Cupo de planes (V16 de octubre).** Ninguna revisión de diciembre lo trata, y el código no tiene ningún límite. Prometes entrega en 2 días laborables con dos coaches. Si entran 15 planes un viernes, el plazo se incumple, y cada retraso es motivo de reclamo. Hace falta decidir un número máximo de planes nuevos por semana. Si se llena, la app dice «sin cupo esta semana» y no vende.
2. **Cuánto deja cada plan (§7 de octubre).** Margen = lo que paga la tienda, menos las devoluciones, menos las horas de trabajo multiplicadas por lo que vale tu hora. No pide cambiar los precios. Sirve para fijar el cupo del punto 1 y para ver si Glúteos al 15 % menos, con el mismo trabajo, te sale a cuenta.
3. **Quién es el titular de la cuenta de desarrollador (V12 de octubre).** Apple contempla que las apps con información sensible las publique una entidad legal (5.1.1(ix)). Los planes recogen un formulario de salud. Hay que confirmar antes de crear la cuenta si va a tu nombre o a nombre de una empresa (sin verificar si es obligatorio en tu caso).
4. **La política de privacidad sigue describiendo los escalones viejos.** No sale en ninguna auditoría, ni en la anterior; lo encontré al comprobar este punto. `server/src/pages/legal.ts:76` habla de «meses de Coach», `:81` dice que «los planes de pago no muestran anuncios» y `:319` manda a «Ver planes → Restaurar compras». Hay que reescribirla con el catálogo nuevo antes de la primera versión de tienda.
5. **Quién revisa el contenido (decisión 13 de octubre).** La auditoría de octubre pedía una nutricionista para las dietas y un profesional para las rutinas antes de vender. Tu regla del 4 de octubre dice que nada dependa de otra persona (`src/lib/plans.ts:61-63`). Nosotros solo dijimos «no afirmar que lo revisó una nutricionista». Con los retos de 28 días hay que escribir contenido nuevo, así que **decide si alguien lo revisa o si lo firmas tú solo**. Según eso, el texto de `src/i18n/es.ts:3022` se corrige o se quita.

**Lo que la auditoría anterior pedía y ya está hecho en `wt/cand13`:**
- Las preguntas de salud van antes de pagar (E01): `src/lib/plans.ts:53-70`.
- Hay una página web para borrar la cuenta (E11): `server/src/pages/legal.ts:316`.
- El webhook no procesa dos veces el mismo aviso (V06): `server/src/lib/revenuecat.ts:410`.
- Hay un margen sin conexión definido, de 7 días (V07).
- Los créditos se llevan por compra (V17, en parte).

**Lo que no aplica a `wt/cand13`:**
- La biblioteca de ebooks de `ACCESS_RIGHTS.md` (2 de diciembre) no está en esta candidata.
- La evaluación de rutas (4 de diciembre) es de navegación y densidad. Su única regla de cobro, no mostrar como activo lo que está apagado, ya está en el punto 5 de la sección 1.

---

## 5. Consulta abierta: qué agregar, modificar o corregir

**Qué es:** la pregunta abierta sobre toda la app, más la contrarronda. Uso solo la **posición final** de cada uno.

**Lo que retiraron en la contrarronda:**
- Gemini retiró el rediseño de la barra de pestañas. La barra «5 + Más» se queda como está, por decisión tuya.
- Gemini también retiró la idea de regenerar fotos y de proponer combos que ya existen.
- DeepSeek retiró el ejemplo del feriado. Ahora acepta tu regla: si el formulario llega el lunes, el plazo vence el miércoles aunque el martes sea feriado.
- DeepSeek retiró que los anuncios vuelvan siempre al vencer un plan. No vuelven si otra compra vigente los quita.
- DeepSeek retiró que «el servidor siempre gana». Eso vale para las compras y el plan, no para el diario.

**El fallo más importante que traen** es de la prueba física en el ZTE con la candidata 11 (Encargo 45). Las dos lo ponen primero.
- En Registrar comida, la parte que se desplaza mide 59 píxeles con la letra normal y 0 con la letra muy grande. Combos, Recientes y «Crear receta» quedan fuera de la vista.
- La candidata 13 solo cambia Suplementos respecto a la 11, así que el fallo sigue.

| Sugerencia final (origen) | Veredicto | Evidencia en `wt/cand13` |
|---|---|---|
| Arreglar el área desplazable de Registrar comida con la cabecera dentro de una sola zona que se desplaza, sin bajar la letra. Después, repetir la prueba en el ZTE con letra Normal y Muy grande, TalkBack, español e inglés y sin red (G y D) | **VÁLIDO, lo primero de la versión gratis** | Es la prueba física de la candidata 11. No toca la barra ni «Registrar» |
| Rediseñar o recortar la barra de pestañas; pasar Planes o Coach a «Más» (D, primera respuesta; G, retirado) | **CONTRADICE DECISIÓN** | «5 + Más» se queda (`src/lib/bottomTabs.ts:2-3`) |
| Que, tras «Agregar», la app no salte a Hoy (D) | **YA EXISTE** | Desde la búsqueda vuelve a la misma búsqueda con «Añadir otro» o «Listo», y Listo lleva a Hoy con Deshacer (`src/app/food.tsx:244-249`) |
| Poder elegir la comida en Registrar y en «Arma tu plato» (D) | **YA EXISTE** | `src/app/add.tsx:427`, `src/app/food.tsx:478`, `src/app/plate.tsx:85` |
| Combos dominicanos de un toque (D) | **YA EXISTE** | Bandera, mangú con los tres golpes, sancocho y más (`src/data/foodCombos.ts:23-97`). Lo que falla es poder verlos, por el área desplazable |
| Que «¿Qué como ahora?» siga la hora del día (G y D) | **YA EXISTE** | Va por la hora: desayuno de 5:00 a 10:30 (`src/app/what-to-eat.tsx:73-74`) |
| Sin decimales raros en el formulario («164.99396 lb») (D) | **YA EXISTE** | Se muestra redondeado y se calcula con todos los decimales (`src/components/macros/MacrosSimple.tsx:63-67,98-99`) |
| «Usar como mi meta diaria» (D) | **YA EXISTE** | `src/components/macros/UseAsGoal.tsx:22` |
| Que Macros Avanzada no se abra en una pantalla bloqueada (D) | **YA EXISTE** | No se muestra mientras no se pueda comprar (`src/app/macros.tsx:32-34`) |
| Porciones de USDA raras: «1 pulgada lineal», «1 hamburguesa concha» (D) | **VÁLIDO** (falta ver si salen por defecto) | Siguen en los datos (`base-nutricional/porciones.csv`) |
| Nombres técnicos de las fuentes en los resultados (D) | **VÁLIDO**, pequeño | «Alimentos generales (USDA, sin internet)» y «Productos (Open Food Facts)» (`src/i18n/es.ts:630-631`) |
| Total del día dentro de Registrar (D) | **VÁLIDO** (no lo encontré) | No aparece en `src/app/add.tsx` ni en `src/app/log.tsx` |
| Fotos de comida que no corresponden al plato (G y D) | **VÁLIDO, sin regenerar nada** | Según el análisis de Dot, hay 12 fotos aprobadas para la candidata 14 y 1 retenida. Solo frenaría la publicación una foto equivocada que esté activa |
| Memoria y peso en el ZTE (G y D) | **VÁLIDO**: medir | Hay 182 archivos en `assets/supplements`. RepDB ya queda fuera de la tienda |
| TalkBack anuncia «nueva pestaña» (G y D) | **YA EXISTE** en el teléfono | «Nueva pestaña» solo sale en la web. En el teléfono dice «se abre en el navegador» (`src/lib/supplementDisplay.ts:76`, `src/i18n/es.ts:2377-2380`) |
| Suplementos: mostrar solo evidencia fuerte o moderada (G y D) | **YA EXISTE** | `src/lib/supplements.ts:242-248` |
| Suplementos: los enlaces de «Etiqueta del fabricante» llevan a tiendas (D) | **INCORRECTO hoy** | Todos llevan a la base pública de etiquetas de los NIH (151 de `dsld.od.nih.gov`) |
| Suplementos: quitar «Lo tomo» en sustancias peligrosas (G y D) | **VÁLIDO** | Ver la sección 3.3 |
| Suplementos: quitar «Lo tomo» también en fichas con poca evidencia (D) | **CONTRADICE DECISIÓN** | Tu regla habla solo de las sustancias peligrosas |
| Suplementos al alcance desde Hoy, no solo desde Progreso (D) | **YA EXISTE** | `src/app/(tabs)/today.tsx:472`, `progress.tsx:310` y `coach.tsx:114` |
| Hábitos y motivación (G) | **YA EXISTE** en lo básico, y dejarlo así | Hay hábitos, recordatorios y 200 consejos del coach (`src/data/coachTips.ts`). Las dos coinciden en no añadir más ahora |
| Reloj, comunidad, audio del coach (G y D) | **Para después** | Las dos lo posponen |
| Notificaciones sin datos de salud (G y D) | **YA EXISTE** en los planes | «The notice to the client carries no content» (`server/src/routes/intake.ts:22`) |
| Borrar la cuenta sin pedir recibo, también en cuentas gratis (G y D) | **YA EXISTE en parte** | Una cuenta vinculada se borra en la app o en la web (`server/src/pages/legal.ts:316`). Los datos del servidor de quien no vinculó se piden por WhatsApp (`legal.ts:125`). Conviene darle a quien no vinculó otra vía, no solo WhatsApp |
| El diario editado sin conexión no se pierde (D, corregido) | **YA EXISTE** | El diario vive en el teléfono y no se sube al servidor (`server/src/pages/legal.ts:54`), así que no hay nada que pueda sobrescribirlo |
| Sin anuncios si cualquier derecho vigente los quita, aunque venza el plan (D, corregido) | **VÁLIDO** | Se construye junto con la acción 7 de la lista. Hoy los anuncios solo miran el escalón (`src/lib/tiers.ts:9`) |
| Separar a los coaches y que cada persona vea solo lo suyo, comprobado con datos inventados antes de encender planes y chat (G y D) | **VÁLIDO**: es una prueba, no código nuevo | — |
| Registro de lo que se hace en la Central (D) | **VÁLIDO**, prioridad media | No hay tabla de registro de acciones en `server/migrations` |
| Que el candado de Progreso dependa del área, no de «Básico» (D) | **VÁLIDO** | Nuestra auditoría, E7 y §2.1 |
| Tope de rutinas solo para crear nuevas (D) | **CONTRADICE DECISIÓN** | Rutina es gratis y sin tope por ahora |
| La ficha de la tienda no debe anunciar lo que está apagado (D) | **VÁLIDO** | Junto con la acción 6 de la lista |

**Decisiones pendientes que destaparon:**
1. **La hora de corte del formulario.** Hoy cuenta el día del calendario dominicano en que llega el formulario. Es decir, el corte es a medianoche: un formulario que llega el lunes a las 23:00 vence el miércoles a las 18:00, igual que uno de las 9:00 (`src/lib/planDelivery.ts:27-35`). Puedes dejarlo así o decidir que lo que llegue después de las 18:00 cuente desde el día siguiente.
2. **¿Un formulario incompleto pausa el plazo?** No hace falta decidirlo. El plazo solo empieza cuando el servidor recibe el formulario, y corregirlo después no lo mueve (`src/lib/planDelivery.ts:3-8`). Dot llega a la misma conclusión.
3. **¿«1 mes» son exactamente 4 semanas?** El código ya cuenta 28 días por mes (`server/src/lib/plans.ts:25-27,30-32`). Si lo confirmas, la ficha dirá «1 mes (4 semanas)». Va junto con el ajuste cada 28 días (D9).

---

## 6. Qué hacer, por orden

**[TÚ]** = necesito tu decisión. **[YO]** = lo puedo hacer sin preguntarte.

1. **[YO]** Arreglar Registrar comida. En el ZTE, con la letra muy grande, combos, Recientes y «Crear receta» no se ven. La pantalla se desplazará entera, sin tocar la barra ni achicar la letra. De paso, quitar «USDA» y «Open Food Facts» de la pantalla y las porciones raras. Es lo único que frena la versión gratis.
2. **[YO]** Quitar «Lo tomo» de los 4 suplementos de riesgo. Quien ya lo tenía marcado podrá quitarlo, sin perder nada.
3. **[YO]** Dejar en el código exactamente tus 10 planes. Los retos pasan a 28 días, se quitan las opciones de 16 semanas y se añaden Solo rutina y Solo dieta. Tiene que estar antes de la primera versión de tienda.
4. **[TÚ]** Los precios que faltan: Solo rutina, Solo dieta, Macros Avanzada y el paquete de fotos. Y cómo redondear Glúteos: el 15 % menos da 127,50, 242,25 y 280,50.
5. **[TÚ]** Los 7 días que faltan de comidas y rutina para que los retos lleguen a 28. Sin eso no se pueden vender. Dime también si alguien más revisa ese contenido o si lo firmas tú solo.
6. **[YO]** Limpiar la versión de tienda y la ficha del plan.
   - Fuera «ejemplo», «aún no se ofrece» y los precios escritos.
   - El seguimiento es por el chat de la app, no por WhatsApp.
   - Donde dice «él mismo», poner «tu coach». Donde dice «semanas», poner «meses».
   - Los avisos nombran a Marcos y a Génesis.
   - La ficha dirá: «2 días laborables (lunes a viernes) desde tu formulario; los feriados cuentan».
7. **[YO]** Que un plan activo quite los anuncios y dé la Versión completa mientras dure. Si la persona compró otra cosa sin anuncios, no vuelven al terminar el plan. Además, pasar las fotos incluidas de 150 a 10 y atarlas a Macros Avanzada.
8. **[TÚ]** Tres reglas del plan:
   - ¿«1 mes» son 4 semanas exactas?
   - ¿Se ajusta cada 28 días? Sería así: el plan de 1 mes sin ajuste intermedio; el de 2 meses, uno; el de 3 meses, dos.
   - ¿El formulario que llega después de las 18:00 cuenta desde el día siguiente? Hoy cuenta el mismo día.
9. **[TÚ]** Las fotos con IA de quien compra un plan. ¿Recibe también las 10 fotos de Macros Avanzada? ¿Una vez, o con cada plan? Si le sobran al terminar, ¿se las queda?
10. **[TÚ]** El cupo: cuántos planes nuevos por semana pueden atender Génesis y tú y cumplir los 2 días. Si se llena, la app no vende esa semana.
11. **[TÚ]** El titular de la cuenta de Apple y Google: ¿a tu nombre o a nombre de una empresa? Conviene decidirlo antes de crearla.
12. **[YO]** Poner al día los documentos para que digan lo mismo que la app: la política de privacidad, `docs/DEVOLUCIONES.md` y `docs/PUBLICAR.md`. Y apagar el canje de códigos de «Coach».
13. **[YO]** Preparar la Central y las pruebas.
    - Esconder las compras de prueba y mostrar el tipo de plan, los retos y las herramientas.
    - Impedir dos planes a la vez y dejar renovar sin repetir el formulario.
    - Probar con datos inventados: restaurar dos veces, una segunda cuenta, un reembolso, dos compras sin anuncios a la vez y que cada coach vea solo lo suyo.
