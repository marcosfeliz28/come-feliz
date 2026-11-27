# Estado de entrega de las zonas — 26 nov 2026

Esta hoja separa aprobación visual, conexión reportada por Claude y prueba real. Los PNG originales de las tablas de aprobación son la fuente de integración; las pantallas renderizadas sirven solo para construir interfaz editable.

| Grupo | Originales finales | Aprobación de Marcos | Integración | Prueba |
| --- | --- | --- | --- | --- |
| Glúteos, Isquiotibiales, Pantorrillas, Dorsales, Abdomen | 25–27, 28b, 29–32, 33b, 35–39; Dorsales foto 21 de Tipo/Nav v2 | 14 originales aprobados; Dorsales 21 aprobado antes | Claude reportó cinco zonas en `f82c28d`; cotejé los 15 WebP contra originales y las diez capturas web | Web 390 claro/oscuro; falta corregir medallones, teléfono y texto ampliado |
| Deltoides, Bíceps, Tríceps, Antebrazos | 01–03, 05–07, 09–11, 13–15 | 12 originales y ocho vistas claro/oscuro aprobados; [manifiesto](../aprobados/APROBACION-DELTOIDES-BICEPS-TRICEPS-ANTEBRAZOS.md) | Pendiente de confirmación de Claude | Capturas de HTML 390; no teléfono |
| Oblicuos, Lumbares | Foto corregida `tipo-nav-v2/oblicuos-hero-corto.png`, 18–19, 21–23 | Diez vistas mostradas en el chat; respuesta de Marcos pendiente para este grupo | No conectado por este diseño | Capturas de HTML 390; no teléfono |
| Cuádriceps | 40, 40a, 40b | Cinco vistas mostradas en el chat; respuesta de Marcos pendiente para este grupo | No conectado por este diseño | Capturas de HTML 390; no teléfono |

## Exclusiones verificadas

- 28 frontal y 33 original: sustituidos por 28b y 33b.
- 34 Dorsales: rechazado por deformidad; usar foto 21 aprobada.
- 04/08/12/16/20/24: compuestos históricos con foto o anatomía diferente de las piezas independientes; no sirven como fuente final.
- 17 Oblicuos: foto de plancha con piernas extendidas; no corresponde a «Plancha lateral corta» de la vista. Usar `oblicuos-hero-corto.png`.

El solape de medallones de las cinco zonas ya conectadas y las posiciones de ajuste están en `../QA-MEDALLONES-CINCO-ZONAS.md`. No se generaron videos nuevos ni se modificó el atlas.

## Actualización 27 nov 2026 — prevalece sobre las filas antiguas

Claude reportó las cuatro zonas de brazos conectadas en `241ce8a` y Bíceps reencuadrado en `96a0e21`. Su código registra diez detalles editoriales de trece zonas. Las capturas web ES 320/390, claro/oscuro de Bíceps e Isquiotibiales se cotejaron en `../QA-CLAUDE-ZONAS-27B.md`: medallones legibles y separados, pero halo crema en la ilustración de las tarjetas oscuras. Oblicuos, Lumbares y Cuádriceps siguen sin aprobación específica de sus vistas y sin detalle conectado. Continúan pendientes teléfono, inglés, texto ampliado y Atrás nativo.

## Aprobación posterior de Marcos

Marcos abrió las seis vistas finales claro/oscuro de Oblicuos, Lumbares y Cuádriceps y respondió «Me parece en perfecta, puedes proseguir». Se registra aprobación visual de esas tres composiciones y sus fuentes exactas en [el manifiesto de aprobación](../aprobados/APROBACION-OBLICUOS-LUMBARES-CUADRICEPS-27.md). **Prevalece sobre las filas antiguas de aprobación pendiente**; los diez detalles conectados por Claude siguen siendo el último estado de integración cotejado. Faltan captura de app, teléfono, texto ampliado, inglés y Atrás nativo para estas tres zonas.
