# Hoy H2 V4 · primera lectura y recuperación

**Estado:** seis referencias candidatas (tres estados claro/oscuro). [HTML editable](hoy-lectura-v4.html), [CSS](hoy-lectura-v4.css), [exportador Playwright](render-hoy-lectura-v4.py), [30 PNG de control](renders-v4/) y [manifiesto SHA-256](SHA256SUMS-H2-V4.txt), hash `7f386f240c4f69732982fd75bdd5412c57dc6a4fcb83bd48b9bef51f386e6270`. El render principal usa 390 × 844 CSS a 2×; hay controles superior/inferior de 390 y superior/intermedio/inferior de 320 × 700 CSS a 2×.

| ID | Condición de datos | Claro | Oscuro |
| --- | --- | --- | --- |
| H2V4-01/02 | Carga inicial, antes de una lectura válida | [390](renders-v4/h2-v4-loading-light-390.png) | [390](renders-v4/h2-v4-loading-dark-390.png) |
| H2V4-03/04 | Primer fallo, sin lectura previa confirmada | [390](renders-v4/h2-v4-first_error-light-390.png) | [390](renders-v4/h2-v4-first_error-dark-390.png) |
| H2V4-05/06 | Reintento exitoso; día confirmado sin comida, agua ni series | [390](renders-v4/h2-v4-recovered_empty-light-390.png) | [390](renders-v4/h2-v4-recovered_empty-dark-390.png) |

## Qué debe respetar la app

- Durante carga inicial y tras el primer fallo, Agua, Movimiento y Comida reservan espacio pero **no muestran 0, filas vacías, kcal ni progreso como datos leídos**. La advertencia conserva el H1 «Hoy», el texto `diary.loadError`, «No se cambió nada» y «Reintentar». No hace referencia a una lectura anterior.
- La vista de recuperación solo corresponde a un reintento realmente exitoso con diario y agua vacíos, meta válida de 2,000 ml y cero series **confirmadas**. La tarjeta de agua con 0 ml no muestra una foto de un vaso lleno; cifra y escala son editables por código. El plato aprobado sigue rotulado «Foto ilustrativa».
- En la rama de Claude `939186b`, `loaded` significa «intento terminado» y se activa también tras error; la pantalla puede mostrar ceros iniciales en Agua/Movimiento/Comida. La lectura de series puede fallar y convertirse en lista vacía. Antes de integrar estas referencias, distinguir **lectura válida** de intento terminado y estado de error de series; Claude implementa y prueba ese cambio. Estos PNG no acreditan que ya funcione.
- Se reutilizan sin regenerar las fotos aprobadas del caminante y plato; el vaso final de Git queda para estados con agua registrada y no se altera. El exportador espera fuentes e imágenes y detiene la generación si alguna no carga. La interfaz sigue siendo HTML/CSS/SVG editable, con Source Serif 4 e IBM Plex Sans y versión de movimiento reducido.

Los botones son inertes en el prototipo. Falta aprobación de Marcos, integración, prueba de reintento/lectura real, accesibilidad dinámica y teléfono. Ningún `src`, permiso, dato o medio nuevo se modificó; cero créditos externos.
