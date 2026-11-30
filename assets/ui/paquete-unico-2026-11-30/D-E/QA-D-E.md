# QA de autor · D + E

Fecha: 2026-11-30. Alcance: archivos raster y fuente de composición; no app, teléfono ni tienda.

## Resultado

**PASS de autor sobre los bytes actuales.** Los cuatro hallazgos A20861 quedaron resueltos: D1 oscuro, evidencia D1 a 320, contraste del wordmark D2 con evidencia 320 y ruta real de Progreso en la especificación. Falta el nuevo pase independiente solicitado.

| Archivo | Dictamen autor | Evidencia | Límite |
|---|---|---|---|
| `D1-bienvenida-390x844@2x.png` | PASS | 780 × 1688 RGB; claro, texto completo, CTA y opciones sin selección falsa | PNG de referencia, no UI integrada |
| `D1-bienvenida-dark-390x844@2x.png` | PASS | 780 × 1688 RGB; paridad de contenido, tarjetas bosque, CTA terracota y contraste legible | Sin prueba nativa |
| `D1-bienvenida-light-preview-320x700.png` | PASS | 320 × 700 RGB; título refluye a dos líneas, dos tarjetas completas, CTA 48 px y ayuda visible | Evidencia estática |
| `D1-bienvenida-dark-preview-320x700.png` | PASS | 320 × 700 RGB; misma geometría y contenido que claro, sin cortes | Evidencia estática |
| `D2-escena-bienvenida-1290x2796.png` | PASS | 1290 × 2796 RGB; wordmark sobre placa bosque translúcida, sujeto y apoyo completos | Arte editorial, no pantalla funcional |
| `D2-escena-bienvenida-crop-780x1688.png` | PASS | 780 × 1688 RGB; wordmark, sujeto, titular y subtítulo completos | Recorte estático |
| `D2-escena-bienvenida-preview-320x700.png` | PASS | 320 × 700 RGB; placa de marca, sujeto, titular y subtítulo legibles | Evidencia estática |
| `E1-feature-graphic-1024x500.png` | PASS | 1024 × 500 RGB; plato, texto y CTA completos | Requisitos de tienda pendientes |
| `E2-tienda-frame-1320x2868.png` | PASS | 1320 × 2868 RGB; tema claro y pantalla Hoy completas | Safe areas de tienda pendientes |
| `E2-tienda-frame-1080x1920.png` | PASS | 1080 × 1920 RGB; tema oscuro y pantalla Progreso completas | Safe areas de tienda pendientes |

## Cuatro pasadas del autor

1. **Composición:** jerarquía de marca → titular → fotografía/pantalla; márgenes y esquinas consistentes.
2. **Objeto/anatomía:** se reutilizan fotografías ya aprobadas; no se regeneraron caras, manos, comida ni objetos.
3. **Material/luz:** color contenido, superficie mate, sombra corta y ausencia de halos/HDR nuevos; la placa D2 da contraste sin modificar la foto.
4. **Texto/recorte:** acentos ES revisados, dimensiones comprobadas, 320 abierto en claro/oscuro, título y controles completos.

## Verificaciones técnicas

- Los diez PNG abren como RGB y sus dimensiones coinciden con el nombre y `SPEC-D-E.md`.
- `render_de.py` compila y reproduce los derivados desde activos locales aprobados.
- `SHA256SUMS-D-E.txt` contiene los diez hashes finales actuales.
- La ruta de Progreso en `SPEC-D-E.md` coincide con `assets/ui/revision-editorial-2026-11-26/03-progreso-oscuro.png`.

Este PASS no autoriza integración o publicación y no sustituye la nueva revisión independiente sobre estos SHA.
