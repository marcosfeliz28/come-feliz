# Devoluciones de retos y planes

Política aprobada por el dueño el 5 de octubre de 2026 y ampliada el mismo día, tras una revisión con
las leyes de la República Dominicana y de otros países («estoy dispuesto a hacer devoluciones sin
problema»). La regla y el cálculo están en `src/lib/refunds.ts` (con pruebas en
`src/lib/__tests__/refunds.test.ts`), y el servidor los aplicará en la fase B. Los términos
(`server/src/pages/legal.ts`) y la ficha de cada producto la muestran antes de pagar.

**Quién decide la devolución: la tienda (Apple o Google).** El dinero solo vuelve por la tienda donde se
pagó y según sus reglas; la app no devuelve dinero y no hay pago directo. Lo que sigue es lo que Marcos
pide o acepta cuando la tienda le deja intervenir (ver «Quién devuelve el dinero»).

**Esto no es una opinión legal.** Es una revisión hecha con los textos públicos de las leyes para que
la política esté del lado seguro. Antes de vender, un abogado dominicano debe revisarla (ver «Lo que
falta antes de vender»).

## Precios de referencia (USD)

Los configura el dueño en App Store Connect y Google Play Console. La tienda pone el precio final en
cada moneda (probablemente 29,99 en lugar de 30) y lo muestra antes de pagar, con los impuestos.

| Producto | 4 semanas | 8 semanas | 12 semanas | 16 semanas |
|---|---|---|---|---|
| Reto de 28 días | 30 (precio único) | — | — | — |
| Plan personalizado (a distancia) | 150 | 285 | 330 | 420 |
| Plan aumento de glúteos | 95 | 145 | 185 | 255 |

Los precios de 4, 8 y 12 semanas son los de los flyers. Los flyers no traían 16 semanas: el dueño
puso 420 y 255 USD el 5 de octubre de 2026 (`REFERENCE_PRICES_USD` en `src/lib/plans.ts`). El plan de
glúteos es un producto desde el 29 de noviembre de 2026 (`comefeliz_plan_gluteos_4/8/12/16`, dueño: «Crear su
producto»); le faltan la rutina y la revisión de Marcos.

## Reglas

### 1. Catorce días para cambiar de opinión

Durante los 14 días siguientes al día de la compra, la persona puede pedir **todo** su dinero, **por
cualquier motivo**, aunque ya haya empezado el reto o Marcos ya le haya mandado el plan. Ejemplo:
compra el 1 de octubre, puede pedirlo hasta el 15 de octubre incluido.

Es el plazo más largo de las leyes revisadas (la Unión Europea, 14 días) y cubre a las demás. La ley
europea dejaría descontar la parte del servicio ya prestada; la política no la descuenta, por decisión
del dueño. Lo que se arriesga: alguien puede quedarse con las primeras semanas de un plan y pedir el
dinero dentro de los 14 días. Si eso pasa a menudo, el cambio es una línea de `refundFor`
(descontar lo mandado dentro de los 14 días), que la ley europea permite; la dominicana habría que
confirmarla con el abogado.

### 2. Sin que lo pida, en cualquier momento

| Caso | Planes personalizados |
|---|---|
| Marcos ve que el plan no es adecuado | Todo, **sin que lo pida** |
| El coach no manda el plan en 2 días laborables (lunes a viernes; los feriados cuentan; después de las 18:00 cuenta desde el día siguiente) desde el formulario | Todo, **sin que lo pida** (lo decide la tienda) |

La ficha promete la entrega en 2 días laborables; pasado ese plazo, el plan cuenta como entregado tarde
(`src/lib/planDelivery.ts`, `deliveryDeadline` en `src/lib/refunds.ts`). Mientras tanto, como no se ha mandado nada, la persona también puede pedir
todo cuando quiera (tabla siguiente).

### 3. Pasados los 14 días

| Caso | Reto de 28 días | Planes personalizados |
|---|---|---|
| Todavía no se ha mandado nada | Reto sin empezar: todo, si lo pide | Todo, si lo pide, sin preguntas |
| Ya se mandó una parte | Reto empezado: nada (puede volver a empezarlo una vez) | **Las semanas que faltan por mandar**, si lo reclama |
| Ya se mandó todo, o terminó | Nada | Nada |
| No vio los resultados esperados | Nada | Nada: los resultados son individuales y dependen de muchos factores; no se prometen |
| Enfermedad, viaje o lesión | — | Pausa, una vez, hasta 14 días, en lugar de devolución |

**El cálculo de una reclamación:** precio pagado × semanas que faltan por mandar ÷ semanas del plan,
redondeado hacia abajo al centavo. Ejemplos:
- plan de 12 semanas por 330 USD, con 4 semanas ya mandadas: 330 × 8 ÷ 12 = **220 USD**;
- plan de 16 semanas por 420 USD con 3 mandadas: 420 × 13 ÷ 16 =
  **341,25 USD**.

**Plazo de entrega:** cuenta desde que la persona envía el formulario, no desde el pago. Si nunca lo
envía, el coach no llega tarde. Ejemplo: formulario el viernes 2, plazo hasta el martes 6 (2 días
laborables), y tarde desde el miércoles 7. Los feriados sí cuentan como días laborables (dueño, 7 de
diciembre de 2026). Un formulario que llega a las 18:00 o después (hora dominicana) cuenta desde el día
siguiente: el lunes a las 18:30 cuenta desde el martes y vence el jueves (dueño, 7 de diciembre de 2026;
`src/lib/planDelivery.ts`, `formCountingDay`).

**Cómo se pide:** primero **por correo** a Marcos (`BRAND.contactEmail` en la app y `CONTACT_EMAIL` en el
servidor): **marcos.feliz@gmail.com** (dueño, 5 de octubre de 2026); y, como alternativa, **por WhatsApp**
(`BRAND.whatsappNumber`, +1 829 610 1655, `https://wa.me/18296101655`; dueño, 29 de noviembre de 2026: «Ambos»).
Por WhatsApp solo se escribe lo necesario para la devolución: no se piden ni se mandan datos de salud. Marcos revisa cada caso fuera de la app y decide (decisión del dueño,
5 de octubre de 2026). No hay botón ni trámite dentro de la app. El dinero lo devuelve siempre la tienda:
en Android, Marcos en Play Console; en iPhone, la persona se lo pide a Apple y Apple decide. **No hay pago
directo** fuera de las tiendas. Lo que la ley y los términos obligan a devolver (los 14 días, y todo
mientras no se haya mandado nada) no queda a elección: lo que Marcos decide es el resto.

**Esto no limita los derechos que dan las leyes de cada país:** la frase está en la ficha y en los
términos.

## Quién devuelve el dinero (no lo decide la app)

| | Devolución completa | Devolución de una parte |
|---|---|---|
| **Android (Google Play)** | Después de hablarlo con la persona, Marcos la hace en Play Console, o el servidor por la API de Google cuando exista la fase B (`google_api`) | A mano en Play Console, con la cantidad que da el cálculo (`google_console`; la API solo hace devoluciones completas) |
| **iPhone (App Store)** | Solo la persona puede pedírsela a Apple (reportaproblem.apple.com). Cuando Apple pregunta, el servidor responde «concederla» (`GRANT_FULL`). Apple decide (`apple_full`) | La misma solicitud; el servidor responde «concederla en proporción» (`GRANT_PRORATED`) con la parte ya usada (`appleConsumption`, en milésimas de por ciento, redondeada a favor de la persona). Apple decide (`apple_prorated`) |

Apple añadió la devolución en proporción en 2025 (Send Consumption Information V2, WWDC 2025, para todos
los tipos de compra). La primera versión de este documento decía que Apple solo devolvía el pago
completo: ya no es así, y se corrigió.

**En iPhone nada es «sin que lo pida»:** cuando la devolución corresponde sin pedirla (plan no
adecuado o entregado tarde), la app le avisa a la persona y le dice cómo pedírsela a Apple.

**Si la tienda no devuelve lo que corresponde** (Apple lo niega o devuelve menos): ~~Marcos lo devuelve
por su cuenta~~. Decisión del dueño (5 de octubre de 2026): no hay pago directo, el dinero solo vuelve por
las tiendas. **Para el abogado:** si Apple niega una devolución que la ley obliga a dar, la
responsabilidad frente al cliente podría seguir siendo de Marcos.

Cuando una tienda devuelve el dinero por su cuenta, el servidor recibe el aviso y quita el acceso. Eso ya
existe para las compras actuales.

## Revisión legal (5 de octubre de 2026)

Hecha con búsquedas web. Desde este entorno la red no deja abrir los PDF oficiales de la Ley 358-05
(Pro Consumidor, MICM, FAO): el texto del artículo 62 se tomó de los resultados del buscador, que lo
citan igual en varias fuentes. El abogado debe confirmarlo con el texto oficial.

| País o norma | Qué exige | Cómo lo cumple la política |
|---|---|---|
| **República Dominicana**, Ley 358-05, art. 62 a) | En ventas a distancia (internet, apps), informar antes el precio con impuestos y la forma y fecha de entrega | La tienda muestra el precio final antes de pagar; la ficha dice la entrega (2 días laborables) y las devoluciones |
| RD, art. 62 f) | «Plazo de reflexión de tres (3) días hábiles como mínimo, previo a la entrega del bien o prestación del servicio» | Los 14 días con todo de vuelta, aunque ya se haya entregado, dan más. **Para el abogado:** leído al pie de la letra, pide esperar 3 días hábiles antes de entregar; el reto se entrega al momento y el plan en 2 días laborables |
| RD, art. 62 g) | «Plazo de prueba de siete (7) días hábiles como mínimo, previo a la devolución del bien o la suspensión del contrato» | 7 días hábiles son, en la práctica, de 9 a 13 días naturales según los fines de semana y feriados: los 14 días los cubren. **Para el abogado:** confirmarlo con feriados seguidos (fin de año) |
| RD, arts. 33 c) y 48 | La publicidad debe ser veraz y no engañosa; el proveedor responde por ella | Nada de «transformación garantizada»; resultados individuales; precio «previsto» hasta que lo ponga la tienda |
| RD, art. 83 | Son nulas las cláusulas que limitan o hacen renunciar a los derechos del consumidor | Frase «esto no limita los derechos…» en la ficha y en los términos. **Para el abogado:** la frase general de los términos «las compras no son reembolsables» (Plus, Coach y paquetes de fotos) queda bajo esa salvedad |
| RD | Contratos de adhesión en español, legibles y claros | Ficha y términos en español, con frases cortas |
| **Unión Europea**, Directiva 2011/83 | 14 días de desistimiento (art. 9); si el servicio empezó a petición de la persona, se paga lo prestado (art. 14.3); el contenido digital lo pierde con consentimiento expreso (art. 16 m). Apple ofrece en la UE su propio desistimiento de 14 días | 14 días con todo de vuelta, sin descontar lo prestado |
| **Argentina**, Ley 24.240 art. 34 y Res. 424/2020 | 10 días corridos para revocar; «botón de arrepentimiento» visible en la web o la app, sin registrarse, con código de trámite en 24 h | No aplica: la app no sale en Argentina (dueño, 5 de octubre de 2026) |
| **México**, LFPC art. 56 | 5 días hábiles para revocar | Cubierto por los 14 días |
| **Colombia**, Ley 1480 art. 47 (y Ley 2439 de 2024) | Retracto en 5 días hábiles; el dinero se devuelve en 15 días calendario como máximo | Cubierto por los 14 días; Google devuelve al momento; si paga Marcos, en 15 días |
| **Estados Unidos**, FTC | Lo que se dice de pérdida de peso debe poder probarse; las garantías y los testimonios pueden ser engañosos | Sin garantías, sin nombres ni fotos de clientes, resultados individuales |

## Lo que falta antes de vender

1. ~~**Abogado dominicano:** el art. 62 f) leído al pie de la letra; la frase general de «no
   reembolsables» para Plus, Coach y paquetes; los 14 días; el pago directo cuando la tienda no
   devuelve.~~ **Hecho, según el dueño (5 de octubre de 2026):** «ya el abogado comprobó todo». El
   informe del abogado no está en el proyecto; conviene guardarlo (o su fecha y nombre) junto a este
   documento.
2. **Precios en las tiendas** (dueño): crear los productos con estos precios de referencia.
3. ~~Botón «Pedir devolución»~~ **No va en la app (decisión del dueño, 5 de octubre de 2026):** cada
   devolución se pide por correo y Marcos la revisa de forma individual, fuera de la app. **La app no
   sale en Argentina** (decisión del dueño, 5 de octubre de 2026), así que no aplica la Res. 424/2020;
   se quita Argentina en las dos tiendas (`PUBLICAR.md`, pasos 10 y 11).
4. **Servidor (fase B):** aplicar `refundFor` y `refundChannel`; en iPhone responder a Apple con
   Send Consumption Information V2 (`GRANT_FULL` o `GRANT_PRORATED` con `appleConsumption`); avisar a
   la persona cuando corresponde sin pedirla.
5. ~~Pago directo cuando la tienda no devuelve~~: **no hay pago directo** (dueño, 5 de octubre de 2026).
6. ~~Países donde se vende~~: todos menos Argentina (dueño, 5 de octubre de 2026).
7. ~~La dirección de correo para las devoluciones~~: **marcos.feliz@gmail.com** (dueño, 5 de octubre de 2026).

## Lo que no va en la app

- Nada de «transformación garantizada»: los resultados dependen de que la persona siga el plan y son
  individuales.
- Nada de suplementos (ni la palabra): Marcos los envía por separado por WhatsApp.
- Nada de precios tachados: cada tienda muestra su propio precio.

## Fuentes

- Ley 358-05 (República Dominicana), texto oficial:
  https://micm.gob.do/transparencia/images/pdf/transparencia/base-legal-de-la-institucion/leyes/Ley%20358-05%20Proteccion%20al%20Consumidor%20o%20Usuario.pdf
  y https://www.proconsumidor.gob.do/files/Ley_General_de_Proteccin_de_los_Derechos_del_Consumidor_o_Usuario_No__358-05.pdf
- Ley 358-05, art. 83 (cláusulas abusivas): https://phlaw.com/es/ley-358-05-proteccion-al-consumidor-o-usuario/
- Directiva 2011/83/UE, art. 16: https://www.legislation.gov.uk/eudr/2011/83/article/16/data.htm
- Apple, derecho de desistimiento en la UE: https://www.apple.com/legal/internet-services/itunes/mk/rightofwithdrawal-mk.pdf
- Argentina, botón de arrepentimiento (Res. 424/2020):
  https://abogados.com.ar/resolucion-n4242020-de-la-secretaria-de-comercio-interior-boton-de-arrepentimiento/26958
- México, LFPC art. 56: https://mley.mx/LFPC/articulo/56/
- Colombia, retracto y Ley 2439 de 2024:
  https://www.ambitojuridico.com/noticias/mercantil/mercantil-propiedad-intelectual-y-arbitraje/los-cinco-dias-para-ejercer-el
- FTC (Estados Unidos), publicidad de pérdida de peso: https://www.ftc.gov/node/60356
- Google Play, devoluciones de compras (incluidas las parciales):
  https://support.google.com/googleplay/android-developer/answer/2741495
- Apple, devolución en proporción (WWDC 2025, «Dive into App Store server APIs for In-App Purchase»):
  https://developer.apple.com/videos/play/wwdc2025/249/
- RevenueCat, cómo responder a las solicitudes de reembolso de Apple:
  https://www.revenuecat.com/blog/company/handle-apple-refund-requests-automatically

## Cambios

- 5 de octubre de 2026: primera versión (devolución completa mientras no se mande nada, proporcional
  después, nada por resultados, pausa).
- 5 de octubre de 2026, tras la revisión legal: 14 días para cambiar de opinión con todo de vuelta;
  Apple sí devuelve una parte (desde 2025); si la tienda no devuelve, lo devuelve Marcos; frase de
  derechos de cada país; botón «Pedir devolución» como pendiente de la fase B.
- 5 de octubre de 2026: precios de 16 semanas, 420 USD el plan a distancia y 255 USD el de glúteos.
- 5 de octubre de 2026: sin botón «Pedir devolución»; se pide por WhatsApp y se habla caso por caso.
- 29 de noviembre de 2026: las devoluciones se piden por correo (principal) y por WhatsApp (alternativa); «Ambos».
- 5 de octubre de 2026: se pide por correo, Marcos decide fuera de la app, el dinero vuelve solo por las
  tiendas (sin pago directo) y la app no sale en Argentina.
- 7 de diciembre de 2026: entrega en 2 días laborables (antes 3 días hábiles y «24 a 48 horas»), los feriados
  cuentan; las devoluciones las decide la tienda (Apple o Google); el reto dura 28 días.
- 5 de octubre de 2026: el dueño dice que el abogado revisó todo. Las notas «Para el abogado» de la
  tabla quedan como registro de lo que se le pidió revisar.
