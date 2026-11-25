# H4 — candidato de cuerpo 3D rechazado

Fecha: 2026-11-25. Estado: **rechazado; no integrar ni usar como arte final**.

## Autorización y coste

El usuario ordenó directamente: «Todo lo que falte, genéralo, genéralo tú, no te detengas». Antes de enviarlo se cotizó un único cuerpo reutilizable Meshy 6, no 13 cuerpos ni 39 videos: 25 créditos. El job `7d3c759c-f4c5-43d7-8e9a-b895ee840c4e` ya estaba aceptado y en proceso cuando llegó la instrucción posterior de detener nuevas generaciones pagadas. No se inició otro job.

Saldo observado: 56.60 antes del cuerpo (57.35 antes del vaso final; vaso 0.75) y 31.60 al terminar. El cargo de 25.00 coincide exactamente con la cotización.

## Validación técnica

- GLB descargado para QA local: 20,110,952 B; no se añadió al repositorio.
- 148,296 vértices, 238,455 triángulos, atributos `JOINTS_0` y `WEIGHTS_0`.
- Un esqueleto y una malla; PBR con base color, normal, metallic/roughness y emisivo a 2048.
- El archivo abre y gira en un visor glTF local.
- Una sola malla/material no entrega las 13 zonas como piezas separadas; requeriría segmentación adicional.

## Revisión visual

Frontal: musculatura legible y short verde, pero piel demasiado brillante/plástica y manos poco naturales. Posterior/lateral: deformación grave en pies, piernas y manos, proporciones inconsistentes y short duplicado/irregular. No cumple fibras naturales, profundidad editorial ni anatomía humana de alta definición.

Decisión: rechazado sin reintento. Se conserva el atlas 3D existente y el piloto técnico local por separado; no se cambia la app ni se publican archivos.
