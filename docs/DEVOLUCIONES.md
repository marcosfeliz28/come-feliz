# Devoluciones de retos y planes

Política aprobada por el dueño el 5 de octubre de 2026. La regla y el cálculo están en
`src/lib/refunds.ts` (con pruebas en `src/lib/__tests__/refunds.test.ts`), y el servidor los aplicará
en la fase B. Los términos (`server/src/pages/legal.ts`) y la ficha de cada producto la muestran antes
de pagar. Antes de publicar, debe revisarla un abogado: las reglas de protección al consumidor
cambian según el país.

## Precios de referencia (USD)

Los configura el dueño en App Store Connect y Google Play Console. La tienda pone el precio final en
cada moneda (probablemente 29,99 en lugar de 30) y lo muestra antes de pagar.

| Producto | 4 semanas | 8 semanas | 12 semanas | 16 semanas |
|---|---|---|---|---|
| Reto de 21 días | 30 (precio único) | — | — | — |
| Plan personalizado (a distancia) | 150 | 285 | 330 | **por definir** |
| Plan aumento de glúteos | 95 | 145 | 185 | **por definir** |

El plan de glúteos todavía no es un producto: le faltan la rutina y la revisión de Marcos.

## Reglas

| Caso | Reto de 21 días | Planes personalizados |
|---|---|---|
| Marcos ve que el plan no es adecuado | No aplica | Todo, **sin que lo pida** |
| Marcos no manda el plan en 3 días hábiles (lunes a viernes) desde el formulario | No aplica | Todo, **sin que lo pida** |
| Todavía no se ha mandado nada | Reto sin empezar: todo, si lo pide | Todo, si lo pide |
| Ya se mandó una parte | Reto empezado: nada (puede volver a empezarlo una vez) | **Las semanas que faltan por mandar**, si lo reclama |
| Ya se mandó todo, o terminó | Nada | Nada |
| No vio los resultados esperados | Nada | Nada: dependen de seguir el plan al pie de la letra y son individuales |
| Enfermedad, viaje o lesión | — | Pausa, una vez, hasta 14 días, en lugar de devolución |

**El cálculo de una reclamación:** precio pagado × semanas que faltan por mandar ÷ semanas del plan,
redondeado hacia abajo al centavo. Ejemplos:
- plan de 12 semanas por 330 USD, con 4 semanas ya mandadas: 330 × 8 ÷ 12 = **220 USD**;
- plan de 16 semanas por 420 USD (precio de ejemplo) con 3 mandadas: 420 × 13 ÷ 16 = **341,25 USD**.

**Plazo de entrega:** cuenta desde que la persona envía el formulario, no desde el pago. Si nunca lo
envía, Marcos no llega tarde. Ejemplo: formulario el viernes 2, plazo hasta el miércoles 7, y
devolución automática desde el jueves 8.

## Quién devuelve el dinero (no lo decide la app)

| | Devolución completa | Devolución de una parte |
|---|---|---|
| **Android (Google Play)** | El servidor la hace al momento por la API de Google | A mano en Play Console, con la cantidad que da el cálculo (Google lo permite; la API solo hace devoluciones completas) |
| **iPhone (App Store)** | Solo Apple devuelve. La persona la pide a Apple, y el servidor, cuando Apple le pregunta (`CONSUMPTION_REQUEST`), recomienda concederla. Apple decide | Apple solo devuelve el pago completo: la persona conserva las semanas que faltan, como pausa, o Marcos decide |

Cuando una tienda devuelve el dinero por su cuenta, el servidor recibe el aviso y quita el acceso. Eso ya
existe para las compras actuales.

## Lo que no va en la app

- Nada de «transformación garantizada»: los resultados dependen de que la persona siga el plan y son
  individuales.
- Nada de suplementos (ni la palabra): Marcos los envía por separado por WhatsApp.
- Nada de precios tachados: cada tienda muestra su propio precio.

## Fuentes

- Google Play, devoluciones de compras (incluidas las parciales):
  https://support.google.com/googleplay/android-developer/answer/2741495
- RevenueCat, cómo responder a las solicitudes de reembolso de Apple:
  https://www.revenuecat.com/blog/company/handle-apple-refund-requests-automatically
