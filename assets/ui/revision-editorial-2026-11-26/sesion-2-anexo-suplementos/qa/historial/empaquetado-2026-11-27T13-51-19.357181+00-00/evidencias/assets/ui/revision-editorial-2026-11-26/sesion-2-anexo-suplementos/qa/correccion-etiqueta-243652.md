# Corrección material de auditoría · etiqueta 243652

27 nov 2026 · `editorial_supplements` · 2026-11-27T12:40:39.122885+00:00

**La mención de raíz y rizoma fue un error mío y queda retirada.** La tabla del archivo local abierto ahora dice «Organic Shatavari Root Powder (Asparagus Racemosus)»: raíz en polvo, 1000 mg por porción de 2 cápsulas. Las instrucciones de la etiqueta indican 2 cápsulas dos veces al día o según indicación médica. No dice `rhizome`. El catálogo original ya decía raíz en polvo; no existía la discrepancia que había señalado.

## Método y responsabilidad

La evidencia anterior del screenshot web quedó representada como `ImageDisplayed` sin datos de imagen acreditados para este auditor. Mi registro dio por realizada una lectura visual verificable y añadió un término que no respaldaba la evidencia disponible. No puedo presentar la apertura actual como una lectura hecha entonces ni asegurar de dónde surgió esa asociación. Retiro aquella afirmación de método, además de corregir el contenido.

En esta corrección utilicé `view_image` sobre el PNG **ya existente** de root y emití explícitamente `image(result.image_url)`; la imagen sí salió en el resultado de la herramienta y pude leer la tabla y las instrucciones. No rendericé ni produje una candidata nueva.

| Referencia de QA | SHA-256 |
|---|---|
| PDF local `/workspace/scratch/243652-etiqueta-referencia.pdf` | `1da512a852b89c1fef3f574f2eb97484182754c42b8bca0ad12ee8460db7fe75` |
| PNG local abierto `/workspace/scratch/243652-etiqueta-referencia.png`, 2048×636 | `4f59a549a55668dc7512df435bafd98132315553ec61bcf39ffaa76fad3dcfbd` |

El SHA del PDF coincide con el del GET original y con la descarga de root. La corrección se apoya en el mismo documento, sin sustituir la fuente por otra. Su alojamiento en NIH/DSLD no convierte una etiqueta comercial en revisión oficial ni aval.

## Preservación y alcance

Las dos versiones erróneas se guardaron byte a byte **antes de editar** en `qa/historial/correccion-etiqueta-243652/antes/`; `SHA256SUMS` registra sus hashes:

- `procedencia-catalogo.json`: `7bd97fe4f21f09d424c91aefa1dac789dc9621d10704033930e8be2bd1bb2fbc`.
- `alcance-y-fuentes.md`: `9ea8cfa9b4e5fd8008d9676c2886bce3da733321a8e6da77d25c9ecf46ff67d4`.

Solo se corrigieron el dictamen y método de la etiqueta en esos dos archivos QA, y se añadieron este informe, su [registro JSON](correccion-etiqueta-243652.json) y el historial. Las cinco estructuras `entries` son idénticas a las anteriores; todos los `rawCatalogEntry` coinciden con sus lotes del commit `191584d23a8a4dacf452bc7c91c1018ea431641b`. Ninguna cantidad, fuente, precaución, nombre o dato de catálogo se cambió. `datos-catalogo.js` se leyó sin editar, SHA `830173a1783c3bc90cbe9347b5f08b47a4caa6983a73e7db1b5781c97fd9b877`.

El PDF y el PNG local contienen marcas y promesas que están excluidas de la interfaz. No se usan como arte: no hay referencia a esos archivos locales en HTML/CSS/JS de ejecución del anexo. Permanecen como referencia de auditoría. No modifiqué UI, datos JS, prompt, V2, cola ni fuentes congeladas. El asunto independiente del alias de Vitamina D corresponde a root y no se toca en esta corrección.

**Dictamen:** corrección de procedencia completada con evidencia local explícita; el error anterior permanece trazable. Esto no acredita validación clínica, aprobación de Marcos o prueba en app.
