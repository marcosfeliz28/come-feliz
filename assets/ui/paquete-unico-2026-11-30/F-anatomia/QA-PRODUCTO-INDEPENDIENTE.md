# QA de producto independiente — F Anatomía 65–66

Fecha: 2026-11-30  
Alcance: reapertura de los dos PNG finales, documentación, script y manifiesto.  
Nivel de prueba: **archivo estático y documentación**; no acredita atlas interactivo, app, teléfono ni integración.

## Dictamen

| Pieza | SHA-256 actual | Dictamen | Evidencia |
| --- | --- | --- | --- |
| 65-anatomia-frontal.png | 851a6e0cdb7f9c3fc0f6879edaece8c3041e4f84df06634985fb348035f5871e | **PASS como apoyo 2D** | PNG RGBA 1024 × 2048; vista frontal inequívoca; cuerpo completo, fibras visibles, short verde, sin fondo ni texto. |
| 66-anatomia-posterior.png | 815281c3d2b983a14c08d270a6092e3431c95c28c8c8c5e9a219a778ca38b59d | **PASS como apoyo 2D** | PNG RGBA 1024 × 2048; vista posterior inequívoca; cuerpo completo, dorsales, lumbares, isquiotibiales y pantorrillas legibles; short verde, sin fondo ni texto. |
| FICHA.md | bc6d0a9b9db638614cd679243597dda28289af5074677eb621ec59f2fa5f603e | **PASS documental** | Declara que 65/66 son respaldo/guía 2D y no sustituyen, modifican ni acreditan integración con el atlas 3D. |

**Resultado:** PASS para conservar como apoyo 2D identificado. Este dictamen no autoriza reemplazar el atlas 3D ni integrar los PNG.

## Comprobación técnica

| Control | 65 frontal | 66 posterior |
| --- | --- | --- |
| Dimensiones | 1024 × 2048 | 1024 × 2048 |
| Formato | PNG RGBA, 32 bpp | PNG RGBA, 32 bpp |
| Caja alfa inclusiva | (158,25)–(865,1923) | (152,24)–(871,1923) |
| Píxeles con alfa parcial | 88.592 | 84.794 |
| Alfa en cuatro esquinas | 0,0,0,0 | 0,0,0,0 |
| Cabeza, manos y pies | completos | completos |
| Short | completo | completo |

Los bordes usan alfa parcial para suavizado. No se observan rectángulos opacos, fondo horneado, pérdida de extremidades ni recorte del short.

## Anatomía, orientación y continuidad

- **Frente/espalda: PASS.** El ID 65 muestra pectorales, abdomen, cuádriceps y musculatura anterior; el 66 muestra escápulas, dorsales, columna, lumbares, isquiotibiales y pantorrillas posteriores.
- **Mismo personaje: PASS visual.** Coinciden complexión, proporciones, cabeza rapada, tono/material muscular, short, escala y línea inferior.
- **Fibras: PASS editorial.** Las fibras mantienen orientación continua y lectura anatómica general; no se observan músculos añadidos por la extracción.
- **Short: PASS.** El short deportivo conserva material y geometría coherentes en ambas vistas.
- **Geometría clínica o malla 3D: NO VERIFICADA.** Dos PNG provenientes de un raster de referencia no demuestran que sean renders del GLB instalado ni que compartan una malla exacta.

## Vista a 320 y límites de uso

- La reducción visual de las siluetas a una altura móvil equivalente conserva orientación, cuerpo completo y short; no aparecen cortes nuevos.
- No existe en esta carpeta un PNG 320 persistido e independiente con hash propio. El PASS a tamaño móvil se limita a lectura visual del máster reducido, no a un activo adicional.
- El detalle fino de fibras disminuye naturalmente al reducir; estas piezas sirven como guía general, no como selector exacto de zonas.
- La vista posterior cubre parte de glúteos con el short. Para selección exacta debe conservarse el atlas 3D o una capa interactiva verificada.
- No contienen rig, animación, regiones clicables, etiquetas o estados seleccionados.

## Procedencia y relación con el atlas

- Fuente raster declarada: assets/ui/h4/atlas-base-muestra.webp, SHA-256 5299fc990dc30ba55d6dddca9866e9b21dc5f1c3fb111e76a55eb4fbddcf1b30.
- Atlas instalado declarado e intacto: assets/atlas/atlas.html, SHA-256 f965ad2cf992dbbee3fa6fde162e7a17b7cde8bb7798ec20e3c7a4cfd27ad4c8.
- Script de extracción: extract-atlas-base.py, SHA-256 9054b5ebea7125bcbdb7aab740b6b72817095ad42bc19fef1403ea3451c9da0b.
- SHA256SUMS.txt, SHA-256 b62dcb7dbf6f12198ab29fbaece8a8faf73fef330a33b2883e2dcd771a0f65db, coincide con los archivos y fuentes que enumera.

## Límites honestos

- No se verificó equivalencia geométrica con el GLB, anatomía clínica, selección por zona o animación.
- No se ejecutó la app ni se probó en teléfono, atlas interactivo, lector de pantalla o flujo real.
- No equivale a aprobación de Marcos, integración o publicación.
- Deben conservarse explícitamente como apoyo 2D; el atlas 3D sigue siendo la fuente interactiva.
