# Auditoría independiente: áreas de la app y cobro

Para: Marcos Feliz, Coach de fitness y de transformación.
Fecha: 7 de diciembre de 2026.

Documentos auditados: `docs/LEVANTAMIENTO-AREAS-Y-COBRO.md` (111 puntos, aquí «el levantamiento») y `docs/BENCHMARK-COBRO-APPS-FITNESS.md` («el benchmark»).

Código contra el que comprobé: rama `wt/cand11`, commit `51bb9692`. No modifiqué código. Mientras auditaba, la rama avanzó a `2212a1c4`; esos commits nuevos solo tocan Suplementos y no cambian el contenido de nada de lo citado. Los números de línea de este documento son los de `51bb9692`; en `2212a1c4`, las líneas de `src/i18n/es.ts` posteriores a la 2250 quedan dos más arriba (la 2990 pasa a ser la 2988).

Cómo leerlo:
- **Si solo vas a leer una parte, lee la sección 7**: es la estructura final que recomiendo, en 25 puntos.
- Las secciones 1 a 6 son el detalle para quien programe. Las rutas van como `archivo:línea`.
- «Sin verificar» significa que no pude confirmarlo en una fuente oficial. Las citas de Apple las leí hoy en las App Review Guidelines (versión del 16 de octubre de 2026). Las reglas de Google las tomo del benchmark, que las marca como no verificadas.

Veredicto corto: el levantamiento describe bien la app y su dirección es correcta (dos áreas con BÁSICA gratis y AVANZADA de pago único, más planes con coach, todo con compra dentro de la app). Sus fallos son cuatro: leyó un commit anterior al indicado, da por hechas dos piezas técnicas que no están conectadas, pone de pago datos que son del usuario, y propone un catálogo de unos 21 productos donde bastan 14.

---

## 1. Errores de hecho frente al código

### 1.1 Errores que cambian decisiones

**E1. El levantamiento leyó un commit anterior.** Dice que leyó `9fdedc7b`, «el mismo que `wt/cand11`». No lo es: `wt/cand11` está en `51bb9692`, un commit después. La diferencia son dos líneas de la ficha del plan, justo las que el levantamiento critica:
- `src/i18n/es.ts:2990` ya no dice «responde todos los días». Dice «responde de lunes a viernes de 9:00 a 18:00 y los sábados de 9:00 a 12:00».
- `src/i18n/es.ts:2992` ya no dice «24 a 48 horas». Dice «Entrega en 2 días laborables».

Por tanto, las dos primeras viñetas del punto 47 y el final del punto 105 («hay que quitar "WhatsApp todos los días" y "24 a 48 horas"») están superados. Lo que **sigue mal** en `51bb9692`:
- `src/i18n/es.ts:2990` sigue diciendo «Seguimiento por **WhatsApp**», cuando el diseño es el chat de la app.
- `src/i18n/es.ts:2991` sigue diciendo «cada 21 días», sin decisión tomada.
- `src/i18n/es.ts:2987` dice «él mismo revisa», pero la ficha también anuncia que puede atender Génesis (`src/i18n/es.ts:2965`).
- `docs/DEVOLUCIONES.md:49,51` sigue con 3 días hábiles y «24 a 48 horas».

**E2. El «contrato de acceso» no está en uso (punto 12).** El levantamiento dice que «funciona con `resolveAccess`» y que «solo lo usa Macros». En realidad `resolveAccess` (`src/lib/accessContract.ts:70`) no lo llama nadie en la app. `src/app/macros.tsx:9` y `src/components/macros/MacrosAdvanced.tsx:6` importan solo el tipo, y la decisión son dos constantes fijas (`src/app/macros.tsx:17-29,49`). No existe el adaptador de RevenueCat ni dónde guardar la última comprobación. Es un diseño bien pensado, pero hay que construir la conexión entera: no es «cambiar una línea».

**E3. «No hay ningún camino para suscripciones» está exagerado (punto 36).** Lo que es cierto: la app pide los productos como compra única (`src/lib/purchases.ts:178,194`) y los planes solo se leen de `non_subscriptions` (`server/src/lib/plans.ts:75`). Lo que omite: los permisos ya admiten caducidad en los dos lados. La app lee los permisos activos sin mirar el tipo de compra (`src/lib/purchases.ts:45`, `src/lib/tiers.ts:35-40`) y el servidor ya trata la fecha de fin y el periodo de gracia (`server/src/lib/revenuecat.ts:124-127`). Una suscripción para las **herramientas** costaría menos de lo que dice el punto 81. Para los **planes** sí haría falta un camino nuevo.

**E4. Las herramientas del modo Avanzado no están protegidas, solo escondidas (puntos 8, 10, 14 y 111).** Solo tres pantallas rechazan a quien no tiene el modo: `src/app/workout-agenda.tsx:21`, `src/app/records-compare.tsx:27` y `src/app/workout-tools.tsx:11`. La revisión semanal, el ayuno, el reparto de proteína, las medidas y las fotos de progreso no tienen ningún control dentro: el modo solo esconde su botón de entrada (`src/app/(tabs)/today.tsx:423-425`, `src/app/goals.tsx:105`, `src/app/(tabs)/progress.tsx:315-328`). Para cobrarlas hay que poner el control dentro de cada pantalla.

**E5. Las reglas de devolución no las ejecuta nadie (punto 25).** La función que decide cuánto se devuelve, `refundFor` (`src/lib/refunds.ts:101`), no tiene quien la llame fuera de las pruebas: ni la app, ni el servidor, ni la Central. De ese archivo solo se comparte la cuenta de días de entrega (`src/lib/planDelivery.ts:1`). El propio archivo dice que no hay botón ni pago directo y que en iPhone decide Apple (`src/lib/refunds.ts:11-14`). «Todo, sin que el cliente lo pida» no puede ocurrir solo: en iPhone no hay forma de devolver dinero desde tu lado. La ficha («la tienda decide», `src/i18n/es.ts:3008-3009`) es la versión cierta.

**E6. El precio de referencia sí se ve en la versión de tienda (punto 20).** El levantamiento dice que lo muestra «solo la vista previa». Pero la vista previa está encendida en todas las versiones (`src/config.ts:131`) y la ficha pinta el precio (`src/app/plan-product.tsx:42,97`). Una versión de tienda enseñaría «150 USD» de un producto que no existe (`src/components/coachServicesEditorial.tsx:199`). Además, los precios de glúteos (`src/lib/plans.ts:26`) no se usan en ninguna pantalla y `glutesProduct` (`src/lib/plans.ts:49`) no tiene quien lo llame.

**E7. «Comparar» pide dos cosas a la vez (punto 27).** Exige el modo Avanzado **y** el escalón de pago (`src/app/(tabs)/progress.tsx:330-336`). Sin embargo, el texto del modo Avanzado lo promete como parte del modo gratis: «medidas, fotos de progreso y comparar semanas y meses» (`src/i18n/es.ts:1334`).

### 1.2 Cosas que el levantamiento no vio

**E8. La Central muestra las compras de prueba como trabajos reales.** El servidor guarda si una compra es de prueba (`server/src/lib/planStore.ts:68-73`), pero la lista de la Central no lo consulta (`server/src/routes/intake.ts:141-147`). Las compras del revisor de Apple y de TestFlight aparecerían en «Planes por hacer» con su cuenta atrás.

**E9. Nada impide tener dos planes a la vez.** Cada compra de plan crea un servicio nuevo en «falta el formulario» (`server/src/lib/planStore.ts:87-117`). El punto 52 dice «se pueden comprar otra vez al terminar», pero el código no espera a que termine. Una renovación crearía un formulario nuevo y otra cuenta atrás de 2 días.

**E10. No hace falta la columna `scope` (punto 74).** La regla `CHECK` está solo en `kind` (`server/migrations/0013_plans.sql:26`). La columna `product` no tiene regla (`server/migrations/0013_plans.sql:25`). El alcance (completo, glúteos, dieta, rutina) se puede añadir al mapa `PLAN_PRODUCTS` (`server/src/lib/plans.ts:22-34`) sin migración.

**E11. Las versiones viejas de la app descartan en silencio los productos que no conocen** (`src/lib/planSync.ts:50`, `src/db/planRepo.ts:65`). Todo producto de plan nuevo debe estar en la lista antes de publicar la primera versión de tienda. Después, cada producto nuevo exige actualizar la app.

**E12. No hay plantillas de 12 ni de 16 semanas.** Las seis plantillas son de 4 u 8 semanas y todas se titulan «ejemplo» (`src/lib/planTemplates.ts:17-24`). Además, todas son planes completos (dieta y rutina). El punto 58 propone sacar de ellas los «programas prediseñados» de Rutina Avanzada: no existen como programas de solo rutina.

**E13. Los feriados cuentan como días laborables.** La cuenta de 2 días no descuenta feriados (`src/lib/planDelivery.ts:8`). Un plan pedido antes de un feriado dominicano saldría como «tarde».

**E14. El canje de códigos está encendido en la versión de tienda** (`src/config.ts:115`), para un producto (`comefeliz_coach_1m`) que el levantamiento propone retirar o convertir.

### 1.3 Referencias de línea desplazadas (no cambian el fondo)

| Punto | Lo que cita | Dónde está en `51bb9692` |
|---|---|---|
| 23 | `src/lib/refunds.ts:24-29` | `DELIVERY_WORKING_DAYS` en `src/lib/refunds.ts:30` |
| 24 | `src/lib/refunds.ts:33` | `GUIDE_RESTARTS` en `src/lib/refunds.ts:35` |
| 24 | `server/src/lib/plans.ts:41` | `GUIDE_TEMPLATE` en `server/src/lib/plans.ts:42` |
| 35 | `src/lib/purchases.ts:231-237` | `restore` en `src/lib/purchases.ts:224-230` (la 231-237 es el canje de códigos) |
| 13 | cita «Free for everyone…» sin ruta | `src/app/workout.tsx:40` |
| 40, 48, 52, 68, 82, 83 y 87 | `docs/AUDITORIA-PLANES.md` | Ese archivo no existe en `wt/cand11`; está en la rama de documentos |

### 1.4 Lo que comprobé y está bien

Los 10 productos y sus días (`server/src/lib/plans.ts:22-34`), los precios de referencia (`src/lib/plans.ts:24-26`), el historial de 7 días (`src/config.ts:185`, `src/app/(tabs)/today.tsx:128`), los 88 ejercicios propios, las 512 fichas de suplementos, las 609 de RepDB y su exclusión de la tienda (`metro.store-stubs.js`, `eas.json`: solo `preview` pone `EXPO_PUBLIC_INCLUDE_REPDB=1`), el chat solo con plan (`server/src/lib/chat.ts:141-152`), el reembolso por webhook (`server/src/routes/webhooks.ts:42-54`), las pestañas vacías de Macros Avanzado (`src/components/macros/MacrosAdvanced.tsx`), la edad por año de nacimiento (`src/lib/validate.ts:43,52`, `src/lib/nutrition.ts:21-22`) y el horario del coach en el código (`src/lib/planDelivery.ts:18`, `src/i18n/es.ts:859`).

---

## 2. Reparto entre BÁSICA y AVANZADA

### 2.1 ¿La BÁSICA tiene «todo lo necesario»?

**Macros Básica: sí, con dos correcciones.** Acierta al dejar gratis el diario de cualquier día pasado (punto 53). Faltan por decir:
- **El peso y su gráfica completa deben ser gratis siempre.** Es lo que más mira la gente y son sus datos. Hoy el candado de 30 y 90 días tapa todo (`src/app/(tabs)/progress.tsx:58,201`).
- La lista no menciona hábitos, recordatorios, «Tu mes», constancia, logros, suplementos, copia de seguridad ni exportar. Deben quedar escritos como gratis.

**Rutina Básica: sí.** 88 ejercicios con video, mapa 2D, anotar series sin límite y récords es entrenar completo.

### 2.2 Funciones que se sentirían como rehenes

**R1. Medidas y fotos de progreso (punto 54): no deben ser de pago.** Son datos que la persona crea, igual que su diario. El propio levantamiento usa ese argumento en el punto 53 («esconderlos da la sensación de tenerlos de rehenes») y lo contradice en el 54. Gratis, sin discusión.

**R2. El tope de 3 rutinas (puntos 57 y 95).** Es el patrón de Strong, pero solo se sostiene si la Avanzada trae algo más que quitar el tope. Hoy Rutina Avanzada sería: quitar el tope, la agenda y comparar récords. El atlas 3D no está aprobado (`src/config.ts:150`) y los programas no existen (E12). Cobrar por quitar un límite artificial a algo que hoy es gratis es lo que más enfada. Recomiendo **no vender Rutina Avanzada hasta que haya programas tuyos dentro**, y poner el tope el mismo día, no antes.

**R3. El ayuno (punto 54).** Es un cronómetro con un aviso de salud. Cobrarlo aporta poco y es el tema más delicado para un revisor. Gratis, dentro de la vista completa, y sin anunciarlo como motivo de compra.

**R4. La revisión semanal.** Es la mejor herramienta para vender y puede ser de pago. Pero todavía espera revisión profesional (`docs/PENDIENTES.md`, O5). No la vendas hasta que esté revisada: mueve la meta de calorías.

**R5. Anuncios a quien pagó un plan.** El levantamiento no lo trata. Con su propuesta, alguien que paga 150 USD por un plan seguiría viendo anuncios. Es el error más fácil de evitar.

### 2.3 Lo que sobra en la AVANZADA

- **«Distribución de macros a tu gusto».** Las metas ya se escriben a mano gratis (`src/app/goals.tsx`). Cambiar gramos por porcentajes no es una función de pago creíble. Puede ir incluida, pero no como reclamo.
- **«Historial de metas».** La pestaña está vacía. No lo anuncies hasta que exista.
- **Atlas 3D.** No lo pongas en la lista de venta hasta aprobarlo.

### 2.4 Lo que falta

- **Qué gana en herramientas quien compra un plan** (ver R5 y el punto 9 de la sección 7).
- **Quién puede comprar fotos.** Hoy el paquete solo se ofrece a quien tiene Plus o Coach (`src/app/premium.tsx:192`). Si esos escalones desaparecen, hay que decidirlo. El servidor ya deja usar la foto con solo tener créditos (`server/src/lib/identity.ts:134-135`), así que el paquete puede venderse a cualquiera.
- **Nombre de la pantalla de compra.** Hoy se llama «Planes» (`src/i18n/es.ts:1286`). Debe llamarse de otra forma, por ejemplo «Versión completa», y reservar «Planes» para los servicios con coach.

---

## 3. Catálogo de planes

### 3.1 Problemas

**C1. Demasiados productos.** El levantamiento suma 2 retos, 4 planes, 4 de glúteos, 3 de rutina, 3 de dieta y 1 continuación: 17. Con 3 herramientas y el paquete de fotos son 21 productos, que se crean dos veces (Apple y Google). El punto 72 dice que los 10 actuales «se quedan como están», pero ninguno existe todavía en las tiendas (punto 1): no obligan a nada. Los productos se pueden **añadir** después, pero no renombrar ni cambiar de tipo (sin verificar en cada consola). Conviene empezar con pocos.

**C2. Glúteos y el plan personalizado son el mismo servicio a distinto precio.** Los dos son `kind: 'plan'` (`server/src/lib/plans.ts:25-33`) y el punto 64 les da lo mismo: formulario, dieta, rutina, PDF, chequeo semanal y chat. Pero la referencia de glúteos es 95 USD frente a 150 (`src/lib/plans.ts:25-26`). Quien quiera el plan completo compraría glúteos. O se diferencia de verdad lo que incluye, o se igualan los precios.

**C3. La continuación mensual choca con los 30 días de chat gratis.** Al terminar un plan, el chat sigue 30 días (`server/src/lib/chat.ts:134`). Nadie pagaría por 4 semanas de continuación teniendo un mes de chat gratis. Además, la continuación es lo mismo que volver a comprar un mes.

**C4. «Programas prediseñados» dentro de Rutina Avanzada (punto 58) pisan dos productos:** los retos (rutina prediseñada) y la rutina personalizada. Y saldrían de las mismas plantillas con las que preparas un plan de 150 USD.

**C5. Rutina sola y dieta sola con tres duraciones cada una.** Son 6 productos para algo que se resuelve comprando otro mes.

**C6. La escalera de precios de referencia es rara.** 8 semanas, 285; 12 semanas, 330; 16 semanas, 420 (`src/lib/plans.ts:25`). Las semanas 9 a 12 costarían 45 USD, y las 13 a 16, 90. Los precios son tuyos, pero revísalos antes de crearlos.

### 3.2 Nombres que confunden

- **«Reto Aumento» y «Plan aumento de glúteo».** Dos «aumentos» distintos. Propongo «Reto Aumento muscular» y «Plan Glúteos».
- **«Plan personalizado», «Dieta personalizada», «Rutina personalizada del mes»** (`src/i18n/es.ts:223-226`). Propongo «Plan completo (dieta + rutina)», «Solo dieta» y «Solo rutina».
- **«Planes»** para todo. Solo para los servicios con coach.
- **Semanas y meses.** Mostrar siempre «1 mes (4 semanas)». El identificador puede seguir en semanas: no se ve.

### 3.3 Estructura más simple que cubre todo lo que pediste

| Familia | Producto | Duraciones | Cómo se entrega |
|---|---|---|---|
| Retos | Reto Secado | 21 días | Al momento, prediseñado, sin chat individual |
| Retos | Reto Aumento muscular | 21 días | Igual |
| Planes con coach | Plan completo (dieta + rutina) | 1, 2 o 3 meses | Formulario, 2 días laborables, chat y chequeo |
| Planes con coach | Plan Glúteos | 1, 2 o 3 meses | Igual, centrado en glúteos |
| Planes con coach | Solo rutina | 1 mes | Igual, sin dieta |
| Planes con coach | Solo dieta | 1 mes | Igual, sin rutina |

Son **10 productos de planes** en vez de 17. Cubre tu lista:
- Aumento de glúteo: Plan Glúteos.
- Plan personalizado: Plan completo.
- Varios meses: las duraciones de 1, 2 y 3 meses, y «Renovar».
- Reto secado y reto aumento: los dos retos.
- Solo rutina y solo dieta: sus dos productos.

**«Renovar un mes»** sustituye a la continuación: es volver a comprar el producto de 1 mes de la misma línea. El servidor reconoce que ya hubo un plan, no pide el formulario entero y no abre otra cuenta atrás de entrega inicial.

**El plan de 4 meses** se añade más adelante si lo piden. Añadir un producto es fácil; quitarlo no.

**`comefeliz_coach_1m` no se crea.**

---

## 4. Riesgos con las tiendas

**T1. Pago único frente a suscripción.** El pago único para las herramientas es coherente con el código y con «Sin mensualidades» (`src/i18n/es.ts:1287`). Si algún día pasas a suscripción, Apple pide no quitar lo ya pagado: «you should not take away the primary functionality existing users have already paid for» (3.1.2(a)). Quien compró de por vida se queda con ello. Por eso los nombres de los permisos deben quedar bien desde el principio.

**T2. Servicios con coach y la regla 3.1.3(d).** La excepción de Apple cubre solo servicios «real-time person-to-person… between two individuals». Un plan escrito, con chat sin cita, no es en tiempo real. Va con compra de la app, que además es tu decisión («pagos solo dentro de la app por ahora»). Consecuencias:
- `docs/PUBLICAR.md:467-471` dice lo contrario («tu coaching online se cobra fuera de la app»). Hay que corregirlo.
- Fuera de la tienda de EE. UU., la app no puede llevar «buttons, external links, or other calls to action» hacia otro pago (3.1.1). El WhatsApp puede servir para dudas y devoluciones, **nunca** para dar precios ni cobrar.
- El canje de códigos encendido (`src/config.ts:115`) para clientes que pagaron fuera sería vender por fuera. Con «solo dentro de la app», apágalo o déjalo solo para regalos.
- La zona gris sigue «sin verificar» con Apple, como dice el benchmark §3.1.

**T3. Google.** Según el benchmark §3.2, la excepción de Google para servicios 1 a 1 exige que el servicio «is not available for replay afterwards». Un plan escrito se vuelve a ver, así que va con Google Play. Cláusula exacta: sin verificar.

**T4. Contenido de ejemplo en la versión de tienda. Es el riesgo más inmediato.** Apple pide versiones finales: «placeholder text, empty websites, and other temporary content should be scrubbed before submission» (2.1(a)), y «Demos, betas, and trial versions of your app don't belong on the App Store» (2.2). Hoy una versión de tienda llevaría «contenido de ejemplo», «Aún no se ofrece en la app» (`src/app/(tabs)/plans.tsx:47,81-83`), «Precio por definir» (`src/i18n/es.ts:224,226`), «Preguntas de ejemplo» (`src/i18n/es.ts:3024`) y un precio en USD de algo que no se puede comprar (E6). Apple también castiga «promoting a false price» (2.3.1(a)). El punto 88 del levantamiento lo deja como «sin verificar»: el texto de Apple es claro. La versión de tienda debe llevar la vista previa apagada (`EXPO_PUBLIC_PLANS_PREVIEW=0` en el perfil `production` de `eas.json`). Ojo: hoy la ficha del producto no se pinta si la vista previa está apagada (`src/app/plan-product.tsx:28`). Cuando se venda de verdad, la ficha debe depender del interruptor de compra (`plansStore`) y no del de vista previa.

**T5. Las compras deben ser visibles para el revisor.** Apple pide que estén «complete, up-to-date, visible to the reviewer and functional» (2.1(b)). No crees en la tienda productos que la app todavía no enseña. Por eso los 14 identificadores se **deciden** ahora y se escriben en el código, pero cada familia se **crea** en la tienda cuando sale a la venta.

**T6. Restaurar.** Apple exige «a restore mechanism for any restorable in-app purchases» (3.1.1).
- Herramientas: el botón «Restaurar compras» ya existe (`src/app/premium.tsx:190`). Con una pantalla de compra por área, el botón debe estar en todas.
- Planes: se recuperan con la cuenta vinculada y el servidor. Recomiendo que el mismo botón «Restaurar compras» lance también esa sincronización, para que el revisor vea un solo camino.
- Que las tiendas no restauren solas las compras de tipo «no renovable» y «consumible»: sin verificar. El diseño actual no depende de ello.

**T7. Cuenta obligatoria.** Comprar un plan exige vincular la cuenta de Apple o de Google. Apple pide dejar usar la app sin cuenta si no tiene funciones importantes de cuenta (5.1.1(v)). Está bien mientras la cuenta se pida **solo** al comprar un plan, y nunca para las herramientas ni para la parte gratis.

**T8. Devoluciones.**
- En iPhone decide Apple. Tú no puedes devolver ni garantizar nada: la ficha lo dice bien.
- Los 14 días con todo de vuelta y la devolución «sin pedirla» de `src/lib/refunds.ts` son una política interna que nadie ejecuta (E5). O se escribe igual en la ficha y la asumes pagando tú por fuera, lo que choca con «solo dentro de la app», o se quita del código y de `docs/DEVOLUCIONES.md`. Hoy dicen cosas distintas.
- Cuando la tienda devuelve, el servidor cierra el servicio (`server/src/routes/webhooks.ts:42-54`). El PDF ya descargado no vuelve: es un riesgo que se acepta.
- Devoluciones parciales en Google desde Play Console: sin verificar.
- `docs/DEVOLUCIONES.md:118` deja una pregunta abierta para el abogado: la ley dominicana habla de 3 días hábiles de reflexión antes de entregar, y el reto se entrega al momento. Sigue pendiente.

**T9. Salud.** Apple revisa con más cuidado lo que roza lo médico (1.4.1). Mantener siempre «Coach de fitness y de transformación», nunca «garantizado», y no afirmar que algo lo revisó una nutricionista hasta que sea cierto (`src/i18n/es.ts:3024`; `docs/PENDIENTES.md`, O5). No encontré «garantizado» ni «guarantee» en los textos de la app.

**T10. Créditos que no caducan.** Apple: «Any credits… purchased via in-app purchase may not expire» (3.1.1). Las fotos compradas ya no vencen. Que siga así.

**T11. Edad.** Sigue pendiente lo del punto 87: la edad se calcula solo con el año, y falta la pregunta de edad en el formulario del plan.

**T12. Compartir en familia.** De acuerdo con el punto 108: apagado. Que no se pueda apagar después: sin verificar.

---

## 5. Plan técnico

### 5.1 Permisos

- **Dos permisos en RevenueCat, no tres:** `macros_avanzada` y `rutina_avanzada`. «Sin anuncios» no necesita permiso propio: se calcula (cualquiera de los dos, o un plan activo).
- **Un solo nombre por cosa.** Hoy hay tres para lo mismo: `macros_avanzada` (punto 70), `macros.advanced` (punto 71) y `macros_advanced_dev` (`src/lib/accessContract.ts:124`). Propongo: permiso de tienda `macros_avanzada` y `rutina_avanzada`; capacidad en la app `macros.advanced`, `training.advanced`, `ads.off` y `photo.ai`; y borrar `macros_advanced_dev`.
- **La Versión completa** es un producto que da los dos permisos. No es un tercer permiso.
- **Un plan activo da las dos Avanzadas mientras dura.** Lo decide el servidor, que ya firma cada servicio (`server/src/routes/plans.ts:82-94`). El contrato ya admite fecha de fin (`src/lib/accessContract.ts:24,87-88`), pero su campo `source` solo admite tiendas (`src/lib/accessContract.ts:31`): hay que añadir el servidor como origen.

### 5.2 Identificadores de producto (14 en total)

Se deciden todos ahora y van en el código desde la primera versión de tienda (E11). En las tiendas se crean por familias, cuando cada una sale a la venta (T5). Una vez creados no se cambian. No deben llevar precio ni nombre comercial.

`comefeliz_rutina_avanzada` y `comefeliz_completa` salen juntos y más tarde, cuando Rutina Avanzada tenga programas (R2). Hasta entonces solo se vende `comefeliz_macros_avanzada`. Quien la compró antes no pierde nada: cuando salga Rutina Avanzada la compra suelta. Para que no pague de más, el precio de Rutina Avanzada sola no debe superar la diferencia entre la Completa y Macros Avanzada.

Herramientas (no consumibles):
- `comefeliz_macros_avanzada`
- `comefeliz_rutina_avanzada`
- `comefeliz_completa`

Fotos (consumible):
- `comefeliz_fotos_100`

Retos (no renovable en Apple, consumible en Google):
- `comefeliz_reto_secado`
- `comefeliz_reto_aumento`

Planes con coach (mismo tipo):
- `comefeliz_plan_4`, `comefeliz_plan_8`, `comefeliz_plan_12`
- `comefeliz_plan_gluteos_4`, `comefeliz_plan_gluteos_8`, `comefeliz_plan_gluteos_12`
- `comefeliz_rutina_4`
- `comefeliz_dieta_4`

No se crean: `comefeliz_basic`, `comefeliz_plus`, `comefeliz_coach`, `comefeliz_coach_1m`, ni los de 16 semanas por ahora. Los de 16 semanas pueden quedar en el código, apagados.

### 5.3 Trabajo en la app

1. Construir el adaptador que convierte la respuesta de RevenueCat en el formato del contrato, y guardar la última comprobación. Hoy no existe (E2).
2. Corregir un caso del contrato: con conexión y sin ninguna comprobación guardada responde «no lo tiene» como si fuera un dato fresco (`src/lib/accessContract.ts:73-75`). Si RevenueCat todavía no contestó, quien pagó vería el candado. Debe responder «no se sabe todavía» y la pantalla debe esperar.
3. Poner el control dentro de cada pantalla de pago, no solo en el botón de entrada (E4).
4. Sustituir la escalera `tiers.ts`. El escalón se guarda en el teléfono (`src/store/app.ts:144,177`) pero no viaja en las copias de seguridad (`src/lib/backup.ts:23-28`). Un valor viejo guardado no debe romper el arranque: hoy lo desconocido cae en «gratis» (`src/lib/validate.ts:187`) y así debe seguir.
5. Cambiar el nombre del modo «Avanzado» de pantalla a «Vista completa» (`src/i18n/es.ts:1332-1334`) y quitar de su texto «comparar semanas y meses».
6. Una pantalla de compra por área, con «Restaurar compras» en las dos.
7. Separar la ficha de compra y el chat del interruptor de vista previa (`src/app/plan-product.tsx:28`, `src/app/(tabs)/plans.tsx:49-50`, `src/config.ts:144`), para poder vender con la vista previa apagada. Hoy el chat se enciende con la misma variable.

### 5.4 Trabajo en el servidor

1. Las fotos incluidas salen hoy de `comefeliz_plus` y `comefeliz_coach` (`server/src/lib/credits.ts:20-22`) y el permiso de foto, del escalón (`server/src/lib/identity.ts:134`). Pasarlo a los productos nuevos.
2. Añadir el alcance al mapa `PLAN_PRODUCTS`, sin columna nueva (E10). «Solo dieta» y «solo rutina» siguen siendo `kind = 'plan'`, así el chat y la Central no cambian. La entrega ya admite `diet` y `routine` (`server/migrations/0016_coach_plans.sql:7`).
3. **No añadir campos al texto firmado** del servicio (`server/src/routes/plans.ts:84-94`). El propio código avisa de que las apps instaladas rechazarían la firma (`server/src/routes/plans.ts:110-111`).
4. Renovación: si la cuenta tiene un plan activo o recién terminado de la misma línea, el servicio nuevo empieza a continuación y reutiliza el formulario (E9).
5. Bajar los 30 días de chat tras el plan (`server/src/lib/chat.ts:134`) a una semana, o dejar claro que son solo para dudas de lo entregado.
6. Descontar los feriados dominicanos en la cuenta de 2 días (E13), o decir en la ficha que no se descuentan.

### 5.5 La Central

1. Marcar o esconder las compras de prueba (E8).
2. Mostrar el alcance del plan (completo, glúteos, solo dieta, solo rutina) y si es una renovación.
3. Ver los retos y las herramientas de cada cliente, solo para leer. De acuerdo con el punto 75.
4. Avisar al momento cuando la tienda devuelve una compra. De acuerdo con el punto 85.
5. Plantillas de 12 semanas, o una nota clara de que se arman encadenando las de 4 y 8.

### 5.6 Migración: que nadie pierda nada

- **No hay nada publicado ni vendido.** Las cuentas de Apple y de RevenueCat no existen todavía (`docs/PENDIENTES.md:42`). Los «usuarios actuales» son las personas que prueban versiones internas. La migración es pequeña, y **este es el momento barato para cambiar nombres**.
- Aun así, la regla se cumple igual: ningún cambio borra datos del teléfono. Lo que pase a ser de pago se sigue pudiendo **ver y exportar**; solo deja de poder usarse para crear cosas nuevas.
- El escalón viejo guardado en el teléfono (`basic`, `plus`, `coach`) se ignora sin error; las copias de seguridad no lo llevan (`src/lib/backup.ts:23-28`).
- Si algún producto viejo llegara a crearse, se le asignan los permisos nuevos en RevenueCat sin tocar código. De acuerdo con el punto 77.
- Los créditos de fotos siguen contándose por compra (`server/src/lib/credits.ts:1-4`). Nada que migrar.

### 5.7 Orden

1. Tus decisiones (sección 7).
2. Apagar la vista previa en el perfil de tienda y corregir los textos de la ficha.
3. Permisos, adaptador, controles por pantalla y catálogo común.
4. Crear en las tiendas la primera familia: Macros Avanzada y el paquete de fotos.
5. Pruebas con compras de prueba en las dos tiendas, incluida la restauración en un segundo teléfono.
6. Encenderla. Después, y repitiendo los pasos 4 y 5 con cada familia: retos; planes con coach y chat; y Rutina Avanzada con la Versión completa cuando tenga programas.

---

## 6. Contradicciones

### 6.1 Con los hechos fijos

| N.º | Dónde | Qué dice | Qué debe decir |
|---|---|---|---|
| 1 | Levantamiento 65 y 105 | Respuesta «en menos de 24 horas de lunes a sábado» | El sábado se atiende solo de 9 a 12 y el domingo no. Un mensaje del sábado a las 13:00 se contesta el lunes. Decir: «Respondemos en nuestro horario: lunes a viernes de 9:00 a 18:00 y sábados de 9:00 a 12:00, hora de República Dominicana. Domingo libre.» Sin prometer horas |
| 2 | `src/i18n/es.ts:2990` | «Seguimiento por WhatsApp» | Seguimiento por el chat de la app |
| 3 | `src/i18n/es.ts:2987` | «él mismo revisa» | Puede atender Génesis: «tu coach revisa» |
| 4 | `src/i18n/es.ts:1303` | «WhatsApp directo con Marcos» para siempre por un pago | Retirar (de acuerdo con el punto 69) |
| 5 | `docs/DEVOLUCIONES.md:49,51` | 3 días hábiles y «24 a 48 horas» | 2 días laborables |
| 6 | `docs/PUBLICAR.md:467-471` | El coaching se cobra fuera de la app | Solo con compra dentro de la app |
| 7 | `src/lib/planDelivery.ts:8` | Los feriados cuentan como laborables | Decidir y decirlo |
| 8 | `src/i18n/es.ts:3024` | «las definitivas las revisa una nutricionista» | No afirmarlo hasta que ocurra |

### 6.2 Dentro del levantamiento

- **53 contra 54:** el diario pasado es gratis «porque son sus datos», pero las medidas y las fotos de progreso pasan a pago.
- **1 contra 72 y 79:** «no se ha vendido nada», pero los 10 productos «se quedan como están» como si obligaran.
- **65 contra 68:** 30 días de chat gratis al terminar, y a la vez una continuación de pago de 4 semanas.
- **58 contra 62 a 66:** programas prediseñados dentro de Rutina Avanzada, y retos y rutina personalizada vendidos aparte.
- **64 contra el código:** ofrece glúteos de 12 y 16 semanas, pero las plantillas de glúteos son de 4 y 8 (`src/lib/planTemplates.ts:17-24`).
- **47 y 105 contra `51bb9692`:** piden quitar textos que ya están quitados (E1).
- **12 contra 71:** el punto 12 da el contrato por «la pieza correcta» en uso; el 71 reconoce que falta el adaptador.
- **24 y 100 contra 48:** critica el WhatsApp del escalón Coach porque lleva datos de salud, pero deja el acompañamiento de los retos en un grupo de WhatsApp. Es aceptable solo si en la app se avisa de no mandar datos de salud por ahí.

### 6.3 Entre el levantamiento y el benchmark

- **Historial y escáner.** El benchmark (§5, recomendación 1) pone de pago el «historial largo, escáner/foto». El levantamiento deja gratis el historial y el escáner. Tiene razón el levantamiento: el escáner ya es gratis y quitarlo sería un retroceso.
- **Suscripción.** El benchmark (§5, recomendación 3) propone suscripción anual más opción de por vida. El levantamiento, pago único. Lo reconoce en el punto 110. Coincido con el pago único por ahora.
- **Google.** El levantamiento (83) dice que los documentos se contradicen. El resultado práctico es el mismo en los dos: va con Google Play.
- **«Garantía».** El benchmark cita la garantía de reembolso de Caliber. No es un modelo que puedas copiar: nada «garantizado».

---

## 7. Recomendación final para Marcos

**Las áreas**

**1.** La app tiene tres cosas que se venden por separado: **Macros**, **Rutina** y **Planes con coach**. Todo se paga dentro de la app, con Apple o Google.

**2.** **Macros Básica, gratis para siempre:** anotar comidas (buscador, código de barras, voz, platos, recetas), agua, peso y su gráfica completa, calcular tu meta, ver cualquier día pasado, hábitos, suplementos, medidas y fotos de progreso.

**3.** **Macros Avanzada, un solo pago:** revisión semanal que ajusta tu meta, reparto de proteína por comida, vitaminas y minerales, gráficas de comida de 30 y 90 días, comparar semanas, un paquete de fotos con IA incluido y sin anuncios.

**4.** **Rutina Básica, gratis para siempre:** los 88 ejercicios con video, el mapa del cuerpo, anotar series sin límite, tus récords y hasta 3 rutinas propias.

**5.** **Rutina Avanzada, un solo pago:** rutinas sin límite, agenda semanal, gráficas por ejercicio, comparar récords, programas hechos por ti y sin anuncios. **No la pongas a la venta hasta que tenga al menos unos programas tuyos dentro.** Mientras tanto, Rutina sigue toda gratis y sin tope.

**6.** **Versión completa, un solo pago:** Macros Avanzada y Rutina Avanzada juntas, más barata que las dos por separado. Sale a la venta el mismo día que Rutina Avanzada, no antes. Quien ya tenga Macros Avanzada compra solo Rutina Avanzada, y no debe salirle más caro que a quien compra la Completa de una vez.

**7.** **Fotos con IA:** paquetes de 100 que no vencen, a la venta para cualquiera.

**8.** El modo «Avanzado» de hoy pasa a llamarse **«Vista completa»** y sigue gratis. El ayuno queda ahí, gratis. Así «Avanzada» significa una sola cosa: lo de pago.

**9.** **Quien compra un plan con coach tiene la Versión completa y cero anuncios mientras dure su plan.** Quien compra un reto no ve anuncios durante el reto.

**Los planes**

**10.** **Retos de 21 días:** Reto Secado y Reto Aumento muscular. Listos al momento, iguales para todos, sin chat individual. El grupo de WhatsApp de los retos puede seguir como apoyo, con un aviso de no mandar datos de salud por ahí.

**11.** **Plan completo (dieta + rutina):** 1, 2 o 3 meses. Hecho para la persona, con chat y chequeo semanal.

**12.** **Plan Glúteos:** 1, 2 o 3 meses. Igual que el completo, centrado en glúteos. Decide tú si cuesta lo mismo que el completo o si incluye menos; hoy incluye lo mismo y cuesta menos.

**13.** **Solo rutina** y **Solo dieta:** de 1 mes cada uno, con chat y chequeo.

**14.** **Renovar:** al terminar cualquier plan, la persona compra otro mes de la misma línea sin repetir el formulario. No hace falta un producto de «continuación».

**15.** Son **14 productos** en total, no 21. Sus nombres internos se deciden ahora; en las tiendas se crean por grupos, cuando cada grupo sale a la venta. El plan de 4 meses se añade después si lo piden: añadir es fácil, quitar no se puede.

**Lo que promete la app**

**16.** **Entrega:** 2 días laborables (lunes a viernes) desde que la persona envía su formulario.

**17.** **Atención:** lunes a viernes de 9:00 a 18:00 y sábados de 9:00 a 12:00, hora de República Dominicana. Domingo libre. **No prometas «24 horas»:** lo que llega el sábado por la tarde se contesta el lunes.

**18.** **Quién atiende:** Marcos Feliz o Génesis Vargas, «Coach de fitness y de transformación». La app dice quién. Nunca como médicos, nada «garantizado», sin promesas de resultados.

**19.** **El seguimiento de los planes es por el chat de la app,** no por WhatsApp. El WhatsApp nunca se usa para dar precios ni para cobrar.

**20.** **Devoluciones:** las decide la tienda. La app, la ficha y tus documentos deben decir exactamente eso, y hoy no coinciden.

**Lo que se retira o se apaga**

**21.** **No crear nunca** Básico, Plus, Coach ni Coach mensual. Se retira el «WhatsApp con Marcos para siempre».

**22.** **Apagar en la versión de tienda** todo lo que diga «ejemplo», «aún no se ofrece», «precio por definir» o enseñe un precio que no se puede pagar. Apple pide quitarlo antes de enviar la app y puede rechazarla.

**23.** **RepDB nunca en la tienda.** Rutina Avanzada se hace solo con tus 88 ejercicios, tus videos y tus programas.

**El orden**

**24.** Nada de lo que tiene hoy una persona en su teléfono se borra. Lo que pase a ser de pago se puede seguir viendo y exportando.

**25.** Primero decides esto y los precios. Después se programa. Los productos se crean en las tiendas al final y por grupos, porque sus nombres ya no se pueden cambiar. Se enciende por pasos: Macros Avanzada y fotos; luego retos; luego planes con coach; y Rutina Avanzada con la Versión completa cuando tenga tus programas.

### Lo que solo tú puedes decidir

- Los precios de los 14 productos (y revisar la escalera de 2 y 3 meses, y que Rutina Avanzada sola no cueste más que la diferencia entre la Completa y Macros Avanzada).
- Si Plan Glúteos cuesta lo mismo que el Plan completo o incluye menos.
- Cuántas fotos con IA trae Macros Avanzada.
- Cada cuánto se ajusta un plan: 21 o 28 días. Recomiendo 28, que coincide con «1 mes».
- Si los feriados cuentan o no para los 2 días de entrega.
