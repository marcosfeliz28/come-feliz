# Fichas «en revisión» (p122 / L2-11) — borrador de verificación

Aviso de alcance: las «6 fichas en revisión» del repo NO son 6 productos de whey. Son 6 entradas de suplementos con `inReview: true` (whey-protein, horse-chestnut, moringa-leaf, bentonite-clay, calcium-ascorbate, zinc-bisglycinate). El formato del repo es JSON (`src/data/supplements/batch-NN.json`); no existen campos marca/porción/proteína/calorías, solo `dose` (con `source`) y `sources`. Se verificó cada `dose.text` contra su fuente. `checkedAt` queda en blanco (null) en todas; `inReview` y `reviewed` NO se tocan: solo Marcos los cambia tras su sí. Marcos es coach, no médico ni nutricionista.

## 1. whey-protein (batch-01.json)
| Campo | Valor en el repo | Fuente URL | Estado |
|---|---|---|---|
| dose.text | hasta 30 g al día por hasta 6 meses | https://medlineplus.gov/druginfo/natural/833.html | VERIFICADO (la página dice «hasta 30 gramos por vía oral diariamente por hasta 6 meses») |
| Efectos / interacciones / alergia a leche | gases, náuseas, acné, etc.; levodopa, antibióticos, bisfosfonatos | misma | VERIFICADO |
| Fuente fabricante (bulksupplements.com, aislado 90%) | marca/porción/proteína/calorías/ingredientes | https://www.bulksupplements.com/products/whey-protein-powder-isolate-90-percent-clean | NO VERIFICADO (HTTP 429; reintento no hecho en esa URL) |
| OTRA MARCA, solo referencia (no es la marca de la ficha): Myprotein Impact Whey Isolate, vainilla 900 g | porción 30 g; proteína 25 g; 108 kcal; ingredientes: aislado de proteína de suero (leche) 96%, lecitina de soya y girasol, saborizante, sucralosa; alérgenos: leche y soya | https://www.myprotein.com/sports-nutrition/impact-whey-isolate/10530911.html | VERIFICADO para ESA marca; no sustituye la fuente de la ficha |
| howToTake «con un vaso de agua» (fabricante) | — | misma | NO VERIFICADO |
| checkedAt | (vacío) | | — |

## 2. horse-chestnut (batch-05.json)
| dose.text | 0.3–5 g semilla seca/día o 50–150 mg de escina | https://webprod.hc-sc.gc.ca/nhpid-bdipsn/atReq?atid=horse.chestnut2&lang=eng | NO VERIFICADO (Health Canada: ECONNREFUSED en 2 intentos; web.archive.org bloqueado por la herramienta) |
| Fuente alterna | extracto con 50 mg de glucósidos triterpénicos (como escina) dos veces al día en adultos; no para menores de 18; documento marcado como reemplazado | https://www.ema.europa.eu/en/documents/herbal-monograph/final-community-herbal-monograph-aesculus-hippocastanum-l-semen_en.pdf | PARCIAL (100 mg/día cae dentro de 50–150 mg; no confirma 0.3–5 g de semilla; solo resultado de búsqueda, página no abierta). No se encontró MedlinePlus/NCCIH/NIH ODS para esta planta. La ficha sigue NO VERIFICADA |
| checkedAt | (vacío) | | — |

## 3. moringa-leaf (batch-09.json)
| Marca / producto | NOW Foods, «Moringa Leaf» (Organic, Moringa oleifera hoja), 90 cápsulas vegetales, código 4020 | https://api.ods.od.nih.gov/dsld/s3/pdf/313858.pdf (imagen de etiqueta) | VERIFICADO |
| Porción | 2 cápsulas vegetales; 45 porciones por envase | misma | VERIFICADO |
| Cantidad | 800 mg de moringa orgánica (hoja) por porción; VD no establecido | misma | VERIFICADO (coincide con dose.text) |
| Uso sugerido | 2 cápsulas al día | misma | VERIFICADO |
| Otros ingredientes | polisacárido vegetal (cápsula), inulina orgánica en polvo, dióxido de silicio | misma | VERIFICADO |
| Alérgenos | Sin trigo, gluten, soya, leche, huevo, pescado, mariscos, nueces ni sésamo; producido en instalación GMP que procesa otros ingredientes con esos alérgenos | misma | VERIFICADO |
| Aviso en etiqueta | Solo adultos; no tomar si embarazada o lactando; consultar al médico si toma medicación | misma | VERIFICADO |
| Calorías | no figuran en la etiqueta | | NO VERIFICADO (no aplica/no mostrado) |
| checkedAt | (vacío) | | — |

## 4. bentonite-clay (batch-10.json)
| dose.kind none | «la fuente no da una cantidad segura» | https://pmc.ncbi.nlm.nih.gov/articles/PMC5632318/ | VERIFICADO (el artículo no da dosis recomendada ni segura; solo cita un ensayo en SII de 3 g, 3 veces al día por 8 semanas, sin presentarlo como guía; advierte de efectos con dosis altas y un caso de hipopotasemia infantil) |
| checkedAt | (vacío) | | — |

## 5. calcium-ascorbate (batch-10.json)
| dose.text | adultos 19+: hasta 2,000 mg vit. C y 1,500 mg calcio totales/día | https://webprod.hc-sc.gc.ca/nhpid-bdipsn/atReq?atid=multi_vitmin_suppl&lang=eng | NO VERIFICADO (Health Canada ECONNREFUSED, archive bloqueado) |
| 2.ª fuente | MedlinePlus: Vitamin C | https://medlineplus.gov/ency/article/002404.htm | PARCIAL: «más de 2,000 mg/día no se recomienda» (coincide con 2,000 mg de vitamina C). El tope de 1,500 mg de calcio NO se verificó en ninguna fuente |
| checkedAt | (vacío) | | — |

## 6. zinc-bisglycinate (batch-10.json)
| dose.text | adultos 19+: 0.7–50 mg de zinc elemental/día, fuentes que no son picolinato | https://webprod.hc-sc.gc.ca/nhpid-bdipsn/atReq?atid=multi_vitmin_suppl&lang=eng | NO VERIFICADO (misma causa) |
| 2.ª fuente | MedlinePlus: Zinc in diet | https://medlineplus.gov/ency/article/002416.htm | NO VERIFICADO: solo da RDA (11 mg hombres, 8 mg mujeres adultos), sin tope; no respalda 0.7–50 mg |
| checkedAt | (vacío) | | — |

## Resumen (actualizado)
Verificadas: whey-protein (dosis), moringa-leaf, bentonite-clay. Parciales: calcium-ascorbate (solo vitamina C 2,000 mg), horse-chestnut (solo escina vía EMA, sin abrir). Sin verificar: zinc-bisglycinate y el calcio; Health Canada inaccesible (2 intentos) y web.archive.org bloqueado. Quien tenga acceso a Health Canada debe comparar esas 3 cifras. No se inventaron fechas, precios, reseñas ni sellos.
