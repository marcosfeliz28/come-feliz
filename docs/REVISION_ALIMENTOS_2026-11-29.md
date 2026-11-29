# Revisión del catálogo de alimentos, 29 de noviembre de 2026

Rama `wt4/alimentos`. Alcance: datos de alimentos de la app (`src/data/foods-latam.ts`, `src/data/localNutrients.ts` (generado), `assets/data/generic-foods.db` con su origen en `base-nutricional/`) y los cargadores de `src/lib/`. No se tocaron los suplementos ni `src/data/exercises.json`.

## 1. Resultado en una línea

**Correcciones aplicadas: 0.** No se encontró ningún error evidente (dígito mal escrito, campos intercambiados, nombre EN ausente). Todo lo demás coincide con su fuente citada o no se puede decidir sin criterio nutricional; está en la tabla 3.

## 2. Totales revisados

| Conjunto | Alimentos | Porciones |
|---|---|---|
| Lista propia (`LOCAL_FOODS`) | 187 | 310 |
| Genéricos USDA (`generic-foods.db`, versión 5) | 13.552 | 30.927 |
| `localNutrients.ts` (generado) | 99 | n/a |
| `populares_rd_latam_verificados.csv` (valor frente al rango de sus fuentes) | 649 | n/a |

Controles: energía (kcal frente a 4P + 4C + 9G, más 7 por gramo de alcohol cuando `alcohol_g` existe; tolerancia ±10 % o ±15 kcal), negativos, macros por 100 g > 100 g, fibra y azúcar ≤ carbohidratos, duplicados por nombre ES normalizado, nombres ES/EN vacíos o en el idioma equivocado, gramos de porción 0 o absurdos, etiquetas con peso propio que no coinciden con `grams`, y comparación de los valores con el registro USDA citado (`alimentos.csv`) y con la base de la app (`alimentos_app.csv`).

| Control | Lista propia | Genéricos USDA |
|---|---|---|
| Valores negativos | 0 | 0 |
| Macros > 100 g por 100 g | 0 | 0 |
| Fibra > carbohidratos | 0 | 1 (cubito de pollo, valor USDA) |
| Azúcar > carbohidratos | 0 | 59 (49 por 0,5 g o menos, redondeo USDA) |
| Energía fuera de tolerancia | 3 (con excepción documentada) | 243 (valor USDA, ver nota) |
| Nombre ES o EN vacío | 0 | 0 |
| Nombres idénticos ES = EN | 5 (préstamos: Mango, Guacamole, Granola, Taco al pastor, Kétchup; correctos) | 156 (marcas y nombres propios) |
| Porción con gramos 0 o negativos | 0 | 0 |
| Etiqueta con peso propio distinto de `grams` | 0 | 18 (peso de empaque frente a porción comestible, valor USDA) |
| Valor de la lista propia distinto del registro USDA crudo | 5 sodio/fibra (tabla 3) | n/a |
| `generic-foods.db` frente a `alimentos_app.csv` | n/a | idéntico (diferencias de redondeo hasta 0,06) salvo un espacio final en un nombre EN |

Nota sobre energía en genéricos: las 243 diferencias son valores del propio USDA (fibra o polioles con factor menor, ácidos, especias, pérdida de agua). Coinciden con su registro, así que no se modificaron. Quedan fijadas como excepciones en el test.

## 3. Correcciones aplicadas

| id | campo | antes → después | motivo |
|---|---|---|---|
| (ninguna) | | | No hubo errores evidentes. Ningún valor se cambió. |

## 4. Elementos dudosos para el nutricionista

Ninguno se cambió. Los de salud (sodio, fibra) los decide el nutricionista.

| id | problema | valores |
|---|---|---|
| `b-mantequilla` | La fuente citada `usda:173430` es mantequilla **sin sal** (sodio 11 mg), pero el sodio de la app es el de la **salada**, que es el registro `usda:173410` (643 mg). Los macros son idénticos en ambos. Decidir si se cita 173410 (y se regenera `localNutrients.ts` con `scripts/build-local-nutrients.js`) o si se quiere la mantequilla sin sal | app 643 mg; 173430 = 11 mg; 173410 = 643 mg. `localNutrients.ts` guarda 11 |
| `b-atun-agua` | Sodio de la app frente al registro citado "sin sal, escurrido". Puede ser intencional (atún enlatado con sal) | app 300 mg; USDA 171986 = 50 mg; `localNutrients.ts` = 50 |
| `b-atun-aceite` | Igual que el anterior | app 350 mg; USDA 174227 = 50 mg; `localNutrients.ts` = 50 |
| `b-leche-entera` | Sodio distinto del registro citado | app 43 mg; USDA 746782 = 38 mg |
| `b-pizza-queso` | Sodio distinto del registro citado | app 600 mg; USDA 2708616 = 540 mg |
| `b-aji` | Fibra de la app mayor que la del registro citado; el registro no trae azúcar y la app sí | fibra app 1,7 g y azúcar 2,4 g; USDA 2258588 = fibra 0,94 g, azúcar sin dato |
| `do-moro-habichuelas-negras` | Fibra por 100 g de la app frente a la de `localNutrients.ts` (misma fuente `usda:168064`) | 3 g frente a 3,4 g |
| `b-maiz` | La energía de 96 kcal coincide con `usda:169999`, pero 4P+4C+9G da 111 kcal (el USDA usa sus propios factores). Excepción documentada en el test | kcal 96; P 3,4, C 21, G 1,5 |
| `dr-cerveza`, `dr-ron` | La lista propia no guarda alcohol, así que no se puede comprobar la energía. Los valores coinciden con su fuente. Excepción documentada en el test | cerveza 43 kcal (C 3,5); ron 231 kcal (sin macros) |
| `fr-aguacate` | Porción incoherente: un cuarto de aguacate pesa más que dos veces una tajada y equivale a 500 g por aguacate | "1 tajada" 50 g; "1/4 de aguacate" 125 g |
| `do-ensalada-verde` | La "porción" pesa más que la "taza" (puede ser intencional) | 1 porción 100 g; 1 taza 70 g |
| `do-pollo-horno` | "1/4 de pollo (sin hueso)" pesa casi el doble de "1 presa (sin hueso)" | 200 g frente a 110 g |
| 18 porciones genéricas con etiqueta "0 …" (por ejemplo `US168789` "0 taza" = 142 g, `US171450` "0 pollo, sin hueso" = 299 g) | El CSV de origen (`porciones.csv`) ya trae la cantidad redondeada a 0 (¿0,5? ¿0,33?). No se puede deducir la cantidad correcta sin inventarla. Conviene ocultarlas o completarlas en la construcción de la base | ids: US168789, US168790, US168796, US169239, US169617, US169621, US171056, US171062, US171073, US171300, US171450, US171452, US171453, US171472, US171475, US171492, US172252, US173509 |
| 29 grupos de nombres ES iguales, ambos "preferidos", con valores distintos (registros USDA distintos: SR Legacy frente a FNDDS o Foundation) | Duplicado por nombre con valores diferentes. Ejemplos: mayonesa light `US168094` 333 kcal frente a `US2710220` 238 kcal; harina de soya `US1104705` 366 kcal frente a `US174275` 327 kcal; lechuga de hoja roja `US168431` 13 kcal frente a `US2346390` 14,7 kcal | decidir cuál queda como preferido |

## 5. Pruebas

- Nueva: `src/lib/__tests__/foodEnergyCatalog.test.ts`. Exige la regla de energía (±10 % o ±15 kcal, con alcohol) para toda la lista propia y para los 13.552 genéricos, y que no haya negativos, macros > 100 g ni fibra o azúcar > carbohidratos en la lista propia.
- Lista blanca explícita: `LOCAL_EXCEPTIONS` en el propio test (3 ids, con motivo) y `src/lib/__tests__/foodEnergyGenericExceptions.json` (243 ids de USDA). Si una excepción deja de fallar, o aparece un fallo nuevo, el test falla.
- El script de revisión vive fuera del repositorio (carpeta de trabajo temporal) y no se confirma.
