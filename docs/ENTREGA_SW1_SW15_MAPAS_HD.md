# Entrega SW-1 / SW-15: mapas musculares HD

**Aprobación:** Marcos aprobó las dos vistas exactas, frente y espalda. Se conserva **un solo set compartido** para SW-1 y SW-15; no son dos diseños ni cuatro archivos para la aplicación.

## Origen y trazabilidad

Lámina maestra de Come Feliz generada en Higgsfield: `atlas-muscular-higgsfield-detalle-2880.png`, RGB, **2880 × 2880 px**, 7,956,358 bytes. SHA-256: `20cf0b0b3a330f36713b0ebed749b0c0462fcbd58a06548dfc0f01020e5f497c`. La referencia ajena se usó para la estructura, no para copiar dibujos. Los dos PNG son cortes 1:1 del maestro, sin reescalado ni retoque; se verificó igualdad píxel por píxel con la mitad correspondiente. Maestro y cortes se conservan como originales, fuera del conjunto WebP de la aplicación.

| Vista | Original PNG | Dimensiones | Bytes | SHA-256 |
| --- | --- | --- | ---: | --- |
| Frente (mitad izquierda) | `atlas-frente.png` | 1440 × 2880 | 3,387,127 | `75e313354f0d0305addfcc9e865709c3a44d14f38beeba5afa901f436c10d77c` |
| Espalda (mitad derecha) | `atlas-espalda.png` | 1440 × 2880 | 3,532,985 | `eb977e6ebafcab313baac315e9fb5bd48c853948e2e629e707a66e5b40f0873c` |

## Derivados de aplicación y evaluación

Los WebP retienen las dimensiones originales; no son recalcos ni una segunda generación. Control por decodificación RGB y comparación al PNG de la misma vista:

| Ruta relativa | Dimensiones | Bytes | SHA-256 | PSNR / error absoluto promedio |
| --- | --- | ---: | --- | --- |
| `assets/own-exercises/sw15-atlas/atlas-frente.webp` | 1440 × 2880 | 462,358 | `a63c807bfb3b2fdcf4c45939e7156d74bd75ca6e0bc13fadd8269ba1759af932` | 42.814 dB / 1.039 de 255 |
| `assets/own-exercises/sw15-atlas/atlas-espalda.webp` | 1440 × 2880 | 481,608 | `de241a09692274ace0b163e5e775db3bede59711a791b5cd3343eea56f2a881c` | 42.912 dB / 1.041 de 255 |

Total WebP: **943,966 bytes**, 86.36 % menos frente a los dos PNG (6,920,112 bytes). Es una comprobación de fidelidad de compresión, no validación anatómica, nativa ni comprobación de publicación. La evidencia de diseño separada documenta el prototipo en Edge a 320 × 700 y 390 × 844, en tema oscuro y tipografía al 200 %. No sustituye la prueba de la aplicación ni del ZTE. El índice mantiene el sóleo como referencia al reverso; sus guías regionales no se presentan como aislamiento anatómico.

**Alcance:** esta nota no autoriza publicación, no reemplaza el visor 3D ni declara integración en la rama de Claude. La aprobación se limita a las dos láminas exactas y no se extiende a nuevas versiones o fotos de ejercicios. Las tres muestras de poses de ejercicios quedan **sin aprobación y sin integrar**; no habilitan el lote completo.
