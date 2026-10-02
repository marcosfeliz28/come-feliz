# Pedido de 153 fotos para ChatGPT (2 de octubre de 2026)

Una foto por cada alimento de `src/data/foods-latam.ts` que aún sale con dibujo. El nombre de
archivo es la clave del alimento (`<id>.png` → `local:<id>`), así cada foto va a su alimento.
Estilo común: el mismo de las 18 fotos de ChatGPT (ver `docs/FOTOS_PARA_CHATGPT.md`), con
`Subject:` y la descripción de la fila. Al recibir cada tanda: comprobar, revisar cada foto, reducir
a WebP de 1024 y 384 px, registrar en `src/components/foodPhotos.ts` y `src/lib/foodPhotoMatch.ts`
y anotar el origen en `docs/AUDITORIA.md`.

**Estado:** Tandas 1 a 4 (fotos 1 a 80) y 13 fotos de la Tanda 5 en la app el 2 de octubre de 2026. Faltan 7 fotos de la Tanda 5 (92 y 95 a 100) y las tandas 6 a 8.

## Cómo entra cada tanda (solo fotos de alta calidad)

`python3 scripts/import-food-photos.py <tanda.zip> --sheet revision.jpg` revisa la tanda sin cambiar
nada; con `--apply --batch-name "Tanda N"` la pone en la app. Rechaza cada foto que:

- no se llama como un alimento de la app, o es una de las 21 fotos por tipo;
- no abre, no es cuadrada o mide menos de 1024 × 1024 px (nunca se amplía);
- está borrosa o es una imagen pequeña ampliada: el detalle fino (bordes a 1024 px frente a 512 px)
  baja de 0,62 o el detalle de bordes de 15 (las 18 fotos de ChatGPT: 0,66 a 1,10 y 19,3 a 49,9;
  las mismas desenfocadas 1 px o ampliadas desde 512 px: 0,53 a 0,61);
- repite otra foto de la tanda.

Las aceptadas se guardan en WebP de 1024 px (calidad 90) y 384 px (calidad 85), su origen va a
`docs/fotos-comida/tandas.json` y se reescriben `src/lib/foodPhotoIds.ts` y
`src/components/foodPhotosByFood.ts`. Además, cada foto se mira a ojo en la hoja de revisión: el
programa no sabe si la foto muestra el alimento correcto.

### Tanda 1 (1 a 20)

| # | Archivo | Alimento | Qué muestra |
|---|---|---|---|
| 1 | `do-salami-frito.png` | Salami dominicano frito | rodajas de salami dominicano fritas, doradas en los bordes, en un plato llano |
| 2 | `do-concon.png` | Concón | concón: trozos de arroz dorado y crujiente del fondo del caldero, en un plato llano |
| 3 | `do-moro-guandules.png` | Moro de guandules | moro de guandules: arroz cocido junto con guandules verdes, color marrón claro, en un plato llano |
| 4 | `do-moro-habichuelas-rojas.png` | Moro de habichuelas rojas | moro de habichuelas rojas: arroz cocido junto con habichuelas rojas, color rojizo, en un plato llano |
| 5 | `do-moro-habichuelas-negras.png` | Moro de habichuelas negras | moro de habichuelas negras: arroz oscuro cocido con habichuelas negras, en un plato llano |
| 6 | `do-locrio-pollo.png` | Locrio de pollo | locrio de pollo: arroz rojizo cocido con trozos de pollo, en un plato llano |
| 7 | `do-locrio-salami.png` | Locrio de salami | locrio de salami: arroz rojizo cocido con trocitos de salami, en un plato llano |
| 8 | `do-arroz-con-pollo.png` | Arroz con pollo | arroz con pollo amarillo con trozos de pollo, pimiento y guisantes, en un plato llano |
| 9 | `do-asopao-pollo.png` | Asopao de pollo | asopao de pollo: arroz caldoso con trozos de pollo, en un plato hondo |
| 10 | `do-pollo-frito.png` | Pollo frito | dos presas de pollo frito dominicano, doradas, sin empanizado grueso, en un plato llano |
| 11 | `do-pica-pollo.png` | Pica pollo | pica pollo: trozos de pollo frito con empanizado crujiente, en un plato llano |
| 12 | `do-pollo-horno.png` | Pollo al horno | un muslo y un contramuslo de pollo al horno, piel dorada, en un plato llano |
| 13 | `do-carne-molida.png` | Carne molida guisada | carne molida guisada con sofrito y pimiento, en un plato hondo |
| 14 | `do-chuleta-frita.png` | Chuleta frita | una chuleta de cerdo frita con hueso, dorada, en un plato llano |
| 15 | `do-chicharron-cerdo.png` | Chicharrón de cerdo | trozos de chicharrón de cerdo crujiente, en un plato llano |
| 16 | `do-chicharron-pollo.png` | Chicharrón de pollo | trozos de chicharrón de pollo fritos y dorados, con una rodaja de limón verde, en un plato llano |
| 17 | `do-pescado-frito.png` | Pescado frito | un pescado entero frito, crujiente, con una rodaja de limón verde, en un plato llano ovalado |
| 18 | `do-bacalao-guisado.png` | Bacalao guisado | bacalao guisado desmenuzado con tomate, cebolla y pimiento, en un plato hondo |
| 19 | `do-arenque-guisado.png` | Arenque guisado | arenque ahumado guisado desmenuzado con cebolla y pimiento, en un plato hondo |
| 20 | `do-camarones-guisados.png` | Camarones guisados | camarones guisados en salsa criolla roja, en un plato hondo |

### Tanda 2 (21 a 40)

| # | Archivo | Alimento | Qué muestra |
|---|---|---|---|
| 21 | `do-longaniza-frita.png` | Longaniza frita | trozos de longaniza dominicana frita, dorada, en un plato llano |
| 22 | `do-maduros-fritos.png` | Plátano maduro frito | tajadas de plátano maduro frito, caramelizadas, en un plato llano |
| 23 | `do-platano-verde-hervido.png` | Plátano verde hervido | dos plátanos verdes hervidos, pelados, en un plato llano |
| 24 | `do-platano-maduro-hervido.png` | Plátano maduro hervido | un plátano maduro hervido, pelado, amarillo intenso, en un plato llano |
| 25 | `do-yuca-hervida.png` | Yuca hervida | trozos de yuca hervida, blancos, con un poco de cebolla roja por encima, en un plato llano |
| 26 | `do-batata-hervida.png` | Batata hervida | trozos de batata dominicana hervida (piel morada, pulpa crema), en un plato llano |
| 27 | `do-yautia-hervida.png` | Yautía hervida | trozos de yautía hervida, pelada, en un plato llano |
| 28 | `do-guineitos-hervidos.png` | Guineítos verdes hervidos | guineítos verdes hervidos, pelados, en un plato llano |
| 29 | `do-mofongo.png` | Mofongo | un mofongo de plátano verde majado con chicharrón, en forma de cúpula, en un plato llano |
| 30 | `do-pastelon-maduro.png` | Pastelón de plátano maduro | una porción cuadrada de pastelón de plátano maduro con relleno de carne molida, en un plato llano |
| 31 | `do-pasteles-en-hoja.png` | Pasteles en hoja | un pastel en hoja abierto sobre su hoja de plátano, masa de víveres con relleno de carne, en un plato llano |
| 32 | `do-quipe.png` | Quipe | tres quipes fritos, alargados y dorados, en un plato llano |
| 33 | `do-pastelito-pollo.png` | Pastelito de pollo (empanada frita) | dos pastelitos (empanadas fritas) de pollo, dorados, uno partido mostrando el relleno, en un plato llano |
| 34 | `do-catibia.png` | Catibía (empanada de yuca) | dos catibías (empanadas de yuca) fritas, en un plato llano |
| 35 | `do-yaniqueque.png` | Yaniqueque | un yaniqueque: disco de masa frita, fino y crujiente, en un plato llano |
| 36 | `do-bollitos-yuca.png` | Bollitos de yuca | bollitos de yuca fritos rellenos de queso, dorados, uno partido mostrando el queso, en un plato llano |
| 37 | `do-casabe.png` | Casabe | dos piezas de casabe (pan plano de yuca), sin plato, sobre la tabla de madera |
| 38 | `do-espaguetis.png` | Espaguetis a la dominicana | espaguetis a la dominicana con salsa roja y trocitos de salami, en un plato hondo |
| 39 | `do-berenjena-guisada.png` | Berenjena guisada | berenjena guisada en trozos con salsa de tomate, en un plato hondo |
| 40 | `do-tayota-guisada.png` | Tayota guisada | tayota guisada en cubos, verde clara, en un plato hondo |

### Tanda 3 (41 a 60)

| # | Archivo | Alimento | Qué muestra |
|---|---|---|---|
| 41 | `do-ensalada-rusa.png` | Ensalada rusa | ensalada rusa dominicana: papa, zanahoria y huevo con mayonesa, color rosado claro por la remolacha, en un plato hondo |
| 42 | `do-ensalada-coditos.png` | Ensalada de coditos | ensalada de coditos con mayonesa, zanahoria y pimiento, en un plato hondo |
| 43 | `do-habichuelas-con-dulce.png` | Habichuelas con dulce | habichuelas con dulce en un plato hondo, con galletitas de leche por encima |
| 44 | `do-arroz-con-leche.png` | Arroz con leche | arroz con leche cremoso con canela en polvo y una rama de canela, en un plato hondo pequeño |
| 45 | `do-majarete.png` | Majarete | majarete (crema de maíz) con canela por encima, en un plato hondo pequeño |
| 46 | `do-dulce-leche-cortada.png` | Dulce de leche cortada | dulce de leche cortada en su almíbar, en un plato hondo pequeño |
| 47 | `do-bizcocho.png` | Bizcocho dominicano con suspiro | una porción de bizcocho dominicano con suspiro blanco, en un plato de postre |
| 48 | `do-chofan.png` | Chofán (arroz frito) | chofán: arroz frito con huevo, cebollín, jamón y salsa de soya, en un plato llano |
| 49 | `do-mondongo.png` | Mondongo guisado | mondongo guisado en salsa roja, en un plato hondo |
| 50 | `do-yuca-frita.png` | Yuca frita | bastones de yuca frita, dorados, en un plato llano |
| 51 | `do-chimi.png` | Chimi (hamburguesa dominicana) | un chimi dominicano: hamburguesa en pan de agua con repollo, tomate y salsa, en un plato llano |
| 52 | `dr-chocolate-caliente.png` | Chocolate caliente con leche | una taza de chocolate caliente con leche, vista desde arriba |
| 53 | `dr-morir-sonando.png` | Morir soñando | un vaso de morir soñando (jugo de naranja con leche, color naranja claro y cremoso) con hielo, visto un poco de lado |
| 54 | `dr-mabi.png` | Mabí | un vaso de mabí (bebida de bejuco, color ámbar con espuma) con hielo, visto un poco de lado |
| 55 | `dr-jugo-naranja.png` | Jugo de naranja natural | un vaso de jugo de naranja natural, visto un poco de lado |
| 56 | `dr-cerveza.png` | Cerveza | un vaso de cerveza rubia con espuma, sin botella ni marca, visto un poco de lado |
| 57 | `dr-ron.png` | Ron | un vaso bajo de ron con hielo, sin botella ni marca, visto un poco de lado |
| 58 | `dr-refresco-cola.png` | Refresco de cola | un vaso de refresco de cola con hielo, sin lata, botella ni marca, visto un poco de lado |
| 59 | `dr-malta.png` | Malta | un vaso de malta oscura con espuma beige, sin botella ni marca, visto un poco de lado |
| 60 | `dr-limonada.png` | Limonada (con azúcar) | un vaso de limonada de limón verde con hielo, visto un poco de lado |

### Tanda 4 (61 a 80)

| # | Archivo | Alimento | Qué muestra |
|---|---|---|---|
| 61 | `dr-batida-lechosa.png` | Batida de lechosa | un vaso de batida de lechosa, color salmón y cremosa, visto un poco de lado |
| 62 | `dr-agua-coco.png` | Agua de coco | un vaso de agua de coco, transparente, junto a medio coco seco abierto, visto un poco de lado |
| 63 | `la-arepa.png` | Arepa (sin relleno) | dos arepas venezolanas sin relleno, doradas, en un plato llano |
| 64 | `la-arepa-queso.png` | Arepa con queso | una arepa abierta rellena de queso blanco rallado, en un plato llano |
| 65 | `la-empanada-carne.png` | Empanada argentina de carne (horneada) | dos empanadas argentinas de carne horneadas, con repulgue, en un plato llano |
| 66 | `la-taco-pastor.png` | Taco al pastor | dos tacos al pastor con piña, cebolla y cilantro, en un plato llano |
| 67 | `la-taco-pollo.png` | Taco de pollo | dos tacos de pollo con lechuga y tomate, en un plato llano |
| 68 | `la-burrito.png` | Burrito de frijoles y carne | un burrito de frijoles y carne cortado por la mitad mostrando el relleno, en un plato llano |
| 69 | `la-quesadilla.png` | Quesadilla de queso | una quesadilla de queso doblada y cortada en triángulos, con el queso derretido, en un plato llano |
| 70 | `la-tortilla-maiz.png` | Tortilla de maíz | tres tortillas de maíz apiladas, en un plato llano |
| 71 | `la-tortilla-harina.png` | Tortilla de harina | tres tortillas de harina apiladas, en un plato llano |
| 72 | `la-frijoles-refritos.png` | Frijoles refritos | frijoles refritos cremosos, en un plato hondo |
| 73 | `la-gallo-pinto.png` | Gallo pinto | gallo pinto: arroz con frijoles negros mezclados, en un plato llano |
| 74 | `la-pupusa-queso.png` | Pupusa de queso | dos pupusas de queso doradas, una partida mostrando el queso, en un plato llano |
| 75 | `la-ceviche.png` | Ceviche de pescado | ceviche de pescado con cebolla morada, cilantro y limón, en un plato hondo |
| 76 | `la-tamal.png` | Tamal | un tamal abierto sobre su hoja de maíz, mostrando la masa, en un plato llano |
| 77 | `la-pozole.png` | Pozole | pozole rojo con granos de maíz pozolero, en un plato hondo |
| 78 | `la-papa-huancaina.png` | Papa a la huancaína | papa a la huancaína: rodajas de papa cubiertas de salsa amarilla de queso, con huevo duro y aceituna, en un plato llano |
| 79 | `la-arroz-con-gandules.png` | Arroz con gandules (boricua) | arroz con gandules puertorriqueño, amarillo, con guandules, en un plato llano |
| 80 | `la-mofongo-camarones.png` | Mofongo relleno de camarones | mofongo en forma de cúpula relleno y rodeado de camarones en salsa criolla, en un plato hondo |

### Tanda 5 (81 a 100)

| # | Archivo | Alimento | Qué muestra |
|---|---|---|---|
| 81 | `la-tres-leches.png` | Bizcocho de tres leches | una porción de bizcocho de tres leches con merengue, húmedo, en un plato de postre |
| 82 | `la-guacamole.png` | Guacamole | guacamole con trocitos de tomate y cilantro, en un bol pequeño |
| 83 | `b-clara-huevo.png` | Clara de huevo | claras de huevo cocidas a la plancha, solo la clara, sin yema, en un plato pequeño |
| 84 | `b-pechuga-plancha.png` | Pechuga de pollo a la plancha | una pechuga de pollo a la plancha con marcas de la parrilla, entera, en un plato llano |
| 85 | `b-muslo-sin-piel.png` | Muslo de pollo sin piel | dos muslos de pollo sin piel, cocidos, en un plato llano |
| 86 | `b-res-magra.png` | Carne de res magra a la plancha | un bistec de res magra a la plancha con marcas de la parrilla, en un plato llano |
| 87 | `b-carne-molida-80-20.png` | Carne molida 80/20 cocida | carne molida de res cocida y suelta, sin salsa, en un plato hondo |
| 88 | `b-lomo-cerdo.png` | Lomo de cerdo asado | rodajas de lomo de cerdo asado, en un plato llano |
| 89 | `b-pavo-pechuga.png` | Pechuga de pavo asada | rodajas de pechuga de pavo asada, en un plato llano |
| 90 | `b-jamon-pavo.png` | Jamón de pavo | lonjas de jamón de pavo dobladas, en un plato llano |
| 91 | `b-salami.png` | Salami dominicano (sin freír) | rodajas de salami dominicano sin freír, en un plato llano |
| 92 | `b-salchicha.png` | Salchicha (hot dog) | dos salchichas tipo hot dog cocidas, sin pan, en un plato llano |
| 93 | `b-atun-agua.png` | Atún en agua (escurrido) | atún en agua escurrido y desmenuzado, sin lata, en un bol pequeño |
| 94 | `b-atun-aceite.png` | Atún en aceite (escurrido) | atún en aceite escurrido, en trozos, sin lata, en un bol pequeño |
| 95 | `b-salmon.png` | Salmón al horno | un filete de salmón al horno, en un plato llano |
| 96 | `b-sardinas.png` | Sardinas en lata (en salsa de tomate) | sardinas en salsa de tomate, sin lata, en un plato hondo pequeño |
| 97 | `b-whey.png` | Proteína whey (en polvo) | un cacito de proteína en polvo blanca dentro de un bol pequeño, sin envase ni marca |
| 98 | `b-arroz-integral.png` | Arroz integral cocido | arroz integral cocido, de color marrón claro, servido solo, en un plato hondo |
| 99 | `b-pasta.png` | Pasta cocida | pasta cocida (fusilli) sin salsa, en un plato hondo |
| 100 | `b-pan-integral.png` | Pan integral (de molde) | dos rebanadas de pan integral de molde, sin plato, sobre la tabla de madera |

### Tanda 6 (101 a 120)

| # | Archivo | Alimento | Qué muestra |
|---|---|---|---|
| 101 | `b-pan-blanco.png` | Pan blanco de molde | dos rebanadas de pan blanco de molde, sin plato, sobre la tabla de madera |
| 102 | `b-granola.png` | Granola | granola con avena tostada y nueces, sin leche, en un bol |
| 103 | `b-corn-flakes.png` | Cereal de maíz (corn flakes) | hojuelas de maíz (corn flakes) sin leche, en un bol, sin caja ni marca |
| 104 | `b-yogur-natural.png` | Yogur natural (entero) | yogur natural entero, blanco y cremoso, en un bol pequeño |
| 105 | `b-yogur-griego.png` | Yogur griego natural (descremado) | yogur griego natural espeso, en un bol pequeño |
| 106 | `b-queso-cheddar.png` | Queso cheddar | un trozo de queso cheddar anaranjado con dos lonjas cortadas, en un plato pequeño |
| 107 | `b-queso-amarillo.png` | Queso amarillo (americano, en lonjas) | lonjas de queso amarillo americano apiladas, en un plato pequeño |
| 108 | `b-mantequilla.png` | Mantequilla | un trozo de mantequilla amarilla clara con un cuchillo de untar, en un platito (el cuchillo es parte del sujeto) |
| 109 | `b-mayonesa.png` | Mayonesa | mayonesa en un bol pequeño, sin frasco ni marca |
| 110 | `b-mantequilla-mani.png` | Mantequilla de maní | mantequilla de maní cremosa en un bol pequeño, con unos maníes al lado, sin frasco ni marca |
| 111 | `b-ketchup.png` | Kétchup | kétchup en un bol pequeño, sin botella ni marca |
| 112 | `b-azucar.png` | Azúcar blanca | azúcar blanca en un bol pequeño con una cucharita (la cuchara es parte del sujeto) |
| 113 | `b-miel.png` | Miel de abeja | miel de abeja en un bol pequeño con un cazo de miel de madera (el cazo es parte del sujeto) |
| 114 | `b-chocolate-leche.png` | Chocolate con leche (barra) | onzas de una barra de chocolate con leche, sin envoltorio ni marca, en un platito |
| 115 | `b-galletas-dulces.png` | Galletas dulces | cuatro galletas dulces redondas, sin paquete ni marca, en un plato pequeño |
| 116 | `b-helado-vainilla.png` | Helado de vainilla | dos bolas de helado de vainilla en un bol pequeño |
| 117 | `b-galletas-soda.png` | Galletas de soda | cuatro galletas de soda cuadradas, sin paquete ni marca, en un plato pequeño |
| 118 | `b-mani.png` | Maní tostado | maní tostado sin cáscara, en un bol pequeño |
| 119 | `b-almendras.png` | Almendras | almendras enteras, en un bol pequeño |
| 120 | `b-papitas.png` | Papitas de bolsa | papitas fritas de bolsa (chips) en un bol, sin bolsa ni marca |

### Tanda 7 (121 a 140)

| # | Archivo | Alimento | Qué muestra |
|---|---|---|---|
| 121 | `b-papas-fritas.png` | Papas fritas | papas fritas en bastones, doradas, en un plato llano |
| 122 | `b-pizza-queso.png` | Pizza de queso | una porción triangular de pizza de queso, en un plato llano |
| 123 | `b-papa-hervida.png` | Papa hervida | papas hervidas peladas, enteras y en mitades, en un plato llano |
| 124 | `b-pure-papa.png` | Puré de papa | puré de papa cremoso, en un plato hondo |
| 125 | `b-lechuga.png` | Lechuga | hojas de lechuga verde frescas, en un plato llano |
| 126 | `b-tomate.png` | Tomate | dos tomates rojos, uno entero y otro en rodajas, en un plato llano |
| 127 | `b-pepino.png` | Pepino | un pepino, parte entero y parte en rodajas, en un plato llano |
| 128 | `b-zanahoria.png` | Zanahoria | zanahorias, una entera y otra en rodajas, en un plato llano |
| 129 | `b-brocoli.png` | Brócoli al vapor | ramitos de brócoli al vapor, verde intenso, en un plato hondo |
| 130 | `b-repollo.png` | Repollo | repollo verde rallado fino, en un plato llano |
| 131 | `b-cebolla.png` | Cebolla | una cebolla blanca entera y otra cortada en aros, en un plato llano |
| 132 | `b-aji.png` | Ají morrón / pimiento | ajíes morrones (pimientos) rojo y verde, uno entero y otro en tiras, en un plato llano |
| 133 | `b-auyama.png` | Auyama hervida | trozos de auyama hervida, anaranjada, en un plato llano |
| 134 | `b-vainitas.png` | Vainitas hervidas | vainitas (judías verdes) hervidas, en un plato llano |
| 135 | `b-maiz.png` | Maíz hervido (mazorca) | una mazorca de maíz hervida, amarilla, en un plato llano |
| 136 | `b-remolacha.png` | Remolacha hervida | remolacha hervida en rodajas, morada, en un plato llano |
| 137 | `fr-guineo-maduro.png` | Guineo maduro | dos guineos maduros enteros, amarillos, sin plato, sobre la mesa |
| 138 | `fr-lechosa.png` | Lechosa | lechosa (papaya) partida en tajadas, pulpa anaranjada, en un plato llano |
| 139 | `fr-pina.png` | Piña | piña pelada en trozos, en un plato hondo |
| 140 | `fr-china.png` | China (naranja) | una china (naranja) entera y otra partida por la mitad, en un plato llano |

### Tanda 8 (141 a 153)

| # | Archivo | Alimento | Qué muestra |
|---|---|---|---|
| 141 | `fr-sandia.png` | Sandía | tajadas triangulares de sandía, en un plato llano |
| 142 | `fr-melon.png` | Melón | tajadas de melón cantalupo, pulpa naranja clara, en un plato llano |
| 143 | `fr-manzana.png` | Manzana | una manzana roja entera y otra partida en gajos, en un plato llano |
| 144 | `fr-uvas.png` | Uvas | un racimo de uvas verdes, en un plato llano |
| 145 | `fr-fresas.png` | Fresas | fresas enteras, en un bol pequeño |
| 146 | `fr-chinola.png` | Chinola (pulpa) | chinolas (maracuyá) partidas por la mitad mostrando la pulpa amarilla con semillas, en un plato llano |
| 147 | `fr-guanabana.png` | Guanábana | una guanábana partida mostrando la pulpa blanca, en un plato llano |
| 148 | `fr-zapote.png` | Zapote (mamey) | un zapote (mamey) partido mostrando la pulpa color salmón y su semilla, en un plato llano |
| 149 | `fr-limon.png` | Limón (jugo) | limones verdes, uno partido por la mitad, junto a un vasito de jugo de limón, en un plato pequeño |
| 150 | `fr-coco.png` | Coco (pulpa) | trozos de pulpa de coco blanca y medio coco seco abierto, en un plato llano |
| 151 | `fr-aguacate.png` | Aguacate | un aguacate partido por la mitad, uno con semilla, en un plato llano |
| 152 | `fr-guayaba.png` | Guayaba | guayabas, una entera y otra partida mostrando la pulpa rosada, en un plato llano |
| 153 | `fr-nispero.png` | Níspero | nísperos (zapotes chicos de piel marrón), uno partido mostrando la pulpa marrón clara, en un plato llano |
