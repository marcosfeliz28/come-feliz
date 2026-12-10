# Cotejo de fuentes de alimentos locales · 10 dic. 2026

En `src/data/foods-latam.ts`, blob `472a75548c555160dce3d164205752516aaac0b0`, se encontraron **187 registros; 87 sin fuente explícita**. La lista pedida de 83 no está identificada inequívocamente. No se atribuyen las cifras existentes a USDA, CoFID u otras fuentes por parecido. No se cambiaron valores ni se integraron datos.

Siguiente paso: contrastar el libro `docs/revision-nutricional/Come_Feliz_revision_nutricional.xlsx` y `base-nutricional/populares_rd_latam_verificados.csv` por preparación exacta. Si no hay coincidencia, reconstruir receta por ingredientes pesados, aceite realmente absorbido y rendimiento cocido. Usar fuente primaria para cada ingrediente (por ejemplo [FoodData Central](https://fdc.nal.usda.gov/)) y marcar la cifra calculada como estimación, no como coincidencia directa. El inventario es de pendientes, no son 87 referencias nutricionales asignadas.

```csv
id;nombre_es;proxima_fuente_a_validar;estado
do-mangu;Mangú;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-salami-frito;Salami dominicano frito;Etiqueta del producto y preparación exactos; no atribuir sin marca/fórmula;PENDIENTE_VALIDACION
do-queso-frito;Queso de freír frito;Etiqueta del producto y preparación exactos; no atribuir sin marca/fórmula;PENDIENTE_VALIDACION
do-arroz-blanco;Arroz blanco (con aceite);Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-concon;Concón;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-habichuelas-rojas;Habichuelas rojas guisadas;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-habichuelas-negras;Habichuelas negras guisadas;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-habichuelas-blancas;Habichuelas blancas guisadas;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-guandules-guisados;Guandules guisados;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-moro-guandules;Moro de guandules;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-moro-habichuelas-rojas;Moro de habichuelas rojas;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-locrio-pollo;Locrio de pollo;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-locrio-salami;Locrio de salami;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-arroz-con-pollo;Arroz con pollo;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-sancocho;Sancocho;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-asopao-pollo;Asopao de pollo;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-pollo-guisado;Pollo guisado;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-pollo-frito;Pollo frito;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-pica-pollo;Pica pollo;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-res-guisada;Res guisada;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-carne-molida;Carne molida guisada;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-cerdo-guisado;Cerdo guisado;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-chicharron-cerdo;Chicharrón de cerdo;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-chicharron-pollo;Chicharrón de pollo;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-chivo-guisado;Chivo guisado;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-rabo-guisado;Rabo guisado (rabo encendido);Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-pescado-frito;Pescado frito;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-bacalao-guisado;Bacalao guisado;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-arenque-guisado;Arenque guisado;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-camarones-guisados;Camarones guisados;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-yautia-hervida;Yautía hervida;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-guineitos-hervidos;Guineítos verdes hervidos;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-mofongo;Mofongo;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-pastelon-maduro;Pastelón de plátano maduro;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-pasteles-en-hoja;Pasteles en hoja;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-quipe;Quipe;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-pastelito-pollo;Pastelito de pollo (empanada frita);Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-catibia;Catibía (empanada de yuca);Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-yaniqueque;Yaniqueque;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-bollitos-yuca;Bollitos de yuca;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-pan-sobao;Pan sobao;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-espaguetis;Espaguetis a la dominicana;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-berenjena-guisada;Berenjena guisada;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-tayota-guisada;Tayota guisada;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-ensalada-verde;Ensalada verde (sin aderezo);Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-ensalada-rusa;Ensalada rusa;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-ensalada-coditos;Ensalada de coditos;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-habichuelas-con-dulce;Habichuelas con dulce;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-arroz-con-leche;Arroz con leche;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-majarete;Majarete;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-dulce-leche-cortada;Dulce de leche cortada;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-bizcocho;Bizcocho dominicano con suspiro;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-chofan;Chofán (arroz frito);Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-mondongo;Mondongo guisado;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
do-chimi;Chimi (hamburguesa dominicana);Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
dr-chocolate-caliente;Chocolate caliente con leche;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
dr-avena-caliente;Avena caliente (con leche y azúcar);Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
dr-morir-sonando;Morir soñando;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
dr-jugo-chinola;Jugo de chinola (con azúcar);Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
dr-mabi;Mabí;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
dr-cafe-azucar;Café con azúcar;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
dr-malta;Malta;Etiqueta del producto y preparación exactos; no atribuir sin marca/fórmula;PENDIENTE_VALIDACION
dr-batida-lechosa;Batida de lechosa;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-arepa-queso;Arepa con queso;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-empanada-carne;Empanada argentina de carne (horneada);Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-taco-pastor;Taco al pastor;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-taco-pollo;Taco de pollo;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-burrito;Burrito de frijoles y carne;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-quesadilla;Quesadilla de queso;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-frijoles-refritos;Frijoles refritos;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-gallo-pinto;Gallo pinto;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-pupusa-queso;Pupusa de queso;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-ceviche;Ceviche de pescado;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-tamal;Tamal;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-pozole;Pozole;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-papa-huancaina;Papa a la huancaína;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-arroz-con-gandules;Arroz con gandules (boricua);Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-mofongo-camarones;Mofongo relleno de camarones;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-tres-leches;Bizcocho de tres leches;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-flan;Flan de caramelo;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
la-guacamole;Guacamole;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
b-lomo-cerdo;Lomo de cerdo asado;Buscar fuente directa equivalente o calcular receta con ingredientes trazables y rendimiento final;PENDIENTE_VALIDACION
b-salami;Salami dominicano (sin freír);Etiqueta del producto y preparación exactos; no atribuir sin marca/fórmula;PENDIENTE_VALIDACION
b-salchicha;Salchicha (hot dog);Etiqueta del producto y preparación exactos; no atribuir sin marca/fórmula;PENDIENTE_VALIDACION
b-whey;Proteína whey (en polvo);Etiqueta del producto y preparación exactos; no atribuir sin marca/fórmula;PENDIENTE_VALIDACION
b-granola;Granola;Etiqueta del producto y preparación exactos; no atribuir sin marca/fórmula;PENDIENTE_VALIDACION
b-galletas-dulces;Galletas dulces;Etiqueta del producto y preparación exactos; no atribuir sin marca/fórmula;PENDIENTE_VALIDACION
```
