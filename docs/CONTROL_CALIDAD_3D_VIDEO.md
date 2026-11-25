# Control de calidad: cuerpos 3D y videos sin deformaciones

Pedido del dueño (25 nov 2026): «¿Qué podemos hacer para que no vuelvan a salir videos deformes? Procura detallar bien,
porque eso es muy crítico en esas partes.» Motivo: un cuerpo 3D salió deforme y se perdieron 25 créditos.

## Por qué salen deformes
Los generadores de video e imagen con IA inventan el cuerpo en cada cuadro. Fallan sobre todo en manos y dedos,
codos y rodillas que doblan al revés, piernas o brazos que se cruzan, el cuerpo visto de lado, giros rápidos, objetos
en la mano (mancuernas, barras) y caras de cerca. Cada intento fallido cuesta créditos completos.

## Reglas obligatorias (ChatGPT las sigue; Claude las revisa antes de conectar)

### A. Antes de gastar un crédito
1. **Una pieza de prueba primero**, en la calidad más baja, y se escribe en la sala: herramienta, modelo, créditos.
   Solo si pasa la revisión (punto C) se hace la versión final o el lote.
2. **Partir de una imagen aprobada** (imagen → video), nunca de texto solo. La imagen de partida debe tener el
   cuerpo completo, de frente o a tres cuartos, brazos y piernas separados del tronco, manos visibles y relajadas.
3. **Movimientos simples y lentos**, de pocos segundos, en bucle; cámara fija; fondo liso; sin giros del cuerpo de
   más de un cuarto de vuelta; sin cambios de plano.
4. **Sin objetos en las manos** cuando se pueda; si el ejercicio lo exige, un objeto sencillo y grande.
5. **Mismo personaje, misma ropa, misma luz** en todo el lote (usar el personaje ya aprobado, no uno nuevo).
6. **Instrucciones negativas en cada pedido**: sin dedos de más, sin extremidades extra, sin articulaciones al revés,
   sin cuerpo que se derrite o se estira, sin cambios de cara.

### B. Para el cuerpo 3D (atlas y animaciones)
7. **Preferir un modelo 3D de verdad (malla con esqueleto)** antes que video generado: un cuerpo bien hecho una vez no
   se deforma, porque cada animación mueve el mismo esqueleto. Se revisa en el visor 3D que ya tiene la app.
8. **Revisar el esqueleto antes de animar**: límites de giro de cada articulación (rodilla y codo solo doblan hacia
   un lado), simetría izquierda/derecha y proporciones (cabeza, tronco, brazos y piernas).
9. **Cada músculo o parte por separado**, con nombre, para poder resaltarlos sin rehacer el cuerpo.
10. Licencias: solo modelos y animaciones con permiso de uso comercial, anotado en la sala.

### C. Revisión antes de conectar (Claude, con un ayudante)
11. Sacar cuadros del video (inicio, cuartos, mitad, final) y mirarlos uno por uno. Lista de rechazo:
    - manos: número de dedos, dedos fundidos;
    - codos y rodillas: dirección del doblez;
    - brazos y piernas: que no aparezcan, desaparezcan o se crucen a través del cuerpo;
    - cara y cuerpo: que no cambien de persona entre cuadros;
    - objetos: que no atraviesen el cuerpo ni cambien de forma;
    - el movimiento coincide con los pasos escritos del ejercicio.
12. Un solo fallo = rechazado. No se conecta nada rechazado y no se reintenta igual: se cambia la imagen de partida
    o se simplifica el movimiento.
13. La técnica la aprueba Marcos al final; ningún video se marca como aprobado por técnica sin él.

### D. Límite de gasto
14. ChatGPT no pasa de un tope por lote que fije el dueño. Si una pieza falla dos veces, para y avisa en la sala.

## ¿Qué tan importantes son los videos en 3D?
- **Para usar la app: medianamente.** Cada ejercicio ya tiene pasos escritos y fotos de inicio y final; 25 tienen
  video. Una persona puede entrenar bien con eso.
- **Para la calidad y la venta: altos.** El dueño pidió «todo 3D, alta calidad». Un buen 3D distingue la app y ayuda
  a hacer bien los ejercicios difíciles.
- **El riesgo de un video deforme es mayor que el de no tener video**: enseña mal un movimiento y daña la confianza.
- Recomendación: primero un buen cuerpo 3D con esqueleto (sirve para el atlas y para animar todos los ejercicios sin
  gastar créditos por cada uno); después, solo si hace falta, video con IA siguiendo estas reglas.
