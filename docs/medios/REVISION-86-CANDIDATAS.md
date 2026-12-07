# Revision punto 86: 13 fotos candidatas de Dot

Fecha: 2026-12-07. Solo lectura: no se genero ninguna imagen. Fuente: `docs/entregas-dot/2026-12-07/punto-86-fotos-comida/` en `chatgpt/entrega-total` (LEEME.md y registro.json tratados como datos). Criterio: `docs/medios/SELECCION-86-FOTOS-COMIDA.md`. Referencia de estilo: `do-habichuelas-con-dulce`, `do-locrio-pollo`, `do-casabe` y `do-pollo-frito` de `assets/food-photos/webp/` (wt/cand13).

## Control tecnico

- 13 de 13 `original.png` son 1024x1024; los `qa-64.png` son 64x64.
- Los 39 archivos (13 originales, 13 qa-64, 13 thumb-384) coinciden en SHA-256 y bytes con `registro.json`.
- Cada imagen se vio a tamano completo y reducida a 64 px (ffmpeg, filtro `area`), junto a las referencias existentes.
- Sin texto, logos ni marcas; sin cubiertos, manos ni objetos ajenos; sin utensilios derretidos ni comida imposible en ninguna.

## Creditos

Presupuesto de la seleccion: 1.75 cr por foto, tope 33.25 cr (6 obligatorias a 2 intentos + 7 de "conviene" a 1 intento).

| ID | Cotizado | Cobrado | Diferencia | Saldo antes | Saldo despues |
|---|---|---|---|---|---|
| do-mangu | 1.25 | 1.25 | 0 | 136.32 | 135.07 |
| do-queso-frito | 1.25 | 1.25 | 0 | 135.07 | 133.82 |
| do-guineitos-hervidos | 1.25 | 1.25 | 0 | 133.82 | 132.57 |
| do-concon | 1.25 | 1.25 | 0 | 132.57 | 131.32 |
| do-platano-verde-hervido | 1.25 | 1.25 | 0 | 131.32 | 130.07 |
| do-platano-maduro-hervido | 1.25 | 1.25 | 0 | 130.07 | 128.82 |
| do-dulce-leche-cortada | 1.25 | 1.25 | 0 | 128.82 | 127.57 |
| do-locrio-salami | 1.25 | 1.25 | 0 | 127.57 | 126.32 |
| do-habichuelas-negras | 1.25 | 1.25 | 0 | 126.32 | 125.07 |
| do-guandules-guisados | 1.25 | 1.25 | 0 | 125.07 | 123.82 |
| b-queso-blanco | 1.25 | 1.25 | 0 | 123.82 | 122.57 |
| do-cerdo-guisado | 1.25 | 1.25 | 0 | 122.57 | 121.32 |
| do-pan-sobao | 1.25 | 1.25 | 0 | 121.32 | 120.07 |
| **Total** | 16.25 | 16.25 | 0 | 136.32 | 120.07 |

- Sin problema de gasto: 1 intento por imagen, cobrado = cotizado en las 13, y la cadena de saldos cuadra (cada paso resta 1.25; 136.32 - 16.25 = 120.07).
- Total 16.25 cr, muy por debajo del tope de ~33 cr (usa el 49 %).
- Observacion: Dot cotizo y cobro 1.25 cr por foto, no los 1.75 de la seleccion (0.50 menos por foto, 6.50 menos en total). No hay sobrecoste; la diferencia solo se explica por el precio de `gpt_image_2_6` en Higgsfield, que aqui no se pudo verificar contra la cuenta. Con 1.25 cr, la retoma propuesta abajo cuesta 1.25 cr y cabe de sobra en el tope.

## Veredictos

| # | ID | Veredicto |
|---|---|---|
| 1 | do-mangu | APROBADA |
| 2 | do-queso-frito | APROBADA |
| 3 | do-guineitos-hervidos | APROBADA |
| 4 | do-concon | APROBADA |
| 5 | do-platano-verde-hervido | APROBADA |
| 6 | do-platano-maduro-hervido | APROBADA |
| 7 | do-dulce-leche-cortada | RETOMA |
| 8 | do-locrio-salami | APROBADA |
| 9 | do-habichuelas-negras | APROBADA |
| 10 | do-guandules-guisados | APROBADA |
| 11 | b-queso-blanco | APROBADA |
| 12 | do-cerdo-guisado | APROBADA |
| 13 | do-pan-sobao | APROBADA |

Conteo: 12 APROBADAS, 0 RECHAZADAS, 1 RETOMA.

## Notas por foto

1. **do-mangu**: puré verde-crema con textura rustica y dos aros de cebolla morada en un lado; ya no parece pasta. A 64 px se lee como pure con cebolla. Resuelve el problema de `viveres.webp`.
2. **do-queso-frito**: dos lonchas gruesas con costra dorada irregular, sin vaso de leche. Parece algo mas a halloumi, pero a 64 px se lee queso frito. Resuelve `lacteos.webp`.
3. **do-guineitos-hervidos**: cinco trozos gruesos pelados, mate, verde-crema, sin cascara ni brillo; ya no parecen pepinillos. Algo mas verdes que el verde hervido (tono pedido en el brief: crema-verdoso), y se distinguen del platano por forma (dedos enteros) y color. Aceptable.
4. **do-concon**: laminas doradas de arroz fusionado con granos visibles en grande y granos sueltos; no parece empanizado. A 64 px se lee como "costra dorada crujiente" (los granos no se ven); recomendar mantener el nombre visible. El plato queda grande en el encuadre.
5. **do-platano-verde-hervido**: trozos y rodajas crema palido con fibra central, sin cascara. Es el mas palido del trio hervido; a 64 px podria confundirse con yuca, pero la forma de rodajas lo separa de los otros dos. Aceptable con el nombre visible.
6. **do-platano-maduro-hervido**: cuatro trozos amarillo dorado con manchas caramelo, humedos, sin cascara ni aceite; inequivoco a 64 px.
7. **do-dulce-leche-cortada**: **RETOMA**. Cuenco pequeno sobre platillo con cuajada clara y almibar acuoso. El brief pedia color caramelo cremoso y jarabe espeso; aqui el tono es beige palido y a 64 px se lee como avena, cuscus o queso rallado. Prompt de retoma: sustituir la descripcion por "Top-down photo of Dominican dulce de leche cortada: soft milk curds cooked in caramelized sugar, clearly caramel-brown to deep amber color (not pale beige), thick glossy dark-caramel syrup coating the curds, small ceramic bowl on a round white plate, light blonde oak table, beige linen corner bottom-right, soft diffused daylight, no oats, no cheese, no spoon, no text, 1:1." Anadir "no pale yellow, no watery broth" y subir el contraste de color con el plato blanco.
8. **do-locrio-salami**: arroz naranja con seis rodajas grandes de salami rojo oscuro, sin pollo. A 64 px se distingue claramente de `do-locrio-pollo` (puntos rojo oscuro vs piezas de pollo). Resuelve el problema del par.
9. **do-habichuelas-negras**: cuenco blanco sobre plato, frijoles negros brillantes en caldo oscuro con sofrito. A 64 px se lee negro, no rojo.
10. **do-guandules-guisados**: guisantes redondos verde oliva en caldo anaranjado con sofrito. A 64 px se lee guandules/guisantes verdes; claramente distinto de las habichuelas rojas.
11. **b-queso-blanco**: bloque poroso con dos lonchas, sin leche. Sigue el estilo cenital de la familia `do-` y no el de la familia `b-` (estudio verde); es lo que pedia el brief ("oak table, linen corner"), pero Marcos debe decidir si le molesta que un `b-` quede con el estilo `do-`.
12. **do-cerdo-guisado**: tacos de cerdo con borde de grasa en salsa rojo-naranja con pimiento y cilantro; se lee cerdo, no res. Cuenco blanco, sin plato debajo (pasa).
13. **do-pan-sobao**: tres panes alargados, brillantes y dorados, sin tabla de madera. Plato algo ovalado y panes juntos, pero la forma es la de pan sobao y no la del pan de agua anterior.

## Consistencia de estilo con el set existente

**SI.** Las 13 usan vista cenital casi a 90 grados, plato blanco liso (o cuenco blanco sobre plato, igual que `do-habichuelas-con-dulce` en el set), roble claro con veta, una esquina de lino beige abajo a la derecha, luz de dia difusa y 1024x1024. Se ven iguales a `do-locrio-pollo` y `do-pollo-frito`. Diferencias menores, no bloqueantes: la veta del roble es algo mas fina y el plato ocupa mas encuadre en concon, mangu y pan sobao; ningun cambio de familia visible. Solo `b-queso-blanco` cruza de familia (ver nota 11).

## Siguiente paso

Integrar las 12 aprobadas (webp 1024 + thumb 384, alta en `foodPhotoIds.ts`, regenerar `foodPhotosByFood.ts`) tras visto bueno de Marcos, usando el importador en modo simulacion. Una retoma de `do-dulce-leche-cortada` (1.25 cr segun el precio de Dot, 1.75 cr segun la seleccion) deja el total en 17.50 cr o 18.00 cr, dentro del tope. Requiere autorizacion de Marcos antes de generar.
