# Catálogo de suplementos V5 · revisión final independiente

**Estado:** PASS triple limitado al prototipo web y los cinco archivos de revisión listados. Sigue como candidato; no aprobado por Marcos. La etiqueta «Envase de referencia» permanece junto a cada producto al desplazar, mientras el aviso superior conserva el contexto completo sobre terceros, patrocinio y afirmaciones.

## Archivos exactos

| Captura | Resolución | SHA-256 | Tema/idioma/escala |
|---|---:|---|---|
| `renders/categorias-productos-reales-v5-es-light-390.png` | 780 × 1688 | `b9fdf713c2072ce660ce7c30496fd822c41092fafa6e028d41fd4a84103ede6b` | 390, claro, ES, 100 % |
| `renders/categorias-productos-reales-v5-es-dark-390.png` | 780 × 1688 | `0f1a271ebebbccc79b5cb6ce1f40a4a569e4c344de44dfaac12a48e908dbec4f` | 390, oscuro, ES, 100 % |
| `renders/categorias-productos-reales-v5-en-dark-320.png` | 640 × 1400 | `e73f3dafbb188d980f8c21cc4339c6d5abb9e99376c34889c5bddd39274e567f` | 320, oscuro, EN, 100 % |
| `renders/categorias-productos-reales-v5-es-light-320-text200.png` | 640 × 1400 | `487afea7587b50bb374a28e4a59199b4d4881c57b34577134280a1e4f4f20f39` | 320, claro, ES, texto 200 % |
| `renders/categorias-productos-reales-v5-es-light-320-text200-grid.png` | 640 × 1400 | `396756c567d5f5f4cfed7e5b2ad4d0d1b5aa91551a788b387c214b3617ceedac` | 320, claro, ES, texto 200 %, desplazado al primer producto |

## Triple chequeo sobre esos bytes

1. **Autor técnico · PASS limitado:** abrió cada uno de los cinco PNG después de la exportación final. La línea de referencia queda unida al nombre y al conteo, legible y disponible por scroll. Se conserva la jerarquía de foto/nombre/conteo, los nueve packshots, los avisos y la identidad del idioma/tema. A 320 y texto 200 %, la cuadrícula refluye a una columna y el rótulo ocupa dos líneas sin cortar el contenido.
2. **Editorial independiente · `/root/review_supplements_editorial` · PASS:** inspeccionó los cinco PNG exactos, incluida la vista desplazada de 320/200 %. La etiqueta no compite con la foto o el nombre de categoría y evita que la imagen quede sin contexto cuando el aviso superior sale del viewport. Sin solapamiento ni pérdida de jerarquía.
3. **Producto independiente · `/root/review_supplements_product` · PASS limitado:** verificó los cinco SHA/JSON. En 320/200 % confirmó las nueve etiquetas e imágenes de 1024², sin overflow; los conteos 24/47/38/54/22/30/191/7/99 coinciden con los datos. Comprobó filtros individuales, «Todas» (512 entradas), imágenes cargadas y persistencia por scroll. Los avisos en ES/EN son visibles.
4. **Reverificación del autor:** volvió a abrir los cinco PNG finales; la matriz Chromium pasa 16 combinaciones de ancho 320/390, claro/oscuro, ES/EN y 100/200 %. Los cinco JSON apuntan a `revision-v5.html` y registran los hashes de `editorial-v5.css` (`53fba1166817a61053389ef8be37b1c9ad7baca9beeb4109e0fe31f4d49699d5`) y `modules/supplements-v5.js` (`c018a8e086ece5b99d5af3e2e61516f4d0c8908f61b71369d7d7fbb346ce9528`). El defecto inicial que registraba fuentes V4 se corrigió y se volvieron a generar los cinco JSON antes del cierre.

La matriz reproducible está en `categorias-productos-reales-v5-matrix.json`; el hash de archivos fuente/PNG está en `../SHA256SUMS-V5.txt`.

## Límites pendientes

Las fotos identifican packshots reales de terceros y su procedencia coincide con las fichas consultadas. **No hay licencia de reutilización escrita** para distribución, publicación, impresión o publicidad; retener esos nueve activos fuera de cualquier build pública hasta obtener permiso aplicable o sustituirlos por recursos licenciados. La etiqueta de contexto no otorga derechos.

Este pase no valida claims del fabricante, composición química, recomendaciones, clínica, app Expo/React Native, dispositivo/teléfono, lector de pantalla nativo, accesibilidad WCAG completa, licencia, prueba física/CMYK ni aceptación de revista. Los PDF y capturas anteriores conservan sus propios alcances. La aprobación de Marcos para V5 queda pendiente.
