# QA web independiente · anexo de Suplementos

**PASS del anexo sobre las fuentes medidas.** 2026-11-27T12:31:21.048Z a 2026-11-27T12:33:42.421Z. Responsable: `/root/editorial_forms_chat`, distinto del autor de este anexo. No se editaron sus fuentes ni V2 y no se produjeron PNG/PDF.

El alcance es Chromium local con DPR 2 y movimiento reducido. Los cinco nuevos detalles se cotejan en ES/EN, 320 × 700 y 390 × 844, claro/oscuro y texto 100/200 %. Se revisan también catálogo y retorno de las siete fichas. Este pase web no sustituye las dos revisiones del PNG que se exporte después.

## Cobertura y resultados

| Grupo | Casos | Evidencia y resultado |
| --- | --- | --- |
| Ready de cinco fichas | 80 | PASS: títulos, alias y campos literales, precauciones, patrones de cantidad, fuente, ausencia de fotografía y aviso expandible. |
| Loading/error/empty | 240 | PASS: ambos idiomas, temas, anchos y escalas; texto, controles, roles status/alert y acciones presentes. Sin bloque de cantidad en esos estados. |
| Catálogo, imágenes y filtros | 16 | PASS: 512 entradas, nueve fotos cuadradas cargadas, 384 px nominales/1024 al 200, siete enlaces de detalle y 505 referencias estáticas. Escala mantenida al buscar y filtrar; limpiar devuelve 512 y foco a búsqueda. |
| Regreso desde siete fichas | 28 | PASS a 320/390,ES/EN, texto 200: q,category,from-scroll,posición y foco del enlace conservados. Incluye Espirulina y Valeriana heredadas. |
| Nombres y enlaces de fuente | 10 | PASS: nombres por idioma/origen, URL exacta del registro, _blank y noopener noreferrer; PDF y nueva pestaña identificados. Ningún enlace externo activado. |
| Recuperación error/empty | 20 | PASS: error abre la ficha ready; empty vuelve al catálogo con 512 entradas. |

Estos conteos identifican alcances; aviso cerrado/abierto y comprobaciones de elementos no son escenarios adicionales. Cero problemas pendientes del anexo, errores JS, fallos HTTP de recursos o solicitudes externas en la matriz.

## Texto, fuentes, semántica y controles

- Todo el texto esencial renderizado medido es de al menos 16 px y los controles de al menos 48×48 px; no se detectó desborde horizontal, ni al abrir el aviso. El contenido largo permanece disponible por scroll.
- Source Serif para encabezados e IBM Plex Sans para interfaz están cargadas. En las 16 configuraciones de Shatavari se verifican los nodos latinos `Asparagus racemosus`, estilo italic y la cara Plex italic cargada; no se atribuye cursiva botánica a una fotografía.
- El aviso se abre con Enter, conserva foco en summary y declara que Marcos es coach, no médico/nutricionista, con consulta médica. El texto coincide con notice del catálogo; no aparece la promesa de revisión profesional (`reviewNotice`).
- Alias, what, usedFor, campos opcionales y precauciones coinciden con sus valores literales. Los cinco objetos de datos coinciden completos con git show de Claude 191584d, no solo con una extracción de terceros.
- Los nombres de fabricante se presentan como «Etiqueta del fabricante» / «Manufacturer label», manteniendo nombre/URL almacenados. Una etiqueta en NIH/DSLD no se presenta como revisión oficial; publicaciones PMC/PubMed se rotulan como publicaciones indexadas.

## Patrones de cantidad cotejados

| Registro | Patrón | Resultado |
| --- | --- | --- |
| vitamin-d | reference | Cantidad de referencia / Reference amount, literal y fuente exactos; no prescripción individual. |
| whey-protein | studied | Cantidades estudiadas / Amounts studied; se conserva la fuente de cantidad del catálogo, con fuentes mixtas clasificadas. |
| shatavari | label | Cantidad de la etiqueta / Label amount; nota «Según la etiqueta del fabricante.» / «Per the manufacturer’s label.» antes del enlace, con alcance de producto. |
| b-complex | none | Sin cantidad en la fuente / No amount in the source; conserva mensaje y fuente, sin inventar cero o pauta. |
| phytoceramides | Sin dose | Sin bloque, título o destino amount; no se rellena una cantidad desde el artículo. |

Tipo, literal textContent y fuente permanecen exactos. Los spans de unidades/rangos conservan texto y se dejan refluir al 200%. No se infiere cantidad universal, seguridad individual o eficacia de estos datos.

## Procedencia y catálogo

Se compararon los cinco objetos contra los JSON obtenidos directamente de Git en `191584d23a8a4dacf452bc7c91c1018ea431641b`, con hashes de lote coincidentes con `qa/procedencia-catalogo.json`. El índice del anexo coincide literalmente con el de V2 y, proyectado, con los trece lotes:512 IDs únicos,7 fichas modeladas y 505referencias estáticas. Las nueve fotos se reutilizan desde V2; este pase no genera fotografías ni certifica identidad de ingredientes.

No se volvieron a consultar las webs externas. Se verificaron atributos y destinos por DOM; la accesibilidad/contenido actual de cada web pertenece a la auditoría de procedencia y conserva sus límites, incluidos PubMed/Health Canada. Este informe no los convierte en fuentes clínicamente revisadas.

## Hallazgos comunicados antes de corregir

**D01 — Escala de resultados tras búsqueda.** El sondeo previo del anexo dio H3 de 42 px antes y 21 px después de buscar al 200%, mientras el campo seguía a 32 px. Root corrigió únicamente el derivado con `CF.applyTextScale(target)`. Las 16 configuraciones finales mantienen escala al buscar y filtrar.

**D02 — Regreso de fichas heredadas.** El sondeo previo de Espirulina volvió de scroll 1061 a 0 con foco BODY, mientras la nueva Vitamina D restauraba posición/enlace. Root extendió from-scroll/return-id a las siete rutas. Los 28 recorridos finales pasaron.

El editorial comunicó además que el título universal de cantidad confundía label/none; el autor lo corrigió por tipo antes de fijar los hashes de esta matriz. Los 80ready verifican esa versión. Los sondeos iniciales no tenían SHA congelado y no se presentan como un PASS heredado. Este revisor no arregló la UI.

**Límite V2 conservado:** los dos sondeos directos solicitados por root reproducen D01 en V2 original, sin modificarlo:

| V2 a320/texto 200 | Antes de buscar | Después de buscar |
| --- | --- | --- |
| ES | 42px | 21px |
| EN | 42px | 21px |

Ese hallazgo se corrige en el nuevo derivado; no se afirma haber corregido V2 ni se extiende este PASS a su búsqueda dinámica. Sus cinco fuentes conservan los hashes de inicio y fin. No cambia los bytes de los PNG/PDF cerrados.

## Fuentes de inicio y cierre

Las cuatro fuentes principales, el derivado adicional y las cinco fuentes V2 protegidas coinciden antes/después. Core y CSS se cargan por referencia; los otros módulos V2 se incluyen para comprobar su invariancia. El JSON registra ambos mapas completos.

| Grupo / archivo | SHA-256 de inicio = cierre |
| --- | --- |
| `annexPrimary/index.html` | `a4b4efefba8ab77ab510cd1233cd999602d0aadf078332c42e3d261e5b15d14c` |
| `annexPrimary/anexo.js` | `b905cef881c4ead015353634639a88159fc9bda38e51f9964c632f2122741c50` |
| `annexPrimary/anexo.css` | `eb2b1bd3b2b1c4f1fbab3d80a0e42b70e489a307edb7a3047d43ee37752b2e76` |
| `annexPrimary/datos-catalogo.js` | `830173a1783c3bc90cbe9347b5f08b47a4caa6983a73e7db1b5781c97fd9b877` |
| `catalogueDerivative/catalogo-base.js` | `16cc3e12b38af161d052695b1d32c14412ec60e47dd9ca9579c9eb097559caca` |
| `sharedV2/core.js` | `0119a8b7210693e1c4bddf028c2b6de3ddb6e1b7c3c9798e55556652c472c507` |
| `sharedV2/editorial.css` | `4c99deffb5d5fe8d0bf1c0578ce20cae34fda6af58ce458f741f5870dd016f4e` |
| `sharedV2/modules/coach-services.js` | `617ce3463d894925d0374c00385541e35dd0a60e13a3d4b268eaf590811ffdc2` |
| `sharedV2/modules/forms-chat.js` | `6c2bb998148356e243561be42742f2485205b1c91d09f468bd90e7fe4a557d52` |
| `sharedV2/modules/supplements.js` | `d47f65b8bf50449bdbf5028e35a6601c96d364c75f23deb71e36e31405a5126b` |

## Límites de este PASS

Es inspección de código, datos y DOM con teclado de escritorio, sin imágenes exportadas. No acredita app, teléfono, lector de pantalla real, auditoría WCAG integral, validación clínica, revisión por un profesional de salud, impresión o aprobación de Marcos. Los 20 PNG previstos requieren todavía su ciclo por archivo con hash propio, autor, editorial, producto y reapertura.

[Registro JSON completo](qa-web-independiente.json). Scripts de trabajo: `/workspace/qa-annex-independent.cjs` y `/workspace/qa-annex-extra.cjs`; no forman parte de la interfaz.
