# Triple control de Pectorales y estados de botón

**Corte:** 27 nov 2026. **Estado:** candidatos para Marcos, sin integración de este nuevo flujo ni aprobación del sistema de botones. El [listado SHA-256](SHA256SUMS-TRIPLE-27.txt) identifica los bytes finales de cada PNG. Un cambio posterior invalida el resultado del archivo cambiado. Los originales reutilizados son `aprobados/18-flexion-hero.png` (1536 × 1024; SHA-256 `9b9836d179987dc1fdad1d816366a54342ca2e61bd1667c65bdd222b720c4d40`) y `aprobados/19-pectoral-frontal.png` (1254 × 1254; `f75b52fc0874b7ba0694441bc38d63e0dc40b65e82e20552a6b6526729661b9e`). No se alteraron ni se generaron videos.

**A · autor técnico (`/root`):** cotejé los 22 SHA, unicidad, decodificación y medidas: 390 @2 = 780 × 1688; 320 @2 = 640 × 1400; dos controles largos de botón = 640 × 1800. Revisé HTML, contenido, fuentes, fotografías, CTA fijo, estados de botones y capturas representativas de cada flujo, tema y ancho. **B · editorial independiente (`/root/audit_medallion_images`):** abrió los PNG y cotejó 18/19; tras dos hallazgos y corrección volvió a abrir los archivos afectados. **C · producto independiente (`/root/audit_six_images`):** abrió cada PNG, contrastó 320/390, temas y vistas superiores/inferiores. Los tres pases se limitan a **archivo y render de Chrome**; no se atribuye prueba nativa.

| PNG en `renders/` | A | B | C | Evidencia específica |
| --- | --- | --- | --- | --- |
| `ejercicio-pectoral-3d-zone-light-390.png` | PASS | PASS | PASS | Foto, medallón, tres filas y CTA completos |
| `ejercicio-pectoral-3d-zone-dark-390.png` | PASS | PASS | PASS | Misma composición y lectura en oscuro |
| `ejercicio-pectoral-3d-zone-light-320.png` | PASS | PASS | PASS | Atleta y filas sin recorte |
| `ejercicio-pectoral-3d-zone-dark-320.png` | PASS | PASS | PASS | CTA y texto visibles |
| `ejercicio-pectoral-3d-detail-light-390.png` | PASS | PASS | PASS | Tres pasos, cifras y «Dos variantes» |
| `ejercicio-pectoral-3d-detail-dark-390.png` | PASS | PASS | PASS | Texto y CTA completos |
| `ejercicio-pectoral-3d-detail-light-320.png` | PASS | PASS | PASS | Tres pasos accesibles en cuadro |
| `ejercicio-pectoral-3d-detail-dark-320.png` | PASS | PASS | PASS | Sin recorte horizontal ni de CTA |
| `ejercicio-pectoral-3d-player-light-390.png` | PASS | PASS | PASS | Play sobre fondo libre; pie fuera de la foto |
| `ejercicio-pectoral-3d-player-dark-390.png` | PASS | PASS | PASS | Torso y manos libres; variantes legibles |
| `ejercicio-pectoral-3d-player-light-320.png` | PASS | PASS | PASS | Técnica conservada en nota; CTA completo |
| `ejercicio-pectoral-3d-player-dark-320.png` | PASS | PASS | PASS | Misma información funcional en oscuro |
| `ejercicio-pectoral-3d-player-light-320-bottom.png` | PASS | PASS | PASS | Control del área inferior tras scroll programado |
| `ejercicio-pectoral-3d-player-dark-320-bottom.png` | PASS | PASS | PASS | Nota y CTA legibles; ruta superior parcialmente recortada por scroll |
| `ejercicio-pectoral-3d-routine-light-390.png` | PASS | PASS | PASS | Atleta, barra, correspondencia y CTA |
| `ejercicio-pectoral-3d-routine-dark-390.png` | PASS | PASS | PASS | Misma información y jerarquía en oscuro |
| `ejercicio-pectoral-3d-routine-light-320.png` | PASS | PASS | PASS | Tarjeta termina antes del CTA |
| `ejercicio-pectoral-3d-routine-dark-320.png` | PASS | PASS | PASS | Barra y nota visibles sin tapar borde |
| `ejercicio-pectoral-3d-routine-light-320-bottom.png` | PASS | PASS | PASS | Control inferior de la tarjeta y CTA |
| `ejercicio-pectoral-3d-routine-dark-320-bottom.png` | PASS | PASS | PASS | Mismo control en oscuro |
| `botones-3d-estados-light-320-control.png` | PASS | PASS | PASS | Foco, carga y última tarjeta completos |
| `botones-3d-estados-dark-320-control.png` | PASS | PASS | PASS | Estados completos sin corte inferior |

**Historia de hallazgos:** el primer revisor aprobó el archivo antes de que otro detectara información escondida en 320 y la tarjeta de estados cortada. Luego B señaló el play/pie encima del atleta, etiqueta ambigua y tarjeta de rutina rozada por CTA. Se corrigieron HTML y exportaciones; los PASS de esta tabla se refieren exclusivamente a los SHA finales adjuntos. El control inferior de 320 muestra un fragmento de la ruta superior durante el desplazamiento programado: revisar el comportamiento en la app antes de adoptarlo.

**Pendiente:** aprobación de Marcos por pieza; respuesta táctil/animación real, foco con teclado, movimiento reducido, lector de pantalla, scroll manual, correspondencia `marcos/mujer` con MP4, reproducción y técnica, temas/idiomas en app y teléfono. Una captura estática no prueba esas propiedades. Coste de esta corrección: **0 créditos**.
