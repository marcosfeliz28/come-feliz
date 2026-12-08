# Plan de demostración para la revisión de Apple y Google (L2-27)

Fila L2-27 de `docs/DECISION-FINAL-PROPUESTAS-2026-12-08.md` (CL-080). Problema: un plan con coach se entrega en 2 días
laborables. Si el revisor de Apple o Google compra uno con su cuenta de prueba, no vería nada durante días y podría
rechazar la versión. Solución: **una compra de prueba (sandbox) recibe al momento un plan de demostración, marcado como
tal**, solo mientras el servidor tiene encendido `REVIEW_DEMO_ENABLED`.

## Cómo funciona

1. El revisor inicia sesión con Apple o Google (comprar retos y planes lo exige) y compra un plan. Su compra es **sandbox**:
   en App Review, TestFlight y las cuentas de prueba de licencias de Google Play, la tienda no cobra.
2. El servidor lee la compra de RevenueCat (nunca del teléfono). RevenueCat dice si es sandbox (`is_sandbox`) y el servidor
   lo guarda en `plan_purchases.sandbox`.
3. Con `REVIEW_DEMO_ENABLED = "true"`, el servicio de esa compra nace ya **entregado** (`delivered`) con la plantilla
   `review_demo` (`server/src/lib/planStore.ts`, `ensureServices`). No pide el formulario de salud ni entra en la cola de la
   Central (las compras de prueba están ocultas por defecto y no cuentan en el cupo semanal).
4. En «Mi plan» sale la tarjeta de siempre («Empieza tu plan», día 1 hoy o mañana, pausa…) y, debajo, el **Plan de
   demostración** (`src/data/reviewDemoPlan.ts`), con la etiqueta «Demostración» y este aviso: es una compra de prueba, no
   lo preparó una coach, no usa respuestas de salud y no es un plan personalizado; en una compra real la coach lo prepara en
   2 días laborables. Es la misma muestra corta para todos (2 días de comidas y rutina, en español o inglés).

## Por qué no abre una entrega gratis

- **Solo sandbox.** Una compra de producción nunca recibe la demostración, esté el interruptor encendido o apagado (prueba:
  `server/test/review-demo.test.ts`). La marca sandbox la pone la tienda y la lee el servidor en RevenueCat: el teléfono no
  puede pedirla ni falsificarla, y no hay código ni cuenta especial que la active.
- **Nadie se salta un pago.** Una compra sandbox no cuesta nada, pero solo pueden hacerla los revisores y las cuentas de
  prueba que Marcos da de alta en App Store Connect y Play Console. Lo que recibe es una plantilla fija, sin trabajo de
  ninguna coach. El servicio sí es un plan entregado de verdad para el resto de la app: mientras dura da la Versión completa
  y quita los anuncios (`src/lib/access.ts`) y abre el chat (`chatEligible`), igual que cualquier compra de plan, también
  sandbox, ya hace hoy desde que se paga (el chat se abre desde «formulario pendiente»). La demostración solo adelanta el
  estado a «entregado».
- **Apagado por defecto.** `server/wrangler.jsonc` lo deja en `"false"`. Se enciende solo mientras una versión que vende
  planes está en revisión y se apaga al aprobarse. Un servicio ya creado no cambia al mover el interruptor.
- La plantilla `review_demo` va fuera de la parte firmada del servicio, como el nombre de la coach. Cambiarla a mano en un
  teléfono solo cambia lo que ese teléfono dibuja (la misma muestra fija); el estado y la vigencia, que deciden el acceso,
  van firmados por el servidor.
- Mientras está encendido, las compras de TestFlight y de los probadores de Google también reciben la demostración (son
  sandbox). Para probar el flujo real con formulario, apágalo.

## Pasos de Marcos al enviar una versión que vende planes

1. Antes de enviar a revisión: `REVIEW_DEMO_ENABLED = "true"` en `server/wrangler.jsonc` (o en las variables del Worker en
   Cloudflare) y `npm run deploy` en `server/`.
2. Pegar la nota de abajo en «App Review Information → Notes» (App Store Connect) y en las instrucciones de acceso de la
   revisión de Google Play.
3. Al aprobarse la versión: volver a `"false"` y desplegar.

## Nota para el revisor (pegar tal cual)

**English (Apple App Review / Google Play review):**

> Personalized coach plans are prepared by a human coach (Marcos Feliz or Génesis Vargas, fitness coaches, not medical
> professionals) and are normally delivered within 2 business days. So that you do not have to wait, any plan bought with a
> sandbox / test account is delivered immediately as a clearly labelled **demo plan**: a fixed sample template that no coach
> prepared and that does not use any health answers.
>
> To see it: Settings → sign in with Apple or Google → Plans → choose any plan (for example «Plan completo · 1 mes») →
> answer the short requirements → Buy. After the sandbox purchase the app shows «Tu plan está listo» (Your plan is ready);
> tap «Ver mi plan» or open «Mi plan» (My plan): the plan appears as delivered,
> with the «Demo» label, and you can start it today. Real (production) purchases never receive the demo; they get a plan
> prepared by the coach. All purchases are in-app purchases.

**Español (copia para Marcos):**

> Los planes personalizados los prepara una coach (Marcos Feliz o Génesis Vargas, coaches de entrenamiento, no
> profesionales de la salud) y se entregan normalmente en 2 días laborables. Para que no tengas que esperar, cualquier plan
> comprado con una cuenta de prueba (sandbox) se entrega al momento como **plan de demostración**, marcado como tal: una
> plantilla fija que no preparó ninguna coach y que no usa respuestas de salud.
>
> Para verlo: Ajustes → iniciar sesión con Apple o Google → Planes → elige un plan (por ejemplo «Plan completo · 1 mes») →
> responde los requisitos → Comprar. Tras la compra de prueba la app muestra «Tu plan está listo»; toca «Ver mi plan» o
> abre «Mi plan»: el plan aparece entregado, con la etiqueta
> «Demostración», y puedes empezarlo hoy. Las compras reales nunca reciben la demostración: reciben el plan que prepara la
> coach. Todas las compras son dentro de la app.

## Lo que falta comprobar

- **No se ha probado con una compra sandbox real** (aquí no hay tienda ni RevenueCat). Antes de la primera revisión, Marcos o
  la PC compran un plan con una cuenta de prueba de cada tienda con el interruptor encendido y confirman que «Mi plan» muestra
  la demostración al momento, y otro con el interruptor apagado que pide el formulario.
- Que RevenueCat marque `is_sandbox: true` en las compras de App Review (lo documenta para el sandbox de Apple y las
  cuentas de prueba de Google: **A VERIFICAR** en el panel de RevenueCat tras la primera compra de prueba).
- Los textos de la ruta de la nota («Ajustes», «Planes», «Mi plan») deben coincidir con la versión enviada.
