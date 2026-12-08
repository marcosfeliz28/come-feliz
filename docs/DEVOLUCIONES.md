# Devoluciones de retos y planes

Rehecho el 8 de diciembre de 2026 a partir del catálogo vigente (`src/lib/serviceCatalog.ts`), con la misma regla que
la app (punto L1-16 de la decisión final). Sustituye a la versión del 5 de octubre, que tenía los precios viejos de
Glúteos y los planes retirados. Va así a la revisión del abogado.

## La regla, en una frase

**La devolución la decide la tienda (Apple o Google).**
- El dinero solo vuelve por la tienda donde se pagó, según sus reglas.
- La app no devuelve dinero por su cuenta y no hay pago directo fuera de las tiendas.
- El coach puede revisar el caso y apoyar la solicitud, pero no decide la devolución.

Es lo que dicen la ficha de cada producto y los términos (`src/i18n/es.ts`, `plans.product.guideRefunds` y
`plans.product.planRefunds`; `server/src/pages/legal.ts`):

1. Las devoluciones se piden a través de la tienda donde se pagó (Apple o Google). La tienda decide si procede; la
   app no devuelve dinero por su cuenta.
2. Además, el coach puede revisar el caso y, si lo considera justo, apoyar la solicitud. Ejemplos: no puede mandar el
   plan, o se retrasa. Es una decisión suya, caso por caso, y no una devolución automática.
3. Para que el coach revise el caso, se le escribe:
   - por correo (principal): **marcos.feliz@gmail.com** (`BRAND.contactEmail`, `CONTACT_EMAIL`);
   - o por WhatsApp (alternativa): +1 829 610 1655 (`BRAND.whatsappNumber`). Por WhatsApp se escribe solo lo
     necesario para la devolución, sin datos de salud.

   No hay botón ni trámite de devolución dentro de la app.
4. Planes: si la persona se enferma, viaja o se lesiona, puede pausar el plan una vez, hasta 14 días
   (`PAUSE_MAX_DAYS`, `PAUSES_PER_PLAN` en `src/lib/refunds.ts`).
5. Los resultados dependen de cada persona y son individuales. No se prometen, y no ver los resultados esperados no
   es por sí solo un motivo de devolución.
6. Esto no limita los derechos que dan las leyes de cada país.

## Catálogo vigente: los 10 productos de retos y planes

Decisión del dueño del 7 de diciembre de 2026. La tienda pone el precio final en cada moneda y lo muestra antes de
pagar, con los impuestos. Los precios de abajo son de referencia, en USD: los configura el dueño en App Store
Connect y Google Play Console.

Esos mismos precios de referencia (`REFERENCE_PRICES_USD`, `src/lib/plans.ts`) solo se ven en las versiones de
prueba. La versión de tienda muestra el precio de la tienda.

| Producto | ID de la tienda | Duración | Precio de referencia |
|---|---|---|---|
| Reto Secado | `comefeliz_reto_secado` | 28 días | 30 |
| Reto Aumento | `comefeliz_reto_aumento` | 28 días | 30 |
| Plan completo | `comefeliz_plan_4` / `_8` / `_12` | 1, 2 o 3 meses (4, 8 o 12 semanas) | 150 / 285 / 330 |
| Plan Glúteos | `comefeliz_plan_gluteos_4` / `_8` / `_12` | 1, 2 o 3 meses | 128 / 242 / 280 |
| Solo rutina | `comefeliz_rutina_4` | 1 mes | 70 |
| Solo dieta | `comefeliz_dieta_4` | 1 mes | 70 |

- **Retirados:** `comefeliz_plan_16` y `comefeliz_plan_gluteos_16` no se crean en las tiendas ni se ofrecen.
- **Quién los atiende:** los coaches Marcos Feliz y Génesis Vargas, coaches de fitness y de transformación. No son
  médicos ni nutricionistas, y nada es «garantizado».
- **Cómo se cobran:** todo se cobra con la compra de la tienda (Apple o Google). No hay pago fuera de la app.

## Entrega del plan

El plan se manda en **2 días laborables** desde que la persona envía el formulario, no desde el pago
(`DELIVERY_WORKING_DAYS`, `src/lib/planDelivery.ts`):
- los días laborables son de lunes a viernes, y los feriados cuentan;
- un formulario enviado de lunes a viernes a las 18:00 o después (hora dominicana) cuenta desde el día siguiente;
- «el lunes es el día 1» (DM-06, 8 de diciembre de 2026): lo que llega el viernes a las 18:00 o después, o el sábado o el domingo a cualquier hora, vence el martes;
- horario de atención: lunes a viernes de 9:00 a 18:00 y sábados de 9:00 a 12:00 (hora dominicana).

Ejemplo: formulario el viernes 2, plazo hasta el martes 6. Si se manda el miércoles 7, llega tarde.

Un plan entregado tarde, o que el coach ve que no es adecuado para la persona, es un caso en que el coach apoya la
solicitud de devolución ante la tienda. La decisión sigue siendo de la tienda.

## Quién devuelve el dinero

| Tienda | Cómo |
|---|---|
| **Google Play (Android)** | Después de hablarlo con la persona, Marcos puede hacer la devolución en Play Console: completa, o de una parte a mano. Google también la hace por su cuenta, según sus reglas. |
| **App Store (iPhone)** | Solo la persona puede pedírsela a Apple (reportaproblem.apple.com), y Apple decide. Cuando Apple pregunta, el servidor puede responder con la información de consumo, completa o en proporción (`refundChannel` y `appleConsumption` en `src/lib/refunds.ts`, fase B). |

- **Cuando una tienda devuelve el dinero**, el servidor recibe el aviso y cierra el servicio y el chat de ese plan. El
  historial no se borra.
- **En iPhone nada es «sin que lo pida»:** si el coach apoya una devolución, le dice a la persona cómo pedírsela a
  Apple.

`src/lib/refunds.ts` (y su comentario, que aún describe la regla del 5 de octubre) conserva los criterios con los que el coach decide cuándo apoyar una solicitud y qué responde el
servidor cuando Apple pregunta. Por ejemplo, nada mandado todavía, plan no adecuado, entrega tarde, o la parte del plan
que falta por mandar. Son criterios internos, no una promesa a la persona: la que decide es la tienda.

## Para el abogado

1. La regla es ahora la de la tienda: la tienda decide y el coach puede apoyar. Antes, la versión del 5 de octubre
   prometía 14 días con todo de vuelta y una devolución en proporción después. Hay que confirmar que la regla nueva,
   junto con la frase «esto no limita los derechos que te dan las leyes de tu país», cumple:
   - la Ley 358-05 de la República Dominicana: art. 62 f) y g), plazos de reflexión y de prueba, y art. 83,
     cláusulas nulas;
   - las normas de los demás países donde se vende (todos menos Argentina).
2. Si Apple o Google niegan una devolución que la ley obliga a dar, la responsabilidad frente al cliente podría
   seguir siendo de Marcos. No hay pago directo (decisión del dueño).
3. La frase general de los términos sobre compras no reembolsables (herramientas y paquetes de fotos) queda bajo la
   misma salvedad de los derechos de cada país.

La revisión legal del 5 de octubre de 2026 (Ley 358-05, Directiva 2011/83/UE, México, Colombia, FTC) se hizo para la
regla anterior. Está en el historial de git de este archivo.

## Lo que no va en la app ni en las tiendas

- Nada de «transformación garantizada» ni de resultados asegurados: los resultados son individuales.
- Nada de promesas médicas. Los coaches no son médicos ni nutricionistas.
- Nada de precios tachados ni de precios de pago fuera de la app. Cada tienda muestra su propio precio.
- Nada de suplementos en la venta de planes.

## Cambios

- 5 de octubre de 2026: primera versión (14 días con todo de vuelta, devolución en proporción después, revisión
  legal).
- 29 de noviembre de 2026: se pide por correo (principal) y por WhatsApp (alternativa).
- 7 de diciembre de 2026: entrega en 2 días laborables, los feriados cuentan, corte a las 18:00; las devoluciones
  las decide la tienda; el reto dura 28 días; el catálogo pasa a 10 productos (se retiran los planes más largos).
- 8 de diciembre de 2026: rehecho desde el catálogo vigente y con la regla de la app (L1-16).
