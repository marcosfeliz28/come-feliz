# Auditoría del paquete WC8.1 (Come-Feliz-WC81-Revision.zip) · 15-dic-2026 (sesión de obra)

Entregado por Marcos como «la versión que yo aprobé». Solo lectura: nada se publicó, desplegó ni se tocó en Cloudflare, Git (salvo este documento) o la app. Los scripts del ZIP (`contactos.py`, `local8791.py`, `qa81.py`) se leyeron como texto y **no se ejecutaron**; se usó un servidor y pruebas propios.

| Archivo | Dato |
|---|---|
| ZIP | 5 326 341 B · SHA-256 `a924fc2533b37c00e04a0dfcbf981b8f3b44e1fcd8f509fb22877b8cf716489e` · CRC correcto · 31 archivos, sin rutas peligrosas |
| Lo desplegable | solo `pages/` (19 archivos). Las 19 huellas de `SHA256.txt` coinciden con los archivos reales |
| `pages/index.html` | 142 762 B · `8b09a9a1d738…` |
| `pages/en.html` | 142 716 B · `472364cc939d…` (HTML propio en inglés) |
| `pages/Sentadilla-360.mp4` | 904 024 B · `55a7fd5f4a7e…` · H.264 High, yuv420p, 1280×720, 24 fps, 159 cuadros, 6,625 s, sin audio, `moov` antes de `mdat` |
| `pages/sentadilla.webm` | 686 701 B · `ae8ba23aa171…` · VP9, 1280×720, sin audio |

## Resultado
**24 de 24 casos limpios** (320, 390, 768 y 1440 px × `/` y `/en` × con JS / movimiento reducido / sin JS): 0 px de desbordamiento, 0 errores de consola, 0 respuestas 4xx, 0 peticiones externas (salvo los enlaces `wa.me`), 120–123 textos medidos sin fallos de contraste, todos los controles ≥ 48 px, foco visible en los 37–40 elementos recorridos con Tab, 11 `mailto:` y 12 `wa.me` reales, sin ofuscación de Cloudflare, `lang` correcto en cada página. El video se reproduce (el MP4 avanza, 1280×720, 6,625 s, sin repetición automática).

Contenido: sin precios ni promesas de resultados; Marcos como «Coach de fitness y de transformación, no es médico ni nutricionista»; cinco servicios al mismo nivel; video rotulado «Ilustración generada con IA · Giro simulado»; aviso de que el acompañamiento no sustituye una consulta médica o nutricional; «Datos de alimentos» para `/data`; enlace de borrar cuenta.

## Cambios frente a WC8 (`Come-Feliz-Cloudflare.zip`, `83343ae8…`)
Nueva `en.html` y botón de idioma convertido en enlace (funciona sin JS) · `hreflang` es/en · videos re-codificados a 1280×720 (904 KB y 687 KB en lugar de 7,2 MB y 4,3 MB) · rótulo «Giro simulado» · grafía «PrototipoWhey» · «Datos de alimentos» · enlace «Eliminar cuenta» · menú por teclado · `_headers` con `no-transform` en todas las rutas · `sitemap.xml` con `/` y `/en` · título sin «Sentadilla 360°».

## Pendiente antes de publicar (no son fallos del paquete)
1. **Orden expresa de publicar.** El README dice «La publicación sigue pausada» y que la verificación de WC8 «no equivale a una aprobación de WC8.1». No conozco una revisión de Fable de WC8.1.
2. **Subida.** Hay que subir solo `pages/` (con `_headers` y `_redirects`) al proyecto `come-feliz-web`, rama `main`. Desde la sesión de obra la subida directa falla por el proxy (se usó un almacén temporal); desde la PC de Marcos basta `wrangler pages deploy pages --project-name=come-feliz-web --branch=main`.
3. **Comprobar en Pages (no se puede probar en local):** que `/en` sirva `en.html` y que `/en.html` redirija a `/en`; que el video funcione con solicitudes parciales; que las cabeceras se apliquen; que las cinco rutas legales sigan redirigiendo.
4. **`marcos.jpg`** es la foto `hero-l.jpg` de la web personal de Marcos; «PrototipoWhey» es, según el README, marca de Marcos. Confirmado solo por el README.
5. **No probado** en iPhone ni Android reales, ni el envío real de un correo o mensaje de WhatsApp, ni la velocidad con datos móviles. Chromium decodificó el MP4 en estas pruebas; Safari de iPhone conviene probarlo.
6. El giro de 360° es **simulado** (la segunda mitad es un reflejo de la primera); el rótulo lo dice.
