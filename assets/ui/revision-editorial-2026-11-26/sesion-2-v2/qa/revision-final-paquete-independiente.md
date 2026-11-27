# Revisión independiente del paquete de entrega · Sesión 2 V2

**PASS de consistencia del paquete candidato**, con el defecto del visor corregido y vuelto a comprobar. Fecha: 2026-11-27T12:11:11.637113+00:00. Responsable: ChatGPT · diseñador/exportador de los PNG, revisor de la consolidación realizada por root. Esta revisión de empaquetado no se presenta como una nueva revisión visual independiente de los archivos que produjo este mismo agente.

## Archivos exactos revisados

| Archivo | SHA-256 |
| --- | --- |
| `manifiesto.json` | `a8edf7de70da9c67333d7c1d51a0254642d38baf087ff6fca40ae77f763d117e` |
| `galeria.html` | `7dac8773492d4c04f2afa779e672c04cd001112af52e8ba936dc63e418af1655` |
| `revision.html` corregido | `65e12720f485603ef662422369825933fdf8ee9aefb343366004ec56d5f51e14` |

El manifiesto corresponde a 2026-11-27T12:09:38.853434+00:00. Los hashes se recalcularon después de la última consolidación documental y del arreglo del visor; no se conserva como vigente el SHA de una consolidación anterior.

## Consistencia de archivos y cierres

- **98 SHA comprobados, cero diferencias**: 42 pantallas, 27 archivos fotográficos, siete referencias, 16 fuentes/documentos y seis PDF.
- Las 42 pantallas coinciden exactamente en ID y SHA con `qa/cierre-exportador-42.json`; cada entrada del manifiesto reproduce el registro `*-render.json` vigente. Se conservan las fuentes reales de cada exportación y sus dictámenes, sin atribuir código posterior a una captura anterior.
- La galería contiene **42 tarjetas de pantalla y nueve de originales**, todas con título y texto alternativo. Hay seis grupos de siete pantallas, una familia de nueve fotos y seis enlaces a pruebas PDF. No se enlazan candidatos retirados como si fueran los activos.
- Los seis registros PDF coinciden íntegramente con sus `*-print.json`. El hash de cada PDF coincide con los dos dictámenes y la reapertura del autor. Son **12 páginas**: 1 + 2 + 3 + 2 + 2 + 2.

| PDF | Páginas | SHA-256 |
| --- | --- | --- |
| familia-categorias-prueba-vectorial | 1 | `54bee0e0844eb12540413846986b41846dc7a0829da2705a6f9922be39e5c91e` |
| coach-prueba-vectorial | 2 | `40c25ba81b85c5a55748052fd417de2ff7c6094637063cd2a0bef65838e3ade5` |
| plan-prueba-vectorial | 3 | `71e4590bdff6b651db1aeb503771ddd068b172f06488b6a2f21497fc3e83d8fc` |
| spirulina-prueba-vectorial | 2 | `05f471088031e683e12d870dc7367052a47aab29189669ce5d70d45fdf5fa306` |
| valeriana-prueba-vectorial | 2 | `32bf42ff22147e79a48231732294ce9774ddd69a34b36591a40a0c1a76c8174f` |
| formulario-review-prueba-vectorial | 2 | `4216f18b7f360c73a296f42fa90294976700e4e15180b19de4dcd60ee0f4aaa3` |

La lectura técnica de los PDF confirmó títulos propios, texto extraíble, tamaño mínimo de 12 pt y recursos tipográficos incrustados, sin Type 3. Las únicas cuatro anotaciones URI son dos MedlinePlus y dos NCCIH. No se volvieron a rasterizar ni exportar sus páginas en esta revisión. La inspección visual de todas las páginas corresponde a los dictámenes existentes, que aquí se cotejaron por SHA.

## Galería y visor en navegador

Chromium headless, movimiento reducido, **320, 390 y 1440 px** de ventana. No se generaron capturas.

La galería decodificó sus 51 imágenes en los tres anchos: 42 PNG y nueve originales, sin recursos fallidos, errores JavaScript ni desbordamiento horizontal detectados. Títulos, idioma, tema, ancho, estados y revisión/200 % distinguen las variantes. Se verificaron **166 destinos locales únicos presentes en los enlaces de ambos HTML**, todos HTTP 200; se incluyen skill, recuento, entrega, dictámenes, originales, manifiesto y seis PDF. Este conteo es el de estos dos documentos, no sustituye ni se suma al barrido ampliado del root.

Se detectó un defecto real en el visor anterior: `max-width:100%` reducía el viewport interno a 296 px en una ventana de 320 y a 364 px en una de 390, aunque el selector indicara 390. Root conservó esa versión en el historial y corrigió solamente el contenedor de revisión.

El retest final de seis combinaciones dio **390 o 320 px internos exactos**, según el selector, en las tres ventanas y sin desbordamiento del documento exterior. Las escalas visuales declaradas fueron 76/92 % en ventana320, 93/100 % en ventana390 y 100/100 % en escritorio. El texto distingue la reducción visual del ancho real conservado. Cambiar la ventana 390 → 1440 → 320 conservó una respuesta del formulario y la misma ventana interna, con **cero recargas del iframe**. Los parámetros inválidos del visor se ignoraron y mantuvieron valores permitidos.

La primera ejecución del retest utilizó por error un argumento de viewport que `context.newPage` ignoraba. No se usaron esas seis mediciones como evidencia: se repitieron con `page.setViewportSize` explícito antes de navegar. La prueba de redimensionamiento ya usaba ese método y conservó su resultado.

## Revisión de afirmaciones y límites

Leídos `ENTREGA.md`, `AUTOEVALUACION-V2.md` y `qa/INFORME-IMPRESION.md`. Describen candidatos y separan aprobación de Marcos, integración, dispositivo, contenido clínico e impresión. Reconocen la omisión inicial de cantidades documentadas, las correcciones posteriores al primer PASS, los tres preflight iniciales de dos lecturas y la renovación de Valeriana EN tras una salida truncada. No encontré una declaración de validación clínica, aceptación de revista, prueba física, CMYK, PDF/X o funcionamiento nativo que exceda la evidencia documentada.

Los tamaños y la resolución se presentan para el uso concreto del recurso; no se afirma que una captura móvil o una foto de 1254² sirva a página completa de revista. El informe PDF declara RGB, PDF sin etiquetado y ausencia de prueba física. El catálogo de 512 entradas se distingue de las dos plantillas de detalle; el cuestionario conserva su carácter provisional. Las acciones de muestra y las rutas externas se delimitan. El skill se identifica como archivo del repositorio, sin afirmar instalación de cuenta.

**Sin observaciones bloqueantes pendientes de esta revisión del paquete.** El PASS cubre consistencia de archivos, enlaces, DOM y redacción de límites. No es aprobación de Marcos, certificación clínica, auditoría WCAG integral, prueba en teléfono ni aprobación de imprenta. No se modificaron la UI, los PNG, los PDF ni las fuentes; no se generaron imágenes ni se publicó o hizo push. El único archivo de repositorio creado por este pase es este informe.
