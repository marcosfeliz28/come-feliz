# Tres pases · Fichas de alimentos V3 · 27 noviembre 2026

**Conjunto fijado:** 58 PNG de `renders-fichas-alimentos-v3/`, 5 estados (pollo, mantequilla, mayonesa, queso amarillo y alimento no disponible), claro/oscuro, 390 × 844 y 320 × 700 CSS a 2×. [Manifiesto](SHA256SUMS-FICHAS-ALIMENTOS-V3.txt) SHA-256 `19b7dcf419939b044208a82abc309ad22b0b691f50831b5dcc3cf7502923b082`; 58 nombres únicos, 58 archivos, 58 hashes correctos. Fuente: [HTML](fichas-alimentos-v3.html), [CSS](fichas-alimentos-v3.css) y [renderizador Playwright](render-fichas-alimentos-v3.py).

| Pase | Revisor | Resultado y evidencia |
| --- | --- | --- |
| A técnico/visual | Autor | PASS de archivo: render 58/58 con viewport fijado; hash 58/58; abrió pollo 320/390, queso 320/390, queso 320 inferior y mayonesa 390 con fuente abierta, en ambos temas según muestra. Corrigió el exportador Chrome que recortaba queso a 320, la etiqueta de origen, el mensaje de error y el selector de porciones. |
| B editorial | Agente `h8_editorial_audit` | PASS estático final: abrió los 58 PNG, verificó 58/58 hashes. Cabecera y pie de queso 320 visibles; radio secundario accesible al desplazar; panel fuente legible; ninguna de las tres fotos rechazadas reaparece. Foto de pollo original con nota de porción. |
| C producto | Agente `h8_product_audit` | PASS estático final: abrió los 58 PNG, verificó 58/58 hashes, cotejó cinco estados y datos con `772cc82`. Panel con base local y registro USDA correcto; porciones reales y estado de error sin cifras supuestas ni acción inventada. |

Las capturas `320-bottom` de mayonesa y queso empiezan con parte de la cifra de kcal fuera del encuadre; la cifra completa se ve en `320-middle`. El error no desplaza y sus capturas top/middle/bottom son el mismo estado. Las 58 capturas cubren posiciones de lectura, no 58 pantallas distintas.

**Límites:** aprobación de Marcos pendiente. La maqueta es editable pero sus radios, cantidad y guardado de porción son una especificación visual; no hay recálculo ni persistencia aquí. El enlace USDA, la navegación nativa, el teclado decimal, lector de pantalla, texto ampliado y teléfono no se probaron. Ningún archivo se instaló en la app. Cero créditos de generación y cero fotos nuevas.
