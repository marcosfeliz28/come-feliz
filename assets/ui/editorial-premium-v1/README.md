# Sistema editorial premium V1 — candidato privado

**Estado:** propuesta visual para Marcos. No aprobada, integrada ni probada en teléfono. No altera los originales aprobados. Esta vista de Hoy es un espécimen de materiales y jerarquía, no la captura de una pantalla funcional: «ejemplo» identifica el contenido ilustrativo.

## Referencias y hallazgos

- Original aprobado del [vaso](../../water/vaso-agua.webp), blob Git `1afed7d3163e596e44f302f210ba9f0dc050e7d9`: cristal de base gruesa, menisco y luz contenida. Original aprobado del [plato](../revision-editorial-2026-11-26/aprobados/07-plato-dominicano.png): granos, piel, cerámica y sombra de contacto definidos.
- En la captura web vigente de [Hoy 390](../qa/web-2026-11-27/hoy-390.png), el vaso ocupa aproximadamente 40 × 66 px; su material se pierde frente al original. El botón de agua carece del relieve sobrio solicitado. En [Progreso 390](../qa/web-2026-11-27/progreso-390.png), gráfica y tarjetas se ven planas respecto al detalle de las fotos. Esto es juicio visual de esas capturas web, no prueba del teléfono ni de la versión más reciente.
- En la [cabecera anterior de zona a 320/2,6](https://github.com/marcosfeliz28/come-feliz/blob/eed7215/assets/ui/qa/cabecera-escala-2026-11-28/detalle-de-zona-320-claro-2.6-antes.png), «MOVIMIENTO» se divide «MOVIMIENT» / «O». La [captura posterior](https://github.com/marcosfeliz28/come-feliz/blob/eed7215/assets/ui/qa/cabecera-escala-2026-11-28/detalle-de-zona-320-claro-2.6-despues.png) resuelve el solape de Atrás y marca, pero muestra «MOVIMIENT» antes del límite de su recorte de 200 px. No permite comprobar si la O se pierde o aparece debajo. La propuesta exhibe cada palabra completa.
- Las capturas de cabecera de Claude son 320 px, ES, claro; no acreditan 390 px, oscuro, zonas táctiles, desplazamiento completo ni Android/iOS. Los hallazgos de 2,0 a 390 son mediciones reportadas por Claude, no PNG examinados aquí.

## Ficha editable a 390 × 844

| Elemento | Fuente / medida CSS | Tratamiento |
| --- | --- | --- |
| Marca | Source Serif 4 variable, 25/25, 650 | Verde bosque y terracota; interletrado −0,035 em |
| Titular de pantalla | Source Serif 4, 51/49, 650 | Alineación izquierda, sin sombra de texto |
| Titular de tarjeta | Source Serif 4, 24–26/26, 630 | Textura en foto, nunca en glifo |
| Métrica | IBM Plex Sans, 17/21, 650 | Números tabulares; texto HTML editable |
| Cuerpo y estado | IBM Plex Sans, 17/23 y 16/21 | Etiquetas, navegación y acciones de la muestra ≥ 16 px |
| Botón principal | IBM Plex Sans, 16/20, 650 | Altura ≥ 52; agua 48, muestra compacta; bisel de 1 px, luz interior y sombra corta de contacto |
| Espacios y radios | 22 px lateral; 12–21 px entre bloques; radio 13/21/22 | Fondo crema mate `#F7F5F1`, bosque `#183E33`, terracota `#B74426` |

Para oscuro: fondo `#10201B`, tarjeta `#192C25`, texto `#F7F5F1`, acción `#FFB39F`. La foto del vaso permanece material real y el texto permanece vectorial. El botón pulsado baja 2 px y acorta la sombra; foco visible. Con preferencia por movimiento reducido no hay transición ni desplazamiento: se marca solo mediante sombra interior. Antes de implementar, Claude debe comprobar contraste, blanco táctil y estados real/pulsado/deshabilitado en nativo.

## Cabecera funcional con texto grande

En `cabecera-grande.html`, a 320 CSS px con una muestra de escala 2,6, «Atrás» y marca ocupan filas separadas. El antetítulo mantiene el contenido **MOVIMIENTO / ZONA CORPORAL** y permite salto **entre** palabras, jamás dentro de «MOVIMIENTO» o «CORPORAL». La altura crece con el texto, por lo que el contenido inferior debe desplazarse en la app y no cubrirse. Esta muestra no demuestra el comportamiento real de la app ni equivale a una medición del escalado del sistema en teléfono.

## Entregables y prueba estática

- [Hoy claro @2×](hoy-claro-390@2x.png) y [Hoy oscuro @2×](hoy-oscuro-390@2x.png): 780 × 1688 px. [Cabecera grande @2×](cabecera-grande-320@2x.png): 640 × 1040 px. Los originales de vaso y plato se enlazan; no se extraen de un compuesto ni se regeneran.
- `preview.html` y `cabecera-grande.html` conservan tipografía, métricas, controles y espaciado en HTML/CSS. Capturas generadas con Chrome local a escala 2. Verificación estática: imágenes cargan, documento 390 sin desbordamiento horizontal; cabecera 320 sin desbordamiento horizontal y palabras completas por inspección. No hay prueba de navegación, datos, escalado real del SO ni teléfono.
- Revisión triple: 1) procedencia de originales y texto, 2) inspección de capturas claro/oscuro y 320/2,6, 3) medida del render y desbordamiento. Una auditoría independiente detectó etiquetas de 12–15 px y relieve demasiado brillante en la primera exportación; se corrigieron a ≥ 16 px y sombra mate de 2 px y se volvieron a exportar ambas vistas. La calidad fotográfica y la tipografía requieren la decisión visual de Marcos antes de pasarlas a Claude para integración.
