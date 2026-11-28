# Procedencia de los 80 recursos individuales de Suplementos

Auditoría técnica/documental cerrada el 28 de noviembre de 2026 por Sesión2, sobre el commit fijo `e2832b5d855a60692af14e2f948c78b3bc53d36d`. No es aprobación visual, científica, clínica ni de impresión. No se generaron, redimensionaron ni exportaron imágenes; no se modificaron app, catálogo, originales o manifiestos.

## Dictamen y alcance

Los 80 ID de [matriz-80.json](matriz-80.json) corresponden de manera inequívoca a 80 entradas distintas del catálogo de 512. El mapa fuente registra81 ID individuales; solo `spirulina` está habilitada. Los otros 80 permanecen ocultos como imágenes individuales. El JSON adjunto conserva cada fila de la matriz y añade nombres ES/EN literales, categoría, alias, descripción y lote de procedencia. No se normalizan nombres taxonómicos ni preparaciones.

La matriz conserva SHA-256 `c83c18954ebb33bac20d0a35ecfa4f80db7025e3946e66640aea91b8d67acdd8`. Los 13 lotes del catálogo se leyeron desde Git: sus rutas, blobs y SHA están en `catalogBatches` del [informe JSON](procedencia-80.json). Se preservan512 datos, los 160 archivos individuales y sus hashes.

## Evidencia de origen y dimensiones

`docs/diseno/SUPLEMENTOS_B1.md:4` declara literalmente: «Son composiciones originales de arte vectorial editorial, rasterizadas localmente» y «representaciones visuales, no fotos, muestras ni material para identificar especies». Esa declaración, respaldada por coincidencia de hashes, permite clasificarlas como ilustraciones vectoriales rasterizadas. La extensión WebP y el nombre técnico `SUPPLEMENT_PHOTOS` no demuestran fotografía.

Los 160 derivados individuales coinciden con `docs/diseno/suplementos-manifest.json`:80 WebP de 1024×1024 y 80 miniaturas de 384×384. El manifiesto histórico tiene 178 archivos (18 de categorías y 160 individuales) y `catalogCount:342`; ese 342 no es el catálogo vigente de 512. No se extrapolan sus hashes a las categorías reemplazadas después.

No se recuperaron maestros individuales SVG, PNG, JPEG u otro formato nativo para esos 80 ID en el árbol Git y los recursos locales examinados. Por tanto,1024 es el tamaño raster entregado; no el lienzo vectorial original, ni un original fotográfico. Se desconoce el formato del maestro, sus dimensiones y el script de rasterización. Los SVG de categorías H7 con `viewBox 64` son otro conjunto y no maestros de estos 80. No hay registro individual de modelo, trabajo, coste o fecha de generación para ellos. El piloto posterior de espirulina tiene evidencia distinta y no se aplica retroactivamente a B1.

## Identidad de archivos y metadatos

Los 160 WebP son RGB, estáticos, de un cuadro, con carga `VP8 `; no contienen bloques ICCP, EXIF o XMP. La ausencia de metadatos no acredita autoría, método, fecha ni derechos. Los campos de tiempo del decodificador no se interpretan como fecha de creación.

`dha` y `omega-3` son el único par idéntico byte por byte y también en píxeles decodificados, tanto en 1024 como en 384. Hay 79 archivos distintos por tamaño. La documentación B1 reconoce la fuente visual compartida de pescado; esa reutilización no significa equivalencia de los dos ingredientes. No se encontraron otros duplicados exactos. No se hizo búsqueda de semejanza ni nueva evaluación óptica de esos 80.

`src/components/supplementImages.ts:133–142` limita explícitamente `APPROVED_SUPPLEMENT_PHOTO_IDS` a `['spirulina']`; `approvedSupplementPhoto` devuelve `null` para los 80 restantes. Registrar 81 entradas no implica 81 aprobaciones. Los 62 PNG compuestos aprobados tampoco amplían la aprobación a todas las imágenes individuales.

## Alternativas ya existentes, antes de generar

No se ha acreditado, para ninguno de esos 80 ID, un maestro fotográfico alternativo con trazabilidad completa y aprobación específica de uso como suplemento dentro de este alcance. Sí se localizaron ocho candidatos alimentarios existentes; no se adoptaron en UI:

| ID | Recurso existente | Estado |
|---|---|---|
| `capsicum` | `assets/food-photos/webp/b-aji.webp` | Sin registro individual de origen localizado.  |
| `honey` | `assets/food-photos/webp/b-miel.webp` | Sin registro individual de origen localizado. Inspeccionado: cuenco de aspecto de miel sin marca; faltan maestro y procedencia original. |
| `carrot` | `assets/food-photos/webp/b-zanahoria.webp` | Sin registro individual de origen localizado.  |
| `coconut-water` | `assets/food-photos/webp/dr-agua-coco.webp` | Registro de origen localizado; uso en suplemento pendiente.  |
| `papaya` | `assets/food-photos/webp/fr-lechosa.webp` | Sin registro individual de origen localizado.  |
| `grape` | `assets/food-photos/webp/fr-uvas.webp` | Sin registro individual de origen localizado.  |
| `oats` | `assets/food-photos/webp/avena.webp` | Registro de origen localizado; uso en suplemento pendiente.  |
| `coconut-oil` | `assets/food-photos/webp/fr-coco.webp` | Sin registro individual de origen localizado.  |

Agua de coco tiene un registro individual de generación fotorealista y archivo original registrado; el recurso disponible aquí sigue siendo un derivado. Avena tiene registro de origen, pero representa una preparación cocida con banana/canela, distinta de una materia prima o extracto. Zanahoria alimentaria no acredita extracto de raíz; coco no equivale a aceite de coco; un ají genérico no acredita una especie o extracto concreto.

A petición expresa posterior se abrió solamente `b-miel.webp`, byteidéntico al blob Git. Se observa un cuenco cerámico abierto con líquido ámbar de aspecto de miel, piedra clara y fondo verde, sin envase comercial, marca, texto o personas. No tiene cucharilla. SHA-256 `f72b6bf8f711592588f5248fe3cf55a19fba61d6199a67ebb946feecbbab3364`, 1024×1024. Es una candidata de reutilización visualmente pertinente; no se verificó si procede de cámara o generación y no se recuperó maestro ni registro individual de origen. No se extrajo de una maqueta ni se amplió. Conviene resolver su trazabilidad y revisarla en el uso previsto antes de generar una nueva pieza de miel.

## Propuesta por familias

Estas agrupaciones son de planificación visual, no nuevas categorías del catálogo ni una clasificación científica. Conservan la distinción de todos los ID.

| Familia de trabajo | ID | Criterio para una futura pieza |
|---|---:|---|
| Objeto natural o alimento de origen | 22 | Priorizar reutilización de un original existente y una muestra pequeña de objeto real completo. Mantener especie, parte y preparación; la fotografía del origen no acredita el extracto, polvo, composición, concentración ni dosis. |
| Planta o parte botánica específica | 23 | Requiere referencia de especie y parte usada cotejada con nombre/alias del catálogo. No validar especie por parecido, ni reutilizar follaje genérico como identificación. Mantener sin foto cuando falta referencia suficiente. |
| Hongo específico | 4 | Conservar especie/parte; un hongo de cocina puede ilustrar origen, no equivaler a extracto o producto terapéutico. No intercambiar especies ni inventar micelio. |
| Sustancia, proteína, aislado o polvo sin identidad visual fiable | 20 | Un polvo blanco/coloreado no identifica compuesto, pureza o forma química. Preferir ausencia discreta o una representación genérica de forma con pie explícito. No producir veinte cuencos indistinguibles ni fórmulas moleculares inventadas. |
| Líquido, aceite o preparación procesada | 10 | El color y transparencia no identifican aceite o principio activo. Reusar candidatos documentados solo si el sujeto coincide; no convertir fruto, pescado o cápsula en prueba de composición. |
| Producto microbiológico | 1 | Ni una cápsula ni un dibujo de bacterias acredita cepa, viabilidad o cantidad. Mantener estado sin foto o presentación genérica, sin un supuesto esquema científico no validado. |

El siguiente paso debe ser una candidata útil y comprobable, con revisión individual completa antes de continuar. No se recomienda regenerar 80 recursos a ciegas. Los polvos y aceites pueden carecer de identidad visual comprobable: el estado discreto sin fotografía es preferible a atribuirles moléculas, especies, pureza, cepas o concentraciones por una imagen.

## Límites y trazabilidad

Este informe verifica procedencia declarada, correspondencia de nombres, tamaño raster, identidad de bytes y estado de habilitación. No reemplaza los cotejos visuales de la otra sesión, no valida que una especie esté bien representada, no afirma aprobación del nutricionista de estas imágenes ni certificación editorial o de impresión. Un derivado 1024×1024 no basta por sí solo para declarar una imagen apta para revista científica.

La búsqueda se limita al repositorio y directorios locales citados; no prueba que los maestros no existan fuera de ellos. Los nombres ES/EN, hashes de cada derivado, fuentes documentales y candidatos están en [procedencia-80.json](procedencia-80.json). La matriz de entrada y los archivos fuente se conservaron.
