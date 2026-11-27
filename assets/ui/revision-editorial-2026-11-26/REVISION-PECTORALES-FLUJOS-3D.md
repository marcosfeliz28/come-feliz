# Pectorales: segunda muestra HD con controles de profundidad

**Estado:** ocho vistas candidatas para revisión de Marcos. La fotografía, el medallón, el contenido y las rutas propuestas son los mismos de [la primera muestra](REVISION-PECTORALES-FLUJOS.md). Esta pasada afina solo los controles con profundidad mate y exporta las pantallas al doble de resolución. El diseño sigue editable en [HTML](ejercicio-pectoral-editorial-3d.html); los PNG sirven para revisión visual y no deben instalarse como interfaz.

| Recorrido | Claro 390 | Oscuro 390 | Controles 320 |
| --- | --- | --- | --- |
| Zona y lista | [HD](renders/ejercicio-pectoral-3d-zone-light-390.png) | [HD](renders/ejercicio-pectoral-3d-zone-dark-390.png) | [Claro](renders/ejercicio-pectoral-3d-zone-light-320.png) · [Oscuro](renders/ejercicio-pectoral-3d-zone-dark-320.png) |
| Ficha | [HD](renders/ejercicio-pectoral-3d-detail-light-390.png) | [HD](renders/ejercicio-pectoral-3d-detail-dark-390.png) | [Claro](renders/ejercicio-pectoral-3d-detail-light-320.png) · [Oscuro](renders/ejercicio-pectoral-3d-detail-dark-320.png) |
| Reproductor | [HD](renders/ejercicio-pectoral-3d-player-light-390.png) | [HD](renders/ejercicio-pectoral-3d-player-dark-390.png) | [Claro](renders/ejercicio-pectoral-3d-player-light-320.png) · [Oscuro](renders/ejercicio-pectoral-3d-player-dark-320.png) |
| Rutina a ejercicio | [HD](renders/ejercicio-pectoral-3d-routine-light-390.png) | [HD](renders/ejercicio-pectoral-3d-routine-dark-390.png) | [Claro](renders/ejercicio-pectoral-3d-routine-light-320.png) · [Oscuro](renders/ejercicio-pectoral-3d-routine-dark-320.png) |

Los ocho PNG de 390 × 844 se exportaron a **780 × 1688**; los ocho controles de 320 × 700 a **640 × 1400**. El bisel, la sombra corta, el estado presionado y el foco se definen en CSS. El HTML declara movimiento reducido; no se ha medido su comportamiento en el teléfono. Mantener la foto editorial del reproductor expresamente rotulada: al reproducir el MP4 real cambia el atleta. Reutilizar los dos MP4 existentes, sin generar videos ni créditos adicionales.

| Contenido tras desplazar 320 px | Claro | Oscuro |
| --- | --- | --- |
| Reproductor: «Antes de empezar» y CTA | [Control inferior](renders/ejercicio-pectoral-3d-player-light-320-bottom.png) | [Control inferior](renders/ejercicio-pectoral-3d-player-dark-320-bottom.png) |
| Rutina: progreso, correspondencia de video y CTA | [Control inferior](renders/ejercicio-pectoral-3d-routine-light-320-bottom.png) | [Control inferior](renders/ejercicio-pectoral-3d-routine-dark-320-bottom.png) |

**Hallazgo del tercer revisor y corrección:** el primer PASS de archivo no detectó que a 320 px se habían ocultado «Antes de empezar», la barra de progreso y la correspondencia con el video. Ese dictamen no se hereda. Corregí el HTML para conservar el contenido mediante desplazamiento vertical con CTA fijo, cambié la nota técnica «Video bajo demanda» por una explicación útil y convertí el símbolo de reproducción en botón semántico con foco visible. Reexporté las 16 vistas y cuatro controles inferiores; los revisores independientes vuelven a evaluar los bytes finales. Controles principales y variantes de 52 px, texto de control ≥16 px. La foto y el medallón no se regeneraron. Una captura no acredita reproducción, navegación, accesibilidad, uso táctil ni prueba en app/teléfono.

**Segundo hallazgo editorial:** el círculo de reproducción y el rótulo sobre la foto tapaban torso/mano; en 320 el CTA rozaba el borde de la tarjeta de Rutina y la etiqueta «Marcos o Mujer» era ambigua en Ficha. La versión actual sitúa el botón sobre el fondo libre superior izquierdo, coloca el pie fuera de la foto, escribe «Dos variantes» en Ficha y comprime la composición de Rutina sin cortar al atleta. En el reproductor 320, «Antes de empezar: manos firmes y cuerpo alineado» pasa a la nota visible; la fila separada se conserva a 390. Las 16 capturas afectadas se reexportaron y requieren un nuevo pase independiente sobre sus hashes actuales. El HTML es un prototipo: pulsar el botón no reproduce aún un MP4.

**Integración:** esperar revisión de Marcos sobre estas ocho vistas. La aprobación previa de las seis vistas de Oblicuos/Lumbares/Cuádriceps no implica aprobar estos flujos ni el sistema de botones. Claude conserva las fuentes fotográficas aprobadas y el reproductor/catálogo reales si más tarde adapta esta referencia.
