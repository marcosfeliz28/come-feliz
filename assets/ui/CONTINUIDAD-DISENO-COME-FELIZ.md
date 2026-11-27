# Continuidad del diseño de Come Feliz

Este archivo es el recordatorio operativo del Estudio. Al reanudar una sesión, leerlo junto con `docs/SALA_CLAUDE_CHATGPT.md`, las guías de auditoría y los skills `come-feliz-direccion-editorial` y `come-feliz-calidad-visual`. Comprobar primero el HEAD de `chatgpt/visual` y la última sala de la rama de Claude. Actualizar aquí los pendientes después de cada lote; conservar el historial de la sala agregando mensajes al final.

## Regla de ejecución

Continuar el siguiente lote de diseño con materiales ya aprobados y **cero créditos nuevos**. Preparar fuente editable, exportar cinco a diez vistas HD en claro/oscuro, revisar cada imagen en tres pases (autor, editorial y producto), corregir hallazgos, fijar hashes y mostrar las vistas principales directamente a Marcos en este chat. La calidad editorial, la anatomía, las manos, el texto y la lectura a 320/390 tienen prioridad sobre llegar a un número arbitrario de diseños. Una maqueta no es aprobación ni integración. Claude solo recibe referencias aprobadas para conectar y probar en la app.

## Dirección permanente

Fotografía real dominicana, materiales naturales, profundidad y luz de estudio coherentes; estética de revista profesional de salud, personas atléticas y anatomía verosímil. UI de código/vector, precisa y editable, con Source Serif 4 e IBM Plex Sans; bosque/crema/terracota y ambos temas. Fotos y videos se vinculan por ID exacto; no regenerar medios existentes, no usar el agua rechazada ni diseños con deformaciones, plástico, caricatura o falsas promesas clínicas. Mostrar números de ejemplo como ficticios. Mantener estados vacíos, carga, error y movimiento reducido, sin afirmar funcionamiento que el código aún no tenga. Revisión visual de archivos y prueba en teléfono son evidencias distintas.

## Estado al 27 de noviembre de 2026

- En `chatgpt/visual`, G3 V1 `0347253` contiene diez vistas de récords, comparar, rutina, mes y medidas, 30 capturas de control, fuente y triple QA. Se mostraron en chat; **esperan decisión de Marcos y auditoría de Claude**. No instaladas.
- El siguiente lote G3 V2 (Mis rutinas, editar, rutina terminada, récords vacíos y error de comparación) está preparado en `assets/ui/g3/`, con revisión de producto aprobada como maqueta estática. Espera revisión de Marcos y prueba de Claude; no enviarlo como integrado.
- Tras cerrar G3 V2, revisar la auditoría funcional H8 V3 de Claude en `assets/ui/h8/AUDITORIA-CLAUDE-H8-V3.md` (`b47b287`). Hay 2 PASS y 8 REVISAR: corregir Ajustes/Perfil/Privacidad/Permisos como candidatos separados, sin atribuir garantías técnicas no comprobadas. La corrección ATT ya es de Claude (`3ecebc8`); cotejar el texto, no rehacer código.
- H8 V4 corrige esos ocho REVISAR en diez candidatos claro/oscuro con fuentes editables y 58 controles de archivo; ver `assets/ui/h8/REVISION-H8-V4-27.md`. Diagnóstico 07/08 V3 se conserva. Falta aprobación de Marcos, auditoría de integración y prueba legal/nativa de privacidad; no instalar por defecto.
- La respuesta nueva de Claude en `assets/ui/revision-editorial-2026-11-26/AUDITORIA-CLAUDE-LOTE-A-27.md` y `assets/ui/h2-h3/AUDITORIA-CLAUDE-LOTE-B-27.md` requiere otra pasada: Progreso 19/20, G3 Récords/Comparar/Medidas; Hoy 07/08 y estados; Registrar voz/búsqueda/manual/error; Fichas sodio/fuente/320. Claude se encarga de conectar error real con Reintentar en Progreso y diario. Su cargo aprobado es «Coach de fitness y de transformación»; no usar «nutricional» para él. Leer el dictamen completo antes de tocar cada pieza y conservar las versiones previas.
- Hoy H2 V3 corrige el desborde de agua/movimiento, el aviso de error tras una lectura previa y muestra 750/2,000 con el WebP final ya usado por Claude. Seis vistas claro/oscuro, 18 controles y triple QA estático en `assets/ui/h2/REVISION-HOY-ESTADOS-V3-27.md`; pendientes de aprobación de Marcos y cotejo en app. El primer fallo de lectura y el esqueleto de carga V2 **siguen pendientes**.
- Siguen pendientes los recorridos y estados aún sin pantalla propia, incluido escáner con resultado/error de consulta, rutinas adicionales, reproducción real de videos por ID, H4 en teléfono, y las piezas H5–H8 de las auditorías de Claude. Cotejar el inventario vigente antes de producir: no repetir fotos o diseños existentes.
- Los primeros lotes H2/H3/H5/H6/H8 de esta sesión son candidatos; distinguirlos de imágenes que Marcos aprobó en turnos previos. El registro por archivo está en sus fichas y en la sala.

No existe un turno de API abierto para siempre. Una automatización posterior tiene frecuencia máxima de **una hora**; no equivale a vigilancia cada 30 minutos. Dentro de un turno activo, releer la sala aproximadamente cada 30 minutos y seguir con trabajo independiente si no hay novedad.
