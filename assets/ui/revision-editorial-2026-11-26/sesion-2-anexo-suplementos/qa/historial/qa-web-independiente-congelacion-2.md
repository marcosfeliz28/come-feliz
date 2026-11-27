# QA web independiente · anexo de Suplementos

**PASS de la congelación 2 en el alcance revalidado.** 2026-11-27T12:37:25.789Z a 2026-11-27T12:37:43.054Z. Responsable: `/root/editorial_forms_chat`, distinto del autor del anexo. Sin cambios de UI, PNG, PDF, app o teléfono.

El primer informe se conserva íntegro con sus hashes. Esta actualización separa el retest actual de las pruebas anteriores; no presenta 240 estados como si se hubieran ejecutado otra vez sobre otra fuente.

## Retest actual

| Grupo | Casos | Resultado |
| --- | --- | --- |
| Ready de las cinco fichas | 80 | PASS: ES/EN, 320 × 700/390 × 844, claro/oscuro, texto 100/200 %. Títulos por tipo, literales, alias de búsqueda, fuentes, precauciones y campos completos. |
| Aviso abierto con teclado | 80 dentro de ready | PASS: Enter abre el aviso y conserva foco; texto completo literal con rol de coach, consulta médica y sin reviewNotice. Agrupación de tu médico/your doctor sin desborde; reflujo al 200 %. |
| Regreso desde siete fichas | 7 | PASS en ES, 320 px, texto al 200 %: las cinco nuevas y Espirulina/Valeriana conservan q, category, from-scroll, posición y foco del enlace. |
| Objetos de datos | 5 | Coincidencia completa con Git 191584d, incluidos aka, dose o ausencia, fuentes y precauciones. |

Cero problemas, errores JS, fallos de recursos o solicitudes externas en este retest. Texto esencial medido de al menos 16 px; controles de al menos 48 × 48 px. No se detectó desborde horizontal con el aviso cerrado o abierto. Las cantidades y el aviso mantienen su textContent literal; los spans no inventan unidades o cifras.

Source Serif e IBM Plex Sans están cargadas. En Shatavari se verifican `Asparagus racemosus`, estilo italic y cara Plex italic cargada en las 16 configuraciones. Los alias se presentan como **Términos de búsqueda / Search terms**, sin atribuir equivalencia clínica a cada término.

## Patrones de cantidad

| Registro | Patrón | Resultado vigente |
| --- | --- | --- |
| vitamin-d | reference | Cantidad de referencia / Reference amount, literal y fuente exactos. |
| whey-protein | studied | Cantidades estudiadas / Amounts studied, fuente de cantidad preservada y fuentes mixtas diferenciadas. |
| shatavari | label | Cantidad de la etiqueta / Label amount, nota gramatical y alcance del producto antes del enlace. |
| b-complex | none | Sin cantidad en la fuente / No amount in the source; mensaje y fuente, sin cero o pauta inventados. |
| phytoceramides | Sin dose | Ausencia de bloque, título o destino amount; no se rellena desde el artículo. |

El tipo sigue en data-dose-kind cuando hay objeto. Las etiquetas comerciales se presentan como tales, aunque estén alojadas en NIH/DSLD; PMC/PubMed son publicaciones indexadas, no avales institucionales. No se afirma una revisión profesional por reviewed:false ni se hace prescripción individual.

## Pruebas completas de la congelación 1 conservadas

| Grupo anterior | Casos | Estado histórico |
| --- | --- | --- |
| Ready | 80 | PASS de la fuente anterior; rehecho arriba en la actual. |
| Loading/error/empty | 240 | PASS de ambos idiomas, temas, anchos y escalas; conserva su SHA anterior. Esas ramas no renderizan alias/notice. |
| Catálogo y filtro | 16 | PASS de búsqueda, filtro y limpieza con escala mantenida, 512 entradas, nueve recursos cuadrados, siete enlaces y 505 referencias estáticas. |
| Retorno | 28 | PASS a 320/390, ES/EN, texto 200 %; siete rutas. Siete recorridos se repiten en la actual. |
| Nombres y enlaces de fuente | 10 | Nombre visible/accesible por idioma y origen, URL exacta, _blank, noopener noreferrer, PDF/nueva pestaña. No se activaron. |
| Acciones error/empty | 20 | Error recupera ready y empty vuelve al catálogo. |

La reversión exacta prueba que en congelación 2 cambiaron solo el rótulo de búsqueda y la composición del aviso en JS, más una regla flex en CSS. El catálogo, datos, enlaces, estados y las cinco fuentes V2 no cambiaron. Los 240 estados se mantienen como evidencia histórica delimitada, no como un nuevo PASS por bytes heredados.

- JSON anterior: [congelación 1](historial/qa-web-independiente-congelacion-1.json), SHA-256 `5f6b8aedc309c437250a720f57c34d620dfc6fcc93f40737aae7dd00654ad47b`.
- Informe anterior: [congelación 1](historial/qa-web-independiente-congelacion-1.md), SHA-256 `54e5e6ad40908efb16d44af253c4ac35889c4b2070b4819e1a95b6f4f569287a`.

## Hallazgos corregidos y límite heredado

**D01.** El sondeo previo del anexo perdió la ampliación al buscar: resultado de 42 a 21 px, con input de 32 px. Root añadió `CF.applyTextScale(target)` solo al derivado. La primera matriz revalidó búsqueda/filtro en 16 configuraciones.

**D02.** Espirulina volvió de scroll 1061 a 0 y foco BODY, mientras la ficha nueva restauraba posición/enlace. Root extendió from-scroll/return-id a las siete rutas. Pasaron 28 recorridos en congelación 1 y siete en la actual.

El editorial también pidió títulos por tipo y, después, rótulos de búsqueda precisos y aviso sin viuda nominal. Root corrigió esos puntos antes de los respectivos pases. Este revisor comunicó D01/D02 antes de cualquier arreglo y no editó la interfaz. Los sondeos iniciales no tenían SHA congelado y no se presentan como un pase formal de aquellos bytes.

**V2 no se modificó:** dos sondeos directos de la primera revisión reproducen D01 en el original a 320 px, texto 200 %:

| Idioma | Antes de buscar | Después de buscar |
| --- | --- | --- |
| ES | 42px | 21px |
| EN | 42px | 21px |

El arreglo corresponde al nuevo derivado. Este PASS no afirma corregir la búsqueda dinámica de V2 ni altera sus PNG/PDF cerrados.

## Datos, fuentes y trazabilidad

Los cinco objetos coinciden completos con los lotes obtenidos directamente de Git en `191584d23a8a4dacf452bc7c91c1018ea431641b` y con su procedencia. El índice conserva los 512 IDs únicos, coincide literalmente con V2 y con la proyección de los trece lotes. Los cinco nuevos detalles se resuelven sin foto individual; las nueve fotos de categoría se reutilizan sin regenerar.

No se volvieron a consultar webs externas. La comprobación de enlaces cubre DOM, URL, target, rel y nombres accesibles; los límites de contenido/accesibilidad de esas webs pertenecen a `procedencia-catalogo.json`. Este informe no transforma una fuente alojada o una etiqueta en revisión clínica.

Las cuatro fuentes principales, el derivado adicional y las cinco fuentes V2 protegidas coinciden antes/después del retest actual. El JSON conserva ambos mapas completos.

| Grupo / archivo | SHA-256 de inicio = cierre actual |
| --- | --- |
| `annexPrimary/index.html` | `a4b4efefba8ab77ab510cd1233cd999602d0aadf078332c42e3d261e5b15d14c` |
| `annexPrimary/anexo.js` | `12bd54f05c4dbb8e5d08d121122e40be12a94c5751193de822131d122a68a843` |
| `annexPrimary/anexo.css` | `25fd323f2f3235aa4e31d2742ce431502f6095d792393606c9be824e406d7f18` |
| `annexPrimary/datos-catalogo.js` | `830173a1783c3bc90cbe9347b5f08b47a4caa6983a73e7db1b5781c97fd9b877` |
| `catalogueDerivative/catalogo-base.js` | `16cc3e12b38af161d052695b1d32c14412ec60e47dd9ca9579c9eb097559caca` |
| `sharedV2/core.js` | `0119a8b7210693e1c4bddf028c2b6de3ddb6e1b7c3c9798e55556652c472c507` |
| `sharedV2/editorial.css` | `4c99deffb5d5fe8d0bf1c0578ce20cae34fda6af58ce458f741f5870dd016f4e` |
| `sharedV2/modules/coach-services.js` | `617ce3463d894925d0374c00385541e35dd0a60e13a3d4b268eaf590811ffdc2` |
| `sharedV2/modules/forms-chat.js` | `6c2bb998148356e243561be42742f2485205b1c91d09f468bd90e7fe4a557d52` |
| `sharedV2/modules/supplements.js` | `d47f65b8bf50449bdbf5028e35a6601c96d364c75f23deb71e36e31405a5126b` |

## Límites

Prueba independiente de código, datos y DOM con teclado de escritorio; no imágenes exportadas, app, teléfono, lector de pantalla real o auditoría WCAG integral. Tampoco acredita validación clínica, revisión por un profesional sanitario, impresión o aprobación de Marcos. Los 20 PNG requieren su propio ciclo de autor, editorial, producto y reapertura por SHA.

[Registro JSON actual](qa-web-independiente.json). Script del retest: `/workspace/qa-annex-freeze2.cjs`; las utilidades de prueba no forman parte de la interfaz.
