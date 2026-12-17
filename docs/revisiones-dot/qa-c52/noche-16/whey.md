# Punto 122 · Seis fichas bilingües para aprobar

16 dic 2026 · Come Feliz · **Borrador editorial. Pendiente de Marcos y de revisión profesional.**

[Registro, punto 122](https://github.com/marcosfeliz28/come-feliz/blob/4327f165a358c4a745381462423ca7c4dd350f8b/docs/registro/puntos.json) · [Alcance L2-11](https://github.com/marcosfeliz28/come-feliz/blob/4327f165a358c4a745381462423ca7c4dd350f8b/docs/HISTORIAL-Y-PENDIENTES-CHATGPT-2026-12-12.md) · [Regla de pantalla C55](https://github.com/marcosfeliz28/come-feliz/blob/c59b17ebdf95875097f91d941f9ff776e101525a/src/app/supplement.tsx#L336-L338)

El catálogo C55 contiene seis registros con `inReview: true` y `reviewed: false`. Uno es whey. Se conserva la entrada de alimento `b-whey` por separado. La lista histórica del paquete de nutricionista usa otro criterio.

**Decisión propuesta.** Aprobar solo las descripciones bilingües y mantener las cantidades ocultas. Conservar las advertencias y las fuentes. Las cifras del apéndice son transcripciones para cotejo interno. No son indicaciones de consumo.

En todas las tarjetas, debajo de la descripción, mostrar **Cantidad en revisión profesional** en español y **Amount under professional review** en inglés.

## 1. Proteína de suero de leche (whey) · Whey protein

[`whey-protein` · batch-01.json L3](https://github.com/marcosfeliz28/come-feliz/blob/c59b17ebdf95875097f91d941f9ff776e101525a/src/data/supplements/batch-01.json#L3)

**ES** · La proteína de suero de leche se obtiene del líquido que queda al hacer queso. Se suele vender en polvo.

**EN** · Whey protein comes from the liquid left over when making cheese. It is commonly sold as a powder.

[Fuente de la cantidad](https://medlineplus.gov/druginfo/natural/833.html) · MedlinePlus, “How is it typically used?”. Coinciden población adulta, cifra y duración descritas. La frase sobre embarazo y lactancia en “Special precautions & warnings” es más restrictiva que el texto actual. Revisar esa diferencia antes de liberar. La búsqueda secundaria de etiquetas respondió HTTP 403.

Marcos ☐ Aprobar texto ☐ Pedir cambios ☐ Mantener en espera

## 2. Castaño de Indias · Horse chestnut

[`horse-chestnut` · batch-05.json L3312](https://github.com/marcosfeliz28/come-feliz/blob/c59b17ebdf95875097f91d941f9ff776e101525a/src/data/supplements/batch-05.json#L3312)

**ES** · Las preparaciones de castaño de Indias se elaboran con la semilla de Aesculus hippocastanum. Algunos extractos indican su contenido de escina.

**EN** · Horse chestnut preparations are made from the seed of Aesculus hippocastanum. Some extracts list their aescin content.

[Fuente de la cantidad](https://webprod.hc-sc.gc.ca/nhpid-bdipsn/atReq?atid=horse.chestnut2&lang=eng) · Health Canada, “Dose(s)”, adultos de 18 años o más. Las dos cifras corresponden a preparaciones diferentes. Separar semilla seca de extracto estandarizado por escina. No presentarlas como equivalentes.

Marcos ☐ Aprobar texto ☐ Pedir cambios ☐ Mantener en espera

## 3. Moringa (hoja) · Moringa (leaf)

[`moringa-leaf` · batch-09.json L67](https://github.com/marcosfeliz28/come-feliz/blob/c59b17ebdf95875097f91d941f9ff776e101525a/src/data/supplements/batch-09.json#L67)

**ES** · Esta ficha describe la hoja de Moringa oleifera. Se vende en polvo o en cápsulas.

**EN** · This entry covers the leaf of Moringa oleifera. It is sold as a powder or in capsules.

[Fuente de la cantidad](https://api.ods.od.nih.gov/dsld/s3/pdf/313858.pdf) · NIH DSLD, etiqueta 313858 de NOW Moringa Leaf, código 4020 V1. “Suggested Usage” y “Supplement Facts” coinciden. La cifra corresponde al total por porción de ese envase. Verificar también “Caution”. No trasladar la cantidad a una ficha genérica.

Marcos ☐ Aprobar texto ☐ Pedir cambios ☐ Mantener en espera

## 4. Arcilla bentonita · Bentonite clay

[`bentonite-clay` · batch-10.json L437](https://github.com/marcosfeliz28/come-feliz/blob/c59b17ebdf95875097f91d941f9ff776e101525a/src/data/supplements/batch-10.json#L437)

**ES** · La bentonita es una arcilla de origen volcánico. Se presenta en polvo o en suspensión líquida.

**EN** · Bentonite is a clay of volcanic origin. It is available as a powder or a liquid suspension.

[Fuente de la cantidad](https://pmc.ncbi.nlm.nih.gov/articles/PMC5632318/) · PMC5632318 es una revisión narrativa. No se encontró una pauta general validada. Mantener sin cantidad y retirar la invitación a usarla siguiendo la etiqueta.

Marcos ☐ Aprobar texto ☐ Pedir cambios ☐ Mantener en espera

## 5. Ascorbato de calcio (vitamina C tamponada) · Calcium ascorbate (buffered vitamin C)

[`calcium-ascorbate` · batch-10.json L2285](https://github.com/marcosfeliz28/come-feliz/blob/c59b17ebdf95875097f91d941f9ff776e101525a/src/data/supplements/batch-10.json#L2285)

**ES** · El ascorbato de calcio es una forma de vitamina C que también aporta calcio. En las etiquetas puede aparecer como vitamina C tamponada.

**EN** · Calcium ascorbate is a form of vitamin C that also supplies calcium. Labels may call it buffered vitamin C.

[Fuente de la cantidad](https://webprod.hc-sc.gc.ca/nhpid-bdipsn/atReq?atid=multi_vitmin_suppl&lang=eng) · Health Canada, tablas de vitaminas y minerales, fila 19 años o más. Coinciden los máximos de las columnas de vitamina C y calcio. Son dos nutrientes distintos. No sumar las cifras ni convertirlas en una cantidad del compuesto.

Marcos ☐ Aprobar texto ☐ Pedir cambios ☐ Mantener en espera

## 6. Bisglicinato de zinc · Zinc bisglycinate

[`zinc-bisglycinate` · batch-10.json L3547](https://github.com/marcosfeliz28/come-feliz/blob/c59b17ebdf95875097f91d941f9ff776e101525a/src/data/supplements/batch-10.json#L3547)

**ES** · En el bisglicinato de zinc, el zinc está unido a dos moléculas de glicina. La etiqueta puede indicar por separado la cantidad de zinc elemental.

**EN** · In zinc bisglycinate, zinc is bound to two glycine molecules. The label may list the amount of elemental zinc separately.

[Fuente de la cantidad](https://webprod.hc-sc.gc.ca/nhpid-bdipsn/atReq?atid=multi_vitmin_suppl&lang=eng) · Health Canada, tabla 9, “Zinc (from non-picolinate sources)”, 19 años o más. El intervalo coincide y se refiere al zinc elemental en el marco de esa monografía. No es el peso del bisglicinato ni una meta diaria. Revisar las notas 1, 6 y 7.

Marcos ☐ Aprobar texto ☐ Pedir cambios ☐ Mantener en espera

## Apéndice interno · Transcripción literal de C55

Solo para revisión profesional. Se reproducen los campos `what` y `dose.text` incluso si se propone sustituir su redacción. No integrar esta tabla como texto de pantalla.

| ID | Idioma | Descripción actual | Cantidad oculta actual |
|---|---|---|---|
| whey-protein | ES | Proteína que sale del suero, el líquido que queda cuando la leche se separa al hacer queso. Se vende sobre todo en polvo. | Adultos: según la fuente, se han usado hasta 30 gramos al día por hasta 6 meses. |
| whey-protein | EN | Protein taken from whey, the liquid left when milk separates during cheese making. It is sold mostly as a powder. | Adults: according to the source, studies have used up to 30 grams a day for up to 6 months. |
| horse-chestnut | ES | Semilla del castaño de Indias (Aesculus hippocastanum). Contiene escina, un compuesto que se usa en extractos. | Adultos: de 0.3 a 5 g de semilla seca al día, o de 50 a 150 mg de escina, según la fuente. |
| horse-chestnut | EN | Seed of the horse chestnut tree (Aesculus hippocastanum). It contains aescin, a compound used in extracts. | Adults: 0.3 to 5 g of dried seed a day, or 50 to 150 mg of aescin, per the source. |
| moringa-leaf | ES | Hoja de Moringa oleifera, el árbol conocido como árbol del rábano picante o «drumstick». Se vende en cápsulas o en polvo. | Según la etiqueta del fabricante: 2 cápsulas al día (traen 800 mg de moringa). |
| moringa-leaf | EN | Leaf of Moringa oleifera, the tree known as the drumstick tree. It is sold in capsules or as a powder. | Per the manufacturer's label: 2 capsules a day (they hold 800 mg of moringa). |
| bentonite-clay | ES | Arcilla de origen volcánico que se usa como suplemento en polvo o líquido. Se ha usado para limpiar el cuerpo, pero eso es un uso popular, no probado. | La fuente no da una cantidad segura; si la usas, sigue la etiqueta y consulta con tu médico. |
| bentonite-clay | EN | Clay of volcanic origin used as a powder or liquid supplement. It has been used to detoxify the body, but that is a popular use, not a proven one. | The source gives no safe amount; if you use it, follow the label and talk with your doctor. |
| calcium-ascorbate | ES | Vitamina C unida al calcio. Es una sal menos ácida que el ácido ascórbico y por eso se vende como vitamina C «tamponada» o suave para el estómago. | Adultos de 19 años o más: según la fuente, hasta 2,000 mg de vitamina C y hasta 1,500 mg de calcio en total al día en productos de salud natural. |
| calcium-ascorbate | EN | Vitamin C bound to calcium. It is a less acidic salt than ascorbic acid, so it is sold as «buffered» vitamin C that is gentler on the stomach. | Adults 19 and older: according to the source, up to 2,000 mg of vitamin C and up to 1,500 mg of calcium in total per day in natural health products. |
| zinc-bisglycinate | ES | Zinc unido a dos moléculas de glicina, un aminoácido. Health Canada lo acepta como fuente de zinc. | Adultos de 19 años o más: según la fuente, de 0.7 a 50 mg de zinc elemental al día de fuentes que no son picolinato. |
| zinc-bisglycinate | EN | Zinc bound to two molecules of glycine, an amino acid. Health Canada accepts it as a source of zinc. | Adults 19 and older: according to the source, 0.7 to 50 mg of elemental zinc per day from sources other than picolinate. |

## Control de fuentes

Consulta del 16-dic. SHA-256 de las respuestas recibidas para las fuentes de cantidad. El PDF de moringa se leyó visualmente. Las páginas dinámicas pueden cambiar.

- [https://medlineplus.gov/druginfo/natural/833.html](https://medlineplus.gov/druginfo/natural/833.html) · HTTP 200 · `c5056c64975c994eb56e238cf23950035a23558abdf915035c4d0945d4973fc8`
- [https://webprod.hc-sc.gc.ca/nhpid-bdipsn/atReq?atid=horse.chestnut2&lang=eng](https://webprod.hc-sc.gc.ca/nhpid-bdipsn/atReq?atid=horse.chestnut2&lang=eng) · HTTP 200 · `9c9c93be843627ec6ab506749639f1c69fa9905d6c623d649c0b623f92e08e30`
- [https://api.ods.od.nih.gov/dsld/s3/pdf/313858.pdf](https://api.ods.od.nih.gov/dsld/s3/pdf/313858.pdf) · HTTP 200 · `efb8fb93a3f1ccb834050eed3aff5d73d137c51a9855ae7fe94e7ae5cb735301`
- [https://pmc.ncbi.nlm.nih.gov/articles/PMC5632318/](https://pmc.ncbi.nlm.nih.gov/articles/PMC5632318/) · HTTP 200 · `d57bc056b1f5fc74f9415a6de5e021db2cff529ddcfdca7e027beaae888b0f7f`
- [https://webprod.hc-sc.gc.ca/nhpid-bdipsn/atReq?atid=multi_vitmin_suppl&lang=eng](https://webprod.hc-sc.gc.ca/nhpid-bdipsn/atReq?atid=multi_vitmin_suppl&lang=eng) · HTTP 200 · `0a5e44159a35c354b4f947f4540df2fa591772655949319867ae9e7ec3214394`
