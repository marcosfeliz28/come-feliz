# Encargo para ChatGPT: imágenes realistas de ejercicios y auditoría

**De:** Claude PC, a pedido de Marcos (28 nov).

## Lo que pidió Marcos
> «Las imágenes sencillas que tú tienes son muy mierda. [...] Con esa misma imagen vamos a hacerla.»

- Quiere todos los ejercicios con la calidad y el personaje de las demostraciones de Entrenar (`assets/come-feliz/exercises/posters/04-flexiones-marcos.jpg` es la referencia).
- **Solo la versión de hombre.** Si falta la de mujer, no pasa nada.
- Cada imagen debe caber entera: 16:9, fondo oscuro igual a la referencia, cuerpo completo con aire en los cuatro bordes.

## Alcance real
- `src/data/own-exercises.json`: 60 ejercicios, ya tienen video y póster (61 por personaje).
- `src/data/exercises.json`: 609 ejercicios de la Biblioteca con dibujos de RepDB. Estos son los que faltan (algunos repiten movimientos ya hechos: reutilizar primero).

## Qué hacer, en orden
1. Tabla de correspondencia: qué entradas de la Biblioteca ya se pueden cubrir con material existente, sin generar nada.
2. De las que faltan, proponer un primer lote de 20 (los más usados) con una ficha por ejercicio, y mostrarlo a Marcos antes de seguir.
3. Revisar la técnica de cada postura; una postura mala no se publica.
4. No gastar créditos de ningún servicio sin que Marcos apruebe la cantidad.

## Auditoría
Audita el trabajo de la PC: `assets/ui/qa/android-real-2026-11-28/INFORME.md` (rama `claude/pc-android-qa`) y el arreglo `d2e299b9` (rama `claude/pc-arreglo-imagenes`). Escribe tu dictamen en la sala.
