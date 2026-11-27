# PDF comparativo de consulta · Suplementos

PDF: `/workspace/entrega-visual-come-feliz/cotejo-integracion-suplementos.pdf`.

SHA-256: `fdd81cba0d41ca6e3e6a75b6e5bc1fa5a1e91db88d1159acfce25a01e0dab859`. Tamaño: 11,459,943 bytes. Exportaciones realizadas: una. Páginas: 29. Colocaciones: 58, dos por página. Los 58 archivos originales y sus SHA completos constan en [metadata.json](metadata.json), junto con sus dimensiones nativas, DPR, rectángulos y muestras RGB verificadas.

Aprobado a la izquierda e integración web a la derecha, con escala común de 0,65 puntos por píxel CSS. El PDF conserva las muestras RGB nativas sin recortar, distorsionar, resamplear ni guardar PNG derivados. El tamaño CSS dentro de cada par es comparable; el DPR 2× frente a 1× conserva distinta densidad. El texto de las capturas queda reducido en la página y se consulta con zoom, que no añade detalle nativo. No hay sobreimpresiones sobre las imágenes.

Los artefactos de integración están almacenados en `9cc02a2ad0ab477c29135f91bab68a40567f523d` y se añadieron en `91b03f08944c2c5a5d3bc6910ae254551b37bc74`. No son capturas nuevas de 9cc. Los números de página del paquete aprobado son 01–20, 37–42, 52, 54 y 62. La composición conserva cualquier diferencia de tramo de scroll presente en la matriz; no trata de ocultarla ni corregirla. Fitoceramidas EN320 se rotula evidencia, sin bloque de cantidad, aunque su ID histórico contiene `amount`.

La consulta no lleva dictámenes internos ni el estado mutable de los 29 pares. Esos resultados se entregan en un informe separado. Este PDF no revoca ni añade aprobación, no acredita funcionamiento nativo o teléfono, no valida contenido clínico y no es una prueba de imprenta.

El autor abrió las páginas completas 1, 7, 19, 21, 23 y 29 y amplió zonas de 1 y 29 mediante previews temporales del PDF en memoria. No se guardaron archivos PNG. La validación documental encontró 29 páginas, 58 colocaciones, 58 muestras RGB idénticas a sus originales, proporciones y escala correctas, 29 marcadores, texto vectorial utilizado de 12 y 19 puntos, cero texto fuera de página y cero texto superpuesto a las imágenes. Source Serif 4 e IBM Plex Sans usados están incrustados; ReportLab incluye además un recurso Helvetica sin uso, indicado en metadatos. No se afirma certificación PDF de imprenta.

Evidencia: [autor-qa.json](autor-qa.json), [plan.json](plan.json), [GUION.md](GUION.md), [autorizacion-guion.json](autorizacion-guion.json), [PROMPT-POR-PIEZA.md](PROMPT-POR-PIEZA.md), [render-cotejo.py](render-cotejo.py) y la lectura completa registrada bajo [preflight](preflight). El plan excluye dictámenes y fechas mutables de la matriz; exige que las rutas, ID, página, especificación, procedencia, SHA y dimensiones originales permanezcan iguales. El generador rechaza sobrescribir el PDF existente.

Estado del pase de autor: PASS de composición y archivo PDF. Los dictámenes independientes del empaquetado los coordina root sobre el mismo SHA, separados de la auditoría de los 29 pares. No se modificaron `src`, aprobados, V2, anexo, datos ni imágenes.
