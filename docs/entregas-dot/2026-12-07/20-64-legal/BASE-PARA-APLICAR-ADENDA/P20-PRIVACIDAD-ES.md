# Come Feliz · Política de privacidad

> BORRADOR DE PRODUCCIÓN PARA REVISIÓN LEGAL. NO PUBLICAR.

Vigencia: [FECHA DE VIGENCIA].

**Come Feliz** («la app») es una aplicación de registro alimentario y entrenamiento. El responsable de los datos («nosotros») es **[OPERADOR LEGAL]**, con domicilio en [DOMICILIO Y PAÍS], correo de privacidad [CORREO DE PRIVACIDAD] y soporte [CORREO DE SOPORTE]. Esta política explica qué datos usa la app, para qué los usa, con quién se comparten y cuánto tiempo se guardan.

## Resumen

- No necesitas una cuenta: no te pedimos correo ni contraseña. Si quieres, puedes vincular tus compras con Apple o con Google (opcional); aun así no guardamos tu correo ni tu nombre. La app puede pedirte un nombre de pila opcional, que se queda solo en tu teléfono.
- Tu diario de comidas, peso, agua, perfil y ajustes se guardan en tu dispositivo, no en nuestros servidores.
- Antes de tu primera foto con IA te pedimos permiso para enviarla a Anthropic. No conservamos la imagen enviada en el servidor de Come Feliz; Anthropic aplica las condiciones de su servicio.
- No vendemos tus datos personales.

## 1. Datos que se guardan en tu dispositivo

Tu nombre de pila (si decides escribirlo), tu diario de comidas, tus registros de peso y agua, tu perfil (los datos que usas para calcular tu meta, como estatura, peso u objetivo) y tus ajustes se guardan en tu teléfono. No se envían a nuestros servidores. Si desinstalas la app, estos datos se borran. La app te permite exportarlos o hacer una copia de seguridad; tú decides dónde guardar ese archivo. En el modo Avanzado puedes guardar medidas del cuerpo (también solo en tu teléfono y en tus copias de seguridad) y fotos de progreso: esas fotos se guardan solo en tu teléfono, sin la ubicación, no se envían a nadie y no van en las copias de seguridad de Come Feliz. Lo mismo vale para las fotos que tomas para anotar una comida después: solo se envían a analizar si tú lo pides (con el aviso de la sección 2) y se borran cuando marcas que ya la anotaste.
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

Retos y planes con Marcos Feliz, cuando estén disponibles: para comprarlos hace falta una cuenta vinculada con Apple o Google. Nuestro servidor guarda el registro de cada compra (número de transacción, producto, fecha y, si la hubo, la devolución), el estado de cada reto o plan (en qué día empezó, cuándo termina y si lo pausaste) y las marcas de avance que hagas en la app (qué comidas, series y días marcaste). Las usamos solo para darte acceso a tu reto o plan en tus teléfonos. Se borran con «Borrar mis datos del plan» o al eliminar la cuenta; el registro mínimo de la compra se conserva para que la misma compra no cuente dos veces.

## 5. Anuncios

La versión gratuita muestra anuncios de Google AdMob. Al abrir la app, el SDK de Google consulta primero si en tu país hace falta un formulario de consentimiento y, si corresponde según la configuración y el territorio, te lo muestra; solo después se inicia la publicidad. AdMob puede usar el identificador de publicidad de tu dispositivo y datos técnicos similares para mostrar y medir anuncios. En iPhone se te pide permiso mediante App Tracking Transparency (ATT): si no lo das, la app pide a AdMob solo anuncios no personalizados. En Android no existe ese permiso: donde no se exige el formulario, AdMob puede usar el ID de publicidad salvo que lo borres o desactives en los ajustes del teléfono (Ajustes → Google → Anuncios, o Privacidad → Anuncios). Cuando esté disponible, puedes revisar o cambiar tu elección en Ajustes → «Privacidad de anuncios»; el tipo de anuncio o la posibilidad de mostrarlo depende de tu elección y de la configuración aplicable. Los planes de pago no muestran anuncios ni inician AdMob. Más información: [cómo usa Google los datos](https://policies.google.com/technologies/partner-sites).

## 6. Plan Coach y códigos de coach

Los códigos que te da tu coach son códigos oficiales de Apple (códigos de oferta) o de Google (códigos promocionales) y se canjean en la App Store o en Google Play. Cada código te da un mes del plan Coach. Apple o Google procesan el canje como cualquier compra; nosotros solo sabemos, a través de RevenueCat, que ese producto se compró y cuándo: no recibimos tu nombre ni tu correo. Los antiguos códigos propios de la app (formato MF-XXXX-XXXX) están desactivados.
Con el plan Coach puedes enviarle a tu coach un resumen de tu día o de tu semana: tu nombre si lo escribiste, las fechas, calorías y macros, los días anotados y el agua; el peso, solo si lo activas. Tú eliges qué datos van y lees el mensaje antes de enviarlo. Solo se envía si tú lo decides: la app abre WhatsApp con el mensaje escrito y eres tú quien lo manda desde tu cuenta. El resumen no pasa por nuestro servidor; el coach lo recibe en su WhatsApp para darte seguimiento.
Tu coach puede escribir mensajes cortos que la app te muestra en Hoy (para todos o solo para sus clientes del plan Coach). Si activas «Mensajes del coach como notificación», guardamos en nuestro servidor el identificador de notificaciones de tu teléfono junto con tu identificador seudónimo de compras y tu idioma, y el mensaje se entrega a través del servicio de notificaciones de Expo y de Apple o Google. Si lo apagas, lo borramos.

### Chat con tu coach y archivos (PDF)

Si tu plan incluye el chat con Marcos Feliz, tus mensajes, tus notas de voz y los archivos PDF (por ejemplo tu plan) viajan **cifrados de extremo a extremo**: nuestro servidor solo guarda texto cifrado y no puede leerlos. Los mensajes de texto se guardan en el servidor hasta 12 meses, y las notas de voz y los PDF, 90 días; después se borran. Pasados esos plazos ya no puedes volver a descargar un PDF del servidor, así que guárdalo antes. Además, tu teléfono y el equipo de Marcos Feliz guardan una copia descifrada para que puedas leerlos: tú decides qué haces con lo que guardas o compartes desde la app. Si Marcos Feliz usa su asistente con inteligencia artificial para preparar una respuesta o un resumen, el texto de ese chat, ya descifrado en su programa, se envía a Anthropic (Claude) para redactar un borrador; el programa está diseñado para sustituir el nombre y los datos de contacto reconocidos, pero el texto puede conservar detalles que tú hayas escrito. El texto procesado para el borrador no se guarda en el servidor de Come Feliz; se aplican las condiciones de Anthropic. El asistente también puede resumir mensajes o clasificar conversaciones para seleccionar una respuesta básica ya aprobada; el coach puede incluir sus notas o etiquetas si las selecciona. Las notas de voz y los PDF no se envían a este asistente. Las respuestas automáticas, si Marcos Feliz las enciende, solo envían textos que él mismo aprobó antes, y no sirven como servicio de emergencias: si estás en peligro, llama al 911 o a tu número de emergencias.

### Planes personalizados y archivos de seguimiento

Al contratar un plan personalizado, es posible que decidas enviar al coach tus objetivos, preferencias alimentarias, experiencia de entrenamiento y, si lo indicas, información de bienestar como alergias, dolores o lesiones. Las respuestas del formulario y el plan entregado se guardan cifrados de extremo a extremo para ti y tu coach. El formulario se conserva durante el servicio y lo puedes borrar en «Borrar mis datos del plan» o al eliminar la cuenta. El plan puede conservarse hasta que lo retire el coach, o hasta que borres los datos de la compra o la cuenta, según corresponda. Las copias descargadas o compartidas fuera de la app se gestionan por separado.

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
- Chat con tu coach (copia cifrada del servidor): mensajes de texto, 12 meses; notas de voz y archivos PDF, 90 días. Tu teléfono y el del coach pueden conservar su copia.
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

Los datos de tu dispositivo se borran al desinstalar la app (o al borrar los datos de la app en los ajustes del teléfono). Para pedir que eliminemos los datos que nuestro servidor asocia a tu identificador seudónimo de compras (registros de análisis, contadores, caché y hora de la última sesión), escríbenos por WhatsApp al [WHATSAPP DE SOPORTE]. El registro de créditos por compra no contiene ese identificador y se conserva para que restaurar las compras no duplique los créditos. Si vinculaste tus compras con Apple o Google, puedes eliminar la cuenta vinculada en Ajustes → «Eliminar cuenta vinculada», incluso en un teléfono nuevo tras volver a vincular. Para iniciar una solicitud fuera de la app, usa [URL PÚBLICA DE SOLICITUD DE ELIMINACIÓN]. No se eliminan por esta vía copias que tú o el coach guardaron fuera del servidor, ni los registros mínimos de compra o revocación descritos arriba. Puedes comunicarte con [CORREO DE PRIVACIDAD] para solicitar acceso, corrección, eliminación u otros derechos que te reconozca la ley aplicable; podemos comprobar tu identidad antes de responder. No envíes por soporte contraseñas, fotos ni datos médicos.

## 12. Cambios en esta política

Si cambiamos esta política, publicaremos la nueva versión en esta página con su fecha de vigencia. Si los cambios son importantes, también lo avisaremos en la app.

## 13. Contacto

**[OPERADOR LEGAL]** · Privacidad: [CORREO DE PRIVACIDAD] · Soporte: [CORREO DE SOPORTE].

