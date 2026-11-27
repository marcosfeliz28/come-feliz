# Entrenamiento y progreso G3 V1 — revisión de Marcos

Diez candidatos HD: cinco pantallas a 390 × 844 en claro y oscuro, exportadas a 780 × 1688. La [fuente HTML](entrenamiento-progreso-v1.html) y el [CSS](entrenamiento-progreso-v1.css) conservan textos y controles editables. Los PNG sirven para revisar la composición; no son la interfaz de la app.

| Pantalla y ruta cotejada | Claro | Oscuro |
| --- | --- | --- |
| Mis récords `/records` | [390 @2x](renders-entrenamiento-progreso-v1/g3-v1-records-light-390.png) | [390 @2x](renders-entrenamiento-progreso-v1/g3-v1-records-dark-390.png) |
| Comparar sesiones `/records-compare` | [390 @2x](renders-entrenamiento-progreso-v1/g3-v1-compare-light-390.png) | [390 @2x](renders-entrenamiento-progreso-v1/g3-v1-compare-dark-390.png) |
| Ejecutar rutina `/routine-run` | [390 @2x](renders-entrenamiento-progreso-v1/g3-v1-routine-light-390.png) | [390 @2x](renders-entrenamiento-progreso-v1/g3-v1-routine-dark-390.png) |
| Tu mes `/month` | [390 @2x](renders-entrenamiento-progreso-v1/g3-v1-month-light-390.png) | [390 @2x](renders-entrenamiento-progreso-v1/g3-v1-month-dark-390.png) |
| Mis medidas `/measurements` | [390 @2x](renders-entrenamiento-progreso-v1/g3-v1-measurements-light-390.png) | [390 @2x](renders-entrenamiento-progreso-v1/g3-v1-measurements-dark-390.png) |

Por cada pareja hay un control 320 × 700 arriba y otro abajo, ambos @2x, en [renders](renders-entrenamiento-progreso-v1/). [Manifiesto SHA-256](SHA256SUMS-G3-V1.txt) y [triple QA](TRIPLE-QA-G3-V1-27.md) fijan los archivos finales. Las diez vistas se mostrarán directamente a Marcos en el chat antes de integrarlas.

## Cotejo de contenido

- **Récords:** la cifra de 10 repeticiones es la mejor **serie** ficticia de Flexiones, no el total de la rutina. El 1RM es una **carga máxima estimada** para una repetición. Los valores sin registro se muestran con raya. El enlace a Mis rutinas representa `/routines`.
- **Comparar:** última sesión de ejemplo frente a anterior inexistente; se muestran mejor peso, repeticiones totales, volumen y mejor tiempo. Sin sesión anterior no hay diferencia numérica. El selector de ejercicios representa los `Chip` reales.
- **Rutina:** objetivo de tres series de diez, sin series realizadas. Los campos de peso y repeticiones ilustran `SetLog`; Anterior queda atenuado en ejercicio 1. La foto editorial existente [18-flexion-hero.png](../revision-editorial-2026-11-26/aprobados/18-flexion-hero.png) mide 1536 × 1024, SHA-256 `9b9836d179987dc1fdad1d816366a54342ca2e61bd1667c65bdd222b720c4d40`. Es una referencia de composición; al integrar, conectar `OwnExerciseMedia` con el poster y video existentes para el ID exacto, sin copiar, regenerar ni cargar el lote completo. El resumen solo cuenta series guardadas en esta ejecución.
- **Mes:** se muestran los cinco conteos existentes: días con registro, racha más larga, días de meta de agua, logros y hábitos. La app resume el mes anterior durante los primeros tres días del nuevo mes. El promedio de calorías depende de datos visibles y de «Sin números». El diseño no introduce un calendario interactivo ausente en esta ruta.
- **Medidas:** seis campos del formulario existente, todos vacíos; Guardar está deshabilitado. La gráfica, historial y estimación dependen de registros y datos suficientes. Unidades y validación provienen del perfil, no de los PNG.

Todos los datos personales mostrados están rotulados como **ficticios**. Las acciones del HTML son muestras inertes. No se probó la ejecución de la app, navegación, lector de pantalla, reproductor, teléfono ni texto ampliado. Sin imágenes, videos o créditos nuevos; `src` intacto. Claude debe cotejar y proponer integración solo después de la revisión de Marcos.
