# Producto independiente · Prueba vectorial de Coach

**REVISAR** · `print/coach-prueba-vectorial.pdf` · SHA-256 `53bc80c9596369b4acf951a0408d01877bfe6f08682746a70cc048743da51abf`. Auditor A (producto), 27 nov 2026. Exportación 11:27:23 UTC.

- Abrí el PDF exacto y sus tres páginas. La escena ilustrativa de Coach corresponde al recurso 24 con las dos personas, las manos y la tableta completas. El pie, iniciales MF, identificación del coach y límite profesional se leen en la página 1. Planes es referencia y Retos/Mensajes figuran «Pronto» en el escenario. El seguimiento está identificado como ejemplo.
- Los cuatro pasos aparecen y coinciden con el significado del texto del producto. El cuarto queda solo en la página 3, junto al CTA. Así se separa su explicación sobre la conversación en WhatsApp del contexto y de los pasos anteriores. Recomiendo agrupar la sección en una página o redistribuirla con encabezado de continuidad, conservando todo el contenido.
- `pdfinfo -url` encuentra dos anotaciones a `127.0.0.1:8765`. «Ver seguimiento» en página 2 y «Ver servicios» en página 3 son activables en el PDF pero no abren un destino válido para el lector externo. La exportación debe evitar anotaciones locales. Los rótulos pueden seguir representando el diseño. En otras fichas deben conservarse los enlaces oficiales externos.
- Los tres folios son A4 verticales de 594,96 × 841,92 pt. El Title es «Come Feliz · Coach · prueba digital». Siete recursos CID TrueType aparecen incrustados en subconjunto y con mapa Unicode. La foto de 1536 × 1024 px se coloca a 527 × 526 ppp. Poppler separa además un recurso gris de efecto visual a 300 ppp. `pdftotext` recupera rótulos y los cuatro pasos. La primera página declara diseño candidato, ausencia de envío real y alcance digital.

Inspección de archivo, páginas digitales y fuentes de referencia. Pendiente reinspección tras quitar anotaciones locales y revisar continuidad. Sin prueba de imprenta.
