# QA — F Anatomía 65–66

Fecha: 2026-11-30

## Resultado

| Control | 65 frontal | 66 posterior |
| --- | --- | --- |
| Dimensiones 1024 × 2048 | PASS | PASS |
| PNG RGBA con transparencia real | PASS | PASS |
| Esquinas alfa 0 | PASS | PASS |
| Cuerpo completo sin recorte | PASS | PASS |
| Centro y escala equivalentes | PASS | PASS |
| Mismo sujeto/short/material | PASS | PASS |
| Fibras legibles y sin anatomía añadida por el recorte | PASS | PASS |
| Uso como apoyo 2D, no reemplazo 3D | PASS documental | PASS documental |

## Evidencia técnica

- `65-anatomia-frontal.png`: caja alfa `(158, 25)–(866, 1924)`; 88.592 píxeles con alfa parcial para borde suavizado; cuatro esquinas con alfa `0`.
- `66-anatomia-posterior.png`: caja alfa `(152, 24)–(872, 1924)`; 84.794 píxeles con alfa parcial; cuatro esquinas con alfa `0`.
- Diferencia de ancho de figura: 12 px; diferencia vertical de inicio: 1 px; misma línea inferior `y=1924`.
- Inspección al 100 %: manos, pies, cabeza y short completos; no se observaron restos grandes del fondo original.
- El archivo fuente autorizado permanece intacto y los PNG pueden reproducirse con `extract-atlas-base.py`.

## Triple revisión

1. **Integridad:** dimensiones, modo RGBA, hashes, cajas alfa y esquinas verificadas por script — PASS.
2. **Visual/editorial:** inspección individual frente/posterior a tamaño completo — PASS como apoyo 2D; proporciones fuertes/atléticas y fibras coherentes entre vistas.
3. **Producto/alcance:** IDs y color cotejados con auditorías del atlas; se declara explícitamente que no sustituye el atlas, no acredita anatomía clínica y no fue probado en app — PASS documental con límites.

No hubo un revisor independiente disponible en este cierre porque todos los slots estaban ocupados. Este QA propio debe recibir revisión cruzada posterior antes de integración. No equivale a aprobación de Marcos, prueba nativa ni integración.

## Pendientes antes de usar en producto

- Revisión cruzada independiente de borde alfa y anatomía visible.
- Prueba real sobre fondos crema y bosque en la pantalla destino.
- Confirmar tamaño móvil y que la ayuda 2D no se confunda con el atlas interactivo.
- Para glúteos o zonas ocultas por el short, conservar el atlas 3D o una capa exacta de selección; no inferir regiones desde el PNG.

