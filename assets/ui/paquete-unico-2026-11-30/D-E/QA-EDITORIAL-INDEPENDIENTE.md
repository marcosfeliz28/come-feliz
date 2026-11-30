# QA editorial independiente — D–E final

Fecha: 2026-11-30  
Alcance: bytes actuales de D1, D2, E1 y E2 después de las correcciones de tamaño, contraste y composición. Se abrieron los diez PNG completos; D1 se revisó en claro/oscuro a 390 dp @2x y en previews 320 × 700.  
Nivel de prueba: archivo/captura estática. No acredita app, teléfono, tienda, interacción ni publicación. No se modificaron imágenes.

## Dictamen ejecutivo

**PASS editorial de archivo para los diez PNG.** D1 conserva el pie fotográfico completo en ambos temas y tamaños; las correcciones de tipografía y contraste cumplen. D2, E1 y E2 mantienen composición, recorte y coherencia editorial.

## Resolución del conflicto del pie D1 oscuro

La lectura anterior de un pie ausente fue un artefacto del visor/recorte temporal, no de los PNG fuente, y queda retirada.

- `D1-bienvenida-dark-390x844@2x.png`: 780 × 1688, SHA `2D8291CB…CFE25`. En la caja aproximada `x=66–598, y=626–660` hay 2,397 píxeles cercanos al crema `#F7F2E8`, distribuidos desde `x=69` hasta `x=596` y `y=637` hasta `y=658`. La frase completa está presente.
- `D1-bienvenida-dark-preview-320x700.png`: 320 × 700, SHA `4DBA82C9…A2FD2`. En `x=24–260, y=232–248` hay 279 píxeles cercanos al crema, distribuidos desde `x=26` hasta `x=258` y `y=238` hasta `y=248`. La frase completa está presente.
- Los conteos y la distribución coinciden con las variantes claras en las mismas cajas. Esta comprobación se hizo sobre los archivos exactos actuales, no sobre capturas temporales ni OCR.

## Comprobaciones corregidas

- Textos funcionales del máster D1 @2x: 32 px físicos = 16 dp equivalentes — **PASS**.
- Logo: tamaño mínimo 32 px en @2x y 16 px en preview — **PASS de lectura**.
- Gris claro `#59645E` sobre crema `#F7F2E8`: ~5.52:1 — **PASS AA**.
- Kicker oscuro salmón `#E87A5C` sobre `#10201B`: ~5.92:1 — **PASS AA**.
- Pie de héroe preview: 16 px y completo en claro/oscuro — **PASS**.
- D2 preview: titular de 40 px, completo y sin corte — **PASS**.

## Resultado por archivo

| Archivo | Dictamen | Evidencia concreta | Nivel |
|---|---|---|---|
| `D1-bienvenida-390x844@2x.png` | **PASS** | Pie completo; textos funcionales ≥32 px físicos; contraste AA; opciones, radios, CTA y ayuda completos. | archivo |
| `D1-bienvenida-dark-390x844@2x.png` | **PASS** | Paridad con claro; pie completo verificado por rango de píxeles; kicker salmón y textos secundarios legibles; controles completos. | archivo |
| `D1-bienvenida-light-preview-320x700.png` | **PASS** | Pie a 16 px, reflujo correcto, dos tarjetas, CTA y ayuda visibles; contraste corregido. | archivo |
| `D1-bienvenida-dark-preview-320x700.png` | **PASS** | Pie completo verificado por rango de píxeles; misma geometría y contenido que claro; sin cortes funcionales. | archivo |
| `D2-escena-bienvenida-1290x2796.png` | **PASS** | Sujeto completo, anatomía y apoyo conservados; marca, titular y subtítulo completos; gradación sobria. | archivo |
| `D2-escena-bienvenida-crop-780x1688.png` | **PASS** | Rostro, manos, piernas y calzado íntegros; marca y textos completos; encuadre con aire. | archivo |
| `D2-escena-bienvenida-preview-320x700.png` | **PASS** | Titular 40 px, marca, sujeto y subtítulo legibles; contenido dentro del lienzo. | archivo |
| `E1-feature-graphic-1024x500.png` | **PASS** | Jerarquía marca–promesa–CTA clara; plato completo y realista; contraste, logo y márgenes correctos. | archivo |
| `E2-tienda-frame-1080x1920.png` | **PASS** | Tema oscuro coherente; teléfono y pantalla completos; ejemplos rotulados; navegación y marco sin recortes. | archivo |
| `E2-tienda-frame-1320x2868.png` | **PASS** | Tema claro coherente; teléfono y pantalla Hoy completos; agua, movimiento, comida, balance y navegación visibles. | archivo |

## Coherencia editorial

- Paleta bosque/crema/terracota, Source Serif 4 + IBM Plex Sans y material mate coherentes con Come Feliz.
- D1, D2, E1 y E2 reutilizan fotografía y pantallas declaradas como aprobadas; este pase no revalida procedencia ni constituye aprobación nueva de Marcos.
- Los textos no prometen resultados médicos ni garantizados.
- D2 y E2 son composiciones editoriales; no deben sustituir interfaz funcional ni presentarse como prueba de tienda.

## SHA-256 actuales

| Archivo | SHA-256 |
|---|---|
| `D1-bienvenida-390x844@2x.png` | `266F79BE0FF555607B79B3D390E260FDE17A3451A951B6C7EFEA23F843B05E22` |
| `D1-bienvenida-dark-390x844@2x.png` | `2D8291CB2A5BC992B7E775654AB58D35EF8E1D5BACD2E442E19479A182FCFE25` |
| `D1-bienvenida-light-preview-320x700.png` | `3D6B338A3F28BF7BD2F0AE9B04F5AF6E1E9E5E2407A3052C0601919B3AD8D50D` |
| `D1-bienvenida-dark-preview-320x700.png` | `4DBA82C9AD5FB23266A4B070AC285FA732DC3DCB4E3D6D630E6C9C0FBEBA2FD2` |
| `D2-escena-bienvenida-1290x2796.png` | `11A9E6720AE9A3D5E80BEDB24C0F5F9848CAE4B9D6508CB8FF2E12C02A384E5D` |
| `D2-escena-bienvenida-crop-780x1688.png` | `B06E2EFAC982B9AEF06DACB831BD3B7D911FAD1DE74A91680458B52838C55B88` |
| `D2-escena-bienvenida-preview-320x700.png` | `13220166C53B4BEC06178265FC36E65FF6D98184134B0E2084E9553237F5BC99` |
| `E1-feature-graphic-1024x500.png` | `BA7741CEB8DB4D6DB1DF2BA542EBA416A706E44B1D1CB2000EC8AC604038AC6E` |
| `E2-tienda-frame-1080x1920.png` | `74032BD9E6435EEDB6E78AEA85D71A61F3DD6E68E2DEB1323D1BE2854BD3CFC5` |
| `E2-tienda-frame-1320x2868.png` | `34F15F9D46F220DE241F5E298FB4028E06079B87DFE27165274EAC7596FFBC56` |

## Límites

No se comprobó safe area real de tiendas, escalado del sistema, lector de pantalla, interacción, movimiento reducido ni dispositivo. Este es solo el pase editorial independiente; no constituye triple chequeo. Coste: no confirmado.
