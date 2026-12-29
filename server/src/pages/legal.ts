/**
 * Public pages: /privacy, /terms, /support (required by the app stores) and /data (sources and licences
 * of the food data). Spanish by default, ?lang=en.
 */
import type { Env } from "../env";
import { appName, coachName, contactEmail, creditConfig, whatsappNumber } from "../env";
import { escapeHtml } from "../lib/http";
import { renderPage } from "./layout";
import { MACROS_INCLUDED_PHOTOS, PHOTO_PACK_SIZE } from "../../../src/lib/serviceCatalog";
import { CHAT_GRACE_DAYS, INTAKE_REFRESH_MONTHS } from "../../../src/lib/planPolicy";

export type PageKind = "privacy" | "terms" | "support" | "data" | "delete-account";
type Lang = "es" | "en";

interface Ctx {
  app: string; // escaped
  owner: string; // escaped
  phone: string; // escaped, human readable
  wa: string; // escaped https://wa.me/<number>
  email: string; // escaped, "" while not configured
  q: string; // "" or "?lang=en"
  plusPhotos: number; // credits included with Plus/Coach (one-time purchase)
  packPhotos: number; // credits per photo pack
  coachPhotos: number; // credits per Coach month
  coachDays: number; // days per Coach month
}

/** 18296101655 → "+1 (829) 610-1655". */
/** Address for privacy requests and data deletion (Cloudflare Email Routing forwards it to the owner). */
const PRIVACY_EMAIL = "privacidad@comefeliz.app";

export function formatPhone(digits: string): string {
  if (/^1\d{10}$/.test(digits)) {
    return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  return `+${digits}`;
}

const TITLES: Record<PageKind, Record<Lang, string>> = {
  privacy: { es: "Política de privacidad", en: "Privacy Policy" },
  terms: { es: "Términos de uso", en: "Terms of Use" },
  support: { es: "Soporte", en: "Support" },
  data: { es: "Datos de alimentos", en: "Food data" },
  "delete-account": { es: "Borrar tu cuenta", en: "Delete your account" },
};

const EFFECTIVE: Record<Lang, string> = {
  es: "Vigente desde el 9 de diciembre de 2026",
  en: "Effective December 9, 2026",
};

function privacyEs(c: Ctx): string {
  return `
<p><strong>${c.app}</strong> («la app») es una aplicación para contar calorías creada por <strong>${c.owner}</strong> («nosotros»). Esta política explica qué datos usa la app, para qué los usa, con quién se comparten y cuánto tiempo se guardan.</p>

<h2>Resumen</h2>
<ul>
  <li>No necesitas una cuenta: no te pedimos correo ni contraseña. Si quieres, puedes vincular tus compras con Apple o con Google (opcional); aun así no guardamos tu correo ni tu nombre. La app puede pedirte un nombre de pila opcional, que se queda solo en tu teléfono, salvo que lo incluyas en un resumen por WhatsApp (sección 6).</li>
  <li>Tu diario de comidas, peso, agua, perfil y ajustes se guardan en tu dispositivo, no en nuestros servidores.</li>
  <li>Antes de tu primera foto con IA te pedimos permiso para enviarla a Anthropic. Las fotos no las guardamos.</li>
  <li>No vendemos tus datos personales.</li>
</ul>

<h2>1. Datos que se guardan en tu dispositivo</h2>
<p>Tu nombre de pila (si decides escribirlo), tu diario de comidas, tus registros de peso y agua, tu perfil (los datos que usas para calcular tu meta, como estatura, peso u objetivo) y tus ajustes se guardan en tu teléfono. No se envían a nuestros servidores; tu nombre solo sale del teléfono si tú lo incluyes en un resumen por WhatsApp (sección 6). Si desinstalas la app, estos datos se borran de este teléfono, pero no se borran las copias o transferencias del sistema (en Android, la copia de Google puede conservar tu diario; ver el párrafo siguiente), las copias que exportaste ni los datos de nuestro servidor. La app te permite exportarlos o hacer una copia de seguridad; tú decides dónde guardar ese archivo. En el modo Avanzado puedes guardar medidas del cuerpo (también solo en tu teléfono y en tus copias de seguridad) y fotos de progreso: esas fotos se guardan solo en tu teléfono, sin la ubicación, no se envían a nadie y no van en las copias de seguridad de Come Feliz. Lo mismo vale para las fotos que tomas para anotar una comida después: solo se envían a analizar si tú lo pides (con el aviso de la sección 2) y se borran cuando marcas que ya la anotaste.</p>
<p>La copia de seguridad del propio teléfono es otra cosa: la hacen Apple o Google en tu cuenta, si la tienes activada, y nosotros no la vemos. En iPhone, la app deja tu diario y tus fotos fuera de la copia de iCloud y de la del ordenador: para pasarlos a otro iPhone, guarda un respaldo de Come Feliz y restáuralo en el nuevo. En Android, la copia de Google incluye solo tu diario, y solo si el teléfono tiene bloqueo de pantalla (Google la cifra con él); tus fotos de progreso pasan a un teléfono nuevo solo si copias los datos de teléfono a teléfono, con cable o por wifi. En los dos puedes guardar cualquier foto de progreso donde quieras con su botón de compartir. La lista de alimentos de la app no va en esas copias: la app la vuelve a crear. Lo que solo vale para el teléfono anterior (la cuenta vinculada, las compras guardadas en el teléfono, tu permiso para la IA y los recordatorios programados) no pasa al nuevo: allí se comprueba o se pide otra vez.</p>

<h2>2. Fotos analizadas con inteligencia artificial</h2>
<p>Antes de tu primera foto con IA, la app te pide permiso para enviar tus fotos a Anthropic. Cuando usas esta función, la foto se envía a nuestro servidor y, desde allí, a <strong>Anthropic</strong> (el modelo de IA Claude), con el único fin de estimar los alimentos del plato y sus calorías y nutrientes. A Anthropic solo le llega la foto con las instrucciones del análisis: ni tu nombre, ni tu diario, ni tus identificadores. Nosotros no guardamos las fotos: se procesan y se descartan. Si en el futuro cambiamos de proveedor de IA, la app te volverá a pedir permiso antes de enviar ninguna foto. Puedes retirar este permiso cuando quieras en Ajustes → «Fotos con IA»: tus fotos siguientes no se enviarán hasta que vuelvas a aceptar. Anthropic las trata como proveedor de servicios según su <a href="https://www.anthropic.com/legal/privacy">política de privacidad</a>.</p>
<p>Para aplicar el límite diario de fotos y evitar cobros duplicados, nuestro servidor guarda, asociado a tu identificador anónimo de compras: cuántas fotos analizaste cada día y un registro de cada análisis con el resultado nutricional (los alimentos y cantidades estimados), si salió bien o por qué falló, el modelo usado y el número de «tokens» consumidos. Ese registro nunca incluye la foto.</p>
<p>Si usas «Reportar un problema con este resultado» después de una foto con IA, nuestro servidor guarda, asociado a tu identificador anónimo de compras: el motivo que elegiste, tu comentario si escribes uno y lo que la app te mostró (los alimentos, sus gramos y sus calorías). Nunca la foto. Lo usamos solo para revisar y mejorar la foto con IA, y se borra a los 180 días o al eliminar tu cuenta vinculada.</p>

<h2>3. Búsqueda de productos y códigos de barras</h2>
<p>La búsqueda de alimentos por nombre funciona dentro de la app. Cuando escaneas un código de barras, el código se envía primero a nuestro servidor, que lo busca en su lista de productos y no lo guarda. Si no lo encuentra, o cuando pides buscar un producto por su nombre en el supermercado, el código o el texto buscado se envían a <a href="https://world.openfoodfacts.org/privacy">Open Food Facts</a>, una base de datos abierta de alimentos. En ninguno de los dos casos enviamos datos que te identifiquen, aunque, como en cualquier conexión a internet, se recibe la dirección IP de tu conexión. Las fuentes de los datos de alimentos están en <a href="/data${c.q}">Datos de alimentos</a>.</p>
<p>Si anotas comidas por voz, usas el dictado del teclado de tu teléfono: Apple o Google convierten tu voz en texto según los ajustes de tu teléfono y sus propias políticas. Come Feliz no graba audio ni pide permiso de micrófono; solo recibe el texto, que se interpreta en el teléfono sin enviarlo a nuestro servidor.</p>

<h2>4. Compras</h2>
<p>Las compras las procesan Apple (App Store) o Google (Google Play); nosotros no recibimos los datos de tu tarjeta. Usamos <a href="https://www.revenuecat.com/privacy">RevenueCat</a> para gestionar y restaurar las compras mediante un identificador de usuario anónimo, que no contiene tu nombre ni tu correo. La app lo obtiene de una clave aleatoria que crea en tu teléfono y guarda en su almacenamiento seguro (no se copia a otros dispositivos ni a las copias de seguridad); con esa clave demuestra a nuestro servidor que las peticiones vienen de tu teléfono, sin que la clave privada salga nunca de él. Nuestro servidor consulta a RevenueCat, con ese identificador, tus permisos y tu lista de compras (qué productos compraste, cuándo y si fueron reembolsados) para comprobar si tienes acceso a las herramientas de pago (Macros Avanzada, Rutina Avanzada o la Versión completa) y calcular tus créditos de fotos con IA. Guarda temporalmente el resultado de esa consulta y, por cada compra que da créditos (identificada por el número de transacción de la tienda), cuántos créditos da y cuántos se han usado; así, restaurar tus compras en otro teléfono no duplica los créditos (ver «Cuánto tiempo guardamos los datos»).</p>

<h3>Vincular tus compras con Apple o Google (opcional)</h3>
<p>En Ajustes puedes vincular tus compras con «Iniciar sesión con Apple» o con Google, para usar tus compras, tus créditos de fotos con IA y tus retos y planes en otro teléfono. Es opcional: sin vincular, la app funciona igual, y tu diario nunca sale de tu teléfono. Al vincular, Apple o Google envían a la app un comprobante firmado de tu inicio de sesión, que nuestro servidor verifica. Guardamos solo el identificador opaco que Apple o Google asignan a tu cuenta para esta app (no tu correo, tu nombre ni tu foto, aunque Google los incluya en el comprobante), el identificador anónimo de compras de la cuenta vinculada y, por cada teléfono vinculado, un resumen (hash) de su clave pública con la fecha en que se vinculó y la de su último uso. No guardamos el comprobante: solo un hash suyo hasta que caduca, para que no se pueda usar dos veces. Usamos estos datos únicamente para comprobar que un teléfono pertenece a la misma persona antes de darle acceso a esas compras. En Ajustes puedes desvincular un teléfono o eliminar la cuenta vinculada (te pediremos iniciar sesión otra vez). Al eliminarla borramos el identificador de Apple o Google, los teléfonos vinculados y su relación con el identificador de compras; tus compras siguen en Apple, Google y RevenueCat. Cuando quitas un teléfono de la cuenta, o sales de ella desde ese teléfono, guardamos que ese teléfono fue quitado (el resumen de su clave, el identificador de compras de la cuenta y la fecha), para que no pueda volver a usar esas compras sin iniciar sesión otra vez; ese registro se conserva aunque elimines la cuenta. Con Apple también puedes retirar el acceso en los ajustes del iPhone (tu nombre → «Iniciar sesión con Apple»).</p>

<p>Retos y planes con ${c.owner}, cuando estén disponibles: para comprarlos hace falta una cuenta vinculada con Apple o Google. Nuestro servidor guarda el registro de cada compra de retos, planes, herramientas y fotos (número de transacción, producto, fecha y, si la hubo, la devolución; se conserva como historial aunque haya devolución), el estado de cada reto o plan (en qué día empezó, cuándo termina y si lo pausaste) y las marcas de avance que hagas en la app (qué comidas, series y días marcaste). Las usamos solo para darte acceso a tu reto o plan en tus teléfonos. Se borran con «Borrar mis datos del plan» o al eliminar la cuenta; el registro mínimo de la compra se conserva para que la misma compra no cuente dos veces.</p>

<h2>5. Anuncios</h2>
<p>La versión gratuita muestra anuncios de Google AdMob. Al abrir la app, el SDK de Google consulta primero si en tu país hace falta un formulario de consentimiento y, donde la ley lo exige, te lo muestra; solo después se inicia la publicidad. AdMob puede usar el identificador de publicidad de tu dispositivo y datos técnicos similares para mostrar y medir anuncios. La app pide a AdMob solo anuncios para todo público (clasificación G). En iPhone, solo cuando el consentimiento anterior permite pedir anuncios, se te pide permiso mediante App Tracking Transparency (ATT). Si lo autorizas, AdMob puede usar el identificador de publicidad y los datos de publicidad de tu iPhone para rastreo (relacionarlos con datos de apps y sitios web de otras empresas) y para anuncios personalizados. Si no lo das, la app pide a AdMob solo anuncios no personalizados; eso no significa que AdMob deje de tratar datos: sigue tratando los datos técnicos que necesita para mostrar los anuncios, medirlos y evitar fraudes, según la política de Google. Puedes cambiar tu respuesta cuando quieras en Ajustes de iOS → Privacidad y seguridad → Rastreo; la app la vuelve a leer cuando regresas a ella. Debajo del anuncio, en iPhone, el enlace «Reportar este anuncio» abre tu app de correo (sección 7). Una versión de la app sin anuncios configurados no inicia AdMob ni te pide el permiso de rastreo. En Android no existe ese permiso: donde no se exige el formulario (por ejemplo, en República Dominicana), AdMob puede usar el ID de publicidad salvo que lo borres o desactives en los ajustes del teléfono (Ajustes → Google → Anuncios, o Privacidad → Anuncios). Si retiras tu consentimiento en Ajustes → «Privacidad de anuncios» dentro de la app (cuando aplica), la app deja de pedir anuncios. No hay anuncios ni se inicia AdMob mientras tengas una compra que los quite: Macros Avanzada, Rutina Avanzada o la Versión completa; un plan con coach mientras dura; un reto mientras dura. Si tienes varias a la vez, los anuncios no vuelven hasta que termine la última. Más información: <a href="https://policies.google.com/technologies/partner-sites">cómo usa Google los datos</a>.</p>

<h2>6. Códigos, resúmenes y mensajes del coach</h2>
<p>La versión de la app que se publica en las tiendas no canjea códigos: todo se compra dentro de la app con Apple o Google. Los antiguos códigos propios de la app (formato MF-XXXX-XXXX) están desactivados. Si en una versión de prueba canjeas un código oficial de Apple o de Google, nosotros solo sabemos, a través de RevenueCat, que ese producto se compró y cuándo: no recibimos tu nombre ni tu correo.</p>
<p>El seguimiento de los planes con coach es por el chat de la app (más abajo, en esta sección 6). Si una compra anterior tuya lo incluía, puedes además enviarle a tu coach un resumen de tu día o de tu semana por WhatsApp: tu nombre si lo escribiste, las fechas, calorías y macros, los días anotados y el agua; el peso, solo si lo activas. Tú eliges qué datos van y lees el mensaje antes de enviarlo. Solo se envía si tú lo decides: la app abre WhatsApp con el mensaje escrito y eres tú quien lo manda desde tu cuenta. Marcos lo recibe en el WhatsApp de Come Feliz, con tu número de teléfono y tu nombre de perfil de WhatsApp, como cualquier mensaje. El resumen no pasa por nuestro servidor.</p>
<p>Tu coach puede escribir mensajes cortos que la app te muestra en Hoy (para todos o solo para sus clientes con un plan). Si activas «Mensajes del coach como notificación», guardamos en nuestro servidor el identificador de notificaciones de tu teléfono junto con tu identificador anónimo de compras y tu idioma, y el mensaje se entrega a través del servicio de notificaciones de Expo y de Apple o Google. Si lo apagas, lo borramos.</p>

<h3>Chat con tu coach y archivos (PDF)</h3>
<p>Si tu plan incluye el chat con ${c.owner}, tus mensajes, tus notas de voz y los archivos PDF (por ejemplo tu plan) viajan <strong>cifrados de extremo a extremo</strong>: nuestro servidor solo guarda texto cifrado y no puede leerlos. Quién puede leerlos: tú y los dos coaches del equipo, para darte soporte. Los coaches de Come Feliz son Marcos Feliz y Génesis Vargas, coaches de fitness y de transformación (no médicos ni nutricionistas); los dos usan el mismo programa del coach con la misma llave de cifrado, así que cualquiera de los dos puede leer tu chat, tus notas de voz y archivos, tu formulario de salud y las medidas y fotos de tu revisión semanal, aunque solo uno de ellos atienda tu plan: así cualquiera de los dos puede darte soporte. Los mensajes de texto se guardan en el servidor hasta 12 meses, y las notas de voz y los PDF del chat, 90 días; después se borran. El PDF de tu plan se guarda mientras el plan se prepara, está entregado, en curso o en pausa, y ${CHAT_GRACE_DAYS} días más después de su último día; después, a los 90 días de enviarlo, se borra. Pasados esos plazos ya no puedes volver a descargar un PDF del servidor, así que guárdalo antes. Además, tu teléfono y el equipo de ${c.owner} guardan una copia descifrada para que puedas leerlos: tú decides qué haces con lo que guardas o compartes desde la app. Si ${c.owner} usa su asistente con inteligencia artificial para preparar una respuesta o un resumen, su programa envía a nuestro servidor el texto de ese chat, ya descifrado, y tu nombre si lo tiene. Nuestro servidor intenta quitar de ese texto tu nombre y tus datos de contacto (correo, teléfono, enlaces y usuarios), aunque no siempre lo consigue, y después lo envía a Anthropic (Claude) para redactar un borrador; tu nombre no se envía aparte a Anthropic. Con el texto pueden ir también hace cuántos días se escribió cada mensaje; solo si el coach lo pide, sus notas privadas sobre ti; y, en los resúmenes, el nombre de tu plan, los días desde tu último mensaje y desde la última respuesta del coach, cuántos mensajes tuyos no ha leído y, solo si el coach lo pide, sus etiquetas sobre ti. Las notas pasan por el mismo intento de quitar datos personales; el nombre del plan y las etiquetas, no. Nuestro servidor no guarda nada de esto ni lo escribe en sus registros, y Anthropic lo trata como proveedor de servicios. Las respuestas automáticas, si ${c.owner} las enciende, solo envían textos que él mismo aprobó antes, y no sirven como servicio de emergencias: si estás en peligro, llama al 911 o a tu número de emergencias.</p>
<p>Formulario de salud: al comprar un plan respondes un formulario (tu objetivo, tu experiencia, los días y el lugar donde entrenas, tus comidas, lo que no comes, tus alergias a alimentos y los dolores, lesiones u otra información de salud que decidas contar). Sale de tu teléfono cifrado de extremo a extremo para el programa del coach y para ti: el servidor guarda la caja cifrada y no puede leerla. Lo pueden leer tú, Marcos Feliz y Génesis Vargas. Se guarda sin límite de tiempo, también después de que termine tu plan (para que puedas renovar la misma línea sin repetirlo), y se borra al momento con «Borrar mis datos del plan» o al eliminar tu cuenta vinculada. Si compras un plan nuevo o una renovación y tu último formulario tiene más de ${INTAKE_REFRESH_MONTHS} meses, te pedimos uno nuevo en vez de usar el anterior.</p>
<p>Tu plan y sus versiones: cuando ${c.owner} ajusta tu plan, el servidor guarda cada versión cifrada de extremo a extremo (no puede leerlas), junto con la nota «Qué cambió», que también va cifrada, para que puedas consultar las anteriores en «Mi plan». Se borran al retirar el plan, con «Borrar mis datos del plan» o al eliminar la cuenta. El aviso «Tu plan se actualizó» no lleva el contenido.</p>
<p>Revisión semanal: el recordatorio es una notificación local que programa tu teléfono, sin contenido; el día y la hora se quedan en el teléfono. Las medidas (cintura y cadera) y las fotos de progreso son opcionales. Las medidas van dentro del mensaje cifrado de la revisión. Las fotos solo salen del teléfono si activas «Enviar las fotos»: antes se reducen y se les quitan los datos de ubicación, y viajan cifradas de extremo a extremo como los demás adjuntos del chat; el servidor las guarda 90 días sin poder verlas y después las borra. ${c.owner} las ve en su programa, sin guardarlas en disco. Si no activas el envío, las fotos se guardan solo en tu teléfono, con tus fotos de progreso. La app no interpreta tus medidas ni tus fotos.</p>

<h2>7. Datos técnicos</h2>
<p>Nuestro servidor funciona en Cloudflare. Como cualquier servicio web, procesa datos técnicos como la dirección IP para responder a la app y proteger el servicio. Para evitar abusos, contamos por dirección IP las consultas de compras a RevenueCat y las sesiones que abren los teléfonos nuevos, por teléfono (un resumen cifrado de su clave, no su número ni su nombre) las sesiones que abre cada uno, y por identificador de compras, las actualizaciones que pide la app. Para que una sesión no se pueda reutilizar, guardamos la hora de la última sesión de cada identificador. Nuestros registros técnicos nunca incluyen tus fotos ni los comprobantes o identificadores de Apple o Google. Todas las conexiones están cifradas (HTTPS).</p>
<p>Dos opciones abren tu app de correo con un mensaje para Marcos, que tú lees y decides si envías: «Enviar reporte a Marcos», en Diagnóstico técnico, lleva solo datos técnicos (la versión de la app, si es iPhone o Android, la versión de su base de datos, qué pruebas salieron bien y un resumen del estado de los anuncios), sin tu diario, tus datos de salud ni tu nombre; y «Reportar este anuncio», debajo del anuncio en iPhone, lleva lo que tú escribas sobre ese anuncio (si no hay app de correo, se abre la página de soporte). Si lo envías, Marcos recibe también tu dirección de correo, como en cualquier correo.</p>

<h2>8. Cuánto tiempo guardamos los datos</h2>
<ul>
  <li>Fotos: no se guardan.</li>
  <li>Registros de cada análisis con IA (resultado nutricional, modelo y tokens, nunca la foto): se borran entre 2 y 3 días después.</li>
  <li>Contadores diarios de fotos: se borran a los 45 días.</li>
  <li>Reportes de un resultado de la foto con IA (motivo, comentario y lo que mostró la app, nunca la foto): 180 días, o hasta que elimines tu cuenta vinculada.</li>
  <li>Resultado de la consulta a RevenueCat (permisos y créditos de fotos calculados): vale como máximo 1 hora (60 segundos si no tienes acceso) y se borra en un máximo de 24 horas.</li>
  <li>Registro de créditos por compra (número de transacción de la tienda, producto, fecha, créditos que da y créditos usados; no incluye tu identificador de compras, salvo en un acceso regalado directamente desde RevenueCat): se conserva sin fecha de borrado, porque si lo borráramos, restaurar las compras volvería a dar los mismos créditos. Si una compra se reembolsa, sus créditos dejan de contar.</li>
  <li>Contadores de consultas de compras y de sesiones (por dirección IP, por teléfono y por identificador de compras): se borran entre 48 y 72 horas después.</li>
  <li>Hora de la última sesión de la app (con tu identificador anónimo): se borra entre 1 y 2 días después de esa sesión.</li>
  <li>Chat con tu coach (siempre cifrado): mensajes de texto, 12 meses; notas de voz y archivos PDF, 90 días. PDF de tu plan: mientras el plan se prepara, está entregado, en curso o en pausa, y ${CHAT_GRACE_DAYS} días después de su último día; después, a los 90 días de enviarlo. Tu teléfono y el del coach pueden conservar su copia.</li>
  <li>Fotos de la revisión semanal (cifradas, solo si activas su envío): 90 días. Versiones de tu plan (cifradas): mientras el plan exista.</li>
  <li>Registro de lo que hizo el coach con tu plan (entregado o no viable, qué coach lo atiende y cada versión nueva, con su fecha; sin contenido): mientras exista tu cuenta vinculada; se borra al eliminarla.</li>
  <li>Cuenta vinculada, solo si decides vincular (identificador de Apple o Google, identificador de compras y hash de la clave de cada teléfono vinculado, con sus fechas): se conserva mientras la cuenta exista y se borra cuando la eliminas en la app. Desvincular un teléfono borra solo los datos de ese teléfono.</li>
  <li>Teléfonos quitados de una cuenta vinculada (resumen de la clave del teléfono, identificador de compras de la cuenta y fecha): se conservan sin fecha de borrado, también después de eliminar la cuenta, para que un teléfono quitado no recupere esas compras. Si ese teléfono vuelve a iniciar sesión en la cuenta, su registro se borra.</li>
  <li>Códigos de un solo uso para vincular (10 minutos) y hashes de comprobantes ya usados (hasta que caducan, como máximo 1 hora): se borran en un máximo de 24 horas después de caducar.</li>
  <li>Registro técnico de cada llamada a la IA (modelo, tokens, costo estimado y resultado; sin tus identificadores ni tus datos): 90 días.</li>
  <li>Avisos de RevenueCat sobre compras (solo el número del aviso, para no procesarlo dos veces): 30 días.</li>
  <li>Identificador de notificaciones del teléfono, solo si activas los mensajes del coach como notificación: hasta que lo apagues, o 60 días sin abrir la app.</li>
  <li>Mensajes del coach (no llevan datos tuyos): 30 días después de dejar de mostrarse.</li>
  <li>Registros de solicitudes de Cloudflare: Cloudflare puede conservarlos unos días, según su plan.</li>
  <li>Copia diaria de seguridad del servidor (comprimida, con las tablas de cuentas, compras, formularios, planes y mensajes, en un depósito privado de Cloudflare; el contenido sensible ya va cifrado de extremo a extremo): se conservan las últimas 14 y lo que borres puede seguir en ellas hasta 14 días. Los PDF y las fotos de revisión no van en las copias.</li>
</ul>

<h2>9. Venta de datos</h2>
<p>No vendemos ni alquilamos tus datos personales.</p>

<h2>10. Edad</h2>
<p>La app está pensada para personas adultas (18 años o más). No está dirigida a menores de edad y no recopilamos a sabiendas datos de menores.</p>

<h2 id="borrar">11. Cómo borrar tus datos</h2>
<p>Los datos de la app en tu teléfono se borran al desinstalarla (o al borrar los datos de la app en los ajustes del teléfono), o en la app con Ajustes → «Borrar todos mis datos de este teléfono», que la deja como recién instalada. Si no tienes cuenta vinculada, esa misma opción borra lo que nuestro servidor guarda de ese teléfono: los reportes de resultados de fotos con IA, el identificador de notificaciones, el resultado guardado de la consulta a RevenueCat, la reserva de cupo antes de pagar un plan y, si los hubiera, las llaves, los mensajes y los archivos del chat. Si en ese momento no hay conexión o el servidor no responde, los datos del teléfono se borran igual, la app te avisa y vuelve a intentar sola la parte del servidor cuando la abres con conexión; lo que no se llegue a borrar se borra solo en sus plazos (apartado 8). No hace falta escribirnos ni enviar un recibo. Desinstalar la app no borra las copias o transferencias del sistema (en Android, la copia de Google del teléfono puede conservar tu diario y devolverlo si vuelves a instalar la app), las copias que exportaste ni los datos de nuestro servidor.</p>
<p>Lo que no tiene contenido se borra solo en sus plazos (apartado 8): los contadores diarios de fotos, a los 45 días (si los borráramos antes, se reiniciaría el límite diario); los registros de cada análisis con IA, entre 2 y 3 días; la hora de la última sesión, entre 1 y 2 días; y los contadores de consultas y sesiones, entre 48 y 72 horas. El registro de créditos por compra no contiene tu identificador y se conserva para que restaurar las compras no duplique los créditos. Tus compras siguen en Apple o Google.</p>
<p>Qué conserva el borrado: «Borrar todos mis datos de este teléfono» deja la clave anónima del teléfono (para que no pierdas tus compras) y no borra los contadores diarios de fotos. Al eliminar una cuenta vinculada se borran tus datos activos al momento, pero los datos eliminados pueden seguir, cifrados, hasta 14 días en las copias diarias de seguridad del servidor y luego se sobrescriben; también se conservan marcas vacías (sin contenido personal) de los planes borrados, para la integridad del historial de servicios.</p>
<p>Si vinculaste tus compras con Apple o Google, tu cuenta, tus planes, el chat y lo demás se borran con Ajustes → «Eliminar cuenta vinculada» (también desde un teléfono nuevo, después de vincularlo). En <a href="/delete-account${c.q}">Borrar tu cuenta</a> está qué se borra y qué se conserva.</p>

<h2>12. Cambios en esta política</h2>
<p>Si cambiamos esta política, publicaremos la nueva versión en esta página con su fecha de vigencia. Si los cambios son importantes, también lo avisaremos en la app.</p>

<h2>13. Contacto</h2>
<p>${c.owner} — <a href="${c.wa}">WhatsApp ${c.phone}</a></p>
<p>Privacidad y borrado de datos: <a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a>${c.email ? ` · Soporte y devoluciones: <a href="mailto:${c.email}">${c.email}</a>` : ""}</p>`;
}

function privacyEn(c: Ctx): string {
  return `
<p><strong>${c.app}</strong> ("the app") is a calorie-counting app made by <strong>${c.owner}</strong> ("we"). This policy explains what data the app uses, why, who it is shared with and how long it is kept.</p>

<h2>Summary</h2>
<ul>
  <li>You do not need an account: we never ask for an email or a password. If you want, you can link your purchases with Apple or Google (optional); even then we do not store your email or name. The app may ask for an optional first name, which stays only on your phone unless you include it in a WhatsApp summary (section 6).</li>
  <li>Your food diary, weight, water, profile and settings are stored on your device, not on our servers.</li>
  <li>Before your first AI photo we ask for your permission to send it to Anthropic. We do not store the photos.</li>
  <li>We do not sell your personal data.</li>
</ul>

<h2>1. Data stored on your device</h2>
<p>Your first name (if you choose to enter it), food diary, weight and water logs, profile (the details used to calculate your goal, such as height, weight or target) and settings are stored on your phone. They are not sent to our servers; your name only leaves the phone if you include it in a WhatsApp summary (section 6). If you uninstall the app, this data is deleted from this phone, but system backups or transfers (on Android, the Google backup may keep your diary; see the next paragraph), copies you exported and data on our server are not deleted. The app lets you export it or make a backup; you choose where to keep that file. In Advanced mode you can save body measurements (also only on your phone and in your backups) and progress photos: those photos are saved only on your phone, without the location, are not sent to anyone and are not in Come Feliz backups. The same goes for the photos you take to log a meal later: they are only sent for analysis if you ask (with the notice in section 2) and are deleted when you mark the meal as logged.</p>
<p>Your phone's own backup is a different thing: Apple or Google make it in your account, if it is on, and we don't see it. On iPhone, the app keeps your diary and your photos out of iCloud Backup and computer backups: to move them to another iPhone, save a Come Feliz backup and restore it on the new one. On Android, the Google backup includes only your diary, and only if the phone has a screen lock (Google encrypts it with it); your progress photos move to a new phone only if you copy your data phone to phone, by cable or Wi-Fi. On both, you can save any progress photo wherever you like with its share button. The app's food list is not in those backups: the app creates it again. What only applies to the old phone (the linked account, the purchases saved on the phone, your AI consent and the scheduled reminders) does not move to the new one: there it is checked or asked again.</p>

<h2>2. Photos analyzed with artificial intelligence</h2>
<p>Before your first AI photo, the app asks for your permission to send your photos to Anthropic. When you use this feature, the photo is sent to our server and from there to <strong>Anthropic</strong> (the Claude AI model), solely to estimate the foods on the plate and their calories and nutrients. Anthropic receives only the photo and the analysis instructions: not your name, your diary or your identifiers. We do not store the photos: they are processed and discarded. If we ever change AI provider, the app will ask for your permission again before sending any photo. You can withdraw this permission at any time in Settings → “AI photos”: your next photos won’t be sent until you agree again. Anthropic handles them as a service provider under its <a href="https://www.anthropic.com/legal/privacy">privacy policy</a>.</p>
<p>To enforce the daily photo limit and avoid duplicate charges, our server keeps, linked to your anonymous purchase identifier: how many photos you analyzed each day, and a record of each analysis with the nutrition result (the estimated foods and amounts), whether it succeeded or why it failed, the model used and the number of "tokens" consumed. That record never includes the photo.</p>
<p>If you use “Report a problem with this result” after an AI photo, our server keeps, linked to your anonymous purchase identifier: the reason you chose, your comment if you write one and what the app showed you (the foods, their grams and calories). Never the photo. We use it only to review and improve the AI photo, and it is deleted after 180 days or when you delete your linked account.</p>

<h2>3. Product search and barcodes</h2>
<p>Searching foods by name works inside the app. When you scan a barcode, the code is first sent to our server, which looks it up in its product list and does not store it. If it is not found, or when you ask to search grocery products by name, the code or the search text is sent to <a href="https://world.openfoodfacts.org/privacy">Open Food Facts</a>, an open food database. In neither case do we send data that identifies you, although, as with any internet connection, your connection's IP address is received. The sources of the food data are listed in <a href="/data${c.q}">Food data</a>.</p>
<p>If you log meals by voice, you use your phone keyboard’s dictation: Apple or Google turn your voice into text according to your phone’s settings and their own policies. Come Feliz does not record audio or ask for microphone access; it only receives the text, which is interpreted on the phone without sending it to our server.</p>

<h2>4. Purchases</h2>
<p>Purchases are processed by Apple (App Store) or Google (Google Play); we never receive your card details. We use <a href="https://www.revenuecat.com/privacy">RevenueCat</a> to manage and restore purchases through an anonymous app user ID, which does not contain your name or email. The app derives it from a random key it creates on your phone and keeps in the phone's secure storage (it is not copied to other devices or to backups); with that key it proves to our server that requests come from your phone, and the private key never leaves it. Using that ID, our server asks RevenueCat for your entitlements and your list of purchases (which products you bought, when, and whether they were refunded) to check whether you have access to the paid tools (Advanced Macros, Advanced Training or the Full version) and to calculate your AI photo credits. It keeps the answer for a short time and, for each purchase that gives credits (identified by the store's transaction number), how many credits it gives and how many have been used; this way, restoring your purchases on another phone does not duplicate the credits (see "How long we keep data").</p>

<h3>Linking your purchases with Apple or Google (optional)</h3>
<p>In Settings you can link your purchases with Sign in with Apple or with Google, so you can use your purchases, your AI photo credits and your challenges and plans on another phone. It is optional: without linking, the app works the same, and your diary never leaves your phone. When you link, Apple or Google give the app a signed proof of your sign-in, which our server verifies. We keep only the opaque identifier Apple or Google assign to your account for this app (not your email, name or photo, even if Google includes them in the proof), the anonymous purchase ID of the linked account and, for each linked phone, a hash of its public key with the date it was linked and when it was last used. We do not keep the proof itself: only a hash of it until it expires, so it cannot be used twice. We use this data only to check that a phone belongs to the same person before giving it access to those purchases. In Settings you can unlink a phone or delete the linked account (we will ask you to sign in again). When you delete it, we erase the Apple or Google identifier, the linked phones and their link to the purchase ID; your purchases stay with Apple, Google and RevenueCat. When you remove a phone from the account, or leave it from that phone, we record that the phone was removed (the hash of its key, the account's purchase ID and the date), so it cannot use those purchases again without signing in again; this record is kept even if you delete the account. With Apple you can also remove access in your iPhone settings (your name → Sign in with Apple).</p>

<p>Challenges and plans with ${c.owner}, when available: buying them needs an account linked with Apple or Google. Our server keeps the record of each purchase of challenges, plans, tools and photos (transaction number, product, date and, if there was one, the refund; kept as history even after a refund), the state of each challenge or plan (the day it started, when it ends and whether you paused it) and the progress marks you make in the app (which meals, sets and days you marked). We use them only to give you access to your challenge or plan on your phones. They are deleted with "Delete my plan data" or when you delete the account; the minimal purchase record is kept so the same purchase never counts twice.</p>

<h2>5. Ads</h2>
<p>The free version shows ads from Google AdMob. When the app opens, Google's SDK first checks whether a consent form is needed in your country and, where the law requires it, shows it to you; only then do ads start. AdMob may use your device's advertising identifier and similar technical data to show and measure ads. The app asks AdMob only for ads suitable for general audiences (rating G). On iPhone, only once the consent step allows ads to be requested, you are asked for permission through App Tracking Transparency (ATT). If you allow it, AdMob may use your iPhone's advertising identifier and advertising data for tracking (linking them with data from other companies' apps and websites) and for personalized ads. If you don't allow it, the app asks AdMob for non-personalized ads only; that does not mean AdMob stops processing data: it still processes the technical data it needs to show ads, measure them and prevent fraud, under Google's policy. You can change your answer at any time in iOS Settings → Privacy &amp; Security → Tracking; the app reads it again when you come back to it. Under the ad, on iPhone, the “Report this ad” link opens your mail app (section 7). A version of the app with no ads configured does not start AdMob or ask for the tracking permission. Android has no such permission: where the form isn't required (for example, in the Dominican Republic), AdMob may use the Advertising ID unless you delete or turn it off in the phone's settings (Settings → Google → Ads, or Privacy → Ads). If you withdraw your consent in Settings → "Ad privacy" inside the app (where it applies), the app stops requesting ads. There are no ads and AdMob is never started while you have a purchase that removes them: Advanced Macros, Advanced Training or the Full version; a coach plan while it lasts; a challenge while it lasts. If you have several at once, ads don't come back until the last one ends. Learn more about <a href="https://policies.google.com/technologies/partner-sites">how Google uses data</a>.</p>

<h2>6. Codes, summaries and messages from the coach</h2>
<p>The version of the app published in the stores does not redeem codes: everything is bought inside the app with Apple or Google. The app's former own codes (format MF-XXXX-XXXX) are disabled. If you redeem an official Apple or Google code in a test version, through RevenueCat we only learn that the product was purchased and when: we do not receive your name or email.</p>
<p>Follow-up for coach plans is through the in-app chat (below, in this section 6). If an earlier purchase of yours included it, you can also send your coach a summary of your day or week on WhatsApp: your name if you entered it, the dates, calories and macros, the days logged and water; weight, only if you turn it on. You choose which data goes in and read the message before sending it. It is sent only if you choose to: the app opens WhatsApp with the message ready and you send it from your own account. Marcos receives it on Come Feliz’s WhatsApp, with your phone number and your WhatsApp profile name, like any message. The summary does not go through our server.</p>
<p>Your coach can write short messages that the app shows you on Today (for everyone or only for clients with a plan). If you turn on “Messages from the coach as notifications”, we keep your phone’s notification identifier on our server together with your anonymous purchase ID and your language, and the message is delivered through Expo’s notification service and Apple or Google. If you turn it off, we delete it.</p>

<h3>Chat with your coach and files (PDF)</h3>
<p>If your plan includes the chat with ${c.owner}, your messages, voice notes and PDF files (for example your plan) travel <strong>end-to-end encrypted</strong>: our server only stores encrypted text and cannot read it. Who can read them: you and both coaches on the team, so either of them can support you. Come Feliz’s coaches are Marcos Feliz and Génesis Vargas, fitness and transformation coaches (not doctors or dietitians); both use the same coach program with the same encryption key, so either of them can read your chat, your voice notes and files, your health form and the measurements and photos of your weekly check-in, even if only one of them attends your plan, so either of them can support you. Text messages are kept on the server for up to 12 months, and voice notes and the chat’s PDFs for 90 days; after that they are deleted. Your plan’s PDF is kept while the plan is being prepared, delivered, running or paused, and for ${CHAT_GRACE_DAYS} more days after its last day; after that, it is deleted once 90 days have passed since it was sent. Once that time has passed you can no longer download a PDF from the server, so save it first. Your phone and ${c.owner}’s computer also keep a decrypted copy so you can read them: what you do with files you save or share from the app is up to you. If ${c.owner} uses the artificial-intelligence assistant of the coach’s program to prepare a reply or a summary, the program sends our server the text of that chat, already decrypted, and your name if it has it. Our server tries to remove your name and contact details (email, phone, links and usernames) from that text, although it may not always succeed, and then sends it to Anthropic (Claude) to draft a reply; your name is not sent to Anthropic separately. Along with the text there may also be how many days ago each message was written; only if the coach asks for it, the coach’s private notes about you; and, in summaries, your plan’s name, the days since your last message and since the coach’s last reply, how many of your messages are unread and, only if the coach asks for it, the coach’s tags about you. The notes go through the same attempt to remove personal data; the plan’s name and the tags do not. Our server does not store any of this or write it to its logs, and Anthropic processes it as a service provider. Automatic replies, if ${c.owner} turns them on, only send texts the coach approved beforehand, and they are not an emergency service: if you are in danger, call 911 or your local emergency number.</p>
<p>Health form: when you buy a plan you answer a form (your goal, your experience, the days and place you train, your meals, what you don’t eat, your food allergies and any pain, injuries or other health information you choose to share). It leaves your phone end-to-end encrypted for the coach’s program and for you: the server stores the encrypted box and cannot read it. You, Marcos Feliz and Génesis Vargas can read it. It is kept with no time limit, also after your plan ends (so you can renew the same line without filling it in again), and it is deleted at once with “Delete my plan data” or when you delete your linked account. If you buy a new plan or a renewal and your last form is more than ${INTAKE_REFRESH_MONTHS} months old, we ask you for a new one instead of using the old one.</p>
<p>Your plan and its versions: when ${c.owner} adjusts your plan, the server keeps each version end-to-end encrypted (it cannot read them), with the «What changed» note, also encrypted, so you can look at the earlier ones in «My plan». They are deleted when the plan is withdrawn, with «Delete my plan data» or when you delete the account. The «Your plan was updated» notice carries no content.</p>
<p>Weekly check-in: the reminder is a local notification your phone schedules, with no content; its day and time stay on the phone. Measurements (waist and hip) and progress photos are optional. Measurements go inside the encrypted check-in message. Photos only leave the phone if you turn on «Send the photos»: first they are made smaller and their location data is removed, and they travel end-to-end encrypted like the chat's other attachments; the server keeps them 90 days without being able to see them, then deletes them. ${c.owner} sees them in the coach's program, without saving them to disk. If you leave sending off, the photos are kept only on your phone, with your progress photos. The app does not interpret your measurements or your photos.</p>

<h2>7. Technical data</h2>
<p>Our server runs on Cloudflare. Like any web service, it processes technical data such as the IP address to respond to the app and protect the service. To prevent abuse, we count purchase checks sent to RevenueCat and the sessions opened by new phones per IP address, the sessions each phone opens per phone (a hash of its key, not its number or name), and the refreshes the app requests per purchase ID. So that a session cannot be reused, we keep the time of the last session of each ID. Our technical logs never include your photos or Apple or Google proofs or identifiers. All connections are encrypted (HTTPS).</p>
<p>Two options open your mail app with a message to Marcos, which you read and decide whether to send: “Send report to Marcos”, in Technical diagnostics, carries only technical data (the app version, whether it is an iPhone or Android, the version of its database, which checks passed and a summary of the state of ads), without your diary, your health data or your name; and “Report this ad”, under the ad on iPhone, carries what you write about that ad (if there is no mail app, the support page opens instead). If you send it, Marcos also receives your email address, as with any email.</p>

<h2>8. How long we keep data</h2>
<ul>
  <li>Photos: not stored.</li>
  <li>Records of each AI analysis (nutrition result, model and tokens, never the photo): deleted 2 to 3 days later.</li>
  <li>Daily photo counters: deleted after 45 days.</li>
  <li>Reports of an AI photo result (reason, comment and what the app showed, never the photo): 180 days, or until you delete your linked account.</li>
  <li>RevenueCat check result (calculated entitlements and photo credits): valid for at most 1 hour (60 seconds if you have no access) and deleted within 24 hours.</li>
  <li>Per-purchase credit record (store transaction number, product, date, credits it gives and credits used; it does not include your purchase ID, except for access granted directly from RevenueCat): kept with no deletion date, because if we deleted it, restoring purchases would give the same credits again. If a purchase is refunded, its credits stop counting.</li>
  <li>Purchase check and session counters (per IP address, per phone and per purchase ID): deleted 48 to 72 hours later.</li>
  <li>Time of the app's last session (with your anonymous ID): deleted 1 to 2 days after that session.</li>
  <li>Chat with your coach (always encrypted): text messages, 12 months; voice notes and PDF files, 90 days. Your plan’s PDF: while the plan is being prepared, delivered, running or paused, and for ${CHAT_GRACE_DAYS} days after its last day; after that, 90 days after it was sent. Your phone and the coach’s computer may keep their own copy.</li>
  <li>Weekly check-in photos (encrypted, only if you turn sending on): 90 days. Versions of your plan (encrypted): as long as the plan exists.</li>
  <li>Record of what the coach did with your plan (delivered or not viable, which coach attends it and each new version, with its date; no content): as long as your linked account exists; deleted when you delete it.</li>
  <li>Linked account, only if you choose to link (Apple or Google identifier, purchase ID and the key hash of each linked phone, with their dates): kept while the account exists and deleted when you delete it in the app. Unlinking a phone deletes only that phone's data.</li>
  <li>Phones removed from a linked account (the hash of the phone's key, the account's purchase ID and the date): kept with no deletion date, also after the account is deleted, so a removed phone cannot get those purchases back. If that phone signs in to the account again, its record is deleted.</li>
  <li>Single-use linking codes (10 minutes) and hashes of used proofs (until they expire, at most 1 hour): deleted within 24 hours after they expire.</li>
  <li>Technical record of each AI call (model, tokens, estimated cost and outcome; without your identifiers or your data): 90 days.</li>
  <li>RevenueCat purchase notices (only the notice number, so it isn't processed twice): 30 days.</li>
  <li>Your phone’s notification identifier, only if you turn on the coach’s messages as notifications: until you turn it off, or 60 days without opening the app.</li>
  <li>Coach messages (they carry no data about you): 30 days after they stop being shown.</li>
  <li>Cloudflare request logs: Cloudflare may keep them for a few days, depending on its plan.</li>
  <li>Daily server backup (compressed, with the tables of accounts, purchases, forms, plans and messages, in a private Cloudflare bucket; sensitive content is already end-to-end encrypted): the last 14 are kept, and what you delete may stay in them for up to 14 days. PDFs and check-in photos are not in the backups.</li>
</ul>

<h2>9. Sale of data</h2>
<p>We do not sell or rent your personal data.</p>

<h2>10. Age</h2>
<p>The app is intended for adults (18 years or older). It is not directed to minors and we do not knowingly collect data from minors.</p>

<h2 id="delete">11. Deleting your data</h2>
<p>The app's data on your phone is deleted when you uninstall it (or clear the app's data in your phone settings), or in the app with Settings → "Delete all my data from this phone", which leaves it as newly installed. If you have no linked account, that same option deletes what our server holds for that phone: the reports about AI photo results, the notification identifier, the saved RevenueCat answer, a slot held before paying for a plan and, if there are any, the chat keys, messages and files. If there is no connection at that moment or the server does not answer, the data on the phone is deleted anyway, the app tells you and tries the server part again by itself when you open it with a connection; whatever is not deleted expires on its own within its periods (section 8). You do not need to message us or send a receipt. Uninstalling the app does not delete system backups or transfers (on Android, the phone’s Google backup may keep your diary and bring it back if you install the app again), copies you exported or data on our server.</p>
<p>What has no content is deleted on its own schedule (section 8): the daily photo counters after 45 days (deleting them sooner would reset the daily limit); the records of each AI analysis within 2 to 3 days; the time of the last session within 1 to 2 days; and the purchase-lookup and session counters within 48 to 72 hours. The per-purchase credit record does not contain your ID and is kept so that restoring purchases does not duplicate credits. Your purchases stay with Apple or Google.</p>
<p>What deleting keeps: "Delete all my data on this phone" leaves the phone's anonymous key (so you do not lose your purchases) and does not delete the daily photo counters. Deleting a linked account deletes your active data right away, but deleted data may stay, encrypted, for up to 14 days in the server's daily backups and is then overwritten; empty markers (with no personal content) of deleted plans are also kept, for the integrity of the service history.</p>
<p>If you linked your purchases with Apple or Google, your account, plans, chat and the rest are deleted with Settings → "Delete linked account" (also from a new phone, after linking it). <a href="/delete-account${c.q}">Delete your account</a> says what is deleted and what is kept.</p>

<h2>12. Changes to this policy</h2>
<p>If we change this policy, we will post the new version on this page with its effective date. If the changes are significant, we will also let you know in the app.</p>

<h2>13. Contact</h2>
<p>${c.owner} — <a href="${c.wa}">WhatsApp ${c.phone}</a></p>
<p>Privacy and data deletion: <a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a>${c.email ? ` · Support and refunds: <a href="mailto:${c.email}">${c.email}</a>` : ""}</p>`;
}

function termsEs(c: Ctx): string {
  return `
<p>Al usar <strong>${c.app}</strong> aceptas estos términos. Si no estás de acuerdo, no uses la app. La app está pensada para personas adultas (18 años o más).</p>

<h2>1. No es consejo médico</h2>
<p>La app es una herramienta informativa para llevar el registro de lo que comes. No ofrece consejo médico ni nutricional y no sustituye a un médico, nutricionista u otro profesional de la salud. Consulta a un profesional antes de hacer cambios importantes en tu alimentación, sobre todo si tienes alguna condición de salud, estás embarazada o lactando, o tienes antecedentes de trastornos de la conducta alimentaria.</p>

<h2>2. Las cifras son estimaciones</h2>
<p>Las calorías y los nutrientes que muestra la app, incluidas las estimaciones de la foto con IA y los datos de productos de Open Food Facts, son aproximados y pueden ser inexactos. Revísalos y ajústalos cuando haga falta.</p>

<h2>3. Compras</h2>
<p>Las compras se procesan a través de Apple o Google. Los planes de pago único se compran una sola vez y puedes restaurarlos en otro dispositivo usando la misma cuenta de la tienda. Los paquetes de fotos con IA son productos consumibles: sus créditos se gastan al usarlos. Los reembolsos se piden a la tienda donde compraste (Apple o Google), que decide según sus políticas.</p>
<p>Retos y planes con ${c.owner}, cuando estén disponibles:</p>
<ul>
  <li>Para pedir un reembolso, hazlo a través de Apple o Google, la tienda donde pagaste: ellos deciden si devuelven todo, una parte o nada, y no hay devoluciones automáticas.</li>
  <li>Además, puedes escribirnos para que ${c.owner} revise tu caso (por ejemplo, si el plan no es adecuado para ti, si no te llegó o si todavía no has empezado un reto). ${c.owner} puede decidir, a su criterio, ayudarte con una solución o con la devolución; escribirnos no garantiza ninguna devolución.</li>
  <li>Puedes pausar un plan una vez, hasta 14 días, por enfermedad, viaje o lesión.</li>
  <li>Los resultados dependen de muchos factores y son individuales: no los prometemos ni los garantizamos.</li>
  <li>Para que revisemos tu caso, ${c.email ? `escríbenos un correo a <a href="mailto:${c.email}">${c.email}</a>` : "escríbenos un correo (publicaremos la dirección aquí antes de que se puedan comprar)"}. Si prefieres, también por <a href="${c.wa}">WhatsApp al ${c.phone}</a> (escribe solo lo necesario; no mandes datos de salud). Cada caso se revisa de forma individual, fuera de la app; no se tramitan devoluciones dentro de la app.</li>
  <li>Si hay devolución, el dinero lo devuelve la tienda donde pagaste. En iPhone solo tú puedes pedírselo a Apple, y Apple decide si devuelve todo o una parte; si lo necesitas, te decimos cómo pedirlo.</li>
</ul>
<p>Nada de esta sección limita los derechos que te reconocen las leyes de protección al consumidor de tu país.</p>

<h2>4. Foto con IA</h2>
<p>Cada foto analizada con IA gasta un crédito, solo cuando recibes el resultado del análisis (también si la IA no encuentra comida en la foto y te lo indica). Si el análisis falla por cualquier motivo (por ejemplo, tarda demasiado, la IA no puede o no quiere analizar la foto, o el servicio da un error), el crédito se devuelve y la foto no cuenta para el límite diario. Macros Avanzada y la Versión completa incluyen ${MACROS_INCLUDED_PHOTOS} fotos (una sola vez por cuenta) y cada paquete de fotos suma ${PHOTO_PACK_SIZE}; los planes con coach no incluyen fotos. Los créditos comprados no vencen, y los de compras anteriores (paquetes de ${c.packPhotos}, Plus, Coach o meses de Coach) se conservan. Además, para evitar abusos, hay un límite diario de fotos por persona, de análisis fallidos por persona y de fotos analizándose a la vez. La función puede cambiar, fallar o no estar disponible temporalmente.</p>

<h2>5. Herramientas, retos y planes</h2>
<p>Macros Avanzada, Rutina Avanzada y la Versión completa son compras únicas: son tuyas para siempre y quitan los anuncios. Un plan con coach te da la Versión completa y quita los anuncios mientras dura; un reto quita los anuncios mientras dura. No se puede tener dos planes con coach a la vez; al terminar uno, puedes renovar la misma línea sin repetir el formulario. Hay un número máximo de planes nuevos por semana: si se llena, la app no deja pagar hasta la semana siguiente. Los antiguos escalones Básico, Plus y Coach ya no se venden; quien los tenga conserva lo que compró.</p>
<p>Retos y planes, cuando estén disponibles: los preparan Marcos Feliz y Génesis Vargas, coaches de fitness y de transformación, no médicos ni nutricionistas. Sus retos y planes no son un tratamiento ni consejo médico (sección 1).</p>
<p>El acompañamiento del reto de 28 días es en grupo, por WhatsApp: cada edición del reto tiene su propio grupo de WhatsApp. No compartas en el grupo datos de salud ni fotos tuyas: eso va por la app. El grupo no es un canal para cotizar ni cobrar: las compras se hacen solo dentro de la app.</p>

<h2>6. Uso aceptable</h2>
<p>No uses la app con fines ilegales ni intentes dañar, saturar o abusar del servicio (por ejemplo, enviando solicitudes automatizadas).</p>

<h2>7. Responsabilidad</h2>
<p>La app se ofrece «tal cual». En la medida en que lo permita la ley, no somos responsables de daños derivados del uso de la app o de sus estimaciones.</p>

<h2>8. Cambios</h2>
<p>Podemos actualizar estos términos. Publicaremos la nueva versión en esta página con su fecha de vigencia.</p>

<h2>9. Contacto</h2>
<p>${c.owner} — <a href="${c.wa}">WhatsApp ${c.phone}</a></p>
<p>Privacidad y borrado de datos: <a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a>${c.email ? ` · Soporte y devoluciones: <a href="mailto:${c.email}">${c.email}</a>` : ""}</p>`;
}

function termsEn(c: Ctx): string {
  return `
<p>By using <strong>${c.app}</strong> you agree to these terms. If you do not agree, please do not use the app. The app is intended for adults (18 years or older).</p>

<h2>1. Not medical advice</h2>
<p>The app is an informational tool for tracking what you eat. It does not provide medical or nutritional advice and is not a substitute for a doctor, dietitian or other health professional. Consult a professional before making significant changes to your diet, especially if you have a health condition, are pregnant or breastfeeding, or have a history of eating disorders.</p>

<h2>2. Numbers are estimates</h2>
<p>The calories and nutrients shown in the app, including AI photo estimates and product data from Open Food Facts, are approximate and may be inaccurate. Review and adjust them when needed.</p>

<h2>3. Purchases</h2>
<p>Purchases are processed by Apple or Google. One-time plans are bought once and can be restored on another device using the same store account. AI photo packs are consumable products: their credits are used up as you use them. Refunds are requested from the store where you bought (Apple or Google), which decides under its own policies.</p>
<p>Challenges and plans with ${c.owner}, when available:</p>
<ul>
  <li>To ask for a refund, go through Apple or Google, the store where you paid: they decide whether to refund all of it, a part or nothing, and no refund is automatic.</li>
  <li>You can also write to us so that ${c.owner} reviews your case (for example, if the plan is not right for you, did not reach you or you have not yet started a challenge). ${c.owner} may decide, at his discretion, to help with a solution or a refund; writing to us does not guarantee any refund.</li>
  <li>You can pause a plan once, for up to 14 days, because of illness, travel or injury.</li>
  <li>Results depend on many factors and vary from person to person: we do not promise or guarantee them.</li>
  <li>For us to review your case, ${c.email ? `email us at <a href="mailto:${c.email}">${c.email}</a>` : "email us (we will publish the address here before they can be bought)"}. If you prefer, you can also use <a href="${c.wa}">WhatsApp at ${c.phone}</a> (write only what is needed; do not send health data). Each case is reviewed one by one, outside the app; refunds are not handled inside the app.</li>
  <li>If there is a refund, the money is returned by the store where you paid. On iPhone only you can ask Apple for it, and Apple decides whether to refund all of it or a part; if you need it, we tell you how to ask.</li>
</ul>
<p>Nothing in this section limits the rights the consumer protection laws of your country give you.</p>

<h2>4. AI photo</h2>
<p>Each photo analyzed with AI uses one credit, only when you receive the analysis result (including when the AI finds no food in the photo and tells you so). If the analysis fails for any reason (for example, it takes too long, the AI cannot or will not analyze the photo, or the service returns an error), the credit is given back and the photo does not count toward the daily limit. Advanced Macros and the Full version include ${MACROS_INCLUDED_PHOTOS} photos (once per account) and each photo pack adds ${PHOTO_PACK_SIZE}; coach plans include no photos. Purchased credits never expire, and those from earlier purchases (packs of ${c.packPhotos}, Plus, Coach or Coach months) are kept. To prevent abuse there are also per-person limits on photos per day, failed analyses per day and photos being analyzed at once. The feature may change, fail or be temporarily unavailable.</p>

<h2>5. Tools, challenges and plans</h2>
<p>Advanced Macros, Advanced Training and the Full version are one-time purchases: they are yours for good and remove ads. A coach plan gives you the Full version and removes ads while it lasts; a challenge removes ads while it lasts. You can't have two coach plans at once; when one ends, you can renew the same line without filling in the form again. There is a maximum number of new plans per week: when it is full, the app does not let you pay until the next week. The former Basic, Plus and Coach tiers are no longer sold; whoever has one keeps what they bought.</p>
<p>Challenges and plans, when available: they are prepared by Marcos Feliz and Génesis Vargas, fitness and transformation coaches, not doctors or dietitians. Their challenges and plans are not medical treatment or advice (section 1).</p>
<p>Support for the 28-day challenge is in a group, on WhatsApp: each edition of the challenge has its own WhatsApp group. Don’t share health details or photos of yourself in the group: those go through the app. The group is not a channel for quotes or payments: purchases are made only inside the app.</p>

<h2>6. Acceptable use</h2>
<p>Do not use the app for unlawful purposes or try to harm, overload or abuse the service (for example, by sending automated requests).</p>

<h2>7. Liability</h2>
<p>The app is provided "as is". To the extent permitted by law, we are not liable for damages arising from the use of the app or its estimates.</p>

<h2>8. Changes</h2>
<p>We may update these terms. We will post the new version on this page with its effective date.</p>

<h2>9. Contact</h2>
<p>${c.owner} — <a href="${c.wa}">WhatsApp ${c.phone}</a></p>
<p>Privacy and data deletion: <a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a>${c.email ? ` · Support and refunds: <a href="mailto:${c.email}">${c.email}</a>` : ""}</p>`;
}

function supportEs(c: Ctx): string {
  return `
<div class="card">
  <p>¿Tienes una pregunta o un problema con <strong>${c.app}</strong>? Escríbenos y te ayudamos.</p>
  <p><a class="button" href="${c.wa}">Escríbenos por WhatsApp</a></p>
  <p class="muted">WhatsApp: ${c.phone}</p>
</div>

<h2>Preguntas frecuentes</h2>

<h3>¿Cómo borro mi cuenta?</h3>
<p>En la app: Ajustes → «Eliminar cuenta vinculada». Sin la app: mira <a href="/delete-account">Borrar tu cuenta</a>.</p>

<h3>¿Cómo restauro mis compras?</h3>
<p>Abre la app → Ajustes → «Ver planes» (pantalla «Versión completa») → «Restaurar compras». Usa la misma cuenta de Apple o Google con la que compraste. Tus retos y planes se recuperan al iniciar sesión con tu cuenta de Apple o Google en Ajustes.</p>

<h3>¿Puedo canjear un código?</h3>
<p>La versión de la tienda no canjea códigos: todo se compra dentro de la app. Si tienes un código oficial de Apple o de Google de una versión de prueba, puedes canjearlo directamente en la tienda:</p>
<ul>
  <li>iPhone: App Store → tu foto de perfil → «Canjear tarjeta regalo o código».</li>
  <li>Android: Google Play → tu foto de perfil → «Pagos y suscripciones» → «Canjear código».</li>
</ul>
<p>Después abre la app con internet y espera unos segundos.</p>

<h3>¿Qué son los créditos de fotos?</h3>
<p>Cada foto analizada con IA usa un crédito (si el análisis falla, no se gasta). Macros Avanzada y la Versión completa incluyen ${MACROS_INCLUDED_PHOTOS}; cada paquete de fotos suma ${PHOTO_PACK_SIZE}, y los créditos de compras anteriores se conservan. Los créditos comprados no vencen. En la app ves cuántos te quedan. Si compraste un paquete y no aparece, abre la app con internet y espera unos segundos.</p>

<h3>¿Cómo hago una copia de seguridad de mis datos?</h3>
<p>Tus datos se guardan solo en tu teléfono. Usa la opción de exportar o copia de seguridad en los ajustes de la app y guarda el archivo en un lugar seguro (por ejemplo, tu nube o tu correo). Para recuperarlos en otro teléfono, importa ese archivo desde la app. Si desinstalas la app sin una copia de seguridad de Come Feliz, puedes perder tus datos: en iPhone, la copia de iCloud no incluye tu diario ni tus fotos; en Android, la copia de Google del teléfono puede conservar tu diario, pero no tus fotos de progreso. Desinstalar no borra esa copia de Google ni las copias que exportaste.</p>

<h3>La foto con IA no reconoce bien mi comida</h3>
<p>Toma la foto desde arriba, con buena luz y con todo el plato a la vista. Revisa siempre las porciones y ajústalas si hace falta: los valores son estimaciones.</p>

<h3>¿Cómo borro mis datos?</h3>
<p>Consulta la <a href="/privacy${c.q}">política de privacidad</a>.</p>`;
}

function supportEn(c: Ctx): string {
  return `
<div class="card">
  <p>Have a question or a problem with <strong>${c.app}</strong>? Message us and we will help.</p>
  <p><a class="button" href="${c.wa}">Message us on WhatsApp</a></p>
  <p class="muted">WhatsApp: ${c.phone}</p>
</div>

<h2>Frequently asked questions</h2>

<h3>How do I delete my account?</h3>
<p>In the app: Settings → "Delete linked account". Without the app: see <a href="/delete-account?lang=en">Delete your account</a>.</p>

<h3>How do I restore my purchases?</h3>
<p>Open the app → Settings → "See plans" (the "Full version" screen) → "Restore purchases". Use the same Apple or Google account you bought with. Your challenges and plans come back when you sign in with your Apple or Google account in Settings.</p>

<h3>Can I redeem a code?</h3>
<p>The store version does not redeem codes: everything is bought inside the app. If you have an official Apple or Google code from a test version, you can redeem it directly in the store:</p>
<ul>
  <li>iPhone: App Store → your profile picture → "Redeem Gift Card or Code".</li>
  <li>Android: Google Play → your profile picture → "Payments &amp; subscriptions" → "Redeem code".</li>
</ul>
<p>Then open the app with an internet connection and wait a few seconds.</p>

<h3>What are photo credits?</h3>
<p>Each photo analyzed with AI uses one credit (if the analysis fails, it is not used). Advanced Macros and the Full version include ${MACROS_INCLUDED_PHOTOS}; each photo pack adds ${PHOTO_PACK_SIZE}, and credits from earlier purchases are kept. Purchased credits never expire. The app shows how many you have left. If you bought a pack and it does not show up, open the app with an internet connection and wait a few seconds.</p>

<h3>How do I back up my data?</h3>
<p>Your data is stored only on your phone. Use the export or backup option in the app settings and keep the file somewhere safe (for example, your cloud storage or email). To restore it on another phone, import that file from the app. If you uninstall the app without a Come Feliz backup, you may lose your data: on iPhone, iCloud Backup does not include your diary or your photos; on Android, the phone’s Google backup may keep your diary, but not your progress photos. Uninstalling does not delete that Google backup or the copies you exported.</p>

<h3>The AI photo does not recognize my food well</h3>
<p>Take the photo from above, in good light, with the whole plate visible. Always review the portions and adjust them if needed: the values are estimates.</p>

<h3>How do I delete my data?</h3>
<p>See the <a href="/privacy${c.q}">privacy policy</a>.</p>`;
}

/*
 * /data: attribution of every food database, and how the server's copy of Open Food Facts was
 * derived (ODbL 1.0, section 4.6: offer the derived database or the method of making it). Keep the
 * list of filters in step with products/rows.ts and src/lib/barcode.ts.
 */
function dataEs(c: Ctx): string {
  return `
<p>${c.app} usa estas bases de datos de alimentos. Gracias a quienes las mantienen.</p>

<h2>Alimentos y platos (dentro de la app)</h2>
<ul>
  <li><a href="https://fdc.nal.usda.gov/">USDA FoodData Central</a> (Foundation Foods, SR Legacy y FNDDS), del Departamento de Agricultura de EE. UU.: dominio público. Cada alimento enlaza su registro.</li>
  <li>UK CoFID 2021 (McCance and Widdowson’s): «Contains public sector information licensed under the <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">Open Government Licence v3.0</a>».</li>
</ul>

<h2>Productos de marca (código de barras)</h2>
<ul>
  <li>USDA FoodData Central, Branded Foods: dominio público. Son los datos de la etiqueta que envía el fabricante.</li>
  <li><a href="https://world.openfoodfacts.org/">Open Food Facts</a>: © colaboradores de Open Food Facts. La base de datos está disponible bajo la <a href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database License (ODbL) 1.0</a> y sus contenidos, bajo la <a href="https://opendatacommons.org/licenses/dbcl/1-0/">Database Contents License</a>. Las fotos de los productos son de sus colaboradores, con licencia <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.es">Creative Commons BY-SA</a>; la app las muestra tal cual, con su crédito.</li>
</ul>

<h2>Cómo se hizo nuestra copia de Open Food Facts</h2>
<p>Nuestro servidor usa una base derivada de Open Food Facts, que se ofrece bajo la misma licencia ODbL 1.0. Se obtuvo así:</p>
<ol>
  <li>Exportación completa de Open Food Facts (todos los países), descargada en septiembre de 2026.</li>
  <li>Se quedan los productos con nombre y con calorías, proteína, grasa y carbohidratos por 100 g; con 902 kcal o menos y macros que suman 101 g o menos; con calorías coherentes con los macros (4-4-9, dentro de un 20 % o 30 kcal), y sin errores de calidad marcados por Open Food Facts. Con códigos repetidos, el registro más reciente.</li>
  <li>Se quedan los códigos de barras con dígito de control válido (los UPC-E se leen como su UPC-A). Se quitan los códigos de tienda, de peso variable, de cupón y de caja (prefijos 02, 04, 05, 2, 98 y 99, y EAN-8 que empiezan por 0 o 2), porque el mismo número es otro producto en cada tienda o país. Si el mismo código aparece escrito de dos formas (por ejemplo, con o sin ceros a la izquierda), se queda el primero del archivo.</li>
  <li>Se quitan los productos cuyo código también está en USDA Branded Foods: para esos se usa la etiqueta del USDA.</li>
  <li>De cada producto se guardan: nombre, primera marca, calorías, proteína, carbohidratos, grasa, fibra, azúcares y sodio por 100 g, y la porción de la etiqueta con sus gramos. Se quitan espacios sobrantes; los nombres se cortan a 200 caracteres y las marcas a 100, y se descartan fibra, azúcares o sodio imposibles.</li>
</ol>
<p>Si quieres una copia de esta base derivada, escríbenos por <a href="${c.wa}">WhatsApp al ${c.phone}</a> y te la enviamos.</p>

<h2>Aviso</h2>
<p>Los valores son orientativos y pueden no coincidir con el producto que tienes en la mano: revisa la etiqueta. No sustituyen el consejo de un profesional de la salud.</p>`;
}

function dataEn(c: Ctx): string {
  return `
<p>${c.app} uses these food databases. Thanks to the people who maintain them.</p>

<h2>Foods and dishes (inside the app)</h2>
<ul>
  <li><a href="https://fdc.nal.usda.gov/">USDA FoodData Central</a> (Foundation Foods, SR Legacy and FNDDS), from the U.S. Department of Agriculture: public domain. Each food links to its record.</li>
  <li>UK CoFID 2021 (McCance and Widdowson’s): “Contains public sector information licensed under the <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">Open Government Licence v3.0</a>”.</li>
</ul>

<h2>Branded products (barcode)</h2>
<ul>
  <li>USDA FoodData Central, Branded Foods: public domain. These are the label data sent by the manufacturer.</li>
  <li><a href="https://world.openfoodfacts.org/">Open Food Facts</a>: © Open Food Facts contributors. The database is available under the <a href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database License (ODbL) 1.0</a> and its contents under the <a href="https://opendatacommons.org/licenses/dbcl/1-0/">Database Contents License</a>. Product photos belong to their contributors under a <a href="https://creativecommons.org/licenses/by-sa/3.0/">Creative Commons BY-SA</a> licence; the app shows them unchanged, with their credit.</li>
</ul>

<h2>How our copy of Open Food Facts was made</h2>
<p>Our server uses a database derived from Open Food Facts, offered under the same ODbL 1.0 licence. It was made like this:</p>
<ol>
  <li>Full Open Food Facts export (all countries), downloaded in September 2026.</li>
  <li>Kept: products with a name and with calories, protein, fat and carbohydrates per 100 g; 902 kcal or less and macros adding up to 101 g or less; calories consistent with the macros (4-4-9, within 20 % or 30 kcal); no quality errors flagged by Open Food Facts. For repeated codes, the most recent record.</li>
  <li>Kept: barcodes with a valid check digit (UPC-E read as its UPC-A). Removed: store, variable-weight, coupon and case codes (prefixes 02, 04, 05, 2, 98 and 99, and EAN-8 starting with 0 or 2), because the same number is a different product in each store or country. If the same code appears written in two ways (for example, with or without leading zeros), the first one in the file is kept.</li>
  <li>Removed: products whose barcode is also in USDA Branded Foods; for those the USDA label is used.</li>
  <li>Stored for each product: name, first brand, calories, protein, carbohydrates, fat, fiber, sugars and sodium per 100 g, and the label serving with its grams. Extra spaces are removed; names are cut at 200 characters and brands at 100, and impossible fiber, sugar or sodium values are dropped.</li>
</ol>
<p>If you would like a copy of this derived database, message us on <a href="${c.wa}">WhatsApp at ${c.phone}</a> and we will send it.</p>

<h2>Note</h2>
<p>Values are a guide and may not match the product in your hand: check the label. They are not a substitute for advice from a health professional.</p>`;
}

/**
 * /delete-account: how to delete the account in the app, and how to ask for it without the app (Google Play
 * asks for a web page; docs/FASE_B.md). By email when CONTACT_EMAIL is set, else by WhatsApp.
 */
function deleteEs(c: Ctx): string {
  const ask = c.email
    ? `escríbenos un correo a <a href="mailto:${c.email}">${c.email}</a>`
    : `escríbenos por <a href="${c.wa}">WhatsApp al ${c.phone}</a>`;
  return `
<p>Puedes borrar tu cuenta de <strong>${c.app}</strong> y sus datos de dos maneras.</p>
<h2>En la app</h2>
<p>Ajustes → «Eliminar cuenta vinculada». Te pedimos iniciar sesión otra vez con Apple o Google para confirmar que eres tú. Tus datos activos se borran al momento. Las copias de seguridad del servidor pueden conservar datos eliminados, cifrados, hasta 14 días más, y se guardan marcas vacías (sin contenido personal) de los planes borrados, como explica la política de privacidad.</p>
<h2>Sin la app</h2>
<p>Si ya no tienes la app, ${ask} con el asunto «Borrar mi cuenta» y el número de pedido de una compra (está en el recibo de Apple o de Google), para comprobar que la cuenta es tuya. Te confirmamos cuando esté hecho.</p>
<h2>Qué se borra</h2>
<ul>
  <li>Tu cuenta: el identificador de Apple o Google y los teléfonos vinculados.</li>
  <li>Tus planes y retos, y su avance (las comidas, series y días que marcaste).</li>
  <li>Los informes de problemas con resultados de la IA.</li>
  <li>Los formularios de salud y hábitos que enviaste para tu plan.</li>
  <li>Los mensajes del chat con ${c.owner} y su llave de cifrado.</li>
  <li>Los archivos del chat (PDF y notas de voz), las fotos de tus revisiones semanales y sus partes.</li>
  <li>Los planes que ${c.owner} te preparó y todas sus versiones, y el registro de lo que se hizo con ellos en el programa del coach (entregas, cambios de estado, coach y versiones).</li>
  <li>Las compras de herramientas y fotos que veía el coach, y una reserva de cupo pendiente.</li>
  <li>El identificador de notificaciones de tu teléfono (push).</li>
</ul>
<h2>Qué se conserva</h2>
<ul>
  <li>Un registro mínimo de cada compra de reto o plan (número de transacción, producto y fecha, con tu identificador anónimo de compras) y una marca vacía de cada reto o plan borrado (producto, ronda, coach que lo atendía y cuándo se creó y se borró; sin fechas de inicio ni de fin y sin avance), para que restaurar no duplique créditos ni retos y la misma compra no abra un segundo plan. No contiene tu nombre ni tu correo.</li>
  <li>El registro de créditos por compra (sin tu identificador), por el mismo motivo.</li>
  <li>El resumen cifrado de la clave de cada teléfono que quitaste de la cuenta, para que ese teléfono no recupere las compras.</li>
  <li>Datos sin contenido que se borran solos en sus plazos: contadores diarios de fotos (45 días), registros de cada análisis con IA (2 a 3 días), hora de la última sesión (1 a 2 días) y contadores de consultas y sesiones (48 a 72 horas).</li>
  <li>Lo que Apple, Google y RevenueCat guardan de tus compras, según sus políticas.</li>
</ul>
<p>Tu diario de comidas, tu peso y tus fotos están en tu teléfono, no en nuestro servidor. Desinstalar la app los borra del teléfono, pero no borra las copias o transferencias del sistema (en Android, la copia de Google puede conservar tu diario) ni las copias que exportaste. Más detalles en la <a href="/privacy${c.q}">política de privacidad</a>.</p>`;
}

function deleteEn(c: Ctx): string {
  const ask = c.email
    ? `email us at <a href="mailto:${c.email}">${c.email}</a>`
    : `message us on <a href="${c.wa}">WhatsApp at ${c.phone}</a>`;
  return `
<p>You can delete your <strong>${c.app}</strong> account and its data in two ways.</p>
<h2>In the app</h2>
<p>Settings → "Delete linked account". We ask you to sign in again with Apple or Google to confirm it is you. Your active data is deleted right away. The server's backup copies may keep deleted data, encrypted, for up to 14 more days, and empty marks (with no personal content) of the deleted plans are kept, as the privacy policy explains.</p>
<h2>Without the app</h2>
<p>If you no longer have the app, ${ask} with the subject "Delete my account" and the order number of a purchase (it is on the Apple or Google receipt), so we can check the account is yours. We confirm when it is done.</p>
<h2>What is deleted</h2>
<ul>
  <li>Your account: the Apple or Google identifier and the linked phones.</li>
  <li>Your plans and challenges, and their progress (the meals, sets and days you marked).</li>
  <li>Reports about problems with AI results.</li>
  <li>The health and habits forms you sent for your plan.</li>
  <li>The chat messages with ${c.owner} and their encryption key.</li>
  <li>The chat files (PDF and voice notes), the photos of your weekly check-ins and their parts.</li>
  <li>The plans ${c.owner} prepared for you and all their versions, and the record of what was done with them in the coach's program (deliveries, state changes, coach and versions).</li>
  <li>The tool and photo purchases the coach could see, and a pending slot hold.</li>
  <li>Your phone's notification (push) identifier.</li>
</ul>
<h2>What is kept</h2>
<ul>
  <li>A minimal record of each challenge or plan purchase (transaction number, product and date, with your anonymous purchase ID) and an empty mark of each deleted challenge or plan (product, round, the coach who attended it and when it was created and deleted; no start or end dates and no progress), so that restoring does not duplicate credits or challenges and the same purchase does not open a second plan. It does not contain your name or email.</li>
  <li>The per-purchase credit record (without your ID), for the same reason.</li>
  <li>The encrypted summary of the key of each phone you removed from the account, so that phone cannot get the purchases back.</li>
  <li>Data with no content that is deleted on its own schedule: daily photo counters (45 days), records of each AI analysis (2 to 3 days), time of the last session (1 to 2 days) and purchase-lookup and session counters (48 to 72 hours).</li>
  <li>What Apple, Google and RevenueCat keep about your purchases, under their own policies.</li>
</ul>
<p>Your food diary, weight and photos are on your phone, not on our server. Uninstalling the app deletes them from the phone, but does not delete system backups or transfers (on Android, the Google backup may keep your diary) or copies you exported. More details in the <a href="/privacy${c.q}">privacy policy</a>.</p>`;
}

const CONTENT: Record<PageKind, Record<Lang, (c: Ctx) => string>> = {
  privacy: { es: privacyEs, en: privacyEn },
  terms: { es: termsEs, en: termsEn },
  support: { es: supportEs, en: supportEn },
  data: { es: dataEs, en: dataEn },
  "delete-account": { es: deleteEs, en: deleteEn },
};

export function renderLegalPage(kind: PageKind, lang: Lang, env: Env): string {
  const digits = whatsappNumber(env);
  const credits = creditConfig(env);
  const ctx: Ctx = {
    app: escapeHtml(appName(env)),
    owner: escapeHtml(coachName(env)),
    phone: escapeHtml(formatPhone(digits)),
    wa: escapeHtml(`https://wa.me/${digits}`),
    email: escapeHtml(contactEmail(env)),
    q: lang === "en" ? "?lang=en" : "",
    plusPhotos: credits.plusIncludedPhotos,
    packPhotos: credits.packPhotos,
    coachPhotos: credits.coachMonthPhotos,
    coachDays: credits.coachMonthDays,
  };
  const labels =
    lang === "en"
      ? { privacy: "Privacy", terms: "Terms", support: "Support", data: "Food data", other: "Español", otherLang: "es" as Lang }
      : { privacy: "Privacidad", terms: "Términos", support: "Soporte", data: "Datos", other: "English", otherLang: "en" as Lang };
  const otherQ = labels.otherLang === "en" ? "?lang=en" : "";
  const nav = `<nav class="links">
  <a href="/privacy${ctx.q}">${labels.privacy}</a>
  <a href="/terms${ctx.q}">${labels.terms}</a>
  <a href="/support${ctx.q}">${labels.support}</a>
  <a href="/data${ctx.q}">${labels.data}</a>
  <a href="/${kind}${otherQ}" hreflang="${labels.otherLang}" lang="${labels.otherLang}">${labels.other}</a>
</nav>`;

  const title = TITLES[kind][lang];
  const body = `<h1>${escapeHtml(title)}</h1>
<p class="muted">${EFFECTIVE[lang]}</p>
${CONTENT[kind][lang](ctx)}`;
  const footer = `© 2026 ${ctx.owner} · ${ctx.app}`;
  return renderPage({ lang, title, appName: appName(env), body, nav, footer });
}
