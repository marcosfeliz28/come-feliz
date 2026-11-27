# Sesión 2 · ampliación editorial de Suplementos

**Candidatos para revisión de Marcos.** El anexo añade cinco fichas reales y veinte vistas: Vitamina D, Whey, Shatavari, Complejo B y Fitoceramidas. Conserva las dos fichas de V2 y el índice de 512 entradas: siete detalles modelados y 505 referencias estáticas. No representa una revisión individual de las 512 fichas.

[Galería HD](galeria.html) · [Visor interactivo](revision.html) · [Catálogo editable](index.html) · [Autoevaluación](AUTOEVALUACION.md) · [Manifiesto](manifiesto.json) · [Hashes](SHA256SUMS.txt).

| Caso | Tratamiento del dato y su fuente |
| --- | --- |
| Vitamina D | Referencia poblacional para adultos, con edades y unidades literales. D3 figura como término de búsqueda, sin equipararla con toda la familia. |
| Whey | Cantidad estudiada y contexto del estudio; fuentes oficiales y comerciales diferenciadas. |
| Shatavari | Cantidad de una etiqueta de fabricante alojada en NIH/DSLD. Ese alojamiento no constituye recomendación institucional. |
| Complejo B | `dose.kind:none`: se conserva que la fuente no indica cantidad para adultos, sin convertirlo en cero o en una conclusión universal. |
| Fitoceramidas | `dose` ausente: no se inventan sección, ancla, foco ni cantidad. PMC y PubMed identifican publicaciones, sin atribuirles un aval de NIH. |

Cada caso tiene cabecera ES 390×844 en claro y oscuro, un tramo EN 320×700 de cantidad —evidencia en Fitoceramidas— y un tramo ES 320×700 de precauciones. Los tramos desplazados no contienen toda la ficha: el contenido completo está disponible por scroll. DPR 2: archivos de 780×1688 y 640×1400 píxeles. Se mantienen texto esencial de 16 px, controles de 48 px y acciones principales de 52 px, fuentes Source Serif 4 e IBM Plex Sans y estados de foco/pulsación sobrios.

No se generaron fotografías, vídeos ni PDF nuevos en este anexo. Se reutilizan diecinueve archivos fotográficos existentes: dos tamaños de nueve categorías y Espirulina. Las cinco fichas nuevas muestran un estado discreto sin fotografía individual; la ilustración plana anterior de Whey se inspeccionó y descartó para esta propuesta, conservando su original.

## Revisión y trazabilidad

Cada PNG final requiere cuatro lecturas previas, inspección del diseñador, dos agentes independientes distintos y reapertura con SHA-256. Los registros por pieza enlazan a los bytes y dictámenes exactos. Los rechazos y las correcciones permanecen en el historial. [Protocolo actual](PROMPT-POR-PIEZA-v2.md) · [Skill de repositorio](../../../../.agents/skills/come-feliz-editorial/SKILL.md) · [Deltas](qa/DELTAS-Y-REVISIONES.md).

Los dieciséis primeros PNG conservan la congelación F3. Los cuatro de Fitoceramidas usan F4, que agrupa dos finales de citas a tamaño nominal. El cotejo independiente compara DOM, estilos y geometría de las dieciséis vistas anteriores; no les atribuye una fuente nueva ni reescribe sus revisiones. A texto 200 % las citas pueden partirse para permitir reflujo. [Versiones de fuente](qa/versiones-fuentes.json) · [Cotejo F4](qa/delta-citas-phyto-no-regresion.json).

Las once primeras piezas finales registran el prompt v1 leído en su momento; las siguientes registran v2. En cada pieza son cuatro documentos, con cinco documentos/versiones en el conjunto. La versión nueva reconoce expresamente la confirmación de Marcos: **un nutricionista revisa todo**, distinto de Marcos, quien es coach. `reviewed:false` se conserva como dato y no niega ese proceso. No se inventan nombre, firma o credenciales. [Actualización profesional y fuente](qa/ACTUALIZACION-FUENTE-Y-REVISION-PROFESIONAL.md).

La fuente inicial de los cinco objetos es `191584d`; el cotejo contra la punta real `6a00241` confirma su identidad, los trece lotes y veinte archivos de referencia. La revisión web cubre formatos, teclado, estados, ampliación y regreso a las siete fichas; los informes distinguen cada versión y sus pruebas. Lint, TypeScript y tres suites existentes —56 pruebas— pasaron sobre `6a00241` en una copia aislada. [QA web](qa/qa-web-independiente.md) · [Validación estática](qa/VALIDACION-ESTATICA-REFERENCIA.md).

Se rectificó una nota de auditoría que añadía «rizoma» a Shatavari: el PDF abierto realmente dice polvo de raíz. Los datos y la UI ya eran correctos. Se preservan la nota retirada y su corrección. El cotejo bibliográfico por API de PubMed no se declara lectura del artículo completo. Los fallos directos 503/203 y los métodos alternativos quedan documentados. [Contraste y límites](qa/CONTRASTE-DE-FUENTES-Y-LIMITES.md).

## Alcance de la entrega

El derivado corrige la pérdida de ampliación tras buscar y conserva consulta, categoría, posición y foco al regresar de las siete fichas. Los 98 archivos de V2 permanecen idénticos, incluido su defecto histórico de ampliación tras buscar. [Conservación de V2](qa/derivacion-y-v2-conservada.json). La [comparación documental V2/V3](../COMPARACION-SESION2-V2-V3-27.md) conserva las propuestas de las otras sesiones y no sustituye su revisión visual.

La evaluación editorial y las pruebas de software no certifican una monografía clínica completa. La fuente de Whey contiene una advertencia de embarazo/lactancia más restrictiva que el resumen del catálogo; se localiza para el nutricionista sin alterar el dato en silencio. La aprobación visual de Marcos, integración y pruebas nativas siguen separadas.

Para impresión, estos PNG a 300 ppp corresponden aproximadamente a **6,60×14,29 cm** y **5,42×11,85 cm**. El HTML/CSS y las fuentes permanecen editables. El anexo no añade PDF de imprenta, CMYK/PDF-X ni prueba física. Los seis PDF digitales de V2 se conservan con sus límites originales. El acabado candidato es adulto y profesional; no se declara aceptación por una revista científica, PhD o premio Nobel.

Entrega en `chatgpt/visual`, sin cambios en `src`, aprobados o datos reales, sin integración ni publicación de la app. Registro de lo mostrado: [veinte vistas y versiones retiradas](qa/mostradas-en-chat.json).
