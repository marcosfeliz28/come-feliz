# Semáforo 16-b: alimentos que cambian de color

Generado por `src/lib/__tests__/semaforo16bReport.test.ts` (`SEMAFORO_16B_REPORT=1 npx jest semaforo16bReport`) con el motor de la app.
Criterio: `semaforo-experimental-2026-12-07`. **Pendiente de revisión nutricional.** El semáforo sigue apagado de inicio.

## Qué cambia

Topes nuevos por 100 g, después del corte de proteínas y de los topes de grupo:

| Nutriente | Nunca verde (como máximo amarillo) | Como máximo naranja |
|---|---|---|
| Sodio | > 600 mg (sal > 1,5 g) | > 1500 mg |
| Grasa saturada | > 5 g | > 10 g |

- El primer escalón son los umbrales «alto» del etiquetado frontal de la Food Standards Agency del Reino Unido (Department of Health / FSA, *Guide to creating a front of pack nutrition label*, 2016): sal > 1,5 g/100 g (sodio > 0,6 g) y grasa saturada > 5 g/100 g.
- El segundo escalón (sodio > 1500 mg, saturada > 10 g → como máximo naranja) es un corte **propio y experimental** de Come Feliz, no de la FSA. Se eligió naranja, no rojo, como los demás topes; queda a criterio del profesional.
- Un valor justo en el umbral no aplica el tope. Si el alimento ya tenía un tope de grupo (procesado, frito, dulce, bebida) que lo dejaba igual, conserva ese motivo.
- Algunos alimentos que antes salían «sin color (azúcar añadido)» ahora tienen color: con el tope, los dos extremos del rango de azúcar dan el mismo color.

## Resumen

- Alimentos revisados: **13739** (187 de la app + lista genérica completa).
- Cambian: **361** (por sodio: 97; por grasa saturada: 264; otros motivos: 0).
- En la lista de la app: 1. Genéricas preferidas (las que salen primero al buscar): 351.

| Antes → ahora | Alimentos |
|---|---:|
| verde → amarillo | 291 |
| verde → naranja | 39 |
| amarillo → naranja | 24 |
| sin color (azúcar añadido) → amarillo | 6 |
| sin color (azúcar añadido) → naranja | 1 |

## Lista completa

Orden: lista de la app, genéricas preferidas y resto de genéricas; por nombre dentro de cada grupo.

| ID | Alimento | Lista | Sodio (mg/100 g) | Grasa saturada (g/100 g) | Antes | Ahora | Motivo |
|---|---|---|---:|---:|---|---|---|
| b-carne-molida-80-20 | Carne molida 80/20 cocida | app | 91 | 6,5 | verde | amarillo | tope de grasa saturada |
| US173577 | Aceite de pescado, hígado de bacalao | genérica (preferida) | 0 | 22,6 | verde | naranja | tope de grasa saturada |
| US2710096 | Ajíes jalapeños | genérica (preferida) | 716 | 0,1 | verde | amarillo | tope de sodio |
| US170150 | Ajonjolí | genérica (preferida) | 11 | 7,0 | verde | amarillo | tope de grasa saturada |
| US167602 | Alga marina, EMI-TSUNOMATA cultivada en Canadá, seca | genérica (preferida) | 4331 | 0,5 | verde | naranja | tope de sodio |
| US170495 | Alga, espirulina, seca | genérica (preferida) | 1048 | 2,6 | verde | amarillo | tope de sodio |
| US170496 | Alga, wakame, cruda | genérica (preferida) | 872 | 0,1 | verde | amarillo | tope de sodio |
| US171975 | Almejas, cocidas | genérica (preferida) | 1202 | 0,2 | verde | amarillo | tope de sodio |
| US173668 | Arenque ahumado | genérica (preferida) | 918 | 2,8 | verde | amarillo | tope de sodio |
| US171503 | Asado de pavo, deshuesado, congelado, sazonado, carne blanca y oscura, crudo | genérica (preferida) | 678 | 0,7 | verde | amarillo | tope de sodio |
| US2707474 | Bistec suizo con salsa de carne (gravy), sin carne | genérica (preferida) | 689 | 1,6 | verde | amarillo | tope de sodio |
| US2705823 | Bistec, tipo de carne sin especificar, grasa consumida sin especificar | genérica (preferida) | 367 | 5,3 | verde | amarillo | tope de grasa saturada |
| US2706367 | Camarones, enlatados | genérica (preferida) | 870 | 0,2 | verde | amarillo | tope de sodio |
| US2706366 | Camarones, secos | genérica (preferida) | 2175 | 0,5 | verde | naranja | tope de sodio |
| US174422 | Carne de caza, bisonte, molida, cocida, asada en sartén | genérica (preferida) | 73 | 6,5 | verde | amarillo | tope de grasa saturada |
| US2705848 | Carne de res en olla (pot roast) | genérica (preferida) | 370 | 6,1 | verde | amarillo | tope de grasa saturada |
| US169473 | Carne de res molida 70% magra, cocida (sofrita) | genérica (preferida) | 96 | 6,9 | verde | amarillo | tope de grasa saturada |
| US171799 | Carne de res molida 80% magra, cocida (sofrita) | genérica (preferida) | 91 | 6,5 | verde | amarillo | tope de grasa saturada |
| US174034 | Carne de res molida 85% magra, cocida (sofrita) | genérica (preferida) | 89 | 5,8 | verde | amarillo | tope de grasa saturada |
| US172148 | Carne de res, costilla, costillas de lomo (back ribs), con hueso, solo magro separable, recortada a 0" de grasa, select, cocida, braseada | genérica (preferida) | 68 | 7,1 | verde | amarillo | tope de grasa saturada |
| US173101 | Carne de res, de Nueva Zelanda, importada, cube roll, magro y grasa separables, cocida, asada rápido | genérica (preferida) | 49 | 7,0 | verde | amarillo | tope de grasa saturada |
| US173099 | Carne de res, de Nueva Zelanda, importada, rollo de ojo de paleta, magro y grasa separables, cocida, braseada | genérica (preferida) | 37 | 5,2 | verde | amarillo | tope de grasa saturada |
| US173398 | Carne de res, filete de falda (plate), deshuesada, falda externa, magro y grasa separables, recortada a 0" de grasa, choice, cocida, a la parrilla | genérica (preferida) | 70 | 7,7 | verde | amarillo | tope de grasa saturada |
| US173399 | Carne de res, filete de falda (plate), deshuesada, falda externa, magro y grasa separables, recortada a 0" de grasa, select, cocida, a la parrilla | genérica (preferida) | 69 | 6,9 | verde | amarillo | tope de grasa saturada |
| US173397 | Carne de res, filete de falda (plate), deshuesada, falda externa, magro y grasa separables, recortada a 0" de grasa, todos los grados, cocida, a la parrilla | genérica (preferida) | 70 | 7,4 | verde | amarillo | tope de grasa saturada |
| US173377 | Carne de res, filete de falda (plate), deshuesada, falda externa, solo magro separable, recortada a 0" de grasa, choice, cocida, a la parrilla | genérica (preferida) | 71 | 7,0 | verde | amarillo | tope de grasa saturada |
| US173378 | Carne de res, filete de falda (plate), deshuesada, falda externa, solo magro separable, recortada a 0" de grasa, choice, cruda | genérica (preferida) | 68 | 5,8 | verde | amarillo | tope de grasa saturada |
| US173379 | Carne de res, filete de falda (plate), deshuesada, falda externa, solo magro separable, recortada a 0" de grasa, select, cocida, a la parrilla | genérica (preferida) | 70 | 6,1 | verde | amarillo | tope de grasa saturada |
| US172141 | Carne de res, filete de falda (plate), deshuesada, falda externa, solo magro separable, recortada a 0" de grasa, select, cruda | genérica (preferida) | 65 | 5,3 | verde | amarillo | tope de grasa saturada |
| US172140 | Carne de res, filete de falda (plate), deshuesada, falda externa, solo magro separable, recortada a 0" de grasa, todos los grados, cocida, a la parrilla | genérica (preferida) | 71 | 6,7 | verde | amarillo | tope de grasa saturada |
| US173376 | Carne de res, filete de falda (plate), deshuesada, falda externa, solo magro separable, recortada a 0" de grasa, todos los grados, cruda | genérica (preferida) | 67 | 5,6 | verde | amarillo | tope de grasa saturada |
| US173396 | Carne de res, filete de falda (plate), deshuesada, falda interna, magro y grasa separables, recortada a 0" de grasa, choice, cocida, a la parrilla | genérica (preferida) | 63 | 5,5 | verde | amarillo | tope de grasa saturada |
| US172159 | Carne de res, filete de falda (plate), deshuesada, falda interna, magro y grasa separables, recortada a 0" de grasa, choice, cruda | genérica (preferida) | 65 | 5,0 | verde | amarillo | tope de grasa saturada |
| US173395 | Carne de res, filete de falda (plate), deshuesada, falda interna, magro y grasa separables, recortada a 0" de grasa, todos los grados, cocida, a la parrilla | genérica (preferida) | 63 | 5,1 | verde | amarillo | tope de grasa saturada |
| US173064 | Carne de res, filete de lomo alto, deshuesada, magro y grasa separables, recortada a 1/8" de grasa, choice, cocida, a la parrilla | genérica (preferida) | 91 | 5,5 | verde | amarillo | tope de grasa saturada |
| US173401 | Carne de res, filete de ribeye, deshuesada, sin labio, magro y grasa separables, recortada a 0" de grasa, select, cocida, a la parrilla | genérica (preferida) | 58 | 7,2 | verde | amarillo | tope de grasa saturada |
| US173055 | Carne de res, filete de tapa de ribeye, deshuesada, solo magro separable, recortada a 0" de grasa, choice, cocida, a la parrilla | genérica (preferida) | 86 | 6,0 | verde | amarillo | tope de grasa saturada |
| US173054 | Carne de res, filete de tapa de ribeye, deshuesada, solo magro separable, recortada a 0" de grasa, todos los grados, cocida, a la parrilla | genérica (preferida) | 86 | 5,6 | verde | amarillo | tope de grasa saturada |
| US172117 | Carne de res, lomo corto, filete porterhouse, magro y grasa separables, recortada a 1/8" de grasa, select, cocida, a la parrilla | genérica (preferida) | 63 | 6,8 | verde | amarillo | tope de grasa saturada |
| US172116 | Carne de res, lomo corto, filete porterhouse, magro y grasa separables, recortada a 1/8" de grasa, select, cruda | genérica (preferida) | 42 | 5,7 | verde | amarillo | tope de grasa saturada |
| US173072 | Carne de res, lomo, filete de lomo alto, deshuesada, con labio, magro y grasa separables, recortada a 1/8" de grasa, choice, cruda | genérica (preferida) | 44 | 5,7 | verde | amarillo | tope de grasa saturada |
| US171774 | Carne de res, lomo, filete de lomo alto, deshuesada, con labio, magro y grasa separables, recortada a 1/8" de grasa, select, cruda | genérica (preferida) | 45 | 5,2 | verde | amarillo | tope de grasa saturada |
| US171775 | Carne de res, lomo, filete de lomo alto, deshuesada, con labio, magro y grasa separables, recortada a 1/8" de grasa, todos los grados, cruda | genérica (preferida) | 44 | 5,5 | verde | amarillo | tope de grasa saturada |
| US173061 | Carne de res, lomo, filete de tapa de solomillo superior, deshuesada, magro y grasa separables, recortada a 1/8" de grasa, todos los grados, cocida, a la parrilla | genérica (preferida) | 89 | 5,3 | verde | amarillo | tope de grasa saturada |
| US171801 | Carne de res, molida, 75% carne magra / 25% grasa, pan de carne, cocida, horneada | genérica (preferida) | 70 | 6,4 | verde | amarillo | tope de grasa saturada |
| US171798 | Carne de res, molida, 80% carne magra / 20% grasa, hamburguesa, cocida, a la sartén | genérica (preferida) | 83 | 6,0 | verde | amarillo | tope de grasa saturada |
| US171800 | Carne de res, molida, 80% carne magra / 20% grasa, pan de carne, cocida, horneada | genérica (preferida) | 67 | 6,2 | verde | amarillo | tope de grasa saturada |
| US172161 | Carne de res, molida, contenido de grasa sin especificar, cocida | genérica (preferida) | 85 | 5,6 | verde | amarillo | tope de grasa saturada |
| US172126 | Carne de res, paleta, clod de paleta, blade superior, filete, magro y grasa separables, recortada a 0" de grasa, choice, cocida, a la parrilla | genérica (preferida) | 78 | 5,4 | verde | amarillo | tope de grasa saturada |
| US173368 | Carne de res, paleta, clod de paleta, blade superior, filete, magro y grasa separables, recortada a 0" de grasa, todos los grados, cocida, a la parrilla | genérica (preferida) | 77 | 5,1 | verde | amarillo | tope de grasa saturada |
| US2706332 | Caviar | genérica (preferida) | 1500 | 4,1 | verde | amarillo | tope de sodio |
| US167832 | Cerdo, fresco, lomo, centro de costilla (asados), con hueso, porción magra y grasa separables, cocido, asado | genérica (preferida) | 91 | 5,4 | verde | amarillo | tope de grasa saturada |
| US168301 | Cerdo, fresco, lomo, centro de costilla (asados), deshuesado, porción magra y grasa separables, cocido, asado | genérica (preferida) | 48 | 5,3 | verde | amarillo | tope de grasa saturada |
| US167830 | Cerdo, fresco, lomo, centro de costilla (chuletas), con hueso, porción magra y grasa separables, cocido, estofado | genérica (preferida) | 70 | 5,4 | verde | amarillo | tope de grasa saturada |
| US168293 | Cerdo, fresco, lomo, centro de costilla (chuletas), con hueso, porción magra y grasa separables, cocido, frito en sartén | genérica (preferida) | 84 | 5,1 | verde | amarillo | tope de grasa saturada |
| US167891 | Cerdo, fresco, lomo, centro de costilla (chuletas), deshuesado, porción magra y grasa separables, cocido, a la parrilla | genérica (preferida) | 62 | 5,8 | verde | amarillo | tope de grasa saturada |
| US167890 | Cerdo, fresco, lomo, centro de costilla (chuletas), deshuesado, porción magra y grasa separables, cocido, estofado | genérica (preferida) | 40 | 6,1 | verde | amarillo | tope de grasa saturada |
| US167896 | Cerdo, fresco, lomo, costillas estilo campestre, porción magra y grasa separables, cocidas, estofadas | genérica (preferida) | 58 | 6,3 | verde | amarillo | tope de grasa saturada |
| US169200 | Cerdo, fresco, lomo, costillas estilo campestre, porción magra y grasa separables, con hueso, cocido, a la parrilla | genérica (preferida) | 81 | 5,3 | verde | amarillo | tope de grasa saturada |
| US168306 | Cerdo, fresco, lomo, costillas estilo campestre, solo porción magra separable, cocido, estofado | genérica (preferida) | 60 | 5,1 | verde | amarillo | tope de grasa saturada |
| US167820 | Cerdo, fresco, lomo, entero, porción magra y grasa separables, cocido, a la parrilla | genérica (preferida) | 62 | 5,2 | verde | amarillo | tope de grasa saturada |
| US167819 | Cerdo, fresco, lomo, entero, porción magra y grasa separables, cocido, estofado | genérica (preferida) | 48 | 5,1 | verde | amarillo | tope de grasa saturada |
| US168261 | Cerdo, fresco, paleta, (Boston butt), sección de la paleta (bistecs), solo porción magra separable, cocido, estofado | genérica (preferida) | 60 | 5,0 | verde | amarillo | tope de grasa saturada |
| US167852 | Cerdo, fresco, paleta, sección de la paleta, Boston (asados), solo porción magra separable, cocido, asado | genérica (preferida) | 88 | 5,2 | verde | amarillo | tope de grasa saturada |
| US167851 | Cerdo, fresco, paleta, sección de la paleta, Boston (bistecs), porción magra y grasa separables, cocido, a la parrilla | genérica (preferida) | 69 | 6,0 | verde | amarillo | tope de grasa saturada |
| US168276 | Cerdo, fresco, vísceras y subproductos, lengua, cocido, estofado | genérica (preferida) | 109 | 6,5 | verde | amarillo | tope de grasa saturada |
| US2708470 | Cereal, cuadritos de arroz | genérica (preferida) | 813 | 0,4 | verde | amarillo | tope de sodio |
| US2708452 | Cereal, cuadritos de maíz | genérica (preferida) | 729 | 0,3 | verde | amarillo | tope de sodio |
| US2708453 | Cereal, hojuelas de maíz, simples | genérica (preferida) | 703 | 0,2 | verde | amarillo | tope de sodio |
| US2708482 | Cereal, otro, simple | genérica (preferida) | 605 | 0,6 | verde | amarillo | tope de sodio |
| US2708471 | Cereal, tipo K, simple | genérica (preferida) | 680 | 0,3 | verde | amarillo | tope de sodio |
| US173018 | Cereales listos para comer, BARBARA'S PUFFINS, original | genérica (preferida) | 704 | 0,0 | verde | amarillo | tope de sodio |
| US172983 | Cereales listos para comer, MALT-O-MEAL, Arroz crujiente | genérica (preferida) | 924 | 0,0 | verde | amarillo | tope de sodio |
| US172982 | Cereales listos para comer, MALT-O-MEAL, BERRY COLOSSAL CRUNCH | genérica (preferida) | 633 | 1,2 | sin color (azúcar añadido) | amarillo | tope de sodio |
| US174631 | Cereales listos para comer, MALT-O-MEAL, COLOSSAL CRUNCH | genérica (preferida) | 806 | 2,2 | sin color (azúcar añadido) | amarillo | tope de sodio |
| US173895 | Cereales listos para comer, MALT-O-MEAL, CORN BURSTS | genérica (preferida) | 855 | 0,1 | sin color (azúcar añadido) | amarillo | tope de sodio |
| US173001 | Cereales listos para comer, MALT-O-MEAL, Fruity DYNO-BITES | genérica (preferida) | 630 | 0,6 | sin color (azúcar añadido) | amarillo | tope de sodio |
| US173909 | Cereales listos para comer, MALT-O-MEAL, MARSHMALLOW MATEYS | genérica (preferida) | 667 | 0,7 | verde | amarillo | tope de sodio |
| US174621 | Cereales listos para comer, QUAKER, HONEY GRAHAM OH!S | genérica (preferida) | 679 | 5,7 | sin color (azúcar añadido) | amarillo | tope de sodio |
| US173890 | Cereales listos para comer, QUAKER, KING VITAMAN | genérica (preferida) | 825 | 1,6 | verde | amarillo | tope de sodio |
| US173886 | Cereales listos para comer, QUAKER, QUAKER CRUNCHY BRAN | genérica (preferida) | 759 | 2,0 | verde | amarillo | tope de sodio |
| US173003 | Cereales listos para comer, RALSTON Corn Biscuits | genérica (preferida) | 767 | 0,2 | verde | amarillo | tope de sodio |
| US172994 | Cereales, QUAKER, Grits instantáneos, sabor jamón y queso, secos | genérica (preferida) | 1930 | 1,1 | verde | naranja | tope de sodio |
| US172992 | Cereales, QUAKER, Grits instantáneos, sabor Redeye Gravy y jamón campestre, secos | genérica (preferida) | 1805 | 0,2 | verde | naranja | tope de sodio |
| US172993 | Cereales, QUAKER, Instant Grits con sabor a queso americano, secos | genérica (preferida) | 1518 | 1,1 | verde | naranja | tope de sodio |
| US171656 | Cereales, QUAKER, sémola de maíz (grits), instantánea, natural, seca | genérica (preferida) | 1121 | 0,4 | verde | amarillo | tope de sodio |
| US173898 | Cereales, QUAKER, sémola de maíz instantánea, sabor queso cheddar, seca | genérica (preferida) | 1644 | 1,3 | verde | naranja | tope de sodio |
| US169279 | Chucrut, enlatado, sólidos y líquido | genérica (preferida) | 661 | 0,0 | verde | amarillo | tope de sodio |
| US172204 | Clara de huevo en polvo | genérica (preferida) | 1280 | 0,0 | verde | amarillo | tope de sodio |
| US172206 | Cobertura de queso parmesano, sin grasa | genérica (preferida) | 1150 | 3,1 | verde | amarillo | tope de sodio |
| US174301 | Concentrado de proteína de soya, producido por lavado ácido | genérica (preferida) | 900 | 0,1 | verde | amarillo | tope de sodio |
| US172482 | Cordero, antebrazo (foreshank), magro y grasa separables, recortado a 1/4" de grasa, choice, cocido, braseado | genérica (preferida) | 72 | 5,6 | verde | amarillo | tope de grasa saturada |
| US172589 | Cordero, australiano, importado, fresco, chuleta de costilla, french (limpia), con hueso, solo magro separable, recortado a 1/8" de grasa, cocido, a la parrilla | genérica (preferida) | 85 | 5,7 | verde | amarillo | tope de grasa saturada |
| US172661 | Cordero, australiano, importado, fresco, chuleta de costilla, french (limpia), sin grasa externa, con hueso, solo magro separable, recortado a 0" de grasa, cocido, a la parrilla | genérica (preferida) | 85 | 5,6 | verde | amarillo | tope de grasa saturada |
| US174898 | Cordero, australiano, importado, fresco, chuleta de costilla, limpia (frenched), sin membrana, con hueso, carne magra y grasa separables, recortada a 0 pulg de grasa, cocida, a la parrilla | genérica (preferida) | 82 | 8,5 | verde | amarillo | tope de grasa saturada |
| US174890 | Cordero, australiano, importado, fresco, costillar, asado, limpio (frenched), con hueso, solo carne magra separable, recortada a 1/8 pulg de grasa, cocido, asado | genérica (preferida) | 67 | 6,8 | verde | amarillo | tope de grasa saturada |
| US172658 | Cordero, australiano, importado, fresco, pierna, parte inferior, deshuesado, magro y grasa separables, recortado a 1/8" de grasa, cocido, asado al horno | genérica (preferida) | 69 | 5,2 | verde | amarillo | tope de grasa saturada |
| US172659 | Cordero, australiano, importado, fresco, pierna, parte inferior, deshuesado, magro y grasa separables, recortado a 1/8" de grasa, crudo | genérica (preferida) | 80 | 5,4 | verde | amarillo | tope de grasa saturada |
| US174895 | Cordero, australiano, importado, fresco, pierna, sin pata, con hueso, carne magra y grasa separables, recortada a 1/8 pulg de grasa, cocida, asada | genérica (preferida) | 77 | 5,5 | verde | amarillo | tope de grasa saturada |
| US174350 | Cordero, carnes variadas y subproductos, sesos, cocidos, fritos en sartén | genérica (preferida) | 157 | 5,7 | verde | amarillo | tope de grasa saturada |
| US172514 | Cordero, de Nueva Zelanda, importado, antebrazo, magro y grasa separables, cocido, braseado | genérica (preferida) | 74 | 5,6 | verde | amarillo | tope de grasa saturada |
| US172626 | Cordero, de Nueva Zelanda, importado, chuletas de cuello, solo magro separable, cocido, braseado | genérica (preferida) | 97 | 6,1 | verde | amarillo | tope de grasa saturada |
| US172561 | Cordero, de Nueva Zelanda, importado, congelado, pierna, entera (pierna trasera y solomillo), magro y grasa separables, recortado a 1/8" de grasa, cocido, asado al horno | genérica (preferida) | 44 | 6,8 | verde | amarillo | tope de grasa saturada |
| US172610 | Cordero, de Nueva Zelanda, importado, pechuga, solo magro separable, cocido, braseado | genérica (preferida) | 86 | 6,0 | verde | amarillo | tope de grasa saturada |
| US172632 | Cordero, de Nueva Zelanda, importado, pierna trasera (hind-shank), magro y grasa separables, cocido, braseado | genérica (preferida) | 69 | 5,4 | verde | amarillo | tope de grasa saturada |
| US174371 | Cordero, jarrete delantero, carne magra y grasa separables, recortada a 1/8 pulg de grasa, cocido, estofado | genérica (preferida) | 72 | 5,6 | verde | amarillo | tope de grasa saturada |
| US172539 | Cordero, menudencias y subproductos, páncreas, cocido, braseado | genérica (preferida) | 52 | 6,8 | verde | amarillo | tope de grasa saturada |
| US174449 | Cordero, Nueva Zelanda, importado, chuletas de paleta cortadas en cuadro, solo carne magra separable, cocidas, estofadas | genérica (preferida) | 59 | 5,5 | verde | amarillo | tope de grasa saturada |
| US173814 | Cordero, Nueva Zelanda, importado, congelado, paleta entera (brazo y cuchilla), solo carne magra separable, cocido, estofado | genérica (preferida) | 56 | 6,8 | verde | amarillo | tope de grasa saturada |
| US174440 | Cordero, Nueva Zelanda, importado, flap, sin hueso, solo carne magra separable, cocido, estofado | genérica (preferida) | 54 | 5,1 | verde | amarillo | tope de grasa saturada |
| US174327 | Cordero, paleta entera (brazo y cuchilla), solo carne magra separable, recortada a 1/4 pulg de grasa, Choice, cocida, estofada | genérica (preferida) | 79 | 6,2 | verde | amarillo | tope de grasa saturada |
| US174331 | Cordero, paleta, brazo, solo carne magra separable, recortada a 1/4 pulg de grasa, Choice, cocido, estofado | genérica (preferida) | 76 | 5,0 | verde | amarillo | tope de grasa saturada |
| US174335 | Cordero, paleta, cuchilla, solo carne magra separable, recortada a 1/4 pulg de grasa, Choice, cocida, estofada | genérica (preferida) | 79 | 6,4 | verde | amarillo | tope de grasa saturada |
| US174373 | Cordero, pierna entera (jarrete y sirloin), carne magra y grasa separables, recortada a 1/8 pulg de grasa, Choice, cocida, asada | genérica (preferida) | 67 | 5,9 | verde | amarillo | tope de grasa saturada |
| US172485 | Cordero, pierna, mitad de pierna trasera (shank half), magro y grasa separables, recortado a 1/4" de grasa, choice, cocido, asado al horno | genérica (preferida) | 65 | 5,1 | verde | amarillo | tope de grasa saturada |
| US171971 | Crustáceos, camarón, especies mixtas, cocidos, calor húmedo (puede contener aditivos para retener humedad) | genérica (preferida) | 947 | 0,5 | verde | amarillo | tope de sodio |
| US171972 | Crustáceos, camarón, especies mixtas, enlatados | genérica (preferida) | 870 | 0,2 | verde | amarillo | tope de sodio |
| US174202 | Crustáceos, cangrejo real de Alaska, cocido, calor húmedo | genérica (preferida) | 1072 | 0,1 | verde | amarillo | tope de sodio |
| US175164 | Crustáceos, cangrejo real de Alaska, crudo | genérica (preferida) | 836 | 0,1 | verde | amarillo | tope de sodio |
| US172008 | Crustáceos, cangrejo, reina, cocidos, calor húmedo | genérica (preferida) | 691 | 0,2 | verde | amarillo | tope de sodio |
| US2705827 | Falda de res (flank), cocida | genérica (preferida) | 370 | 5,0 | verde | amarillo | tope de grasa saturada |
| US169065 | Frijoles, chili, barbacoa, estilo rancho, cocidos | genérica (preferida) | 725 | 0,1 | verde | amarillo | tope de sodio |
| US2707422 | Guisantes de wasabi | genérica (preferida) | 300 | 5,3 | verde | amarillo | tope de grasa saturada |
| US171797 | Hamburguesa de res 80% magra, a la parrilla (solo carne) | genérica (preferida) | 75 | 6,8 | verde | amarillo | tope de grasa saturada |
| US2706875 | Hígados de pollo picados con huevos y cebolla | genérica (preferida) | 1047 | 5,3 | verde | amarillo | tope de sodio |
| US170895 | Huevo, clara, deshidratada, estabilizada, con glucosa reducida | genérica (preferida) | 1299 | 0,1 | verde | amarillo | tope de sodio |
| US173427 | Huevo, clara, seco, en polvo, estabilizado, reducido en glucosa | genérica (preferida) | 1238 | 0,0 | verde | amarillo | tope de sodio |
| US173426 | Huevo, clara, seco, hojuelas, estabilizado, reducido en glucosa | genérica (preferida) | 1156 | 0,0 | verde | amarillo | tope de sodio |
| US172188 | Huevo, entero, seco | genérica (preferida) | 476 | 15,1 | verde | naranja | tope de grasa saturada |
| US173425 | Huevo, entero, seco, estabilizado, reducido en glucosa | genérica (preferida) | 548 | 13,2 | verde | naranja | tope de grasa saturada |
| US2707175 | Huevo, solo yema, cocida, con grasa añadida | genérica (preferida) | 172 | 10,4 | amarillo | naranja | tope de grasa saturada |
| US2707173 | Huevo, solo yema, cocida, grasa sin especificar | genérica (preferida) | 172 | 10,4 | amarillo | naranja | tope de grasa saturada |
| US2707172 | Huevo, solo yema, crudo | genérica (preferida) | 48 | 9,6 | verde | amarillo | tope de grasa saturada |
| US173422 | Huevo, yema, crudo, congelado, azucarado, pasteurizado | genérica (preferida) | 70 | 7,1 | sin color (azúcar añadido) | amarillo | tope de grasa saturada |
| US173421 | Huevo, yema, crudo, congelado, pasteurizado | genérica (preferida) | 67 | 8,6 | verde | amarillo | tope de grasa saturada |
| US172184 | Huevo, yema, crudo, fresco | genérica (preferida) | 48 | 9,6 | verde | amarillo | tope de grasa saturada |
| US173428 | Huevo, yema, seco | genérica (preferida) | 149 | 20,3 | amarillo | naranja | tope de grasa saturada |
| US170876 | Leche en polvo entera | genérica (preferida) | 371 | 16,7 | verde | naranja | tope de grasa saturada |
| US173454 | Leche, seca, entero, sin vitamina D añadida | genérica (preferida) | 371 | 16,7 | verde | naranja | tope de grasa saturada |
| US167821 | Lomo de cerdo, asado | genérica (preferida) | 59 | 5,4 | verde | amarillo | tope de grasa saturada |
| US172430 | Maní crudo | genérica (preferida) | 18 | 6,3 | verde | amarillo | tope de grasa saturada |
| US174263 | Maní español, crudo | genérica (preferida) | 22 | 7,1 | verde | amarillo | tope de grasa saturada |
| US173807 | Maní español, tostado en aceite, sin sal | genérica (preferida) | 6 | 7,6 | verde | amarillo | tope de grasa saturada |
| US174261 | Maní tostado con sal | genérica (preferida) | 320 | 8,7 | verde | amarillo | tope de grasa saturada |
| US173806 | Maní tostado sin sal | genérica (preferida) | 6 | 7,7 | verde | amarillo | tope de grasa saturada |
| US173808 | Maní valencia, tostado en aceite, sin sal | genérica (preferida) | 6 | 7,9 | verde | amarillo | tope de grasa saturada |
| US174264 | Maní virginia, tostado en aceite, con sal | genérica (preferida) | 433 | 6,3 | verde | amarillo | tope de grasa saturada |
| US173809 | Maní virginia, tostado en aceite, sin sal | genérica (preferida) | 6 | 6,3 | verde | amarillo | tope de grasa saturada |
| US172431 | Maní, español, tostado en aceite, con sal | genérica (preferida) | 433 | 7,6 | verde | amarillo | tope de grasa saturada |
| US174260 | Maní, todos los tipos, cocido, hervido, con sal | genérica (preferida) | 751 | 3,1 | verde | amarillo | tope de sodio |
| US175258 | Maní, todos los tipos, tostado en aceite, sin sal | genérica (preferida) | 6 | 8,7 | verde | amarillo | tope de grasa saturada |
| US174262 | Maní, todos los tipos, tostado en seco, con sal | genérica (preferida) | 410 | 7,7 | verde | amarillo | tope de grasa saturada |
| US172432 | Maní, valencia, crudo | genérica (preferida) | 1 | 7,3 | verde | amarillo | tope de grasa saturada |
| US172434 | Maní, virginia, crudo | genérica (preferida) | 10 | 6,4 | verde | amarillo | tope de grasa saturada |
| US2707540 | Mantequilla de maní, baja en azúcar | genérica (preferida) | 292 | 10,2 | amarillo | naranja | tope de grasa saturada |
| US2707538 | Mantequilla de maní, baja en sodio | genérica (preferida) | 17 | 10,3 | sin color (azúcar añadido) | naranja | tope de grasa saturada |
| US2707539 | Mantequilla de maní, baja en sodio y baja en azúcar | genérica (preferida) | 154 | 10,3 | amarillo | naranja | tope de grasa saturada |
| US172460 | Mantequilla de maní, con trocitos, fortificada con vitaminas y minerales | genérica (preferida) | 366 | 8,0 | verde | amarillo | tope de grasa saturada |
| US172459 | Mantequilla de maní, cremosa, fortificada con vitaminas y minerales | genérica (preferida) | 420 | 10,1 | verde | naranja | tope de grasa saturada |
| US2707542 | Mantequilla de maní, fortificada con vitaminas y minerales | genérica (preferida) | 420 | 10,1 | verde | naranja | tope de grasa saturada |
| US174214 | Moluscos, almeja, especies mixtas, cruda | genérica (preferida) | 601 | 0,2 | verde | amarillo | tope de sodio |
| US172010 | Moluscos, sepia, especies mixtas, cocidos, calor húmedo | genérica (preferida) | 744 | 0,2 | verde | amarillo | tope de sodio |
| US167742 | Moluscos, vieira (de bahía y de mar), cocida, al vapor | genérica (preferida) | 667 | 0,2 | verde | amarillo | tope de sodio |
| US170569 | Nueces de Brasil | genérica (preferida) | 3 | 16,1 | amarillo | naranja | tope de grasa saturada |
| US171853 | Panqueques, trigo integral, mezcla seca, incompleta | genérica (preferida) | 1632 | 0,0 | amarillo | naranja | tope de sodio |
| US172774 | Panqueques, trigo sarraceno, mezcla seca, incompleta | genérica (preferida) | 684 | 0,4 | verde | amarillo | tope de sodio |
| US168106 | Papad | genérica (preferida) | 1745 | 1,1 | verde | naranja | tope de sodio |
| US2707429 | Papad, a la parrilla o asado | genérica (preferida) | 1745 | 1,1 | verde | naranja | tope de sodio |
| US167717 | Pasta para untar de extracto de levadura | genérica (preferida) | 3380 | 0,0 | amarillo | naranja | tope de sodio |
| US171100 | Paté de foie gras, enlatado (paté de hígado de ganso), ahumado | genérica (preferida) | 697 | 14,4 | verde | naranja | tope de grasa saturada |
| US174468 | Pato, silvestre, carne y piel, crudo | genérica (preferida) | 56 | 5,0 | verde | amarillo | tope de grasa saturada |
| US2706120 | Pavo, carne blanca u oscura, ahumado, sin piel consumida | genérica (preferida) | 996 | 1,4 | verde | amarillo | tope de sodio |
| US2706117 | Pavo, carne blanca u oscura, guisado, sin piel consumida | genérica (preferida) | 610 | 0,6 | verde | amarillo | tope de sodio |
| US167713 | Pavo, carne clara u oscura, ahumada, cocida, sin piel ni hueso | genérica (preferida) | 996 | 1,4 | verde | amarillo | tope de sodio |
| US2706230 | Pescado, ahumado | genérica (preferida) | 763 | 0,2 | verde | amarillo | tope de sodio |
| US174188 | Pescado, caviar, negro y rojo, granulado | genérica (preferida) | 1500 | 4,1 | verde | amarillo | tope de sodio |
| US174199 | Pescado, eglefino (haddock), ahumado | genérica (preferida) | 763 | 0,2 | verde | amarillo | tope de sodio |
| US175149 | Pescado, esturión, especies mixtas, ahumado | genérica (preferida) | 739 | 1,0 | verde | amarillo | tope de sodio |
| US2706279 | Pescado, pámpano, a la parrilla | genérica (preferida) | 290 | 5,0 | verde | amarillo | tope de grasa saturada |
| US2706278 | Pescado, pámpano, horneado o a la parrilla | genérica (preferida) | 296 | 5,5 | verde | amarillo | tope de grasa saturada |
| US2706277 | Pescado, pámpano, sin especificar | genérica (preferida) | 296 | 5,5 | verde | amarillo | tope de grasa saturada |
| US173712 | Pescado, pescado blanco, especies mixtas, ahumado | genérica (preferida) | 1019 | 0,2 | verde | amarillo | tope de sodio |
| US2706292 | Pescado, salmón, ahumado | genérica (preferida) | 672 | 0,9 | verde | amarillo | tope de sodio |
| US173687 | Pescado, salmón, chinook, ahumado | genérica (preferida) | 672 | 0,9 | verde | amarillo | tope de sodio |
| US2706633 | Pimiento verde relleno, estilo puertorriqueño | genérica (preferida) | 732 | 2,1 | verde | amarillo | tope de sodio |
| US170107 | Pimientos, chile picante, rojo, enlatado, sin semillas, sólidos y líquidos | genérica (preferida) | 1173 | 0,0 | verde | amarillo | tope de sodio |
| US172401 | Pollo, para guisar, carne y piel, cocido, guisado | genérica (preferida) | 73 | 5,1 | verde | amarillo | tope de grasa saturada |
| US173640 | Pollo, para guisar, carne y piel, y menudencias y cuello, crudo | genérica (preferida) | 71 | 5,5 | verde | amarillo | tope de grasa saturada |
| US171516 | Pollo, parrillero, rotisserie, BBQ, ala, solo carne | genérica (preferida) | 725 | 2,1 | verde | amarillo | tope de sodio |
| US171071 | Pollo, parrilleros o para freír, espaldar, carne con piel, cocido, asado | genérica (preferida) | 87 | 5,8 | verde | amarillo | tope de grasa saturada |
| US171072 | Pollo, parrilleros o para freír, espaldar, carne con piel, cocido, guisado | genérica (preferida) | 64 | 5,0 | verde | amarillo | tope de grasa saturada |
| US171121 | Pollo, parrilleros o para freír, rotisserie, sazón original, ala, solo carne, cocida | genérica (preferida) | 725 | 2,2 | verde | amarillo | tope de sodio |
| US2707468 | Pollo, sin carne, sin especificar | genérica (preferida) | 709 | 1,5 | verde | amarillo | tope de sodio |
| US169886 | Pollo, vegetariano (sin carne) | genérica (preferida) | 709 | 1,5 | verde | amarillo | tope de sodio |
| US171289 | Producto de queso, procesado pasteurizado, americano, fortificado con vitamina D | genérica (preferida) | 1279 | 12,9 | verde | naranja | tope de grasa saturada |
| US174276 | Proteína de soya aislada | genérica (preferida) | 1005 | 0,4 | verde | amarillo | tope de sodio |
| US2705769 | Queso crema, sin grasa | genérica (preferida) | 702 | 0,6 | verde | amarillo | tope de sodio |
| US2705777 | Queso de imitación | genérica (preferida) | 670 | 5,8 | verde | amarillo | tope de sodio |
| US168089 | Queso de imitación, americano o cheddar, bajo en colesterol | genérica (preferida) | 670 | 5,8 | verde | amarillo | tope de sodio |
| US168098 | Queso monterey, bajo en grasa | genérica (preferida) | 781 | 14,0 | amarillo | naranja | tope de grasa saturada |
| US167735 | Queso mozzarella, bajo en sodio | genérica (preferida) | 16 | 10,9 | verde | naranja | tope de grasa saturada |
| US169051 | Queso mozzarella, sin grasa | genérica (preferida) | 743 | 0,0 | verde | amarillo | tope de sodio |
| US169050 | Queso muenster, bajo en grasa | genérica (preferida) | 600 | 10,9 | amarillo | naranja | tope de grasa saturada |
| US2705768 | Queso para untar, base de queso americano o Cheddar, reducido en grasa | genérica (preferida) | 1102 | 5,7 | verde | amarillo | tope de sodio |
| US170848 | Queso parmesano | genérica (preferida) | 1175 | 14,8 | verde | naranja | tope de grasa saturada |
| US167705 | Queso parmesano, bajo en sodio | genérica (preferida) | 63 | 19,1 | verde | naranja | tope de grasa saturada |
| US169080 | Queso procesado pasteurizado, americano, bajo en grasa | genérica (preferida) | 1789 | 4,4 | amarillo | naranja | tope de sodio |
| US168124 | Queso suizo, bajo en sodio | genérica (preferida) | 14 | 17,7 | verde | naranja | tope de grasa saturada |
| US170896 | Queso untable, base de queso americano o cheddar, reducido en grasa | genérica (preferida) | 1102 | 5,7 | verde | amarillo | tope de sodio |
| US2705770 | Queso, alimento de queso procesado | genérica (preferida) | 1279 | 12,9 | verde | naranja | tope de grasa saturada |
| US170863 | Queso, americano, sin grasa o libre de grasa | genérica (preferida) | 1316 | 0,0 | verde | amarillo | tope de sodio |
| US173439 | Queso, bajo en grasa, cheddar o colby | genérica (preferida) | 873 | 4,3 | verde | amarillo | tope de sodio |
| US173440 | Queso, bajo en sodio, cheddar o colby | genérica (preferida) | 21 | 20,8 | amarillo | naranja | tope de grasa saturada |
| US2705710 | Queso, Cheddar, reducido en grasa | genérica (preferida) | 628 | 12,6 | verde | naranja | tope de grasa saturada |
| US171292 | Queso, cheddar, reducido en grasa (incluye alimentos del Programa de Distribución de Alimentos del USDA) | genérica (preferida) | 628 | 12,6 | verde | naranja | tope de grasa saturada |
| US2705739 | Queso, Cheddar, reducido en sodio | genérica (preferida) | 21 | 20,8 | amarillo | naranja | tope de grasa saturada |
| US171295 | Queso, cheddar, sin grasa o libre de grasa | genérica (preferida) | 1000 | 0,0 | verde | amarillo | tope de sodio |
| US2705772 | Queso, con vino | genérica (preferida) | 1279 | 12,9 | verde | naranja | tope de grasa saturada |
| US172207 | Queso, crema, sin grasa | genérica (preferida) | 702 | 0,6 | verde | amarillo | tope de sodio |
| US172197 | Queso, de cabra, tipo duro | genérica (preferida) | 423 | 24,6 | amarillo | naranja | tope de grasa saturada |
| US2705718 | Queso, Gruyere | genérica (preferida) | 714 | 18,9 | amarillo | naranja | tope de grasa saturada |
| US171242 | Queso, gruyère | genérica (preferida) | 714 | 18,9 | amarillo | naranja | tope de grasa saturada |
| US172216 | Queso, Mexicano, mezcla, reducida en grasa | genérica (preferida) | 776 | 11,6 | verde | naranja | tope de grasa saturada |
| US2705742 | Queso, mezcla mexicana, reducido en grasa | genérica (preferida) | 776 | 11,6 | verde | naranja | tope de grasa saturada |
| US2705721 | Queso, Monterey, reducido en grasa | genérica (preferida) | 781 | 14,0 | amarillo | naranja | tope de grasa saturada |
| US171244 | Queso, mozzarella, baja humedad, parcialmente descremado | genérica (preferida) | 666 | 11,3 | verde | naranja | tope de grasa saturada |
| US170900 | Queso, mozzarella, baja humedad, parcialmente descremado, rallado | genérica (preferida) | 682 | 11,5 | verde | naranja | tope de grasa saturada |
| US170847 | Queso, mozzarella, leche parcialmente descremada | genérica (preferida) | 619 | 10,1 | verde | naranja | tope de grasa saturada |
| US2705724 | Queso, Mozzarella, reducido en sodio | genérica (preferida) | 16 | 10,9 | verde | naranja | tope de grasa saturada |
| US2705723 | Queso, Mozzarella, semidescremado | genérica (preferida) | 699 | 11,7 | verde | naranja | tope de grasa saturada |
| US2705722 | Queso, Mozzarella, sin especificar | genérica (preferida) | 699 | 11,7 | verde | naranja | tope de grasa saturada |
| US2705725 | Queso, Mozzarella, sin grasa o libre de grasa | genérica (preferida) | 743 | 0,0 | verde | amarillo | tope de sodio |
| US2705727 | Queso, Muenster, reducido en grasa | genérica (preferida) | 600 | 10,9 | amarillo | naranja | tope de grasa saturada |
| US173452 | Queso, parmesano, seco rallado, reducido en grasa | genérica (preferida) | 1529 | 13,3 | amarillo | naranja | tope de sodio |
| US2705731 | Queso, Parmesano, seco rallado, sin grasa | genérica (preferida) | 1150 | 3,1 | verde | amarillo | tope de sodio |
| US170849 | Queso, port de salut | genérica (preferida) | 534 | 16,7 | amarillo | naranja | tope de grasa saturada |
| US172215 | Queso, provolone, reducido en grasa | genérica (preferida) | 615 | 11,3 | verde | naranja | tope de grasa saturada |
| US2705750 | Queso, ricotta | genérica (preferida) | 102 | 6,0 | verde | amarillo | tope de grasa saturada |
| US2705736 | Queso, suizo, reducido en sodio | genérica (preferida) | 14 | 17,7 | verde | naranja | tope de grasa saturada |
| US170897 | Queso, suizo, sin grasa o libre de grasa | genérica (preferida) | 1000 | 0,0 | verde | amarillo | tope de sodio |
| US168608 | Res, alimentada con pasto, molido, crudo | genérica (preferida) | 68 | 5,3 | verde | amarillo | tope de grasa saturada |
| US168661 | Res, asado chuck eye, deshuesado, America's Beef Roast, porción magra y grasa separables, recortado a 0 pulg de grasa, Choice, crudo | genérica (preferida) | 80 | 5,1 | verde | amarillo | tope de grasa saturada |
| US168660 | Res, asado chuck eye, deshuesado, America's Beef Roast, porción magra y grasa separables, recortado a 0 pulg de grasa, todos los grados, crudo | genérica (preferida) | 81 | 5,0 | verde | amarillo | tope de grasa saturada |
| US171210 | Res, asado de costilla (rib eye), con hueso, con tira de grasa (lip-on), solo carne magra, recortado a 1/8" de grasa, choice, cocido, asado al horno | genérica (preferida) | 68 | 5,6 | verde | amarillo | tope de grasa saturada |
| US170836 | Res, asado de costilla (rib eye), con hueso, con tira de grasa (lip-on), solo carne magra, recortado a 1/8" de grasa, todos los grados, cocido, asado al horno | genérica (preferida) | 69 | 5,3 | verde | amarillo | tope de grasa saturada |
| US170842 | Res, asado de costilla (rib eye), deshuesado, con tira de grasa (lip-on), solo carne magra, recortado a 1/8" de grasa, choice, cocido, asado al horno | genérica (preferida) | 54 | 5,2 | verde | amarillo | tope de grasa saturada |
| US171215 | Res, asado de paleta (chuck eye), deshuesado, America's Beef Roast, carne magra y grasa, recortado a 0" de grasa, choice, cocido, asado al horno | genérica (preferida) | 75 | 6,5 | verde | amarillo | tope de grasa saturada |
| US171216 | Res, asado de paleta (chuck eye), deshuesado, America's Beef Roast, carne magra y grasa, recortado a 0" de grasa, select, cocido, asado al horno | genérica (preferida) | 76 | 6,2 | verde | amarillo | tope de grasa saturada |
| US170820 | Res, asado de paleta (chuck eye), deshuesado, America's Beef Roast, carne magra y grasa, recortado a 0" de grasa, todos los grados, cocido, asado al horno | genérica (preferida) | 76 | 6,3 | verde | amarillo | tope de grasa saturada |
| US169434 | Res, bistec de falda (flank), porción magra y grasa separables, recortado a 0 pulg de grasa, Choice, cocido, estofado | genérica (preferida) | 70 | 6,9 | verde | amarillo | tope de grasa saturada |
| US168610 | Res, bistec de falda (flank), solo porción magra separable, recortado a 0 pulg de grasa, Choice, cocido, estofado | genérica (preferida) | 72 | 5,5 | verde | amarillo | tope de grasa saturada |
| US168725 | Res, bistec de solomillo, porción magra y grasa separables, recortado a 1/8 pulg de grasa, Select, cocido, a la parrilla | genérica (preferida) | 57 | 6,5 | verde | amarillo | tope de grasa saturada |
| US169543 | Res, bistec de solomillo, porción magra y grasa separables, recortado a 1/8 pulg de grasa, todos los grados, cocido, a la parrilla | genérica (preferida) | 54 | 6,7 | verde | amarillo | tope de grasa saturada |
| US2705830 | Res, bistec, costilla ojo (ribeye), solo carne magra consumida | genérica (preferida) | 364 | 5,8 | verde | amarillo | tope de grasa saturada |
| US2705835 | Res, bistec, lomo de tira (strip), grasa consumida sin especificar | genérica (preferida) | 361 | 5,5 | verde | amarillo | tope de grasa saturada |
| US2705825 | Res, bistec, paleta (chuck) | genérica (preferida) | 380 | 5,7 | verde | amarillo | tope de grasa saturada |
| US2705824 | Res, bistec, sin especificar | genérica (preferida) | 369 | 5,3 | verde | amarillo | tope de grasa saturada |
| US2705832 | Res, bistec, solomillo (sirloin), grasa consumida sin especificar | genérica (preferida) | 361 | 5,5 | verde | amarillo | tope de grasa saturada |
| US2705840 | Res, bistec, T-bone, solo carne magra consumida | genérica (preferida) | 373 | 5,0 | verde | amarillo | tope de grasa saturada |
| US169527 | Res, cadera (round), punta de cadera (tip round), porción magra y grasa separables, recortado a 1/8 pulg de grasa, Choice, crudo | genérica (preferida) | 58 | 5,0 | verde | amarillo | tope de grasa saturada |
| US2705849 | Res, carne para guisar | genérica (preferida) | 370 | 6,1 | verde | amarillo | tope de grasa saturada |
| US170195 | Res, carnes variadas y subproductos, timo (molleja), cocido, braseado | genérica (preferida) | 116 | 8,6 | verde | amarillo | tope de grasa saturada |
| US170194 | Res, carnes variadas y subproductos, timo (molleja), crudo | genérica (preferida) | 96 | 7,0 | verde | amarillo | tope de grasa saturada |
| US168663 | Res, compuesto de cortes de venta al detalle recortados, porción magra y grasa separables, recortado a 1/8 pulg de grasa, Select, cocido | genérica (preferida) | 51 | 6,2 | verde | amarillo | tope de grasa saturada |
| US169487 | Res, compuesto de cortes de venta al detalle recortados, porción magra y grasa separables, recortado a 1/8 pulg de grasa, Select, crudo | genérica (preferida) | 51 | 5,2 | verde | amarillo | tope de grasa saturada |
| US169484 | Res, compuesto de cortes de venta al detalle recortados, porción magra y grasa separables, recortado a 1/8 pulg de grasa, todos los grados, cocido | genérica (preferida) | 50 | 6,8 | verde | amarillo | tope de grasa saturada |
| US170206 | Res, compuesto de cortes minoristas recortados, carne magra y grasa, recortado a 0" de grasa, choice, cocido | genérica (preferida) | 62 | 5,0 | verde | amarillo | tope de grasa saturada |
| US168615 | Res, costilla, costillas cortas, solo porción magra separable, Choice, cocido, estofado | genérica (preferida) | 58 | 7,7 | verde | amarillo | tope de grasa saturada |
| US170622 | Res, costilla, extremo grande (costillas 6-9), solo carne magra, recortada a 0" de grasa, choice, cocida, asada al horno | genérica (preferida) | 73 | 6,0 | verde | amarillo | tope de grasa saturada |
| US170621 | Res, costilla, extremo grande (costillas 6-9), solo carne magra, recortada a 0" de grasa, todos los grados, cocida, asada al horno | genérica (preferida) | 73 | 5,3 | verde | amarillo | tope de grasa saturada |
| US170219 | Res, costilla, extremo pequeño (costillas 10-12), carne magra y grasa, recortada a 0" de grasa, todos los grados, cocida, a la parrilla (broiled) | genérica (preferida) | 56 | 5,7 | verde | amarillo | tope de grasa saturada |
| US169436 | Res, costilla, ojo, extremo pequeño (costillas 10-12), porción magra y grasa separables, recortado a 0 pulg de grasa, Choice, cocido, a la parrilla | genérica (preferida) | 53 | 6,5 | verde | amarillo | tope de grasa saturada |
| US169464 | Res, lomo corto, bistec T-bone, porción magra y grasa separables, recortado a 0 pulg de grasa, todos los grados, cocido, a la parrilla | genérica (preferida) | 67 | 6,1 | verde | amarillo | tope de grasa saturada |
| US169465 | Res, lomo corto, bistec T-bone, porción magra y grasa separables, recortado a 0 pulg de grasa, USDA Choice, cocido, a la parrilla | genérica (preferida) | 67 | 6,5 | verde | amarillo | tope de grasa saturada |
| US169466 | Res, lomo corto, bistec T-bone, porción magra y grasa separables, recortado a 0 pulg de grasa, USDA Select, cocido, a la parrilla | genérica (preferida) | 68 | 5,5 | verde | amarillo | tope de grasa saturada |
| US174713 | Res, lomo, bistec de lomo alto, sin hueso, con tapa, carne magra y grasa separables, recortada a 1/8 pulg de grasa, Select, cocido, a la parrilla | genérica (preferida) | 50 | 6,1 | verde | amarillo | tope de grasa saturada |
| US170240 | Res, lomo, bistec de lomo superior (top loin), deshuesado, sin tira de grasa, carne magra y grasa, recortado a 0" de grasa, choice, cocido, a la parrilla | genérica (preferida) | 59 | 5,1 | verde | amarillo | tope de grasa saturada |
| US174704 | Res, lomo, bistec de tapa de sirloin superior, sin hueso, carne magra y grasa separables, recortada a 1/8 pulg de grasa, Choice, cocido, a la parrilla | genérica (preferida) | 91 | 5,1 | verde | amarillo | tope de grasa saturada |
| US174707 | Res, lomo, bistec de tapa de sirloin superior, sin hueso, carne magra y grasa separables, recortada a 1/8 pulg de grasa, Choice, crudo | genérica (preferida) | 80 | 5,1 | verde | amarillo | tope de grasa saturada |
| US174705 | Res, lomo, bistec de tapa de sirloin superior, sin hueso, carne magra y grasa separables, recortada a 1/8 pulg de grasa, Select, cocido, a la parrilla | genérica (preferida) | 78 | 5,7 | verde | amarillo | tope de grasa saturada |
| US168720 | Res, lomo, lomo superior, porción magra y grasa separables, recortado a 1/8 pulg de grasa, Select, cocido, a la parrilla | genérica (preferida) | 57 | 6,0 | verde | amarillo | tope de grasa saturada |
| US169539 | Res, lomo, lomo superior, porción magra y grasa separables, recortado a 1/8 pulg de grasa, todos los grados, cocido, a la parrilla | genérica (preferida) | 54 | 6,6 | verde | amarillo | tope de grasa saturada |
| US174024 | Res, lomo, punta de solomillo inferior, filete tri-tip, carne magra y grasa separables, recortada a 0 pulg de grasa, todos los grados, cocido, a la parrilla | genérica (preferida) | 72 | 5,7 | verde | amarillo | tope de grasa saturada |
| US174040 | Res, molida, 75% carne magra / 25% grasa, en migajas, cocida, dorada en sartén | genérica (preferida) | 93 | 6,9 | verde | amarillo | tope de grasa saturada |
| US174039 | Res, molida, 75% carne magra / 25% grasa, hamburguesa, cocida, asada en sartén | genérica (preferida) | 87 | 6,3 | verde | amarillo | tope de grasa saturada |
| US174032 | Res, molida, 85% carne magra / 15% grasa, hamburguesa, cocida, a la parrilla | genérica (preferida) | 72 | 5,9 | verde | amarillo | tope de grasa saturada |
| US174033 | Res, molida, 85% carne magra / 15% grasa, hamburguesa, cocida, asada en sartén | genérica (preferida) | 79 | 5,3 | verde | amarillo | tope de grasa saturada |
| US174035 | Res, molida, 85% carne magra / 15% grasa, pastel de carne, cocido, horneado | genérica (preferida) | 64 | 5,5 | verde | amarillo | tope de grasa saturada |
| US168650 | Res, molido, 70% magra / 30% grasa, hamburguesa cocida, en plancha | genérica (preferida) | 92 | 6,1 | verde | amarillo | tope de grasa saturada |
| US169474 | Res, molido, 70% magra / 30% grasa, pastel de carne, cocido, horneado | genérica (preferida) | 73 | 6,1 | verde | amarillo | tope de grasa saturada |
| US174717 | Res, Nueva Zelanda, importada, pecho extremo del ombligo, solo carne magra separable, cocido, estofado | genérica (preferida) | 39 | 5,5 | verde | amarillo | tope de grasa saturada |
| US169557 | Res, ojo de costilla (rib eye), extremo pequeño (costillas 10-12), porción magra y grasa separables, recortado a 0 pulg de grasa, todos los grados, cocido, a la parrilla | genérica (preferida) | 56 | 5,7 | verde | amarillo | tope de grasa saturada |
| US170797 | Res, paleta (chuck eye), costillas estilo campestre, deshuesadas, solo carne magra, recortadas a 0" de grasa, choice, cocidas, braseadas | genérica (preferida) | 69 | 5,4 | verde | amarillo | tope de grasa saturada |
| US169492 | Res, paleta (chuck), asado de brazuelo (arm pot roast), porción magra y grasa separables, recortado a 1/8 pulg de grasa, Select, cocido, estofado | genérica (preferida) | 50 | 7,3 | verde | amarillo | tope de grasa saturada |
| US168667 | Res, paleta (chuck), asado de brazuelo (arm pot roast), porción magra y grasa separables, recortado a 1/8 pulg de grasa, todos los grados, cocido, estofado | genérica (preferida) | 50 | 7,6 | verde | amarillo | tope de grasa saturada |
| US170614 | Res, paleta, asado de brazo, carne magra y grasa, recortado a 0" de grasa, select, cocido, braseado | genérica (preferida) | 48 | 6,9 | verde | amarillo | tope de grasa saturada |
| US170215 | Res, paleta, asado de cuchilla, solo carne magra, recortado a 0" de grasa, todos los grados, cocido, braseado | genérica (preferida) | 71 | 5,2 | verde | amarillo | tope de grasa saturada |
| US170814 | Res, paleta, asado o bistec de cuchilla inferior, deshuesado, carne magra y grasa, recortado a 0" de grasa, choice, crudo | genérica (preferida) | 76 | 5,9 | verde | amarillo | tope de grasa saturada |
| US170815 | Res, paleta, asado o bistec de cuchilla inferior, deshuesado, carne magra y grasa, recortado a 0" de grasa, select, crudo | genérica (preferida) | 77 | 5,5 | verde | amarillo | tope de grasa saturada |
| US170813 | Res, paleta, asado o bistec de cuchilla inferior, deshuesado, carne magra y grasa, recortado a 0" de grasa, todos los grados, crudo | genérica (preferida) | 76 | 5,7 | verde | amarillo | tope de grasa saturada |
| US171211 | Res, paleta, bistec de centro de cuchilla inferior, deshuesado, corte Denver, carne magra y grasa, recortado a 0" de grasa, choice, cocido, a la parrilla | genérica (preferida) | 73 | 6,0 | verde | amarillo | tope de grasa saturada |
| US171214 | Res, paleta, bistec de centro de cuchilla inferior, deshuesado, corte Denver, carne magra y grasa, recortado a 0" de grasa, choice, crudo | genérica (preferida) | 75 | 5,1 | verde | amarillo | tope de grasa saturada |
| US171212 | Res, paleta, bistec de centro de cuchilla inferior, deshuesado, corte Denver, carne magra y grasa, recortado a 0" de grasa, select, cocido, a la parrilla | genérica (preferida) | 73 | 5,3 | verde | amarillo | tope de grasa saturada |
| US170816 | Res, paleta, bistec de centro de cuchilla inferior, deshuesado, corte Denver, carne magra y grasa, recortado a 0" de grasa, todos los grados, cocido, a la parrilla | genérica (preferida) | 73 | 5,7 | verde | amarillo | tope de grasa saturada |
| US170201 | Res, paleta, bistec de centro de cuchilla inferior, deshuesado, corte Denver, solo carne magra, recortado a 0" de grasa, choice, cocido, a la parrilla | genérica (preferida) | 73 | 5,6 | verde | amarillo | tope de grasa saturada |
| US170605 | Res, paleta, bistec de centro de cuchilla inferior, deshuesado, corte Denver, solo carne magra, recortado a 0" de grasa, todos los grados, cocido, a la parrilla | genérica (preferida) | 73 | 5,3 | verde | amarillo | tope de grasa saturada |
| US171219 | Res, paleta, bistec de cuchilla inferior, deshuesado, carne magra y grasa, recortado a 0" de grasa, select, cocido, braseado | genérica (preferida) | 66 | 6,6 | verde | amarillo | tope de grasa saturada |
| US171217 | Res, paleta, bistec de cuchilla inferior, deshuesado, carne magra y grasa, recortado a 0" de grasa, todos los grados, cocido, braseado | genérica (preferida) | 65 | 7,3 | verde | amarillo | tope de grasa saturada |
| US169432 | Res, pecho (brisket), mitad plana, porción magra y grasa separables, recortado a 1/8 pulg de grasa, Select, cocido, estofado | genérica (preferida) | 49 | 6,9 | verde | amarillo | tope de grasa saturada |
| US170212 | Res, pecho (brisket), mitad punta, solo carne magra, recortado a 0" de grasa, todos los grados, cocido, braseado | genérica (preferida) | 77 | 5,2 | verde | amarillo | tope de grasa saturada |
| US168745 | Res, plato (plate), bistec de entraña externa (skirt), solo porción magra separable, recortado a 0 pulg de grasa, todos los grados, cocido, a la parrilla | genérica (preferida) | 94 | 6,0 | verde | amarillo | tope de grasa saturada |
| US2705822 | Res, sin especificar | genérica (preferida) | 372 | 5,2 | verde | amarillo | tope de grasa saturada |
| US168729 | Res, sirloin superior, bistec, porción magra y grasa separables, recortado a 1/8 pulg de grasa, Choice, cocido, a la parrilla | genérica (preferida) | 54 | 6,2 | verde | amarillo | tope de grasa saturada |
| US169550 | Res, sirloin superior, bistec, porción magra y grasa separables, recortado a 1/8 pulg de grasa, Choice, cocido, frito en sartén | genérica (preferida) | 71 | 8,2 | verde | amarillo | tope de grasa saturada |
| US168727 | Res, sirloin superior, bistec, porción magra y grasa separables, recortado a 1/8 pulg de grasa, todos los grados, cocido, a la parrilla | genérica (preferida) | 56 | 5,6 | verde | amarillo | tope de grasa saturada |
| US168726 | Res, sirloin superior, bistec, porción magra y grasa separables, recortado a 1/8 pulg de grasa, todos los grados, crudo | genérica (preferida) | 52 | 5,1 | verde | amarillo | tope de grasa saturada |
| US169453 | Res, vísceras y subproductos, páncreas, cocido, estofado | genérica (preferida) | 60 | 5,9 | verde | amarillo | tope de grasa saturada |
| US168630 | Res, vísceras y subproductos, res separada mecánicamente, crudo | genérica (preferida) | 57 | 11,8 | verde | naranja | tope de grasa saturada |
| US170556 | Semillas de auyama (calabaza) | genérica (preferida) | 7 | 8,7 | verde | amarillo | tope de grasa saturada |
| US2707580 | Semillas de calabaza, con sal | genérica (preferida) | 477 | 8,4 | verde | amarillo | tope de grasa saturada |
| US2707579 | Semillas de calabaza, sin especificar | genérica (preferida) | 18 | 8,5 | verde | amarillo | tope de grasa saturada |
| US2707581 | Semillas de calabaza, sin sal | genérica (preferida) | 18 | 8,5 | verde | amarillo | tope de grasa saturada |
| US170152 | Semillas, granos de ajonjolí, tostados, sin sal añadida (descascarados) | genérica (preferida) | 39 | 6,7 | verde | amarillo | tope de grasa saturada |
| US170596 | Semillas, granos de semilla de algodón, tostados (sin glándulas) | genérica (preferida) | 25 | 9,7 | verde | amarillo | tope de grasa saturada |
| US170557 | Semillas, granos de semilla de calabaza (auyama), tostados, sin sal | genérica (preferida) | 18 | 8,5 | verde | amarillo | tope de grasa saturada |
| US170191 | Semillas, mantequilla de ajonjolí, pasta | genérica (preferida) | 12 | 7,1 | verde | amarillo | tope de grasa saturada |
| US169415 | Semillas, pepitas de calabaza, tostadas, con sal agregada | genérica (preferida) | 256 | 8,5 | verde | amarillo | tope de grasa saturada |
| US170151 | Semillas, semillas de ajonjolí, enteras, asadas y tostadas | genérica (preferida) | 11 | 6,7 | verde | amarillo | tope de grasa saturada |
| US168601 | Semillas, semillas de calabaza, enteras, tostadas, con sal agregada | genérica (preferida) | 2541 | 3,7 | amarillo | naranja | tope de sodio |
| US171281 | Suero de leche (whey), ácido, en polvo | genérica (preferida) | 968 | 0,3 | verde | amarillo | tope de sodio |
| US171283 | Suero de leche (whey), dulce, en polvo | genérica (preferida) | 1079 | 0,7 | verde | amarillo | tope de sodio |
| US173429 | Sustituto de huevo, en polvo | genérica (preferida) | 800 | 3,8 | verde | amarillo | tope de sodio |
| US172198 | Sustituto de queso, mozzarella | genérica (preferida) | 685 | 3,7 | verde | amarillo | tope de sodio |
| US174363 | Ternera, carnes variadas y subproductos, páncreas, cocido, estofado | genérica (preferida) | 68 | 5,0 | verde | amarillo | tope de grasa saturada |
| US173827 | Ternera, costilla, carne magra y grasa separables, cocida, asada | genérica (preferida) | 92 | 5,4 | verde | amarillo | tope de grasa saturada |
| US173825 | Ternera, lomo, carne magra y grasa separables, cocida, asada | genérica (preferida) | 93 | 5,3 | verde | amarillo | tope de grasa saturada |
| US173824 | Ternera, lomo, carne magra y grasa separables, cocida, estofada | genérica (preferida) | 80 | 6,7 | verde | amarillo | tope de grasa saturada |
| US175287 | Ternera, solomillo (sirloin), carne magra y grasa separables, cocida, estofada | genérica (preferida) | 79 | 5,2 | verde | amarillo | tope de grasa saturada |
| US2707250 | Tortilla de huevo o huevos revueltos con queso y otros vegetales (excepto verde oscuro y/o tomates), con grasa añadida | genérica (preferida) | 305 | 5,3 | verde | amarillo | tope de grasa saturada |
| US2707252 | Tortilla de huevo o huevos revueltos con queso y otros vegetales (excepto verde oscuro y/o tomates), grasa sin especificar | genérica (preferida) | 305 | 5,3 | verde | amarillo | tope de grasa saturada |
| US2707241 | Tortilla de huevo o huevos revueltos con queso y tomates, con grasa añadida | genérica (preferida) | 305 | 5,3 | verde | amarillo | tope de grasa saturada |
| US2707243 | Tortilla de huevo o huevos revueltos con queso y tomates, grasa sin especificar | genérica (preferida) | 305 | 5,3 | verde | amarillo | tope de grasa saturada |
| US2707244 | Tortilla de huevo o huevos revueltos con queso y vegetales de hoja verde oscuro, con grasa añadida | genérica (preferida) | 314 | 5,3 | verde | amarillo | tope de grasa saturada |
| US2707246 | Tortilla de huevo o huevos revueltos con queso y vegetales de hoja verde oscuro, grasa sin especificar | genérica (preferida) | 314 | 5,3 | verde | amarillo | tope de grasa saturada |
| US2707268 | Tortilla de huevo o huevos revueltos con queso, carne y vegetales de hoja verde oscuro, con grasa añadida | genérica (preferida) | 381 | 5,6 | verde | amarillo | tope de grasa saturada |
| US2707270 | Tortilla de huevo o huevos revueltos con queso, carne y vegetales de hoja verde oscuro, grasa sin especificar | genérica (preferida) | 381 | 5,6 | verde | amarillo | tope de grasa saturada |
| US2707271 | Tortilla de huevo o huevos revueltos con queso, carne, tomates y vegetales de hoja verde oscuro, con grasa añadida | genérica (preferida) | 361 | 5,3 | verde | amarillo | tope de grasa saturada |
| US2707273 | Tortilla de huevo o huevos revueltos con queso, carne, tomates y vegetales de hoja verde oscuro, grasa sin especificar | genérica (preferida) | 361 | 5,3 | verde | amarillo | tope de grasa saturada |
| US2707207 | Tortilla de huevo o huevos revueltos con queso, hecha con margarina | genérica (preferida) | 364 | 5,4 | verde | amarillo | tope de grasa saturada |
| US2707247 | Tortilla de huevo o huevos revueltos con queso, tomates y vegetales de hoja verde oscuro, con grasa añadida | genérica (preferida) | 308 | 5,3 | verde | amarillo | tope de grasa saturada |
| US2707249 | Tortilla de huevo o huevos revueltos con queso, tomates y vegetales de hoja verde oscuro, grasa sin especificar | genérica (preferida) | 308 | 5,3 | verde | amarillo | tope de grasa saturada |
| US172457 | Untable de maní, azúcar reducida | genérica (preferida) | 292 | 10,2 | amarillo | naranja | tope de grasa saturada |
| US2707492 | Nueces de Brasil | genérica | 3 | 16,1 | amarillo | naranja | tope de grasa saturada |
| US2705766 | Queso, americano, sin grasa o libre de grasa | genérica | 1316 | 0,0 | verde | amarillo | tope de sodio |
| US2705711 | Queso, Cheddar, sin grasa o libre de grasa | genérica | 1000 | 0,0 | verde | amarillo | tope de sodio |
| US173431 | Queso, parmesano, rallado | genérica | 1696 | 17,4 | amarillo | naranja | tope de sodio |
| US2705729 | Queso, Parmesano, seco rallado, reducido en grasa | genérica | 1450 | 9,3 | verde | amarillo | tope de sodio |
| US2705734 | Queso, provolone, reducido en grasa | genérica | 615 | 11,3 | verde | naranja | tope de grasa saturada |
| US171251 | Queso, suizo | genérica | 187 | 18,2 | verde | naranja | tope de grasa saturada |
| US2705735 | Queso, suizo | genérica | 185 | 18,2 | verde | naranja | tope de grasa saturada |
| US2705738 | Queso, suizo, sin grasa o libre de grasa | genérica | 1000 | 0,0 | verde | amarillo | tope de sodio |
