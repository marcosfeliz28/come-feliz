# Fichas de alimentos V2 · revisión por bytes finales

Cinco fichas × dos temas × tres capturas (390 superior, 320 superior/inferior) = **30 PNG**. SHA-256 del manifiesto `SHA256SUMS-FICHAS-ALIMENTOS-V2.txt`: `e32bb04dd0b986e1fa0756415523187d022af8752a0c0a9173b8df4b29449d30`.

| Pase | Evidencia | Resultado |
| --- | --- | --- |
| A · autor | Releí prompt, auditoría de fichas y catálogo; verifiqué los 30 hashes/dimensiones con PIL sobre bytes finales. Abrí visualmente Pollo claro 390, Mantequilla oscuro 390, Queso claro 320, Mayonesa claro 320 inferior y error oscuro 390. Recalculé porciones desde los datos por 100 g; retiré fotos rechazadas. | PASS de archivos y muestras; contraste instrumental de tokens: texto principal claro 11,17:1; secundario claro 5,37:1; acento claro 4,99:1; texto principal oscuro 15,36:1; secundario oscuro 10,79:1. No se midió texto sobre foto. |
| B · revisor editorial independiente | Abrió 30/30 imágenes iniciales, señaló que el primer icono de queso sugería otra variedad. Tras corregir subtipo e icono, abrió los seis Queso finales y confirmó 30 SHA y manifiesto final. | PASS editorial de los candidatos. |
| C · revisor de producto independiente | Abrió 30/30, cotejó datos, rutas y foto/porción con `99f339d`. Tras corregir Queso, reabrió seis finales y confirmó 30 SHA del manifiesto final. | PASS como candidatos, con acciones propuestas anotadas. |

En los ocho controles inferiores a 320 de cuatro alimentos, el scroll deja parte del encabezado «Tu porción» bajo la cabecera fija; aparece completo en el control superior y el CTA completo en el inferior. El error cabe sin desplazamiento. Ningún pase demuestra tap real, cambio de cantidad, lector de pantalla, app o teléfono. La fuente es un espécimen editable con botones inertes.
