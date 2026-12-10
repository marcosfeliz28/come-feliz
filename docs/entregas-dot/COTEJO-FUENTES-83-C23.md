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
