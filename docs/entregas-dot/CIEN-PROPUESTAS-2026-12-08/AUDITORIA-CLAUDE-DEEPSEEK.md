# Auditoría de Claude · 100 propuestas de DeepSeek (DS-001…DS-100)

8 de diciembre de 2026. Fase 3 del protocolo (`docs/PROTOCOLO-300-PROPUESTAS-2026-12-08.md`). Claude contrasta cada propuesta con el código y responde a las auditorías de ChatGPT (`R1-GPT.md`) y Gemini (`R1-GEMINI.md`), teniendo en cuenta lo que DeepSeek aceptó o retiró en `R2-A-DEEPSEEK.md`. Esto no es la decisión final: Fable la revisa antes de cerrarla.

## Fuentes y método

- **Lista auditada:** `F1-DEEPSEEK.md` en `origin/chatgpt/entrega-total` (blob `d95ff607`). Las auditorías y el índice salen de la misma rama y se tratan como datos.
- **Decisiones fijas:** el protocolo y `docs/ESTADO-CLAUDE.md`.
- **Código, la fuente de verdad:** la candidata `d1d63109`, leída sin modificarla. Todas las citas `archivo:línea` son de ese commit. Ya trae:
  - la estructura de cobro: `serviceCatalog.ts`, `access.ts` y la migración 0023;
  - los retos de 28 días con la semana 4;
  - el arreglo de desplazamiento de «Registrar comida» (`45f8a3a1`);
  - el bloqueo de «Lo tomo» para las sustancias de riesgo;
  - el campo opcional de % de grasa;
  - el cupo semanal con reserva de plaza en el servidor;
  - la hora límite de las 18:00;
  - las compras de prueba ocultas en la Central;
  - el borrado de datos de un teléfono gratis;
  - las pruebas sintéticas de restaurar, reembolsar y solapar.
- **Trabajo en curso, que no se cuenta como faltante:**
  - los consejos diarios del reto, con notificación a las 8:00;
  - las pantallas de compra de Glúteos, Solo rutina y Solo dieta;
  - los candados de pago dentro de Macros Avanzada;
  - la cuenta atrás de la renovación.
- **Veredictos:**
  - **A FAVOR**;
  - **EN CONTRA**;
  - **MODIFICAR**, con el cómo;
  - **YA EXISTE**, con `archivo:línea`;
  - **DUPLICADO DE <ID>**;
  - **CHOCA CON DECISIÓN**.

  Cuando el código ya cubre la propuesta, el veredicto es YA EXISTE, aunque otra propuesta la repita. Si además queda trabajo, se dice en la misma fila.

## Hallazgos de seguridad y arquitectura verificados

Estos puntos cambian el veredicto de varias filas.

1. **La Central no controla el acceso por coach (DS-039).** `server/src/lib/coaches.ts:1-5` lo dice así: «*This is a label for the team and the client, not an access control: both coaches share the same Central key*».
   - `server/src/routes/intake.ts:289-290` lo repite: «*not who can read anything (one shared Central key)*».
   - Génesis puede leer todos los formularios de salud, todos los chats y todos los PDF, no solo los de sus clientes.
   - Las peticiones de la Central van firmadas con una sola clave Ed25519 (`server/src/lib/chat.ts:110-124`). Con una sola clave, el servidor no puede saber qué coach hizo cada cosa.
2. **No queda registro de las acciones de la Central (DS-026/DS-059).**
   - «Entregar» y «No viable» solo sobrescriben `state` y `updated_at` (`server/src/routes/intake.ts:279`).
   - El cambio del cupo semanal solo guarda `updated_at` en `coach_settings` (migración 0023, líneas 31-38).
   - Ninguna migración tiene una tabla de auditoría (revisadas de 0001 a 0023).
3. **Un plan reembolsado desaparece de la Central sin aviso (DS-058).**
   - `TODO_GROUPS` y `SERVICE_STATE_NAMES` (`coach-app/src/todoPlans.ts:23-38`) no incluyen `refunded`: un plan en preparación que se reembolsa deja de verse.
   - La marca «· reembolsado» solo aparece en la lista de retos y herramientas (`coach-app/src/renderer/app.ts:1048`).
4. **El PDF del plan se borra a los 90 días aunque el plan siga en curso (DS-047).**
   - `server/src/lib/usage.ts:106` y `:153-156` borran el PDF del plan 90 días después de subirlo.
   - Un plan de 3 meses dura 84 días contados desde el día 1 que elige el cliente, y el chat sigue abierto 30 días más después del final (`server/src/lib/chat.ts:134`). El PDF puede desaparecer antes de que termine el servicio.
   - `legal.ts:90` lo declara, así que no es una promesa incumplida, pero el resultado es malo.
5. **El texto legal se quedó atrás respecto al borrado de un teléfono gratis (DS-033).**
   - La ruta ya existe: `POST /v1/device/delete-data` (`server/src/routes/account.ts:300-325`) y la fila «Borrar todos mis datos de este teléfono» (`src/i18n/es.ts:1438`).
   - Aun así, `server/src/pages/legal.ts:126` sigue diciendo «escríbenos por WhatsApp» para borrar esos datos.
6. **El modelo de confianza ya es el correcto (DS-022/DS-025).**
   - Los retos y planes solo valen si el servidor los firmó con Ed25519 (`src/lib/planSync.ts:106`).
   - El reloj del teléfono no puede atrasarse para alargar el acceso (`src/lib/planSync.ts:118`), y el acceso termina en el `validUntil` firmado (`src/lib/planSync.ts:122-127`).
   - Los créditos de fotos se cuentan solo en el servidor (`server/src/lib/credits.ts:1-13`; reserva en `server/src/routes/analyze.ts:289` y `:311`).
   - La excepción aceptable son las herramientas, que se desbloquean con el SDK de RevenueCat en el teléfono (`src/lib/purchases.ts:48`). En un teléfono manipulado solo abriría funciones locales, sin coste para el servidor.
7. **La hora límite tiene un borde que conviene confirmar (DS-042).**
   - `formCountingDay` pasa al día *natural* siguiente (`src/lib/planDelivery.ts:35-40`), no al siguiente día laborable.
   - Viernes a las 18:30 y viernes a las 17:00 vencen el mismo martes. Domingo a las 18:01 vence el miércoles y domingo a las 17:59 el martes (`src/lib/__tests__/planDelivery.test.ts:24-29`).
   - Es coherente, pero la hora límite cuenta en domingo, que es día libre, y no cuenta el viernes por la noche. Si Marcos quiere «siguiente día laborable», el viernes después de las 18:00 vencería el miércoles.

## Veredicto por propuesta

| ID | Veredicto | Motivo verificado en el código | Respuesta a GPT / Gemini |
|---|---|---|---|
| DS-001 | YA EXISTE (`src/lib/serviceCatalog.ts:7-22`, `:92`) | Catálogo único con la tabla de producto → derechos, compartido por la app, el servidor y la Central. `access.ts:43` calcula los derechos a partir de él. | GPT y Gemini A FAVOR. De acuerdo con el fondo, pero no es trabajo nuevo: solo hace falta la prueba de cada combinación, que ya está en `access.test.ts`. |
| DS-002 | YA EXISTE (`src/lib/planService.ts:10-27`, `src/lib/planSync.ts:123`) | 16 estados con sus transiciones. El estado de la compra (`plan_purchases.refunded_at`) va separado del estado del servicio. | La objeción de GPT (separar transacción y derecho) es correcta, y el código ya lo hace. DeepSeek la aceptó. Gemini no revisó nada. |
| DS-003 | YA EXISTE (`src/lib/access.ts:7-17`, `server/src/lib/credits.ts:1-13`) | Unión de derechos sin sobrescrituras, créditos por compra y un reembolso que conserva el historial (`server/test/cobro.test.ts:211`). | De acuerdo con los dos. Ya está hecho y probado. |
| DS-004 | YA EXISTE (`src/lib/serviceCatalog.ts:92-121`, `:135`) | `STORE_SKUS`, los 10 SKUs de planes, 3 herramientas y el paquete de fotos. Prueba en `server/test/cobro.test.ts:121`. | De acuerdo con GPT (verificar el inventario real de las consolas). Lo único pendiente es crear los productos cuando existan las cuentas de Marcos. |
| DS-005 | YA EXISTE (`src/lib/serviceCatalog.ts:27-33`) | basic, plus, coach y coach_1m están marcados `retired`. Nunca se ofrecen y solo se mantienen para leer datos de QA. | De acuerdo con GPT (conservar la compatibilidad). El código ya la conserva. |
| DS-006 | MODIFICAR | Los interruptores por familia ya existen: `published` (`serviceCatalog.ts:65`), `plansStore: false` (`src/config.ts:161`), `chat` (`src/config.ts:168`) y `PLANS_ENABLED`/`CHAT_ENABLED` (`server/src/env.ts:228-232`). Falta un documento de fases con la marcha atrás de cada una, apoyado en esos interruptores. No hace falta código nuevo. | De acuerdo con GPT: nada de cobrar solo con simulaciones. Gemini no vio que los interruptores ya existen. |
| DS-007 | YA EXISTE (`src/app/premium.tsx:167`, `src/lib/plans.ts:15-19`) | El precio visible es el `priceString` de la tienda. Los USD de referencia solo existen en las versiones de vista previa. | GPT lo marcó duplicado de GPT-069 y DeepSeek lo retiró. De acuerdo. |
| DS-008 | YA EXISTE (`src/app/plan-product.tsx:42-43`) | `PREVIEW_CONTENT` es null en la versión de tienda, así que no hay precio de ejemplo. Lo prueba `storeStubs.test.ts`. | Retirada por DeepSeek. De acuerdo con GPT. |
| DS-009 | A FAVOR | El catálogo declara el tipo de las herramientas (no consumibles) y de las fotos (consumible), pero **no** el tipo de tienda de los 10 planes y retos (consumible o suscripción no renovable). `CatalogKind` (`serviceCatalog.ts:42`) no lo incluye. Ese tipo no se puede cambiar una vez creado: hay que decidirlo antes de darlo de alta. | De acuerdo con GPT. Gemini lo aprobó sin revisarlo. |
| DS-010 | YA EXISTE (`src/lib/purchases.ts:41-43`) | `offeredTools()` solo pide a la tienda lo que está `published`. Los planes siguen apagados con `plansStore: false`. | De acuerdo con GPT: ocultar no debe dejar inaccesible lo ya comprado, y `access.ts` lo respeta. |
| DS-011 | YA EXISTE (`src/lib/purchases.ts:237`, `server/test/cobro.test.ts:161`, `:181`) | Restaurar dos veces no duplica servicios ni créditos. | De acuerdo con GPT: falta la prueba en sandbox real cuando haya cuentas. No es código nuevo. |
| DS-012 | YA EXISTE (`server/src/routes/webhooks.ts:49`) | Solo una cuenta vinculada puede ser dueña de un plan. Una transacción conserva siempre su primer dueño (`server/src/lib/planStore.ts:62`). | De acuerdo con los dos. |
| DS-013 | YA EXISTE (`server/src/lib/credits.ts:12-13`, `:291`) | Una sola bolsa «macros» por cuenta y `ON CONFLICT DO NOTHING`. Prueba en `server/test/cobro.test.ts:161`. | De acuerdo con los dos. Está entre los 21 que coinciden en los tres Top 50, pero ya está hecho. |
| DS-014 | YA EXISTE (`server/src/lib/credits.ts:27`, `server/test/cobro.test.ts:154`) | Una compra reembolsada no da bolsa, y sus créditos dejan de contar (`legal.ts:104`). | GPT pide una decisión explícita y DeepSeek la aceptó. La regla ya está publicada en `legal.ts:104` y no hace falta otra decisión. |
| DS-015 | YA EXISTE (`src/lib/access.ts:15-16`, `src/lib/__tests__/access.test.ts:46`) | Con dos compras sin anuncios solapadas, los anuncios no vuelven hasta que termina la última. | Retirada como duplicado de GPT-062. De acuerdo. |
| DS-016 | YA EXISTE (`src/lib/restoreFlow.ts:20-26` frente a `src/lib/purchases.ts:237`) | El respaldo local y la restauración de compras son módulos distintos. | Retirada como duplicado de GEM-065. De acuerdo. |
| DS-017 | YA EXISTE (`server/test/cobro.test.ts:198`) | Una segunda cuenta que lista la misma transacción no ve la compra. | De acuerdo con GPT: con datos sintéticos, nunca reales. |
| DS-018 | YA EXISTE (`src/lib/planSync.ts:123`, `src/lib/__tests__/access.test.ts:31-34`) | `payment_pending`, `paid` y `form_pending` no están en `ACCESS_STATES`. Un plan sin entregar no da nada. Suposición, no verificada en el código: RevenueCat solo lista transacciones completadas. | De acuerdo con GPT en añadir el caso de pago cancelado y luego confirmado, como prueba. |
| DS-019 | YA EXISTE (`coach-app/src/renderer/app.ts:1039-1048`, migración 0023 líneas 15-28) | Compras por cliente, solo de lectura, con la marca de reembolso y sin recibos. | De acuerdo con GPT. Ya está hecho. |
| DS-020 | YA EXISTE (migración 0023 líneas 10-13) | Renovar es volver a comprar (`renewal_of`). El catálogo no tiene suscripciones automáticas y los textos no prometen renovación. | De acuerdo con los dos. La cuenta atrás de la renovación está en curso y no debe decir «automática». |
| DS-021 | YA EXISTE (`server/migrations/0013_plans.sql:6-9`, `server/src/lib/revenuecat.ts:438`) | `purchase_key` es único por transacción y `revenuecat_events` evita procesar dos veces el mismo evento (`webhooks.ts:21-22`). | Retirada como duplicado de GPT-064. De acuerdo. |
| DS-022 | MODIFICAR | Los servicios y los créditos ya dependen del servidor (hallazgo 6). Las herramientas dependen del SDK de RevenueCat en el teléfono (`src/lib/purchases.ts:48`), y eso es aceptable porque solo abren funciones locales. **Cómo:** documentar esa frontera de confianza y no revocar sin red lo que ya se verificó. | De acuerdo con GPT. Gemini lo dio por bueno sin ver la excepción de las herramientas. |
| DS-023 | YA EXISTE (`server/src/pages/legal.ts:77`) | El diario nunca sale del teléfono y las compras viven en el servidor y RevenueCat. Son dominios separados por diseño. | De acuerdo con GPT. |
| DS-024 | EN CONTRA | El diario no se sincroniza con ningún servidor, así que no hay conflictos que resolver. Importar un respaldo ya guarda una copia para deshacer (`src/lib/restoreFlow.ts:20-26`). Las marcas del plan usan el orden del servidor (`server/migrations/0013_plans.sql:40-52`). La tabla de rutas del servidor (`server/src/index.ts:143-199`) no tiene ningún endpoint del diario. | GPT pidió versión por campo y DeepSeek aceptó, pero la premisa no existe en el código. Sería construir una sincronización que nadie decidió. |
| DS-025 | YA EXISTE (`src/lib/planSync.ts:118`, `:122-127`) | El `validUntil` firmado más `effectiveNow`: un servicio vencido no abre sin red, aunque se atrase el reloj. | De acuerdo con GPT en no bloquear lo ya descargado. El código solo limita el acceso al servicio, no los archivos. |
| DS-026 | A FAVOR | No hay registro de acciones de la Central (hallazgo 2). **Cómo:** una tabla nueva solo de inserción (servicio, acción, de qué estado a cuál, cuándo y, cuando haya claves por coach, quién), escrita en la misma operación que el cambio. | DeepSeek la retiró como duplicado de GPT-060. La mantengo con este ID porque está verificada contra el código. Gemini A FAVOR. |
| DS-027 | YA EXISTE (`coach-app/src/renderer/app.ts:928`, `:1076`, `coach-app/src/core.ts:142`) | «Mostrar compras de prueba» está apagado por defecto y el cupo semanal no cuenta el sandbox (`server/src/routes/intake.ts:317`). | Retirada como duplicado de GPT-058. De acuerdo. |
| DS-028 | YA EXISTE (`server/test/cobro.test.ts:211`, `server/src/pages/legal.ts:79`) | Un reembolso conserva el historial, y el plan reembolsado no se oculta al cliente (`server/src/routes/chat.ts:488`). `/v1/chat/plans` no exige poder usar el chat (`server/src/routes/chat.ts:500-503`), así que el plan sigue a la vista aunque el reembolso cierre el chat. El hueco de la exportación (sin historial de planes) va en DS-085. | De acuerdo con GPT. |
| DS-029 | EN CONTRA | Los feriados sí cuentan (decisión fija). El código lo fija y prohíbe un calendario: «*Do not add a holiday calendar here*» (`src/lib/refunds.ts:75-79`, `planDelivery.test.ts:46`). Un calendario configurable solo serviría para saltar feriados, al revés de la decisión. | De acuerdo con GPT. Gemini lo aprobó sin ver que choca con la decisión. |
| DS-030 | YA EXISTE (`src/lib/planDelivery.ts:28-51`, `src/lib/planSync.ts:127`) | La hora límite, el plazo de entrega y la vigencia firmada son cálculos distintos. La Central muestra el plazo (`coach-app/src/todoPlans.ts:247-254`). | De acuerdo con GPT. |
| DS-031 | DUPLICADO DE GPT-068 | Igual que GPT-068. Además, `legal.ts:126` ya está desfasado (ver DS-033). | De acuerdo con GPT. DeepSeek la retiró. |
| DS-032 | DUPLICADO DE GEM-070 | El diario y las fotos quedan fuera de la copia de iCloud (`src/lib/backupExclusion.ts:2-6`) y WhatsApp es opcional (`legal.ts:86`). Los textos deben reflejar exactamente eso. | De acuerdo con GPT. DeepSeek la retiró. |
| DS-033 | MODIFICAR | La ruta ya existe (`server/src/routes/account.ts:300-325`, «Borrar todos mis datos de este teléfono»). **Cómo:** corregir `server/src/pages/legal.ts:126` y su versión en inglés, que todavía mandan escribir por WhatsApp. | De acuerdo con GPT: probar cuentas gratis y de pago sin pedir recibo. Ninguno de los dos vio el texto legal desfasado. |
| DS-034 | YA EXISTE (`server/src/lib/appleRevoke.ts:5`) | La revocación de Apple está marcada «A VERIFICAR» y ningún texto la promete (`legal.ts:77` solo explica cómo retirarla en el iPhone). | De acuerdo con GPT: falta la prueba con la clave real de Apple. Los textos ya cumplen. |
| DS-035 | YA EXISTE (`server/src/routes/chat.ts:450-462`) | Los avisos dicen «X te respondió», «Tu plan se actualizó» o «Hay novedades sobre tu plan», sin contenido. Los consejos del reto a las 8:00 («Día N de tu reto») están aprobados por Marcos: el «ni plan» de DeepSeek sería demasiado estricto. | DeepSeek la retiró como duplicado de GPT-050. De acuerdo. El consejo del día, en curso, debe seguir sin datos clínicos. |
| DS-036 | MODIFICAR | **Cómo:** inventariar cada imagen (foto de IA: se envía y el servidor no la guarda, `legal.ts:67`; foto de progreso: local; foto del chequeo: cifrada, 90 días, `legal.ts:92`) y declararlas en las fichas de privacidad según su destino real. | De acuerdo con GPT. |
| DS-037 | A FAVOR | En el código ya están el ATT (`app.config.ts:224-228`), los anuncios no personalizados sin permiso (`src/lib/ads.ts:60`, `src/components/AdBanner.tsx:31`). Falta la declaración en las consolas. Va en la lista previa a publicar. | De acuerdo con GPT y Gemini. |
| DS-038 | MODIFICAR | El chat, los PDF y las fotos del chequeo tienen plazo (`server/src/lib/usage.ts:102-108`, `legal.ts:107`). `plan_intakes`, el formulario de salud, no lo tiene: solo se borra con el plan o la cuenta. **Cómo:** fijar un plazo después de terminar el servicio, compatible con la renovación que reutiliza el formulario (`server/src/lib/planStore.ts:105`). | DeepSeek la retiró como duplicado de GPT-082. La mantengo porque el hueco es concreto y está verificado. |
| DS-039 | MODIFICAR | Real (hallazgo 1). **Cómo:** una clave de firma por coach en la Central y un filtro en el servidor por `plan_services.coach`, con Marcos como administrador. Para separar también lo cifrado de punta a punta harían falta claves de caja por coach, y eso es un cambio de diseño. Necesita el sí de Marcos sobre el alcance. | De acuerdo con GPT en verificar la asignación en el servidor. Gemini lo aprobó sin ver que hoy no existe. |
| DS-040 | YA EXISTE (`src/lib/planService.ts:25-26`, `legal.ts:79`) | `refunded` y `deleted` son estados distintos, y borrar datos no equivale a reembolsar. | De acuerdo con GPT. |
| DS-041 | YA EXISTE (`src/lib/planDelivery.ts:6-7`) | El plazo cuenta desde `plan_intakes.created_at` (pago hecho y formulario enviado completo), y un formulario corregido no lo mueve. | Retirada como duplicado de GPT-035. De acuerdo. |
| DS-042 | YA EXISTE (`src/lib/planDelivery.ts:29-40`) | Las 18:00 RD están implementadas y probadas. Ojo: pasa al día *natural*, no al laborable (hallazgo 7). Confirmar con Marcos el viernes por la noche y el domingo. | De acuerdo con GPT: hay que confirmar el sábado y el domingo. La prueba del fin de semana ya fija el comportamiento. |
| DS-043 | MODIFICAR | Antes de pagar no se conoce el final: el plan empieza en el día 1 que elige el cliente (`src/i18n/es.ts:980`). **Cómo:** antes de pagar, mostrar la duración («1 mes (4 semanas)») y el plazo de entrega; la fecha final, al activar. | De acuerdo con GPT. DeepSeek aceptó. |
| DS-044 | MODIFICAR | El texto «Ajuste completo del plan cada 28 días» ya existe (`src/i18n/es.ts:3006`). **Cómo:** sin ajuste intermedio en 1 mes, día 28 en 2 meses, días 28 y 56 en 3 meses. El día 84 es el final, no un ajuste. | De acuerdo con GPT: el 84 no es un ajuste. DeepSeek aceptó. |
| DS-045 | MODIFICAR | El código ya cuenta 1 mes = 4 semanas = 28 días (`src/lib/serviceCatalog.ts:22`, `:170-176`, «1 mes (4 semanas)»). `ESTADO-CLAUDE.md` todavía lo lista como pregunta a Marcos. **Cómo:** que Marcos confirme y mostrar siempre «(4 semanas)». No se bloquea el trabajo. | De acuerdo con GPT. |
| DS-046 | YA EXISTE (`src/lib/intakeDraft.ts:1-16`) | El borrador del formulario se guarda en almacenamiento seguro y se borra al enviarlo. | De acuerdo con GPT en no confundir el borrador con conceder el servicio, y el código no lo hace. |
| DS-047 | MODIFICAR | El plan se puede recuperar (`/v1/chat/plans`, `plan-file`, `plan-versions`: `server/src/index.ts:153-156`), pero el PDF se borra a los 90 días (hallazgo 4). **Cómo:** conservar el PDF del plan mientras el servicio está activo, más los 30 días de chat, y ajustar `legal.ts:90`. | GPT A FAVOR (reinstalar y descargar). Ninguno de los dos vio el borrado a los 90 días. |
| DS-048 | YA EXISTE (`server/src/routes/plans.ts:214-222`, `server/src/lib/plans.ts:37`, `legal.ts:238`) | La pausa está implementada (una vez, hasta 14 días) y publicada en los términos. | En contra de GPT: no hay que probar que falta, porque existe y está prometida. Gemini tampoco lo vio. |
| DS-049 | YA EXISTE | Retos de 28 días con semana 4 en la candidata (`src/i18n/es.ts:2960`, `src/lib/guideExample.ts:328`). | Retirada como duplicado de GPT-040. De acuerdo. |
| DS-050 | YA EXISTE (`src/lib/plans.ts:32`) | 128/242/280 solo en vista previa. Ningún texto de la app dice «15 %». La pantalla de compra está en curso. | De acuerdo con GPT. Gemini habla de «aplicar el 15 %», que ya no aplica. |
| DS-051 | YA EXISTE (`server/src/lib/chat.ts:136-151`) | `kind='plan'` incluye Solo rutina y Solo dieta. Un reembolso cierra el chat y hay 30 días de gracia. | De acuerdo con GPT en no cerrar la lectura de lo conservado: el teléfono guarda su copia (`legal.ts:90`). |
| DS-052 | YA EXISTE (`server/src/lib/usage.ts:102-104`, `legal.ts:90`, `:107`) | Texto 12 meses y audio 90 días, ya publicados. Siguen pendientes de validar con el abogado (comentario en `usage.ts:102`). | De acuerdo con los dos. |
| DS-053 | YA EXISTE (`src/config.ts:168`, `server/src/env.ts:232`) | El chat está apagado en la versión de tienda y en el servidor sin `CHAT_ENABLED`. | De acuerdo con GPT. |
| DS-054 | YA EXISTE (`server/src/routes/chat.ts:450-462`) | Igual que DS-035. | Retirada. De acuerdo. |
| DS-055 | YA EXISTE (`coach-app/src/renderer/app.ts:1039-1048`) | La misma vista que DS-019, ya hecha. | Retirada. De acuerdo. |
| DS-056 | YA EXISTE (`coach-app/src/todoPlans.ts:257-260`) | `byUrgency` pone primero el plazo más antiguo. | Retirada como duplicado de GPT-052. De acuerdo. |
| DS-057 | YA EXISTE (`coach-app/src/todoPlans.ts:46-49`, `src/lib/serviceCatalog.ts:170`) | «Plan Glúteos · 2 meses (8 semanas)», «Solo dieta…». | De acuerdo con GPT. |
| DS-058 | MODIFICAR | Real (hallazgo 3). **Cómo:** añadir un grupo o aviso «Reembolsado» en la Central para los planes, y avisar si había un borrador abierto. El servidor aplica el reembolso con el webhook (`webhooks.ts:14-19`). | De acuerdo con GPT en «cuando llegue la señal», sin exigir «al instante». |
| DS-059 | DUPLICADO DE DS-026 | La misma auditoría de cambios. | Retirada. De acuerdo. |
| DS-060 | YA EXISTE (`coach-app/src/renderer/app.ts:928`, `:1076`) | La misma separación de pruebas que DS-027, ya hecha. | Retirada. De acuerdo. |
| DS-061 | YA EXISTE (`src/app/food.tsx:52`, `:245-248`) | Punto 70: después de añadir, vuelve a la búsqueda con «Añadir otro» o «Listo», que lleva a Hoy con Deshacer. | De acuerdo con GPT y Gemini en medir el bucle en el ZTE. No hay que reconstruirlo. |
| DS-062 | YA EXISTE (`src/app/add.tsx:430`, `src/app/food.tsx:478`, `src/app/plate.tsx:85`) | Hay selector de comida en la búsqueda, en el alimento y en el plato. | De acuerdo con GPT: no imponer un recuerdo de 2 horas. |
| DS-063 | YA EXISTE (`src/app/add.tsx:517`, `:557`) | Los combos van dentro de `ListHeaderComponent` y se desplazan con letra grande (`45f8a3a1`, `addScroll.test.tsx`). | De acuerdo con GPT y Gemini: falta la prueba física. |
| DS-064 | EN CONTRA | Ya existen el bucle «Añadir otro» (`src/app/food.tsx:245`), los combos de un toque (`src/app/add.tsx:496`), «Repetir ayer» y copiar comida. Otro modo de multiselección añade complejidad a la pantalla que se acaba de arreglar para letra grande. Revisarlo solo si la medición del ZTE da más de 8 toques. | En contra de GPT y Gemini (A FAVOR): no midieron lo que ya hay. |
| DS-065 | YA EXISTE (`src/data/defaultPortions.ts:1-7`, `:46`) | Punto 78: cerveza a 12 fl oz o 1 lata, guineo a «1 banana», pizza por porción. Una prueba compara cada valor con la base de datos. | De acuerdo con GPT en no asumir que todas las porciones vienen de USDA. Ya se hizo alimento por alimento. |
| DS-066 | YA EXISTE (`src/lib/__tests__/dominicanSearch.test.ts:12-14`) | «habichuela» encuentra primero las guisadas, y «habichuelas con dulce» el postre. | De acuerdo con GPT. |
| DS-067 | YA EXISTE (`src/data/foodMeals.ts:3-8`, `src/lib/suggest.ts:102`) | Punto 81: el desayuno solo propone desayunos, sin bloquear nada. | De acuerdo con GPT: sin filtro forzado, y así está. |
| DS-068 | YA EXISTE (`src/components/macros/macrosDraftDisplay.ts:16-28`, `src/lib/units.ts:16-20`) | Lo mostrado se redondea a 0,1 y el valor guardado no se toca. | De acuerdo con GPT. |
| DS-069 | YA EXISTE (`src/components/macros/UseAsGoal.tsx:17`, `:59-73`) | Punto 74: «Usar como mi meta diaria», con confirmación y Deshacer. | De acuerdo con GPT. |
| DS-070 | MODIFICAR | No hay total del día en la búsqueda (`add.tsx`). **Cómo:** una línea «consumido / meta» dentro del encabezado que se desplaza, nunca fija, y oculta con «ocultar números». | De acuerdo con GPT: una barra fija reabriría el fallo del 45. |
| DS-071 | MODIFICAR | Los candados de pago dentro de Macros Avanzada están en curso. **Cómo:** que la prueba de regresión exija que ninguna pantalla bloqueada quede sin una acción posible. | De acuerdo con GPT: prueba, no paquete nuevo. |
| DS-072 | A FAVOR | Verificado: Macros dice «Sedentaria / Suave / Media / Alta / Muy alta» (`src/i18n/es.ts:46-55`) y el onboarding «Sedentario / Ligero / Moderado / Activo / Muy activo» (`src/i18n/es.ts:433-439`). Unificar los textos sin tocar los factores. | De acuerdo con GPT. |
| DS-073 | MODIFICAR | La tarjeta «Sin color: …» (`src/i18n/es.ts:1866-1872`) da motivos útiles. **Cómo:** convertirla en una línea breve, no en una tarjeta de color vacía. | Coincide con el A FAVOR de GPT con «estado breve». |
| DS-074 | A FAVOR | Verificado: `TuDiaCard.tsx:220` y `:267` usan «50%», mientras que `charts.tsx:484` usa «3 %» con espacio duro. Un solo formateador ES/EN. | De acuerdo con GPT. |
| DS-075 | CHOCA CON DECISIÓN | «Rutina stays free and uncapped» (`src/lib/serviceCatalog.ts:95`) mientras no existan los programas. El único límite es técnico: `ROUTINE_LIMITS.routines` = 30 (`src/lib/routines.ts:16-17`), no un tope de 3 rutinas gratis. | De acuerdo con GPT y con la retirada de DeepSeek. Gemini A FAVOR, por error. |
| DS-076 | CHOCA CON DECISIÓN | Presupone el tope de DS-075. | Igual. |
| DS-077 | CHOCA CON DECISIÓN | Presupone el tope de DS-075. | Igual. |
| DS-078 | YA EXISTE (`src/lib/supplementsTaking.ts:27-31`, `:76-79`) | Una sustancia de riesgo se puede quitar de la lista, nunca añadir. | Retirada como duplicado de GPT-023. De acuerdo. |
| DS-079 | YA EXISTE (`src/app/supplement.tsx:52-69`) | `RiskCard` es lo primero debajo del título, con la nota antidopaje. | De acuerdo con GPT: sin bloque fijo, y así está. |
| DS-080 | YA EXISTE (`src/lib/supplements.ts:596-597`) | Las fuentes solo llevan nombre y URL, y el tipo «fabricante» apunta a la etiqueta del NIH (DSLD), no a una tienda. No hay enlaces de compra. | De acuerdo con GPT. |
| DS-081 | DUPLICADO DE GPT-027 | El campo `checkedAt` ya existe y se valida (`src/lib/supplements.ts:126`, `:598`), pero no se rellena ni se muestra. | Retirada. De acuerdo con GPT: no poner fecha por un intento fallido. |
| DS-082 | YA EXISTE (`src/lib/supplements.ts:741-752`, `src/data/supplements/batch-01.json:454`) | Hay `SEARCH_SYNONYMS` y `aka` («ácido ascórbico» encuentra la vitamina C). | De acuerdo con GPT. |
| DS-083 | YA EXISTE (`src/lib/supplements.ts:235`, `src/lib/supplementWording.ts:16`, `:121`) | Solo se muestran «fuerte» y «moderada», con un detector de frases negativas. | Retirada como duplicado de GPT-026. De acuerdo. |
| DS-084 | YA EXISTE (`src/app/(tabs)/progress.tsx:58-59`) | El candado depende de `access.macrosAdvanced`, no de escalones. | De acuerdo con GPT. |
| DS-085 | MODIFICAR | La exportación existe y es gratis, pero deja fuera las fotos de progreso y el historial de planes (`src/i18n/es.ts:1402`). **Cómo:** fotos opcionales con vista previa, y un resumen del historial de planes. | De acuerdo con GPT. |
| DS-086 | YA EXISTE (`legal.ts:67`, `:92`) | La foto de IA no se guarda en el servidor, la foto de progreso es local y la del chequeo va cifrada 90 días. Destinos y plazos separados. | De acuerdo con GPT. |
| DS-087 | MODIFICAR | Hoy combina `TuDiaCard`, `NutritionCard` y «Tus comidas» (`src/app/(tabs)/today.tsx:15-17`, `:384`). **Cómo:** comparar recorridos en el encargo 46 antes de quitar nada. | De acuerdo con GPT. |
| DS-088 | YA EXISTE (`src/lib/bottomTabs.ts:2`) | «Registrar» (`log`) es una pestaña directa de «5 + Más». | De acuerdo con GPT: no duplicar el botón. |
| DS-089 | MODIFICAR | El borrador del plato se guarda (`src/store/plateDraft.ts:3-4`) y el del formulario también (`intakeDraft.ts`). **Cómo:** extenderlo solo a la receta o al alimento propio si se pierden al navegar. | De acuerdo con GPT, incluido el cambio de perfil. |
| DS-090 | YA EXISTE (`src/app/add.tsx:517`, `:557`, commit `45f8a3a1`) | Toda la pantalla se desplaza con cualquier tamaño de letra. Falta la prueba física en el ZTE. | De acuerdo con GPT y Gemini: unificarlo con el control de GPT-001. |
| DS-091 | DUPLICADO DE GPT-083 | TalkBack manual en toda la app. | De acuerdo con los dos. |
| DS-092 | DUPLICADO DE GPT-085 | Letra muy grande en toda la app. | De acuerdo con los dos. |
| DS-093 | DUPLICADO DE GPT-088 | Medidas de memoria y arranque en el ZTE. | De acuerdo con los dos. |
| DS-094 | YA EXISTE (`src/app/supplements.tsx:372-386`) | `FlatList` virtualizada, `initialNumToRender` 12 y `ScreenImage` con `resizeMethod`. | De acuerdo con GPT: medir el primer toque. |
| DS-095 | YA EXISTE (`src/app/supplements.tsx:383-386`, `src/components/ListScreen.tsx:21-22`) | `windowSize`, `removeClippedSubviews` y el alivio de memoria nativo de la candidata 11. | De acuerdo con GPT: presupuesto por dispositivo, no un número fijo. |
| DS-096 | YA EXISTE (`src/i18n/es.ts:864`, `:3005`, `src/lib/planDelivery.ts:16-19`) | L–V 9–18, sábado 9–12 y domingo libre, en un solo lugar. | De acuerdo con GPT: queda como prueba transversal. |
| DS-097 | DUPLICADO DE GPT-098 | `legal.ts:239` ya dice que no se garantizan resultados. | Retirada. De acuerdo. |
| DS-098 | MODIFICAR | **Cómo:** que el control editorial respete versiones y no reabra textos ya aprobados en rondas anteriores. | De acuerdo con GPT. |
| DS-099 | DUPLICADO DE GPT-093 | Trazabilidad de fotos por ID. | De acuerdo con GPT. |
| DS-100 | MODIFICAR | Las pruebas sintéticas ya existen (`server/test/cobro.test.ts:120-366`, `src/lib/__tests__/access.test.ts`). **Cómo:** una matriz que diga qué no prueban: tienda real, binario firmado, ZTE y TalkBack. | De acuerdo con GPT. |

## Conteo por veredicto

| Veredicto | Cuántos |
|---|---|
| YA EXISTE | 61 |
| MODIFICAR | 19 |
| DUPLICADO DE | 9 |
| A FAVOR | 5 |
| CHOCA CON DECISIÓN | 3 |
| EN CONTRA | 3 |
| **Total** | **100** |

**Sobre las auditorías previas:**
- **ChatGPT:** acertó en casi todas las objeciones de fondo: el 84 no es un ajuste, no hay calendario de feriados, el tope de Rutina choca con la decisión y no hace falta una barra fija.
  - Falló en DS-048: la pausa existe y está prometida.
  - No vio cuatro huecos reales: el control de acceso por coach, el reembolso invisible en la Central, el PDF de 90 días y el texto legal desfasado.
- **Gemini:** aprobó casi todo sin contrastarlo con el código, incluidos los tres topes de Rutina que chocan con la decisión y el calendario de feriados.
- **DeepSeek:** sus retiradas de R2-A son correctas, salvo DS-026 y DS-038. Las mantengo porque el hueco está verificado en el código, no porque otra propuesta lo cubra.

## Top 20 de DeepSeek según Claude

**Criterio:** valor para el lanzamiento por riesgo que evita y trabajo pendiente real. Las propuestas ya resueltas solo entran si todavía falta una prueba que bloquee el lanzamiento.

1. **DS-039:** control de acceso por coach. Hoy las dos comparten una sola clave y Génesis ve todos los datos de salud. Necesita el sí de Marcos sobre el alcance.
2. **DS-026:** registro, solo de inserción, de las acciones de la Central (entregar, no viable, cupo y coach asignado).
3. **DS-090:** prueba física en el ZTE del arreglo de «Registrar comida» (`45f8a3a1`), con letra muy grande. Es el control del encargo 46.
4. **DS-058:** que un plan reembolsado se vea en la Central en lugar de desaparecer.
5. **DS-047:** conservar el PDF del plan mientras dura el servicio, más el periodo de chat, no 90 días fijos.
6. **DS-033:** corregir `legal.ts:126`: el borrado de un teléfono gratis ya está en la app.
7. **DS-009:** decidir el tipo de tienda de los 10 SKUs de planes antes de crearlos, porque no se puede cambiar.
8. **DS-045:** que Marcos confirme 1 mes = 4 semanas, como el código ya asume, y mostrar «(4 semanas)».
9. **DS-044:** hitos de ajuste correctos (28 en 2 meses; 28 y 56 en 3 meses; ninguno en 1 mes).
10. **DS-042:** que Marcos confirme el borde de la hora límite: viernes por la noche y domingo, día natural o laborable.
11. **DS-038:** plazo de conservación del formulario de salud (`plan_intakes`) después del servicio.
12. **DS-022:** documentar la frontera de confianza: herramientas en el SDK, servicios y créditos en el servidor, sin revocar nada sin red.
13. **DS-100:** matriz sintética que diga explícitamente qué no prueba.
14. **DS-037:** declarar en las consolas el ATT y los anuncios no personalizados, como ya están en el código.
15. **DS-036:** inventario de fotos por destino para las fichas de privacidad.
16. **DS-072:** un solo vocabulario de actividad entre el onboarding y Macros.
17. **DS-074:** un solo formato de porcentaje (TuDiaCard frente a charts).
18. **DS-085:** exportación con fotos de progreso opcionales y el historial de planes.
19. **DS-070:** total del día en Registrar, como línea desplazable y nunca fija.
20. **DS-006:** documento de fases de lanzamiento con marcha atrás, apoyado en los interruptores que ya existen.
