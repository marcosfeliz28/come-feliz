# Estado de la publicación de comefeliz.app · 15-dic-2026, ~14:00 UTC

## Resumen
**Nada es público.** comefeliz.app (raíz) y www siguen sin alojamiento web. Orden de Marcos (confirmada en la sesión coordinadora, 13:4x UTC): no publicar la portada `chatgpt/visual` `4e1c3636` ni cambiar el DNS hasta que Marcos la apruebe. Cumplida: se detuvo cualquier paso de publicación y no se creó ningún registro DNS.

## Qué existe ahora en Cloudflare (verificado por API a las ~14:00 UTC)
Cuenta `875b3a7f9fedd9dc99ac6fe723ad8dd5`, zona `comefeliz.app` `3f0c4a89482e2e80b750b31690cc4ae4`.

| Elemento | Estado |
|---|---|
| Proyecto Pages `come-feliz-web` | Existe. Id `32c8af82-2e02-40d3-a7d7-2ca006921eca`, creado 15-dic 13:24 UTC, rama de producción `main`, gratuito. |
| Despliegues del proyecto | **Ninguno** (`latest_deployment` = null). No hay nada subido. |
| Dominios del proyecto | Solo `come-feliz-web.pages.dev` (la dirección interna, sin contenido). **Ningún dominio personalizado.** |
| Registros CNAME `comefeliz.app` / `www` | **No existen.** No se creó ninguno. |
| Registros DNS de la zona | Exactamente los 6 del respaldo (`respaldo-2026-12-15/dns-registros.json`): MX ×3 (`8f5340ab…`, `94007d4d…`, `a46c0014…`), TXT DKIM `3163254e…`, TXT SPF `e3d07a26…`, AAAA `api` `6cc94b4e…`. |
| Almacén KV temporal `tmp-publicar-web-borrar` | Se creó y se **borró** (vacío) a las ~13:4x, antes de recibir la orden de no tocar nada. Hoy no hay ningún almacén KV en la cuenta. |
| Worker `come-feliz-server` y `api.comefeliz.app` | Sin cambios (modificado por última vez el 13-dic). |
| Pages `marcosfeliz-v5-preview` (marcosfeliz.com) | Sin cambios. |

No se tocaron MX, SPF, DKIM ni `api.comefeliz.app`. No se modificó la app ni el servidor. El proyecto `come-feliz-web` **no se ha borrado** por orden expresa de la sesión coordinadora: queda vacío hasta nueva decisión.

## Por qué se detuvo
Fable (`REVISION-PROTOTIPO-2-FABLE.md`, rama `claude/expo-calorie-counter-app-8ltevm`) devolvió la portada con 17 correcciones. Las que bloquean: el video de la sentadilla muestra un hombre generado con IA; «300 kcal» del salmón no coincide con la app (206 × 1,5 = 309); no aparece el cargo de Marcos; falta decidir qué imágenes generadas se quedan. Tampoco recoge las decisiones (j) y (k) de `CONTRAAUDITORIA-FASE1-FABLE.md`. Además `/support`, `/privacy` y `/terms` del Worker mencionan WhatsApp y compras.

## Respaldo
`docs/web-comefeliz/respaldo-2026-12-15/` (exportación BIND de la zona, registros con id, dominios del Worker). Sigue vigente.

## Para retomar (cuando Marcos apruebe)
1. Decidir qué archivo se publica (hoy: `4e1c3636` devuelto; prototipo privado R4 aceptado solo como prototipo).
2. Subir a `come-feliz-web` (la subida directa a Pages no funciona desde esta sesión por el proxy; hay que hacerla con un almacén temporal o desde la PC de Marcos con `wrangler pages deploy`).
3. Añadir dominios `comefeliz.app` y `www` al proyecto y crear los dos CNAME. Retirar el `noindex` solo en ese momento.
4. Rutas legales: `_redirects` a `https://api.comefeliz.app/<ruta>` (302). Las páginas legales siguen en el Worker.

## Pedido nuevo de Marcos (15-dic, durante esta sesión; sin implementar)
«Quiero botones en 3D y ese video que dé un 360 mientras hace el ejercicio también.» Es diseño (corresponde a ChatGPT) y el video 360° de una persona haciendo el ejercicio sería un video nuevo generado, lo que choca con la regla de no personas generadas por IA y tiene costo en créditos. Pendiente de decisión de Marcos y de la sesión coordinadora.
