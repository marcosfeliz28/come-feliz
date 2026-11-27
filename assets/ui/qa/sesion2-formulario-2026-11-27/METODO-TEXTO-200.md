# Prueba de texto al 200 % · revisión EN, 320, claro

Archivo: `55-formulario-review-en-light-320-text200.png` (320 x 4481, deviceScaleFactor 1, captura web, no teléfono).

**Método.** Build web del código actual (`expo export -p web`, vista previa de planes activada) servida en local y abierta con Chrome/Playwright a 320 px de ancho.
Una ruta temporal (ya retirada) sembró un perfil, el idioma EN y un borrador completo, y fijó la escala del ajuste de tamaño de texto de la propia app:
`TEXT_SCALES.xlarge = 2` seguido de `setTextSize('xlarge')`, que llama a `applyTextSize` y remonta el navegador. Así se duplican los tokens `font.*`
que usan `edType()` y los componentes del formulario. No es zoom del navegador ni DPR 2: el viewport sigue en 320 px CSS, 1x.
La ampliación máxima normal de la app es 1,3; el 2,0 solo se alcanzó para esta prueba.

**Tamaños efectivos** (font-size calculado en el DOM, mismo pantalla):

| Elemento | Nominal | Al 200 % |
| --- | --- | --- |
| Cuerpo, filas del resumen, respuestas | 16 px | 32 px |
| Botones, opciones, «Edit», «Back to questions» | 17 px | 34 px |
| Subtítulo y etiquetas | 19 px | 38 px |
| Títulos de sección | 25 px | 50 px |
| Título de pantalla | 36 px | 72 px |

**Resultado.** Sin desplazamiento horizontal (`scrollWidth` = ancho del viewport), sin texto recortado ni solapado; todo reflota en una columna y la altura pasa de
unos 1640 a 4361 px. Límite honesto: la barra superior («Back» y «COME FELIZ») y 4 elementos más quedaron en 16 px, porque esa cabecera compartida
no sigue el ajuste de texto de la app. No se tocó (componente compartido) y se deja anotado.
