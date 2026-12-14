# Dictamen a la sesión de obra · integración de WC6 (inglés), 14-dic-2026

Fable probó el `index.html` de Dot servido en `web/en/` y encontró que hoy `app.js` repinta en español la versión inglesa. Antes de dar por buena la página en inglés, haz lo siguiente:

**Para la sesión de obra, no para Dot**
- `app.js` necesita ruta de datos válida desde `/en/` y cadenas según `lang`. Hoy usa `.es` en nombre de plan, método, rol y FAQ, y `Intl.NumberFormat('es-DO')`.
- El mensaje del formulario usa `obj.value` («no lo sé», «secado») como texto.
- `planes.json` dice «Cut or gain» en el detalle EN del reto; alinearlo con el punto 3 de la lista.
- La cabecera a 390 pide `white-space: nowrap` en `.barra__cta`, u ocultar el texto del logo hasta 400 px.

**Aceptación:**
- En `/en/`, con datos y sin datos, `document.body.innerText` no contiene ninguna de estas cadenas: «Consultar», «Escríbenos», «Los resultados», «Completa», «Confirma».
- El mensaje del formulario sale en inglés.
- A 390 px, «View plans» y «Come Feliz» quedan cada uno en una sola línea.
- El nombre del reto en inglés de `planes.json` es «Cut or bulk».
- Los textos finales de WC6 los entrega Dot en `CORRECCIONES-DOT-5`. Integra esa versión cuando llegue.
