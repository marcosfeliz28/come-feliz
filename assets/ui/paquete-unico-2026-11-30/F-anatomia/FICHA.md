# F — Anatomía 65–66

Entrega 2D de apoyo para el recorrido de zonas musculares. **No sustituye, modifica ni afirma integración con el atlas 3D** de `assets/atlas/atlas.html`.

## Archivos

| ID | Archivo | Vista | Formato | SHA-256 |
| --- | --- | --- | --- | --- |
| 65 | `65-anatomia-frontal.png` | frontal | PNG RGBA, 1024 × 2048 | `851a6e0cdb7f9c3fc0f6879edaece8c3041e4f84df06634985fb348035f5871e` |
| 66 | `66-anatomia-posterior.png` | posterior | PNG RGBA, 1024 × 2048 | `815281c3d2b983a14c08d270a6092e3431c95c28c8c8c5e9a219a778ca38b59d` |

Ambos archivos muestran el mismo hombre adulto, de pie, a escala y encuadre equivalentes. Conservan fibras musculares visibles y short deportivo verde bosque. El lienzo es transparente; no contiene texto, interfaz ni fondo editorial.

## Origen y transformación

- Fuente visual reutilizada: `assets/ui/h4/atlas-base-muestra.webp`.
- SHA-256 de la fuente: `5299fc990dc30ba55d6dddca9866e9b21dc5f1c3fb111e76a55eb4fbddcf1b30`.
- Registro previo: `assets/ui/h4/atlas-inventario.md` la clasifica como base visual provisional frente/espalda; no es un GLB y no confirma anatomía clínica.
- Transformación reproducible: `extract-atlas-base.py` divide las dos vistas ya existentes, elimina únicamente el fondo, normaliza escala/posición y exporta PNG RGBA. No repinta músculos, no cambia anatomía y no genera otra figura.
- El script usa `rembg` con el modelo público `u2net_human_seg` solo para la máscara de transparencia. Coste externo: 0 créditos.

## Relación con el atlas autorizado

- Atlas instalado, sin cambios: `assets/atlas/atlas.html`.
- SHA-256: `f965ad2cf992dbbee3fa6fde162e7a17b7cde8bb7798ec20e3c7a4cfd27ad4c8`.
- El atlas conserva geometría estática, selección y navegación 3D. Estas dos imágenes sirven únicamente como respaldo/guía visual 2D cuando se necesite una lectura frontal o posterior.
- La auditoría de procedencia disponible en `assets/ui/editorial-premium-v1/v2/AUDITORIA-FUENTE-ATLAS-28.md` encuentra fuerte compatibilidad con `MervinR07/open-anatomy-3d` y documenta CC BY 4.0 para el modelo publicado, pero no resuelve toda la cadena exacta del GLB instalado. Esta entrega no redistribuye ni convierte esa geometría.

## Mapeo de zonas e IDs

Color de selección del contrato del atlas: **terracota `#B74426`**. Los PNG se entregan sin zona preseleccionada; el color se aplica desde la interfaz o el atlas, no se hornea en la imagen.

| ID de atlas | Zona ES | Lectura principal |
| --- | --- | --- |
| `deltoids` | Deltoides | frontal y posterior |
| `pectorals` | Pectorales | frontal |
| `biceps` | Bíceps | frontal |
| `triceps` | Tríceps | posterior |
| `forearms` | Antebrazos | frontal y posterior |
| `abs` | Abdomen | frontal |
| `obliques` | Oblicuos | frontal/lateral |
| `lats` | Dorsales | posterior |
| `lowerBack` | Lumbares | posterior |
| `glutes` | Glúteos | posterior; parcialmente cubiertos por short en esta ayuda 2D |
| `quads` | Cuádriceps | frontal |
| `hamstrings` | Isquiotibiales | posterior |
| `calves` | Pantorrillas | posterior y frontal |

### Paleta de referencia del atlas

| Uso | Valor aproximado |
| --- | --- |
| Selección activa | `#B74426` |
| Short | `#235C3D` |
| Tejido muscular base | `#AD7969` (varía por luz/material) |
| Cabeza/piel base del atlas | `#A39482` |

Los valores base se documentan para continuidad; no sustituyen los materiales ni la iluminación del atlas.

## Límites

- Apoyo editorial/funcional, no lámina médica ni aval anatómico clínico.
- No hay rig, animación, regiones clicables ni datos embebidos en estos PNG.
- La vista posterior cubre parte de glúteos con el short; para selección exacta debe usarse la geometría 3D autorizada o una capa de interfaz verificable.
- No probado en app, teléfono, lector de pantalla ni flujo de selección.

