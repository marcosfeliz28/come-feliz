# Estado de la publicación de comefeliz.app · 15-dic-2026

## PUBLICADA
La web oficial está en línea en **https://comefeliz.app** y **https://www.comefeliz.app**, con HTTPS (certificado de Google, estado `active` en los dos dominios).

Orden de Marcos (15-dic, sesión coordinadora: «conecta todo, procede»; confirmada en esta sesión: «tienes full acceso»). Reemplaza la pausa anterior **solo para este archivo**.

| Dato | Valor |
|---|---|
| Archivo publicado | rama `claude/expo-calorie-counter-app-8ltevm`, commit `da3b5e21`, `assets/web-comefeliz/oficial/index.html` |
| SHA-256 (verificado antes de subir y en el dominio público) | `f19786698e4cae87896beda7cc81a640d6e151c9d5f17da39c0b528a42dd0f4e` (529 265 bytes) |
| Aloja­miento | Cloudflare Pages, proyecto `come-feliz-web` (`32c8af82-2e02-40d3-a7d7-2ca006921eca`), rama `main`, gratuito |
| Despliegue vigente | `83d24a12-c5ca-429d-84bd-f4bcd8461310` (16:48 UTC). Anterior: `ffa79b74-deea-4a89-8bf1-eb952bfc85ba` (14:21 UTC) |
| Dominios del proyecto | `comefeliz.app` (id `fbd9ecc6…`) y `www.comefeliz.app` (id `11169fdd…`), los dos `active` |
| NO se usó | la portada vieja `4e1c3636` (abandonada, decisión (l)) |

Contenido revisado antes de publicar (diff contra la R4 auditada): solo cambia lo que dice `oficial/LEEME.md` (sin `noindex`, 4 marcadores «pendiente» → «Escríbenos y te contamos qué incluye.», sin «b-salmon» en el pie, botón terracota sobre fondo crema). Sin video, sin personas, sin peticiones externas, sin precios ni teléfonos, Marcos como «Coach de fitness y de transformación».

## Cambios hechos en Cloudflare (todos reversibles)
| Cambio | Detalle |
|---|---|
| Regla de redirección raíz → `www` (vigente) | conjunto `18614994…`, regla `c1decd0a…` (301, conserva ruta y parámetros); sustituyó a `edd09780…` (`www` → raíz), que ya no existe. Para quitarla, borrar la regla en Reglas → Redirecciones |
| DNS: CNAME `comefeliz.app` → `come-feliz-web.pages.dev` | id `9b6de72e3a50dcb7844b96616a598388`, con proxy |
| DNS: CNAME `www` → `come-feliz-web.pages.dev` | id `b101174fd498f82ca8551e7897b52989`, con proxy |
| Pages: `_redirects` | `/support`, `/privacy`, `/terms`, `/data`, `/delete-account` → `https://api.comefeliz.app/<ruta>` (302) |
| Pages: `_headers` | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` y `Cache-Control: public, max-age=0, must-revalidate, no-transform` |
| Almacén KV temporal | creado y **borrado** dos veces (era solo el paso para subir el archivo; hoy no queda ninguno) |

**No se tocó:** MX, SPF, DKIM (los 6 registros originales siguen idénticos, ids `8f5340ab`, `94007d4d`, `a46c0014`, `3163254e`, `e3d07a26`, `6cc94b4e`), `api.comefeliz.app`, el Worker `come-feliz-server` (última modificación 13-dic), `marcosfeliz.com`, ni la app.

## Incidente corregido durante la publicación
Al pasar por el dominio, Cloudflare reescribe las direcciones de correo de la página («Ofuscación de direcciones de correo»): convertía los 10 enlaces `mailto:` en enlaces `/cdn-cgi/l/email-protection#…` y el texto `soporte@comefeliz.app` en «[email protected]», con un script extra. Sin JavaScript esos botones no habrían funcionado y el archivo servido ya no era el verificado. Corregido en el segundo despliegue con `Cache-Control: no-transform` (sin tocar ningún ajuste de la zona). **Entre las 14:42 y las 16:48 UTC aproximadamente, `comefeliz.app` sirvió la versión alterada** (se vio en la comprobación de las 14:43); desde las 16:49 los dos dominios sirven el archivo exacto (misma huella, 10 `mailto:` reales).

## Verificación (desde el dominio público, 15-dic ~16:55 UTC)
- `https://comefeliz.app/` y `https://www.comefeliz.app/`: 200, SHA-256 idéntico al archivo aprobado, 10 enlaces `mailto:soporte@comefeliz.app`, sin ofuscación, sin `noindex`.
- `http://comefeliz.app` → 301 a `https://comefeliz.app/`.
- `/privacy`, `/support`, `/terms`, `/data`, `/delete-account` (también desde `www`): 302 al servidor, y las dos que se siguieron (`/privacy`, `/support`) cargan con 200.
- `/en`: 200 (la página cambia a inglés con su propio script).
- Navegador (Chromium, escritorio 1440 px y iPhone 13): sin desbordamiento, sin errores de consola, sin peticiones externas, cambio ES→EN funciona («Eat what you love. Track what matters.»). Capturas en `publicacion-2026-12-15/`.
- DNS: la zona tiene los 6 registros originales + los 2 CNAME nuevos.

## Pendiente / límites
1. ~~`www` no redirige a la raíz~~ → **Dirección principal decidida por Marcos (15-dic): `www.comefeliz.app`** («es www.comefeliz.app y comefeliz.app, ambos son válidos» → «Sí, www principal»). Las dos direcciones abren la web. Primero se aplicó `www` → raíz (regla `edd09780…`); como el paquete WC8 declara `www` como canónica (etiqueta canónica, `robots.txt`, `sitemap.xml`), se **reemplazó** por la regla `c1decd0a944f4094be1be832c702eee2` (conjunto `18614994…`): `comefeliz.app` → `https://www.comefeliz.app` con 301, conservando ruta y parámetros. Es la única regla de redirección de la zona. Comprobado: 20 de 20 pruebas dan 301 desde la raíz (`/`, `/privacy`, `/support`, `/en`, `/?x=1` y `http://comefeliz.app`); `www` sirve el archivo aprobado (misma huella `f1978669…`, 10 `mailto:`); desde la raíz se llega a `www` en un solo salto, sin bucle; las cinco rutas legales desde `www` dan 302 a `api.comefeliz.app`. DNS (8 registros) y Worker sin cambios. Durante unos 30 segundos tras el cambio hubo ubicaciones con la regla anterior; luego quedó estable (10/10 y 10/10).
2. Rutas inexistentes (p. ej. `/zzz`) devuelven la portada con 200 (comportamiento por defecto de Pages sin `404.html`).
3. No se probó en iPhone ni Android físicos, ni el envío real de un correo, ni la velocidad con datos móviles. La prueba de correo sin enviar sigue siendo de Marcos o Claude PC (`ESTADO.md`).
4. Las páginas legales del servidor (`/support`, `/privacy`, `/terms`) mencionan WhatsApp y compras (observación de Fable); sin cambios aquí.
5. El video 360° de sentadilla y los botones 3D (WC7) **no** están en esta versión.

## Cómo volver atrás
1. DNS → borrar los CNAME `comefeliz.app` (`9b6de72e…`) y `www` (`b101174f…`). La zona queda exactamente como en `respaldo-2026-12-15/dns-registros.json` y la web deja de responder.
2. (Opcional) Pages → `come-feliz-web` → quitar los dominios o borrar el proyecto.
3. Para dejar de redirigir la raíz a `www`: borrar la regla `c1decd0a…` (las dos direcciones servirían la web con 200).
El correo y `api.comefeliz.app` no dependen de ninguno de estos pasos. Respaldo completo de la zona: `docs/web-comefeliz/respaldo-2026-12-15/`.

---

## Actualización: WC8.1 publicada (15-dic, 18:30 UTC)
Marcos subió `Come-Feliz-WC81-Revision.zip` («la versión que yo aprobé») y respondió «Sí» a publicarla.
- **Origen:** ZIP SHA-256 `a924fc2533b37c00e04a0dfcbf981b8f3b44e1fcd8f509fb22877b8cf716489e`; solo `pages/` (19 archivos, 17 servidos + `_headers` + `_redirects`). `index.html` `8b09a9a1d738…`, `en.html` `472364cc939d…`, `Sentadilla-360.mp4` `55a7fd5f4a7e…`.
- **Despliegue de producción:** `10c50139` (vigente). Anteriores para volver atrás: `83d24a12` (16:48) y `ffa79b74` (14:21).
- **Método:** archivos pasados por un KV temporal (ya borrado) por una limitación del proxy; antes se probó en una vista previa (rama `wc81-prueba`, 17/17 archivos idénticos), que luego se borró.
- **Verificado en vivo:** `www` y raíz sirven los 17 archivos idénticos al paquete; raíz → 301 a `www`; `/en` sirve inglés; `/en.html` → 308 a `/en`; rutas legales 302 a `api`; 11 `mailto`, 12 enlaces WhatsApp, sin ofuscación; Chromium (1440 y iPhone 13): sin desbordamiento, sin errores, sin peticiones externas.
- **Video:** `controls muted playsinline`, `preload="none"`, sin autoplay ni loop; se mueve al pulsar play (24 860 de 129 120 píxeles cambian entre cuadros). Giro **simulado**, rotulado «Ilustración generada con IA · Giro simulado».
- **Límite conocido:** Cloudflare Pages **no atiende solicitudes `Range`** (responde 200 completo). Saltar dentro del video lo reinicia, y **Safari de iPhone no está verificado** (suele exigirlas). Opción: alojar los videos en un servicio que sí las soporte (requiere OK de Marcos).
- **Sin probar:** iPhone/Android físicos, envío real de correo/WhatsApp.

## Orden programada de publicar WC8 (15-dic, 18:26 UTC): no aplicada
Llegó después de publicar WC8.1 (la que Marcos aprobó y mandó publicar). Publicar WC8 habría sido un retroceso y el paquete de esa orden no está en esta sesión. Marcos decidió además dejar el nombre «Génesis Vargas» en el pie (15-dic). «PrototipoWhey» sigue por decisión de Marcos (la marca es suya). Sin cambios en producción: vigente `10c50139`.


## WC8.2 · Fuente compartida · 15 de diciembre de 2026

La rama de trabajo de la web es `claude/web-comefeliz`. Antes de empezar, actualizar desde el remoto y comprobar los cambios del otro colaborador. Dot coordina la publicación y Claude revisa. La incorporación a Git no cambia el despliegue de WC8.1 en Cloudflare.

- Editar `web/index.html` y `web/en/index.html` juntos. WC8.2 usa el envase negro ilustrativo PrototipoWhey con la indicación de 25 g por porción confirmada por Marcos. El video 720p conserva el giro simulado y el respaldo WebM. Se mantienen los dos coaches y las consultas por correo y WhatsApp para los cinco servicios.
- Para Render, usar la raíz `web`, ejecutar `node publicar.mjs` y servir únicamente `dist`. El script copia una lista explícita de archivos, con la versión inglesa en `en.html` para la ruta `/en`. Las páginas históricas, herramientas y datos de prototipos quedan fuera del resultado. El archivo de planes del prototipo anterior ya no controla esta versión.
- Los enlaces legales apuntan directamente a la API. Las cinco páginas de compatibilidad redirigen en el navegador y conservan el idioma con JavaScript. Verificar las redirecciones HTTP del proveedor antes de trasladar el dominio. Mantener www como canónico, conservar correo y API.
- Revisar ambos idiomas, 11 enlaces de correo y 12 de WhatsApp en cada HTML, imagen ampliada y reproducción con solicitudes parciales. Registrar el despliegue efectivo y conservar el anterior para recuperación.

### WC8.2 publicada en Render

- Sitio activo en https://come-feliz-web.onrender.com y /en desde el commit 94b01890368d84474052709fabbaa2ced0946263 de la rama compartida. Publicación manual para evitar que los cambios de revisión activen un despliegue.
- Los 20 archivos coinciden con la compilación local. Pasaron 12 pruebas en español e inglés a 320, 390 y 1440 px con y sin JavaScript. El video se reprodujo a 720p en ambos idiomas con JavaScript y el MP4 responde HTTP 206 por rangos.
- Al cierre de estas pruebas, comefeliz.app y www siguen en Cloudflare Pages. El cambio de dominio está pendiente de autorización del cargo mensual de Render. Se conserva la versión anterior.

### WC8.2 en el dominio oficial

- Marcos autorizó la conexión. Los CNAME de @ y www apuntan a come-feliz-web.onrender.com con el proxy de Cloudflare activo. Antes apuntaban a come-feliz-web.pages.dev. Se conserva Pages para recuperación. Sin cambios en correo ni API.
- Render verificó ambos nombres. https://comefeliz.app redirige con 301 a https://www.comefeliz.app conservando ruta y consulta. La regla de Cloudflare excluye /.well-known/acme-challenge/ para la validación de certificados.
- HTTPS público verificado en ambos nombres. La web en / y /en responde 200 desde Render. Los 20 archivos coinciden tras normalizar finales de línea y los comentarios email_off que Cloudflare retira. Pasaron las 12 pruebas de pantalla con y sin JavaScript. Reproducción comprobada en ambos idiomas con JavaScript y MP4 con HTTP 206.
- Mantener el despliegue manual de la rama compartida. El contenido publicado sigue en 94b01890.

### Estado vigente — WC8.2 en Cloudflare Pages

Marcos pidió evitar cargos adicionales. Se retiró el dominio personalizado de Render y se verificó que el espacio volvió a los dos dominios incluidos. No reconectar el dominio de pago. La producción de www.comefeliz.app y comefeliz.app usa el proyecto existente come-feliz-web.pages.dev con ambos CNAME bajo el proxy de Cloudflare. Mantener la rama compartida como fuente. El sitio onrender.com no publica cambios al dominio oficial.

El paquete de Pages contiene los 15 archivos públicos de web/dist (excluye los cinco HTML de compatibilidad), más _headers con no-transform y _redirects con las cinco rutas legales 302 a api.comefeliz.app. Los 15 archivos coincidieron y se superaron las 12 pruebas en ambos idiomas con reproducción del video.

---

## Publicación de los textos de servicios de Dot (17-dic, 02:11 UTC)
Orden de Marcos en este chat («hazlo», tras pedirle confirmación).
- **Origen:** `docs/revisiones-dot/revision-b/` de `origin/chatgpt/visual`: `index.html` SHA-256 `2bbf7f2dd072…` y `en.html` `db7f3047af82…` (coinciden con los de la orden) + `PrototipoWhey.webp` `4ec6b685b972…` (de `web/` en esta rama, la que usan esos HTML). El resto = paquete WC8.1. Se quitaron `proteina.webp` y `proteina-s.webp` (ya sin uso).
- **Despliegue de producción:** `be094eff-a25f-4c31-8010-6c360038c9cd`. `_headers` y `_redirects` idénticos a los de WC8.1. Almacén KV temporal creado y borrado (quedan 0).
- **Hallazgo:** entre `10c50139` y este despliegue había otro de producción que no era mío: `07113260` (15-dic 21:35 UTC, Codex, WC8.2). Era igual a lo publicado ahora salvo los textos de servicios y el foco/zona táctil de botones, así que no se perdió nada. Volver atrás: `07113260` (sin textos nuevos) o `10c50139` (WC8.1).
- **Verificado en vivo (www):** `/`, `/en` y `PrototipoWhey.webp` con la huella esperada; raíz → 301 a www; `/en.html` → 308; 5 rutas legales 302 a `api`; 11 `mailto`, 12 `wa.me/18296101655`, sin `email-protection`; «protocolo de suplementación, rutina personalizada y plan de alimentación personalizado» (y su versión en inglés) presentes; sin «garantizado»/«guaranteed»; Génesis Vargas y PrototipoWhey conservados; video `preload=none`, sin autoplay. Chromium 1440 y iPhone 13, ES y EN: sin desbordamiento, errores de consola, peticiones externas ni 4xx; 0 imágenes rotas.
- **Sin tocar:** DNS, correo, Worker, `marcosfeliz.com`, app. (El Worker `come-feliz-server` figura modificado el 16-dic 11:18 UTC por otra sesión.)
- **Pendiente:** el límite de `Range` del video en Pages sigue igual; iPhone/Android físicos sin probar.

---

## Candidata de Dot publicada (17-dic, ~15:45 UTC)
Orden de Marcos en este chat («si»). ZIP `Come-Feliz-Web-candidata-ES-EN-revision.zip` SHA-256 `ba31bccbeea479cc5f786b3bc62a7d4f091047342597ce0232b77f3fb1612480`; solo cambia HTML: foco con Tab sin animación de scroll, Atrás desde `#planes` restaura la posición, carga diferida de 3 ilustraciones inferiores (más la ampliada al abrirla).
- **Despliegue de producción:** `d3550b03-eac9-49f4-8cbf-a3c6a924899a`, sobre `be094eff`. `index.html` `e3aece3038e3…`, `en/index.html` de la candidata → `en.html` `06fa79a191f8…`. Resto de archivos, `_headers` y `_redirects` iguales. KV temporal creado y borrado.
- **Volver atrás:** `be094eff` (sin los ajustes) o `07113260`/`10c50139`.
- **Verificado en vivo (www):** huellas correctas (`/en` tardó unos segundos en dejar de servir la anterior por caché y luego quedó estable 6/6); raíz → 301; `/en.html` → 308; 5 rutas legales 302. Chromium iPhone 13 y 1440 px, ES y EN: 0 tabulaciones con foco fuera de pantalla en 18; Atrás vuelve a la posición exacta desde hero y pie; ninguna ilustración inferior se pide al abrir; «Ampliar imagen» abre con la foto; sin desbordamiento ni errores; 11 `mailto`; movimiento reducido en `auto`; sin JS se ven las imágenes.
- **Sin probar:** iPhone/Android físicos. Páginas legales sin canonical (las sirve el Worker; decisión de Marcos).

---

## Verificación de `/sitemap.xml` y `/robots.txt` (19-dic, 10:21 UTC) — solo lectura
Pedido de Dot (relevo autorizado por Marcos). No se cambió nada: ni protecciones, ni DNS, ni publicación.
- **Artefacto activo de Pages:** `d3550b03-eac9-49f4-8cbf-a3c6a924899a` (canónico y último; creado 17-dic 15:40 UTC), dominios `comefeliz.app`, `www.comefeliz.app` y `come-feliz-web.pages.dev`.
- **Estado HTTP en vivo (www):** `/sitemap.xml` 200, `application/xml`, 205 bytes, SHA-256 `4dc4d83e9b30…`; `/robots.txt` 200, `text/plain`, 73 bytes, `beebefe8a203…`. Igual con User-Agent normal y con el de Googlebot. El XML lista `https://www.comefeliz.app/` y `https://www.comefeliz.app/en`. `web/sitemap.xml` de la rama es idéntico al vivo; `web/robots.txt` dice lo mismo con 3 bytes menos (sin relevancia).
- **Causa de los 403 que vio Dot:** Cloudflare «Browser Integrity Check» (`ruleId/source: bic`) bloquea el User-Agent por defecto de Python (`Python-urllib/3.12`). Eventos de los últimos 3 días: 5 bloqueos, todos de ese User-Agent (IPv6 de EE. UU.; 18-dic 05:36 y 19-dic 03:37 UTC). Con ese mismo User-Agent hoy da 403.
- **Tráfico real (últimos 3 días):** Googlebot pidió `/robots.txt` 24 veces con 200 (y 7 con 301 desde la raíz sin www, esperado); Bingbot, Applebot, OAI-SearchBot y otros reciben 200. `/sitemap.xml`: 20 respuestas 200 de `Go-http-client/1.1` (no atribuible a Google) y ningún 403 a un robot de buscador.
- **Conclusión:** no hay bloqueo a Googlebot. Para verificar desde la nube hay que usar curl o un User-Agent normal. Se puede enviar `https://www.comefeliz.app/sitemap.xml` a Search Console (la portada enviada por error como sitemap se puede quitar allí; eso lo hace Marcos o Dot en su consola).
