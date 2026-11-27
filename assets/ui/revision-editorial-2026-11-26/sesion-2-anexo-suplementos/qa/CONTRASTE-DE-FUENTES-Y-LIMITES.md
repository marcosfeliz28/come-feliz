# Contraste de fuentes y límites del anexo

27 de noviembre de 2026. Los cinco objetos se reproducen literalmente desde `191584d`. La paridad del catálogo, la identificación bibliográfica y la presentación visual son comprobaciones distintas de una revisión clínica.

| Caso | Comprobado | Límite que se conserva |
| --- | --- | --- |
| Vitamina D | MedlinePlus identifica D2 y D3 como formas de vitamina D y publica las referencias de adultos de 19–70 años y mayores de 70 con sus respectivas unidades. | El término de búsqueda `colecalciferol` corresponde a D3; no se presenta como equivalencia de toda la familia. La referencia poblacional no es una pauta individual. |
| Whey | MedlinePlus describe cantidades utilizadas por adultos de hasta 30 g diarios durante hasta seis meses. La eficacia se acota en el catálogo a pérdida muscular asociada a la edad y ejercicio de fuerza. | Cantidad estudiada y etiqueta comercial permanecen separadas. No se promete resultado o eficacia para todos los usos. |
| Shatavari | El PDF 243652 identifica polvo de raíz, 1000 mg por dos cápsulas y dos cápsulas dos veces al día, según esa etiqueta. | Etiqueta de un producto, alojada en NIH/DSLD. No se convierte en revisión oficial ni en pauta de todas las preparaciones. Se excluyen del diseño las marcas y promesas del envase. |
| Complejo B | El objeto `dose` existe con `kind:none` y conserva el mensaje de que la fuente citada no indica cantidad para adultos. | No se transforma esa ausencia de dato en cero ni en un juicio universal sobre cantidad segura. |
| Fitoceramidas | El objeto `dose` está ausente. La API de PubMed identifica el artículo 28407621, título, revista, año 2017 y DOI `10.1159/000464337`. | La comprobación por API es bibliográfica, no lectura del texto completo. Las publicaciones indexadas no son recomendaciones institucionales de NIH. |

[MedlinePlus · Vitamina D](https://medlineplus.gov/ency/article/002405.htm) · [MedlinePlus · Whey](https://medlineplus.gov/druginfo/natural/833.html) · [Etiqueta 243652](https://api.ods.od.nih.gov/dsld/s3/pdf/243652.pdf) · [API bibliográfica consultada](pubmed-metadatos-root.json)

Root leyó las líneas de referencia de adultos de Vitamina D y la sección de uso de Whey en los documentos de MedlinePlus. La etiqueta original se descargó, rasterizó para inspección y abrió con píxeles explícitos; su SHA coincide con el GET de la auditoría inicial. La nota errónea sobre rizoma y la afirmación anterior de lectura visual no acreditada se retiraron, conservando los documentos previos. [Corrección documentada](correccion-etiqueta-243652.md).

## Revisión profesional confirmada y alcance del cotejo

La sala actual confirma que Marcos indicó «hay un nutricionista que revisa todo» (`6c42bbf`, incluido en `6a00241`). Ese profesional es distinto de Marcos. La recomendación inicial de tratar el proceso como no acreditado queda superada por esa confirmación. Los cinco registros conservan `reviewed:false`; ese valor no niega un proceso externo. El anexo utiliza el aviso general y la consulta médica sin inventar nombres, credenciales, firma o fecha por registro. [Actualización de fuente y criterio](ACTUALIZACION-FUENTE-Y-REVISION-PROFESIONAL.md).

El catálogo resume advertencias y no debe presentarse como una monografía clínica completa. Por ejemplo, la fuente de Whey indica falta de información de seguridad en embarazo/lactancia y aconseja evitar su uso; la precaución del catálogo remite a consultar al médico. El anexo conserva el registro sin corregirlo en silencio. Esta diferencia se deja localizada para el profesional cuya intervención confirmó el dueño. La paridad del catálogo no sustituye ese juicio ni permite afirmar que nuestras pruebas de software sean validación clínica.

El acceso directo a la monografía de Health Canada devolvió 503; la auditoría pudo leer su contenido mediante la herramienta web. El HTML de PubMed presentó un desafío 203; root confirmó después los metadatos por la API oficial. Ningún estado HTTP se toma como comprobación de eficacia, seguridad o revisión por especialistas.

## Lección de método

`ImageDisplayed`, una ruta o una descarga correcta no acreditan por sí solos una inspección visual. Debe recibirse y abrirse la imagen real. En este anexo la corrección de la etiqueta quedó respaldada por `view_image` y salida explícita de imagen; no se atribuye retrospectivamente esa lectura a la auditoría retirada. Los PASS de los PNG finales requieren su apertura real, SHA, dos responsables independientes y reapertura del diseñador.
