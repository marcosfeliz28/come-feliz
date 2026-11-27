# Registrar V4 · primera lectura y recuperación

**Estado:** seis referencias candidatas (tres estados en claro/oscuro). [HTML editable](registrar-lectura-v4.html), [CSS](registrar-lectura-v4.css), [exportador Playwright](render-registrar-lectura-v4.py), [30 PNG de control](renders-registrar-lectura-v4/) y [manifiesto SHA-256](SHA256SUMS-REGISTRAR-LECTURA-V4.txt), hash `bc1d50a046592723995bfe17bf538dbc48d0e9432ebf5e26dde1166542fb772e`. Las principales son 390 × 844 CSS a 2×; hay 390 superior/inferior y 320 superior/intermedio/inferior para cada estado y tema.

| ID | Estado de `/log` | Claro | Oscuro |
| --- | --- | --- | --- |
| R4-01/02 | Primera carga, sin lectura válida | [390](renders-registrar-lectura-v4/registrar-v4-loading-light-390.png) | [390](renders-registrar-lectura-v4/registrar-v4-loading-dark-390.png) |
| R4-03/04 | Primer fallo, sin comidas confirmadas | [390](renders-registrar-lectura-v4/registrar-v4-first_error-light-390.png) | [390](renders-registrar-lectura-v4/registrar-v4-first_error-dark-390.png) |
| R4-05/06 | Reintento exitoso, lista vacía confirmada | [390](renders-registrar-lectura-v4/registrar-v4-recovered_empty-light-390.png) | [390](renders-registrar-lectura-v4/registrar-v4-recovered_empty-dark-390.png) |

## Condiciones para integración

- En carga y primer fallo, la sección Comidas reserva espacio sin declarar «Sin alimentos registrados» o «Aún no has registrado comida». El error conserva `diary.loadError`, «No se cambió nada» y «Reintentar»; no presupone lectura anterior. La foto del plato aprobado está rotulada como ilustrativa y su nota dice que no representa lo registrado.
- Búsqueda, escáner y dictado siguen disponibles en los tres estados, porque sus rutas usan comida sugerida y fecha sin depender de `entries`. La entrada manual directa corresponde al tema claro; el botón oscuro «Añadir alimento» aparece una sola vez bajo Comidas y lleva al buscador, según la app. En oscuro, la flecha de búsqueda del prototipo aparece desde dos caracteres útiles; se comprobó vacío → «ar» en navegador local. Los botones del HTML no navegan.
- Tras lectura vacía confirmada, el tema claro muestra «Aún no has registrado comida.» y acceso a añadir. El oscuro muestra las cuatro comidas con «Sin alimentos registrados». En uso real, cada fila debe pasar su comida y fecha a `/add`.
- En Claude `939186b`, `entries=[]` existe antes de la primera lectura y `loadKeepingData` conserva el arreglo al fallar, por lo que hoy puede mostrarse un vacío falso. Para instalar V4, Claude debe separar **lectura válida para la fecha visible** de `entries.length===0`, ocultar el vacío hasta éxito y conservar las entradas válidas de la misma fecha si falla una actualización posterior.

UI editable en HTML/CSS/SVG, Source Serif 4 + IBM Plex Sans; se reutiliza la foto aprobada sin editarla. Sin foto, video o créditos nuevos. Falta aprobación de Marcos, integración, lectura/reintento real, teclado, texto ampliado, lector de pantalla y teléfono. `src` no se tocó.
