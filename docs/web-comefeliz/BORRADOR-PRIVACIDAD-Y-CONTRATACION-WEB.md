# BORRADOR — Privacidad y contratación directa de la web (ES/EN)

**Estado: borrador para revisión humana. No publicar.** 19-dic-2026. Redactado a pedido del relevo de Dot. Todo lo que dice `[[PEDIR A MARCOS: …]]` es un dato que no consta y no se inventa. Nada de esto está en producción.

## 1. Artefacto exacto que sirve www.comefeliz.app (pedido 1)
- **Despliegue activo:** Cloudflare Pages `come-feliz-web`, producción, `d3550b03-eac9-49f4-8cbf-a3c6a924899a` (17-dic 15:40 UTC). `/` = `index.html` (SHA-256 `e3aece3038e3…`), `/en` = `en.html` (`06fa79a191f8…`).
- **Ruta y commit:** copia exacta en la rama local **`web-live-d3550b03`**, carpeta `web-live/`, commit **`81a3d280`** (HTML, `_headers`, `_redirects`, `robots.txt`, `sitemap.xml`, `favicon.svg` y `MANIFEST.sha256` con las huellas de todos los archivos, imágenes y videos incluidos). Sin push.
- **No usar `claude/web-comefeliz:web/`:** su `index.html` (`42f07a873794…`) es el WC8.2 del despliegue `07113260` (15-dic), anterior a los textos de servicios y a la candidata de Dot. `web/publicar.mjs` publica esa copia, no la vigente.
- **Origen de lo publicado:** WC8.1 (ZIP `a924fc25…`) + `docs/revisiones-dot/revision-b/` de `chatgpt/visual` (commit `ea94d187`) + candidata de Dot (ZIP `ba31bccb…`, fuera de git).

## 2. Parches de Dot (salto al contenido, etiquetas de WhatsApp, `alt` de PrototipoWhey)
**Bloqueo:** los archivos de esos parches no están en git ni me llegaron (solo un enlace a la biblioteca de ChatGPT que no puedo abrir). Fuente confirmada (sección 1). Para aplicarlos: Dot debe subir el ZIP o commitear el HTML/diff sobre `web-live/` y el informe de las 68 comprobaciones. Se aplicará en una rama aislada nueva (`web-live-d3550b03` → parche), sin publicar.

## 3. Hechos comprobados (y de dónde salen)
| Tema | Hecho | Evidencia |
|---|---|---|
| Recogida de datos en la web | No hay formulario de envío, ni `fetch`, ni cookies, ni almacenamiento local, ni scripts de terceros, ni fuentes externas. El único `<form>` es `method="dialog"` (ampliar imagen). El correo se abre con `mailto:`; WhatsApp con `wa.me/18296101655` (texto prellenado). | Lectura del HTML publicado; Chromium: 0 peticiones a otros dominios |
| Consultas | Correo `soporte@comefeliz.app` y WhatsApp +1 829 610 1655 (de Marcos). Cada plan abre un mensaje con su nombre; «Tú decides si envías el mensaje». | HTML publicado |
| Analítica | **Cloudflare Web Analytics está configurado para `comefeliz.app` con instalación automática**, pero el sitio responde con `Cache-Control: … no-transform`, que impide que Cloudflare inyecte el script: hoy el HTML no lo trae y no hay peticiones a `cloudflareinsights`. | API de Cloudflare (solo lectura) + HTML + Chromium |
| Registros del servidor | Cloudflare procesa y registra peticiones (IP, navegador, ruta) para servir y proteger el sitio (por ejemplo, la comprobación de integridad del navegador bloqueó 5 peticiones de Python en 3 días). Retención: la política de privacidad vigente dice «unos días, según su plan». | Eventos de seguridad; `api.comefeliz.app/privacy` §7 |
| Políticas vigentes | `/privacy`, `/terms`, `/support`, `/data`, `/delete-account` redirigen (302) a `api.comefeliz.app` y las sirve el Worker; hablan de la **app** (diario local, copias de 14 días, compras con Apple/Google, privacidad@/soporte@). No cubren la web, ni la contratación directa. | Lectura de las páginas |
| Reembolsos vigentes | «Retos y planes con Marcos Feliz, cuando estén disponibles: el reembolso se pide a Apple o Google.» | `/terms` |
| Precios y pago | La web no publica precios: «Consulta las formas de pago por correo o WhatsApp… Consultar no te compromete a contratar.» | HTML publicado |

## 4. Contradicciones a resolver antes de publicar nada
1. `/terms` habla del «reto de **28** días» con grupo de WhatsApp; la web y las decisiones de Marcos dicen **21** días.
2. `/terms` dice que los planes con coach se compran en la app con Apple o Google; la web los ofrece por correo/WhatsApp con pago consultado. Son dos vías distintas y las reglas de reembolso no pueden ser las mismas.
3. La web dice «Plan con coach … incluye protocolo de suplementación, rutina y dieta personalizados», mientras `/terms` y la app los describen distinto. Revisar que digan lo mismo.

## 5. Datos que hay que pedir a Marcos (no inventar)
**Consultas por correo/WhatsApp**
- Quién lee `soporte@` y `privacidad@` (¿solo Marcos? ¿Génesis? ¿otro proveedor?) y quién atiende el WhatsApp. `[[PEDIR A MARCOS]]`
- Para qué se usan los mensajes (responder, coordinar, facturar) y si se guardan en alguna herramienta o lista de clientes. `[[PEDIR A MARCOS]]`
- Cuánto tiempo se conservan los correos y chats, y cómo se borran a petición. `[[PEDIR A MARCOS]]`
- WhatsApp es de Meta: confirmar que se usa la cuenta personal o de empresa y si se usa algún respaldo en la nube del chat. `[[PEDIR A MARCOS]]`
**Contratación directa**
- Forma de pago (transferencia, tarjeta, otro), moneda, precios y quién cobra. `[[PEDIR A MARCOS]]`
- Cuándo empieza y termina cada servicio; si se puede pausar o cancelar. `[[PEDIR A MARCOS]]`
- Devolución: ¿se ofrece?, en qué plazo, en qué casos, quién decide y cómo se pide. `[[PEDIR A MARCOS]]` (consultar la normativa de consumo aplicable en República Dominicana con profesional; yo no la decido).
**Analítica y medios**
- ¿Se quiere activar la analítica? Si sí, cuál y con qué datos; si no, desactivar la instalación automática en Cloudflare (lo hace Marcos o autoriza). `[[DECIDE MARCOS]]`
- Derechos de uso de: foto de Marcos (`marcos.jpg`, tomada de su web personal), imagen y etiqueta de PrototipoWhey (marca de Marcos; persona e imagen generadas por IA), video de sentadilla (persona generada por IA, giro simulado), imágenes de iPhone/agenda/pesa, y el nombre y mención de Génesis Vargas (¿autorizó?). `[[PEDIR A MARCOS: origen y permiso de cada una]]`

## 6. Marcado para revisión humana (sin decidir)
- **«25 g de proteína por porción»** (etiqueta de PrototipoWhey y su `alt`): no hay evidencia en el repositorio. Producto ilustrativo; decidir si se muestra la cifra, con qué respaldo, o si se quita. Una cifra de contenido en un producto no existente puede inducir a error.
- **Qué es gratis de verdad:** la web dice «diario y macros básicos gratis», «rutinas básicas gratis», «biblioteca de suplementos gratuita». Contrastar con lo que realmente es gratis en la app (anuncios, límites de fotos con IA, compras) antes de afirmarlo.
- **Límites del acompañamiento nutricional y de suplementación:** la web dice «no es médico ni nutricionista», «orientación general, no clínica» y «protocolo de suplementación». Revisar con un profesional que la oferta de un protocolo de suplementación personalizado no se lea como indicación clínica, y cómo se maneja a personas embarazadas, menores, con medicación o condiciones médicas.

## 7. Borrador ES — Extensión de privacidad para la web
> **Privacidad de esta web** (borrador)
> Esta web no usa cookies, no te pide registrarte ni tiene formularios propios. Mientras la visitas, el servicio que la aloja (Cloudflare) procesa datos técnicos como tu dirección IP, el tipo de navegador y las páginas que pides, para entregarte el sitio y protegerlo de abusos. `[[PEDIR A MARCOS: retención exacta / confirmar analítica]]`
> **Si nos escribes.** Si eliges «Correo» o «WhatsApp», se abre tu aplicación con un mensaje ya escrito; **no se envía nada hasta que tú lo envías**. Quien lo recibe es `[[PEDIR A MARCOS: quién]]`, para `[[responder tu consulta y, si decides contratar, coordinar el servicio]]`. Lo conservamos `[[PEDIR A MARCOS: plazo]]` y puedes pedir que lo borremos en `privacidad@comefeliz.app`. Si usas WhatsApp, también aplican las condiciones y la privacidad de WhatsApp (Meta). Escribe solo lo necesario y **no envíes datos de salud ni fotos por estos medios** (misma regla que en nuestros Términos).
> **Medios.** Las ilustraciones de la web, incluidos la persona y el producto «PrototipoWhey», son imágenes ilustrativas y algunas están generadas con IA. `[[ajustar tras confirmar derechos]]`
> **Más información.** La privacidad de la app está en /privacy.

## 8. Borrador EN — Website privacy extension
> **Privacy on this website** (draft)
> This website uses no cookies, asks you to register nowhere and has no forms of its own. While you browse it, the service that hosts it (Cloudflare) processes technical data such as your IP address, browser type and the pages you request, in order to deliver the site and protect it from abuse. `[[ASK MARCOS: exact retention / confirm analytics]]`
> **If you write to us.** If you choose “Email” or “WhatsApp”, your own app opens with a prewritten message; **nothing is sent until you send it**. It is received by `[[ASK MARCOS: who]]`, to `[[answer your question and, if you decide to hire, arrange the service]]`. We keep it `[[ASK MARCOS: period]]`, and you can ask us to delete it at `privacidad@comefeliz.app`. If you use WhatsApp, WhatsApp’s (Meta’s) own terms and privacy also apply. Write only what is needed and **do not send health data or photos this way** (the same rule as in our Terms).
> **Media.** Illustrations on this site, including the person and the “PrototipoWhey” product, are illustrative and some are AI-generated. `[[adjust after rights are confirmed]]`
> **More information.** The app’s privacy policy is at /privacy.

## 9. Borrador — Contratación y reembolsos directos (distintos de Apple/Google)
Aplica solo a servicios contratados **directamente con Marcos Feliz** por correo o WhatsApp; no a compras hechas dentro de la app con Apple o Google (esas siguen las reglas de la tienda, `/terms`).
- **ES:** «Los servicios que contratas directamente con nosotros no pasan por Apple ni Google. Antes de pagar te indicaremos por escrito qué incluye el servicio, su precio en `[[moneda]]`, cuándo empieza y termina, cómo se paga y `[[política de devolución]]`. Consultar no te compromete a contratar. Los resultados dependen de muchos factores y son individuales: no se prometen ni garantizan. El acompañamiento es orientación general de coaches de fitness y de transformación; no es atención médica ni nutricional.»
- **EN:** “Services you hire directly with us do not go through Apple or Google. Before you pay we will tell you in writing what the service includes, its price in `[[currency]]`, when it starts and ends, how to pay and `[[refund policy]]`. Asking does not commit you to hire. Results depend on many factors and are individual: they are not promised or guaranteed. Coaching is general guidance from fitness and transformation coaches; it is not medical or nutritional care.”
- **Sin decidir (Marcos + profesional):** plazo y causas de devolución, pausas, cancelación, quién decide, y cómo se vincula con lo que dice `/terms`.

## 10. Antes de publicar cualquier política
- [ ] Marcos confirma las respuestas de la sección 5.
- [ ] Decidir la analítica: si no se quiere, desactivar la instalación automática de Web Analytics en Cloudflare (hoy no actúa por `no-transform`; si se quitara esa cabecera aparecería un script de analítica sin aviso).
- [ ] Banner de cookies: **no hace falta por ahora** (0 cookies, 0 scripts de terceros). Se reevalúa solo si se activa analítica u otro tercero. No poner banner por reflejo.
- [ ] Resolver las 3 contradicciones (sección 4) y la revisión humana (sección 6).
- [ ] Decidir dónde viven estos textos: las políticas las sirve el Worker (`api.comefeliz.app`); añadirlas allí es un cambio del Worker y requiere orden aparte.
