# Auditoría de documentos de Dot, entrega del 7 dic 2026 (rama `chatgpt/entrega-total`)

Solo lectura. Contrastado con: `src/config.ts` y `app.config.ts` (cand9), `server/src/pages/legal.ts`, `docs/PRIVACIDAD.md`, `docs/TIENDAS.md`, `server/src/lib/plans.ts`, `src/lib/planDelivery.ts`, `src/data/supplements/batch-*.json`, y las auditorías de planes, seguridad, suplementos y revisión C6. Medí longitudes con Python. Para el punto 58 abrí las páginas oficiales de Resend y Cloudflare el 7 dic 2026.

| Entrega | Veredicto |
|---|---|
| 19 · Ficha de tienda ES/EN | CORREGIR (menor) |
| 19 · Formularios Data safety / App Privacy | CORREGIR (mayor: no da respuestas, y trae un error y una desactualización) |
| 39 · Reparto 12 suplementos | CORREGIR (cambia 3 o 4 fichas) |
| 58 · Correo transaccional | ACEPTAR, con 3 añadidos |
| 59 · Formulario de revisión | CORREGIR |
| 62 · Orden Coach/Planes | CORREGIR (catálogo incompleto y entrega sin plazo) |

Ninguna entrega usa «médico» ni «nutricionista» para Marcos, ni «garantizado», ni promete resultados médicos. Los fallos están en datos, catálogo y declaraciones.

---

## 19a · `19-tienda/FICHA-TIENDA-ES-EN.md` → CORREGIR (menor)

**Verificado y correcto**
- Nombre ES 29 caracteres / 30 bytes (límite 30 caracteres).
- Subtítulo Apple 27 y 23.
- Play corta 77 ES y 56 EN (≤80).
- Promoción Apple 83 y 83 (≤170).
- Palabras clave 69 y 55 bytes (≤100).
- Descripciones muy por debajo de 4000.
- Mangú, moro de guandules y habichuelas rojas guisadas existen en `src/data/foods-latam.ts`.
- No anuncia chat, IA, planes ni suplementos. Esto es correcto: `plansStore:false`, `chat` solo en el perfil preview, `coachMessages:false`.
- Disclaimer «aproximados / no sustituye a un profesional»: correcto.

**Correcciones para pegar a Dot**
1. **Archivo `FICHA-TIENDA-ES-EN.md`, «Descripción (EN)», última frase del párrafo 2.** Dice «presents Marcos Feliz, a fitness and transformation coach». El título de la app en inglés es «Fitness and transformation coach» (`src/i18n/en.ts:1079`). Debe decir: «The Coach section presents Marcos Feliz, Fitness and Transformation Coach.» En ES ya está bien.
2. **«Campos internos», línea de capturas: «Génesis Vargas puede figurar como coach».** El apellido «Vargas» no aparece en ningún documento del repo. Quitarlo. Debe decir: «Génesis (apellido a confirmar por Marcos) puede figurar como coach…». Añadir: «Génesis es la pareja de Marcos y también coach que vende planes con él; el texto de tienda no debe describirla de otra forma. Pendiente la autorización de imagen».
3. **Mismo bloque, la regla «Contiene anuncios».** Debe ser obligatoria, no condicional. AdMob está en producción para el plan gratis (`app.config.ts`, `src/lib/ads.ts`). Debe decir: «Play: marcar “Contiene anuncios”. La ficha de Play lleva “Compras en la app” si el binario las incluye (RevenueCat: Básico/Plus/Coach, Coach 1 mes, fotos IA). Apple: declarar compras integradas y anuncios».
4. **Nuevo campo interno.** La ficha no dice nada de pagos ni de atención. Añadir: «Los pagos se hacen solo dentro de la app con Apple/Google. Si se menciona el horario (no en la descripción corta): Lun–Vie 9:00–18:00, Sáb 9:00–12:00, domingo cerrado (hora de RD); entrega de plan en 2 días laborables. No publicar estos plazos hasta que `plansStore` y `chat` estén encendidos en el binario de tienda».
5. **«Campos internos», «Confirmar territorios, edad y titular».** Concretar: «Edad mínima propuesta 18+ (la app ya dice “menores de 18: habla con tu pediatra”); el abogado debe confirmarla. Territorios: decidir si es solo RD; la revisión C6 ya lo pidió».
6. **Referencias.** Los tres enlaces están bien. Añadir la regla de Apple 1.4.1 y 5.1.1 sobre salud. Añadir la política de Google «Health Content and Services» (apps que dan información de salud no deben hacer afirmaciones no verificadas). Así queda sustentada la advertencia de no prometer resultados.

---

## 19b · `19-tienda/FORMULARIOS-PRIVACIDAD-GOOGLE-APPLE.md` → CORREGIR (mayor)

**Problema de fondo.** El documento no contiene respuestas. Es una lista de condicionales («sí propuesto, sujeto a verificar», «revaluar», «si se habilitan», «a verificar») que no se puede pegar en Play Console ni en App Store Connect. Marcos pidió respuestas y el repo ya las tiene en `docs/TIENDAS.md` (Google, líneas 262–290) y en `docs/PRIVACIDAD.md` (§2 y §3). Dot debe entregar una tabla cerrada para el binario que se envía.

**Alcance del binario (fijarlo en la cabecera).** `plansStore=false`, `chat` apagado, `coachMessages=false`. Primera versión de tienda: AdMob (plan gratis), RevenueCat y compras, foto con IA con consentimiento, Open Food Facts (OFF), cuenta vinculada opcional, Cloudflare. Si el chat y los planes salen encendidos, entregar **una segunda columna** (ver corrección 8).

**Correcciones**
1. **Sección «Google Play», primer punto.** Dice «¿Recopila o comparte datos? Sí para el escenario con AdMob y RevenueCat activos». Debe decir sin condicional: «Recopila: Sí. Comparte: Sí (AdMob). Cifrado en tránsito: Sí, todo viaja por HTTPS. El usuario puede pedir eliminar sus datos: Sí». «Sin certificación ni revisión independiente» sí se mantiene.
2. **Sección «Google Play», punto «¿Eliminación?».** Obsoleto. Dice «Si la app permite crear una cuenta, confirmar…». Sí lo permite (cuenta vinculada opcional). Debe decir: «Eliminación de cuenta: Sí. En la app: Ajustes → “Eliminar cuenta vinculada”. Sin la app: URL pública `/delete-account` del servidor (`legal.ts`, ES/EN). Datos locales: Ajustes → “Borrar todos mis datos de este teléfono” (doble confirmación, escribir una palabra) o desinstalar. Se conserva el registro mínimo de compras (número de transacción, producto, fecha) para que restaurar no duplique créditos. Plazo de borrado en servidor: inmediato en la app»; usar tal cual el texto de `/delete-account` («Qué se borra / Qué se conserva»). Avisar de que la URL de `docs/TIENDAS.md` está en `workers.dev` y debe ser el dominio de producción.
3. **Tabla Play, fila «Ubicación aproximada; interacciones; fallas…».** Cerrar: Ubicación aproximada, Interacciones con la app, Registros de fallos, Diagnóstico y IDs de dispositivo u otros identificadores: «Recopilado y compartido (Google AdMob), solo plan gratis, no opcional, finalidad Publicidad y Analítica/Prevención de fraude». Android: AdMob usa el ID de publicidad por defecto (no hay ATT ni UMP en RD); declararlo así, tal como pide `PRIVACIDAD.md` §3. Eliminar «ads no personalizados no significa cero datos» como excusa para no marcar.
4. **Tabla Play, fila «Historial de compras».** El texto «Sí / No si RevenueCat solo actúa por instrucciones» no decide nada. Debe decir: «Historial de compras: Recopilado (RevenueCat y servidor). Opcional: sí. Finalidad: Funcionalidad. RevenueCat actúa como proveedor de servicios, por lo que no cuenta como “compartido” bajo la excepción de Play. ID de usuario (cuenta vinculada): Recopilado, opcional, Funcionalidad y Gestión de cuenta».
5. **Tabla Play, fila «Fotos (IA, solo si activa)».** La foto con IA está en producción con consentimiento. Debe decir: «Fotos: Recopilado y compartido con Anthropic (la foto sale del servidor hacia el proveedor). No marcar “procesado de forma efímera” hasta verificar la retención de Anthropic (así lo exige `TIENDAS.md`). Información de salud/forma física (resultado nutricional): recopilado, servidor 2–3 días. Opcional: sí». No es válido «No declarar efímero salvo…»: es no marcarlo.
6. **Tabla Play, fila «Salud/fitness, … consultas remotas OFF».** Error: se mezcla OFF con salud. `legal.ts` y `PRIVACIDAD.md` dicen que OFF recibe el código de barras o el texto buscado y la IP, sin IDs, y no es dato vinculado. Debe separarse: «OFF: Recopilado = No (no hay identificador); se explica en la política. Compartido = No para Play, porque no se envía ningún dato personal. Si Marcos prefiere declarar “Consultas de búsqueda” por prudencia, hacerlo como no vinculado»; decidir y escribir una sola respuesta.
7. **Apple, fila «Photos or Videos, Health, Other User Content (IA), Search History (OFF)».** Contradice `PRIVACIDAD.md`: marca «Search History (OFF)» como vinculado, y OFF no recibe IDs. Separar: Photos or Videos (IA) → vinculado (llega con la sesión del ID de compras), no rastreo, App Functionality. Health & Fitness (resultado del análisis) → vinculado, App Functionality. OFF → no vinculado, o no declarado, según la decisión del punto 6. Añadir la fila que falta de **Purchases + User ID** con «vinculado Sí, rastreo No» (`TIENDAS.md`). Añadir una fila de **Coarse Location (IP vía AdMob)**. Rastreo: solo IDFA con ATT aceptado.
8. **Última fila de ambas tablas, «Mensajes, voz, PDF, chequeos, planes» «revaluar si se habilitan».** Marcos dijo que el canal principal es el chat cifrado dentro de la app, así que no basta con «revaluar». Entregar la respuesta ya redactada para la versión con chat y planes encendidos:
   - Mensajes (texto), Sonidos o voces, Otro contenido (PDF), Información de salud (formulario del plan y chequeo): recopilados, opcionales, Funcionalidad.
   - Retención: texto 12 meses, audio y PDF 90 días (`PRIVACIDAD.md`).
   - **No** invocar la excepción de E2EE de Play de forma global. El coach tiene copia descifrada en su PC.
   - **No** decir «el servidor no puede leer el chat» sin matiz: cuando el asistente está encendido, el texto pasa descifrado por la PC del coach y se envía a Anthropic para borradores (seguridad F5; `PRIVACIDAD.md` §3 «Anthropic, asistente de Marcos»).
   - El micrófono solo se compila con `COME_FELIZ_CHAT=1`.
9. **Fila de push.** Un token de notificaciones solo existe si el usuario enciende «Mensajes del coach como notificación» (`PRIVACIDAD.md`). Debe decir: «Identificadores del dispositivo: token de Expo; destinatario: Expo, Apple y Google; vinculado Sí; opcional». Dot no menciona a **Expo** como receptor; añadirlo.
10. **Falta WhatsApp.** El usuario puede enviar un resumen a Marcos por WhatsApp. Es el respaldo de atención (Lun–Vie 9–18, Sáb 9–12, hora de RD). Añadir la nota: «No pasa por el servidor; lo envía el usuario desde su cuenta. A verificar si Play lo cuenta como recopilado». Ya figura en `TIENDAS.md`.
11. **«Cierre previo a envío», punto 1 «Claude confirma…».** Reemplazar por una lista que Dot **llena**, no que delega. Lo que sí hay que probar en teléfono real: tráfico con y sin ATT/UMP, restauración iCloud/Google, EXIF de las fotos.
12. **«Cierre previo a envío», punto 2.** Quitar «Marcar iCloud/backup de iOS … como a verificar». Es correcto que siga «A VERIFICAR», pero hay que citar el cambio V11 de `PRIVACIDAD.md` (las carpetas con diario y fotos quedan fuera de iCloud) para que no se publique como hecho.
13. **Contacto.** Todos los textos usan correo/WhatsApp de contacto. Decidir un correo de soporte que no sea el Gmail personal. Si se activa el correo de aviso (entrega 58), la política pasa a decir «guardamos tu correo», porque `legal.ts` hoy dice que el servidor no guarda el correo. Añadir la fila **Email Address** (Play: Recopilado, opcional, Funcionalidad; Apple: Contact Info → Email Address, vinculado).

---

## 39 · `Come-Feliz-Reparto-39.json` → CORREGIR

**Verificado.** Los 12 IDs existen en el catálogo (512 fichas). Ninguno es DMAA, SARMs, efedra ni yohimbe (el JSON no los menciona ni los incluye), lo que cumple la decisión de excluirlos. Los textos «motivo» no hacen afirmaciones médicas ni prometen resultados. La fuente es la hoja de NIH ODS «Exercise and Athletic Performance». El criterio «orden editorial, no clasificación clínica» está bien.

**Problemas.** La lista cubre los 7 que pedía `AUDITORIA-SUPLEMENTOS.md` #39 (proteína, creatina, cafeína, vitamina D, omega-3, magnesio, electrolitos). Los otros cinco son los dudosos:

| Ficha | Nivel en la app | Problema |
|---|---|---|
| `sodium-bicarbonate` | moderada | La propia ficha dice «La fuente oficial describe el uso como antiácido… no cubre el uso deportivo, así que esa parte no está respaldada aquí». No es «lo más usado», y el riesgo (sodio, presión alta, riñón) es alto. |
| `beta-alanine` | insuficiente | El motivo dice «Evidencia para un esfuerzo concreto», pero la ficha la marca «insuficiente». Contradice la app. |
| `beet-root-powder` | insuficiente | Igual: el motivo «explica el papel del nitrato» no coincide con «insuficiente». |
| `casein` | insuficiente | Relleno de «otra proteína láctea». Es poco evidente para «lo más usado». |
| `soy-protein` | insuficiente | Relleno de «alternativa vegetal». Útil, pero va en el puesto 6. |

Cuatro de las 12 salen «insuficiente» y una apoya su uso en una fuente que dice no cubrir el deporte. Una sección con título «Lo más usado al entrenar» no debería depender de eso. Además el JSON no trae el nivel ni el aviso de menores/embarazo que exige la auditoría #32 (cafeína no menciona a menores en la ficha).

**Correcciones para pegar a Dot**
1. **`ordenPropuesto`, entrada `sodium-bicarbonate`.** Quitarla de la lista de 12. Motivo: la fuente de la ficha no cubre el uso deportivo, y el riesgo de sodio y presión supera su utilidad. No se debe destacar. Sustituirla por `multivitamin` o por `citrulline-malate` solo si Dot comprueba que su ficha tiene fuente oficial (NIH ODS, DSLD o MedlinePlus). Si no la tiene, dejar 11 y avisar. Marcos decide.
2. **`beta-alanine` y `beet-root-powder`.** Dos opciones; escoger una y escribirla: (a) sacarlas y reponer con fichas de evidencia al menos «limitada» (por ejemplo `l-glutamine` o `hmb`, confirmando nivel y fuente en su ficha antes); o (b) mantenerlas pero cambiar el «motivo» a la verdad de la app: «Evidencia insuficiente en la ficha actual; se muestra porque se consulta mucho». Nunca presentarlas como respaldadas.
3. **`casein` y `soy-protein`.** Fusionar en una sola entrada de «Proteínas alternativas» o moverlas al final (posiciones 11 y 12). No más de 2 de las 12 deben ser «insuficiente», y deben ir marcadas.
4. **Añadir `nivelApp` por ficha.** Añadir al JSON el campo `nivel` (leído de la ficha: moderada, limitada, insuficiente) para que la app muestre la evidencia al lado y se evite la incoherencia del punto 29 de la auditoría. Añadir además `aviso`: `["menores", "embarazo"]` para `caffeine`, `omega-3`, `magnesium`, `vitamin-d`.
5. **Campo `filtro`.** Bien. Mantener «evitar ordenar por un supuesto nivel global». Añadir que no deben aparecer `dmaa`, `sarms`, `ephedra`, `yohimbe` ni sus variantes (`yohimbine-hcl`) en ninguna vista «más usados» ni «buscar por uso», y que la sección debe llevar la línea «Marcos es coach de fitness y de transformación, no médico ni nutricionista».
6. **Campo `estado`.** Cambiar «propuesta para decisión de Marcos» por la misma frase más «no aplicar sin aprobación visual de Marcos» (la auditoría #39 dice que es un cambio visual).

---

## 58 · `Come-Feliz-58-Correo-Transaccional.md` → ACEPTAR (con 3 añadidos)

**Verificado en fuentes oficiales (7 dic 2026).**
- Resend: Free 3.000 correos al mes y 100 al día, retención de 30 días. Pro USD 20 al mes por 50.000. Confirmado en `resend.com/pricing`.
- Cloudflare Email Sending: Workers Free solo a destinos verificados. Workers Paid incluye 3.000 al mes, y cada 1.000 extra cuesta USD 0,35. Confirmado en la página de precios de Cloudflare.
- Dot rotula Cloudflare como «beta». La página de precios no lo confirma ni lo niega. Matizar la frase.

**El diseño respeta las decisiones del dueño.**
- Correo solo para avisos sin datos de salud.
- Texto genérico «Tienes una novedad… Abre la app e inicia sesión».
- Sin foto, PDF, objetivo, nombre del plan ni enlaces personalizados.
- Rastreo de aperturas apagado.
- El plan se consulta en la app aunque el correo esté apagado (chat cifrado = canal principal).

**Añadidos para pegar a Dot**
1. **Archivo `Come-Feliz-58-Correo-Transaccional.md`, fila Cloudflare.** Cambiar «La documentación rotula Email Sending como beta» por «Estado de lanzamiento (beta o general) sin confirmar en la página de precios; comprobar antes de decidir».
2. **Sección «Guía tras la decisión de dominio», paso 4.** Falta el impacto de privacidad. Hoy `legal.ts` dice que el servidor no guarda el correo, y el audit de planes ya lo señala. Añadir: «Guardar el correo del usuario cambia la política (`legal.ts`, `PRIVACIDAD.md` §2 y §3: nueva fila “Resend/Cloudflare: correo + plantilla fija”), Data safety (Email address, recopilado, opcional) y App Privacy (Contact Info → Email Address, vinculado). Resend es un proveedor en EE. UU.: citar la transferencia internacional (Ley 172-13) y exigir la firma del DPA de Resend».
3. **Plantilla.** Añadir la versión EN (la app es bilingüe): «You have news in Come Feliz. Open the app and sign in to see it.» Añadir el horario como línea fija, sin datos: «Atendemos lunes a viernes de 9:00 a 18:00 y sábados de 9:00 a 12:00 (hora de RD)». Añadir que **no** se usa el Gmail personal de Marcos como remitente; el subdominio debe ser el dominio de marca.
4. **«Línea para sala».** Correcto. Añadir «Pendiente: decisión del dominio y el correo de soporte; no activar hasta actualizar la política».

---

## 59 · `CF-59-Formulario-revision.md` → CORREGIR

**Cubierto.** Menores (Q1), embarazo/posparto (Q5), lesiones (Q6), trastornos alimentarios (Q7), medicación (Q8), alergias (Q4). Siempre con «Prefiero no responder». «Omitir nunca se convierte en No». Revisión humana en vez de diagnóstico. Nota de privacidad previa al envío con finalidad, destinatarios, enlace y vía de borrado. La introducción dice que Marcos no diagnostica. Todo esto cumple lo pedido.

**Problemas**
1. **Introducción.** «Soy coach de fitness y transformación» no usa el título exacto, y deja a Génesis fuera aunque también vende planes. Y no menciona «no es médico ni nutricionista», que el formulario actual exige confirmar (`intake.tsx`, en la app: «Marcos no es médico ni nutricionista»).
2. **Falta el cribado de condiciones diagnosticadas** (corazón, presión alta, diabetes, mareos o dolor en el pecho al esfuerzo). Es el mínimo de cualquier cribado de actividad física. Q6 y Q8 lo cubren solo por rodeo.
3. **Contradice el sistema actual.** El formulario existente recoge «dolores o lesiones que la persona quiera contar» como texto libre (`PRIVACIDAD.md`, `plan_intakes`). Dot dice «Las respuestas sensibles quedan sin texto libre». Hay que decidir y escribir una sola regla.
4. **Q1** deja la edad «a aprobar por el abogado». Poner el valor propuesto (18+). `legal.ts` ya dice que los menores consulten a su pediatra.
5. **Q7** redactada como «trastorno de la conducta alimentaria» puede resultar clínica o estigmatizante. Hay una redacción más neutra.
6. **Plazos.** «Pausaremos su preparación» choca con la promesa de entrega en 2 días laborables y con el reembolso por retraso (`refunds.ts`, `deliveryDeadline`). Falta decir cuánto tarda la revisión humana y que el plazo corre desde que el usuario envía el formulario. Falta el canal: chat cifrado de la app en horario Lun–Vie 9–18, Sáb 9–12 (RD), WhatsApp de respaldo.
7. **Datos sensibles y Anthropic.** La nota de privacidad no menciona que el asistente de Marcos puede enviar texto descifrado a Anthropic para borradores. Si esos formularios pueden pasar por el asistente, hay que decirlo; si no, excluirlos.

**Correcciones para pegar a Dot**
1. **«Introducción».** Sustituir por: «Somos Marcos Feliz, Coach de fitness y de transformación, y Génesis, coach. No somos médicos ni nutricionistas. Este formulario nos ayuda a organizar tu plan. No diagnosticamos ni tratamos condiciones médicas. Puedes omitir las respuestas de salud; si lo haces, una persona de nuestro equipo revisará tu caso antes de preparar el plan. Te responderemos por el chat de la app, de lunes a viernes de 9:00 a 18:00 y sábados de 9:00 a 12:00 (hora de RD)».
2. **Tabla, Q1.** Dejar «¿Tienes 18 años o más? (valor propuesto; el abogado lo confirma)». Si «No» o «Prefiero no responder»: «Para tu seguridad, este plan es para adultos. Habla con tu pediatra o médico». No se cobra.
3. **Añadir Q9 entre Q8 y la nota.** «¿Un profesional de salud te ha indicado limitar el ejercicio, o has tenido mareos, desmayos o dolor en el pecho al hacer esfuerzo?» Sí / No / Prefiero no responder. Mismo tratamiento que las preguntas 5–8: «Sí», «no sé» u omisión → revisión humana, sin diagnóstico.
4. **Q7.** Sustituir por: «¿Hay algo de tu relación con la comida o el peso que quieras que tengamos en cuenta, o has recibido acompañamiento profesional por ello?» Sí / No / Prefiero no responder. Mensaje neutro y derivación a un profesional habilitado. Sin texto libre.
5. **Párrafo posterior a la tabla.** Reemplazar la regla de texto libre por: «Texto libre solo en el objetivo (Q2) y en dolores/lesiones (Q6), campo opcional. Las preguntas 5, 7, 8 y 9 solo permiten las opciones cerradas». Alinearlo con `intake.tsx`.
6. **Párrafo posterior a la tabla.** Añadir: «Revisión humana: respuesta en 1 día laborable. El plan se entrega en 2 días laborables desde el envío del formulario si no hay motivo de pausa. Si el servicio no procede, se informa por el chat y se tramita el reembolso por la tienda (Apple/Google)». Quién revisa es Marcos; el criterio de derivación lo valida el profesional sanitario que Marcos designe.
7. **Nota de privacidad previa al envío.** Añadir: «Tus respuestas se cifran para ti y para tu coach. Si usamos un asistente automatizado para redactar borradores, nunca recibe esta información de salud, y puedes pedir borrar tus respuestas en Ajustes → “Borrar mis datos del plan” o al eliminar tu cuenta». Marcos debe confirmar que así es antes de aceptarlo. Añadir la retención: «Se guardan mientras dure el servicio».
8. **Referencias.** Mantener Ley 172-13 y Apple 5.1. Añadir Apple 1.4.1 (información médica).

---

## 62 · `Come-Feliz-62-Orden-Coach.md` → CORREGIR

**Comparación con `server/src/lib/plans.ts` (PLAN_PRODUCTS) y `src/config.ts`.**
- Dot lista solo `comefeliz_plan_gluteos_4/_8/_12/_16`. Los IDs existen y están bien escritos.
- **Falta** la familia general: `comefeliz_plan_4`, `_8`, `_12`, `_16` (28/56/84/112 días). Es el plan personalizado principal; los glúteos son la variante.
- **Faltan** los retos de 21 días: `comefeliz_reto_secado` y `comefeliz_reto_aumento` (tipo `guide`).
- `comefeliz_basic`, `comefeliz_plus` y `comefeliz_coach` son niveles de la app. Bien listados, pero Dot los llama «Suscripción» y `AUDITORIA-PLANES.md` indica que `comefeliz_coach` es de pago único. Verificar.
- **Falta** `comefeliz_fotos_100` (paquete de fotos IA), que sigue en `config.ts`.
- `comefeliz_coach_1m` se lista como «Canje». En el servidor (`credits.ts`) es un producto comprable: 1 mes de Coach más créditos de foto por compra. Los códigos de oferta de Apple/Google son el canje, pero el producto también se compra.
- «Mostrar opciones habilitadas según el catálogo efectivo»: hoy `plansStore=false`, así que **nada de esto se puede comprar todavía**. Glúteos sale como «Aún no se ofrece» en `plans.tsx` pese a tener ID. Dot no lo dice.

**Decisiones del dueño no reflejadas**
- La entrega («fecha de entrega y condiciones visibles») no dice «2 días laborables». La ficha actual dice «24 a 48 horas» (`es.ts:2812`) y la política dice 3 días laborables, ya señalado en `AUDITORIA-PLANES.md`. Dot debe fijar el plazo.
- Pagos: no dice que se cobra solo dentro de la app con Apple/Google.
- Génesis: «La sala registra que Génesis ofrece planes junto a Marcos» es correcto, pero la elección de coach debe mostrar a ambos, sin prometer atención 24 h.

**Correcciones para pegar a Dot**
1. **Tabla, fila «Planes personalizados».** Reemplazar los «Productos ya documentados» por: «`comefeliz_plan_4/8/12/16` (28, 56, 84 y 112 días) y la variante `comefeliz_plan_gluteos_4/8/12/16`. Todos gestionados con `PLAN_PRODUCTS` (`server/src/lib/plans.ts`)».
2. **Añadir una fila «Retos de 21 días»** con `comefeliz_reto_secado` y `comefeliz_reto_aumento`. Decidir si van antes o después de los planes; los retos son guías (`kind: guide`), no planes.
3. **Fila «Suscripción de la app».** Añadir la nota «`comefeliz_coach` es de pago único, no una renovación; mostrar “pago único” según la tienda» tras confirmar con RevenueCat. Si es suscripción, dejarlo.
4. **Fila «Canje».** Cambiar a «Coach, 1 mes (`comefeliz_coach_1m`): compra opcional y canje de un código de oferta de Apple/Google». Añadir **`comefeliz_fotos_100`** («Paquete de fotos IA») como compra aparte en «Otras compras».
5. **Columna «Información antes de elegir».** Debe decir literalmente: «Entrega del plan en 2 días laborables desde que envías el formulario de salud (Lun–Vie, hora de RD). Seguimiento por el chat cifrado de la app, Lun–Vie 9:00–18:00 y Sáb 9:00–12:00; domingo sin atención. Pago solo dentro de la app con Apple o Google. No se garantiza ningún resultado».
6. **Párrafo final.** Añadir: «Estado actual: `plansStore=false`, `chat` apagado en tienda. Hasta encenderlos, el escaparate muestra los productos como “Aún no disponible” y no debe permitir pagar. Esta jerarquía aplica desde que se enciendan».
7. **Pregunta pendiente a Marcos.** Mantener «¿empezar por planes o por suscripción?». Añadir la recomendación de Dot: dado que Marcos y Génesis venden planes y `FEATURES.plansPreview` está encendido, empezar por planes. Marcos decide.

---

## Resumen de severidad

- **Bloquea el envío a tiendas:** 19b (no hay respuestas pegables; errores en OFF/Apple; eliminación obsoleta).
- **Cambia la lista antes de aplicarse:** 39 (bicarbonato y 3 fichas «insuficiente»).
- **Completar antes de aplicar:** 59 (cribado, plazos, texto libre), 62 (SKU faltantes y plazo de 2 días).
- **Menor:** 19a (apellido «Vargas», título EN, anuncios obligatorios).
- **Listo, con añadidos de privacidad:** 58.
