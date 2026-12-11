# Come Feliz · Piloto cuantitativo de seis alimentos
11 de diciembre de 2026 · Revisión privada · No importar al catálogo

Se auditó la composición por 100 g comestibles y la procedencia del peso de porción. Solo cuatro formulaciones **del modelo de USDA** tenían ingredientes en gramos y merma/masa final calculable. Dos de esas cuatro coinciden por descripción con la categoría de la ficha; las otras dos son comparadores. **Ninguna de las seis valida la receta local, la porción de la app ni autoriza sobrescribir valores.**

## 1. Reproducción independiente de USDA FNDDS 2021–2023

El [método de USDA §3, ajuste de humedad y retención](https://www.ars.usda.gov/ARSUserFiles/80400530/pdf/fndds/2021_2023_FNDDS_Doc.pdf#page=19) aplica la variación de humedad una vez a la mezcla y registra la grasa retenida en los ingredientes. Los factores de retención documentados son para vitaminas, minerales y alcohol, no se aplicaron a kcal, proteína, carbohidratos, grasa, azúcar o fibra. Para estos seis componentes: peso modelo = suma de gramos comestibles × (1 + cambio de humedad/100); valor por 100 g = suma de (gramos de cada ingrediente × valor del ingrediente por 100 g) ÷ peso modelo. La fórmula cancela los factores de 100. **El peso modelo no es un peso local medido ni el peso de una taza.**

| ID y alcance | Ingredientes en g (códigos sin ceros iniciales) | Masa final del modelo | Filas: receta / composición / porciones |
|---|---|---:|---|
| `do-arroz-blanco` · coincidencia de categoría | 158 arroz largo blanco enriquecido ya cocido (20045); 4.667 aceite vegetal sin tipo (82101000); 1.002 sal (2047) | 163.669 g, humedad 0 % | 10458–10460 / 3023 / 12381–12382 |
| `b-granola` · coincidencia de categoría | 65 avena seca (8120); 18 azúcar (19335); 0.4 sal (2047); 6 aceite de canola (4582); 5 pasas (9298); 5 almendras tostadas sin sal (12063) | 99.4 g, humedad 0 % | 10733–10738 / 3080 / 12540–12542 |
| `dr-chocolate-caliente` · comparador específico | 244 leche 2 % con vitaminas A y D (1079); 56 sirope de chocolate Nestlé (19924). No es cacao en polvo con azúcar. | 300 g, humedad 0 % | 198–199 / 92 / 390–392 |
| `la-flan` · comparador específico | 300 huevo (1123); 300 azúcar (19335); 378 leche evaporada (1096); 355.5 agua (14411); 3 sal (2047). FNDDS no separa la cantidad de caramelo recuperado del molde. | 1202.85 g, 1336.5 g iniciales × 0.90 | 642–646 / 302 / 972–974 |

**Resultados por 100 g:** kcal; proteína, carbohidratos totales, grasa, azúcares totales y fibra en g. El perfil publicado es el patrón de QA, no la fuente del cálculo del plato. El único ingrediente recursivo del cálculo es el aceite vegetal genérico, con perfil separado FNDDS 82101000, fila 4799.

| ID | Reconstrucción de ingredientes (4 decimales) | USDA publicado | Come Feliz (blob histórico, en el mismo orden; — = no informado) |
|---|---|---|---|
| `do-arroz-blanco` | 151.1606 / 2.5968 / 27.1943 / 3.1218 / 0.0483 / 0.3861 | 151 / 2.60 / 27.19 / 3.12 / 0.05 / 0.4 | 145 / 2.6 / 28 / 2.5 / — / 0.4 |
| `b-granola` | 419.8994 / 9.8194 / 67.3536 / 13.0132 / 22.2430 / 7.3793 | 420 / 9.82 / 67.35 / 13.01 / 22.24 / 7.4 | 460 / 10 / 64 / 18.5 / — / 6 |
| `dr-chocolate-caliente` | 90.8800 / 2.7328 / 16.5312 / 1.5453 / 15.1772 / 0.0000 | 91 / 2.73 / 16.53 / 1.54 / 15.18 / 0 | 95 / 3.3 / 13 / 3.5 / 11 / — |
| `la-flan` | 177.7878 / 5.2327 / 28.2355 / 4.9397 / 28.0959 / 0.0000 | 178 / 5.23 / 28.24 / 4.94 / 28.1 / 0 | 210 / 6 / 31 / 6.8 / 30 / — |

**QA**: 24 cotejos completos, sin pesos o nutrientes ausentes en los cuatro modelos. Diferencia máxima con USDA: 0.2122 kcal/100 g y 0.0207 g/100 g. Umbral de trabajo previo a importación: ±0.5 kcal y ±0.05 g para reconciliación de fuente, no para similitud entre recetas. Los 24 cotejos pasan. La grasa de chocolate reconstruida es 1.5453 frente a 1.54 y se conserva el resultado de ambas fuentes, sin forzar redondeo. El modelo de arroz suma 163.669 g, mientras USDA publica por separado 163 g/taza y la app indica 158 g; no usar los 158 g del ingrediente puro como taza de la mezcla. Granola USDA: 110 g/taza y 30 g por paquete individual; la app dice 60 g por 1/2 taza. Chocolate USDA: 248 g/taza y 31 g/oz líquida, app 240 g/taza. Flan USDA: 260 g/taza y 130 g en cantidad no especificada; esto no valida los 120 g de “1 porción”.

## 2. Casos retenidos y dato exacto para liberar

| ID | Resultado y siguiente evidencia |
|---|---|
| `do-arroz-blanco` | [INABIE §3.1 p. 20](https://inabie.gob.do/transparencia/index.php/publicaciones-oficiales/category/839-pliego-de-condiciones-especificas-sus-anexos-y-enmiendas?download=2712%3Aenm1-recetas-de-los-mens-de-jornada-escolar-extendida-ao-escolar-2018-2019#page=20) indica 1 lb de arroz y 0.52 oz de aceite, pero solo 4.5 tazas terminadas. Falta pesar el lote de arroz cocido comestible excluyendo concón y aceite dejado en el caldero; confirmar arroz y aceite utilizados. No multiplicar esas tazas por el peso USDA de otra preparación. |
| `b-granola` | Elegir si la ficha representa la formulación USDA con pasas/almendra, marca y SKU con panel, o una receta local. Si es local, pesar el lote después de tostar, enfriar y añadir inclusiones; pesar también las tazas de servicio sin compactar. No extender el perfil a muesli crudo ni barritas. |
| `dr-chocolate-caliente` | Identificar leche por % graso, cacao/sirope y gramos de azúcar adicional. Pesar taza servida y el lote caliente tras evaporación. El 2 % con sirope no valida chocolate dominicano con cacao y leche entera. |
| `la-flan` | La fuente [receta de flan de caramelo de Nestlé](https://www.recetasnestle.com.do/recetas/flan-de-caramelo-con-azucarada) aporta preparación, no rendimiento local comestible. Definir leche y cobertura; pesar flan desmoldado y caramelo que se sirve o queda adherido. |
| `la-frijoles-refritos` | FNDDS 41205010, fila de ingredientes 7758, no divulga una receta; remite a 100 g de [refritos enlatados SR Legacy 172438](https://fdc.nal.usda.gov/food-details/172438/nutrients). [USDA receta escolar](https://theicn.org/cnrb/recipes-for-schools-vegetables/refried-beans/) declara rendimiento por peso, pero añade cheddar/caldo y usa algunas medidas volumétricas; no valida un refrito sin cobertura ni su método. Falta receta objetivo: pinto y estado escurrido, grasa real (tipo y gramos), extras y peso final del puré servido. No se recalculó la ficha. |
| `la-pupusa-queso` | FNDDS 58105100, fila de ingredientes 11509, remite a 100 g de [pupusa terminada de restaurante SR Legacy 167662](https://fdc.nal.usda.gov/food-details/167662/nutrients). No proporciona gramos de masa, queso y aceite. Falta pesar discos sin curtido/salsa, separar masa/relleno/aceite de plancha y pesar unidades cocidas de la receta exacta. No se recalculó la ficha. |

## 3. Fuentes reproducibles y control de cambios

- [USDA: catálogo de tablas](https://www.ars.usda.gov/northeast-area/beltsville-md-bhnrc/beltsville-human-nutrition-research-center/food-surveys-research-group/docs/fndds-download-databases), descargas 2021–2023. Filas físicas Excel, encabezado en fila 2; pestaña principal. Seis componentes por orden de código 208, 203, 205, 204, 269, 291.
- `Foods and Beverages.xlsx` · SHA-256 `ae7e41d348ff0c9d63199c12746c9dfa8ee1444ce2efb32b824ae191814d7d15`
- `FNDDS Ingredients.xlsx` · SHA-256 `0281173c2b4ecf758994d55038d3ec66c7752bade5219e796343205408557781`
- `Ingredient Nutrient Values.xlsx` · SHA-256 `aa923adcc585121990886dff7048bae3c50e66392f29e94ef9f588c7071b842b`
- `FNDDS Nutrient Values.xlsx` · SHA-256 `518ea282df6e9dc949cbcfff0e95d458ae479ce7b19244fd36e66457939ea77a`
- `Portions and Weights.xlsx` · SHA-256 `f0f34892cf4d9f1ca997344814acd9d3dfef11ce827a46abda02f46988bcf0b7`
- [Come Feliz, datos cotejados](https://github.com/marcosfeliz28/come-feliz/blob/chatgpt/entrega-total/src/data/foods-latam.ts) · blob `472a75548c555160dce3d164205752516aaac0b0`. Ningún archivo del proyecto modificado, ningún valor cargado, sin publicación.
