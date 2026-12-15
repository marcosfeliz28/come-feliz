# Revisión de la entrega WC8 de Dot (Fable, 15-dic)

## 1) Dictamen

**NO PUBLICABLE tal como llega.** La página funciona y la parte técnica está bien resuelta, pero el paquete publica cuatro cosas que contradicen decisiones escritas de Marcos y de las que no hay constancia en el repo: WhatsApp como canal, una foto real de Marcos sobre un bote de proteína con una marca ajena, un video generado antes de la fecha acordada y con créditos gastados durante la pausa, y el nombre de Génesis Vargas. Dot dice que Marcos validó WC8 en su chat. No lo he visto y no encontré nada en los documentos que lo respalde.

Hay dos salidas, las dos cortas:

- **Ruta A, con la confirmación de Marcos** a los puntos de la sección 9: quedan seis cambios literales y uno opcional (sección 8, cambios 1 a 7), más el hueco de suplementos y el README.
- **Ruta B, sin confirmación:** quitar WhatsApp, el retrato y el nombre de Génesis (sección 8, cambios 8 a 10), más los anteriores. Inyecté en el navegador la retirada de los botones de WhatsApp y de la etiqueta del bote: sin desbordes a 320, 390 y 1440, y Planes y la tarjeta de suplementos se ven completas. La ruta B conserva el video; si Marcos tampoco lo acepta hay que quitarlo, y eso no lo probé (la fila de Rutinas reserva el 48 % del ancho para él).

**Qué revisé.** Los 18 archivos descomprimidos en el scratchpad (`index.html` 141 727 bytes, SHA-256 `8d9defb6…2f93`). El SHA del ZIP es dato del encargo; no lo recalculé. No modifiqué el paquete, no lo copié al repo, no publiqué ni toqué Cloudflare.

**Cómo.** Lectura completa del HTML con las fuentes recortadas, revisión visual de las once imágenes y de una hoja de 27 fotogramas del video, y Chromium con Playwright a 320×568, 390×844 y 1440×900 en ES, EN, sin JavaScript y con movimiento reducido: doce cargas desde un servidor local, con toda petición no local bloqueada y registrada. Consultas de solo lectura a producción (`curl`), a la documentación de Cloudflare y al historial de Higgsfield.

## 2) Hallazgos que bloquean

**B1. WhatsApp (punto 2 del encargo).**
- El HTML trae 12 enlaces a `wa.me/18296101655`: dos generales (L335) y diez por plan (L340–352), más cinco frases que nombran WhatsApp (L335, L349 y dos respuestas de L355).
- La decisión (c) dice: «Correo, desde ahora… No se usa WhatsApp». Ninguna decisión posterior, de la (d) a la (n), la cambia.
- El número sale de `server/wrangler.jsonc` L87 y ya es público en `api.comefeliz.app/privacy` y `/support`. Eso no lo confirma como WhatsApp del negocio: `ESTADO-CLAUDE.md` L233 y L236, `COLA-DE-TRABAJO-2026-12-14.md` L41 y `ASIGNACION-Y-SEGUIMIENTO-2026-12-14.md` L28 lo dan «por confirmar» con fecha 14-dic.
- El Reto de 21 días lleva su botón de WhatsApp (L352). `PLANO-MAESTRO.md` L171 decía que el reto nunca va al WhatsApp de coaching. Dot deja abierto el canal del reto en su nota, pero el HTML ya lo decide.
- **Queda bloqueado hasta que Marcos confirme el número y el cambio de (c).**

**B2. Retrato de Marcos y marca «Proto Whey» (punto 4).**
- `marcos.jpg` (640×800) es una foto real en un gimnasio. La página la pone en gris sobre la etiqueta del bote, con el texto «PROTO WHEY», en la tarjeta de la Biblioteca de suplementos (L260–263, L332) y ampliada en un diálogo (L356). El nombre accesible es «Proto Whey · Marcos Feliz».
- La revisión 4 anotó «Sin retrato» y el plano pide retrato de medio cuerpo con ropa lisa (L227), no una foto de gimnasio. No hay decisión que autorice esta foto ni este uso.
- Que la foto sea suya no basta. El consentimiento que hace falta es para este uso concreto: su cara en el envase de un suplemento. Hoy solo consta la palabra de Dot.
- **«Proto Whey» es un producto comercial que existe** (proteína hidrolizada de BNRG / Power Crunch; lo comprobé con una búsqueda web). El bote la muestra como si fuera una proteína de Marcos.
- El texto de al lado dice «no recomienda consumir suplementos». La imagen dice lo contrario: un coach en el envase de un suplemento con marca. La decisión (h) pide no nombrar suplementos.
- El archivo lleva un manifiesto C2PA de «Anthropic Files / Claude» («Claude provided this file… may have created or modified»). Es rastro de por dónde pasó el archivo, no una autorización, y se publicaría con la foto.

**B3. Video de la sentadilla: fecha, créditos y defecto (punto 3).**
- El video no va suelto: `.shell360` dibuja con CSS un marco de teléfono en horizontal, con su isla (L227–230). Lo comprobé en captura a los tres anchos. No es el iPhone de la portada, es un marco dibujado aparte en la sección «La app». El rótulo dice «Vista ilustrativa generada con IA», más claro que el que pedía (n). Si ese marco vale como «dentro del teléfono» lo decide Marcos.
- Se aparta de (n) en dos cosas seguras: el enlace «Abrir video ↗» (L332) abre el MP4 solo, sin marco ni rótulo, y la generación no esperó al 18-dic ni la preparó Claude.
- **Constancia de créditos.** El historial de Higgsfield de la cuenta muestra la generación `f215fec1…` del 15-dic a las 14:09 UTC (minimax_h3, 2560×1440, 8 s, con audio). Descargué el archivo y comparé las dos hojas de fotogramas: misma figura, mismo giro y misma secuencia. El del paquete es un recorte a 6,25 s sin audio que empieza cerca del segundo 1,3 del original. Las fechas de los archivos del ZIP (12:08, sin zona horaria) no contradicen esa hora si son hora dominicana. Hay otras dos generaciones de video en la pausa (14-dic 22:12 y 15-dic 13:57, un hombre con mancuerna sobre fondo verde, que no están en el paquete). El saldo hoy es **3,32 créditos**; `ESTADO-CLAUDE.md` L235 anotaba 45,32 «en pausa hasta el 18-dic» (línea escrita el 14-dic a las 04:37 UTC). No pude ver el costo por pieza, ni quién las generó, ni si entre medias hubo generación de imágenes.
- **Quién es la figura.** Es el «muñeco fuerte» de la biblioteca de la app (malla violeta, fondo oscuro, colchoneta gris), el presentador que Marcos ordenó el 13-dic (`LISTA-19-VIDEOS-2026-12-13.md`). No es una persona nueva. `sentadilla-con-barra` figura sin video en `MAPA_VIDEOS_EJERCICIOS.md` L116, así que esta toma es nueva.
- **Defecto visible.** El primer fotograma tiene la cara duplicada, dos imágenes fundidas, y el último (149) lleva un resto de lo mismo. Es el fundido que cose el bucle: el original no lo tiene en su arranque. Se ve al empezar y en cada vuelta. En los fotogramas 74 a 76, de espaldas, la cabeza sale con doble contorno; no comprobé si eso viene del original. Así no debería publicarse.
- **Riesgo reputacional.** Bajo si se corrige el defecto: el rótulo es explícito, la figura es la de la app y la página promete «ilustraciones y videos». Sube si el clip circula suelto por el enlace directo. El título de la pestaña («… | Sentadilla 360°») convierte el clip en reclamo principal de la página; sobra.

**B4. Génesis Vargas en el pie (L356).** «Coaches de Come Feliz · Marcos Feliz · Génesis Vargas». Es contenido nuevo, nombra a una segunda persona y no lleva la aclaración «no es médico ni nutricionista» que sí lleva Marcos. El plano la contemplaba, pero ninguna decisión la autorizó para la web publicada.

## 3) Reglas fijas (punto 1)

| Regla | Estado | Evidencia |
|---|---|---|
| Sin precios, testimonios ni promesas | Cumple | Ninguna cifra de dinero, cita ni verbo de resultado. «No hay tarifas publicadas.» |
| Sin «garantizado» | Cumple | Cero apariciones en ES y EN. |
| Cargo de Marcos | Cumple | L337, literal en ES y EN. |
| Sin teléfonos | **No cumple** | El número no se ve en pantalla, pero va en 12 enlaces. Ver B1. |
| Rótulo «Vista ilustrativa» | Cumple, con dos huecos | Teléfono, pesa, bote, libreta y video lo llevan. No lo llevan el bote ampliado en el diálogo ni el MP4 abierto con «Abrir video». |
| Nada externo salvo wa.me | Cumple | Cero peticiones externas en las doce cargas. URLs del HTML: wa.me, la licencia OFL en un comentario, y el dominio propio en `canonical` y Open Graph. Los enlaces legales salen a `api.comefeliz.app` por redirección. |
| Paleta | Parcial | 20 hex nuevos frente a la oficial. Casi todos son sombras o tapas sobre imagen. Fuera de lámina y con función de color: `#c5d4ce` (texto «App en pruebas»), `#153529` (etiqueta del bote), `#050608` (isla del teléfono). `#906820` y la regla de `#b74426` en L250–251 no pintan nada (`content:none` en L249). |
| Contraste AA | Cumple | Mínimo medido 5,46:1 (tinta sobre brasa). No medí el texto sobre imagen («PROTO WHEY», texto del teléfono). |
| Táctil ≥48 px | **No cumple, 1 elemento** | El enlace «Terms» del pie en inglés mide 42,8×48 px en los tres anchos. Todo lo demás pasa, también con menú, diálogo y preguntas abiertas. |
| Texto ≥14 px | **No cumple a ≤400 px** | «Proteínas / Carbohidratos / Grasas» bajan a 13,6 px (L280). A 320 px el texto del teléfono («Diario de comidas») queda en 12,24 px; es decorativo y va con `aria-hidden`. |
| Desplazamiento horizontal | Cumple | `scrollWidth` igual al ancho en las doce cargas. |
| Movimiento reducido | Cumple | Sin transiciones ni desplazamiento suave; el video no hace bucle (`loop=false`). |
| Sin JS | Cumple | Sin Menú, idioma, «Reproducir», «Copiar correo» ni «Ampliar imagen»; navegación en fila; el video conserva sus controles nativos; correos, wa.me y acordeón funcionan. |

## 4) Video: reproducción y peso

- No hay `autoplay`. Con `preload="none"` no se pide ni un byte de video hasta que el usuario pulsa: lo comprobé en las doce cargas. Se pausa al salir de pantalla y al ocultar la pestaña. Va sin sonido. Correcto.
- Al pulsar, el navegador pide el MP4 entero: 7,2 MB a 2560×1440 y 9,3 Mb/s, para un recuadro de 276 px de ancho en un teléfono. Es pesado para datos móviles y para decodificar en un Android de gama media. El WebM (720p, 4,3 MB) va segundo y casi ningún navegador lo elegirá.
- Recodificado a 1280×720 pesa 0,63 MB (prueba local con ffmpeg, sin tocar el paquete). El clip de sentadilla de la app pesa 0,64 MB a 720p.
- El archivo cabe en Cloudflare Pages si el límite sigue siendo de 25 MiB por archivo; lo cito de memoria, sin comprobar.

## 5) Cambios frente a la oficial (punto 5)

| Cambio | Valoración |
|---|---|
| Botones con relieve | Sin regresión. Mantienen 48 px, foco de 3 px y contraste; se aplanan con movimiento reducido. |
| Consultas por WhatsApp | Bloqueo B1. |
| Rutas legales (`_redirects`) | Correctas: cinco 302 a `api.comefeliz.app`, que responden 200. Producción ya redirige igual hoy. `/privacy?lang=en` llega en inglés en producción; no pude confirmar en la documentación que `_redirects` conserve la consulta, hay que probarlo en la vista previa. `/delete-account` está en `_redirects` pero no en el pie. |
| `robots.txt`, `sitemap.xml`, `favicon.svg` | Mejora. Hoy producción devuelve la portada (200, HTML) para `/robots.txt`, `/sitemap.xml` y cualquier ruta que no exista. |
| `canonical`, Open Graph y sitemap en `www` | **Condicionado.** A las 17:19 UTC `www` redirigía (301) al dominio sin `www`; a las 17:26 y a las 17:32 UTC era al revés: el dominio sin `www` redirige a `www`. La redirección cambió de sentido mientras auditaba. El paquete vale si `www` queda como dominio principal y no se vuelve a mover. `og:image` es WebP; algunas apps no lo muestran en la vista previa. |
| `_headers` | Sin regresión. Añade `Permissions-Policy` y `X-Frame-Options`; conserva `no-transform` en `/`. No trae CSP, y producción tampoco la tiene hoy. Probé una en el navegador y la página funciona entera con ella (cambio 5). |
| Imágenes nuevas | Cuatro imágenes generadas sin personas, con rótulo. El teléfono es un iPhone reconocible, aceptado en (i). El texto en español horneado en la imagen queda tapado en inglés por una capa («Food diary / Lunch»); encaja en los tres anchos. |
| Peso | La carga inicial pasa de 529 KB en un archivo a 0,9 MB en móvil y 1,4 MB en escritorio, en siete peticiones propias. |
| Textos | Desaparece «Desde el arroz con habichuelas hasta el salmón…». Los cuatro «Escríbenos y te contamos qué incluye» pasan a frases por servicio que no inventan contenido. El texto del reto cambia de redacción y sigue sin «pagar» ni «unlock». |
| Título de la pestaña | Al cargar dice «… | Sentadilla 360°»; al cambiar de idioma lo pierde y ya no vuelve. |
| Sin README | El paquete no declara el origen de las imágenes, del video ni de la foto. |
| Sin `404.html` | Cualquier ruta inexistente, `/en` incluida, sirve la portada con código 200. Queda abierto, como pidió Dot (punto 6). |

## 6) Los 17 puntos y las 7 correcciones de la revisión 3

| # | Punto | En la oficial | En WC8 | Evidencia |
|---|---|---|---|---|
| 1 | Video de la sentadilla | Cumple (sin video) | **Cambia** | Ahora hay video con figura generada. Ver B3. |
| 2 | Menú y reto | Cumple | Cumple | Tres entradas. El `id="reto"` sin uso ya no está. |
| 3 | Texto del reto | Cumple | Cumple, salvo WhatsApp | No nombra suplementos, dosis ni beneficios. |
| 4 | Gratis (g) | Cumple | Cumple | L330, L332 y L355 coinciden con (g). |
| 5 | Salmón | Cumple | Cumple | 33,2 g, 0 g y 18,6 g; rótulo en L326. |
| 6 | Desayuno dominicano | Cumple | Cumple | No existe. |
| 7 | Plan con coach, sin retrato | Cumple | **No cumple** | El cargo es literal; el retrato aparece en el bote. Ver B2. |
| 8 | Primera pantalla | Cumple | Cumple | A 320×568, «Ver planes» acaba en y=337 (EN 379), el enlace del video en 395 (EN 437) y «App en pruebas» en 427 (EN 469). Sin JS: 394, 453 y 484. A 1440×900: 734 (EN 782). |
| 9 | Tamaño de texto | Cumple | **No cumple a ≤400 px** | 13,6 px en las etiquetas de macros. |
| 10 | Correos | Cumple | Cumple | Diez `mailto` por plan y uno general a soporte@comefeliz.app, con asunto y cuerpo. |
| 11 | Colores | Cumple | Parcial | Sección 3. |
| 12 | Hueco a 1440 | Cumple | **No cumple** | En la tarjeta de suplementos el texto acaba en x=818 y la tarjeta llega a 1350: rectángulo vacío de 532×555 px, por encima del límite de 480×200. Preguntas sigue bien (columna de 403 px). |
| 13 | Fuentes | Cumple | Cumple | Las tres cargan. No repetí la prueba de glifos. |
| 14 | Accesibilidad | Cumple | **No cumple, 1 elemento** | «Terms» 42,8×48 px. El orden de títulos mejora: «Salmón al horno» ya no es `h3`. |
| 15 | Sin JS | Cumple | Cumple | Sección 3. |
| 16 | Portada pública | No evaluable | Evaluable | Sin `noindex`. Condicionada al dominio (sección 5). |
| 17 | README | Cumple | **No viene** | Sección 5. |

Las siete correcciones de la revisión 3: la 1, 2, 3, 5 y 6 siguen aplicadas. La 4 cambió de redacción y cumple su criterio (sin «pagar», «pago», «payment» ni «unlock» en la fila; no remite al correo para saber qué incluye). La 7 no aplica: no hay README.

Observaciones de la revisión 4 que WC8 resuelve: `id="reto"` (obs. 4), orden de títulos (obs. 6), botón pegado a la imagen a 320 px (obs. 8: ahora hay 19 px).

## 7) Ofuscación de correos de Cloudflare (punto 7)

- El paquete trae 12 pares `<!--email_off-->…<!--/email_off-->` que cubren los 11 `mailto` y la dirección visible (comprobado por programa). La única dirección fuera de un par está dentro de `<script>`, que Cloudflare no reescribe según su documentación.
- `_headers` mantiene `Cache-Control: … no-transform` en `/`, que también desactiva la ofuscación.
- No reproduje el problema en producción: a las 17:19 y 17:26 UTC la portada servida tenía el SHA-256 de la oficial (`f1978669…0f4e`), con los diez `mailto` intactos y `no-transform` en la respuesta.

## 8) Cambios literales

**Para las dos rutas**

1. L10, título: `<title>Come Feliz · Nutrición y entrenamiento</title>`.
2. L280: cambiar `.nutrition dt{font-size:.85rem}` por `.nutrition dt{font-size:.875rem}`. Aceptación: ningún texto por debajo de 14 px a 320 y 390, salvo el del teléfono dibujado (`.glass`, decorativo y con `aria-hidden`), sin desplazamiento horizontal. Probado inyectado: 14 px, las tres etiquetas caben en una línea.
3. L309: añadir `footer .legal a{min-width:48px;justify-content:center}`. Aceptación: «Terms» mide 48×48 o más. Probado inyectado: 48,0 px.
4. Video: volver a recortar desde el original ya generado (`f215fec1…`, sigue en el historial de la cuenta), sin fundido en la costura, a 1280×720; poner ese MP4 como primera fuente y quitar el enlace «Abrir video» (`<a … id="direct360">…</a>`, L332). Aceptación: ningún fotograma con doble imagen; MP4 de 1 MB o menos; el clip no se abre fuera del marco. No hace falta generar nada. No probé si sin el fundido el bucle da un salto visible; si lo da, vale más dejarlo sin bucle que con la cara doble.
5. Opcional, `_headers`, bajo `/*`: `Content-Security-Policy: default-src 'none'; script-src 'sha256-w01LkZNu2zUATnF75RrVUdddGpA/Wly7bY/8W6AWbGQ='; style-src 'unsafe-inline'; img-src 'self' data:; font-src data:; media-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'`. El hash vale para el script actual; si el script cambia, hay que recalcularlo.

También: corregir el hueco de la tarjeta de suplementos a 1440. Borrar la regla `.orbit+.feature p{max-width:47ch}` de L264 deja vigente el `56ch` de L233: probado inyectado, el texto llega a x=905 y el vacío baja a 445 px de ancho, 35 px por debajo del límite. Y añadir un README con el origen de cada imagen, del video y de la foto.

6. Quitar el texto «PROTO WHEY» de la etiqueta (`<strong>PROTO<br>WHEY</strong>`, L332 y L356) y los dos `aria-label` que lo nombran. La marca es de otra empresa, lo confirme Marcos o no.
7. Añadir el rótulo «Vista ilustrativa» dentro del diálogo `#zoom8`.

**Solo en la ruta B (sin confirmación de Marcos)**

8. Quitar los 12 `<a class="cta whats" …>` (y los dos `<span>` que envuelven los generales en L335) y devolver los textos de la oficial: L335 «Elige un servicio. Se abrirá tu correo con el nombre del plan escrito.»; L349 «Tres semanas. Consulta por correo cuándo empieza.»; L355 «…consulta las condiciones por correo.» y «La web solo abre un borrador de correo. Tú decides si lo envías. Consultar no implica contratar ni realizar un pago.», con sus versiones inglesas de la oficial.
9. Quitar `<div class="label8">…</div>` entero en L332 y L356 y no subir `marcos.jpg`.
10. Quitar `<strong>Génesis Vargas</strong>` del pie, o el bloque `.coaches` entero.

Inyecté la retirada de los enlaces (8) y de la etiqueta (9): cero enlaces a wa.me, sin desplazamiento horizontal a 320, 390 y 1440, y el bote queda liso con su rótulo. No inyecté los cambios de texto de 8, ni el 7, ni el 10.

## 9) Lo que tiene que decidir Marcos

1. **WhatsApp.** ¿Es +1 829 610 1655 el número del negocio y quiere que la web lo use junto al correo? Eso cambia la decisión (c). ¿Vale también para el Reto de 21 días?
2. **Su foto en el bote.** ¿Autoriza esa foto, en ese uso? La marca «Proto Whey» sale en las dos rutas: es de otra empresa.
3. **Video.** ¿Acepta que se haya generado el 15-dic y no el 18? ¿Quién gastó los créditos (saldo 3,32 frente a 45,32 anotados)? ¿Lo quiere en la portada con enlace desde la primera pantalla?
4. **Génesis Vargas.** ¿Sale su nombre en la web? ¿Con qué cargo y con qué aclaración?
5. **Dominio principal:** `www.comefeliz.app` o `comefeliz.app`. Hoy cambió de sentido mientras auditaba; a las 17:32 UTC manda `www`.
6. Siguen abiertos, sin resolver aquí: la ruta `/en` y el canal del reto.

## 10) Lo que no probé

- Teléfono real, iOS, Android, Safari y Firefox. Solo Chromium de escritorio, que sí reproduce H.264.
- `_headers` y `_redirects` en Cloudflare Pages: el servidor local no los emula. Lo dicho sobre ellos sale de su lectura y de lo que hoy responde producción.
- Si `_redirects` conserva `?lang=en`.
- Lector de pantalla, envío real de un correo o de un mensaje de WhatsApp, y si el número responde.
- Cobertura de glifos de las fuentes y contraste del texto sobre imagen.
- El video fotograma a fotograma: revisé 27 de 150 y cinco recortes a tamaño completo.
- Costo en créditos de cada generación y autor de cada una.
- Anchos distintos de 320, 390 y 1440 px.

Fuentes externas: [Email Address Obfuscation, Cloudflare](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/) · [Proto Whey, PricePlow](https://priceplow.com/bnrg/proto-whey)
