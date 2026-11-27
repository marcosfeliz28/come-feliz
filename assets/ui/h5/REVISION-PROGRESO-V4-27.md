# H5 V4 · Progreso corregido tras auditoría de Claude

**Estado:** diez candidatos de revisión (11–20). Conserva V3 íntegro; V4 responde a `AUDITORIA-CLAUDE-01-20.md` de `6c756c6`. Cero créditos externos, sin datos reales ni cambios en `src`. La interfaz se especifica en [HTML](progreso-editorial-v4.html) y [CSS](progreso-editorial-v4.css); PNG solo para revisar.

| ID | Vista | Claro | Oscuro |
| --- | --- | --- | --- |
| 11/12 | Metas | [claro](renders-v4/h5-v4-goals-light-390.png) | [oscuro](renders-v4/h5-v4-goals-dark-390.png) |
| 13/14 | Tendencia y peso | [claro](renders-v4/h5-v4-trend-light-390.png) | [oscuro](renders-v4/h5-v4-trend-dark-390.png) |
| 15/16 | Sin registros | [claro](renders-v4/h5-v4-empty-light-390.png) | [oscuro](renders-v4/h5-v4-empty-dark-390.png) |
| 17/18 | Error de lectura local | [claro](renders-v4/h5-v4-error-light-390.png) | [oscuro](renders-v4/h5-v4-error-dark-390.png) |
| 19/20 | Fotos y recordatorios | [claro](renders-v4/h5-v4-photos-light-390.png) | [oscuro](renders-v4/h5-v4-photos-dark-390.png) |

Las exportaciones a 390 × 844 y 320 × 700 están a 2×. Para cada tema/estado se guarda inicio y final a 390; inicio, mitad y final a 320. [Manifiesto SHA](SHA256SUMS-H5-V4.txt), [renderizador](render-progreso-v4.py) y [triple control](TRIPLE-QA-H5-V4-27.md).

## Correcciones de producto

- **13/14:** cuatro pesajes inventados con variación pequeña alrededor de 80 kg, sin meses reales ni pérdida como única dirección. Las cifras son ilustrativas; el peso no distingue agua de grasa. El resumen Inicio/Actual/Cambio es una propuesta de composición, aún no una tarjeta existente de la app.
- **11/12:** Metas representa la ruta Stack `/goals`: botón Atrás a Progreso y sin barra inferior. **13/14** representa una propuesta de resumen dentro de la pestaña Progreso; no es una captura de `/weight`.
- **15/16:** `Registrar peso` se presenta como acción primaria plena, vinculable a `/weight`; no parece deshabilitada. La muestra indica que la tendencia requiere al menos tres pesajes, como `WeightTrendNote`.
- **17/18:** texto de lectura **local**, sin culpar a la conexión. El estado de error y su botón de reintento **no existen todavía en Progreso**; Claude tendría que implementarlos antes de integrar estas dos vistas. El botón de esta maqueta no ejecuta una recuperación.
- **19/20:** quitar las tres poses inexistentes y el aviso interno al equipo. En móvil, `progress-photos.tsx` ofrece `Tomar foto` y `De la galería`; la muestra presenta el estado vacío sin imágenes personales. `Recordatorios` se ofrece como acceso a `/reminders`, con desayuno, almuerzo, cena y agua, sin interruptor ficticio de revisión semanal. Las fotos no se guardan en web.
- **19/20** es una propuesta de composición dentro de Progreso, no la ruta actual de fotos ni la de recordatorios. Para construirla, Claude debe enlazar cada tarjeta a su ruta propia y comprobar el comportamiento nativo.
- **Transversal:** sin compresión horizontal de la tipografía de pestañas a 320; botones con profundidad mate sobria y texto de 16 px o más. El `disabled` del prototipo impide acciones accidentales en HTML, aunque el tratamiento visual representa el botón primario deseado.

No hay aprobación de Marcos, integración, prueba en la app ni en teléfono por este documento. Las diez vistas se mostrarán juntas después del triple control final.
