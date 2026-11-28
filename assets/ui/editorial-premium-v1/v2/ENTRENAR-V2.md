# Entrenar V2 — iteración reversible con el atlas instalado

**Estado:** propuesta de revisión, no aprobada ni integrada. Conserva intacto el candidato V1 del commit `70a45e3` y el activo `assets/atlas/atlas.html`. Esta iteración usa el mismo modelo WebGL real, sin foto, nueva anatomía, créditos o cambios de `src`.

## Capturas y fuente editable

| Tema | Primer pliegue 390 | Atlas y frente 390 | Lista de espalda 390 | Primer pliegue 320 |
| --- | --- | --- | --- | --- |
| Claro | [Espalda](entrenar-v2-claro-390-espalda@2x.png) | [Atlas](entrenar-v2-claro-390-atlas@2x.png) · [Frente](entrenar-v2-claro-390-frente@2x.png) | [8 ejercicios](entrenar-v2-claro-390-lista@2x.png) | [Espalda](entrenar-v2-claro-320-espalda@2x.png) |
| Oscuro | [Espalda](entrenar-v2-oscuro-390-espalda@2x.png) | [Atlas](entrenar-v2-oscuro-390-atlas@2x.png) · [Frente](entrenar-v2-oscuro-390-frente@2x.png) | [8 ejercicios](entrenar-v2-oscuro-390-lista@2x.png) | [Espalda](entrenar-v2-oscuro-320-espalda@2x.png) |

[320 EN con cabecera grande y movimiento reducido](entrenar-v2-qa-en-320-grande-reducido@2x.png). Exportación directa a @2×: 780 × 1688 y 640 × 1400 píxeles. La pantalla sigue siendo HTML/CSS/JS editable: [HTML](entrenar-v2.html), [estilos](entrenar-v2.css), [puente de muestra](entrenar-v2.js) y [render reproducible](render-entrenar-v2.py).

## Qué cambió y qué se comprobó

- El marco 3D aumentó de 390 a 470 px de alto a 390 de ancho y a 425 px a 320; un incremento de zoom del propio visor se aplica **una sola vez** tras cargar. En las tomas del atlas se ven cabeza y pies completos. No se editó la malla ni se sustituyó el cuerpo.
- El visor claro usa fondo mineral crema/verde. El oscuro usa bosque mate, controles oscuros y texto claro. Estos estilos se inyectan **solo en la vista de muestra servida en localhost**; la app nativa aún no los recibe. El material del modelo conserva su luz y textura original.
- En localhost de mismo origen, un evento de muestra enviado en el contexto del visor activa Espalda o Frente e idioma. Captura de Espalda muestra dorsal, chip Espalda y ocho ejercicios reales; Frente muestra pectoral, chip Pecho y seis ejercicios reales. Se comprobó diferencia de píxeles del canvas al cambiar de lado. Los cinco iconos de navegación V2 y textos permanecen editables. La selección de músculos individuales y el giro manual del visor **no regresan estado** a los chips externos: no afirmar sincronización bidireccional ni integración nativa.
- Chrome local 320/390, ES claro/oscuro: sin desborde horizontal; Enter conmuta lados y conserva foco, ocho/seis filas y paleta del visor verificadas. En EN oscuro 320 con cabecera grande y `prefers-reduced-motion: reduce`, cinco pestañas conservan espacio y el atlas cambia a controles EN. No se midió escalado nativo de Android/iOS ni reproducción en teléfono. Buscar, rutas y filas siguen siendo maquetas de referencia, no la app.
- El atlas instalado tiene WebGL2 con `antialias:true`, pero limita densidad interna a 1.7×. No se alteró ese límite y los PNG @2× no añaden geometría ni textura. El activo original es `assets/atlas/atlas.html`: 5,875,588 bytes, SHA-256 `f965ad2cf992dbbee3fa6fde162e7a17b7cde8bb7798ec20e3c7a4cfd27ad4c8`, blob Git `1238600581d72ae03afb1441706c1e4cececb6f1`. Es el mismo blob revisado en la rama de Claude. Créditos embebidos BodyParts3D / open-anatomy-3d, CC BY 4.0; licencia externa no revisada aquí.

## Límite editorial

**REVISAR antes de llamar final al mapa:** el modelo existente tiene cabeza elipsoidal lisa, manos/pies dentados, fibras marrones procedurales repetidas y short de malla simple. El fondo, encuadre y tratamiento tonal de esta iteración mejoran la lectura; no producen por sí solos anatomía y tejidos comparables al vaso/comida y las fotos humanas aprobadas. Bajo `assets/` no está el GLB/Blend/OBJ fuente; `atlas-base-muestra.webp` es provisional y otro cuerpo Meshy está rechazado. La mejora de cabeza, extremidades, segmentación de dorsales, fibra natural y tela necesita fuente 3D editable, revisión de malla/material y nueva aprobación. No usar una fotografía ni una figura improvisada para fingir el 3D.

## Trazabilidad de los PNG finales

| Archivo | SHA-256 |
| --- | --- |
| [entrenar-v2-claro-320-espalda@2x.png](entrenar-v2-claro-320-espalda@2x.png) | `28f5b36e1c99dacb1e5afbaa21eaae0f7aefdba817d936b9112dfb8d567a5320` |
| [entrenar-v2-claro-390-atlas@2x.png](entrenar-v2-claro-390-atlas@2x.png) | `6b913effe89e44501c6a01fbdfdcbc488a90c92e4c337d354e5f84d504b38b7d` |
| [entrenar-v2-claro-390-espalda@2x.png](entrenar-v2-claro-390-espalda@2x.png) | `30c36121567e11c3419c8f26c165ca41382297638413b0d0a8eac9a7a2646e9e` |
| [entrenar-v2-claro-390-frente@2x.png](entrenar-v2-claro-390-frente@2x.png) | `cacd399743b90371dd76c0a11c08243fc154edb07e0ebeab6049a39172656178` |
| [entrenar-v2-claro-390-lista@2x.png](entrenar-v2-claro-390-lista@2x.png) | `8c501e02609f94785392a95d88421a14aa52827b846a26a32fb2c755ae2f2008` |
| [entrenar-v2-oscuro-320-espalda@2x.png](entrenar-v2-oscuro-320-espalda@2x.png) | `512d254dddb07d9dcdba9422fa8a1f789884d76f84efb402f6ba5613f58ed688` |
| [entrenar-v2-oscuro-390-atlas@2x.png](entrenar-v2-oscuro-390-atlas@2x.png) | `a415f1629a8c7a60a02de4f27cd6aad4520f2fc7f25c7a4a7a28ff688cdcff0b` |
| [entrenar-v2-oscuro-390-espalda@2x.png](entrenar-v2-oscuro-390-espalda@2x.png) | `13feda232fa9c1c0d90d5087a8d1074b00924d147ba95219ca70cc66f67a0e75` |
| [entrenar-v2-oscuro-390-frente@2x.png](entrenar-v2-oscuro-390-frente@2x.png) | `7e6aaaba3645b3f7bda2a50b6a1bdd759ee65b1de92ab2c00593421468fa0d4c` |
| [entrenar-v2-oscuro-390-lista@2x.png](entrenar-v2-oscuro-390-lista@2x.png) | `26e542af04d2b1ab302bc78bc941cee282f8c5028dab0a4f2767de906334c7d9` |
| [entrenar-v2-qa-en-320-grande-reducido@2x.png](entrenar-v2-qa-en-320-grande-reducido@2x.png) | `2a6704d7b05f572dfde1ddd8451c036c4fae5397511c06eab705faf6d04a0eaa` |

Pase A, autor: abrí las vistas frente/espalda, claro/oscuro, 320/390 y lista; comprobé dimensiones, IDs, iconos, contenido completo por scroll, ausencia de recorte del cuerpo en la toma de atlas y coste externo 0. Pase B, editorial independiente: PASS de encuadre, UI y contraste en los 11 SHA; **REVISAR** el modelo como arte final por cabeza lisa, manos/pies filiformes, fibra artificial y short uniforme. Pase C, producto independiente: PASS para lados, listas, idioma de visor, foco, anchura y primer pliegue sobre estos 11 PNG; REVISAR selección muscular↔canvas y prueba nativa. Los tres pases trazables se completaron sobre los 11 SHA; su dictamen global permanece **REVISAR**. La aprobación de Marcos, la integración y el teléfono no se han obtenido.
