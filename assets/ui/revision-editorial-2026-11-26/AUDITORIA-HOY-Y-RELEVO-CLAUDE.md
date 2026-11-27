# Auditoría de Hoy y relevo de imágenes a Claude

Fecha: 26 nov 2026 (hora del usuario). Fuente de código cotejada: `origin/claude/expo-calorie-counter-app-8ltevm` en `1700216`. Se verificaron archivos y referencias de código; la prueba en teléfono sigue pendiente.

## Fotos de la parte principal

| Uso real en código | Original aprobado | Exportación en rama de Claude | Resultado |
| --- | --- | --- | --- |
| Hoy claro, héroe; Hoy oscuro, Movimiento | `aprobados/06-caminata.png` | `assets/ui/fotos/caminata-1024.webp` | Misma foto. MAE 2,63/255 frente al original reducido; fuente correcta. |
| Comida de Hoy en estado vacío y Registrar | `aprobados/07-plato-dominicano.png` | `assets/ui/fotos/plato-dominicano-1024.webp` | Misma foto. MAE 4,02/255; fuente correcta. Cuando hay comida registrada, Hoy muestra la foto asociada al registro, no esta ilustración. |
| Agua de Hoy | `assets/ui/estilo/arte-editorial-h03-agua-final.webp` | `assets/water/vaso-agua.webp` | Bytes y SHA-256 idénticos (`3d154304a0565eed…`); fuente correcta. Escala, cifra y botón permanecen en código. |

Los originales independientes `06` y `07` fueron aprobados por Marcos, pero **no son recortes exactos** de la maqueta compuesta `aprobados/01-hoy-claro.png`: el caminante del original suelto está en el Malecón y el de la maqueta en una calle colonial; el plato también tiene otro encuadre. La maqueta es guía de composición y la app emplea los activos sueltos aprobados. No reemplazar silenciosamente ninguno por un recorte borroso de la maqueta. El modo oscuro compuesto también muestra otra caminata; no es la fuente de la foto instalada.

En `src/components/editorialPhotos.ts`, las exportaciones de las fotos aprobadas 08, 09 y 11 están registradas y son fieles al reducirse (MAE 3,55; 2,83; 3,44/255), pero **no tienen uso actual** en `src/app` o `src/components`: Carrera 08 fue reemplazada como héroe de Progreso por la foto V2 23; Consulta 09 por la V2 24 de Coach; Meta 11 queda disponible para una vista de metas. No faltan archivos ni conviene volver a generarlos. Las fotos V2 23 y 24 también coinciden con sus WebP (MAE 3,53 y 2,67/255).

## Relevo exacto pendiente de integración

Los **doce PNG aprobados** de Deltoides, Bíceps, Tríceps y Antebrazos están ya presentes tanto en `chatgpt/visual` como en la rama de Claude; no falta transferencia ni copia a Drive. Sí falta que Claude confirme la integración visual de las cuatro zonas. Usar las rutas y SHA del [manifiesto aprobado](aprobados/APROBACION-DELTOIDES-BICEPS-TRICEPS-ANTEBRAZOS.md):

- Deltoides: `lote-40/candidatas/01–03`.
- Bíceps: `lote-40/candidatas/05–07`.
- Tríceps: `lote-40/candidatas/09–11`.
- Antebrazos: `lote-40/candidatas/13–15`.

Las ocho vistas claro/oscuro editables están en `tipo-nav-v2/renders/` y sus enlaces en las dos galerías de revisión. Los compuestos históricos 04/08/12/16 no corresponden a las piezas sueltas y quedan excluidos. El `DETAIL_ZONES` inspeccionado en Claude contiene solo Pectorales, Glúteos, Isquiotibiales, Pantorrillas, Dorsales y Abdomen: la falta es de conexión de estas cuatro zonas, no de envío de imágenes.

Oblicuos, Lumbares y Cuádriceps ya tienen foto, medallón, tarjeta y vistas claro/oscuro, pero **quedan en revisión de Marcos**; no trasladarlos como aprobados a Claude. En Oblicuos la foto válida es `tipo-nav-v2/oblicuos-hero-corto.png`, no la 17 de piernas extendidas. En Lumbares conservar estado de cero ejercicios específicos verificados. Cuádriceps usa 40, 40a y 40b. La foto 34 de Dorsales fue rechazada: la app usa la 21 aprobada.

## Pedido concreto a Claude

1. Conectar las cuatro zonas aprobadas con los doce originales exactos y los textos/controles en código; confirmar commit y capturas 320/390 claro/oscuro. En Antebrazos, buscar por músculo antes de filtrar zona: `caminata-con-mancuernas` es `full_body`.
2. Aplicar la ficha `QA-MEDALLONES-CINCO-ZONAS.md` a las cinco zonas ya conectadas y comprobar que no cubra atleta ni equipo.
3. Confirmar en teléfono la legibilidad de Hoy, el texto ampliado y el botón Atrás nativo. Las comprobaciones de este documento son de archivos y capturas web.

No se modificó la lógica de la app ni se generaron videos o imágenes pagadas para esta auditoría.
