# Progreso · propuesta editorial premium V1

**Estado:** candidata para revisión individual de Marcos. Dirección editorial de Hoy V1 aprobada; esta pantalla todavía no. No integrada ni publicada.

## Vistas de la misma pantalla

| Modo | Primer pliegue | Desplazamiento intermedio |
| --- | --- | --- |
| Claro | [390 × 844 @2×](progreso-claro-390@2x.png) | [390 × 844 @2×](progreso-claro-390-inferior@2x.png) |
| Oscuro | [390 × 844 @2×](progreso-oscuro-390@2x.png) | [390 × 844 @2×](progreso-oscuro-390-inferior@2x.png) |

La [toma auxiliar a 320 px](progreso-qa-320@2x.png) sirve para inspeccionar el ancho; los rótulos Progreso/Registrar quedan próximos y requieren prueba con escala de texto real.

## Fuente de contenido y tratamiento

- `progreso.html` copia la estructura y el texto de `../h5/progreso-correccion-v7.html`; `progreso.css` añade la dirección premium sin modificar H5 V7. El original fotográfico aprobado es `../revision-editorial-2026-11-26/aprobados/23-progreso-hero-rd.png`. La foto se encuadra con ambos zapatos y la cabeza completos, y mantiene «Escena ilustrativa» porque no representa actividad registrada.
- Fixture mostrado: plan estándar, semana y rango de siete días cargados correctamente, sin pesos, metas ni series; por eso se leen «Aún no hay pesos registrados esta semana», «Define tu próxima meta», «0» series, «0» días y «Aún no hay registros reales». Son **estados vacíos**, no datos personales ni cifras de ejemplo. Los botones corresponden a `/weight` y `/goals` en la app, pero aquí son solo elementos de una maqueta visual.
- Source Serif 4 25 px (marca), 47 px (título) y 27 px (tarjetas); IBM Plex Sans 17 px (cuerpo) y ≥16 px (etiquetas y botones). Fondo crema/bosque; foto de estudio existente; tarjeta mate, borde fino y sombra de contacto corta. Botón de 52 px, bisel fino, sombra de 2 px, pulsación de 2 px y alternativa sin movimiento por `prefers-reduced-motion`. La barra inferior conserva los cinco iconos y «Registrar» central.
- `progreso.html` también hereda variantes de H5 V7 para idioma, error y Avanzado. **Estas cuatro capturas solo someten a revisión el estándar vacío normal.** Si se ilustra error, declarar que `week7` y el rango ya se habían leído como vacíos antes del fallo de refresco; sin `data` de rango, el aviso de comidas no aparece. «Comparar» bloqueada exige Avanzado, metas existentes y falta de `advancedStats`. No atribuir a estas capturas aprobación de esos estados.

## Evidencia y límites

- Chrome local renderizó 390 CSS px sin desbordamiento horizontal; foto y fuentes cargaron. Los cuatro PNG son 780 × 1688 px generados del HTML editable mediante `render-progreso.py`, sin ampliar una captura de 1×. A 320 px el documento mide 320 px. Un auditor funcional comprobó 24 combinaciones de 320/390, ES/EN, claro/oscuro y estado sin desbordamiento; eso acredita anchura estática, no paridad funcional.
- Revisión visual propia y auditoría independiente: cinco PNG abiertos, corredor completo, texto legible, sin recortes en 390, controles mates e iconos conservados. El pliegue inferior es el mismo documento desplazado 300 CSS px, no una pantalla distinta.
- **Sin prueba:** pulsaciones, datos, rutas, contraste medido, lector de pantalla, texto ampliado por el sistema, Android/iOS, red y estados de error. Antes de implementar, Claude debe comprobar esos puntos contra `src/app/(tabs)/progress.tsx` y las aprobaciones de Marcos.
