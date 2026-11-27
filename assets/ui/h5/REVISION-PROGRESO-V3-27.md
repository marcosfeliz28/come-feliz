# Come Feliz — Progreso V3

**Estado:** diez vistas candidatas para Marcos; sin aprobación de integración. Se diseñaron con Source Serif 4 e IBM Plex Sans, tokens bosque/crema/terracota y controles editables en `progreso-editorial-v3.html` y `.css`. Las capturas son referencias PNG @2, no una interfaz rasterizada. Se reutilizan los temas e iconos vectoriales; no hay foto personal, generación nueva, video ni gasto de créditos externos.

## Lote de diez imágenes para celular

| ID | Vista HD (780 × 1688) |
| --- | --- |
| 11 | [Metas, claro](renders-v3/h5-v3-goals-light-390.png) |
| 12 | [Metas, oscuro](renders-v3/h5-v3-goals-dark-390.png) |
| 13 | [Tendencia y peso, claro](renders-v3/h5-v3-trend-light-390.png) |
| 14 | [Tendencia y peso, oscuro](renders-v3/h5-v3-trend-dark-390.png) |
| 15 | [Sin registros, claro](renders-v3/h5-v3-empty-light-390.png) |
| 16 | [Sin registros, oscuro](renders-v3/h5-v3-empty-dark-390.png) |
| 17 | [Error de carga, claro](renders-v3/h5-v3-error-light-390.png) |
| 18 | [Error de carga, oscuro](renders-v3/h5-v3-error-dark-390.png) |
| 19 | [Fotos y avisos, claro](renders-v3/h5-v3-photos-light-390.png) |
| 20 | [Fotos y avisos, oscuro](renders-v3/h5-v3-photos-dark-390.png) |

Hay 20 vistas de control a 320 px, incluyendo el final desplazado de metas, tendencia, vacío, error y fotos. `SHA256SUMS-H5-V3.txt` identifica los 30 PNG finales.

## Decisiones de contenido y representación

- Metas editables de ejemplo: proteína 120 g, carbohidratos 220 g y grasa 60 g suman 1,900 kcal con factores 4/4/9. El botón de guardar se muestra desactivado porque el prototipo no persiste nada.
- Tendencia ilustrativa: 80.1 kg al inicio, 78.4 kg actual, cambio −1.7 kg. El trazo SVG usa puntos calculados sobre el eje (81/80/79/78); las cifras no se atribuyen a una persona ni se interpretan como objetivo médico. La gráfica tiene descripción accesible y texto visible. La etiqueta del eje se declara a 20 px en SVG; a 320 el ancho estimado la deja sobre 16 px efectivos.
- Sin registros: no se rellenan días con cero ficticio. Error: no se muestran cifras cuando falta información y no se afirma que los datos se conservaron si no se pudo comprobar.
- Fotos y recordatorios: espacios vacíos sin imágenes personales. No se promete almacenamiento local ni permisos; se señala que la app debe explicar almacenamiento y acceso antes de activarlos. Los interruptores son ilustrativos e inactivos.

Se sustituyó el viejo tratamiento Inter de `metas-graficas.html` y `progreso-seguimiento.html` en esta **propuesta separada**; esos originales no se borraron ni se declararon integrados.

## Pruebas y límites

Autor: apertura PNG, dimensiones (390 × 844 y 320 × 700 a @2), SHA-256, matemática de los ejemplos y revisión visual de arriba/abajo, claro/oscuro. Los pases B/C independientes revisaron los bytes finales y están en [TRIPLE-QA-H5-V3-27.md](TRIPLE-QA-H5-V3-27.md). No se probó en teléfono, React Native, lector de pantalla, ampliación de texto, gesto de scroll ni guardado de datos. Claude deberá validar estados y privacidad reales después de la aprobación visual.
