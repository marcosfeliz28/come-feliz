# QA documental de Coach/Servicios · copy para revisión

Fecha: 2026-11-28T12:33:30.169007+00:00. Revisor: ChatGPT · Sesión 2 · autor del módulo de diseño Coach/Servicios. Alcance exclusivo: C21, C22, G02, G05 y G06 del corte literal de `matriz-copy.json` (SHA `be22fcf5023e440b1ce27489ca171359ea2c18879b7893710c2fb653d724aa54`). Es cotejo documental de citas y procedencia, no revisión visual independiente de mi diseño, validación clínica, autorización comercial o permiso de implementar cambios. No se ejecutaron tests, app, navegador ni nuevas capturas. No se editó la matriz ni sus documentos.

**Resultado: las 42 cadenas ES/EN cotejadas existen literalmente en la fuente vigente e6afdec o en la referencia de diseño 31514. No encontré una cita inventada o truncada de forma que cambiara su significado. Las precisiones de trazabilidad ya están incorporadas en la matriz actual. Quedan observaciones de contexto y responsable para la revisión correspondiente.**

## Actualización documental comprobada

El primer cotejo literal se hizo sobre matriz SHA `097486326fef640f7f57c23e5398e8ce60a8b5821c18dc8fc0c24f57719e2246`. Supplements incorporó después los anclajes `planExcludes` en C21/C22, la fuente histórica de diseño en G02 y `coach.howSteps[2]`/fuente EN en G05. Se comprobó esa delta en la matriz SHA `be22fcf5023e440b1ce27489ca171359ea2c18879b7893710c2fb653d724aa54`, sin cambio de las 42 citas. Las observaciones siguientes distinguen lo corregido documentalmente de lo pendiente de decisión; no se implementó copy.

## C21 · Dieta personalizada y límites del coach

Las siete inclusiones son literales de `plans.product.planIncludes`, ES líneas 2296–2304 y EN 2298–2306. «Dieta personalizada que arma {{coach}} para ti» / «A personal diet {{coach}} puts together for you» son texto de la fuente, con un placeholder; no son una afirmación añadida por este paquete. Las dos exclusiones pertenecen a `plans.product.planExcludes` (ES 2305 / EN 2307). La matriz actual ya incorpora ese anclaje en `fieldOrAnchor`; las exclusiones no están dentro de `planIncludes`.

La pregunta sobre quién evalúa, prepara, revisa y autoriza lo nutricional está bien delimitada. La frase de sala confirma «hay un nutricionista que revisa todo» y declara que es otra persona; eso no permite deducir por mi cuenta que el nutricionista redacte cada dieta, que Marcos tenga una credencial clínica o que exista revisión individual de un caso ya enviado. El profesional y Marcos deben describir el reparto real. Tampoco la fecha de un diseño o el sello de QA de la UI acredita esa decisión.

La entrega en 24–48 horas, respuesta diaria por WhatsApp y actualización cada 21 días son compromisos de servicio en el mismo array. Se preservan como contexto, pero no se pide al nutricionista que certifique la disponibilidad o la capacidad operativa del negocio.

## C22 · Resultados, pausa y devoluciones

Las tres citas son exactas. La de resultados pertenece a `planExcludes`, y las de pausa/resultados tras 14 días a `planRefunds` (ES 2321–2322 / EN 2323–2324). La matriz actual ya precisa ambos anclajes; sólo `planRefunds` no localizaría la primera frase.

La revisión profesional puede valorar si «dependen de que sigas el plan al pie de la letra» simplifica en exceso las causas de resultados, o cómo delimitar pausa/reanudación tras enfermedad o lesión. La fuente citada ofrece una pausa comercial de hasta 14 días: no contiene un alta médica ni una instrucción clínica de regreso. No describirla como si ya existiera ese protocolo. Plazos, derechos y devoluciones corresponden además a Marcos/producto y a su revisión jurídica, no al visto bueno clínico de este paquete.

Conservar el contexto de `planRefunds`: ES 2324 / EN 2326 aclara la intervención de Apple y ES 2325 / EN 2327 preserva los derechos legales. Estos límites impiden leer una cita aislada de reembolso como automatismo operativo o excepción a derechos de consumo.

## G02 · Cargo y consentimiento

Las citas originales de diseño y vigentes son exactas. La frase antigua está en `coach-services.js:15` del diseño 31514; la matriz actual ya añade esa referencia a G02 junto a i18n de la app. La fuente e6afdec contiene el cargo nuevo en `coach.role`, `coachS2.roleNote`, `intake.notMedical` e `intake.confirmation`; el cambio autorizado no debe revertirse a «coach de entrenamiento» por cotejarlo con una captura anterior.

Precisión ES/EN: `coachS2.roleNote` usa «dietitian», mientras `intake.notMedical`/`confirmation` usan «nutritionist». El paquete reproduce esas diferencias con exactitud. Conviene pedir equivalencia terminológica deliberada al profesional/editorial, sin sustituir automáticamente uno por otro ni convertir «fitness y transformación» en título clínico. Los anclajes correctos de las citas son `coachS2.roleNote` y `intake.confirmation`.

## G05 · WhatsApp y disponibilidad

Las dos citas son exactas. «Come Feliz no manda nada por su cuenta» / «Come Feliz sends nothing on its own» también están vigentes en `coach.howSteps[2]`, ES 805 / EN 807, además de la referencia de diseño. La matriz actual ya añade ese anclaje y `src/i18n/en.ts` a G05, subsanando la falta de procedencia EN de la cita comercial en el borrador inicial. El contexto inmediato dice que WhatsApp abre un mensaje redactado y que la persona decide si lo envía.

La respuesta diaria de `planIncludes` es una promesa comercial a confirmar con Marcos/operación. La derivación de cuestiones de salud es una decisión profesional diferente; no se inventa atención urgente. `FEATURES.chat=false` y `plansStore=false` son literales en `src/config.ts:104,109`. `plansPreview` depende de desarrollo o de la variable de preview; no se convierte este texto en oferta activa de tienda. `codeRedemption=true` es otro flag y no autoriza afirmar que todo Coach esté apagado. No se enviaron mensajes ni se probaron esos flujos en este pase.

## G06 · Tienda, entrega y reembolso

Las tres citas son literales: `plans.product.exampleNote`, `planIncludes[5]` y `planRefunds[1]`. Es apropiado que su pregunta la dirija Marcos/producto. El plazo 24–48 horas empieza después de pagar y mandar datos; el umbral de tres días hábiles parte del envío del formulario. Son disparadores distintos: la pregunta de compatibilidad es válida, pero no hay que declarar una contradicción automática sin revisar el proceso.

El texto «te devolvemos todo sin que lo pidas» debe leerse junto al trámite de tienda y la excepción de Apple: en iPhone sólo el usuario puede pedirlo y Apple decide. La vista previa dice que no se puede comprar y que la tienda fija el precio definitivo. El nutricionista no certifica precios, capacidad de entrega, garantías de servicio, derechos o políticas legales. Tampoco este cotejo activa compra alguna.

El estado uniforme «decisión profesional pendiente» de las filas generales se sustituyó por decisión de Marcos/producto/editorial pendiente y un responsable explícito. La corrección incluye G02/G05/G06: Marcos/producto resuelve cargo comercial, canales, plazos y dinero; el nutricionista interviene sólo en significado de salud, funciones y derivación. No se convierte ese rótulo en un requisito de aprobación clínica de todos los datos comerciales.

## Cronología de evidencia visual existente

El informe local `sesion2-cotejo-integracion-2026-11-27/correcciones-flujos.md` es un corte 9cc02a2 y documenta Coach con toast en PNG antiguos de 226b5e7. No trasladar ese pendiente como si describiera e6afdec. En esta fuente los PNG ES 390 tienen nuevos hashes `a9296e0d3edc0e114fb3687af171d87495f972137b2efbe62bbd9f444d4d3530` y `d31e97638de83b5f3ea0d4fba5ac1b683936a5461afebba924a08e52341f8478`, modificados en 15909ba.

El cotejo focal existente `assets/ui/qa/sesion2-15909ba/COTEJO-FOCAL-15909BA-27.md` ya registra cuatro Coach abiertos, cargo limpio y legible, CTA visible y **PASS visual muestreado**, sin paridad total ni recorrido. Se conserva ese dictamen y su alcance; yo no volví a abrir las imágenes en esta tarea. No se pide restaurar el cargo antiguo ni se presenta el viejo toast como defecto actual. Permanecen separados los pendientes de ampliación/cabecera nativa, guardado de formulario o dispositivo: no son aprobaciones clínicas ni un fallo de citas de estas cinco filas.

## Fuentes exactas leídas

| Archivo | Commit | SHA-256 |
| --- | --- | --- |
| `src/i18n/es.ts` | `e6afdec` | `5548db789c1a57f2844d803219f5ef97778f03b1af40977b637d85b636ac25f9` |
| `src/i18n/en.ts` | `e6afdec` | `7778aa8ffff5434bd79f5bd3e38c3382bc2b6eb7588c6f6afbb36860475eb90d` |
| `src/config.ts` | `e6afdec` | `a97ff5feca86373dc46cea9b7c94e26a573341cd54096c5183f9c32635fd7f71` |
| `docs/SALA_CLAUDE_CHATGPT.md` | `e6afdec` | `d35f5d419a20d7ca9b2c37e3fa8a932b5207712d67ff2ae3e086c9c0508dbe6e` |
| `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/modules/coach-services.js` | `31514e3` | `617ce3463d894925d0374c00385541e35dd0a60e13a3d4b268eaf590811ffdc2` |
| `assets/ui/qa/sesion2-15909ba/COTEJO-FOCAL-15909BA-27.md` | `e6afdec` | `39c75f875784264999c6d3b06a71f450022fc92ec06f477fe2400a368c68b2d0` |

La confirmación profesional se cotejó en `docs/SALA_CLAUDE_CHATGPT.md:1407` de e6afdec: el nutricionista es distinto de Marcos. No se solicita otra credencial ni se niega el proceso confirmado. Las decisiones clínicas, comerciales y de implementación siguen pendientes de sus responsables; este documento no las sustituye.

## Cierre de la delta de responsables

Comprobado el 2026-11-28T12:36:19.969837+00:00: la matriz actual SHA `3aba3eb1bee5b7cabfee09ba72849bcb28595d6f96f9fcff9160bfdb33815f48` difiere del corte preservado be22 sólo en `status` y el nuevo `resolutionOwner` de G01/G02/G04/G05/G06/G07. Restaurar esos seis estados y retirar esos seis campos reconstruye exactamente el objeto anterior; no cambia ningún otro objeto, cita o pregunta. Las 30 decisiones siguen null y las 30 autorizaciones de implementación false. C21/C22 permanecen idénticos con su decisión profesional de significado de salud pendiente. La delta documental queda confirmada, sin repetir el cotejo óptico ni la ejecución de la app. Registro de Supplements: `qa-delta-responsables.json`, SHA `164d99ae5021a6501b9638d75d874816fee11458e872ea3d81ad116aa04b61c6`.
