# Fuentes y citas del borrador

Son las URLs guardadas en el catálogo vigente de `e6afdec242768716d3714ae90ee2314f1d277e5b`, para los siete registros modelados. No se cambian por otra fuente, por una marca ni por una URL supuestamente equivalente. Que una fuente responda no certifica su calidad ni la vigencia de una conclusión científica.

El 28 de noviembre se hicieron 13 GET de lectura, sin cuenta, cookies, formularios ni escritura externa. Resultado: 11 HTTP 200, un HTTP 203 limitado de PubMed y un error 503 de Health Canada. El registro guarda hora, URL final, tipo, tamaño y SHA de los bytes. El chequeo de acceso no equivale a lectura clínica. Además se leyó específicamente el párrafo actual de Whey sobre embarazo/lactancia con extracción literal de HTML; no se tradujo como copy nuevo ni se emitió una recomendación.

| # | Ficha | Cita guardada | Procedencia | Acceso 28 nov |
|---|---|---|---|---|
| 1 | `vitamin-d` | [MedlinePlus: Vitamin D](https://medlineplus.gov/ency/article/002405.htm) | Documento de referencia | 200 |
| 2 | `vitamin-d` | [Health Canada: monografía de vitamina D (concentración alta)](https://webprod.hc-sc.gc.ca/nhpid-bdipsn/atReq?atid=vitamin.d.hd&lang=eng) | Documento de referencia | HTTP Error 503: Service Unavailable |
| 3 | `vitamin-d` | [Etiqueta del fabricante](https://www.bulksupplements.com/products/vitamin-d3-softgels) | Etiqueta de fabricante | 200 |
| 4 | `whey-protein` | [MedlinePlus: Whey Protein](https://medlineplus.gov/druginfo/natural/833.html) | Documento de referencia | 200 |
| 5 | `whey-protein` | [Etiqueta del fabricante](https://www.bulksupplements.com/products/whey-protein-powder-isolate-90-percent-clean) | Etiqueta de fabricante | 200 |
| 6 | `shatavari` | [Etiqueta del fabricante](https://api.ods.od.nih.gov/dsld/s3/pdf/243652.pdf) | Etiqueta de fabricante | 200 |
| 7 | `b-complex` | [MedlinePlus: Vitamins](https://medlineplus.gov/ency/article/002399.htm) | Documento de referencia | 200 |
| 8 | `phytoceramides` | [Dietary supplements for skin moisturizing: systematic review and meta-analysis (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9201759/) | Publicación indexada | 200 |
| 9 | `phytoceramides` | [Potential applications of phyto-derived ceramides for the epidermal barrier (PubMed)](https://pubmed.ncbi.nlm.nih.gov/28407621/) | Publicación indexada | 203 |
| 10 | `spirulina` | [MedlinePlus: Blue-Green Algae](https://medlineplus.gov/druginfo/natural/923.html) | Documento de referencia | 200 |
| 11 | `spirulina` | [Etiqueta del fabricante](https://www.bulksupplements.com/products/spirulina-capsules) | Etiqueta de fabricante | 200 |
| 12 | `valerian` | [NCCIH: Valerian: Usefulness and Safety](https://www.nccih.nih.gov/health/valerian) | Documento de referencia | 200 |
| 13 | `valerian` | [Etiqueta del fabricante](https://www.bulksupplements.com/products/valerian-root-pills) | Etiqueta de fabricante | 200 |

- **MedlinePlus/NCCIH:** revisar población, indicación y limitaciones de cada página; una escala del catálogo no sustituye el vocabulario de la fuente.
- **Health Canada:** la monografía de concentración alta tiene un alcance distinto de la referencia poblacional; el GET actual falla. Conservar el límite de acceso y facilitar su lectura al profesional, sin afirmar validación actual aquí.
- **NIH/DSLD 243652:** es una etiqueta de fabricante. El hecho de alojarse en un servidor NIH no la convierte en recomendación oficial. La lectura óptica corregida del 27 nov confirmó polvo de raíz; no se afirma una lectura óptica nueva hoy ni se reutiliza su marca como arte.
- **PMC/PubMed:** son vías de acceso a publicaciones, no avales institucionales. PubMed devolvió203 con contenido limitado; no se afirma lectura del artículo en esta compilación. No se rellenan cantidades ausentes desde los estudios.
- **Páginas de fabricantes:** permiten rastrear origen comercial y presentación. No son avales ni recomendaciones de producto, y no sustituyen `dose.source` cuando el registro cita otra fuente. Las marcas permanecen en la URL de trazabilidad, no se proponen para la interfaz.

Evidencia: [acceso actual](fuentes/acceso-citas-2026-11-28.json), [párrafoWhey leído](fuentes/whey-precaucion-fuente-actual.json), [objetos completos](fuentes/siete-fichas-catalogo.json). La evidencia anterior del 27 nov y sus rectificaciones permanecen en sus archivos originales; sus SHA figuran en [manifiesto de reportes](fuentes/manifiesto-reportes-y-guias.json).
