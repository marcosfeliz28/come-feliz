# H1 · Base de la app · muestra

Estado: **muestra entregada; no integrada ni verificada por Claude**.

## Marca

- El arco terracota retoma la arquitectura de la referencia de Marcos.
- El plato crema conserva el vínculo con comida; la hoja verde evita una lectura clínica.
- El punto terracota funciona como ingrediente, energía o progreso sin prometer resultados.
- La capa adaptativa mantiene el símbolo dentro del área segura central; el fondo se entrega separado.
- Monocromo y notificación son formas sólidas sin degradados ni detalles frágiles.

## Arranque

- `splash.svg` es la versión fija y también separa grupos `arc` y `mark` para Reanimated.
- Movimiento propuesto: arco 280 ms de opacidad/escala; marca 360 ms de escala 0.94→1; texto 180 ms de opacidad. Con movimiento reducido, estado final inmediato.
- No requiere Lottie ni dependencia nueva.

## Pestañas

Orden de muestra: Hoy, Comidas, Entrena, Progreso y Más.
Estados activo/inactivo se distinguen por color, punto y forma; no dependen solo del color.
Área táctil de integración: mínimo 48 × 48 px; texto 16 px en la app.

## Temas

La muestra parte de `tokens-oscuro-propuesta.json`. En Android sin sombra fiable, usar superficie plana con borde visible. Los colores siguen propuestos hasta cierre Dot + Claude.
