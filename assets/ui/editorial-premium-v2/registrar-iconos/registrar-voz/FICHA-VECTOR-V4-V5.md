# Voz · respaldo vectorial editable · V4 y V5

**Estado: candidato funcional, REVISAR editorial. No aprobado por Marcos ni enviado a integrar.** Esta es la continuación del piloto Voz tras los tres PNG de ChatGPT Imagen con halo. Se mantuvo el mismo ID y la etiqueta accesible «Voz / Voice» fuera del recurso.

## Fuente y alcance

- SVG escrito como geometría editable: cápsula vertical, rejilla, cuerpo bosque, yugo y base de titanio mate. Ninguna foto ni interfaz se rasterizó. Los PNG son exportaciones deterministas de Chrome local a 48/56/112/168/512 px y se pueden regenerar con `render_vector.py` o `render_vector_v5.py`.
- V4 SVG SHA-256 `f1f457cc2cd20c47c09e9915a7a48675f23a7cf447b0eefce13d8f4f8e140487` (3510 bytes). V5 SVG SHA-256 `cdcf75337ea275696a11548b40aee524435477e863085e7d5dbedfa175a21ede` (4154 bytes).
- Compuestos QA: `qa-vector-v4-48-56-claro-oscuro.png` SHA-256 `0401b50330ee7eb523646ca9bcb17f2166db037d02e4440caeea7d60b86386a7`; V5 `qa-vector-v5-48-56-claro-oscuro.png` SHA-256 `7e847810499f30f8eaa9db6124318a3e04b6314a0a64da6cd1461718ad1b65e8`.
- Fondos de prueba: `primarySoft` real `#FBECE3` claro y `#3B231A` oscuro. Crédito externo cero; coste interno de la herramienta no informado. Esta fase SVG no llamó un generador de imágenes.

## Triple pase por SHA

| Pieza | Pase | Dictamen y evidencia |
|---|---|---|
| V4 `f1f457cc…` | Autor | PASS técnico / REVISAR editorial. PNG 512 RGBA: alfa ≥128 en (98,47)–(414,478), ancho útil 34,6/56; los cuatro bordes alfa 0. Sin halo cromático y reconocible como micrófono. Material y rejilla aún se ven planos ampliados. |
| V4 `f1f457cc…` | `voz_editorial_qa` independiente | REVISAR. Silueta clara en 48/56 y ambos temas, pero patrón repetitivo y degradados planos inferiores al candado premium. Respaldo técnico, no acabado editorial final. |
| V4 `f1f457cc…` | `voz_product_qa` independiente | PASS de archivo. PNG 48 ancho útil 30 px; PNG 56 ancho útil 34 px, cuatro bordes alfa 0. Micrófono reconocible sin texto en ambos fondos; no acredita app/teléfono. |
| V5 `cdcf7533…` | Autor | PASS técnico / REVISAR editorial. Añade trenzado y grano controlado; el acabado sigue poco físico a 512. V4 se conserva intacta. |
| V5 `cdcf7533…` | `voz_editorial_qa` independiente | REVISAR. Rejilla cuadrada más repetitiva; brazos y base siguen planos. Mejora mínima o nula a 48/56. |
| V5 `cdcf7533…` | `voz_product_qa` independiente | PASS de archivo. En 48/56 se reconoce en ambos fondos; bordes alfa 0, ancho útil 30/34 px. Cambio visual móvil casi imperceptible frente a V4. |

## Maqueta

`registrar-voz-muestra.html?v=4` conserva los textos ES/EN separados y usa V4 solo en la tarjeta Voz. `render_muestra.py 4` produjo 16 capturas `muestra-vector-v4-…@2x.png`: 320/390, claro/oscuro, ES/EN, letra normal/grande. Medida DOM local: lista a 464,7 px normal y 518,4 px grande dentro de 320×700; tarjeta a 92/108 px. Esto prueba la maqueta, no el layout real de React Native. El escáner y Foto IA permanecen marcadores del estado existente, no nuevos iconos.

## Decisión editorial

V4 es el mejor respaldo **funcional editable**: borde limpio, forma inequívoca y sin coste externo. V5 no añade calidad visible a escala móvil. Ninguna de las dos iguala todavía la materialidad del candado aprobado, por lo que no se marca PASS editorial ni aprobación. El siguiente medio para cerrar el icono premium sería un render 3D controlado de la misma silueta con luz y material de estudio, alfa verificable y la prueba 48/56. Blender no estuvo disponible en este entorno; no se sustituyó el atlas ni se usaron créditos externos. Antes de conectar cualquier recurso, Marcos debe revisar la pieza exacta y Claude medir la ruta real a 320/390, ES/EN, letra ampliada, foco y teléfono. Los otros diez iconos del encargo siguen pendientes.
