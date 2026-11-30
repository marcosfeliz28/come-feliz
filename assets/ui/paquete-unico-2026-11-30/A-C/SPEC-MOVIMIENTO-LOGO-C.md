# Logo C — especificación de movimiento

Estado: especificación de diseño; no integrada ni probada en teléfono.

## Fuente y regla de identidad

- Máster exacto: `C-capas-animacion/00-logo-C-exacto-1024.png`.
- SHA-256: `92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021`.
- La silueta, posición, escala, terracota, verde y latón no se redibujan ni recolorean.
- La recomposición de control `05-control-recompuesto-1024.png` tiene el mismo SHA-256 que el máster.
- `01-C-sola-1024.png` contiene la C terracota y el bastidor físico compartido de latón; `02-F-sola-1024.png` contiene el relleno de la F y su borde inmediato. Esta división evita inventar geometría donde ambas letras comparten el marco físico.

## Secuencia normal — máximo 560 ms

1. `0–120 ms`: fondo ya visible; sombra pasa de 0 a 0.55 de opacidad, sin desplazamiento.
2. `60–300 ms`: C/bastidor entra con escala `0.96 → 1.00` y opacidad `0 → 1`; curva `cubic-bezier(.2,.8,.2,1)`.
3. `180–420 ms`: F entra con escala `0.97 → 1.00` y opacidad `0 → 1`; mismo centro y posición final.
4. `340–560 ms`: brillo recorre una sola vez a `0.18` de opacidad máxima; no parpadea ni se repite.
5. En `560 ms`, sustituir visualmente la suma de capas por el máster exacto para garantizar el fotograma final aprobado.

No usar rebote, giro, partículas, zoom de cámara, destellos blancos completos ni bucle automático.

## Movimiento reducido

- Duración total: `120 ms`.
- Fondo y máster exacto: fundido cruzado de `0 → 1`.
- Sin escala, traslación, brillo, parallax ni secuencia por letras.
- Si el sistema solicita eliminar animaciones, mostrar el máster exacto desde el primer fotograma.

## Claro y oscuro

- Claro: `fondo-light-1024.png` (`#F4EBDD`).
- Oscuro: `fondo-dark-1024.png` (`#0D2A22`).
- En oscuro no se modifica la F. Se aplica la superficie de seguridad crema mostrada en `B-logo-C-contraste/aplicacion-dark-1024.png`, preservando la geometría y los colores exactos.
- Tamaño mínimo propuesto: 48 px; el emblema debe conservar al menos 4 px de aire exterior a ese tamaño.

## Límites de prueba

Los PNG acreditan fuente, posición y fotograma final. No acreditan reproducción temporal, respuesta a movimiento reducido, arranque real, pestaña/PWA ni rendimiento en teléfono; Claude debe comprobar esos puntos en la implementación.
