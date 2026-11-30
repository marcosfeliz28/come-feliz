# B1 y D1 — cierre verificable

Fecha: 2026-11-30. Estado: candidatos de diseño; sin integración, publicación ni prueba de teléfono.

## B1 — símbolo C transparente

- `B1-logo-C-transparente-exacto-1024.png` es una copia byte-idéntica del máster C aprobado.
- SHA-256: `92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021`.
- RGBA 1024 × 1024; alfa real con extremos 0–255 y caja visible `(110, 99, 876, 936)`.
- `B1-comparacion-C-transparente-crema-bosque.png` lo muestra sin alterar sobre `#F7F5F1` y `#10201B`, incluido control a 48 px.
- No se regeneró, recoloreó ni redibujó la marca.

## D1 — caminata completa

Fuente exacta: `assets/ui/revision-editorial-2026-11-26/aprobados/06-caminata.png`, 1122 × 1402, SHA-256 `79D97D5D62BA69B27DCE7CD7E1293ECCD8BADD5C36193BD7364126EF389CC852`.

Los cuatro candidatos usan la fotografía completa dentro de un marco temático; no eliminan cabeza, manos, piernas, calzado ni sombra. El espacio lateral queda libre para que la interfaz mantenga el texto editable fuera de la foto.

- 704 × 568: claro y oscuro.
- 292 × 200: claro y oscuro.
- `D1-comparacion-foto-completa-claro-oscuro.png`: lámina de control; no es un activo de producción.

## H3 — corrección de estado

Los nueve PNG de `ca675289` son los recursos vigentes derivados de `45d30b5f`. No representan los nuevos relieves aprobados en la lámina SHA-256 `43F9C7355B1A9719B82E496841A1B2BDF87F35827FB12447A52D651084DD170B`.

No se encontraron tres fuentes nuevas aisladas con alfa. H3 queda bloqueado para una exportación individual fiel; no se recortó la lámina RGB ni se sustituyeron los vigentes.

## Reproducción y trazabilidad

`build_assets.py` recompone las láminas y los cuatro marcos sin generación pagada. `MANIFEST.json` y `SHA256SUMS.txt` identifican todos los bytes entregados. La ruta absoluta del máster B1 se usa solo como fuente local comprobada; el PNG copiado queda dentro de este directorio.
