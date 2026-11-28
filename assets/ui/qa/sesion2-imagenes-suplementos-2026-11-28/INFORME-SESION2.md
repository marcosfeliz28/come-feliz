# Sesión 2 · 80 recursos y continuidad de calidad

**Los 80 recursos heredados no cumplen el uso solicitado como fotografía editorial individual.** Se mantienen ocultos en la app. Esta conclusión no modifica las 62 composiciones aprobadas por Marcos ni la fotografía de Espirulina, excluida del lote.

## Inspección completa y dictámenes

Root, el revisor editorial y el revisor de producto abrieron **80/80 originales**, por separado, a 1024 × 1024. Cada ID conserva ruta, bytes, SHA-256 y blob del corte **e2832b5d855a60692af14e2f948c78b3bc53d36d**. No se infirió el resultado de los primeros ejemplos ni se usaron miniaturas para decidir. El diseñador reabrió/decodificó y comprobó los hashes de los 80 después de los informes.

El autor y editorial rechazan los 80 para el uso fotográfico pedido. Producto mantiene sus criterios propios: 52 REVISAR como posibles ilustraciones en un encargo distinto, 28 RECHAZAR por ambigüedad o discordancia; **cero aptos como fotografía**. Los dictámenes no se reescriben para fingir unanimidad en un criterio distinto. [Resultado por ID](resultado-80.json) · [Autor](autor-80.json) · [Editorial](editorial-80.md) · [Producto](producto-80.md) · [Reverificación](reverificacion-originales.json).

## Por qué no pasan

Son formas planas, sombras ovales, superficies uniformes y motivos que se repiten: un plato y una paleta coherente no aportan microtextura, óptica y volumen fotográfico. Setas con sombrero/pie genérico no representan de manera fiable melena de león o maitake; una flor morada genérica no identifica lavanda. Varios polvos, raíces, hojas y aceites son intercambiables visualmente. Esto exige revisar la representación, sin convertir la semejanza en identificación botánica o química.

Cinco recursos muestran envases cerrados sin marcas: miel, caseína y tres Whey. El encargo pide materia prima o forma real sin paquetes. No se observaron letras, marcas, dosis, sellos ni promesas en los 80; por eso este pase no inventa fallos de texto dentro de las imágenes. DHA y omega-3 comparten exactamente el mismo WebP y los mismos píxeles; hay 80 IDs y 79 archivos distintos por contenido, sin borrar ninguna referencia.

## Procedencia y conservación

[Procedencia por recurso](procedencia-80.md) contrasta el manifiesto y el catálogo: 81 ID con imagen registrada, solo Espirulina habilitada, 80 ocultos; 160 derivados individuales 1024/384 intactos. El documento B1 declara arte vectorial rasterizado localmente, expresamente sin fotografía. No se recuperaron maestros individuales SVG/PNG ni jobs de generación fotográfica para esos 80. No se afirma que 1024 sea el tamaño de un original de cámara o de un maestro vectorial. El contador histórico de 342 entradas del manifiesto no equivale al catálogo actual de 512.

El PDF de consulta muestra un recurso completo por página, en ocho grupos de diez, con ID, nombre ES y hash. Preserva las muestras RGB; no corrige o embellece el original para hacerlo pasar. Es evidencia digital «Sin aprobación», no galería de fotografías nuevas ni prueba de imprenta. Sus controles de autor, dos revisores y reapertura se guardan en reporte-pdf/.

## Reutilización prudente antes de producir imágenes nuevas

Se localizaron ocho posibles recursos de alimentos. Se apartaron la avena preparada con guineo/canela, el coco en lugar de aceite y el ají genérico sin especie/parte acreditadas; no se sustituyen preparaciones diferentes. Se abrieron y auditaron por separado cinco propuestas: [matriz inicial y fuentes](reuso-alimentario/matriz-5.json), [autor](reuso-alimentario/autor-5.json), [editorial](reuso-alimentario/editorial-5.md) y [producto](reuso-alimentario/producto-5.md).

- **Miel, lechosa/papaya madura y uvas:** aptas como imágenes alimentarias candidatas. No certifican composición, origen, pureza o potencia ni implican aprobación para las fichas.
- **Zanahoria:** buen detalle como raíz alimentaria; el registro habla de extracto de raíz. Solo un espacio claramente rotulado de materia prima podría usarla, tras aceptación del alcance.
- **Agua de coco:** detalle de vidrio/fibra suficiente, pero el set claro/madera cambia la familia. El medio coco maduro no prueba el origen del líquido de coco joven descrito por el catálogo. Requiere revisión antes de proponerla como representación de origen.

La matriz inicial conserva las notas del inventario antes del pase visual («no se ha verificado visualmente»); los tres informes posteriores registran que los cinco archivos exactos ya se abrieron. La aceptación para Suplementos continúa pendiente. No se confunden datos de procedencia: agua de coco tiene registro de generación cuyo WebP coincide; los otros cuatro carecen de registro individual recuperado. No se recuperó su maestro. Ninguna se presenta como fotografía nueva de cámara, extracto o archivo ya aprobado para Suplementos. Tampoco se cambia la lista blanca por localizarla. El [PDF de cinco opciones](reuso-alimentario/reporte-pdf/README.md) es una propuesta alimentaria separada, cerrada con pase del autor, dos revisiones independientes, reapertura y copia privada de Drive; conserva las condiciones fuera de las imágenes.

## Formulario: defecto reproducido, no solo inferido

El [driver del componente real](validacion-formulario/README.md) confirma el acuse de borrador obsoleto: guardar A → editar B con escritura pendiente → envío simulado fallido. La interfaz muestra/envía B, el almacenamiento conserva A y el mensaje afirma guardado. Cinco controles pasan y la regresión de comportamiento correcto falla. Tras resolver false se retira el aviso; con B confirmado sí corresponde. Se recomienda invalidar el acuse al editar y durante la escritura, y ligarlo a la versión actual de respuestas/servicio. El consentimiento condicional pasa.

Tipos y lint sin caché PASS; cinco suites nativas/27 pruebas PASS. Fuente aislada 820/820 archivos intactos; sin respuestas ni envío reales. React test-renderer ejercita lógica ES con límites simulados, no persistencia física, apariencia o teléfono. Claude recibió la reproducción en la sala, con driver y resultados raw; no se modificó implementación.

**Actualización de punta Claude e6afdec (28 nov):** Claude aplicó fix `817e659`. Una revisión independiente del diff pasó el alcance del hallazgo; en copia limpia del commit e6afdec, el driver previo pasó 6/6 (antes 5/6) y la suite nativa de Intake 8/8, incluidos los dos casos nuevos de persistencia pendiente/fallida. Se mantiene el guardado no bloqueante y la protección de finalizaciones viejas. La revisión aislada no repitió las otras cuatro suites, TypeScript ni lint; tampoco prueba dispositivo o persistencia física. Ver [retest e6afdec](validacion-formulario/retest-e6afdec/README.md).

## Suplementos: regresión actualizada por cambios reales de la plantilla

La [validación en e283](validacion-suplementos/README.md) pasó **1024/1024 casos** del componente real (512 ID × ES/EN) y **siete suites nativas/90 pruebas**. Se conservan 994 textos del campo dose: 732 comprobaciones bilingües con cantidad y 262 textos none que expresan ausencia de cantidad; los 30 casos con dose ausente no añaden esa sección. No son 994 posologías numéricas. Las cautelas y el aviso de consulta conservan sus comprobaciones literales.

El primer run, adaptado solo para ZMA, produjo 1020 PASS/4 FAIL porque el driver histórico esperaba la cabecera genérica en las dos fichas V2. Se conserva como incompatibilidad del driver. Una tabla explícita de rótulos/subtítulos/evidencia aprobados adapta esos cuatro casos, sin usar los helpers internos como oráculo. El run adaptado pasó; las diferencias de párrafos con los V2 siguen REVISAR contenido. Este resultado de Suplementos no valida ni sustituye el arreglo del borrador descrito en la actualización anterior.

Se cotejaron íntegros 1001 archivos: los 820 de preparación y 181 recursos faltantes recuperados de Git exacto. No hubo cambios en fuente/tests originales ni instalaciones. Tipos y lint se reutilizan de la ejecución correcta de Forms en la misma copia fuente. Las pruebas no miden fotos, reflujo, tipografía, clínica, enlaces externos o teléfono.

## Continuidad

No se repiten los cotejos focales af38046/15909ba/8b78d73 que ya entregó el otro Estudio. Quedan separados el ajuste de copy con el nutricionista, Suplementos/cabecera al 200 %, controles de retorno y pruebas en dispositivo. H4/H5/H8/Comida mantienen sus responsables. Los resultados nuevos y los primeros intentos se conservan con su alcance, sin sustituir los informes anteriores.

Cero generaciones nuevas de imágenes, créditos externos o cambios en src, catálogo, aprobados, flags, atlas o vídeos durante este trabajo. Las propuestas continúan pendientes de Marcos; los defectos de implementación quedan para Claude con criterios reproducibles.
