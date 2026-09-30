/** Public pages required by the app stores: /privacy, /terms, /support (Spanish default, ?lang=en). */
import type { Env } from "../env";
import { appName, coachName, whatsappNumber } from "../env";
import { escapeHtml } from "../lib/http";
import { renderPage } from "./layout";

export type PageKind = "privacy" | "terms" | "support";
type Lang = "es" | "en";

interface Ctx {
  app: string; // escaped
  owner: string; // escaped
  phone: string; // escaped, human readable
  wa: string; // escaped https://wa.me/<number>
  q: string; // "" or "?lang=en"
}

/** 18296101655 → "+1 (829) 610-1655". */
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
};

const EFFECTIVE: Record<Lang, string> = {
  es: "Vigente desde el 30 de septiembre de 2026",
  en: "Effective September 30, 2026",
};

function privacyEs(c: Ctx): string {
  return `
<p><strong>${c.app}</strong> («la app») es una aplicación para contar calorías creada por <strong>${c.owner}</strong> («nosotros»). Esta política explica qué datos usa la app, para qué los usa, con quién se comparten y cuánto tiempo se guardan.</p>

<h2>Resumen</h2>
<ul>
  <li>No hay cuentas de usuario: no te pedimos correo ni contraseña. La app puede pedirte un nombre de pila opcional, que se queda solo en tu teléfono.</li>
  <li>Tu diario de comidas, peso, agua, perfil y ajustes se guardan solo en tu dispositivo.</li>
  <li>Antes de tu primera foto con IA te pedimos permiso para enviarla a Anthropic. Las fotos no las guardamos.</li>
  <li>No vendemos tus datos personales.</li>
</ul>

<h2>1. Datos que se guardan solo en tu dispositivo</h2>
<p>Tu nombre de pila (si decides escribirlo), tu diario de comidas, tus registros de peso y agua, tu perfil (los datos que usas para calcular tu meta, como estatura, peso u objetivo) y tus ajustes se guardan únicamente en tu teléfono. No se envían a nuestros servidores. Si desinstalas la app, estos datos se borran. La app te permite exportarlos o hacer una copia de seguridad; tú decides dónde guardar ese archivo.</p>

<h2>2. Fotos analizadas con inteligencia artificial</h2>
<p>Antes de tu primera foto con IA, la app te pide permiso para enviar tus fotos a Anthropic. Cuando usas esta función, la foto se envía a nuestro servidor y, desde allí, a <strong>Anthropic</strong> (el modelo de IA Claude), con el único fin de estimar los alimentos del plato y sus calorías y nutrientes. Nosotros no guardamos las fotos: se procesan y se descartan. Anthropic las trata como proveedor de servicios según su <a href="https://www.anthropic.com/legal/privacy">política de privacidad</a>.</p>
<p>Para aplicar el límite diario de fotos y evitar cobros duplicados, nuestro servidor guarda, asociado a tu identificador anónimo de compras o a tu código de coach: cuántas fotos analizaste cada día y un registro de cada análisis con el resultado nutricional (los alimentos y cantidades estimados), el modelo usado y el número de «tokens» consumidos. Ese registro nunca incluye la foto.</p>

<h2>3. Búsqueda de productos y códigos de barras</h2>
<p>Cuando buscas un alimento o escaneas un código de barras, el texto buscado o el código se envían a <a href="https://world.openfoodfacts.org/privacy">Open Food Facts</a>, una base de datos abierta de alimentos. No enviamos datos que te identifiquen, aunque, como en cualquier conexión a internet, Open Food Facts recibe la dirección IP de tu conexión.</p>

<h2>4. Compras</h2>
<p>Las compras las procesan Apple (App Store) o Google (Google Play); nosotros no recibimos los datos de tu tarjeta. Usamos <a href="https://www.revenuecat.com/privacy">RevenueCat</a> para gestionar y restaurar las compras mediante un identificador de usuario anónimo generado por la app, que no contiene tu nombre ni tu correo. Nuestro servidor consulta a RevenueCat con ese identificador para comprobar si tienes acceso a las funciones de pago y guarda temporalmente el resultado (ver «Cuánto tiempo guardamos los datos»).</p>

<h2>5. Anuncios</h2>
<p>La versión gratuita muestra anuncios de Google AdMob. AdMob puede usar el identificador de publicidad de tu dispositivo (IDFA en iPhone o ID de publicidad en Android) y datos técnicos similares para mostrar y medir anuncios, siempre sujeto a tu consentimiento: en iPhone se te pide permiso mediante App Tracking Transparency (ATT) y, donde la ley lo exige, se muestra un formulario de consentimiento. Puedes cambiar estos permisos en cualquier momento en los ajustes de tu dispositivo. Más información: <a href="https://policies.google.com/technologies/partner-sites">cómo usa Google los datos</a>.</p>

<h2>6. Códigos de coach</h2>
<p>Si tu coach te da un código, nuestro servidor guarda: el nombre del cliente que escribió el coach al crearlo, una nota opcional del coach, las fechas del código (creación y vencimiento) y un identificador aleatorio del dispositivo generado por la app (no es el identificador de publicidad ni ningún número de tu teléfono). Estos datos se usan solo para validar el código y limitar en cuántos dispositivos se usa.</p>
<p>Con el plan Coach puedes enviarle a tu coach un resumen de tu día o de tu semana (calorías, macros, agua y peso). Solo se envía si tú lo decides: la app abre WhatsApp con el mensaje escrito y eres tú quien lo manda desde tu cuenta. El resumen no pasa por nuestro servidor; el coach lo recibe en su WhatsApp para darte seguimiento.</p>

<h2>7. Datos técnicos</h2>
<p>Nuestro servidor funciona en Cloudflare. Como cualquier servicio web, procesa datos técnicos como la dirección IP para responder a la app y proteger el servicio. Para evitar abusos, contamos por dirección IP los intentos de canjear códigos, de entrar al panel del coach y de consultar compras. Nuestros registros técnicos nunca incluyen tus fotos. Todas las conexiones están cifradas (HTTPS).</p>

<h2>8. Cuánto tiempo guardamos los datos</h2>
<ul>
  <li>Fotos: no se guardan.</li>
  <li>Registros de cada análisis con IA (resultado nutricional, modelo y tokens, nunca la foto): se borran entre 2 y 3 días después.</li>
  <li>Contadores diarios de fotos: se borran a los 45 días.</li>
  <li>Resultado de la consulta a RevenueCat: vale como máximo 1 hora (60 segundos si no tienes acceso) y se borra en un máximo de 24 horas.</li>
  <li>Contadores de intentos por dirección IP (canje de códigos, acceso al panel, consultas de compras): se borran entre 48 y 72 horas después.</li>
  <li>Datos de un código de coach: mientras el código exista; el coach puede eliminarlo o puedes pedirnos que lo borremos.</li>
  <li>Registros de solicitudes de Cloudflare: Cloudflare puede conservarlos unos días, según su plan.</li>
</ul>

<h2>9. Venta de datos</h2>
<p>No vendemos ni alquilamos tus datos personales.</p>

<h2>10. Edad</h2>
<p>La app está pensada para personas adultas (18 años o más). No está dirigida a menores de edad y no recopilamos a sabiendas datos de menores.</p>

<h2>11. Cómo borrar tus datos</h2>
<p>Los datos de tu dispositivo se borran al desinstalar la app (o al borrar los datos de la app en los ajustes del teléfono). Para pedir que eliminemos los datos de un código de coach, escríbenos por <a href="${c.wa}">WhatsApp al ${c.phone}</a> indicando tu código; también puedes pedírselo a tu coach.</p>

<h2>12. Cambios en esta política</h2>
<p>Si cambiamos esta política, publicaremos la nueva versión en esta página con su fecha de vigencia. Si los cambios son importantes, también lo avisaremos en la app.</p>

<h2>13. Contacto</h2>
<p>${c.owner} — <a href="${c.wa}">WhatsApp ${c.phone}</a></p>`;
}

function privacyEn(c: Ctx): string {
  return `
<p><strong>${c.app}</strong> ("the app") is a calorie-counting app made by <strong>${c.owner}</strong> ("we"). This policy explains what data the app uses, why, who it is shared with and how long it is kept.</p>

<h2>Summary</h2>
<ul>
  <li>There are no user accounts: we never ask for an email or a password. The app may ask for an optional first name, which stays only on your phone.</li>
  <li>Your food diary, weight, water, profile and settings are stored only on your device.</li>
  <li>Before your first AI photo we ask for your permission to send it to Anthropic. We do not store the photos.</li>
  <li>We do not sell your personal data.</li>
</ul>

<h2>1. Data stored only on your device</h2>
<p>Your first name (if you choose to enter it), food diary, weight and water logs, profile (the details used to calculate your goal, such as height, weight or target) and settings are stored only on your phone. They are not sent to our servers. If you uninstall the app, this data is deleted. The app lets you export it or make a backup; you choose where to keep that file.</p>

<h2>2. Photos analyzed with artificial intelligence</h2>
<p>Before your first AI photo, the app asks for your permission to send your photos to Anthropic. When you use this feature, the photo is sent to our server and from there to <strong>Anthropic</strong> (the Claude AI model), solely to estimate the foods on the plate and their calories and nutrients. We do not store the photos: they are processed and discarded. Anthropic handles them as a service provider under its <a href="https://www.anthropic.com/legal/privacy">privacy policy</a>.</p>
<p>To enforce the daily photo limit and avoid duplicate charges, our server keeps, linked to your anonymous purchase identifier or your coach code: how many photos you analyzed each day, and a record of each analysis with the nutrition result (the estimated foods and amounts), the model used and the number of "tokens" consumed. That record never includes the photo.</p>

<h2>3. Product search and barcodes</h2>
<p>When you search for a food or scan a barcode, the search text or barcode is sent to <a href="https://world.openfoodfacts.org/privacy">Open Food Facts</a>, an open food database. We do not send data that identifies you, although, as with any internet connection, Open Food Facts receives your connection's IP address.</p>

<h2>4. Purchases</h2>
<p>Purchases are processed by Apple (App Store) or Google (Google Play); we never receive your card details. We use <a href="https://www.revenuecat.com/privacy">RevenueCat</a> to manage and restore purchases through an anonymous app user ID generated by the app, which does not contain your name or email. Our server asks RevenueCat, using that ID, whether you have access to paid features and keeps the answer for a short time (see "How long we keep data").</p>

<h2>5. Ads</h2>
<p>The free version shows ads from Google AdMob. AdMob may use your device's advertising identifier (IDFA on iPhone or Advertising ID on Android) and similar technical data to show and measure ads, always subject to your consent: on iPhone you are asked for permission through App Tracking Transparency (ATT) and, where required by law, a consent form is shown. You can change these permissions at any time in your device settings. Learn more about <a href="https://policies.google.com/technologies/partner-sites">how Google uses data</a>.</p>

<h2>6. Coach codes</h2>
<p>If your coach gives you a code, our server stores: the client name the coach typed when creating it, an optional note from the coach, the code's dates (creation and expiry) and a random device identifier generated by the app (it is not the advertising identifier or any number from your phone). This data is used only to validate the code and to limit how many devices can use it.</p>
<p>With the Coach plan you can send your coach a summary of your day or week (calories, macros, water and weight). It is sent only if you choose to: the app opens WhatsApp with the message ready and you send it from your own account. The summary does not go through our server; the coach receives it on WhatsApp to follow up with you.</p>

<h2>7. Technical data</h2>
<p>Our server runs on Cloudflare. Like any web service, it processes technical data such as the IP address to respond to the app and protect the service. To prevent abuse, we count, per IP address, attempts to redeem codes, to sign in to the coach panel and to check purchases. Our technical logs never include your photos. All connections are encrypted (HTTPS).</p>

<h2>8. How long we keep data</h2>
<ul>
  <li>Photos: not stored.</li>
  <li>Records of each AI analysis (nutrition result, model and tokens, never the photo): deleted 2 to 3 days later.</li>
  <li>Daily photo counters: deleted after 45 days.</li>
  <li>RevenueCat check result: valid for at most 1 hour (60 seconds if you have no access) and deleted within 24 hours.</li>
  <li>Per-IP attempt counters (code redemption, panel sign-in, purchase checks): deleted 48 to 72 hours later.</li>
  <li>Coach code data: while the code exists; the coach can delete it or you can ask us to.</li>
  <li>Cloudflare request logs: Cloudflare may keep them for a few days, depending on its plan.</li>
</ul>

<h2>9. Sale of data</h2>
<p>We do not sell or rent your personal data.</p>

<h2>10. Age</h2>
<p>The app is intended for adults (18 years or older). It is not directed to minors and we do not knowingly collect data from minors.</p>

<h2>11. Deleting your data</h2>
<p>The data on your device is deleted when you uninstall the app (or clear the app's data in your phone settings). To ask us to delete the data of a coach code, message us on <a href="${c.wa}">WhatsApp at ${c.phone}</a> with your code; you can also ask your coach.</p>

<h2>12. Changes to this policy</h2>
<p>If we change this policy, we will post the new version on this page with its effective date. If the changes are significant, we will also let you know in the app.</p>

<h2>13. Contact</h2>
<p>${c.owner} — <a href="${c.wa}">WhatsApp ${c.phone}</a></p>`;
}

function termsEs(c: Ctx): string {
  return `
<p>Al usar <strong>${c.app}</strong> aceptas estos términos. Si no estás de acuerdo, no uses la app. La app está pensada para personas adultas (18 años o más).</p>

<h2>1. No es consejo médico</h2>
<p>La app es una herramienta informativa para llevar el registro de lo que comes. No ofrece consejo médico ni nutricional y no sustituye a un médico, nutricionista u otro profesional de la salud. Consulta a un profesional antes de hacer cambios importantes en tu alimentación, sobre todo si tienes alguna condición de salud, estás embarazada o lactando, o tienes antecedentes de trastornos de la conducta alimentaria.</p>

<h2>2. Las cifras son estimaciones</h2>
<p>Las calorías y los nutrientes que muestra la app, incluidas las estimaciones de la foto con IA y los datos de productos de Open Food Facts, son aproximados y pueden ser inexactos. Revísalos y ajústalos cuando haga falta.</p>

<h2>3. Compras</h2>
<p>Las compras dentro de la app son pagos únicos procesados por Apple o Google. No son reembolsables, salvo lo que establezcan las políticas de reembolso de la tienda donde compraste. Puedes restaurar tus compras en otro dispositivo usando la misma cuenta de la tienda.</p>

<h2>4. Foto con IA</h2>
<p>La función de foto con IA tiene un límite diario de uso. Puede cambiar, fallar o no estar disponible temporalmente.</p>

<h2>5. Códigos de coach</h2>
<p>Los códigos de coach son personales e intransferibles, valen hasta su fecha de vencimiento y solo se pueden usar en un número limitado de dispositivos. El coach puede extenderlos o desactivarlos. No está permitido compartirlos públicamente ni venderlos.</p>

<h2>6. Uso aceptable</h2>
<p>No uses la app con fines ilegales ni intentes dañar, saturar o abusar del servicio (por ejemplo, enviando solicitudes automatizadas).</p>

<h2>7. Responsabilidad</h2>
<p>La app se ofrece «tal cual». En la medida en que lo permita la ley, no somos responsables de daños derivados del uso de la app o de sus estimaciones.</p>

<h2>8. Cambios</h2>
<p>Podemos actualizar estos términos. Publicaremos la nueva versión en esta página con su fecha de vigencia.</p>

<h2>9. Contacto</h2>
<p>${c.owner} — <a href="${c.wa}">WhatsApp ${c.phone}</a></p>`;
}

function termsEn(c: Ctx): string {
  return `
<p>By using <strong>${c.app}</strong> you agree to these terms. If you do not agree, please do not use the app. The app is intended for adults (18 years or older).</p>

<h2>1. Not medical advice</h2>
<p>The app is an informational tool for tracking what you eat. It does not provide medical or nutritional advice and is not a substitute for a doctor, dietitian or other health professional. Consult a professional before making significant changes to your diet, especially if you have a health condition, are pregnant or breastfeeding, or have a history of eating disorders.</p>

<h2>2. Numbers are estimates</h2>
<p>The calories and nutrients shown in the app, including AI photo estimates and product data from Open Food Facts, are approximate and may be inaccurate. Review and adjust them when needed.</p>

<h2>3. Purchases</h2>
<p>In-app purchases are one-time payments processed by Apple or Google. They are non-refundable, except as provided by the refund policies of the store where you bought them. You can restore your purchases on another device using the same store account.</p>

<h2>4. AI photo</h2>
<p>The AI photo feature has a daily usage limit. It may change, fail or be temporarily unavailable.</p>

<h2>5. Coach codes</h2>
<p>Coach codes are personal and non-transferable, valid until their expiry date and usable on a limited number of devices. The coach can extend or deactivate them. Sharing them publicly or selling them is not allowed.</p>

<h2>6. Acceptable use</h2>
<p>Do not use the app for unlawful purposes or try to harm, overload or abuse the service (for example, by sending automated requests).</p>

<h2>7. Liability</h2>
<p>The app is provided "as is". To the extent permitted by law, we are not liable for damages arising from the use of the app or its estimates.</p>

<h2>8. Changes</h2>
<p>We may update these terms. We will post the new version on this page with its effective date.</p>

<h2>9. Contact</h2>
<p>${c.owner} — <a href="${c.wa}">WhatsApp ${c.phone}</a></p>`;
}

function supportEs(c: Ctx): string {
  return `
<div class="card">
  <p>¿Tienes una pregunta o un problema con <strong>${c.app}</strong>? Escríbenos y te ayudamos.</p>
  <p><a class="button" href="${c.wa}">Escríbenos por WhatsApp</a></p>
  <p class="muted">WhatsApp: ${c.phone}</p>
</div>

<h2>Preguntas frecuentes</h2>

<h3>¿Cómo restauro mis compras?</h3>
<p>Abre la app → Ajustes → «Ver planes» → «Restaurar compras». Usa la misma cuenta de Apple o Google con la que compraste.</p>

<h3>¿Cómo canjeo un código de mi coach?</h3>
<p>Abre la app → pestaña Coach → «Tengo un código» y escribe el código (por ejemplo, MF-AB7K-9QXZ). No importan las mayúsculas ni los guiones. Cada código funciona en un número limitado de dispositivos.</p>

<h3>Mi código dice que llegó al límite de dispositivos</h3>
<p>Pide a tu coach que libere los dispositivos del código y vuelve a escribirlo en la app.</p>

<h3>¿Cómo hago una copia de seguridad de mis datos?</h3>
<p>Tus datos se guardan solo en tu teléfono. Usa la opción de exportar o copia de seguridad en los ajustes de la app y guarda el archivo en un lugar seguro (por ejemplo, tu nube o tu correo). Para recuperarlos en otro teléfono, importa ese archivo desde la app. Si desinstalas la app sin copia de seguridad, los datos se pierden.</p>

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

<h3>How do I restore my purchases?</h3>
<p>Open the app → Settings → "See plans" → "Restore purchases". Use the same Apple or Google account you bought with.</p>

<h3>How do I redeem a code from my coach?</h3>
<p>Open the app → Coach tab → "I have a code" and type the code (for example, MF-AB7K-9QXZ). Upper/lower case and dashes do not matter. Each code works on a limited number of devices.</p>

<h3>My code says it reached the device limit</h3>
<p>Ask your coach to release the code's devices and enter it again in the app.</p>

<h3>How do I back up my data?</h3>
<p>Your data is stored only on your phone. Use the export or backup option in the app settings and keep the file somewhere safe (for example, your cloud storage or email). To restore it on another phone, import that file from the app. If you uninstall the app without a backup, the data is lost.</p>

<h3>The AI photo does not recognize my food well</h3>
<p>Take the photo from above, in good light, with the whole plate visible. Always review the portions and adjust them if needed: the values are estimates.</p>

<h3>How do I delete my data?</h3>
<p>See the <a href="/privacy${c.q}">privacy policy</a>.</p>`;
}

const CONTENT: Record<PageKind, Record<Lang, (c: Ctx) => string>> = {
  privacy: { es: privacyEs, en: privacyEn },
  terms: { es: termsEs, en: termsEn },
  support: { es: supportEs, en: supportEn },
};

export function renderLegalPage(kind: PageKind, lang: Lang, env: Env): string {
  const digits = whatsappNumber(env);
  const ctx: Ctx = {
    app: escapeHtml(appName(env)),
    owner: escapeHtml(coachName(env)),
    phone: escapeHtml(formatPhone(digits)),
    wa: escapeHtml(`https://wa.me/${digits}`),
    q: lang === "en" ? "?lang=en" : "",
  };
  const labels =
    lang === "en"
      ? { privacy: "Privacy", terms: "Terms", support: "Support", other: "Español", otherLang: "es" as Lang }
      : { privacy: "Privacidad", terms: "Términos", support: "Soporte", other: "English", otherLang: "en" as Lang };
  const otherQ = labels.otherLang === "en" ? "?lang=en" : "";
  const nav = `<nav class="links">
  <a href="/privacy${ctx.q}">${labels.privacy}</a>
  <a href="/terms${ctx.q}">${labels.terms}</a>
  <a href="/support${ctx.q}">${labels.support}</a>
  <a href="/${kind}${otherQ}" hreflang="${labels.otherLang}" lang="${labels.otherLang}">${labels.other}</a>
</nav>`;

  const title = TITLES[kind][lang];
  const body = `<h1>${escapeHtml(title)}</h1>
<p class="muted">${EFFECTIVE[lang]}</p>
${CONTENT[kind][lang](ctx)}`;
  const footer = `© 2026 ${ctx.owner} · ${ctx.app}`;
  return renderPage({ lang, title, appName: appName(env), body, nav, footer });
}
