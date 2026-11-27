# Revisión editorial independiente previa a exportación · Anexo de Suplementos

**PASS para iniciar las cabeceras 390.** Revisión web del 27 nov 2026. Quedan dos ajustes tipográficos propuestos para controles de cantidad a 320 px y una simplificación de copy. El dictamen de cada PNG se hará sobre sus bytes, por separado. Se cotejaron el encargo de ampliación, el prompt de pieza, el skill editorial y los objetos procedentes de 191584d.

## Corrección previa a la primera pieza

El primer pase detectó que «Cantidad de referencia» / «Reference amount» encabezaba también una pauta de fabricante, una cantidad estudiada y una fuente que carece de cantidad. Se comunicó antes de exportar. La revisión de `anexo.js` SHA-256 `b7510a30c54a78bf0dde2cdb8a357848a21ab82927f3a3a768bd34ab46d2a303` distingue títulos por tipo. Se conserva el literal de cada dato. La nota de consulta y su alcance aparecen antes del enlace del bloque. La atribución de Shatavari es gramatical en ambos idiomas y el enlace conserva rótulo genérico y destino exacto en la maqueta.

## Contenido y precedencia

| Caso | Cotejo editorial |
|---|---|
| Vitamina D | Referencia oficial separada de evidencia moderada. El texto conserva edades, unidades y literal. El vínculo junto a la cantidad lleva a MedlinePlus. Health Canada y etiqueta aparecen como entradas separadas en Fuentes. |
| Whey | El bloque conserva la cantidad estudiada y MedlinePlus. La evidencia atribuye el posible efecto acotado a pérdida relacionada con la edad junto a ejercicio de fuerza. La fuente comercial se rotula en Fuentes como etiqueta y carece de preeminencia sobre la oficial. |
| Shatavari | El estado «Información del fabricante, sin revisión oficial» aparece antes de la definición. El texto de etiqueta conserva literal y consulta antes del enlace. El rótulo PDF y su nombre accesible distinguen formato, origen y nueva pestaña. *Asparagus racemosus* se conserva en cursiva y marcado latino. |
| Complejo B | El bloque existe y conserva «la fuente citada no indica una cantidad para adultos» con enlace. El estado no sugiere cero. Se recomienda evitar tres enunciados consecutivos de la misma ausencia, conservando encabezado, literal y fuente. |
| Fitoceramidas | Evidencia limitada, límites y precauciones presentes. Las fuentes PMC/PubMed se rotulan como publicaciones indexadas. No existe bloque, destino, ancla o foco de cantidad. |

El aviso desplegado explica alcance general, rol de Marcos y consulta médica. No se ve «Contenido en revisión por un profesional» en la interfaz. Las citas distinguen procedencia sin prometer aval. El documento de fuentes registra qué se consultó y con qué limitaciones. Este pase comparó los enlaces con el catálogo. [Alcance de procedencia](alcance-y-fuentes.md)

## Evidencia web

- 80 combinaciones de cinco fichas, 320/390, ES/EN, claro/oscuro y texto 100/200 % en Chromium con movimiento reducido. Comparé objetos completos con `git show 191584d` y comprobé nombres, alias, literal de cantidad, cautelas, URL y presencia de la marca exclusiva de fabricante. Sin desbordamiento, letras funcionales por debajo del tamaño exigido ni controles inferiores a 48 × 48 px.
- 30 estados de carga, vacío y error repartidos en los cinco IDs e idiomas. El error ofrece vuelta al estado listo. Ninguna variante alternativa mostró la tarjeta de cantidad del estado listo.
- En tres recorridos por tecla con alias y filtro, regresé con el mismo término, filtro, desplazamiento y foco. En cinco fichas × ES/EN a 320 px y 200 %, Tab y Enter abrieron el aviso, PageDown desplazó el panel y tanto aviso como fuente mostraron foco sólido de 3 px. Las secciones largas debidamente siguen por desplazamiento.
- En el control nominal a 320, medí con `Range` que el valor de Vitamina D en español divide «de 19 a / 70 años» y «después de / 70», y el Whey en inglés parte «30 grams a / day». Antes de cerrar esos dos PNG de cantidad, conservar juntas edad o unidad/periodicidad donde quepan. Se puede hacer con marcado que preserve el texto literal y permita reflujo con texto ampliado.

Revisión de código y maqueta web. Sin exportación gráfica, prueba de teléfono, visita propia a fuentes remotas ni evaluación clínica. Las cinco fichas son candidatas.

## Revalidación tras el pulido de cantidad

**PASS web para la cola de 20 PNG**, cada uno sujeto a su auditoría individual. Esta revalidación del 27 nov 2026 corresponde a `anexo.js` SHA-256 `b905cef881c4ead015353634639a88159fc9bda38e51f9964c632f2122741c50` y `anexo.css` SHA-256 `eb2b1bd3b2b1c4f1fbab3d80a0e42b70e489a307edb7a3047d43ee37752b2e76`. El pase anterior queda arriba como historial.

- 40 vistas de 320 px, en ambos temas e idiomas, con escalas 100/200 %. Las 32 cantidades conservan el `textContent` literal del catálogo 191584d, tipo y URL. Se alcanzan título, nota y fuente por desplazamiento. Las ocho vistas de Fitoceramidas conservan la ausencia del bloque.
- Las edades y unidades de Vitamina D y la unidad y periodicidad en Whey permanecen juntas al 100 %. Los fragmentos vuelven a permitir reflujo al 200 %, conservan 32 px y carecen de desbordamiento. Los rótulos duplicados de cantidad de fabricante y ausencia se retiraron. Sus encabezados y atributos `data-dose-kind` mantienen la distinción.
- El ajuste de retorno a siete fichas y reescalado de resultados corresponde al pase funcional separado. En este retest se midieron los cinco detalles y sus bloques. Sin nuevas imágenes ni PDF.

## Revalidación de rótulo y salto del aviso

**PASS web** del 27 nov 2026 a las 12:36 UTC para `anexo.js` SHA-256 `12bd54f05c4dbb8e5d08d121122e40be12a94c5751193de822131d122a68a843` y `anexo.css` SHA-256 `25fd323f2f3235aa4e31d2742ce431502f6095d792393606c9be824e406d7f18`. La primera candidata de Vitamina D clara con SHA `6a890c7d…1f1cd` obtuvo REVISAR por equivalencia sugerida del alias y viuda del aviso, con dictamen propio preservado.

- 80 vistas de cinco fichas, 320/390, ES/EN, claro/oscuro y 100/200 %. El rótulo «Términos de búsqueda» / «Search terms» precede a los alias exactos del Git 191584d. El aviso breve y la versión ampliada conservan literales como `textContent`.
- «tu médico» y «your doctor» forman un grupo de una sola línea a 100 % y pueden refluir al 200 %. Control de aviso de 52 px o más, panel sin desborde horizontal. En 10 casos a 320 px y 200 %, comprobé foco sólido de 3 px y apertura del aviso con Enter.

Sin exportación en este pase. La sustitución del PNG se revisará sobre los nuevos bytes.

## Revalidación del rótulo de cantidad estudiada

**PASS web** del 27 nov 2026 a las 12:51 UTC. `anexo.js` SHA-256 `7f3954603e8950f5f23b98ea376564506b897a323beccad10cf273eaf0add0b5`. El PNG de Whey en inglés a 320 px con SHA `c9ea3bfe…a920` obtuvo REVISAR por repetir consecutivamente el tipo en título, rótulo y literal. En 16 variantes de Whey (320/390, ES/EN, claro/oscuro, 100/200 %) comprobé la retirada de ese rótulo intermedio y la conservación de título, `data-dose-kind=studied`, `textContent` exacto de la dosis, enlace MedlinePlus y aviso médico. Cuerpo de dato 16/32 px y sin desborde. La revisión de los PNG renovados se hace individualmente.

## Revalidación de las citas de Fitoceramidas

**PASS web** del 27 nov 2026 para `anexo.js` SHA-256 `af42b9a315dc08b9b57540f6f2937a79c817faf227af62c5b9e4c2a675a0df57`. El primer PNG de Fitoceramidas clara `435e19ec…1a4e` recibió REVISAR por separar «(PMC)» de la cita. En 16 escenarios de Fitoceramidas (320/390, ES/EN, ambos temas, 100/200 %) cotejé 48 enlaces con los títulos de 191584d, sus nombres accesibles y URL. «meta-analysis (PMC)» y «barrier (PubMed)» aparecen sin corte dentro del grupo a 100 %. Al 200 % permiten reflujo a 32 px. Objetivos de al menos 48 × 48 px y cero desborde horizontal. La ficha sigue sin bloque, título ni marcador de cantidad. Los PNG se revisan individualmente sobre su fuente declarada.
