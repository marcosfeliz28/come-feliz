# QA web independiente · anexo · congelación 3

**PASS del retest dirigido actual.** 2026-11-27T12:51:40.501Z a 2026-11-27T12:51:47.620Z. Responsable: `/root/editorial_forms_chat`, independiente del autor del anexo. No se editó UI ni se exportó PNG/PDF.

Root retiró una repetición adicional de studied en Whey: se omite el badge redundante, conservando H2, tipo en data-dose-kind, literal, nota y URL. La reversión exacta de esa única condición reconstruye el JS de congelación 2. Esta revisión no atribuye los 80 casos anteriores al archivo nuevo.

| Cobertura actual | Casos | Resultado |
| --- | --- | --- |
| Whey ready | 16 | PASS: ES/EN, 320/390, claro/oscuro, texto 100/200 %. Badge studied ausente; H2, tipo, literal, nota, fuente, alias y aviso intactos. |
| Aviso abierto con Enter | 16 dentro de ready | PASS: texto literal, rol de coach, sin reviewNotice, foco y reflujo correctos. |
| Regreso de siete fichas | 7 | PASS a 320 ES, texto al 200 %: q, category, from-scroll, posición y foco conservados. |
| Procedencia de objetos | 5 | Coincidencia completa con Git 191584d; ningún dato alterado por el cambio de presentación. |

Cero problemas, errores JS, fallos de recursos o solicitudes externas. Texto esencial de al menos 16 px y controles de al menos 48 × 48 px; sin desborde horizontal con aviso cerrado o abierto. Fuentes, cantidades y URLs exactas. Ninguna fuente externa fue activada.

## Pruebas anteriores preservadas

- **Congelación 2:** 80 ready, sus 80 avisos abiertos y siete regresos, con los rótulos de búsqueda y el aviso ajustados. Su fuente anterior y sus resultados se preservan, sin heredar el nombre de archivo actual.
- **Congelación 1:** 80 ready, 240 estados, 16 configuraciones de catálogo, 28 regresos, diez comprobaciones de nombres/enlaces y veinte recuperaciones de estado. El índice de 512 entradas coincide con V2 y los trece lotes; siete detalles y 505 referencias estáticas.
- D01 y D02 se informaron antes de corregir. El anexo mantiene la ampliación después de buscar y devuelve posición/foco en siete rutas. El D01 original de V2 —42 a 21 px tras buscar al 200 %, ES/EN— se conserva como límite separado; V2 no se modificó.
- Los cuatro patrones de cantidad, ausencia de dose en Fitoceramidas, cursiva Asparagus, fuentes por origen, aviso sin revisión profesional y nombres accesibles conservan la evidencia de las matrices anteriores. Este delta solo afecta a la repetición del badge de Whey.

| Archivo histórico | SHA-256 |
| --- | --- |
| [qa-web-independiente-congelacion-1.json](historial/qa-web-independiente-congelacion-1.json) | `5f6b8aedc309c437250a720f57c34d620dfc6fcc93f40737aae7dd00654ad47b` |
| [qa-web-independiente-congelacion-1.md](historial/qa-web-independiente-congelacion-1.md) | `54e5e6ad40908efb16d44af253c4ac35889c4b2070b4819e1a95b6f4f569287a` |
| [qa-web-independiente-congelacion-2.json](historial/qa-web-independiente-congelacion-2.json) | `227e7b22ebb6a7065f49bce7c181702e07010f4a6aa55133144f3f3faba872ba` |
| [qa-web-independiente-congelacion-2.md](historial/qa-web-independiente-congelacion-2.md) | `d9f115c3fff0c7e1fbb2038b293e2b012d41f234112d967512a8420d9605a115` |

## Hashes actuales de inicio y cierre

Coinciden las cuatro fuentes principales, el derivado de catálogo y las cinco V2 protegidas. El JSON contiene los mapas completos antes/después.

| Grupo / archivo | SHA-256 de inicio = cierre |
| --- | --- |
| `annexPrimary/index.html` | `a4b4efefba8ab77ab510cd1233cd999602d0aadf078332c42e3d261e5b15d14c` |
| `annexPrimary/anexo.js` | `7f3954603e8950f5f23b98ea376564506b897a323beccad10cf273eaf0add0b5` |
| `annexPrimary/anexo.css` | `25fd323f2f3235aa4e31d2742ce431502f6095d792393606c9be824e406d7f18` |
| `annexPrimary/datos-catalogo.js` | `830173a1783c3bc90cbe9347b5f08b47a4caa6983a73e7db1b5781c97fd9b877` |
| `catalogueDerivative/catalogo-base.js` | `16cc3e12b38af161d052695b1d32c14412ec60e47dd9ca9579c9eb097559caca` |
| `sharedV2/core.js` | `0119a8b7210693e1c4bddf028c2b6de3ddb6e1b7c3c9798e55556652c472c507` |
| `sharedV2/editorial.css` | `4c99deffb5d5fe8d0bf1c0578ce20cae34fda6af58ce458f741f5870dd016f4e` |
| `sharedV2/modules/coach-services.js` | `617ce3463d894925d0374c00385541e35dd0a60e13a3d4b268eaf590811ffdc2` |
| `sharedV2/modules/forms-chat.js` | `6c2bb998148356e243561be42742f2485205b1c91d09f468bd90e7fe4a557d52` |
| `sharedV2/modules/supplements.js` | `d47f65b8bf50449bdbf5028e35a6601c96d364c75f23deb71e36e31405a5126b` |

JS anterior reconstruido retirando únicamente studied de esa condición: `12bd54f05c4dbb8e5d08d121122e40be12a94c5751193de822131d122a68a843`. El nuevo JS es `7f3954603e8950f5f23b98ea376564506b897a323beccad10cf273eaf0add0b5`.

## Límites y siguiente fase

Inspección de datos/código y DOM local con teclado de escritorio; no imágenes exportadas, app, teléfono, lector de pantalla real, auditoría WCAG integral, revisión clínica, impresión o aprobación de Marcos. Los 20 PNG finales deben renovarse/cerrarse todos sobre RFROZEN3 con preflight, autor, dos dictámenes exactos y reapertura. El script de empaquetado comprobará esa uniformidad, sin producir ni aprobar una imagen.

[Registro JSON](qa-web-independiente.json). Script de este retest: `/workspace/qa-annex-freeze3.cjs`.


## Aclaración documental posterior · fuente actual y revisión profesional

2026-11-27T13:16:22.545929+00:00. Responsable: `/root/editorial_forms_chat`. Se reconoce la confirmación de Marcos: «hay un nutricionista que revisa todo», conservada en `6c42bbf6f27c63dc88569e08f5488410c1447cff` e incluida en la punta real `6a0024145335609478cd5acc7ad45521d075e993`. Ese profesional es distinto de Marcos, quien sigue siendo coach. La frase histórica «aviso sin revisión profesional» describe la ausencia del bloque `reviewNotice` en estas muestras; no debe interpretarse como negación del proceso confirmado. Del mismo modo, `reviewed:false` no niega esa revisión. La auditoría editorial no certifica credenciales no declaradas ni validación clínica.

El cotejo independiente de los bytes Git confirma que los veinte archivos enumerados —trece lotes, cinco componentes/helpers y dos archivos de paquetes— coinciden entre el snapshot de producción `191584d23a8a4dacf452bc7c91c1018ea431641b` y la fuente actual. Las cinco entradas y el índice de 512 conservan sus datos. Se verificó también que la confirmación forma parte de la fuente actual y que el delta de traducciones coincide con el registro. El snapshot de la tabla original permanece histórico; no se le atribuye la punta actual retroactivamente.

Esta es una actualización documental: **no se repitieron píxeles, recorridos DOM ni URLs** y no se modificaron capturas, fuentes visuales RFROZEN3 ni preflights. Los once primeros cierres usan el prompt v1 real; los siguientes deben registrar v2 desde su disponibilidad. Cada imagen lee cuatro tipos de documento (skill, un prompt, recordatorio y maestro). El paquete conserva cinco documentos/versiones en total: tres globales invariantes y ambos prompts; no implica cinco lecturas por imagen.

Antes de esta aclaración se archivaron los dos informes F3 byte a byte:

| Archivo preservado | SHA-256 |
| --- | --- |
| [F3 JSON previo](historial/qa-web-independiente-congelacion-3-pre-confirmacion.json) | `73ad6ce7f86dcddf6eb506132a3f7167959175799537715d5ba3a827dde30a1f` |
| [F3 MD previo](historial/qa-web-independiente-congelacion-3-pre-confirmacion.md) | `cd8fadb08aaa0ececa970aadbc1ce11b63f89998e9c165181b5ce0f05283357a` |

[Registro de fuente actual](actualizacion-fuente-6a00241.json) · [Explicación del cotejo](ACTUALIZACION-FUENTE-Y-REVISION-PROFESIONAL.md) · [Versiones de lectura](versiones-lectura.json).


## Alcance posterior: cohortes F3 y F4 preservadas

2026-11-27T13:39:12.143740+00:00. La exigencia anterior de renovar/cerrar los veinte PNG sobre RFROZEN3 describe el protocolo vigente en el pase F3 y queda **superada para el cierre posterior** por la corrección localizada de dos nombres de fuente en Fitoceramidas. Se mantienen dieciséis capturas F3 con sus fuentes, tiempos, preflights y dictámenes originales; las cuatro capturas de Fitoceramidas deben cerrarse sobre F4 con sus propias cuatro lecturas, autor, dos revisores y reapertura. No se atribuye F4 a archivos producidos con F3.

El [registro de versiones de fuente](versiones-fuentes.json) conserva ambos mapas de once inputs lógicos, sus congelaciones y los doce archivos físicos de fuente versionados. El [cotejo independiente F3/F4](delta-citas-phyto-no-regresion.md) comprobó igualdad real de DOM, todos los estilos calculados por elemento y geometría en los dieciséis specs originales, más dieciséis configuraciones de Fitoceramidas. No reexportó aquellos dieciséis PNG. A 200 % el criterio aprobado es reflujo sin desborde, no ausencia absoluta de viudas.

La congelación F4 posterior tiene SHA `3eac529a5080affbb5ec8f4518e3cb784048ca92b6a184562effcb03d14be624`, autorizada en `2026-11-27T13:38:14.423Z`. Este dato posterior no cambia la hora ni alcance de los recorridos F3 anteriores. La versión previa de este MD se preservó byte a byte en [el historial](historial/qa-web-independiente-previo-cohortes-f4.md), SHA `208eff85ec108fc0187d237f0583ceaf7d3a8cac0387009cdeb83c029500ce16`.
