# Auditoría · Planes / Retos / Coach (worktree cand8): puntos 47 a 66

_No encontré la lista maestra de los puntos 1 a 26; los 27 a 46 son `AUDITORIA-SUPLEMENTOS.md` y el 22 es la auditoría de seguridad. El 66 continúa el 22._

Fecha: 7 dic 2026. Solo lectura: no edité, no hice commit ni push, no desplegué, no compré nada y no llamé al servidor de producción. Revisé `HEAD 62cc4cbf` de `/home/user/wt/cand8`: la app, el servidor (`server/`), la Central (`coach-app/`) y los documentos `FASE_B.md`, `FASE_C_PLAN_PERSONALIZADO.md`, `CHAT_PLANES_PDF.md`, `refunds.ts` y `legal.ts`. También leí el resumen de `AUDITORIA-SEGURIDAD-2026-12-07.md` y las políticas de Apple y Google en vigor, con fuentes al final.
Regla de lenguaje que sigue este documento: Marcos es «Coach de fitness y de transformación». Nunca se le presenta como médico ni nutricionista, y nada se promete ni se da por «garantizado».

---

## 1. Estado actual (lo que ya hace el código)

### Interruptores (todo apagado en tienda)
| Interruptor | Valor | Dónde |
|---|---|---|
| `FEATURES.plansPreview` (fase A: fichas de producto y requisitos con contenido de ejemplo, sin compra) | **encendido** en todas las versiones | `src/config.ts` (FEATURES) |
| `FEATURES.plansStore` (comprar y sincronizar) | `false` | `src/config.ts:135` |
| `FEATURES.chat` (chat cifrado, «Mi plan», chequeo) | solo con `EXPO_PUBLIC_PLANS_PREVIEW=1`, es decir, en el perfil `preview` | `src/config.ts:142`, `eas.json` |
| `PLANS_ENABLED`, `CHAT_ENABLED`, `COACH_APP_PUBLIC_KEY`, `COACH_BOX_KEY` | `"false"`, `"false"`, `""`, `""` | `server/wrangler.jsonc:87-90` |
| `COACH_MESSAGES_ENABLED`, `COACH_CODES_ENABLED` | `"false"` | `server/wrangler.jsonc:77,81` |
| Fijar la llave del coach en la app (`EXPO_PUBLIC_COACH_BOX_KEY`) | sin valor en `eas.json`: cada instalación confía en la primera llave que ve | `src/config.ts:165` |

### El recorrido tal como está programado
1. **Catálogo.** La pestaña Planes (`src/app/(tabs)/plans.tsx`) muestra el reto de 21 días y el plan personalizado de 4/8/12/16 semanas. **Glúteos, «solo dieta» y «rutina mensual» salen como «Aún no se ofrece»** (`plans.tsx:81-83`), aunque Glúteos ya tiene IDs en la tienda y en el servidor (`server/src/lib/plans.ts:30-33`) y un precio de referencia (`src/lib/plans.ts:26`).
2. **Ficha del producto** (`plan-product.tsx`): qué incluye y qué no, devoluciones, precio de referencia y aviso del rol del coach.
3. **Requisitos antes de pagar** (`plan-eligibility.tsx`). Las respuestas se quedan en el teléfono. Solo se puede comprar si `plansStore`, y en los planes además `chat` (`:97`). Pide cuenta Apple/Google y guarda una compra «por confirmar» si el teléfono se cierra a mitad.
4. **Compra.** RevenueCat → tienda. El servidor nunca le cree al teléfono: lee `non_subscriptions` en RevenueCat (`server/src/lib/plans.ts:74`) y aplica la regla «una transacción, un servicio». Los reembolsos pasan el servicio a «reembolsado» (`planStore.ts:120`), **pero solo cuando el cliente sincroniza** (`/v1/plans/sync`). El webhook (`server/src/routes/webhooks.ts:44`) solo anota el evento y borra la caché: no aplica reembolsos ni registra compras. Productos: en Apple, suscripción no renovable; en Google, consumible.
5. **Estados** (`src/lib/planService.ts`). Un plan pasa por `form_pending → in_review → delivered → active ⇄ paused → finished`; además existen `not_viable`, `refunded` y `deleted`. Un reto pasa de `assigned` a `active`.
6. **Formulario de salud** (`src/app/intake.tsx`). Una pregunta por pantalla y la confirmación «Marcos no es médico ni nutricionista». Las respuestas se cifran (cf-box-v1) para Marcos y para el cliente; el servidor guarda una caja que no puede abrir (`server/src/routes/intake.ts:55-104`). El borrador ya está en SecureStore (F1 corregido). **Las preguntas son provisionales**: son 8, con un TODO (`intake.tsx:26`, `src/lib/intakeQuestions.ts:34`).
7. **Lo que recibe el coach.** En la Central, «Planes por hacer» (`coach-app/src/renderer/app.ts`, `todoPlans.ts`) agrupa los planes en Por preparar / Esperando formulario / Entregados / No viables, descifra el formulario y lo muestra en solo lectura.
8. **Preparar el plan.** Un editor de texto día por día: 4 comidas y la rutina, con líneas del tipo «Mangú — 1 taza» o «Sentadilla 4x12 descanso 60 s». Se convierte en `PlanContent v:2`, con un tope de 31 días (`src/lib/planContent.ts:25`). Si el nombre de un ejercicio está en la biblioteca, la app abre «Anotar series».
9. **Entrega.** «Enviar plan al cliente» llama a `plan-put` con `serviceId` y avisa por push. Después, «Entregar» llama a `service-status` con `delivered` y manda **un segundo** push. «No viable» devuelve el plan a la tienda para el reembolso.
10. **Cliente.** En la pestaña Coach, la tarjeta de estado (`coach.tsx:216-231`) lleva a «Mi plan» (`my-plan.tsx`), que muestra la dieta y la rutina en texto con «Anotar series». El PDF solo existe si Marcos lo prepara aparte y lo manda por el chat («Enviar PDF», cifrado en partes y guardado 90 días).
11. **Seguimiento.** Hay chat cifrado (texto, notas de voz y PDF) solo para quien tiene un plan (`server/src/lib/chat.ts:132-143`), con 30 días de gracia. «Enviar chequeo» semanal (`checkin.tsx`, `src/lib/checkin.ts`: ánimo, peso opcional, días anotados y tres textos) llega a la Central como tarjeta. La Central marca «Necesitan atención» (mensaje sin leer, o 7 días sin hablar: `clientCare.ts:10`). El asistente (Claude) redacta borradores, tiene una barrera para las «líneas rojas» y avisa de que el plan termina (`assistant.ts:117`). El push no lleva contenido.

### Huecos y errores encontrados
- **Error grave: un plan personalizado nunca puede empezar.** El servidor solo activa un plan si está en `delivered` (`planStore.ts:194`), pero la app solo llama a `plansActivate` desde `guide.tsx`, y `guide.tsx:153` rechaza todo lo que no sea un reto. «Mi plan» no tiene botón de «día 1», aunque la Central se lo promete a Marcos (`app.ts:958`). En consecuencia, el plan se queda en «entregado» para siempre: no tiene fecha de fin, la pausa prometida no se puede usar (`plansPause` no se usa en ninguna pantalla), el chat nunca se cierra y el aviso de «plan por terminar» del asistente nunca salta.
- **Una vez entregado, no hay revisiones en la Central.** El servidor sí acepta `plan-put` en `delivered/active/paused` (`chat.ts:405`), pero el panel dice «Este plan ya no se prepara desde aquí» (`app.ts:978`). Eso choca con lo que se vende: «Ajuste completo del plan cada 21 días» (`src/i18n/es.ts:2711`).
- **Un reembolso no llega a la Central hasta que el cliente abre la app.** `applyRefunds` solo corre dentro de `/v1/plans/sync` (`server/src/routes/plans.ts:139`) y el webhook no lo llama. Un plan reembolsado puede seguir en «Por preparar» y Marcos trabajaría en balde.
- **El borrador de Marcos se pierde si cierra la Central.** Solo vive en memoria (`todoDrafts = new Map`, `app.ts:853`).
- **Ni plantillas ni copia.** Cada plan empieza vacío, con un solo día y sin «copiar de otro cliente».
- **La rutina no se importa a «Mis rutinas».** Ni `personalRoutineStore` ni `routineStore` leen el plan. Tampoco se genera el PDF: no hay `printToPDF` en `coach-app`.
- **Las promesas de la ficha no coinciden con el código** (`es.ts:2707-2713`):
  - «Seguimiento por WhatsApp: responde todos los días», cuando el diseño es chat cifrado en la app y WhatsApp lleva datos de salud.
  - «Entrega de 24 a 48 horas», cuando la política dice 3 días laborables (`refunds.ts:26`) y un retraso da derecho a reembolso (`late`).
  - «Fotos si el plan las necesita», pero no hay forma de subir fotos.
- **El aviso de «plan listo» puede no llegar nunca.** El push solo se registra si la persona enciende el interruptor dentro del chat, y viene apagado (`src/lib/chatPush.ts:13-16`). Además, el servidor no guarda el correo.
- **Doble aviso, y un plan visible antes de entregarse.** Con «Enviar plan», el plan ya aparece en «Mi plan» mientras la tarjeta sigue diciendo «en revisión».
- **La Central no muestra el plazo.** La fila solo dice «comprado <fecha>» (`app.ts:907`): no cuenta horas desde el formulario ni avisa cuando se acerca el límite de 3 días laborables.
- **No hay recordatorio del chequeo semanal** ni fotos de progreso en el chequeo. El chequeo solo se envía con el chat encendido.
- **Hay productos de coaching que se pisan.** El nivel «Coach» de pago único (`comefeliz_coach`), «Coach mensual» (`comefeliz_coach_1m`, con códigos de oferta, resumen por WhatsApp: `legal.ts:83-86`) y «Plan personalizado» (fase C). No revisé `premium.tsx` ni `redeem.tsx` en detalle. Hay que decidir si Coach mensual es la renovación del plan o desaparece.
- **Privacidad.** La sección de planes de la política (`legal.ts:78`) no menciona el formulario de salud cifrado ni cuánto se guarda: busqué «formulario», «salud», «health» y «cuestionario», y solo aparece en la lista de borrado (`legal.ts:459`).
- **Seguridad pendiente** (resumen del 7 dic contrastado con los commits):
  - Corregidos: F1 (`5485cc10`), F2 (barrido de notas de voz) y F3 con la fijación de las claves de clientes en la Central (`93639bf8`). B1 está corregido en el código, pero falta fijar la llave del coach en `eas.json`.
  - Siguen abiertos: F4 (los datos autenticados no atan id, tipo e hilo); los fuses de Electron (comprobado: no aparecen en `coach-app`); «borrar todos mis datos» (no encontré nada en `src`). No comprobé el límite de las dos rutas públicas. F5 (matizar «el servidor no puede leer el chat» con el asistente) parece resuelto en la política (`legal.ts:89`), pero conviene revisar los textos de la app.
- **El sistema es de un solo coach.** Hay una sola `COACH_BOX_KEY`, un solo `keys.bin` y un solo `COACH_NAME`. Génesis no puede atender desde su propio equipo sin compartir la llave de Marcos.

---

## 2. Flujo recomendado tras el pago

| # | Momento | Qué ve el cliente | Qué hace Marcos en la Central | Plazo |
|---|---|---|---|---|
| 1 | Pago confirmado (RevenueCat → servidor `form_pending`) | Pantalla «¡Listo! Paso 1 de 3: tu formulario» con botón directo. Se pide permiso de notificaciones en ese momento («para avisarte cuando tu plan esté listo»). Correo opcional para el mismo aviso | Nada. Ve la fila en «Esperando formulario» | Inmediato |
| 2 | Formulario (10–15 min, se puede pausar y retomar) | Preguntas aprobadas por Marcos (paquete D), fotos opcionales de cuerpo y de su comida, preferencias (casa o gym, días disponibles, comida dominicana o no, alergias, presupuesto). Confirma el aviso «coach, no médico». Al enviar: «Recibido. Tu plan llega a más tardar el <fecha>» (3 días laborables, `refunds.ts:26`) | La fila pasa a «Por preparar», con una cuenta atrás (verde < 24 h, amarillo 24–48 h, rojo > 48 h) | Recordatorio a las 24 h y a las 72 h si no ha enviado el formulario |
| 3 | Revisión | Tarjeta «Marcos está preparando tu plan» y el chat abierto para dudas | Lee el formulario. Si hay banderas (embarazo, trastorno alimentario, lesión, menor de 18), escribe por el chat o marca «No viable». «No viable» **no avisa a la tienda**: el cliente recibe, por chat y en la tarjeta, los pasos para pedir la devolución (en iPhone solo él puede pedírsela a Apple; en Android Marcos puede devolver desde Play Console) | 0–24 h |
| 4 | Preparación | — | Abre una **plantilla** (secado, aumento, glúteos, mantenimiento; casa o gym) o «copiar de un cliente parecido», ajusta las porciones y los ejercicios, y el asistente propone un borrador de las notas. El borrador se guarda solo (cifrado en el PC) | 24–48 h |
| 5 | Entrega (**un solo botón**: «Entregar plan») | Push o correo sin contenido: «Tu plan está listo». En «Mi plan»: (a) la dieta por días, con «Lo comí» que pasa al diario; (b) **«Agregar mi rutina a Mis rutinas»**, que importa los días de rutina como rutinas propias con los ejercicios de la biblioteca; (c) **«Descargar PDF»**, una copia que la Central genera del mismo plan; (d) **«Empezar: día 1 hoy o mañana»** | Un clic: se sube el plan v:2, se genera y adjunta el PDF y el estado pasa a `delivered` | ≤ 72 h laborables (objetivo interno: 48 h) |
| 6 | Día 1 | Elige hoy o mañana: `active`, con contador «Semana 1 de 8». «Pausar (una vez, hasta 14 días)» queda visible | Ve «Activo · semana 1» | — |
| 7 | Revisiones | Primeras 72 h: «¿Algo no te encaja?», un ajuste menor gratis (cambiar un alimento o un ejercicio). Cada 3–4 semanas: «Plan v2» con aviso | Botón «Nueva versión» en planes entregados o activos (el servidor ya lo admite). Cada versión guarda la anterior y una nota de cambios | Ajuste menor ≤ 48 h; ajuste completo cada 21–28 días (que la ficha diga lo mismo) |
| 8 | Cierre | 7 días antes: «Tu plan termina el <fecha>. ¿Renovar?» (compra en la app). Al terminar: resumen (constancia y peso si lo compartió) y 30 días de chat | El asistente avisa del «plan por terminar» (ya existe; necesita `end_date`) | — |

Notas:
- Hay que **unificar el plazo**. Recomiendo prometer «hasta 3 días laborables» en la ficha (`es.ts:2712`) y trabajar con 48 h como objetivo interno. Así el reembolso por retraso (`late`) se usa poco.
- El PDF es **una copia**, no la fuente. Lo que vale es «Mi plan» en la app, porque se puede marcar y versionar. El PDF se guarda 90 días en el servidor y el cliente debe descargarlo.

---

## 3. Canal principal de comunicación

**Recomendación: el canal principal es el chat cifrado dentro de la app. WhatsApp queda como respaldo, solo para temas operativos, y el correo solo para avisos sin datos de salud.**

| Canal | Para qué | Por qué |
|---|---|---|
| **Chat en la app (principal)** | Formulario, chequeos, fotos, dudas del plan, PDF y notas de voz | Ya está construido, cifrado de extremo a extremo y atado a la compra (`chatEligible`). Marcos lo atiende desde la Central, con historial por cliente, tarjetas de chequeo y asistente. Los datos de salud no salen a terceros: el servidor no puede leerlos |
| WhatsApp (respaldo) | «No me llega el aviso», «no puedo entrar», devoluciones, cambio de teléfono o de llave | Es lo que el público dominicano usa, pero las fotos del cuerpo y el peso quedan en el teléfono personal de Marcos y en copias de seguridad de terceros. Hay que **quitar «Seguimiento por WhatsApp» de la ficha** (`es.ts:2710`) y mantener la nota «no mandes datos de salud». La línea de retos (`whatsappChallenges`) debe seguir sin aparecer en la app: hoy no aparece |
| Correo (avisos) | Plan listo, formulario pendiente, plan por terminar, devoluciones y soporte. **Nunca** datos de salud ni el contenido del plan | El recibo lo mandan Apple y Google, y la cuenta se recupera con Apple o Google. El correo solo sirve de respaldo cuando el push no llega |

Implicaciones del correo:
- Hoy el servidor **no guarda correos** (`legal.ts:76`). Añadirlo significa recoger un dato nuevo: opcional, con consentimiento explícito, guardado aparte del identificador de compras, borrado con la cuenta y declarado en la política, en la etiqueta de privacidad de Apple y en «Seguridad de los datos» de Google.
- Con «Ocultar mi correo» de Apple, hace falta registrar el dominio remitente en el relay privado de Apple.
- **Proveedor.** Lo más simple con Cloudflare es **Cloudflare Email Service (Email Sending)**: una vinculación nativa `env.EMAIL.send()` en el Worker, sin claves que gestionar. Está en beta pública desde el 16 abr 2026 y requiere Workers Paid ([changelog](https://developers.cloudflare.com/changelog/post/2026-04-16-email-sending-public-beta/), [blog](https://blog.cloudflare.com/email-for-agents)). Alternativas maduras, por `fetch` desde el Worker: Resend, Postmark o Amazon SES.
- Hace falta un **dominio propio** con SPF, DKIM y DMARC (por ejemplo `avisos@<dominio>`) en lugar de `marcos.feliz@gmail.com` para los envíos. El Gmail puede seguir como buzón de soporte, aunque conviene que el soporte también pase al dominio.

---

## 4. Pagos: ¿PayPal o solo compra dentro de la app?

### Qué dicen las reglas (las de Apple y Google, consultadas el 7 dic 2026; la página del Small Business Program no la abrí)
- **Apple 3.1.1:** para desbloquear contenido o funciones dentro de la app hay que usar la compra de la tienda. Fuera del escaparate de **EE. UU.**, la app no puede tener botones, enlaces ni llamadas a la acción hacia otros medios de pago. En EE. UU. esa prohibición ya no aplica. [Guidelines](https://developer.apple.com/app-store/review/guidelines/#in-app-purchase)
- **Apple 3.1.3(d), servicios de persona a persona:** se permite cobrar fuera de la tienda **solo** por servicios **en tiempo real** entre dos personas. El ejemplo de Apple incluye «fitness training». Los servicios de uno a pocos y de uno a muchos deben usar la compra de la tienda.
- **Apple 3.1.3(e):** los bienes o servicios **consumidos fuera de la app** deben cobrarse fuera. Un plan que se usa dentro de la app no entra aquí.
- **Apple 3.1.3(b), multiplataforma:** se puede dar acceso en la app a lo comprado en la web **si también se vende como compra dentro de la app**. Dentro de la app no se puede mencionar la web como vía de pago (salvo en EE. UU.).
- **Google Play, Payments:** lo digital que se usa en la app va con Google Play Billing. Los «servicios físicos» (transporte, gimnasio…) no deben usarlo. **No encontré ninguna regla de Google equivalente a la 3.1.3(d)** para coaching remoto: el coaching en línea no aparece en los ejemplos y es zona gris ([Payments policy](https://support.google.com/googleplay/android-developer/answer/9858738), [Understanding](https://support.google.com/googleplay/android-developer/answer/10281818)).
- **Google, facturación alternativa y enlaces externos:** solo en EE. UU., la UE/EEE y el Reino Unido, con más mercados anunciados sin fecha ([blog jun 2026](https://android-developers.googleblog.com/2026/06/play-expanded-billing.html)). **No hay constancia de que la República Dominicana sea elegible: sin verificar.**

### Comisiones
- **Apple:** 15 % con el Small Business Program, si se factura menos de 1 M USD al año ([programa](https://developer.apple.com/app-store/small-business-program/)); 30 % sin él.
- **Google, «resto de mercados» (entre ellos, la RD):** 15 % sobre el primer millón de USD al año.
- **Google en EE. UU., EEE y Reino Unido (desde el 30 jun 2026): sin verificar.** La tabla oficial ([112622](https://support.google.com/googleplay/android-developer/answer/112622)) muestra para compras únicas un 20 % (instalaciones nuevas) o un 25 % (existentes) más un 5 % de facturación, sin franja del 15 %. El [blog de jun 2026](https://android-developers.googleblog.com/2026/06/play-expanded-billing.html) habla de un 10 % sobre el primer millón. Hay que confirmarlo en Play Console. Para la RD sigue el 15 %.
- **Ejemplo:** un plan de 8 semanas a 285 USD (`src/lib/plans.ts:25`) deja unos 242 USD netos al 15 %.
- **Cobro web: sin verificar.** PayPal admite retiros a bancos dominicanos desde 2022 ([Diario Libre](https://www.diariolibre.com/usa/actualidad/2022/10/20/paypal-habilita-retiros-en-moneda-local-para-rd/2115805), [PayPal RD, retiros](https://www.paypal.com/do/webapps/mpp/business-support/withdrawals)). La comisión ronda el 4–5 % más divisa, según fuentes de terceros. **Stripe no parece admitir comerciantes con sede en la RD**: confirmarlo en su lista de países. Hay pasarelas locales (Azul, CardNET) que también habría que valorar.

### Recomendación
1. **Dentro de la app, solo la compra de la tienda.** Así lo construye RevenueCat: compras no renovables y consumibles, restaurar en otro teléfono, reembolsos por webhook, entornos sandbox y TestFlight, y una transacción, un servicio. Es la vía con **menos riesgo de rechazo**. El plan es contenido escrito que se usa en la app, con chat asíncrono: **no es «tiempo real»**, así que la 3.1.3(d) probablemente no lo cubre. Si se cobrara fuera desde la app, el riesgo de rechazo por 3.1.1 sería alto, igual que en Google.
2. **Fuera de la app (Instagram, WhatsApp de ventas, web):** se puede vender el mismo plan con PayPal, Stripe o una pasarela dominicana, sin comisión de tienda, **siempre que la app no lo mencione**. Para que ese cliente use la app hace falta una vía de «acceso a lo comprado en la web» que hoy no existe. Los códigos MF están apagados y la regla de la fase B es «nunca crear servicios sin RevenueCat». Con 3.1.3(b) se puede, si el plan también se vende dentro de la app. Lo más seguro es otorgarlo por la cuenta, con un servicio creado desde la Central para esa cuenta (un «grant» de RevenueCat probablemente no aparece en `non_subscriptions`: sin verificar), y **no con un código que se teclea** (3.1.1 prohíbe «license keys»). Antes de construirlo: consulta al abogado o pregunta a App Review.
3. **Videollamadas 1:1 en vivo** (por ejemplo, una evaluación inicial o el cierre de mes): son el único caso claro de 3.1.3(d) en Apple. Se pueden cobrar fuera, aparte del plan. En Google no hay regla explícita: tratarlo como venta fuera de la app, sin enlaces dentro.
4. **Clientes de EE. UU. en iPhone:** la guía permite botones y enlaces a otros medios de pago en el escaparate de EE. UU. Las condiciones de comisión de ese enlace **no las verifiqué**: siguen en litigio. Es opcional y para más adelante.
5. **Devoluciones:** las hace la tienda. En Apple solo el cliente las pide; Google admite reembolsos parciales desde Play Console. La política proporcional de `refunds.ts` encaja con Google; en Apple es una recomendación, no una garantía (y los textos ya lo dicen bien).

---

## 5. Seguimiento

### Ritmo recomendado
| Cuándo | Qué | Hoy |
|---|---|---|
| Día 1–3 | Mensaje de bienvenida y «¿todo claro?», más un ajuste menor | Hay chat. Faltan la plantilla de bienvenida y la activación del día 1 |
| Semanal (domingo o lunes) | **Chequeo**: ánimo, días anotados (automático), peso opcional, lo más difícil, de qué está orgulloso, una pregunta. **Opcional**: 2–3 fotos de progreso y medidas de cintura y cadera | El chequeo existe (`checkin.tsx`). Faltan fotos y medidas, y el recordatorio semanal |
| Tiempo de respuesta en el chat | Lunes a sábado, en ≤ 24 h. Domingo libre. Escrito en la ficha: «Marcos responde en menos de 24 h, de lunes a sábado» (no «todos los días») | «Necesitan atención» ya ordena por antigüedad. Falta un indicador de horas sin respuesta |
| Cada 3–4 semanas | Ajuste completo, como nueva versión del plan, a partir de los 3–4 últimos chequeos | El servidor lo admite; la Central no (punto 48) |
| 7 días antes del fin | Resumen y oferta de renovación (compra en la app) | Hay aviso del asistente, pero sin `end_date` (punto 47) |
| Fin + 30 días | Chat abierto para dudas, después se cierra | `CHAT_GRACE_DAYS = 30` |

### Automatizaciones que ahorran tiempo a Marcos (sin afirmaciones médicas)
- **Recordatorios locales en el teléfono del cliente:** chequeo semanal, formulario pendiente y «hoy es tu día 1». No necesitan el servidor.
- **Central, «Hoy»:** una sola lista con planes por preparar y su cuenta atrás, chequeos sin responder, clientes en silencio más de 7 días y planes que terminan.
- **El asistente redacta, Marcos aprueba:**
  - el resumen del chequeo (tendencia de días anotados, comentarios), sin interpretar salud;
  - un borrador de respuesta;
  - un borrador de la nueva versión del plan, partiendo de la plantilla y los chequeos, que Marcos edita;
  - nunca envía planes solo. La barrera de líneas rojas y la respuesta de crisis ya existen.
- **Respuestas guardadas** (ya existen) y **plantillas de plan** (faltan).
- **Push o correo sin contenido** para «plan listo» y «nueva versión».

---

## 6. Puntos de mejora 47 a 66

Formato: **N. Título** | tipo | prioridad | evidencia | qué hacer | quién | dependencias

**47. Activar el día 1, pausar y reanudar un plan personalizado** | Corregir | Alta (bloquea la venta) | `server/src/lib/planStore.ts:194` (solo se activa desde `delivered`); `src/app/guide.tsx:153` (solo retos); `my-plan.tsx` sin botón; `plansPause`/`plansResume` en `src/lib/api.ts:257-262` sin uso; la Central promete «puede activar el día 1» (`coach-app/src/renderer/app.ts:958`) | En «Mi plan» o en la tarjeta del plan: «Empezar hoy o mañana» con `plansActivate`, contador de semanas, «Pausar (1 vez, 14 días)» y «Reanudar». Probar que `finished` cierra el chat a los 30 días y que salta el aviso del asistente | Claude-código → PC-prueba | Ninguna (el servidor ya lo tiene)

_Nota a 47: el webhook de RevenueCat solo borra la caché (`server/src/routes/webhooks.ts:44`). Hay que hacer que un reembolso o una compra nueva llamen a `recordPurchases`/`ensureServices`/`applyRefunds` para esa cuenta, para que la Central vea el reembolso sin esperar a que el cliente sincronice (Claude-código, sin dependencias externas)._

**48. Nuevas versiones del plan después de entregarlo** | Agregar | Alta | `app.ts:978` («ya no se prepara desde aquí»); el servidor sí lo admite (`server/src/routes/chat.ts:405`); se vende «ajuste cada 21 días» (`src/i18n/es.ts:2711`) | En la Central, «Nueva versión» en planes entregados, activos o pausados: abre el editor con el plan actual, una nota de cambios y un aviso «tu plan se actualizó». En la app, historial de versiones | Claude-código → PC-prueba | 47

**49. Guardar el borrador del plan en la Central** | Corregir | Alta | `app.ts:853` (`todoDrafts = new Map`, solo en memoria) | Guardarlo cifrado en el PC (igual que `settings.bin`) con autoguardado, y avisar antes de cerrar si hay cambios | Claude-código → PC-prueba | —

**50. Plantillas de plan y «copiar de otro cliente»** | Agregar | Alta | `coach-app/src/todoPlans.ts` (`emptyDraft`: un día vacío) | Biblioteca local de plantillas (secado, aumento, glúteos, mantenimiento; casa o gym; 3–6 días) y «duplicar el plan de…». Marcos aprueba el contenido | Claude-código + ChatGPT-contenido (borradores) + Marcos-decisión (aprobar) | —

**51. Botón único «Entregar plan»** | Mejorar | Media | `app.ts:942-972`: «Enviar plan» manda push y deja el plan visible estando todavía en revisión; «Entregar» manda otro push | Un solo botón que sube el plan, adjunta el PDF y pasa a `delivered`, con un único aviso. «Guardar sin entregar» queda en local | Claude-código | 49

**52. La rutina del plan entra en «Mis rutinas»** | Agregar | Alta | `my-plan.tsx:95-108` solo lista ejercicios; `personalRoutineStore` y `routineStore` no leen el plan | Botón «Agregar a Mis rutinas»: convierte cada día con ejercicios en una rutina propia (los ejercicios de la biblioteca por id, los demás como texto), marcada «del plan de Marcos» y actualizable con cada versión | Claude-código → PC-prueba | 48

**53. PDF generado automáticamente desde el plan** | Agregar | Media | No hay `printToPDF` en `coach-app/src`; el PDF se envía a mano (`coach-app/src/main.ts:369`) | La Central genera el PDF con la marca Come Feliz, el aviso «coach, no médico ni nutricionista» y la fecha de versión, y lo manda por el canal cifrado al entregar. Aviso «descárgalo: se guarda 90 días» | Claude-código + ChatGPT-contenido (diseño del PDF) → PC-prueba | 51

**54. Que la ficha prometa lo que el código hace** | Corregir | Alta | `src/i18n/es.ts:2710` («Seguimiento por WhatsApp… todos los días»), `:2712` («24 a 48 horas») frente a `src/lib/refunds.ts:26` (3 días laborables), `:2713` (fotos, sin forma de subirlas); lo mismo en `en.ts` | Textos nuevos: «Chat privado con Marcos dentro de la app; responde en menos de 24 h, de lunes a sábado», «Tu plan, en hasta 3 días laborables después de tu formulario», «Ajuste cada 3–4 semanas». Sin «garantizado» | ChatGPT-contenido → Marcos-decisión | Decisión del 55

**55. Decidir el ritmo de servicio** | Agregar | Alta | Plazos y frecuencias repartidos entre `refunds.ts:26`, `es.ts:2711-2712`, `CHAT_GRACE_DAYS` (`server/src/lib/chat.ts:125`) | Marcos decide: plazo de entrega (recomendado: 3 días laborables, objetivo 48 h), horario de respuesta, frecuencia de ajuste (21 o 28 días), si los retos tienen chat y los días de gracia. Después, una sola constante por valor | Marcos-decisión → Claude-código | —

**56. Cuenta atrás de entrega y lista «Hoy» en la Central** | Agregar | Media | `app.ts:907` (solo «comprado <fecha>»); `clientCare.ts:10` (solo mensajes) | Horas desde el formulario, con colores (24/48/72 h laborables), orden por urgencia y un único panel «Hoy»: por preparar, chequeos sin responder, en silencio, por terminar | Claude-código → PC-prueba | Que el servidor dé `intakeAt` (`server/src/routes/intake.ts:127-147`)

**57. Aviso de «plan listo» que llegue siempre** | Corregir | Alta | `src/lib/chatPush.ts:13-16`: el push solo se registra si se enciende el interruptor del chat (apagado por defecto) | Pedir permiso de notificaciones justo después de pagar y de enviar el formulario, con su explicación. En la tarjeta de Coach, una insignia «nuevo». Respaldo: el correo opcional (58) | Claude-código → PC-prueba | —

**58. Correo transaccional opcional** | Agregar | Media | El servidor no guarda correos (`server/src/pages/legal.ts:76`); `CONTACT_EMAIL` es un Gmail (`wrangler.jsonc:84`) | Correo opcional con consentimiento, guardado aparte y borrado con la cuenta. Solo avisos (plan listo, formulario pendiente, plan por terminar), sin datos de salud. Enviado con Cloudflare Email Service (o Resend/Postmark) desde un dominio propio con SPF, DKIM y DMARC | Claude-código + Marcos-decisión | Dominio, Workers Paid, actualizar la política y las etiquetas de las tiendas, abogado

**59. Preguntas definitivas del formulario y fotos opcionales** | Corregir | Alta | `src/app/intake.tsx:26` (TODO), `src/lib/intakeQuestions.ts:17-24` (8 provisionales) | Cargar `formulario-salud.json` y `cuestionario-plan.json` (paquete D) aprobados. Fotos opcionales cifradas en partes (como el PDF), con banderas de «no viable» (embarazo, trastorno alimentario, menor de 18, lesión). No se piden diagnósticos ni medicamentos | ChatGPT-contenido → Marcos-decisión → Claude-código | Abogado (consentimiento de datos de salud)

**60. Recordatorio y fotos en el chequeo semanal** | Agregar | Media | `src/lib/checkin.ts:11-25` (sin fotos ni medidas); no hay recordatorio en `reminderPlan.ts` | Recordatorio local configurable (día y hora). Fotos y medidas opcionales en el chequeo, cifradas. En la Central, comparar semana a semana | Claude-código → PC-prueba | 59 (mismo canal de fotos)

**61. Encender Glúteos** | Agregar | Media | `src/app/(tabs)/plans.tsx:81` («Aún no se ofrece»); IDs ya hechos en `server/src/lib/plans.ts:30-33` y `src/config.ts:168`; precios en `src/lib/plans.ts:26`; `plan-product.tsx:30` solo arma `plan_N` | Ficha de Glúteos con 4/8/12/16 semanas, su plantilla de rutina (50) y su texto. Mismo flujo que el plan | Claude-código + ChatGPT-contenido + Marcos-decisión (precio y contenido) | Productos en App Store Connect, Play Console y RevenueCat

**62. Ordenar «Coach mensual» frente al «Plan personalizado»** | Mejorar | Media | `comefeliz_coach_1m` con códigos de oferta y resumen por WhatsApp (`src/config.ts`, `legal.ts:83-86`, `coach-send.tsx:120`) frente al plan con chat cifrado | Decidir si el Coach mensual pasa a ser la **renovación o el mantenimiento** después de un plan (con el chat cifrado) o se retira. Que el cliente vea un solo camino | Marcos-decisión → Claude-código | Tiendas (productos)

**63. Vender fuera de la app sin romper las reglas** | Agregar | Baja (fase 2) | `docs/FASE_B.md:44` (solo RevenueCat crea servicios); códigos MF apagados | Si Marcos vende por PayPal o Stripe en la web: dar el plan por cuenta (servicio creado desde la Central; el «grant» de RevenueCat está sin verificar), nunca con un código que se teclea. Ninguna mención en la app fuera de EE. UU. El plan sigue también en la compra de la app (3.1.3(b)). Las videollamadas 1:1 en vivo se pueden cobrar aparte (3.1.3(d)) | Marcos-decisión + Claude-código | Abogado, App Review, cuenta PayPal o Stripe

**64. Política de privacidad: formulario, fotos y versiones** | Corregir | Alta (antes de encender) | `server/src/pages/legal.ts:78` (la sección de planes no menciona el formulario cifrado), `:459` (solo en la lista de borrado) | Añadir: formulario y fotos de salud cifrados de extremo a extremo, plazo de conservación, quién los ve (Marcos y Génesis si se aprueba el 65), PDF y versiones, correo opcional (58). Actualizar la etiqueta de privacidad de Apple y «Seguridad de los datos» de Google | ChatGPT-contenido → Claude-código | Abogado

**65. Génesis como segunda coach** | Agregar | Media | Un solo `COACH_BOX_KEY` y un solo `COACH_NAME` (`server/wrangler.jsonc:90,92`); Central de un solo usuario (`keys.bin`) | Decidir: (a) Génesis usa la Central de Marcos en el mismo PC, sin cambios; o (b) varias coaches, con una llave por coach, asignación de clientes y cifrado para cada coach. Contarlo en la ficha y en la privacidad | Marcos-decisión → Claude-código (si b) | Afecta a 64 y a la seguridad (F4)

**66. Cerrar lo que queda de seguridad antes de encender (sigue el punto 22)** | Corregir | Alta | `eas.json` sin `EXPO_PUBLIC_COACH_BOX_KEY` (`src/config.ts:165`, B1); F4 sin datos autenticados atados al mensaje; sin fuses de Electron; sin «borrar todos mis datos»; dos rutas públicas sin límite (`AUDITORIA-SEGURIDAD-2026-12-07.md`; fuses y «borrar todo» comprobados como ausentes, los límites no) | Fijar la llave del coach en el perfil de producción. Atar id, tipo e hilo en los datos autenticados (app, servidor y Central a la vez). Activar los fuses. Añadir el botón «borrar todo» y los límites | Claude-código → PC-prueba | Llave definitiva de la Central, nueva versión de la app

---

## Orden sugerido para encender
1. Decisiones de Marcos: 55, 62, 65 y las preguntas del formulario (59).
2. Código: 47, 49, 51, 48, 52, 57, 56, 53, 60, 54, 64, 66.
3. Tiendas: crear los 10 productos en App Store Connect, Play Console y RevenueCat; Apple Small Business Program; etiquetas de privacidad.
4. Servidor: desplegar con `PLANS_ENABLED`, `CHAT_ENABLED` y las llaves. App: `plansStore = true` y llave del coach fijada.
5. Compras de prueba en sandbox y TestFlight, de principio a fin: pagar, formulario, plan, día 1, chequeo, nueva versión, fin.

## Fuentes
- Apple App Store Review Guidelines, 3.1.1, 3.1.3(b), (d), (e): https://developer.apple.com/app-store/review/guidelines/
- Apple Small Business Program (no la abrí; dato conocido): https://developer.apple.com/app-store/small-business-program/
- PayPal en la RD: https://www.paypal.com/do/webapps/mpp/business-support/withdrawals · https://www.diariolibre.com/usa/actualidad/2022/10/20/paypal-habilita-retiros-en-moneda-local-para-rd/2115805
- Google Play Payments policy: https://support.google.com/googleplay/android-developer/answer/9858738
- Understanding Google Play's Payments policy: https://support.google.com/googleplay/android-developer/answer/10281818
- Comisiones de servicio de Google Play: https://support.google.com/googleplay/android-developer/answer/112622
- Facturación ampliada de Google Play (jun 2026): https://android-developers.googleblog.com/2026/06/play-expanded-billing.html
- Cloudflare Email Sending, beta pública: https://developers.cloudflare.com/changelog/post/2026-04-16-email-sending-public-beta/ y https://blog.cloudflare.com/email-for-agents
