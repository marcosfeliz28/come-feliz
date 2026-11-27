# Rutinas y estados G3 V2 — revisión de Marcos

Diez vistas HD, cinco pantallas en claro y oscuro. [HTML](rutinas-estados-v2.html) y [CSS](rutinas-estados-v2.css) editables; PNG de revisión @2x, no interfaz rasterizada.

| Pantalla | Claro | Oscuro |
| --- | --- | --- |
| Mis rutinas `/routines` | [390 @2x](renders-rutinas-estados-v2/g3-v2-list-light-390.png) | [390 @2x](renders-rutinas-estados-v2/g3-v2-list-dark-390.png) |
| Editar rutina `/routine-edit` | [390 @2x](renders-rutinas-estados-v2/g3-v2-edit-light-390.png) | [390 @2x](renders-rutinas-estados-v2/g3-v2-edit-dark-390.png) |
| Rutina terminada `/routine-run` | [390 @2x](renders-rutinas-estados-v2/g3-v2-done-light-390.png) | [390 @2x](renders-rutinas-estados-v2/g3-v2-done-dark-390.png) |
| Mis récords vacío `/records` | [390 @2x](renders-rutinas-estados-v2/g3-v2-records_empty-light-390.png) | [390 @2x](renders-rutinas-estados-v2/g3-v2-records_empty-dark-390.png) |
| Error de comparación `/records-compare` | [390 @2x](renders-rutinas-estados-v2/g3-v2-compare_error-light-390.png) | [390 @2x](renders-rutinas-estados-v2/g3-v2-compare_error-dark-390.png) |

Cada pareja tiene controles 320 superior/inferior en [renders](renders-rutinas-estados-v2/). [SHA-256](SHA256SUMS-G3-V2.txt) y [triple QA](TRIPLE-QA-G3-V2-27.md) fijan los 30 archivos.

## Contrato para Claude

- **Lista:** dos rutinas ficticias; «Fuerza superior» contiene Flexiones, Sentadillas y Plancha en antebrazos. Las acciones Empezar, Editar, Duplicar y Eliminar pertenecen a cada tarjeta; Eliminar requiere confirmación nativa. Nueva rutina y duplicación se deshabilitan al límite de 30. La foto es el original aprobado `18-flexion-hero.png`, no un video nuevo.
- **Editor:** mismo nombre y tres movimientos. Flexiones permite bajar, Sentadillas subir y bajar, Plancha subir. Objetivos 3×10, 3×10 y 2×30 segundos; las flechas extremas están ausentes. La búsqueda «remo» devuelve el nombre exacto «Remo a una mano con mancuerna», distinto de los tres ejercicios ya incluidos; no hay filtro de zona. Nombre, rangos, guardado local y casos no disponibles se rigen por `/routine-edit`; el HTML no valida ni persiste.
- **Cierre:** ejemplo de ejecución terminada con cero series guardadas y sin récords. El objetivo no se transforma en ejecución. «Volver a Mis rutinas» reemplaza la ruta. El estado no significa error de lectura; los ejercicios no disponibles reciben aviso si existen.
- **Récords vacío:** lectura local correcta sin series, con acceso al comparador y a rutinas. «Comparar récords» puede abrir su estado vacío; no se bloquea el enlace.
- **Error:** fallo de lectura local en `/records-compare`; Reintentar repite la lectura. No se atribuye a internet ni se muestran cifras.

Las acciones del HTML son muestras inertes. Los datos de rutina están rotulados como ficticios. Ningún archivo supone integración, aprobación de Marcos, prueba en app/teléfono o videos nuevos. Cero créditos.
