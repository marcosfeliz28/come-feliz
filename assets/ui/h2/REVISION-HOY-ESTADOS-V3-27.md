# Hoy H2 V3 · corrección de agua y error

Seis imágenes candidatas claro/oscuro, a 390 × 844 y 2×. Conservan la composición aprobada del Malecón y el plato dominicano. [HTML](hoy-estados-v3.html), [CSS](hoy-estados-v3.css), [exportador](render-hoy-estados-v3.py), [18 controles y hashes](SHA256SUMS-H2-V3.txt). No se modificó código de la app.

| Estado | Claro | Oscuro | Criterio |
| --- | --- | --- | --- |
| Error tras lectura previa correcta | [390 claro](renders-v3/h2-v3-update_error-light-390.png) | [390 oscuro](renders-v3/h2-v3-update_error-dark-390.png) | H1 «Hoy», mensaje `diary.loadError` y «Reintentar» exactos; el ejemplo declara que el día vacío quedó confirmado antes del error. No representa un primer fallo. |
| Meta de agua cero/inválida | [390 claro](renders-v3/h2-v3-no_goal-light-390.png) | [390 oscuro](renders-v3/h2-v3-no_goal-dark-390.png) | Sin escala y sin desborde a la derecha. Es una prueba del estado `WaterCard(hasGoal=false)`: el flujo normal usa 2,000 ml por defecto y el formulario exige al menos 500 ml. |
| Agua registrada: 750 ml | [390 claro](renders-v3/h2-v3-water_750-light-390.png) | [390 oscuro](renders-v3/h2-v3-water_750-dark-390.png) | 750 / 2,000 ml, barra a 37.5 %, marcas 0/1,000/2,000 y +250 ml. La foto del vaso es editorial; no representa exactamente el nivel medido. |

El WebP `assets/water/vaso-agua.webp` se trajo **sin regenerar** desde la rama de Claude: SHA-256 `3d154304a0565eed2a5798337d593a013996a74a4fee8e3cdaec7c5c1b4f50aa`. El original aprobado del caminante y el del plato no se modificaron. El vaso y las cifras son elementos separados: texto, escala, botones y barra siguen siendo código. A 0 ml la foto es una viñeta editorial, no un medidor; la cifra manda.

El lápiz solo aparece en oscuro; en claro la cifra sigue siendo el destino de edición propuesto. «Quitar un vaso» se reserva al editor expandido, de acuerdo con la app; no aparece como acción inicial. En 320 px se apilan las dos tarjetas. La etiqueta del héroe usa un respaldo bosque para leerse sobre cielo claro. El icono de información de Movimiento se sitúa dentro de la tarjeta. Las flechas y botones de estos HTML son referencias inertes.

El estado de carga H2 V2 **no se incluye** en esta corrección: su esqueleto en Agua/Movimiento sigue siendo propuesta futura y no está instalado. El primer fallo sin lectura previa necesita un diseño distinto que no afirme cero registros; no usar esta vista para ese caso. [QA](TRIPLE-QA-H2-V3-27.md). Claude debe auditar estos casos antes de integrar; Marcos verá los seis PNG principales en chat. No son aprobación, prueba de teléfono ni prueba de la app. Coste externo: cero créditos.
