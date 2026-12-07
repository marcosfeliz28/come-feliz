# Come Feliz · 20/64 · textos consolidados revisados · ES/EN

> BORRADOR PARA REVISIÓN LEGAL. NO PUBLICAR. / DRAFT FOR LEGAL REVIEW. DO NOT PUBLISH.

Esta versión contiene las seis piezas **completas**, y sustituye editorialmente para la próxima revisión a los borradores homónimos comentados en el [dictamen del 7 de diciembre](https://github.com/marcosfeliz28/come-feliz/blob/claude/expo-calorie-counter-app-8ltevm/docs/revisiones-dot/2026-12-07-PRIVACIDAD-Y-CORRECCIONES.md). Los originales quedan como trazabilidad; no usar para publicar. / This consolidated draft supersedes the six matching drafts for the next review; those originals are preserved for traceability and must not be published.

**No publicar aún / Publication gates:** confirmar operador, domicilio, vigencia, edad, ley, contactos y URL pública de borrado, iCloud, eliminación sin recibo, retención efectiva y binario firmado. Verificar SKU, restauración, ausencia de anuncios, alcance de la Versión completa incluida, período de los 10 análisis, tratamiento de créditos/reembolsos y cadencia del ajuste; no prometer una cuota mensual ni publicar opciones no disponibles. Comprobar también que el binario aplique el bloqueo de «Lo tomo» para sustancias peligrosas e implemente el catálogo de 10 productos antes de publicar los textos de esas fases. El plazo de entrega cuenta feriados de lunes a viernes, sin extender el horario de atención. / Confirm the legal operator, address, effective date, minimum age, applicable law, support and privacy contacts, public deletion URL, iCloud, receipt-free deletion, retention and signed builds. Verify SKUs, restore, ad-free scope, plan-granted Complete access, the 10-analysis allowance and credit/refund handling, and the adjustment cycle. Do not promise a monthly allowance or advertise unlaunched options. Before publishing the corresponding phase copy, verify that the signed build blocks “I take it” for hazardous substances and implements the 10-product catalog. Delivery counts Monday–Friday public holidays; support hours do not extend.

---

<!-- Original: BASE-PARA-APLICAR-ADENDA/P20-PRIVACIDAD-ES.md -->

# Come Feliz · Política de privacidad

> BORRADOR DE PRODUCCIÓN PARA REVISIÓN LEGAL. NO PUBLICAR.

Vigencia: [FECHA DE VIGENCIA].

**Come Feliz** («la app») es una aplicación de registro alimentario y entrenamiento. El responsable de los datos («nosotros») es **[OPERADOR LEGAL]**, con domicilio en [DOMICILIO Y PAÍS], correo de privacidad [CORREO DE PRIVACIDAD] y soporte [CORREO DE SOPORTE]. Esta política explica qué datos usa la app, para qué los usa, con quién se comparten y cuánto tiempo se guardan.

## Resumen

- No necesitas una cuenta: no te pedimos correo ni contraseña. Si quieres, puedes vincular tus compras con Apple o con Google (opcional); aun así no guardamos tu correo ni tu nombre. La app puede pedirte un nombre de pila opcional, que se queda solo en tu teléfono salvo que lo incluyas en un resumen que envíes voluntariamente por WhatsApp (sección 6).
- Tu diario de comidas, peso, agua, perfil y ajustes se guardan en tu dispositivo, no en nuestros servidores.
- Antes de tu primera foto con IA te pedimos permiso para enviarla a Anthropic. No conservamos la imagen enviada en el servidor de Come Feliz; Anthropic aplica las condiciones de su servicio.
- No vendemos tus datos personales.

## 1. Datos que se guardan en tu dispositivo

Tu nombre de pila (si decides escribirlo), tu diario de comidas, tus registros de peso y agua, tu perfil (los datos que usas para calcular tu meta, como estatura, peso u objetivo) y tus ajustes se guardan en tu teléfono. Estos registros no se envían a nuestros servidores. El nombre de pila se queda solo en el teléfono salvo que lo incluyas en un resumen que envíes por WhatsApp (sección 6). Si desinstalas la app, se eliminan los datos locales de la app, salvo lo que guarden las copias o transferencias del sistema descritas en esta sección. La app te permite exportarlos o hacer una copia de seguridad; tú decides dónde guardar ese archivo. En el modo Avanzado puedes guardar medidas del cuerpo (también solo en tu teléfono y en tus copias de seguridad) y fotos de progreso: esas fotos se guardan solo en tu teléfono, sin la ubicación, no se envían a nadie y no van en las copias de seguridad de Come Feliz. Lo mismo vale para las fotos que tomas para anotar una comida después: solo se envían a analizar si tú lo pides (con el aviso de la sección 2) y se borran cuando marcas que ya la anotaste.
La copia de seguridad del propio teléfono es otra cosa: la hacen Apple o Google en tu cuenta, si la tienes activada, y nosotros no la vemos. En iPhone, **[A VERIFICAR: exclusiones de iCloud y respaldo del ordenador]**. No podemos asegurar todavía cómo se transferirán tu diario y tus fotos por esos medios. En Android, la copia de Google o la transferencia entre dispositivos depende de la configuración y del método de migración. Exporta tus datos mediante Come Feliz y guarda tus fotos de progreso por separado si quieres conservarlas. En los dos puedes guardar cualquier foto de progreso donde quieras con su botón de compartir. La lista de alimentos de la app no va en esas copias: la app la vuelve a crear. Lo que solo vale para el teléfono anterior (la cuenta vinculada, las compras guardadas en el teléfono, tu permiso para la IA y los recordatorios programados) no pasa al nuevo: allí se comprueba o se pide otra vez.

## 2. Fotos analizadas con inteligencia artificial

Antes de tu primera foto con IA, la app te pide permiso para enviar tus fotos a Anthropic. Cuando usas esta función, la foto se envía a nuestro servidor y, desde allí, a **Anthropic** (el modelo de IA Claude), con el único fin de estimar los alimentos del plato y sus calorías y nutrientes. A Anthropic solo le llega la foto con las instrucciones del análisis: ni tu nombre, ni tu diario, ni tus identificadores. Nosotros no guardamos las fotos: se procesan y se descartan. Si en el futuro cambiamos de proveedor de IA, la app te volverá a pedir permiso antes de enviar ninguna foto. Puedes retirar este permiso cuando quieras en Ajustes → «Fotos con IA»: tus fotos siguientes no se enviarán hasta que vuelvas a aceptar. Anthropic las trata como proveedor de servicios según su [política de privacidad](https://www.anthropic.com/legal/privacy).
Para aplicar el límite diario de fotos y evitar cobros duplicados, nuestro servidor guarda, asociado a tu identificador seudónimo de compras: cuántas fotos analizaste cada día y un registro de cada análisis con el resultado nutricional (los alimentos y cantidades estimados), si salió bien o por qué falló, el modelo usado y el número de «tokens» consumidos. Ese registro nunca incluye la foto.
Si usas «Reportar un problema con este resultado» después de una foto con IA, nuestro servidor guarda, asociado a tu identificador seudónimo de compras: el motivo que elegiste, tu comentario si escribes uno y lo que la app te mostró (los alimentos, sus gramos y sus calorías). Nunca la foto. Lo usamos solo para revisar y mejorar la foto con IA, y se borra a los 180 días o al eliminar tu cuenta vinculada.

## 3. Búsqueda de productos y códigos de barras

La búsqueda de alimentos por nombre funciona dentro de la app. Cuando escaneas un código de barras, el código se envía primero a nuestro servidor, que lo busca en su lista de productos y no lo guarda. Si no lo encuentra, o cuando pides buscar un producto por su nombre en el supermercado, el código o el texto buscado se envían a [Open Food Facts](https://world.openfoodfacts.org/privacy), una base de datos abierta de alimentos. En ninguno de los dos casos enviamos datos que te identifiquen, aunque, como en cualquier conexión a internet, se recibe la dirección IP de tu conexión. Las fuentes de los datos de alimentos están en Datos de alimentos.
Si anotas comidas por voz, usas el dictado del teclado de tu teléfono: Apple o Google convierten tu voz en texto según los ajustes de tu teléfono y sus propias políticas. En este flujo Come Feliz no graba audio ni pide permiso de micrófono; solo recibe el texto, que se interpreta en el teléfono sin enviarlo a nuestro servidor.

## 4. Compras

Las compras las procesan Apple (App Store) o Google (Google Play); nosotros no recibimos los datos de tu tarjeta. Usamos [RevenueCat](https://www.revenuecat.com/privacy) para gestionar y restaurar las compras mediante un identificador seudónimo de usuario, que no contiene tu nombre ni tu correo. La app lo obtiene de una clave aleatoria que crea en tu teléfono y guarda en su almacenamiento seguro (no se copia a otros dispositivos ni a las copias de seguridad); con esa clave demuestra a nuestro servidor que las peticiones vienen de tu teléfono, sin que la clave privada salga nunca de él. Nuestro servidor consulta a RevenueCat, con ese identificador, tu nivel y tu lista de compras (qué productos compraste, cuándo y si fueron reembolsados) para comprobar si tienes acceso a las funciones de pago y calcular tus créditos de fotos con IA y tus meses del plan Coach. Guarda temporalmente el resultado de esa consulta y, por cada compra que da créditos (identificada por el número de transacción de la tienda), cuántos créditos da y cuántos se han usado; así, restaurar tus compras en otro teléfono no duplica los créditos (ver «Cuánto tiempo guardamos los datos»).

### Vincular tus compras con Apple o Google (opcional)

En Ajustes puedes vincular tus compras con «Iniciar sesión con Apple» o con Google, para usar tus compras, tus créditos de fotos con IA y tus meses de Coach en otro teléfono. Es opcional: sin vincular, la app funciona igual, y vincular la cuenta no envía tu diario de comidas al servidor. Al vincular, Apple o Google envían a la app un comprobante firmado de tu inicio de sesión, que nuestro servidor verifica. Guardamos solo el identificador opaco que Apple o Google asignan a tu cuenta para esta app (no tu correo, tu nombre ni tu foto, aunque Google los incluya en el comprobante), el identificador seudónimo de compras de la cuenta vinculada y, por cada teléfono vinculado, un resumen (hash) de su clave pública con la fecha en que se vinculó y la de su último uso. No guardamos el comprobante: solo un hash suyo hasta que caduca, para que no se pueda usar dos veces. Usamos estos datos únicamente para comprobar que un teléfono pertenece a la misma persona antes de darle acceso a esas compras. En Ajustes puedes desvincular un teléfono o eliminar la cuenta vinculada (te pediremos iniciar sesión otra vez). Al eliminarla borramos el identificador de Apple o Google, los teléfonos vinculados y su relación con el identificador de compras; tus compras siguen en Apple, Google y RevenueCat. Cuando quitas un teléfono de la cuenta, o sales de ella desde ese teléfono, guardamos que ese teléfono fue quitado (el resumen de su clave, el identificador de compras de la cuenta y la fecha), para que no pueda volver a usar esas compras sin iniciar sesión otra vez; ese registro se conserva aunque elimines la cuenta. Con Apple también puedes retirar el acceso en los ajustes del iPhone (tu nombre → «Iniciar sesión con Apple»).

Retos y planes con coach, cuando estén disponibles: para comprarlos hace falta una cuenta vinculada con Apple o Google. Nuestro servidor guarda el registro de cada compra (número de transacción, producto, fecha y, si la hubo, la devolución), el estado de cada reto o plan (en qué día empezó, cuándo termina y si lo pausaste) y las marcas de avance que hagas en la app (qué comidas, series y días marcaste). Las usamos solo para darte acceso a tu reto o plan en tus teléfonos. Se borran con «Borrar mis datos del plan» o al eliminar la cuenta; el registro mínimo de la compra se conserva para que la misma compra no cuente dos veces.

## 5. Anuncios

La versión gratuita muestra anuncios de Google AdMob. Al abrir la app, el SDK de Google consulta primero si en tu país hace falta un formulario de consentimiento y, si corresponde según la configuración y el territorio, te lo muestra; solo después se inicia la publicidad. AdMob puede usar el identificador de publicidad de tu dispositivo y datos técnicos similares para mostrar y medir anuncios. En iPhone se te pide permiso mediante App Tracking Transparency (ATT): si no lo das, la app pide a AdMob solo anuncios no personalizados. En Android no existe ese permiso: donde no se exige el formulario, AdMob puede usar el ID de publicidad salvo que lo borres o desactives en los ajustes del teléfono (Ajustes → Google → Anuncios, o Privacidad → Anuncios). Cuando esté disponible, puedes revisar o cambiar tu elección en Ajustes → «Privacidad de anuncios»; el tipo de anuncio o la posibilidad de mostrarlo depende de tu elección y de la configuración aplicable. Cuando esté disponible, la Versión completa incluida con un plan activo no muestra anuncios durante su vigencia. Las compras pueden quitar anuncios en el alcance comunicado antes de confirmar. Más información: [cómo usa Google los datos](https://policies.google.com/technologies/partner-sites).

## 6. Accesos anteriores y opciones del coach

En versiones anteriores podía haber códigos oficiales de Apple o de Google vinculados al servicio. Los canjes se procesan en la tienda; a través de RevenueCat recibimos el producto y su fecha, no el nombre o correo del canje. Esta política no anuncia nuevos códigos o compras del plan Coach anterior.
Desde la pestaña Coach puedes enviar voluntariamente a Marcos Feliz un resumen de tu día o de tu semana: tu nombre si lo escribiste, las fechas, calorías y macros, los días anotados y el agua; el peso, solo si lo activas. Tú eliges qué datos van y lees el mensaje antes de enviarlo. Solo se envía si tú lo decides: la app abre WhatsApp con el mensaje escrito y eres tú quien lo manda desde tu cuenta. El resumen no pasa por nuestro servidor; Marcos lo recibe en el WhatsApp de Come Feliz. Este resumen es independiente y no sustituye al chat del plan.
Tu coach puede escribir mensajes cortos que la app te muestra en Hoy (para todos o solo para sus clientes del plan Coach). Si activas «Mensajes del coach como notificación», guardamos en nuestro servidor el identificador de notificaciones de tu teléfono junto con tu identificador seudónimo de compras y tu idioma, y el mensaje se entrega a través del servicio de notificaciones de Expo y de Apple o Google. Si lo apagas, lo borramos.

### Chat con tu coach y archivos (PDF)

El chat, las fotos de chequeo, el formulario y la entrega de planes descritos a continuación no están habilitados en la configuración de tienda auditada. Esta sección describe el tratamiento si se habilitan; mostrar fichas de ejemplo no permite enviar el formulario.

Si tu plan incluye el chat, Marcos Feliz, Coach de fitness y de transformación, y Génesis Vargas, Coach de fitness y de transformación, pueden leer los mensajes, formularios, fotos de chequeo y planes para prestar el servicio. En el chat ordinario, tus mensajes, tus notas de voz y los archivos PDF (por ejemplo tu plan) viajan **cifrados de extremo a extremo**: nuestro servidor solo guarda texto cifrado y no puede leerlos. Los mensajes de texto se guardan en el servidor hasta 12 meses, y las notas de voz y los PDF, 90 días; después se borran. Pasados esos plazos ya no puedes volver a descargar un PDF del servidor, así que guárdalo antes. Además, tu teléfono y los equipos autorizados de Marcos Feliz y Génesis Vargas guardan una copia descifrada para que puedas leerlos: tú decides qué haces con lo que guardas o compartes desde la app. Si un coach usa el asistente de IA, la Central envía el texto descifrado y el nombre del cliente al servidor de Come Feliz. El servidor intenta quitar nombre, correo y teléfono antes de reenviar el texto a Anthropic (Claude). El texto libre puede conservar detalles que te identifiquen. El texto procesado para el borrador no se guarda en el servidor de Come Feliz; se aplican las condiciones de Anthropic. El asistente también puede resumir mensajes o clasificar conversaciones para seleccionar una respuesta básica ya aprobada; el coach puede incluir sus notas o etiquetas si las selecciona. Para elaborar los resúmenes, Anthropic también recibe datos del programa como el nombre del plan, los días desde el último mensaje del cliente y desde la última respuesta del coach, el número de mensajes sin leer y, si se incluyen, las etiquetas. Las notas de voz y los PDF no se envían a este asistente. Las respuestas automáticas, si Marcos Feliz las enciende, solo envían textos que él mismo aprobó antes, y no sirven como servicio de emergencias: si estás en peligro, llama al 911 o a tu número de emergencias.

### Planes personalizados y archivos de seguimiento

Al contratar un plan personalizado, es posible que decidas enviar al coach tus objetivos, preferencias alimentarias, experiencia de entrenamiento y, si lo indicas, información de bienestar como alergias, dolores o lesiones. Las respuestas del formulario y el plan entregado se guardan cifrados de extremo a extremo para ti y tu coach. El formulario de salud no caduca automáticamente. Se conserva hasta que elijas «Borrar mis datos del plan» o elimines la cuenta vinculada. El plan puede conservarse hasta que lo retire el coach, o hasta que borres los datos de la compra o la cuenta, según corresponda. Las copias descargadas o compartidas fuera de la app se gestionan por separado.

## 7. Datos técnicos

Nuestro servidor funciona en Cloudflare. Como cualquier servicio web, procesa datos técnicos como la dirección IP para responder a la app y proteger el servicio. Para evitar abusos, contamos por dirección IP las consultas de compras a RevenueCat y las sesiones que abren los teléfonos nuevos, por teléfono (un resumen cifrado de su clave, no su número ni su nombre) las sesiones que abre cada uno, y por identificador de compras, las actualizaciones que pide la app. Para que una sesión no se pueda reutilizar, guardamos la hora de la última sesión de cada identificador. Nuestros registros técnicos nunca incluyen tus fotos ni los comprobantes o identificadores de Apple o Google. Todas las conexiones están cifradas (HTTPS).

## 8. Cuánto tiempo guardamos los datos

- Fotos de comidas enviadas a analizar: el servidor de Come Feliz no conserva la imagen; el proveedor aplica sus propias condiciones.
- Registros de cada análisis con IA (resultado nutricional, modelo y tokens, nunca la foto): se borran entre 2 y 3 días después.
- Contadores diarios de fotos: se borran a los 45 días.
- Reportes de un resultado de la foto con IA (motivo, comentario y lo que mostró la app, nunca la foto): 180 días, o hasta que elimines tu cuenta vinculada.
- Resultado de la consulta a RevenueCat (nivel, créditos y meses de Coach calculados): vale como máximo 1 hora (60 segundos si no tienes acceso) y se borra en un máximo de 24 horas.
- Registro de créditos por compra (número de transacción de la tienda, producto, fecha, créditos que da y créditos usados; no incluye tu identificador de compras, salvo en un acceso regalado directamente desde RevenueCat): se conserva sin fecha de borrado, porque si lo borráramos, restaurar las compras volvería a dar los mismos créditos. Si una compra se reembolsa, sus créditos dejan de contar.
- Contadores de consultas de compras y de sesiones (por dirección IP, por teléfono y por identificador de compras): se borran entre 48 y 72 horas después.
- Hora de la última sesión de la app (con tu identificador seudónimo): se borra entre 1 y 2 días después de esa sesión.
- Chat con tu coach (copia cifrada del servidor): mensajes de texto, 12 meses; notas de voz y archivos PDF, 90 días. Tu teléfono y los equipos autorizados de los coaches pueden conservar su copia.
- Fotos de chequeo y PDF del plan: copias cifradas en el servidor durante 90 días, salvo que se borren antes con «Borrar mis datos del plan» o al eliminar la cuenta vinculada.
- Formulario de salud: sin caducidad automática; se borra con «Borrar mis datos del plan» o al eliminar la cuenta vinculada.
- Versiones del plan: se borran con el plan o la cuenta vinculada.
- Cuenta vinculada, solo si decides vincular (identificador de Apple o Google, identificador de compras y hash de la clave de cada teléfono vinculado, con sus fechas): se conserva mientras la cuenta exista y se borra cuando la eliminas en la app. Desvincular un teléfono borra solo los datos de ese teléfono.
- Teléfonos quitados de una cuenta vinculada (resumen de la clave del teléfono, identificador de compras de la cuenta y fecha): se conservan sin fecha de borrado, también después de eliminar la cuenta, para que un teléfono quitado no recupere esas compras. Si ese teléfono vuelve a iniciar sesión en la cuenta, su registro se borra.
- Códigos de un solo uso para vincular (10 minutos) y hashes de comprobantes ya usados (hasta que caducan, como máximo 1 hora): se borran en un máximo de 24 horas después de caducar.
- Registro técnico de cada llamada a la IA (modelo, tokens, costo estimado y resultado; sin tus identificadores ni tus datos): 90 días.
- Avisos de RevenueCat sobre compras (solo el número del aviso, para no procesarlo dos veces): 30 días.
- Identificador de notificaciones del teléfono, solo si activas los mensajes del coach como notificación: hasta que lo apagues, o 60 días sin abrir la app.
- Mensajes del coach (no llevan datos tuyos): 30 días después de dejar de mostrarse.
- Registros de solicitudes de Cloudflare: Cloudflare puede conservarlos unos días, según su plan.

## 9. Venta de datos

No vendemos ni alquilamos tus datos personales.

## 10. Edad

La app se dirige a personas de [EDAD MÍNIMA] años o más. Si crees que recibimos datos de una persona que no cumple la edad aplicable, contáctanos en [CORREO DE PRIVACIDAD].

## 11. Cómo borrar tus datos

«Borrar todos mis datos de este teléfono» solo borra datos locales; no borra nada del servidor. Los datos locales de la app se borran al desinstalarla (o al borrar los datos de la app en los ajustes del teléfono), salvo lo que guarden las copias o transferencias del sistema descritas en la sección 1. Para pedir que eliminemos los datos que nuestro servidor asocia a tu identificador seudónimo de compras (reportes de la foto con IA, registros de análisis, contadores, caché y hora de la última sesión), escríbenos por WhatsApp al [WHATSAPP DE SOPORTE]. El registro de créditos por compra no contiene ese identificador y se conserva para que restaurar las compras no duplique los créditos. Si vinculaste tus compras con Apple o Google, puedes eliminar la cuenta vinculada en Ajustes → «Eliminar cuenta vinculada», incluso en un teléfono nuevo tras volver a vincular. Para iniciar una solicitud fuera de la app, usa [URL PÚBLICA DE SOLICITUD DE ELIMINACIÓN]. No se eliminan por esta vía copias que tú o el coach guardaron fuera del servidor, ni los registros mínimos de compra o revocación descritos arriba. Puedes comunicarte con [CORREO DE PRIVACIDAD] para solicitar acceso, corrección, eliminación u otros derechos que te reconozca la ley aplicable; podemos comprobar tu identidad antes de responder. No envíes por soporte contraseñas, fotos ni datos médicos.

## 12. Cambios en esta política

Si cambiamos esta política, publicaremos la nueva versión en esta página con su fecha de vigencia. Si los cambios son importantes, también lo avisaremos en la app.

## 13. Contacto

**[OPERADOR LEGAL]** · Privacidad: [CORREO DE PRIVACIDAD] · Soporte: [CORREO DE SOPORTE].

---

<!-- Original: BASE-PARA-APLICAR-ADENDA/P20-PRIVACY-EN.md -->

# Come Feliz · Privacy Policy

> PRODUCTION DRAFT FOR LEGAL REVIEW. DO NOT PUBLISH.

Effective: [EFFECTIVE DATE].

**Come Feliz** ("the app") is a food and exercise tracking app. The data controller (“we”) is **[LEGAL OPERATOR]**, at [ADDRESS AND COUNTRY]. Contact privacy at [PRIVACY EMAIL] and support at [SUPPORT EMAIL]. This policy explains what data the app uses, why, who it is shared with and how long it is kept.

## Summary

- You do not need an account: we never ask for an email or a password. If you want, you can link your purchases with Apple or Google (optional); even then we do not store your email or name. The app may ask for an optional first name, which stays only on your phone unless you choose to include it in a summary you send through WhatsApp (section 6).
- Your food diary, weight, water, profile and settings are stored on your device, not on our servers.
- Before your first AI photo we ask for your permission to send it to Anthropic. Come Feliz does not retain submitted images on its server; Anthropic's service terms apply separately.
- We do not sell your personal data.

## 1. Data stored on your device

Your first name (if you choose to enter it), food diary, weight and water logs, profile (the details used to calculate your goal, such as height, weight or target) and settings are stored on your phone. These records are not sent to our servers. Your first name stays only on your phone unless you include it in a summary you send through WhatsApp (section 6). Uninstalling the app removes its local data, except for anything kept in the system backups or transfers described in this section. The app lets you export it or make a backup; you choose where to keep that file. In Advanced mode you can save body measurements (also only on your phone and in your backups) and progress photos: those photos are saved only on your phone, without the location, are not sent to anyone and are not in Come Feliz backups. The same goes for the photos you take to log a meal later: they are only sent for analysis if you ask (with the notice in section 2) and are deleted when you mark the meal as logged.
Your phone's own backup is a different thing: Apple or Google make it in your account, if it is on, and we don't see it. On iPhone, **[VERIFY: iCloud and computer-backup exclusions]**. We cannot yet confirm how your diary and photos transfer through those backups. On Android, Google backup or device-to-device transfer depends on your settings and transfer method. Export your data through Come Feliz and save your progress photos separately if you want to keep them. On both, you can save any progress photo wherever you like with its share button. The app's food list is not in those backups: the app creates it again. What only applies to the old phone (the linked account, the purchases saved on the phone, your AI consent and the scheduled reminders) does not move to the new one: there it is checked or asked again.

## 2. Photos analyzed with artificial intelligence

Before your first AI photo, the app asks for your permission to send your photos to Anthropic. When you use this feature, the photo is sent to our server and from there to **Anthropic** (the Claude AI model), solely to estimate the foods on the plate and their calories and nutrients. Anthropic receives only the photo and the analysis instructions: not your name, your diary or your identifiers. We do not store the photos: they are processed and discarded. If we ever change AI provider, the app will ask for your permission again before sending any photo. You can withdraw this permission at any time in Settings → “AI photos”: your next photos won’t be sent until you agree again. Anthropic handles them as a service provider under its [privacy policy](https://www.anthropic.com/legal/privacy).
To enforce the daily photo limit and avoid duplicate charges, our server keeps, linked to your pseudonymous purchase identifier: how many photos you analyzed each day, and a record of each analysis with the nutrition result (the estimated foods and amounts), whether it succeeded or why it failed, the model used and the number of "tokens" consumed. That record never includes the photo.
If you use “Report a problem with this result” after an AI photo, our server keeps, linked to your pseudonymous purchase identifier: the reason you chose, your comment if you write one and what the app showed you (the foods, their grams and calories). Never the photo. We use it only to review and improve the AI photo, and it is deleted after 180 days or when you delete your linked account.

## 3. Product search and barcodes

Searching foods by name works inside the app. When you scan a barcode, the code is first sent to our server, which looks it up in its product list and does not store it. If it is not found, or when you ask to search grocery products by name, the code or the search text is sent to [Open Food Facts](https://world.openfoodfacts.org/privacy), an open food database. In neither case do we send data that identifies you, although, as with any internet connection, your connection's IP address is received. The sources of the food data are listed in Food data.
If you log meals by voice, you use your phone keyboard’s dictation: Apple or Google turn your voice into text according to your phone’s settings and their own policies. In this flow, Come Feliz does not record audio or ask for microphone access; it only receives the text, which is interpreted on the phone without sending it to our server.

## 4. Purchases

Purchases are processed by Apple (App Store) or Google (Google Play); we never receive your card details. We use [RevenueCat](https://www.revenuecat.com/privacy) to manage and restore purchases through a pseudonymous app user ID, which does not contain your name or email. The app derives it from a random key it creates on your phone and keeps in the phone's secure storage (it is not copied to other devices or to backups); with that key it proves to our server that requests come from your phone, and the private key never leaves it. Using that ID, our server asks RevenueCat for your access level and your list of purchases (which products you bought, when, and whether they were refunded) to check whether you have access to paid features and to calculate your AI photo credits and your Coach plan months. It keeps the answer for a short time and, for each purchase that gives credits (identified by the store's transaction number), how many credits it gives and how many have been used; this way, restoring your purchases on another phone does not duplicate the credits (see "How long we keep data").

### Linking your purchases with Apple or Google (optional)

In Settings you can link your purchases with Sign in with Apple or with Google, so you can use your purchases, your AI photo credits and your Coach months on another phone. It is optional: without linking, the app works the same, and linking does not send your food diary to the server. When you link, Apple or Google give the app a signed proof of your sign-in, which our server verifies. We keep only the opaque identifier Apple or Google assign to your account for this app (not your email, name or photo, even if Google includes them in the proof), the pseudonymous purchase ID of the linked account and, for each linked phone, a hash of its public key with the date it was linked and when it was last used. We do not keep the proof itself: only a hash of it until it expires, so it cannot be used twice. We use this data only to check that a phone belongs to the same person before giving it access to those purchases. In Settings you can unlink a phone or delete the linked account (we will ask you to sign in again). When you delete it, we erase the Apple or Google identifier, the linked phones and their link to the purchase ID; your purchases stay with Apple, Google and RevenueCat. When you remove a phone from the account, or leave it from that phone, we record that the phone was removed (the hash of its key, the account's purchase ID and the date), so it cannot use those purchases again without signing in again; this record is kept even if you delete the account. With Apple you can also remove access in your iPhone settings (your name → Sign in with Apple).

Challenges and coaching plans, when available: buying them needs an account linked with Apple or Google. Our server keeps the record of each purchase (transaction number, product, date and, if there was one, the refund), the state of each challenge or plan (the day it started, when it ends and whether you paused it) and the progress marks you make in the app (which meals, sets and days you marked). We use them only to give you access to your challenge or plan on your phones. They are deleted with "Delete my plan data" or when you delete the account; the minimal purchase record is kept so the same purchase never counts twice.

## 5. Ads

The free version shows ads from Google AdMob. When the app opens, Google's SDK first checks whether a consent form is needed in your country and, when applicable for the configuration and territory, shows it to you; only then do ads start. AdMob may use your device's advertising identifier and similar technical data to show and measure ads. On iPhone you are asked for permission through App Tracking Transparency (ATT): if you don't allow it, the app asks AdMob for non-personalized ads only. Android has no such permission: where the form isn't required, AdMob may use the Advertising ID unless you delete or turn it off in the phone's settings (Settings → Google → Ads, or Privacy → Ads). Where available, review or change your choice in Settings → “Ad privacy”; your choice and applicable configuration determine what ads can be requested. When available, the Complete Version included with an active coaching plan is ad-free for the duration of the plan. Purchases may remove ads within the scope disclosed before confirmation. Learn more about [how Google uses data](https://policies.google.com/technologies/partner-sites).

## 6. Legacy access and coach options

Earlier versions could offer official Apple or Google codes tied to the service. Redeeming a code is handled by the store; through RevenueCat we receive the product and redemption date, not your name or email. This policy does not announce new codes or sales of the former Coach plan.
From the Coach tab, you can choose to send Marcos Feliz a summary of your day or week: your name if you entered it, the dates, calories and macros, the days logged and water; weight, only if you turn it on. You choose which data goes in and read the message before sending it. It is sent only if you choose to: the app opens WhatsApp with the message ready and you send it from your own account. The summary does not go through our server; Marcos receives it through the Come Feliz WhatsApp account. This summary is separate from and does not replace the plan chat.
Your coach can write short messages that the app shows you on Today (for everyone or only for clients on the Coach plan). If you turn on “Messages from the coach as notifications”, we keep your phone’s notification identifier on our server together with your pseudonymous purchase ID and your language, and the message is delivered through Expo’s notification service and Apple or Google. If you turn it off, we delete it.

### Chat with your coach and files (PDF)

Chat, check-in photos, the intake form and plan delivery described below are not enabled in the audited store configuration. This section describes how those features handle data if they are enabled; showing plan previews does not allow intake submission.

If your plan includes chat, Marcos Feliz, Fitness and Transformation Coach, and Génesis Vargas, Fitness and Transformation Coach, can read messages, intake forms, check-in photos and plans to provide the service. In normal chat use, your messages, voice notes and PDF files (for example your plan) travel **end-to-end encrypted**: our server only stores encrypted text and cannot read it. Text messages are kept on the server for up to 12 months, and voice notes and PDFs for 90 days; after that they are deleted. Once that time has passed you can no longer download a PDF from the server, so save it first. Your phone and the authorized devices of both coaches also keep a decrypted copy so you can read them: what you do with files you save or share from the app is up to you. If a coach uses the AI assistant, Coach Central sends the decrypted text and customer name to the Come Feliz server. The server attempts to remove the name, email and phone number before forwarding the text to Anthropic (Claude). Free text may still identify you. Draft input is not stored on the Come Feliz server; Anthropic's terms apply separately. The assistant may also summarize messages or classify conversations to select a previously approved basic reply; the coach may include their notes or tags if selected. To produce summaries, Anthropic also receives program details such as the plan name, days since the client’s last message and the coach’s last reply, the unread message count and any included tags. Voice notes and PDFs are not sent to this assistant. Automatic replies, if Marcos Feliz turns them on, only send texts the coach approved beforehand, and they are not an emergency service: if you are in danger, call 911 or your local emergency number.

### Personalized plans and coaching records

If you purchase a personalized plan, you may choose to send the coach your goals, food preferences, exercise experience, and any wellness information you choose to provide, such as allergies, pain or injuries. Intake responses and the delivered plan are stored end-to-end encrypted for you and your coach. The health intake does not expire automatically. It remains until you use “Delete my plan data” or delete your linked account. A plan may remain until the coach withdraws it, or until you delete the data for its purchase or your account, as applicable. Copies downloaded or shared outside the app are managed separately.

## 7. Technical data

Our server runs on Cloudflare. Like any web service, it processes technical data such as the IP address to respond to the app and protect the service. To prevent abuse, we count purchase checks sent to RevenueCat and the sessions opened by new phones per IP address, the sessions each phone opens per phone (a hash of its key, not its number or name), and the refreshes the app requests per purchase ID. So that a session cannot be reused, we keep the time of the last session of each ID. Our technical logs never include your photos or Apple or Google proofs or identifiers. All connections are encrypted (HTTPS).

## 8. How long we keep data

- Meal photos submitted for analysis: Come Feliz does not retain the image on its server; the provider's terms apply separately.
- Records of each AI analysis (nutrition result, model and tokens, never the photo): deleted 2 to 3 days later.
- Daily photo counters: deleted after 45 days.
- Reports of an AI photo result (reason, comment and what the app showed, never the photo): 180 days, or until you delete your linked account.
- RevenueCat check result (calculated tier, credits and Coach months): valid for at most 1 hour (60 seconds if you have no access) and deleted within 24 hours.
- Per-purchase credit record (store transaction number, product, date, credits it gives and credits used; it does not include your purchase ID, except for access granted directly from RevenueCat): kept with no deletion date, because if we deleted it, restoring purchases would give the same credits again. If a purchase is refunded, its credits stop counting.
- Purchase check and session counters (per IP address, per phone and per purchase ID): deleted 48 to 72 hours later.
- Time of the app's last session (with your pseudonymous ID): deleted 1 to 2 days after that session.
- Chat with your coach (encrypted server copy): text messages, 12 months; voice notes and PDF files, 90 days. Your phone and the coaches’ authorized devices may keep their own copies.
- Check-in photos and plan PDFs: encrypted server copies for 90 days unless deleted sooner through “Delete my plan data” or by deleting the linked account.
- Health intake: no automatic expiration; deleted through “Delete my plan data” or linked-account deletion.
- Plan versions: deleted with the plan or linked account.
- Linked account, only if you choose to link (Apple or Google identifier, purchase ID and the key hash of each linked phone, with their dates): kept while the account exists and deleted when you delete it in the app. Unlinking a phone deletes only that phone's data.
- Phones removed from a linked account (the hash of the phone's key, the account's purchase ID and the date): kept with no deletion date, also after the account is deleted, so a removed phone cannot get those purchases back. If that phone signs in to the account again, its record is deleted.
- Single-use linking codes (10 minutes) and hashes of used proofs (until they expire, at most 1 hour): deleted within 24 hours after they expire.
- Technical record of each AI call (model, tokens, estimated cost and outcome; without your identifiers or your data): 90 days.
- RevenueCat purchase notices (only the notice number, so it isn't processed twice): 30 days.
- Your phone’s notification identifier, only if you turn on the coach’s messages as notifications: until you turn it off, or 60 days without opening the app.
- Coach messages (they carry no data about you): 30 days after they stop being shown.
- Cloudflare request logs: Cloudflare may keep them for a few days, depending on its plan.

## 9. Sale of data

We do not sell or rent your personal data.

## 10. Age

The app is intended for people aged [MINIMUM AGE] and over. Contact [PRIVACY EMAIL] if you believe we received data from someone below the applicable age.

## 11. Deleting your data

“Delete all my data from this phone” clears local data only; it does not delete anything from the server. Uninstalling the app (or clearing its data in your phone settings) removes the app’s local data, except for anything kept in the system backups or transfers described in section 1. To ask us to delete the data our server links to your pseudonymous purchase ID (AI photo reports, analysis records, counters, cache and time of the last session), message us on WhatsApp at [SUPPORT WHATSAPP]. The per-purchase credit record does not contain that ID and is kept so that restoring purchases does not duplicate credits. If you linked your purchases with Apple or Google, delete the linked account in Settings → “Delete linked account,” including from a new phone after linking again. To request deletion outside the app use [PUBLIC ACCOUNT DELETION REQUEST URL]. Copies you or your coach saved outside the server are not deleted this way, and the minimum purchase and revocation records described above may remain. Contact [PRIVACY EMAIL] to request access, correction, deletion or other rights available under applicable law; we may verify your identity. Do not send passwords, photos or medical information to support.

## 12. Changes to this policy

If we change this policy, we will post the new version on this page with its effective date. If the changes are significant, we will also let you know in the app.

## 13. Contact

**[LEGAL OPERATOR]** · Privacy: [PRIVACY EMAIL] · Support: [SUPPORT EMAIL].

---

<!-- Original: BASE-PARA-APLICAR-ADENDA/P20-TERMINOS-ES.md -->

# Come Feliz · Términos de uso

> BORRADOR DE PRODUCCIÓN PARA REVISIÓN LEGAL. NO PUBLICAR.

Vigencia: [FECHA DE VIGENCIA].

Al usar **Come Feliz** aceptas estos términos. Si no estás de acuerdo, no uses la app. La app se dirige a personas de [EDAD MÍNIMA] años o más. El servicio lo presta [OPERADOR LEGAL], con domicilio en [DOMICILIO Y PAÍS].

## 1. No es consejo médico

Marcos Feliz y Génesis Vargas son coaches de fitness y de transformación. No somos médicos ni nutricionistas. El servicio de coaching no incluye diagnóstico, tratamiento médico ni atención de emergencias. Las pautas de entrenamiento y los objetivos son orientativos y no garantizan resultados.
La app es una herramienta informativa para llevar el registro de lo que comes. No ofrece consejo médico ni nutricional y no sustituye a un médico, nutricionista u otro profesional de la salud. Consulta a un profesional antes de hacer cambios importantes en tu alimentación, sobre todo si tienes alguna condición de salud, estás embarazada o lactando, o tienes antecedentes de trastornos de la conducta alimentaria.

## 2. Las cifras son estimaciones

Las calorías y los nutrientes que muestra la app, incluidas las estimaciones de la foto con IA y los datos de productos de Open Food Facts, son aproximados y pueden ser inexactos. Revísalos y ajústalos cuando haga falta.

## 3. Compras

Las compras se realizan dentro de Come Feliz y las procesa Apple (App Store) o Google (Google Play), según tu dispositivo. La tienda muestra el importe y las condiciones antes de confirmar. Los reembolsos se solicitan a la tienda donde pagaste y se rigen por sus políticas y la ley aplicable. Podemos orientarte, pero no decidimos ni garantizamos devoluciones. Consulta [Apple](https://support.apple.com/es-es/118223) o [Google Play](https://support.google.com/googleplay/answer/2479637?hl=es).

Cuando estén disponibles, las áreas se ofrecen por separado. Macros Básica es gratuita; Macros Avanzada es de pago e incluye 10 análisis de fotos con IA. Rutina permanece gratis hasta el lanzamiento de los programas de Marcos. La Versión completa, cuando se ofrezca, reúne Macros Avanzada y Rutina Avanzada. Un plan activo con coach incluye la Versión completa sin anuncios durante su vigencia. Al terminar el plan no se borra lo que guardaste ni se cancelan por ese solo hecho otras compras válidas.

El catálogo previsto de Planes y retos tiene diez opciones: Reto Secado y Reto Aumento, ambos de 28 días; Plan completo (dieta y rutina) de 1, 2 o 3 meses; Plan Glúteos de 1, 2 o 3 meses; Solo rutina de 1 mes; y Solo dieta de 1 mes. Los retos tienen contenido preparado, sin chat individual. No se prometen ni garantizan resultados.

Cuando se habilite, el seguimiento de los planes personalizados se realiza en el chat de Come Feliz. Atendemos de lunes a viernes de 9:00 a 18:00 y los sábados de 9:00 a 12:00, hora de República Dominicana. Los domingos no hay atención. El plan se entrega en 2 días laborables una vez confirmado el pago y recibido el formulario completo. Para ese plazo cuentan los días de lunes a viernes, incluidos los feriados que caigan en esos días. El plan se ajusta cada 28 días mientras esté activo. WhatsApp no se usa para cotizar ni cobrar.

Nada de esta sección limita los derechos que te reconocen las leyes de protección al consumidor de tu país.

## 4. Foto con IA

Cuando esté disponible, Macros Avanzada incluye 10 análisis de fotos con IA. Consulta en la app las condiciones del acceso y, si se ofrecen, de los paquetes separados antes de confirmar la compra. Restaurar la misma compra no concede una segunda asignación de análisis. Los resultados son estimaciones; revisa la comida y la porción antes de guardar.

## 5. Accesos existentes

Una compra o un canje anterior no inicia una compra nueva. Si tienes acceso por una compra o un código anterior, se aplican las condiciones bajo las que se obtuvo. Revisa en la tienda las compras restaurables. No se borra lo que guardaste por cambiar de modalidad.

## 6. Uso aceptable

No uses la app con fines ilegales ni intentes dañar, saturar o abusar del servicio (por ejemplo, enviando solicitudes automatizadas).

Las fichas de sustancias peligrosas son informativas. No permiten marcar «Lo tomo». Que una sustancia aparezca en la app no es una recomendación de uso.

## 7. Responsabilidad

La app se ofrece «tal cual». En la medida en que lo permita la ley, no somos responsables de daños derivados del uso de la app o de sus estimaciones.

## 8. Cambios

Podemos actualizar estos términos. Publicaremos la nueva versión en esta página con su fecha de vigencia.

## 9. Ley, foro y contacto
Ley aplicable: [LEY APLICABLE]. Foro: [FORO COMPETENTE]. Estas cláusulas no limitan derechos irrenunciables ni la protección obligatoria del consumidor. Soporte: [CORREO DE SOPORTE].
Marcos Feliz — WhatsApp [WHATSAPP DE SOPORTE]

---

<!-- Original: BASE-PARA-APLICAR-ADENDA/P20-TERMS-EN.md -->

# Come Feliz · Terms of Use

> PRODUCTION DRAFT FOR LEGAL REVIEW. DO NOT PUBLISH.

Effective: [EFFECTIVE DATE].

By using **Come Feliz** you agree to these terms. If you do not agree, please do not use the app. The app is intended for people aged [MINIMUM AGE] and over. The service is provided by [LEGAL OPERATOR], at [ADDRESS AND COUNTRY].

## 1. Not medical advice

Marcos Feliz and Génesis Vargas are Fitness and Transformation Coaches. We are not doctors or nutritionists. Coaching does not include diagnosis, medical treatment or emergency care. Workout guidance and targets are informational and do not guarantee results.
The app is an informational tool for tracking what you eat. It does not provide medical or nutritional advice and is not a substitute for a doctor, dietitian or other health professional. Consult a professional before making significant changes to your diet, especially if you have a health condition, are pregnant or breastfeeding, or have a history of eating disorders.

## 2. Numbers are estimates

The calories and nutrients shown in the app, including AI photo estimates and product data from Open Food Facts, are approximate and may be inaccurate. Review and adjust them when needed.

## 3. Purchases

Purchases are made inside Come Feliz and processed by Apple (App Store) or Google (Google Play), depending on your device. The store displays the amount and terms before you confirm. Request refunds from the store where you paid, subject to its policies and applicable law. We can guide you but do not decide or guarantee refunds. See [Apple](https://support.apple.com/en-us/118223) or [Google Play](https://support.google.com/googleplay/answer/2479637?hl=en).

When available, the areas are offered separately. Macros Basic is free; paid Macros Advanced includes 10 AI photo analyses. Workouts remains free until Marcos’s programs launch. When offered, the Complete Version combines Macros Advanced and Workouts Advanced. An active coaching plan includes the ad-free Complete Version for its duration. Your plan ending does not erase your saved data or by itself cancel other valid purchases.

The planned Plans and Challenges catalog has ten options: the 28-day Cutting Challenge and 28-day Muscle Gain Challenge; a 1-, 2-, or 3-month Full Plan (nutrition and workouts); a 1-, 2-, or 3-month Glutes Plan; a 1-month Workout Only plan; and a 1-month Nutrition Only plan. Challenges use prepared content and do not include individual chat. Results are not promised or guaranteed.

When enabled, personalized plan follow-up takes place in Come Feliz’s in-app chat. Support hours are Monday to Friday, 9:00 a.m. to 6:00 p.m., and Saturday, 9:00 a.m. to noon, Dominican Republic time. There is no Sunday support. The plan is delivered within 2 business days after payment is confirmed and the completed form is received. Monday through Friday count toward that period, including public holidays that fall on those days. The plan is adjusted every 28 days while active. WhatsApp is not used to quote prices or collect payment.

Nothing in this section limits the rights the consumer protection laws of your country give you.

## 4. AI photo

When available, Macros Advanced includes 10 AI photo analyses. Before confirming a purchase, check the in-app access terms and, if offered, the terms of separate packs. Restoring the same purchase does not grant a second allowance. Results are estimates; review the food and serving before saving.

## 5. Existing access

An earlier purchase or redemption does not initiate a new purchase. If you have access through an earlier purchase or code, the original terms apply. Check the store for restorable purchases. Changing tiers does not erase what you saved.

## 6. Acceptable use

Do not use the app for unlawful purposes or try to harm, overload or abuse the service (for example, by sending automated requests).

Entries for hazardous substances are for information only. They cannot be marked “I take it.” A listing is not a recommendation to use that substance.

## 7. Liability

The app is provided "as is". To the extent permitted by law, we are not liable for damages arising from the use of the app or its estimates.

## 8. Changes

We may update these terms. We will post the new version on this page with its effective date.

## 9. Governing law, venue and contact
Governing law: [APPLICABLE LAW]. Venue: [COMPETENT VENUE]. These terms do not limit non-waivable rights or mandatory consumer protections. Support: [SUPPORT EMAIL].
Marcos Feliz — WhatsApp [SUPPORT WHATSAPP]

---

<!-- Original: Come-Feliz-20-64-Addendum-Horario-Definitivo-ES-EN.md -->

# Come Feliz · Puntos 20 y 64 · Adenda de horario ES/EN

Borrador para revisión jurídica y cotejo de implementación. La decisión operativa figura al final de `docs/SALA_CLAUDE_CHATGPT.md`, blob `992f76cb39fa3e4079a51c8dd110d5a669fb619a`. La adenda se aplica al borrador de producción del punto 20 y al anexo del punto 64. Cotejo documental con `server/src/pages/legal.ts` (`ed34ed600f3f54abc6b7f5774b43ad0080e15f2e`), `docs/PRIVACIDAD.md` (`da0b83deac5c0a71810731ac9f6647837c2e9941`) y el anexo de privacidad del paquete Reparto 27–66.

## Términos de uso · Plan personalizado

Sustituir la cláusula de seguimiento y entrega dentro de Plan personalizado. Si el borrador no tiene esa cláusula, insertar este bloque en la descripción del servicio.

<!-- TERMS-ES -->
Cuando se habilite, el seguimiento de los planes personalizados se realiza en el chat de Come Feliz. Atendemos de lunes a viernes de 9:00 a 18:00 y los sábados de 9:00 a 12:00, hora de República Dominicana. Los domingos no hay atención. El plan se entrega en 2 días laborables una vez confirmado el pago y recibido el formulario completo. Para ese plazo cuentan los días de lunes a viernes, incluidos los feriados que caigan en esos días. El plan se ajusta cada 28 días mientras esté activo. WhatsApp no se usa para cotizar ni cobrar.
<!-- /TERMS-ES -->

<!-- TERMS-EN -->
When enabled, personalized plan follow-up takes place in Come Feliz’s in-app chat. Support hours are Monday to Friday, 9:00 a.m. to 6:00 p.m., and Saturday, 9:00 a.m. to noon, Dominican Republic time. There is no Sunday support. The plan is delivered within 2 business days after payment is confirmed and the completed form is received. Monday through Friday count toward that period, including public holidays that fall on those days. The plan is adjusted every 28 days while active. WhatsApp is not used to quote prices or collect payment.
<!-- /TERMS-EN -->

## Política de privacidad · Canales de seguimiento del plan

Añadir este bloque al apartado de contacto con el coach o junto a la cláusula de formulario del anexo 64. Las opciones de compartir resúmenes y los canales para ejercer derechos de privacidad se describen en sus secciones correspondientes.

<!-- PRIVACY-ES -->
Usamos los mensajes que nos envías para responder consultas sobre tu plan. Cuando se habilite, el seguimiento se hace en el chat de Come Feliz. Si compartes voluntariamente un resumen por WhatsApp, tú eliges los datos, revisas el mensaje y lo envías desde tu cuenta; no es el chat del plan ni un canal de cotización o pago. WhatsApp trata el mensaje según su política. No envíes por WhatsApp respuestas del formulario de salud, fotos ni detalles médicos.
<!-- /PRIVACY-ES -->

<!-- PRIVACY-EN -->
We use the messages you send us to answer questions about your plan. When enabled, follow-up takes place in Come Feliz’s in-app chat. If you choose to share a summary through WhatsApp, you select the information, review the message and send it from your account; this is not the plan chat or a channel for price quotes or payments. WhatsApp processes the message under its own policy. Do not send intake answers, photos or medical details through WhatsApp.
<!-- /PRIVACY-EN -->

## Cotejo para la revisión

- Aplicar solo a la atención del plan y su plazo comercial. Conservar por separado las vías de devoluciones, derechos de privacidad y el correo opcional del punto 64.
- Buscar en los apartados afectados las promesas anteriores «responde todos los días», «answers every day», «24 a 48 horas», «24 to 48 hours» y el marcador «[SÁBADO: por confirmar]». Confirmar en ambos idiomas que el sábado cuenta para atención y que la entrega cuenta de lunes a viernes.
- Verificar el seguimiento por chat, los canales de soporte y las opciones independientes para compartir resúmenes. Esta adenda no modifica la retención del formulario, fotos o versiones. El conteo de feriados para entrega no amplía horas de atención.

---

<!-- Original: BASE-PARA-APLICAR-ADENDA/CF-64-Privacidad-delta-revision.md -->

# 64 · Cambios puntuales a privacidad de producción

Anexo al borrador ES/EN del punto 20. Cotejado con server/src/pages/legal.ts (blob ed34ed600f3f54abc6b7f5774b43ad0080e15f2e), docs/PRIVACIDAD.md (da0b83deac5c0a71810731ac9f6647837c2e9941) y Reparto 27–66. Completar campos pendientes tras la verificación de Claude y la revisión jurídica.

| Sección | Texto propuesto ES | Proposed EN |
| --- | --- | --- |
| Formulario | Si envías el formulario del plan, usamos tus objetivos, preferencias y las respuestas de salud que decidas compartir para revisar si podemos ofrecerte el servicio y preparar tu plan. Las respuestas de salud tienen su propio aviso antes del envío. | If you submit the plan form, we use your goals, preferences, and any health answers you choose to share to assess whether we can provide the service and prepare your plan. We show a separate notice for health answers before submission. |
| Fotos | Si se habilita el envío de fotos de chequeo y eliges compartirlas, las recibe tu coach (Marcos Feliz o Génesis Vargas). Se guardan cifradas hasta 90 días; se borran antes con «Borrar mis datos del plan» o al eliminar la cuenta vinculada. | If check-in photo sharing is enabled and you choose to send them, your coach (Marcos Feliz or Génesis Vargas) receives them. They are stored encrypted for up to 90 days and deleted sooner through “Delete my plan data” or by deleting the linked account. |
| Versiones | Si se habilita el historial, guardamos versiones para consultar cambios. Las versiones del servidor se borran con el plan o la cuenta; las copias descargadas se gestionan por separado. | If plan history is enabled, we keep versions so you can review changes. Server copies are deleted with the plan or account; downloaded copies are managed separately. |
| Correo | Si eliges recibir avisos por correo, usamos la dirección que facilites para enviarte avisos del servicio. El correo te dirige a la app para consultar los detalles. Puedes desactivar los avisos en cualquier momento. | If you choose to receive email notifications, we use the address you provide to send service notices. The email directs you to the app for details. You can turn these notices off at any time. |

### Validación antes de publicar cada cláusula

- Formulario: confirmar campos del punto 59, finalidad, responsable y contacto, base aplicable y aviso de tratamiento sensible. El mapa describe cifrado de extremo a extremo para formulario y plan. Confirmar destinatarios, acceso efectivo, copias en Central y borrado antes de extender esa afirmación a nuevas funciones.
- Fotos: separar progreso local, adjunto voluntario del chequeo y foto alimentaria con IA. Verificar permiso puntual, eliminación de metadatos, repositorio de almacenamiento, accesos, retención, copias de seguridad y efecto de borrado. Conservar la condición de verificación específica de iPhone.
- Versiones: distinguir borrador Central, versión entregada, historial y PDF descargado. Probar borrado de versiones, adjuntos huérfanos y cachés del servidor/cliente. Explicar el destino de exportaciones voluntarias y cuándo una copia local se borra por separado. Confirmar plazos reales por tipo y obligaciones legales de retención.
- Correo: mantener opcional y condicionado a la futura activación. Registrar proveedor y subprocesadores tras la decisión del punto 58, categorías de metadatos de entrega, plazos, retirada y transferencia aplicable. Cliente de prueba y revisión de payload del proveedor deben demostrar asunto y cuerpo genéricos, sin objetivos, diagnósticos, fotos ni contenido de planes. Evitar datos sensibles en el enlace y desactivar seguimiento comercial.
- Claude coteja implementación y actualiza mapa, avisos y declaraciones Apple/Google con el mismo inventario de flujos. El abogado valida derechos, plazos, jurisdicciones y redacción final ES/EN. Usar datos ficticios para la prueba de borrado y la verificación del tráfico.

Fuentes: [Ley dominicana 172-13, ficha oficial vigente](https://www.sb.gob.do/regulacion/leyes/ley-no-172-13-proteccion-de-los-datos/), [Apple §5.1](https://developer.apple.com/app-store/review/guidelines/#privacy).
