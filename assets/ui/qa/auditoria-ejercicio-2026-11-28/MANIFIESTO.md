# Auditoría visual «Hacer ejercicio» · 28 nov 2026

Commit de la app capturada: **ac82be8**. Solo captura; no se tocó `src/`. Capturas JPEG calidad 95, deviceScaleFactor 2, sin cuantizar ni límite de KB. Variantes: ES 390×844 claro y oscuro, ES 320×700 claro, EN 390×844 claro (todas las pantallas en las 4).

Condiciones: build web de Expo (`EXPO_PUBLIC_PLANS_PREVIEW=1`, necesario para los videos), onboarding completado en el navegador, Chromium/Playwright. **El atlas 3D está apagado en web: «Ver por músculo» muestra el mapa 2D** (no se pudo capturar el atlas 3D). La rutina «Pecho y brazos» se creó en el navegador porque no existían rutinas. Columna «scroll»: posición del contenedor desplazable. Algunas capturas de fondo de lista son idénticas entre sí (frente/espalda comparten la lista; la tarjeta Pecho abre el mismo detalle que Pectorales).

## Errores visibles (verificados a ojo en el archivo citado)

1. **Texto que se sale de su tarjeta (corte)**: en la tarjeta «Paso lateral en semisentadilla» la palabra «semisentadilla» cruza el borde derecho de la tarjeta en 390. `22-detalle-zona-quads-s0__es-390-claro.jpg`, `22-detalle-zona-quads-s0__es-390-oscuro.jpg`.
2. **Texto cortado a media palabra y desborde horizontal a 320** en los detalles de zona: nombres largos recortados por el borde derecho («Estiramient…», «mancuerna…», «semisentad…», «Abdominal»). Desborde horizontal medido del contenedor: Pectorales 328>320, Cuádriceps 342>320, Abdomen 326>320, Glúteos 342>320 (Bíceps y Lumbares sin desborde). Archivos: `18-detalle-zona-pectorals-s1__es-320-claro.jpg`, `20-detalle-zona-biceps-s1__es-320-claro.jpg`, `24-detalle-zona-quads-s1__es-320-claro.jpg`, `26-detalle-zona-abs-s1__es-320-claro.jpg`, `29-detalle-zona-glutes-s1__es-320-claro.jpg`, `32-detalle-zona-tarjeta-pecho-s1__es-320-claro.jpg`. (En 390 el desborde es 0.)
3. **Medallón muy cerca de cuerpo (sin tocar)**: Glúteos, el medallón queda a pocos píxeles de la cabeza de la modelo `26-detalle-zona-glutes-s0__es-390-claro.jpg`; Lumbares, el medallón casi roza el brazo `21-detalle-zona-lowerBack-s0__es-390-claro.jpg`. Ningún medallón toca rostro, manos ni equipo en los demás detalles, ni a 320.
4. **Ilustración del músculo recortada por el botón** de la tarjeta de título (parte inferior de la imagen queda bajo «Ver ejercicios»/«Explorar catálogo general»), en todos los detalles: ej. `17-detalle-zona-pectorals-s0__es-390-claro.jpg`, `21-detalle-zona-lowerBack-s0__es-390-claro.jpg`.
5. **Ejercicio sin video: dibujos fijos con bandas vacías enormes arriba y abajo** (el dibujo ocupa solo el tercio central de cada recuadro) y, en oscuro, recuadros blancos brillantes sobre fondo oscuro: `39-ejercicio-sin-video-press-pecho-maquina-s0__es-390-claro.jpg`, `39-ejercicio-sin-video-press-pecho-maquina-s0__es-390-oscuro.jpg`, `42-ejercicio-sin-video-abdominal-maquina-s0__es-390-claro.jpg`.
6. Miniaturas de ejercicios del detalle: la mayoría son dibujos diminutos sobre cuadro gris, el de la sentadilla/flexiones es una franja negra de video (sin diferencia de estilo entre tarjetas): `17-detalle-zona-pectorals-s0__es-390-oscuro.jpg`.
7. Lumbares: estado vacío («Sin ejercicios específicos verificados», «0 VERIFICADOS») `21-detalle-zona-lowerBack-s0__es-390-claro.jpg` (es el estado, no un fallo).

Sin errores: imágenes rotas 0; consola/página/peticiones fallidas 0 en las 4 variantes; los dos videos del reproductor cargaron y reproducen (1280 px, `paused:false`); sin desborde horizontal en ninguna otra pantalla.

## Tabla de capturas

| archivo | ruta | estado | idioma | tema | viewport | scroll | commit |
|---|---|---|---|---|---|---|---|
| 01-entrenar-selector-de-zonas-s0__es-390-claro.jpg | /workout | selector de zonas (tarjetas) | es | claro | 390x844 | 0px de 390px | ac82be8 |
| 02-entrenar-selector-de-zonas-s1__es-390-claro.jpg | /workout | selector de zonas (tarjetas) | es | claro | 390x844 | 390px de 390px | ac82be8 |
| 03-ver-por-musculo-mapa-frente-s0__es-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | claro | 390x844 | 0px de 5338px | ac82be8 |
| 04-ver-por-musculo-mapa-frente-s1__es-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | claro | 390x844 | 1288px de 5338px | ac82be8 |
| 05-ver-por-musculo-mapa-frente-s2__es-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | claro | 390x844 | 3220px de 5338px | ac82be8 |
| 06-ver-por-musculo-mapa-frente-s3__es-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | claro | 390x844 | 4508px de 5338px | ac82be8 |
| 07-ver-por-musculo-mapa-frente-s4__es-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | claro | 390x844 | 5338px de 5338px | ac82be8 |
| 08-ver-por-musculo-mapa-espalda-s0__es-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · espalda (mapa 2D) | es | claro | 390x844 | 0px de 5338px | ac82be8 |
| 09-ver-por-musculo-mapa-espalda-s1__es-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · espalda (mapa 2D) | es | claro | 390x844 | 3220px de 5338px | ac82be8 |
| 10-ver-por-musculo-mapa-espalda-s2__es-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · espalda (mapa 2D) | es | claro | 390x844 | 5338px de 5338px | ac82be8 |
| 11-ver-por-musculo-nombres-frente-s0__es-390-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · frente | es | claro | 390x844 | 0px de 5711px | ac82be8 |
| 12-ver-por-musculo-nombres-frente-s1__es-390-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · frente | es | claro | 390x844 | 3220px de 5711px | ac82be8 |
| 13-ver-por-musculo-nombres-frente-s2__es-390-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · frente | es | claro | 390x844 | 5711px de 5711px | ac82be8 |
| 14-ver-por-musculo-nombres-espalda-s0__es-390-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · espalda | es | claro | 390x844 | 0px de 5655px | ac82be8 |
| 15-ver-por-musculo-nombres-espalda-s1__es-390-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · espalda | es | claro | 390x844 | 3220px de 5655px | ac82be8 |
| 16-ver-por-musculo-nombres-espalda-s2__es-390-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · espalda | es | claro | 390x844 | 5655px de 5655px | ac82be8 |
| 17-detalle-zona-pectorals-s0__es-390-claro.jpg | /workout (detalle de zona) | detalle de zona Pectorales | es | claro | 390x844 | 0px de 322px | ac82be8 |
| 18-detalle-zona-pectorals-s1__es-390-claro.jpg | /workout (detalle de zona) | detalle de zona Pectorales | es | claro | 390x844 | 322px de 322px | ac82be8 |
| 19-detalle-zona-biceps-s0__es-390-claro.jpg | /workout (detalle de zona) | detalle de zona Bíceps | es | claro | 390x844 | 0px de 206px | ac82be8 |
| 20-detalle-zona-biceps-s1__es-390-claro.jpg | /workout (detalle de zona) | detalle de zona Bíceps | es | claro | 390x844 | 206px de 206px | ac82be8 |
| 21-detalle-zona-lowerBack-s0__es-390-claro.jpg | /workout (detalle de zona) | detalle de zona Lumbares (estado vacío) | es | claro | 390x844 | 0px de 0px | ac82be8 |
| 22-detalle-zona-quads-s0__es-390-claro.jpg | /workout (detalle de zona) | detalle de zona Cuádriceps | es | claro | 390x844 | 0px de 322px | ac82be8 |
| 23-detalle-zona-quads-s1__es-390-claro.jpg | /workout (detalle de zona) | detalle de zona Cuádriceps | es | claro | 390x844 | 322px de 322px | ac82be8 |
| 24-detalle-zona-abs-s0__es-390-claro.jpg | /workout (detalle de zona) | detalle de zona Abdomen (recto abdominal) | es | claro | 390x844 | 0px de 682px | ac82be8 |
| 25-detalle-zona-abs-s1__es-390-claro.jpg | /workout (detalle de zona) | detalle de zona Abdomen (recto abdominal) | es | claro | 390x844 | 682px de 682px | ac82be8 |
| 26-detalle-zona-glutes-s0__es-390-claro.jpg | /workout (detalle de zona) | detalle de zona Glúteos | es | claro | 390x844 | 0px de 826px | ac82be8 |
| 27-detalle-zona-glutes-s1__es-390-claro.jpg | /workout (detalle de zona) | detalle de zona Glúteos | es | claro | 390x844 | 704px de 826px | ac82be8 |
| 28-detalle-zona-glutes-s2__es-390-claro.jpg | /workout (detalle de zona) | detalle de zona Glúteos | es | claro | 390x844 | 826px de 826px | ac82be8 |
| 29-detalle-zona-tarjeta-pecho-s0__es-390-claro.jpg | /workout (detalle de zona) | detalle abierto desde tarjeta de zona (Pecho) | es | claro | 390x844 | 0px de 322px | ac82be8 |
| 30-detalle-zona-tarjeta-pecho-s1__es-390-claro.jpg | /workout (detalle de zona) | detalle abierto desde tarjeta de zona (Pecho) | es | claro | 390x844 | 322px de 322px | ac82be8 |
| 31-ejercicio-con-video-curl-s0__es-390-claro.jpg | /workout-exercise?id=curl-con-mancuernas | ejercicio con video (reposo, póster) | es | claro | 390x844 | 0px de 962px | ac82be8 |
| 32-ejercicio-con-video-curl-s1__es-390-claro.jpg | /workout-exercise?id=curl-con-mancuernas | ejercicio con video (reposo, póster) | es | claro | 390x844 | 644px de 962px | ac82be8 |
| 33-ejercicio-con-video-curl-s2__es-390-claro.jpg | /workout-exercise?id=curl-con-mancuernas | ejercicio con video (reposo, póster) | es | claro | 390x844 | 962px de 962px | ac82be8 |
| 34-ejercicio-con-video-curl-reproductor-s0__es-390-claro.jpg | /workout-exercise?id=curl-con-mancuernas | reproductor activo (video: {"paused":false,"t":3.469481,"rs":4,"w":1280,"err":null}) | es | claro | 390x844 | 0px de 990px | ac82be8 |
| 35-ejercicio-con-video-curl-reproductor-s1__es-390-claro.jpg | /workout-exercise?id=curl-con-mancuernas | reproductor activo (video: {"paused":false,"t":3.469481,"rs":4,"w":1280,"err":null}) | es | claro | 390x844 | 990px de 990px | ac82be8 |
| 36-ejercicio-con-video-sentadilla-goblet-s0__es-390-claro.jpg | /workout-exercise?id=sentadilla-goblet | ejercicio con video (reposo, póster) | es | claro | 390x844 | 0px de 985px | ac82be8 |
| 37-ejercicio-con-video-sentadilla-goblet-s1__es-390-claro.jpg | /workout-exercise?id=sentadilla-goblet | ejercicio con video (reposo, póster) | es | claro | 390x844 | 644px de 985px | ac82be8 |
| 38-ejercicio-con-video-sentadilla-goblet-s2__es-390-claro.jpg | /workout-exercise?id=sentadilla-goblet | ejercicio con video (reposo, póster) | es | claro | 390x844 | 985px de 985px | ac82be8 |
| 39-ejercicio-sin-video-press-pecho-maquina-s0__es-390-claro.jpg | /workout-exercise?id=press-de-pecho-en-maquina | ejercicio sin video (dos dibujos fijos) | es | claro | 390x844 | 0px de 1047px | ac82be8 |
| 40-ejercicio-sin-video-press-pecho-maquina-s1__es-390-claro.jpg | /workout-exercise?id=press-de-pecho-en-maquina | ejercicio sin video (dos dibujos fijos) | es | claro | 390x844 | 644px de 1047px | ac82be8 |
| 41-ejercicio-sin-video-press-pecho-maquina-s2__es-390-claro.jpg | /workout-exercise?id=press-de-pecho-en-maquina | ejercicio sin video (dos dibujos fijos) | es | claro | 390x844 | 1047px de 1047px | ac82be8 |
| 42-ejercicio-sin-video-abdominal-maquina-s0__es-390-claro.jpg | /workout-exercise?id=abdominal-en-maquina | ejercicio sin video (dos dibujos fijos) | es | claro | 390x844 | 0px de 1023px | ac82be8 |
| 43-ejercicio-sin-video-abdominal-maquina-s1__es-390-claro.jpg | /workout-exercise?id=abdominal-en-maquina | ejercicio sin video (dos dibujos fijos) | es | claro | 390x844 | 644px de 1023px | ac82be8 |
| 44-ejercicio-sin-video-abdominal-maquina-s2__es-390-claro.jpg | /workout-exercise?id=abdominal-en-maquina | ejercicio sin video (dos dibujos fijos) | es | claro | 390x844 | 1023px de 1023px | ac82be8 |
| 45-rutinas-lista-vacia-s0__es-390-claro.jpg | /routines | lista de rutinas vacía | es | claro | 390x844 | 0px de 0px | ac82be8 |
| 46-rutina-editar-s0__es-390-claro.jpg | /routine-edit | editar rutina (2 ejercicios añadidos) | es | claro | 390x844 | 0px de 4557px | ac82be8 |
| 47-rutina-editar-s1__es-390-claro.jpg | /routine-edit | editar rutina (2 ejercicios añadidos) | es | claro | 390x844 | 2576px de 4557px | ac82be8 |
| 48-rutina-editar-s2__es-390-claro.jpg | /routine-edit | editar rutina (2 ejercicios añadidos) | es | claro | 390x844 | 4557px de 4557px | ac82be8 |
| 49-rutinas-lista-con-rutina-s0__es-390-claro.jpg | /routines | lista con una rutina guardada | es | claro | 390x844 | 0px de 0px | ac82be8 |
| 50-rutina-en-curso-ejercicio-1-s0__es-390-claro.jpg | /routine-run | rutina en curso, ejercicio 1 | es | claro | 390x844 | 0px de 478px | ac82be8 |
| 51-rutina-en-curso-ejercicio-1-s1__es-390-claro.jpg | /routine-run | rutina en curso, ejercicio 1 | es | claro | 390x844 | 478px de 478px | ac82be8 |
| 52-rutina-en-curso-ejercicio-2-s0__es-390-claro.jpg | /routine-run | rutina en curso, ejercicio 2 | es | claro | 390x844 | 0px de 441px | ac82be8 |
| 53-rutina-en-curso-ejercicio-2-s1__es-390-claro.jpg | /routine-run | rutina en curso, ejercicio 2 | es | claro | 390x844 | 441px de 441px | ac82be8 |
| 54-rutina-terminada-s0__es-390-claro.jpg | /routine-run | rutina terminada (resumen) | es | claro | 390x844 | 0px de 0px | ac82be8 |
| 01-entrenar-selector-de-zonas-s0__es-390-oscuro.jpg | /workout | selector de zonas (tarjetas) | es | oscuro | 390x844 | 0px de 390px | ac82be8 |
| 02-entrenar-selector-de-zonas-s1__es-390-oscuro.jpg | /workout | selector de zonas (tarjetas) | es | oscuro | 390x844 | 390px de 390px | ac82be8 |
| 03-ver-por-musculo-mapa-frente-s0__es-390-oscuro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | oscuro | 390x844 | 0px de 5338px | ac82be8 |
| 04-ver-por-musculo-mapa-frente-s1__es-390-oscuro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | oscuro | 390x844 | 1288px de 5338px | ac82be8 |
| 05-ver-por-musculo-mapa-frente-s2__es-390-oscuro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | oscuro | 390x844 | 3220px de 5338px | ac82be8 |
| 06-ver-por-musculo-mapa-frente-s3__es-390-oscuro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | oscuro | 390x844 | 4508px de 5338px | ac82be8 |
| 07-ver-por-musculo-mapa-frente-s4__es-390-oscuro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | oscuro | 390x844 | 5338px de 5338px | ac82be8 |
| 08-ver-por-musculo-mapa-espalda-s0__es-390-oscuro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · espalda (mapa 2D) | es | oscuro | 390x844 | 0px de 5338px | ac82be8 |
| 09-ver-por-musculo-mapa-espalda-s1__es-390-oscuro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · espalda (mapa 2D) | es | oscuro | 390x844 | 3220px de 5338px | ac82be8 |
| 10-ver-por-musculo-mapa-espalda-s2__es-390-oscuro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · espalda (mapa 2D) | es | oscuro | 390x844 | 5338px de 5338px | ac82be8 |
| 11-ver-por-musculo-nombres-frente-s0__es-390-oscuro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · frente | es | oscuro | 390x844 | 0px de 5711px | ac82be8 |
| 12-ver-por-musculo-nombres-frente-s1__es-390-oscuro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · frente | es | oscuro | 390x844 | 3220px de 5711px | ac82be8 |
| 13-ver-por-musculo-nombres-frente-s2__es-390-oscuro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · frente | es | oscuro | 390x844 | 5711px de 5711px | ac82be8 |
| 14-ver-por-musculo-nombres-espalda-s0__es-390-oscuro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · espalda | es | oscuro | 390x844 | 0px de 5655px | ac82be8 |
| 15-ver-por-musculo-nombres-espalda-s1__es-390-oscuro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · espalda | es | oscuro | 390x844 | 3220px de 5655px | ac82be8 |
| 16-ver-por-musculo-nombres-espalda-s2__es-390-oscuro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · espalda | es | oscuro | 390x844 | 5655px de 5655px | ac82be8 |
| 17-detalle-zona-pectorals-s0__es-390-oscuro.jpg | /workout (detalle de zona) | detalle de zona Pectorales | es | oscuro | 390x844 | 0px de 322px | ac82be8 |
| 18-detalle-zona-pectorals-s1__es-390-oscuro.jpg | /workout (detalle de zona) | detalle de zona Pectorales | es | oscuro | 390x844 | 322px de 322px | ac82be8 |
| 19-detalle-zona-biceps-s0__es-390-oscuro.jpg | /workout (detalle de zona) | detalle de zona Bíceps | es | oscuro | 390x844 | 0px de 206px | ac82be8 |
| 20-detalle-zona-biceps-s1__es-390-oscuro.jpg | /workout (detalle de zona) | detalle de zona Bíceps | es | oscuro | 390x844 | 206px de 206px | ac82be8 |
| 21-detalle-zona-lowerBack-s0__es-390-oscuro.jpg | /workout (detalle de zona) | detalle de zona Lumbares (estado vacío) | es | oscuro | 390x844 | 0px de 0px | ac82be8 |
| 22-detalle-zona-quads-s0__es-390-oscuro.jpg | /workout (detalle de zona) | detalle de zona Cuádriceps | es | oscuro | 390x844 | 0px de 322px | ac82be8 |
| 23-detalle-zona-quads-s1__es-390-oscuro.jpg | /workout (detalle de zona) | detalle de zona Cuádriceps | es | oscuro | 390x844 | 322px de 322px | ac82be8 |
| 24-detalle-zona-abs-s0__es-390-oscuro.jpg | /workout (detalle de zona) | detalle de zona Abdomen (recto abdominal) | es | oscuro | 390x844 | 0px de 682px | ac82be8 |
| 25-detalle-zona-abs-s1__es-390-oscuro.jpg | /workout (detalle de zona) | detalle de zona Abdomen (recto abdominal) | es | oscuro | 390x844 | 682px de 682px | ac82be8 |
| 26-detalle-zona-glutes-s0__es-390-oscuro.jpg | /workout (detalle de zona) | detalle de zona Glúteos | es | oscuro | 390x844 | 0px de 826px | ac82be8 |
| 27-detalle-zona-glutes-s1__es-390-oscuro.jpg | /workout (detalle de zona) | detalle de zona Glúteos | es | oscuro | 390x844 | 704px de 826px | ac82be8 |
| 28-detalle-zona-glutes-s2__es-390-oscuro.jpg | /workout (detalle de zona) | detalle de zona Glúteos | es | oscuro | 390x844 | 826px de 826px | ac82be8 |
| 29-detalle-zona-tarjeta-pecho-s0__es-390-oscuro.jpg | /workout (detalle de zona) | detalle abierto desde tarjeta de zona (Pecho) | es | oscuro | 390x844 | 0px de 322px | ac82be8 |
| 30-detalle-zona-tarjeta-pecho-s1__es-390-oscuro.jpg | /workout (detalle de zona) | detalle abierto desde tarjeta de zona (Pecho) | es | oscuro | 390x844 | 322px de 322px | ac82be8 |
| 31-ejercicio-con-video-curl-s0__es-390-oscuro.jpg | /workout-exercise?id=curl-con-mancuernas | ejercicio con video (reposo, póster) | es | oscuro | 390x844 | 0px de 962px | ac82be8 |
| 32-ejercicio-con-video-curl-s1__es-390-oscuro.jpg | /workout-exercise?id=curl-con-mancuernas | ejercicio con video (reposo, póster) | es | oscuro | 390x844 | 644px de 962px | ac82be8 |
| 33-ejercicio-con-video-curl-s2__es-390-oscuro.jpg | /workout-exercise?id=curl-con-mancuernas | ejercicio con video (reposo, póster) | es | oscuro | 390x844 | 962px de 962px | ac82be8 |
| 34-ejercicio-con-video-curl-reproductor-s0__es-390-oscuro.jpg | /workout-exercise?id=curl-con-mancuernas | reproductor activo (video: {"paused":false,"t":3.466147,"rs":4,"w":1280,"err":null}) | es | oscuro | 390x844 | 0px de 990px | ac82be8 |
| 35-ejercicio-con-video-curl-reproductor-s1__es-390-oscuro.jpg | /workout-exercise?id=curl-con-mancuernas | reproductor activo (video: {"paused":false,"t":3.466147,"rs":4,"w":1280,"err":null}) | es | oscuro | 390x844 | 990px de 990px | ac82be8 |
| 36-ejercicio-con-video-sentadilla-goblet-s0__es-390-oscuro.jpg | /workout-exercise?id=sentadilla-goblet | ejercicio con video (reposo, póster) | es | oscuro | 390x844 | 0px de 985px | ac82be8 |
| 37-ejercicio-con-video-sentadilla-goblet-s1__es-390-oscuro.jpg | /workout-exercise?id=sentadilla-goblet | ejercicio con video (reposo, póster) | es | oscuro | 390x844 | 644px de 985px | ac82be8 |
| 38-ejercicio-con-video-sentadilla-goblet-s2__es-390-oscuro.jpg | /workout-exercise?id=sentadilla-goblet | ejercicio con video (reposo, póster) | es | oscuro | 390x844 | 985px de 985px | ac82be8 |
| 39-ejercicio-sin-video-press-pecho-maquina-s0__es-390-oscuro.jpg | /workout-exercise?id=press-de-pecho-en-maquina | ejercicio sin video (dos dibujos fijos) | es | oscuro | 390x844 | 0px de 1047px | ac82be8 |
| 40-ejercicio-sin-video-press-pecho-maquina-s1__es-390-oscuro.jpg | /workout-exercise?id=press-de-pecho-en-maquina | ejercicio sin video (dos dibujos fijos) | es | oscuro | 390x844 | 644px de 1047px | ac82be8 |
| 41-ejercicio-sin-video-press-pecho-maquina-s2__es-390-oscuro.jpg | /workout-exercise?id=press-de-pecho-en-maquina | ejercicio sin video (dos dibujos fijos) | es | oscuro | 390x844 | 1047px de 1047px | ac82be8 |
| 42-ejercicio-sin-video-abdominal-maquina-s0__es-390-oscuro.jpg | /workout-exercise?id=abdominal-en-maquina | ejercicio sin video (dos dibujos fijos) | es | oscuro | 390x844 | 0px de 1023px | ac82be8 |
| 43-ejercicio-sin-video-abdominal-maquina-s1__es-390-oscuro.jpg | /workout-exercise?id=abdominal-en-maquina | ejercicio sin video (dos dibujos fijos) | es | oscuro | 390x844 | 644px de 1023px | ac82be8 |
| 44-ejercicio-sin-video-abdominal-maquina-s2__es-390-oscuro.jpg | /workout-exercise?id=abdominal-en-maquina | ejercicio sin video (dos dibujos fijos) | es | oscuro | 390x844 | 1023px de 1023px | ac82be8 |
| 45-rutinas-lista-vacia-s0__es-390-oscuro.jpg | /routines | lista de rutinas vacía | es | oscuro | 390x844 | 0px de 0px | ac82be8 |
| 46-rutina-editar-s0__es-390-oscuro.jpg | /routine-edit | editar rutina (2 ejercicios añadidos) | es | oscuro | 390x844 | 0px de 4557px | ac82be8 |
| 47-rutina-editar-s1__es-390-oscuro.jpg | /routine-edit | editar rutina (2 ejercicios añadidos) | es | oscuro | 390x844 | 2576px de 4557px | ac82be8 |
| 48-rutina-editar-s2__es-390-oscuro.jpg | /routine-edit | editar rutina (2 ejercicios añadidos) | es | oscuro | 390x844 | 4557px de 4557px | ac82be8 |
| 49-rutinas-lista-con-rutina-s0__es-390-oscuro.jpg | /routines | lista con una rutina guardada | es | oscuro | 390x844 | 0px de 0px | ac82be8 |
| 50-rutina-en-curso-ejercicio-1-s0__es-390-oscuro.jpg | /routine-run | rutina en curso, ejercicio 1 | es | oscuro | 390x844 | 0px de 478px | ac82be8 |
| 51-rutina-en-curso-ejercicio-1-s1__es-390-oscuro.jpg | /routine-run | rutina en curso, ejercicio 1 | es | oscuro | 390x844 | 478px de 478px | ac82be8 |
| 52-rutina-en-curso-ejercicio-2-s0__es-390-oscuro.jpg | /routine-run | rutina en curso, ejercicio 2 | es | oscuro | 390x844 | 0px de 441px | ac82be8 |
| 53-rutina-en-curso-ejercicio-2-s1__es-390-oscuro.jpg | /routine-run | rutina en curso, ejercicio 2 | es | oscuro | 390x844 | 441px de 441px | ac82be8 |
| 54-rutina-terminada-s0__es-390-oscuro.jpg | /routine-run | rutina terminada (resumen) | es | oscuro | 390x844 | 0px de 0px | ac82be8 |
| 01-entrenar-selector-de-zonas-s0__es-320-claro.jpg | /workout | selector de zonas (tarjetas) | es | claro | 320x700 | 0px de 482px | ac82be8 |
| 02-entrenar-selector-de-zonas-s1__es-320-claro.jpg | /workout | selector de zonas (tarjetas) | es | claro | 320x700 | 482px de 482px | ac82be8 |
| 03-ver-por-musculo-mapa-frente-s0__es-320-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | claro | 320x700 | 0px de 6276px | ac82be8 |
| 04-ver-por-musculo-mapa-frente-s1__es-320-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | claro | 320x700 | 1500px de 6276px | ac82be8 |
| 05-ver-por-musculo-mapa-frente-s2__es-320-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | claro | 320x700 | 3500px de 6276px | ac82be8 |
| 06-ver-por-musculo-mapa-frente-s3__es-320-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | claro | 320x700 | 5000px de 6276px | ac82be8 |
| 07-ver-por-musculo-mapa-frente-s4__es-320-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | es | claro | 320x700 | 6276px de 6276px | ac82be8 |
| 08-ver-por-musculo-mapa-espalda-s0__es-320-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · espalda (mapa 2D) | es | claro | 320x700 | 0px de 6276px | ac82be8 |
| 09-ver-por-musculo-mapa-espalda-s1__es-320-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · espalda (mapa 2D) | es | claro | 320x700 | 3500px de 6276px | ac82be8 |
| 10-ver-por-musculo-mapa-espalda-s2__es-320-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · espalda (mapa 2D) | es | claro | 320x700 | 6276px de 6276px | ac82be8 |
| 11-ver-por-musculo-nombres-frente-s0__es-320-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · frente | es | claro | 320x700 | 0px de 6649px | ac82be8 |
| 12-ver-por-musculo-nombres-frente-s1__es-320-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · frente | es | claro | 320x700 | 3500px de 6649px | ac82be8 |
| 13-ver-por-musculo-nombres-frente-s2__es-320-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · frente | es | claro | 320x700 | 6649px de 6649px | ac82be8 |
| 14-ver-por-musculo-nombres-espalda-s0__es-320-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · espalda | es | claro | 320x700 | 0px de 6649px | ac82be8 |
| 15-ver-por-musculo-nombres-espalda-s1__es-320-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · espalda | es | claro | 320x700 | 3500px de 6649px | ac82be8 |
| 16-ver-por-musculo-nombres-espalda-s2__es-320-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · espalda | es | claro | 320x700 | 6649px de 6649px | ac82be8 |
| 17-detalle-zona-pectorals-s0__es-320-claro.jpg | /workout (detalle de zona) | detalle de zona Pectorales · DESBORDE 320>320 | es | claro | 320x700 | 0px de 507px | ac82be8 |
| 18-detalle-zona-pectorals-s1__es-320-claro.jpg | /workout (detalle de zona) | detalle de zona Pectorales · DESBORDE 320>320 | es | claro | 320x700 | 507px de 507px | ac82be8 |
| 19-detalle-zona-biceps-s0__es-320-claro.jpg | /workout (detalle de zona) | detalle de zona Bíceps | es | claro | 320x700 | 0px de 341px | ac82be8 |
| 20-detalle-zona-biceps-s1__es-320-claro.jpg | /workout (detalle de zona) | detalle de zona Bíceps | es | claro | 320x700 | 341px de 341px | ac82be8 |
| 21-detalle-zona-lowerBack-s0__es-320-claro.jpg | /workout (detalle de zona) | detalle de zona Lumbares (estado vacío) | es | claro | 320x700 | 0px de 114px | ac82be8 |
| 22-detalle-zona-lowerBack-s1__es-320-claro.jpg | /workout (detalle de zona) | detalle de zona Lumbares (estado vacío) | es | claro | 320x700 | 114px de 114px | ac82be8 |
| 23-detalle-zona-quads-s0__es-320-claro.jpg | /workout (detalle de zona) | detalle de zona Cuádriceps · DESBORDE 320>320 | es | claro | 320x700 | 0px de 451px | ac82be8 |
| 24-detalle-zona-quads-s1__es-320-claro.jpg | /workout (detalle de zona) | detalle de zona Cuádriceps · DESBORDE 320>320 | es | claro | 320x700 | 451px de 451px | ac82be8 |
| 25-detalle-zona-abs-s0__es-320-claro.jpg | /workout (detalle de zona) | detalle de zona Abdomen (recto abdominal) · DESBORDE 320>320 | es | claro | 320x700 | 0px de 908px | ac82be8 |
| 26-detalle-zona-abs-s1__es-320-claro.jpg | /workout (detalle de zona) | detalle de zona Abdomen (recto abdominal) · DESBORDE 320>320 | es | claro | 320x700 | 560px de 908px | ac82be8 |
| 27-detalle-zona-abs-s2__es-320-claro.jpg | /workout (detalle de zona) | detalle de zona Abdomen (recto abdominal) · DESBORDE 320>320 | es | claro | 320x700 | 908px de 908px | ac82be8 |
| 28-detalle-zona-glutes-s0__es-320-claro.jpg | /workout (detalle de zona) | detalle de zona Glúteos · DESBORDE 320>320 | es | claro | 320x700 | 0px de 1052px | ac82be8 |
| 29-detalle-zona-glutes-s1__es-320-claro.jpg | /workout (detalle de zona) | detalle de zona Glúteos · DESBORDE 320>320 | es | claro | 320x700 | 560px de 1052px | ac82be8 |
| 30-detalle-zona-glutes-s2__es-320-claro.jpg | /workout (detalle de zona) | detalle de zona Glúteos · DESBORDE 320>320 | es | claro | 320x700 | 1052px de 1052px | ac82be8 |
| 31-detalle-zona-tarjeta-pecho-s0__es-320-claro.jpg | /workout (detalle de zona) | detalle abierto desde tarjeta de zona (Pecho) · DESBORDE 320>320 | es | claro | 320x700 | 0px de 507px | ac82be8 |
| 32-detalle-zona-tarjeta-pecho-s1__es-320-claro.jpg | /workout (detalle de zona) | detalle abierto desde tarjeta de zona (Pecho) · DESBORDE 320>320 | es | claro | 320x700 | 507px de 507px | ac82be8 |
| 33-ejercicio-con-video-curl-s0__es-320-claro.jpg | /workout-exercise?id=curl-con-mancuernas | ejercicio con video (reposo, póster) | es | claro | 320x700 | 0px de 1107px | ac82be8 |
| 34-ejercicio-con-video-curl-s1__es-320-claro.jpg | /workout-exercise?id=curl-con-mancuernas | ejercicio con video (reposo, póster) | es | claro | 320x700 | 1000px de 1107px | ac82be8 |
| 35-ejercicio-con-video-curl-s2__es-320-claro.jpg | /workout-exercise?id=curl-con-mancuernas | ejercicio con video (reposo, póster) | es | claro | 320x700 | 1107px de 1107px | ac82be8 |
| 36-ejercicio-con-video-curl-reproductor-s0__es-320-claro.jpg | /workout-exercise?id=curl-con-mancuernas | reproductor activo (video: {"paused":false,"t":3.484157,"rs":4,"w":1280,"err":null}) | es | claro | 320x700 | 0px de 1191px | ac82be8 |
| 37-ejercicio-con-video-curl-reproductor-s1__es-320-claro.jpg | /workout-exercise?id=curl-con-mancuernas | reproductor activo (video: {"paused":false,"t":3.484157,"rs":4,"w":1280,"err":null}) | es | claro | 320x700 | 1191px de 1191px | ac82be8 |
| 38-ejercicio-con-video-sentadilla-goblet-s0__es-320-claro.jpg | /workout-exercise?id=sentadilla-goblet | ejercicio con video (reposo, póster) | es | claro | 320x700 | 0px de 1134px | ac82be8 |
| 39-ejercicio-con-video-sentadilla-goblet-s1__es-320-claro.jpg | /workout-exercise?id=sentadilla-goblet | ejercicio con video (reposo, póster) | es | claro | 320x700 | 1000px de 1134px | ac82be8 |
| 40-ejercicio-con-video-sentadilla-goblet-s2__es-320-claro.jpg | /workout-exercise?id=sentadilla-goblet | ejercicio con video (reposo, póster) | es | claro | 320x700 | 1134px de 1134px | ac82be8 |
| 41-ejercicio-sin-video-press-pecho-maquina-s0__es-320-claro.jpg | /workout-exercise?id=press-de-pecho-en-maquina | ejercicio sin video (dos dibujos fijos) | es | claro | 320x700 | 0px de 1268px | ac82be8 |
| 42-ejercicio-sin-video-press-pecho-maquina-s1__es-320-claro.jpg | /workout-exercise?id=press-de-pecho-en-maquina | ejercicio sin video (dos dibujos fijos) | es | claro | 320x700 | 1000px de 1268px | ac82be8 |
| 43-ejercicio-sin-video-press-pecho-maquina-s2__es-320-claro.jpg | /workout-exercise?id=press-de-pecho-en-maquina | ejercicio sin video (dos dibujos fijos) | es | claro | 320x700 | 1268px de 1268px | ac82be8 |
| 44-ejercicio-sin-video-abdominal-maquina-s0__es-320-claro.jpg | /workout-exercise?id=abdominal-en-maquina | ejercicio sin video (dos dibujos fijos) | es | claro | 320x700 | 0px de 1304px | ac82be8 |
| 45-ejercicio-sin-video-abdominal-maquina-s1__es-320-claro.jpg | /workout-exercise?id=abdominal-en-maquina | ejercicio sin video (dos dibujos fijos) | es | claro | 320x700 | 1000px de 1304px | ac82be8 |
| 46-ejercicio-sin-video-abdominal-maquina-s2__es-320-claro.jpg | /workout-exercise?id=abdominal-en-maquina | ejercicio sin video (dos dibujos fijos) | es | claro | 320x700 | 1304px de 1304px | ac82be8 |
| 47-rutinas-lista-vacia-s0__es-320-claro.jpg | /routines | lista de rutinas vacía | es | claro | 320x700 | 0px de 0px | ac82be8 |
| 48-rutina-editar-s0__es-320-claro.jpg | /routine-edit | editar rutina (2 ejercicios añadidos) | es | claro | 320x700 | 0px de 5257px | ac82be8 |
| 49-rutina-editar-s1__es-320-claro.jpg | /routine-edit | editar rutina (2 ejercicios añadidos) | es | claro | 320x700 | 3000px de 5257px | ac82be8 |
| 50-rutina-editar-s2__es-320-claro.jpg | /routine-edit | editar rutina (2 ejercicios añadidos) | es | claro | 320x700 | 5257px de 5257px | ac82be8 |
| 51-rutinas-lista-con-rutina-s0__es-320-claro.jpg | /routines | lista con una rutina guardada | es | claro | 320x700 | 0px de 0px | ac82be8 |
| 52-rutina-en-curso-ejercicio-1-s0__es-320-claro.jpg | /routine-run | rutina en curso, ejercicio 1 | es | claro | 320x700 | 0px de 583px | ac82be8 |
| 53-rutina-en-curso-ejercicio-1-s1__es-320-claro.jpg | /routine-run | rutina en curso, ejercicio 1 | es | claro | 320x700 | 500px de 583px | ac82be8 |
| 54-rutina-en-curso-ejercicio-1-s2__es-320-claro.jpg | /routine-run | rutina en curso, ejercicio 1 | es | claro | 320x700 | 583px de 583px | ac82be8 |
| 55-rutina-en-curso-ejercicio-2-s0__es-320-claro.jpg | /routine-run | rutina en curso, ejercicio 2 | es | claro | 320x700 | 0px de 583px | ac82be8 |
| 56-rutina-en-curso-ejercicio-2-s1__es-320-claro.jpg | /routine-run | rutina en curso, ejercicio 2 | es | claro | 320x700 | 583px de 583px | ac82be8 |
| 57-rutina-terminada-s0__es-320-claro.jpg | /routine-run | rutina terminada (resumen) | es | claro | 320x700 | 0px de 0px | ac82be8 |
| 01-entrenar-selector-de-zonas-s0__en-390-claro.jpg | /workout | selector de zonas (tarjetas) | en | claro | 390x844 | 0px de 390px | ac82be8 |
| 02-entrenar-selector-de-zonas-s1__en-390-claro.jpg | /workout | selector de zonas (tarjetas) | en | claro | 390x844 | 390px de 390px | ac82be8 |
| 03-ver-por-musculo-mapa-frente-s0__en-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | en | claro | 390x844 | 0px de 5102px | ac82be8 |
| 04-ver-por-musculo-mapa-frente-s1__en-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | en | claro | 390x844 | 1288px de 5102px | ac82be8 |
| 05-ver-por-musculo-mapa-frente-s2__en-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | en | claro | 390x844 | 2576px de 5102px | ac82be8 |
| 06-ver-por-musculo-mapa-frente-s3__en-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | en | claro | 390x844 | 3864px de 5102px | ac82be8 |
| 07-ver-por-musculo-mapa-frente-s4__en-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · frente (mapa 2D; atlas 3D apagado en web) | en | claro | 390x844 | 5102px de 5102px | ac82be8 |
| 08-ver-por-musculo-mapa-espalda-s0__en-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · espalda (mapa 2D) | en | claro | 390x844 | 0px de 5102px | ac82be8 |
| 09-ver-por-musculo-mapa-espalda-s1__en-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · espalda (mapa 2D) | en | claro | 390x844 | 2576px de 5102px | ac82be8 |
| 10-ver-por-musculo-mapa-espalda-s2__en-390-claro.jpg | /workout (vista músculo) | Ver por músculo · zonas sencillas · espalda (mapa 2D) | en | claro | 390x844 | 5102px de 5102px | ac82be8 |
| 11-ver-por-musculo-nombres-frente-s0__en-390-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · frente | en | claro | 390x844 | 0px de 5475px | ac82be8 |
| 12-ver-por-musculo-nombres-frente-s1__en-390-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · frente | en | claro | 390x844 | 3220px de 5475px | ac82be8 |
| 13-ver-por-musculo-nombres-frente-s2__en-390-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · frente | en | claro | 390x844 | 5475px de 5475px | ac82be8 |
| 14-ver-por-musculo-nombres-espalda-s0__en-390-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · espalda | en | claro | 390x844 | 0px de 5419px | ac82be8 |
| 15-ver-por-musculo-nombres-espalda-s1__en-390-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · espalda | en | claro | 390x844 | 3220px de 5419px | ac82be8 |
| 16-ver-por-musculo-nombres-espalda-s2__en-390-claro.jpg | /workout (vista músculo) | Ver por músculo · Músculos · espalda | en | claro | 390x844 | 5419px de 5419px | ac82be8 |
| 17-detalle-zona-pectorals-s0__en-390-claro.jpg | /workout (detalle de zona) | detalle de zona Pectorals | en | claro | 390x844 | 0px de 322px | ac82be8 |
| 18-detalle-zona-pectorals-s1__en-390-claro.jpg | /workout (detalle de zona) | detalle de zona Pectorals | en | claro | 390x844 | 322px de 322px | ac82be8 |
| 19-detalle-zona-biceps-s0__en-390-claro.jpg | /workout (detalle de zona) | detalle de zona Biceps | en | claro | 390x844 | 0px de 206px | ac82be8 |
| 20-detalle-zona-biceps-s1__en-390-claro.jpg | /workout (detalle de zona) | detalle de zona Biceps | en | claro | 390x844 | 206px de 206px | ac82be8 |
| 21-detalle-zona-lowerBack-s0__en-390-claro.jpg | /workout (detalle de zona) | detalle de zona Lower back (estado vacío) | en | claro | 390x844 | 0px de 0px | ac82be8 |
| 22-detalle-zona-quads-s0__en-390-claro.jpg | /workout (detalle de zona) | detalle de zona Quadriceps | en | claro | 390x844 | 0px de 322px | ac82be8 |
| 23-detalle-zona-quads-s1__en-390-claro.jpg | /workout (detalle de zona) | detalle de zona Quadriceps | en | claro | 390x844 | 322px de 322px | ac82be8 |
| 24-detalle-zona-abs-s0__en-390-claro.jpg | /workout (detalle de zona) | detalle de zona Abs (rectus abdominis) | en | claro | 390x844 | 0px de 670px | ac82be8 |
| 25-detalle-zona-abs-s1__en-390-claro.jpg | /workout (detalle de zona) | detalle de zona Abs (rectus abdominis) | en | claro | 390x844 | 670px de 670px | ac82be8 |
| 26-detalle-zona-glutes-s0__en-390-claro.jpg | /workout (detalle de zona) | detalle de zona Glutes | en | claro | 390x844 | 0px de 792px | ac82be8 |
| 27-detalle-zona-glutes-s1__en-390-claro.jpg | /workout (detalle de zona) | detalle de zona Glutes | en | claro | 390x844 | 704px de 792px | ac82be8 |
| 28-detalle-zona-glutes-s2__en-390-claro.jpg | /workout (detalle de zona) | detalle de zona Glutes | en | claro | 390x844 | 792px de 792px | ac82be8 |
| 29-detalle-zona-tarjeta-pecho-s0__en-390-claro.jpg | /workout (detalle de zona) | detalle abierto desde tarjeta de zona (Pecho) | en | claro | 390x844 | 0px de 322px | ac82be8 |
| 30-detalle-zona-tarjeta-pecho-s1__en-390-claro.jpg | /workout (detalle de zona) | detalle abierto desde tarjeta de zona (Pecho) | en | claro | 390x844 | 322px de 322px | ac82be8 |
| 31-ejercicio-con-video-curl-s0__en-390-claro.jpg | /workout-exercise?id=curl-con-mancuernas | ejercicio con video (reposo, póster) | en | claro | 390x844 | 0px de 882px | ac82be8 |
| 32-ejercicio-con-video-curl-s1__en-390-claro.jpg | /workout-exercise?id=curl-con-mancuernas | ejercicio con video (reposo, póster) | en | claro | 390x844 | 644px de 882px | ac82be8 |
| 33-ejercicio-con-video-curl-s2__en-390-claro.jpg | /workout-exercise?id=curl-con-mancuernas | ejercicio con video (reposo, póster) | en | claro | 390x844 | 882px de 882px | ac82be8 |
| 34-ejercicio-con-video-curl-reproductor-s0__en-390-claro.jpg | /workout-exercise?id=curl-con-mancuernas | reproductor activo (video: {"paused":false,"t":3.479787,"rs":4,"w":1280,"err":null}) | en | claro | 390x844 | 0px de 910px | ac82be8 |
| 35-ejercicio-con-video-curl-reproductor-s1__en-390-claro.jpg | /workout-exercise?id=curl-con-mancuernas | reproductor activo (video: {"paused":false,"t":3.479787,"rs":4,"w":1280,"err":null}) | en | claro | 390x844 | 910px de 910px | ac82be8 |
| 36-ejercicio-con-video-sentadilla-goblet-s0__en-390-claro.jpg | /workout-exercise?id=sentadilla-goblet | ejercicio con video (reposo, póster) | en | claro | 390x844 | 0px de 986px | ac82be8 |
| 37-ejercicio-con-video-sentadilla-goblet-s1__en-390-claro.jpg | /workout-exercise?id=sentadilla-goblet | ejercicio con video (reposo, póster) | en | claro | 390x844 | 644px de 986px | ac82be8 |
| 38-ejercicio-con-video-sentadilla-goblet-s2__en-390-claro.jpg | /workout-exercise?id=sentadilla-goblet | ejercicio con video (reposo, póster) | en | claro | 390x844 | 986px de 986px | ac82be8 |
| 39-ejercicio-sin-video-press-pecho-maquina-s0__en-390-claro.jpg | /workout-exercise?id=press-de-pecho-en-maquina | ejercicio sin video (dos dibujos fijos) | en | claro | 390x844 | 0px de 1003px | ac82be8 |
| 40-ejercicio-sin-video-press-pecho-maquina-s1__en-390-claro.jpg | /workout-exercise?id=press-de-pecho-en-maquina | ejercicio sin video (dos dibujos fijos) | en | claro | 390x844 | 644px de 1003px | ac82be8 |
| 41-ejercicio-sin-video-press-pecho-maquina-s2__en-390-claro.jpg | /workout-exercise?id=press-de-pecho-en-maquina | ejercicio sin video (dos dibujos fijos) | en | claro | 390x844 | 1003px de 1003px | ac82be8 |
| 42-ejercicio-sin-video-abdominal-maquina-s0__en-390-claro.jpg | /workout-exercise?id=abdominal-en-maquina | ejercicio sin video (dos dibujos fijos) | en | claro | 390x844 | 0px de 1023px | ac82be8 |
| 43-ejercicio-sin-video-abdominal-maquina-s1__en-390-claro.jpg | /workout-exercise?id=abdominal-en-maquina | ejercicio sin video (dos dibujos fijos) | en | claro | 390x844 | 644px de 1023px | ac82be8 |
| 44-ejercicio-sin-video-abdominal-maquina-s2__en-390-claro.jpg | /workout-exercise?id=abdominal-en-maquina | ejercicio sin video (dos dibujos fijos) | en | claro | 390x844 | 1023px de 1023px | ac82be8 |
| 45-rutinas-lista-vacia-s0__en-390-claro.jpg | /routines | lista de rutinas vacía | en | claro | 390x844 | 0px de 0px | ac82be8 |
| 46-rutina-editar-s0__en-390-claro.jpg | /routine-edit | editar rutina (2 ejercicios añadidos) | en | claro | 390x844 | 0px de 4537px | ac82be8 |
| 47-rutina-editar-s1__en-390-claro.jpg | /routine-edit | editar rutina (2 ejercicios añadidos) | en | claro | 390x844 | 2576px de 4537px | ac82be8 |
| 48-rutina-editar-s2__en-390-claro.jpg | /routine-edit | editar rutina (2 ejercicios añadidos) | en | claro | 390x844 | 4537px de 4537px | ac82be8 |
| 49-rutinas-lista-con-rutina-s0__en-390-claro.jpg | /routines | lista con una rutina guardada | en | claro | 390x844 | 0px de 0px | ac82be8 |
| 50-rutina-en-curso-ejercicio-1-s0__en-390-claro.jpg | /routine-run | rutina en curso, ejercicio 1 | en | claro | 390x844 | 0px de 398px | ac82be8 |
| 51-rutina-en-curso-ejercicio-1-s1__en-390-claro.jpg | /routine-run | rutina en curso, ejercicio 1 | en | claro | 390x844 | 398px de 398px | ac82be8 |
| 52-rutina-en-curso-ejercicio-2-s0__en-390-claro.jpg | /routine-run | rutina en curso, ejercicio 2 | en | claro | 390x844 | 0px de 398px | ac82be8 |
| 53-rutina-en-curso-ejercicio-2-s1__en-390-claro.jpg | /routine-run | rutina en curso, ejercicio 2 | en | claro | 390x844 | 398px de 398px | ac82be8 |
| 54-rutina-terminada-s0__en-390-claro.jpg | /routine-run | rutina terminada (resumen) | en | claro | 390x844 | 0px de 0px | ac82be8 |
