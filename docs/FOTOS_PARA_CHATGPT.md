# Fotos de comida para Come Feliz (pedirlas a ChatGPT)

Decisión del dueño (2 de octubre de 2026): las fotos de comida de la app las genera ChatGPT, **una
por una**, y se mandan a Claude para ponerlas en la app. Mientras no llegan, la app usa dibujos.

**Estado (2 de octubre de 2026):** ya están en la app las fotos 2 (arroz), 3 (habichuelas),
5 (huevos), 7 (carne), 8 (ensalada), 11 (avena), 12 (fruta) y 14 a 18 (pan, lácteos, bebida, café y
dulce). **Faltan:** 1 `plato.jpg`, 4 `pollo.jpg`, 6 `pescado.jpg` (llegó cortada), 9 `viveres.jpg`,
10 `tostones.jpg`, 13 `sopa.jpg` y 19 a 21 (huevo frito, huevos revueltos y aceite). Basta con
mandarlas otra vez, en un ZIP más pequeño o sueltas.

Para que la app se parezca mucho a las láminas, se añadieron 3 fotos que salen en ellas (19 a 21).

## Cómo hacerlo

1. Abre ChatGPT y empieza un chat nuevo.
2. Copia el **estilo común** de abajo, pero cambia `[DESCRIPCIÓN]` por la descripción de una foto
   de la lista. Pide **una foto por mensaje** (o dos o tres, si te deja).
3. Si la foto sale con texto, letras, manos, personas, cubiertos o comida que no se parece, pídele
   que la haga de nuevo.
4. Descarga cada foto y ponle **exactamente el nombre de archivo** de la lista (por ejemplo
   `plato.jpg`). Si se descarga como `.png`, también sirve.
5. Mándalas aquí, a Claude, como archivos adjuntos. Puedes mandarlas poco a poco.
6. Guarda el chat de ChatGPT: es la constancia de dónde salieron las fotos.

No pidas ninguna foto de Marcos Feliz: la app usa sus iniciales «MF» hasta que haya una foto real
aprobada por él.

## Estilo común (copiar y pegar)

> Fotografía realista de comida, vista desde arriba, de [DESCRIPCIÓN]. Comida casera dominicana,
> porción normal, recién servida y apetitosa. Plato de cerámica blanco sobre una mesa de madera
> clara con un mantel de lino color crema. Luz natural suave de ventana, sombras suaves y colores
> naturales, sin filtros fuertes. El plato centrado, ocupando unas dos terceras partes de la imagen,
> con un poco de mesa alrededor. Sin texto, sin letras, sin logos, sin marcas de agua, sin manos,
> sin personas, sin cubiertos y sin otros platos. Imagen cuadrada de 1024 × 1024 píxeles.

## Las 21 fotos

| # | Archivo | Descripción (va en lugar de `[DESCRIPCIÓN]`) | Dónde sale |
|---|---|---|---|
| 1 | `plato.jpg` | un plato de «la bandera dominicana»: arroz blanco, habichuelas rojas guisadas, pollo guisado con su salsa y un poco de ensalada verde con tomate | «¿Qué como ahora?» en Hoy, platos mixtos (moro, locrio…) |
| 2 | `arroz.jpg` | arroz blanco cocido, suelto, servido solo | Arroz, concón, chofán |
| 3 | `habichuelas.jpg` | habichuelas rojas guisadas en un plato hondo | Habichuelas, guandules, lentejas |
| 4 | `pollo.jpg` | pollo guisado dominicano, dos muslos con su salsa y un poco de cilantro | Pollo, pavo |
| 5 | `huevos.jpg` | dos huevos hervidos pelados y cortados por la mitad | Huevo hervido y otros huevos |
| 6 | `pescado.jpg` | un filete de pescado a la plancha con una rodaja de limón | Pescado, bacalao, atún, camarones |
| 7 | `carne.jpg` | carne de res guisada en trozos, con su salsa y ají | Res, cerdo, chivo, salami, longaniza |
| 8 | `ensalada.jpg` | ensalada verde con lechuga, tomate, pepino y cebolla morada | Ensaladas y vegetales |
| 9 | `viveres.jpg` | mangú (puré de plátano verde) con cebolla morada salteada encima | Mangú, plátano, yuca, batata, papa |
| 10 | `tostones.jpg` | unos cinco tostones (plátano verde frito y aplastado) | Tostones, maduros fritos |
| 11 | `avena.jpg` | avena cocida en un bol, con rodajas de guineo maduro y un poco de canela | Avena, cereales |
| 12 | `fruta.jpg` | un mango maduro cortado en cubitos | Frutas |
| 13 | `sopa.jpg` | sancocho dominicano en un plato hondo, con trozos de carne, yuca, plátano y mazorca de maíz | Sancocho, sopas, asopao |
| 14 | `pan.jpg` | tres panes de agua dominicanos sobre una tabla de madera (sin plato) | Pan, casabe, galletas |
| 15 | `lacteos.jpg` | un vaso de leche y un trozo de queso blanco de freír, vistos un poco de lado | Leche, yogur, queso |
| 16 | `bebida.jpg` | un vaso de jugo de chinola con hielo, visto un poco de lado | Jugos, refrescos, batidos |
| 17 | `cafe.jpg` | una taza de café negro en su platito, vista desde arriba | Café, té |
| 18 | `dulce.jpg` | un flan con caramelo en un plato de postre | Dulces y postres |
| 19 | `huevo-frito.jpg` | un huevo frito con la yema entera, en un plato pequeño | Huevo frito (como en la lámina de Registro) |
| 20 | `huevo-revuelto.jpg` | huevos revueltos dorados y cremosos en un plato pequeño | Huevos revueltos, revoltillo, tortilla de huevo |
| 21 | `aceite.jpg` | una cucharada de aceite vegetal dorado sobre un platito, con la cuchara | Aceite, mantequilla, margarina (en «Tu plato», como en la lámina) |

## Lo que hace Claude con ellas

- Las guarda en `assets/food-photos/` y las agrega en `src/components/foodPhotos.ts`. Cada foto sale
  en Hoy, la búsqueda, la ficha del alimento, Tu plato y las ideas, pero **solo en los alimentos
  revisados para ella** (`src/lib/foodPhotoMatch.ts`): una foto de mango no sale en la manzana. La
  columna «Dónde se usa» dice qué dibujo reemplazaría; los demás alimentos conservan su dibujo.
- Las reduce a un tamaño adecuado para el teléfono, sin cambiar lo que muestran.
- Anota en `docs/AUDITORIA.md` el origen de cada una (ChatGPT, fecha en que llegó).
- Una foto solo muestra **qué tipo de comida** es: nunca la porción, los ingredientes ni las
  calorías de lo que la persona anotó (la app lo dice en «Ver fuente» y en «¿Qué como ahora?»).
