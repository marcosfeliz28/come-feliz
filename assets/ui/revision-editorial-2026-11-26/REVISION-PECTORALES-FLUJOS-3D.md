# Pectorales: segunda muestra HD con controles de profundidad

**Estado:** ocho vistas candidatas para revisión de Marcos. La fotografía, el medallón, el contenido y las rutas propuestas son los mismos de [la primera muestra](REVISION-PECTORALES-FLUJOS.md). Esta pasada afina solo los controles con profundidad mate y exporta las pantallas al doble de resolución. El diseño sigue editable en [HTML](ejercicio-pectoral-editorial-3d.html); los PNG sirven para revisión visual y no deben instalarse como interfaz.

| Recorrido | Claro 390 | Oscuro 390 | Controles 320 |
| --- | --- | --- | --- |
| Zona y lista | [HD](renders/ejercicio-pectoral-3d-zone-light-390.png) | [HD](renders/ejercicio-pectoral-3d-zone-dark-390.png) | [Claro](renders/ejercicio-pectoral-3d-zone-light-320.png) · [Oscuro](renders/ejercicio-pectoral-3d-zone-dark-320.png) |
| Ficha | [HD](renders/ejercicio-pectoral-3d-detail-light-390.png) | [HD](renders/ejercicio-pectoral-3d-detail-dark-390.png) | [Claro](renders/ejercicio-pectoral-3d-detail-light-320.png) · [Oscuro](renders/ejercicio-pectoral-3d-detail-dark-320.png) |
| Reproductor | [HD](renders/ejercicio-pectoral-3d-player-light-390.png) | [HD](renders/ejercicio-pectoral-3d-player-dark-390.png) | [Claro](renders/ejercicio-pectoral-3d-player-light-320.png) · [Oscuro](renders/ejercicio-pectoral-3d-player-dark-320.png) |
| Rutina a ejercicio | [HD](renders/ejercicio-pectoral-3d-routine-light-390.png) | [HD](renders/ejercicio-pectoral-3d-routine-dark-390.png) | [Claro](renders/ejercicio-pectoral-3d-routine-light-320.png) · [Oscuro](renders/ejercicio-pectoral-3d-routine-dark-320.png) |

Los ocho PNG de 390 × 844 se exportaron a **780 × 1688**; los ocho controles de 320 × 700 a **640 × 1400**. El bisel, la sombra corta, el estado presionado y el foco se definen en CSS. El HTML declara movimiento reducido; no se ha medido su comportamiento en el teléfono. Mantener la foto editorial del reproductor expresamente rotulada: al reproducir el MP4 real cambia el atleta. Reutilizar los dos MP4 existentes, sin generar videos ni créditos adicionales.

**QA independiente de archivos:** PASS visual en las 16 capturas, una por una. Comprobó el héroe y el medallón completos, tres filas y CTA en Zona, tres pasos y cifras en Ficha, selector y aviso de carga por demanda en Reproductor, y foto/CTA en Rutina. En 320 la rutina simplifica el progreso y el reproductor omite una fila secundaria para preservar el CTA; no hay recorte. Controles principales y variantes de 52 px, texto de control ≥16 px. El auditor vio profundidad sobria, sin halo plástico. Esto no acredita reproducción, navegación, accesibilidad, uso táctil ni prueba en app/teléfono.

**Integración:** esperar revisión de Marcos sobre estas ocho vistas. La aprobación previa de las seis vistas de Oblicuos/Lumbares/Cuádriceps no implica aprobar estos flujos ni el sistema de botones. Claude conserva las fuentes fotográficas aprobadas y el reproductor/catálogo reales si más tarde adapta esta referencia.
