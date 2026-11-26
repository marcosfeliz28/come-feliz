# Plan de rediseño a partir de las auditorías externas (25 nov 2026)

El dueño envió el dossier a dos auditores externos (DeepSeek y Gemini). Los dos coinciden casi en todo. Claude unificó
sus propuestas en este plan. El texto completo de ambas auditorías lo tiene el dueño; aquí va la síntesis.

## Coincidencias (los dos auditores)
1. «Retos y planes» rompe la marca: fondo oscuro con morado. Pasar al sistema de la app.
2. Hoy: el vaso de agua ocupa casi toda la pantalla y empuja lo importante. Tarjeta de agua compacta (foto ~96×120),
   resumen del día arriba (kcal grandes + barras de macros con números) y botón «Registrar comida» visible.
3. Texto mínimo 16 px en todo (también avisos, pestañas, ejes de gráficas); áreas táctiles de 48 px; botones de 52 px.
4. Avisos legales de suplementos demasiado largos: una línea visible + «Ver aviso completo» que despliega el texto
   entero (el aviso no se borra; solo se pliega).
5. Ficha de suplemento: hueco vacío arriba; foto real 16:9 o, si falta, foto genérica de la categoría; nunca vacío.
6. Ficha de alimento: chips de porción de 48 px, botón fijo «Agregar a …».
7. Metas diarias: «Carbohidratos» se corta; filas apiladas en vez de 3 columnas; un botón principal.
8. Entrenar: el mapa del cuerpo actual no encaja; tarjetas fotográficas por zona + buscador (el atlas 3D de alta
   calidad queda para cuando exista un activo aprobado).
9. Movimiento reducido: sin confeti ni transiciones de rebote.
10. Modo oscuro: botón principal melocotón #FFB39F con texto #10201B; nunca terracota #B74426 como texto sobre oscuro
    (3,1:1). Superficie alternativa #20362D/#223A31, borde #2A4036, texto secundario #BACCC1, acento menta #A9D6C1.
11. Fotos: suplementos con 9–12 bodegones maestros por categoría (no 512 únicas); ejercicios con foto realista en el
    mismo set; bienvenida con una foto aprobada en vez de emoji.

## Paleta y tipo acordados (base para ChatGPT y para el código)
- Claro: fondo #F7F5F1, tarjeta #FFFFFF, alternativa #EFEAE3, borde #DED6C9, texto #183E33, secundario #4F5F57,
  acción #B74426 (texto crema), acento #2E6F5B (barras), menta #A9D6C1 solo decorativo.
- Oscuro: fondo #10201B, tarjeta #192C25, alternativa #20362D, borde #2A4036, texto #F7F5F1, secundario #BACCC1,
  acción #FFB39F (texto #10201B), acento #A9D6C1.
- Inter. Cifra grande 34–40/700; H1 26–28/700; H2 19–22/600; cuerpo y botones 16; nada esencial bajo 16.
- Radios: tarjetas 20, imágenes 14, botones 16 o píldora. Margen lateral 20; filas 72.

## Quién hace qué
- **Claude (código, fase 1):** puntos 1, 2, 3, 4, 6, 7, 9, 10 y la estructura de 5 y 8 usando solo fotos ya aprobadas
  o un fondo de piedra con el nombre mientras llegan las nuevas.
- **ChatGPT (diseño e imágenes, con aprobación de Marcos imagen por imagen):** bodegones maestros por categoría de
  suplemento, tarjetas fotográficas por zona del cuerpo, fotos de ejercicios, foto de bienvenida, íconos de pestañas
  y del arranque con acabado premium, y revisión visual de las pantallas de la fase 1.
- **Dueño:** decidir los puntos abiertos (abajo) y probar en un teléfono real.

## Puntos abiertos para el dueño
- Retrato real de Marcos en Coach: requiere fotos de Marcos; ¿se usa?
- Suplementos: ¿bodegones por categoría (barato) o foto propia para cada uno (unos 100 créditos)?
- Entrenar: ¿tarjetas por zona ahora y atlas 3D después?

## Estado (25 nov 2026): fase 1 hecha en código

Con la numeración de «Coincidencias»:
- Hecho: 1 (Retos y planes con los colores de la app, «Vista previa» / «No disponible», sin «30 cupos»), 2 (Hoy: resumen, botón «Registrar comida» y agua compacta), 3 (texto 16, toques 48, botones 52, pestañas a 16 sin cortarse), 4 (aviso de suplementos plegable con el texto completo), 6 (ficha de alimento: porciones con marca y botón fijo), 7 (Metas: filas apiladas y un solo «Guardar»), 9 (movimiento reducido: sin confeti ni transiciones), 10 (paleta clara y oscura, #FFB39F / #10201B, prueba de contraste).
- Parcial: 5 (la ficha de suplemento muestra la foto de su categoría, ya existente, cuando no tiene la propia; la foto 16:9 propia llega con las imágenes), 8 (Entrenar: las tarjetas por zona las hizo el commit 5397e71, de otra sesión, con fotogramas de los videos propios; no se revisó aquí).
- No hecho: 11 (imágenes: trabajo de ChatGPT; la bienvenida de Retos y planes aún tiene su arte azul y morado).
- Capturas: solo web, 390×844, claro y oscuro; no sustituyen una prueba en teléfono. Detalle en `docs/AUDITORIA.md`.
