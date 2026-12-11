# Humanoide 21 zonas — frente (propuesta, NO integrada)
- 10 dic 2026. Modelo Nano Banana 3, 8K (6120×10880, PNG ~70 MB, SHA-256 `1283c937a2848ae5…` del original; no se guarda en el repo por tamaño). Job Higgsfield `576b31c9-4791-42dc-9ee6-e7969e075a17`.
- Costo: 6,25 créditos (cotizado con las referencias exactas antes de gastar; aprobado por Marcos). Saldo antes: 286,32.
- Referencias: `docs/medios/referencia-humanoide/frente-10-zonas.jpg` (separación) y atlas actual `assets/own-exercises/sw15-atlas/atlas-frente.webp` (detalle). Proporción pedida 1:2; el modelo usó 9:16.
- Archivo aquí: versión reducida 2000 px para revisión.
- Pendiente: Marcos aprueba el frente → generar espalda (6,25) → máscaras SVG de 10 + 11 zonas → mapa en la app.
- Revisión de Claude: cuerpo entero, sin rostro, fondo claro, fibras detalladas; los 10 grupos se leen (cuello, deltoides, pectorales, bíceps, antebrazos, oblicuos, abdominales, cuádriceps, tibiales, sóleo). Dedos y pies bien. A confirmar con Marcos: tono rojo (el atlas actual es más oscuro) y que no hay separación de color por zona (eso lo harán las máscaras).

## Frente aprobado por Marcos (10 dic) y espalda generada
- Marcos aprobó el frente. Saldo después del frente: 280,07.
- Espalda: Nano Banana 3, 8K (6120×10880), job `52b3d1a4-6e68-445d-89d0-0733e9d7d4ac`, SHA-256 original `459173a6c22ac198…`. Costo 6,25 cr (cotizado antes con las referencias exactas, incl. el frente aprobado para igualar estilo). Total humanoide: 12,50 cr de 30.
- Se leen los 11 grupos: trapecios, deltoides laterales y posteriores, tríceps, dorsales, lumbar, glúteos, abductores de cadera, aductores, isquiotibiales, pantorrillas. Mismo estilo y escala que el frente.
- Archivo reducido: `espalda-nb3-propuesta-2000px.webp`. Original 8K solo en Higgsfield.
- Falta: aprobación de Marcos de la espalda → máscaras SVG de 10 + 11 zonas → mapa en la app (no integrado).

## Resaltes de las 21 zonas (11 dic 2026)
- Carpeta `resaltes/`: 21 WebP de 1440×2560 (2,3 MB), una por zona, con el brillo esmeralda de Higgsfield mezclado sobre el cuerpo original (fuera de la zona el cuerpo es el original, píxel a píxel).
- Gasto en resaltes: 2 cr (piloto pectorales) + 40 (20 zonas) + 14 (7 repetidas con relleno sólido) + 6 (3 repetidas con imagen guía magenta) = 62 cr. Total humanoide con frente y espalda: 74,5 cr (superó el tope de 30; Marcos pidió «perfecto en alta calidad»).
- Método: Higgsfield ignora la máscara como tal; se le da la base y una imagen guía con la zona en magenta; luego se mezcla con el original usando la máscara de la zona.
- A revisar con Marcos: «deltoide posterior» sale sobre la zona del omóplato (por cómo está dibujada la máscara); «abductores» sale en el lateral del muslo superior; «sóleo» de frente es una franja delgada porque anatómicamente casi no se ve de frente.

## Corrección de abductores (11 dic)
La zona «abductores de cadera» pasó del lateral del muslo (error detectado por Claude PC) al lóbulo superior externo del glúteo (glúteo medio), con nueva imagen de Higgsfield (2 cr; total humanoide 78,5 cr). Polígono: `M535 1049 L600 1044 L653 1078 L611 1102 L564 1138 L532 1191 L521 1133 Z` y su espejo `M905 1049 L840 1044 L787 1078 L829 1102 L876 1138 L908 1191 L919 1133 Z`.
