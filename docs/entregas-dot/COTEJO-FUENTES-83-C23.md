# Cotejo exacto 87 → 83 · 10 dic. 2026

Comparé los 87 IDs de `COTEJO-FUENTES-ALIMENTOS-87.md` (blob 28742ed70363110dd9486e2f88141d98c4ba6a53) con los 83 del documento `docs/FUENTES-ALIMENTOS-PENDIENTES-2026-12-10.md` (blob `161d48e431d3967447fc06b133b961b9a540c153`) recuperado del bundle C23, SHA-256 `5ffe2a497989c2e079c7ee2bf0ca68bca592c62365455d01bff1fff83afe7a1a`, cabeza `6c51f0420afa1c98b4b53c62ee9a77703c3553e3`. El conjunto de 83 coincide exactamente tras excluir estas cuatro filas, sin IDs nuevos o sustituidos.

| ID | Asignación C23 | Límite |
|---|---|---|
| `b-salchicha` | [USDA FDC 172968](https://fdc.nal.usda.gov/food-details/172968/nutrients) | Frankfurter de carne; no generalizar a otras formulaciones |
| `la-guacamole` | [USDA FDC 2709307](https://fdc.nal.usda.gov/food-details/2709307/nutrients) | Guacamole sin especificar; no representa una receta dominicana fija |
| `b-galletas-dulces` | [USDA FDC 174950](https://fdc.nal.usda.gov/food-details/174950/nutrients) | Galletas comerciales de mantequilla enriquecidas; no equivale a cualquier galleta María |
| `do-pollo-frito` | [USDA FDC 171449](https://fdc.nal.usda.gov/food-details/171449/nutrients) | Pollo con piel frito con harina; no representa cualquier preparación casera |

## Primeras siete fuentes de preparación, no de macros actuales

Fuente primaria: [Recetario INABIE 2024, copia oficial archivada](https://comunidad.comprasdominicana.gob.do/Public/Archive/RetrieveFile/Index?DocUniqueIdentifier=&DocumentId=11883685&InCommunity=False&InPaymentGateway=False). Verificada la identificación de la preparación institucional. Esta evidencia no valida la porción ni los valores ya guardados en Come Feliz. Activos pendientes de cuantificación por ingredientes y rendimiento; no se declara dato nutricional definitivo ni se modificó el catálogo.

| ID | Página del recetario | Estado |
|---|---:|---|
| `do-locrio-pollo` | [52 (impresa)](https://comunidad.comprasdominicana.gob.do/Public/Archive/RetrieveFile/Index?DocUniqueIdentifier=&DocumentId=11883685&InCommunity=False&InPaymentGateway=False#page=49) | Receta institucional identificada; validación cuantitativa pendiente |
| `do-habichuelas-blancas` | [65 (impresa)](https://comunidad.comprasdominicana.gob.do/Public/Archive/RetrieveFile/Index?DocUniqueIdentifier=&DocumentId=11883685&InCommunity=False&InPaymentGateway=False#page=62) | Receta institucional identificada; validación cuantitativa pendiente |
| `do-habichuelas-rojas` | [67 (impresa)](https://comunidad.comprasdominicana.gob.do/Public/Archive/RetrieveFile/Index?DocUniqueIdentifier=&DocumentId=11883685&InCommunity=False&InPaymentGateway=False#page=64) | Receta institucional identificada; validación cuantitativa pendiente |
| `do-habichuelas-negras` | [68 (impresa)](https://comunidad.comprasdominicana.gob.do/Public/Archive/RetrieveFile/Index?DocUniqueIdentifier=&DocumentId=11883685&InCommunity=False&InPaymentGateway=False#page=65) | Receta institucional identificada; validación cuantitativa pendiente |
| `do-moro-guandules` | [45 (impresa)](https://comunidad.comprasdominicana.gob.do/Public/Archive/RetrieveFile/Index?DocUniqueIdentifier=&DocumentId=11883685&InCommunity=False&InPaymentGateway=False#page=42) | Receta institucional identificada; validación cuantitativa pendiente |
| `do-moro-habichuelas-rojas` | [47 (impresa)](https://comunidad.comprasdominicana.gob.do/Public/Archive/RetrieveFile/Index?DocUniqueIdentifier=&DocumentId=11883685&InCommunity=False&InPaymentGateway=False#page=44) | Receta institucional identificada; validación cuantitativa pendiente |
| `do-mangu` | [81 (impresa)](https://comunidad.comprasdominicana.gob.do/Public/Archive/RetrieveFile/Index?DocUniqueIdentifier=&DocumentId=11874627&InCommunity=False&InPaymentGateway=False#page=78) | Receta institucional de plátano verde; grasa y rendimiento por verificar |

Los otros 76 IDs continúan pendientes de cotejo por preparación exacta. Ejemplo: la receta de guandules secos guisados no valida una variante con coco; no se atribuye por parecido.

## Cotejo USDA de ocho fichas adicionales, sin validar los macros

Se inspeccionó el [archivo oficial FNDDS 2021–2023](https://www.ars.usda.gov/ARSUserFiles/80400530/apps/2021-2023%20FNDDS%20At%20A%20Glance%20-%20Foods%20and%20Beverages.xlsx) (SHA-256 `ae7e41d348ff0c9d63199c12746c9dfa8ee1444ce2efb32b824ae191814d7d15`). Dos entradas coinciden con la categoría de preparación (arroz con aceite y granola genérica); seis quedan con comparadores incompletos o descartados. Las ocho siguen pendientes de comprobar sus valores en la app. No se asignó ninguna cifra por parecido.

| ID | Fuente comprobada | Qué falta |
|---|---|---|
| `do-arroz-blanco` | FNDDS **56205002**, fila 3024; [FDC 2708404](https://fdc.nal.usda.gov/food-details/2708404/nutrients): arroz blanco cocido con aceite | Coincide la preparación genérica. Tipo/cantidad de aceite y rendimiento de la receta local sin validar. 56205007 solo es un comparador de grasa añadida no especificada. |
| `dr-chocolate-caliente` | FNDDS 11512010 / 11512020, filas 93–94; [FDC 2705473](https://fdc.nal.usda.gov/food-details/2705473/nutrients) para 11512010 | Preparaciones con leche, no con agua; confirmar leche exacta, cacao y azúcar. |
| `dr-jugo-chinola` | FNDDS 64121000 y 64213010, filas 3948 y 3968 | Jugo puro y néctar son comparadores, no prueban la dilución ni el azúcar del jugo casero. |
| `do-yautia-hervida` | FNDDS 71962040 fila 4187; [tabla USDA anterior](https://www.ars.usda.gov/ARSUserFiles/80400530/pdf/0910/FNDDS3%20-%20Foods%20Eligible%20for%20sodium%20adjustment.pdf#page=97) 71950010 | La primera agrupa tubérculos; la segunda solo dice yautía cocida, sin demostrar hervido. No sustituir por cruda. |
| `b-lomo-cerdo` | [Tabla oficial USDA de cerdo](https://www.ars.usda.gov/ARSUserFiles/80400525/Data/Pork/Pork1-1.pdf#page=11), NDB 10065 / 10069 | Confirmar corte, grasa visible y método antes de elegir; no tratar ambos perfiles como equivalentes. |
| `b-granola` | FNDDS 57227000, fila 3081; [FDC 2708461](https://fdc.nal.usda.gov/food-details/2708461/nutrients): cereal granola | Coincide como cereal genérico, no como barrita ni muesli de otra fórmula. Falta validar la composición aplicable. |
| `do-guineitos-hervidos` | FNDDS 71900100, fila 4178 | «Guineo verde» solo figura como denominación alternativa para plátano cocido sin grasa; no acredita especie ni que sea hervido. |
| `dr-cafe-azucar` | FNDDS filas 5076 / 5086, descartadas | Instantáneo preendulzado o de máquina no equivale a greca/espresso con azúcar medida. |

## Ampliación: asopao y dos comparadores regionales

| ID | Evidencia verificada | Decisión |
|---|---|---|
| `do-asopao-pollo` | [INABIE, recetario Jornada Escolar Extendida 2018–2019, §3.12](https://inabie.gob.do/transparencia/index.php/publicaciones-oficiales/category/839-pliego-de-condiciones-especificas-sus-anexos-y-enmiendas?download=2712%3Aenm1-recetas-de-los-mens-de-jornada-escolar-extendida-ao-escolar-2018-2019#page=31). Receta explícita con muslo comestible, arroz, vegetales y rendimiento volumétrico. [FAO–INABIE](https://www.fao.org/republica-dominicana/noticias/detail/Cocina-saludable-con-sabrosura-para-estudiantes/es) confirma la preparación, no sus macros. | Fuente de preparación institucional localizada. Falta pesar el rendimiento cocido y confirmar la receta de la ficha. El enlace directo 2022–2023 devolvió 404; no se usó su ración. |
| `la-papa-huancaina` | INS Perú, [SE74 estrato A](https://tablasperuanas.ins.gob.pe/node/2056) y [estrato E](https://tablasperuanas.ins.gob.pe/node/2060): 118 y 114 kcal; grasa 4,0 y 3,7 g. El blob auditado `472a75548c555160dce3d164205752516aaac0b0` indica 170 kcal y 9,5 g por 100 g. | Comparador, no sustituto. Confirmar cantidad de salsa y si incluye guarnición antes de corregir. |
| `la-ceviche` | INS Perú, [SE25 estrato A](https://tablasperuanas.ins.gob.pe/node/1945) y [estrato E](https://tablasperuanas.ins.gob.pe/node/1949): 7,3 y 8,2 g de proteína; 13,0 y 11,4 g de carbohidratos totales. Blob auditado: 15 y 4,5 g por 100 g. El A coincide en 90 kcal, no en macros. | Confirmar si la ficha es solo pescado marinado o el plato con guarnición. No intercambiar carbohidratos totales y disponibles. |

Control: 8 preparaciones institucionales identificadas, 2 coincidencias genéricas y 73 sin fuente de preparación aceptada. Las cifras, porciones y rendimientos de las 83 fichas siguen sin validación completa. Ningún cambio al catálogo.

### Comparador adicional: pollo guisado

- `do-pollo-guisado`: [INABIE, recetario escolar, §4.3, muslo de pollo al caldero](https://inabie.gob.do/transparencia/index.php/publicaciones-oficiales/category/839-pliego-de-condiciones-especificas-sus-anexos-y-enmiendas?download=2712%3Aenm1-recetas-de-los-mens-de-jornada-escolar-extendida-ao-escolar-2018-2019#page=35). Registra una variante institucional de muslo sin piel, con aceite y cocción al caldero. No acredita que la ficha genérica sea de muslo sin piel ni la proporción de carne y salsa de la porción. Conservar como comparador, sin asignar macros ni descontar del conteo de 73 pendientes.

## Cotejo de los 17 IDs latinoamericanos (sin guacamole)

Estas referencias son candidatos del cotejo documental, no equivalencias aceptadas ni valores para importar. Conservar la distinción por método e ingredientes. En esta revisión de coordinación el navegador no abrió las fichas interactivas FDC indicadas; se conservan como referencias para revalidación directa.

| ID | Referencia o hueco | Condición para usarla |
|---|---|---|
| `la-pupusa-queso` | [FDC 2708608](https://fdc.nal.usda.gov/food-details/2708608/nutrients) | Verificar relleno solo de queso y peso comestible. |
| `la-quesadilla` | [FDC 2708591](https://fdc.nal.usda.gov/food-details/2708591/nutrients) | Confirmar tortilla de harina, queso y grasa. |
| `la-pozole` | [FDC 2707129](https://fdc.nal.usda.gov/food-details/2707129/nutrients) | Genérico; confirmar carne y guarniciones. |
| `la-arroz-con-gandules` | [FDC 168066](https://fdc.nal.usda.gov/food-details/168066/nutrients) | Comparador de restaurante; confirmar receta boricua. |
| `la-empanada-carne` | [FDC 2708711](https://fdc.nal.usda.gov/food-details/2708711/nutrients) | No demuestra horneado ni relleno argentino. |
| `la-burrito` | [FDC 173277](https://fdc.nal.usda.gov/food-details/173277/nutrients) | Comparador comercial; revisar frijol, res, tortilla y extras. |
| `la-taco-pollo` | [FDC 2708527](https://fdc.nal.usda.gov/food-details/2708527/nutrients) | Confirmar harina, frijoles y queso; no usar para un taco simple. |
| `la-tamal` | [FDC 2708574](https://fdc.nal.usda.gov/food-details/2708574/nutrients), [2708572](https://fdc.nal.usda.gov/food-details/2708572/nutrients) | Separar sin carne de cerdo; no extender a otros rellenos. |
| `la-flan` | [FDC 169621](https://fdc.nal.usda.gov/food-details/169621/nutrients) | Mezcla preparada, no flan casero de caramelo. |
| `la-arepa-queso` | [FDC 168070](https://fdc.nal.usda.gov/food-details/168070/nutrients) | Comparador para la base; verificar queso, masa y rendimiento aparte. |
| `la-frijoles-refritos` | [Receta oficial Nutrition.gov](https://www.nutrition.gov/recipes/refried-beans) | Variante con pintos y aceite de oliva; no confirma manteca, enlatado ni porción de la ficha. |
| `la-gallo-pinto` | [FDC 2708994](https://fdc.nal.usda.gov/food-details/2708994/nutrients) | No atribuir arroz con frijoles sin confirmar sofrito y grasa. |
| `la-tres-leches` | [Louisiana Egg Commission](https://laeggs.com/recipes/tres-leches-cake/) | Receta específica; confirmar peso cocido y cobertura de la ficha. |
| `la-ceviche`, `la-papa-huancaina` | Comparadores INS ya documentados arriba. | Mantener diferencias, no sobrescribir. |
| `la-taco-pastor`, `la-mofongo-camarones` | Sin fuente primaria integral equivalente localizada. | Requieren receta pesada, preparación y rendimiento. |

El conteo de 73 sin fuente aceptada no cambia con este bloque; ningún cambio al catálogo ni a los macros.


## Adenda del 12 de diciembre: cuatro preparaciones documentadas

Estas referencias mejoran el cotejo de preparación. Ninguna acredita el peso servido ni los macros de la ficha. No cambian el conteo de fuentes aceptadas ni los valores del catálogo.

| ID | Fuente de la preparación | Qué coincide y qué falta |
|---|---|---|
| `do-res-guisada` | [Receta dominicana de carne de res guisada](https://www.cocinadominicana.com/carne-res-guisada) | Res dorada y guisada con verduras y tomate; 2 lb de res y seis raciones sin peso final. Faltan corte, grasa visible y peso de carne y salsa tras la cocción. No valida 150/220 g. Excluir guarniciones. |
| `do-carne-molida` | [Picadillo dominicano de carne molida](https://micocinadominicana.com/picadillo-carne-molida/) | 454 g de res cruda, sofrito, tomate y aceitunas; sin papas. Faltan porcentaje magro, grasa descartada y rendimiento cocido. No valida 115 g por media taza ni 225 g por taza. |
| `la-taco-pastor` | [Boletín técnico SADER Jalisco, septiembre de 2014, p. 2](https://sader.jalisco.gob.mx/sites/sader.jalisco.gob.mx/files/boletin_tecnico_colec._septiembre_2014.pdf#page=2) | Cerdo adobado, piña y tortillas de maíz; la versión doméstica se hace al comal, no en trompo. Faltan los pesos de tortilla, carga cocida y adobo/toppings. No valida 80 g por taco. |
| `la-empanada-carne` | [Empanadas de carne, Cocineros Argentinos](https://cocinerosargentinos.com/recetas/carne/empanadas-de-carne-1) | Variante argentina horneada con carne, papa y huevo. Faltan el peso de tapa, carga, piezas y rendimiento tras hornear. No representa todas las variantes ni valida 90 g por pieza. |
