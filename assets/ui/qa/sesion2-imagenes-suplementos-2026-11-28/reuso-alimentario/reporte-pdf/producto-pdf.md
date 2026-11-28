# Revisión independiente de producto · PDF de cinco propuestas

**Dictamen: PASS CONDICIONAL DE EMPAQUETADO.** SHA-256 del PDF revisado: `2572eb0e85f037fe48fc5ebd2748a434c1bdab03a4c9db4b2ac9acbc2bd579cd` (8.460.815 bytes). Se abrieron e inspeccionaron las cinco páginas y se cotejaron los píxeles RGB extraídos contra cada hash RGB del plan. No se modificó ni regeneró el PDF.

| Página | Recurso | Cotejo de uso | Resultado |
|---:|---|---|---|
| 1 | Miel (`b-miel`) | Rótulo de alimento; el encabezado general indica propuesta sin aprobación. | PASS condicional |
| 2 | Zanahoria (`b-zanahoria`) | La nota aclara que la materia prima no representa el extracto de raíz. | PASS |
| 3 | Agua de coco (`dr-agua-coco`) | La nota obliga a revisar set/origen y declara que no representa coco joven. | PASS con reserva de origen |
| 4 | Lechosa/papaya madura (`fr-lechosa`) | La nota separa fruta madura de extracto y hoja. | PASS |
| 5 | Uvas (`fr-uvas`) | La nota separa fruta de extracto de semilla. | PASS |

Las cinco páginas tienen una imagen completa 1024×1024, un recurso por página, ID y commit de origen, SHA abreviado y pie de consulta digital que niega prueba de imprenta. Los cinco hashes RGB del PDF coinciden con los originales registrados. No encontré texto de dosis, efecto terapéutico, identidad de producto, composición ni potencia. Los rótulos y notas están completos, legibles y sin recorte en la inspección visual.

La miel lleva el rótulo conciso **«Alimento»**. En este PDF se entiende junto al título «Opciones alimentarias» y «Sin aprobación». Si se presenta luego dentro de una ficha de suplemento, debería conservar una leyenda cercana **«imagen ilustrativa · miel como alimento»**, sin sugerir que el cuenco es el producto, que define una porción o que acredita uso terapéutico. Esto es una condición para cualquier integración futura, no una falla de la propuesta actual. Zanahoria y agua de coco mantienen sus reservas y no se consideran aptas para representar extracto ni origen joven.

Este dictamen es solo del empaquetado y etiquetas. No cambia los dictámenes de originales: para Suplementos el uso queda pendiente de aceptación de Marcos; tampoco acredita origen fotográfico, clínica, dispositivo ni imprenta.

El detalle de hash, texto extraído, páginas y alcance está en [producto-pdf.json](producto-pdf.json).
