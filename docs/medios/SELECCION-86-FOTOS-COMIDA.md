# Seleccion punto 86: que fotos de comida rehacer

Fecha: 2026-12-07. Solo lectura: no se genero ninguna imagen ni se gasto ningun credito.
Fuentes: lista QA de Dot (`docs/entregas-dot/2026-12-07/revision-2/macros/86/qa-fotos-alimentos.json`, rama `chatgpt/entrega-total`, 9 locales + criterio USDA, sin ninguna foto inspeccionada por Dot) y revision visual propia de las 171 fotos del codigo actual (worktree `cand11`, `9fdedc7b`).

## Donde viven las fotos

- Archivos: `assets/food-photos/webp/<id>.webp` (1024x1024) y `assets/food-photos/thumbs/<id>.webp` (384x384). 171 archivos: 150 fotos propias por alimento + 21 genericas por tipo (`aceite, arroz, avena, bebida, cafe, carne, dulce, ensalada, fruta, habichuelas, huevo-frito, huevo-revuelto, huevos, lacteos, pan, pescado, plato, pollo, sopa, tostones, viveres`).
- Registro: `src/components/foodPhotosByFood.ts` (generado por `scripts/import-food-photos.py`), `src/lib/foodPhotoIds.ts` (`FOODS_WITH_OWN_PHOTO`, 150 ids) y `src/lib/foodPhotoMatch.ts` (`BY_KEY`: foto generica o de grupo para los 37 alimentos del catalogo local sin foto propia). La foto propia gana siempre sobre la de grupo.
- Combos (`src/data/foodCombos.ts`) no tienen imagen propia: muestran las fotos de sus alimentos. Las comidas (`mealPhotoFor`) muestran la foto "plato" (bandera) o la del alimento con mas kcal. Rehacer una foto de alimento arregla tambien combos y comidas.
- Integrar una foto nueva: guardar `webp/<id>.webp` (1024) y `thumbs/<id>.webp` (384), anadir el id a `foodPhotoIds.ts` y regenerar `foodPhotosByFood.ts`. El conteo "150" aparece en comentarios/tests.

## Estilo existente (para que las nuevas encajen)

- Familia `do-`, `la-`, `dr-`, `huevo-*` (la mayoria): vista cenital casi a 90 grados (no 45 como dice Dot; Dot propuso "45 grados", lo real es cenital), plato redondo blanco liso centrado, mesa de roble claro con veta suave, una esquina de pano de lino beige abajo a la derecha, luz de dia difusa sin sombras duras, comida enfocada y muy nitida, 1:1 1024 px, sin texto, sin cubiertos, sin guarnicion ajena. Bebidas: vaso en 3/4 elevado sobre el mismo roble.
- Familia `b-` y `fr-`: estudio con pared verde bosque (a veces con arco terracota), encimera de travertino beige, plato/bol de ceramica crema, angulo ~30 grados. Se mantiene (coherente dentro de la familia); NO rehacer solo por esto.
- Fotos genericas (`sopa`, `viveres`, `tostones`, `plato`, `pollo`, `lacteos`...): mas fotograficas, madera mas oscura y pano a la izquierda. Lo unico que desentona es el tono; no se piden cambios salvo `viveres` (ver abajo).
- Revision de defectos transversales (171 fotos): sin texto, logos ni marcas; sin utensilios derretidos ni manos; todas 1024x1024; ninguna foto repetida para dos alimentos distintos con archivo propio. Las reutilizaciones son las de `BY_KEY` (foto de grupo, la ficha lo dice con palabras).

## Resumen

| Categoria | Alimentos | Creditos (1.75/foto, 1 intento) | Con 2 intentos |
|---|---|---|---|
| OBLIGATORIAS (alimento erroneo / defecto visible) | 6 | 10.50 | 21.00 |
| CONVIENE (mejora clara) | 7 | 12.25 | 24.50 |
| OPCIONAL (foto de grupo tolerable, baja prioridad) | 6 | 10.50 | 21.00 |
| MANTENER | 152 de las 171 fotos (incl. todas las genericas salvo `viveres` como foto de mangu) | 0 | 0 |

Recomendacion: generar las 6 obligatorias con hasta 2 intentos (<= 21 cr) y las 7 de "conviene" con 1 intento (12.25 cr): 33.25 cr como maximo, sobran ~103 cr (8 videos de ejercicio a 12.50). Las opcionales solo si sobra saldo al final. Verificar saldo real antes (`balance`).

## OBLIGATORIAS (6)

Dot las marco todas P1; coincido tras verlas. Dot acerto y lo confirme mirando el archivo, salvo que en el codigo actual `do-mangu` ya usa `viveres.webp` (no la foto de tipo "viveres" generica de la base de Dot, es el mismo archivo).

1. `do-mangu` | hoy: `viveres.webp` (via `BY_KEY` `local:do-mangu` -> `viveres`; sin foto propia) | Problema: en miniatura (56-112 px) el pure con cebolla morada parece pasta con salsa; en grande es mangu aceptable pero poco reconocible. Confirmado visualmente. | Ruta nueva: `assets/food-photos/webp/do-mangu.webp` (+ thumb, + alta en `foodPhotoIds.ts`).
   Prompt: "Top-down photo of Dominican mangu: smooth mashed green plantain, slightly rustic matte texture with soft peaks, pale cream-green color, a small mound of sauteed red onion rings with a little vinegar sheen on one side only, on a plain round white ceramic plate centered, light blonde oak table, one corner of a beige linen cloth bottom-right, soft diffused daylight, no cutlery, no text, sharp realistic food photography, square 1:1."
2. `do-queso-frito` | hoy: `lacteos.webp` (grupo dairy; sin foto propia) | Problema: muestra vaso de leche y bloque de queso crudo, no queso frito. Confirmado. | Ruta nueva: `assets/food-photos/webp/do-queso-frito.webp`.
   Prompt: "Top-down photo of two thick slices of Dominican fried white cheese (queso de freir), irregular golden-brown crust, firm white interior visible at one cut edge, slight shine of oil but not greasy, on a round white plate, light blonde oak table, beige linen corner bottom-right, soft daylight, no glass of milk, no other food, no text, 1:1."
3. `do-guineitos-hervidos` | `assets/food-photos/webp/do-guineitos-hervidos.webp` | Problema: ocho dedos verde oliva brillantes y uniformes, parecen pepinillos o pepinos en vinagre. Confirmado. | Reemplazar.
   Prompt: "Top-down photo of boiled peeled green bananas (guineitos verdes hervidos): short chunky pieces with cut ends, matte pale cream-green flesh with faint fibrous texture, slightly irregular lengths, small amount of steam-moist sheen, no peel, no gloss, six to eight pieces piled loosely on a round white plate, light oak table, beige linen corner, soft daylight, 1:1."
4. `do-concon` | `assets/food-photos/webp/do-concon.webp` | Problema: parecen trozos de milanesa o empanizado frito; no se ve arroz. Confirmado (en miniatura es un frito generico). | Reemplazar.
   Prompt: "Top-down photo of concon, the crispy rice crust from the bottom of a pot: thin irregular golden-brown sheets and shards where individual rice grains are clearly visible and fused together, uneven toasting with darker spots, a few loose rice grains, on a round white plate, light oak table, beige linen corner, soft daylight, no breading, no cubes, no sauce, 1:1."
5. `do-platano-verde-hervido` | `assets/food-photos/webp/do-platano-verde-hervido.webp` | Problema: dos platanos enteros verdes brillantes que parecen pepinillos o guineos crudos con cascara; no es plato cocinado. Confirmado. | Reemplazar.
   Prompt: "Top-down photo of boiled green plantain: thick irregular chunks of peeled plantain, pale cream with faint green tint, matte and slightly starchy, a few cut rounds showing dense flesh, no skin, no broth, five to six pieces on a round white plate, light oak table, beige linen corner, soft daylight, 1:1."
6. `do-platano-maduro-hervido` | `assets/food-photos/webp/do-platano-maduro-hervido.webp` | Problema: un solo platano amarillo entero y crudo, parece un guineo con cascara; el plato casi vacio. Confirmado. | Reemplazar.
   Prompt: "Top-down photo of boiled ripe plantain: three or four thick peeled pieces, soft golden-yellow with a few darker caramel spots, moist and tender, no oil, no fried crust, no peel, on a round white plate, light oak table, beige linen corner, soft daylight, 1:1."

## CONVIENE (7)

Defecto menor o foto que muestra otro alimento (el texto de la ficha lo aclara, pero sigue siendo flojo para "alta calidad"). Orden de prioridad.

1. `do-dulce-leche-cortada` (Dot P2) | `webp/do-dulce-leche-cortada.webp` | Problema: trozos pardos brillantes en salsa; parecen pan en almibar o sopa, no cuajada. | Prompt: "Top-down photo of Dominican dulce de leche cortada: small plated dessert portion of soft caramel-cream curds (granular cuajada visible), creamy caramel color, a little thick syrup, in a small white bowl on a white round plate, oak table, linen corner, soft daylight, 1:1."
2. `do-locrio-salami` (Dot P2) | `webp/do-locrio-salami.webp` | Problema: junto a `do-locrio-pollo` son casi identicos en miniatura (monton naranja). Dot pedia comparar el par; los vi: en grande se distinguen (muslos vs rodajas), en 56 px no. Rehacer solo el de salami para marcar diferencia, y dejar el de pollo. | Prompt: "Top-down photo of locrio de salami: orange-red annatto rice mound with many clearly visible thick round slices of fried Dominican salami (deep red, white fat flecks) on top and mixed in, no chicken, on a round white plate, oak table, linen corner, soft daylight, 1:1."
3. `do-habichuelas-negras` | hoy `habichuelas.webp` (frijoles rojos guisados, via `BY_KEY` grupo legumes) | Problema: se ven rojas, no negras. | Prompt: "Top-down photo of Dominican stewed black beans (habichuelas negras guisadas): glossy dark beans in thick dark broth with sofrito flecks, shallow white bowl on a round white plate, oak table, linen corner, soft daylight, 1:1."
4. `do-guandules-guisados` | hoy `habichuelas.webp` | Problema: muestra frijoles rojos, no guandules verdes. | Prompt: "... stewed green pigeon peas (guandules guisados): olive-green round peas in a light amber sofrito broth, white bowl on a round white plate ..." (mismo estilo).
5. `b-queso-blanco` | hoy `lacteos.webp` (vaso de leche + queso) | Problema: la foto de un queso blanco incluye un vaso de leche ajeno. | Prompt: "Top-down photo of a rectangular block of Dominican white fresh cheese with two slices cut, matte porous white, on a round white plate, oak table, linen corner, no milk, 1:1."
6. `do-cerdo-guisado` | hoy `carne.webp` (res guisada) | Problema: se ve res, no cerdo; la ficha lo dice como "otro guisado". | Prompt: "... stewed pork (cerdo guisado): chunks of pork with fat edge in red-orange sofrito sauce with peppers and cilantro, white bowl on a round white plate ..."
7. `do-pan-sobao` | hoy `pan.webp` (panes de agua en tabla de madera) | Problema: pan sobao es suave, brillante y mas alargado. | Prompt: "... three soft glossy sobao rolls, golden, elongated and slightly flattened, on a round white plate ..."

Para 3-7 usar el mismo bloque de estilo: "top-down, round white plate centered, light blonde oak table, beige linen corner bottom-right, soft diffused daylight, no text, 1:1".

## OPCIONALES (6) (foto de grupo tolerable, la ficha la rotula)

`do-habichuelas-blancas` (muestra rojas), `b-lentejas` (muestra frijoles rojos), `b-leche-entera` y `b-leche-descremada` (vaso + queso; mejor un vaso de leche solo, una foto cada una con apenas distinta tonalidad o una sola si se permite mapear), `do-chivo-guisado` y `do-rabo-guisado` (res guisada). Mismo estilo cenital. Solo si sobra saldo.

Tambien dudosa pero no se rehace: `b-arroz-integral` (granos cortos y dorados, podria leerse como cebada o cuscus; pasable).

## MANTENER (resto)

- Todas las `fr-*`, `b-*` (salvo las que figuran arriba) y `dr-*`: correctas, nitidas, sin artefactos.
- `do-*`/`la-*`: correctas, incluidas `do-habichuelas-con-dulce` (galletas dentro: es la receta), `do-casabe`, `do-ensalada-rusa`, `do-locrio-pollo`, `do-chimi`, `la-*`.
- Genericas por tipo (`plato`, `pollo`, `sopa`, `tostones`, `pan`, `pescado`, `bebida`, `cafe`, `fruta`, `dulce`, `ensalada`, `huevos`, `lacteos`, ...): correctas; `lacteos` y `viveres` dejan de usarse tras corregir las obligatorias 1 y 2 y las de grupo.
- Parejas parecidas pero distintas: `b-atun-aceite`/`b-atun-agua`, `do-pollo-frito`/`do-pollo-horno`, `do-bacalao-guisado`/`do-arenque-guisado`: no se tocan.

## Criterio USDA de Dot (punto aparte)

Dot propone icono neutro de grupo en filas USDA en vez de fotos de grupo (`gen:US174285`, `US175194`, `US2706503`, `US173905`, `US746782`, ...). No es defecto visual de una foto: es decision de producto. No consume creditos; recomiendo hacerlo por codigo (quitar esas claves de `BY_KEY`) tras las fotos propias.

## Nota de coste

Foto 1.75 cr; video de ejercicio 12.50 cr. Plan sugerido: 6 obligatorias (hasta 21 cr con reintento) + 7 "conviene" (12.25 cr) = 33.25 cr maximo. Requiere autorizacion de Marcos antes de generar.
