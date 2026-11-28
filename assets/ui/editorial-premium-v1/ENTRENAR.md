# Entrenar — candidato editorial premium V1

**Estado:** propuesta de una pantalla para revisión de Marcos. La dirección editorial de Hoy y el primer pliegue de Progreso están aprobados por separado; esta pantalla no. No está integrada ni probada en teléfono.

## Ver la propuesta

| Modo | Primer pliegue | Atlas | Zona y lista |
| --- | --- | --- | --- |
| Claro | [390 @2×](entrenar-claro-390@2x.png) | [390 @2×](entrenar-claro-390-mapa@2x.png) | [inicio](entrenar-claro-390-lista@2x.png) · [final](entrenar-claro-390-lista-final@2x.png) |
| Oscuro | [390 @2×](entrenar-oscuro-390@2x.png) | [390 @2×](entrenar-oscuro-390-mapa@2x.png) | [inicio](entrenar-oscuro-390-lista@2x.png) · [final](entrenar-oscuro-390-lista-final@2x.png) |

Controles adicionales: [320 claro](entrenar-qa-320@2x.png), [320 oscuro](entrenar-qa-320-oscuro@2x.png), [320 EN oscuro](entrenar-qa-en-320@2x.png) y [cabecera grande a 320](entrenar-qa-320-cabecera-grande@2x.png). Los PNG de 390 son 780 × 1688 px; las tomas inferiores son el **mismo documento desplazado**, no pantallas nuevas. [HTML editable](entrenar.html), [estilos](entrenar.css), [control de muestra](entrenar.js), [render reproducible](render-entrenar.py).

## Composición y datos

El marco usa Source Serif 4 e IBM Plex Sans, tarjetas y controles mates de 48 px o más, etiquetas de 16 px o más, y los cinco iconos SVG exactos de la barra V2. Conserva el atlas WebGL giratorio **existente** de `assets/atlas/atlas.html`; no dibuja ni aplana otro cuerpo. El visor muestra visualmente el dorso y la selección accesible está en **Espalda / Back**. La lista tiene ocho IDs reales: `superman`, `remo-a-una-mano`, `remo-inclinado-con-mancuernas`, `levantamiento-en-w`, `jalon-al-pecho-en-maquina`, `remo-en-maquina-con-apoyo`, `remo-con-barra` y `dominada-asistida`. Nombres y equipo se cotejaron con el catálogo de Claude; la muestra no contiene clientes, pesos, récords ni sesiones inventadas.

En la app, la ficha de ejercicio abre `/workout-exercise` con su ID. Aquí los botones de fila y la búsqueda solo muestran un aviso de vista de diseño; no navegan ni consultan datos. La barra V2 es una referencia de composición: `/workout` es una pantalla Stack en la app, por lo que estas capturas **no prueban** que la barra esté allí. Las traducciones ES/EN del marco son editables; los controles propios del atlas embebido conservan español en la maqueta EN.

## Verificación y límites

- Chrome local: visor `data-atlas=ready` con WebGL; capturas claro/oscuro 390 y claro/oscuro 320 sin desbordamiento horizontal. En 320 EN se verificaron título y ocho filas. Enter activa chips de zona, preserva el foco, y activa un botón de giro dentro del visor. La simulación de cabecera grande no desborda a 320. `prefers-reduced-motion: reduce` se detectó; no se midió escala nativa del sistema.
- Revisión visual propia e independiente: **PASS de interfaz estática** para letra, nav V2, zona visible, lista y anchuras. Revisión de producto independiente: **PASS** de ocho IDs, nombres/equipo y foco; **REVISAR** el enlace del visor a los selectores externos.
- `file:` aísla el iframe: el marco no puede enviarle cambio de lado ni idioma. El botón externo «Frente» deja «Espalda» seleccionada y anuncia este límite; la selección de músculos y la búsqueda son vistas de demostración. El atlas inicial tiene `yaw=0` y `lastSide='front'` internos aun cuando el render visible de esta muestra enseña el dorso. No certificar sincronización del atlas con la lista ni su semántica de lado hasta probar el puente de la app.
- **REVISAR calidad del activo instalado:** el atlas conserva cabeza lisa, anatomía marrón poco definida y extremos dentados; en oscuro su superficie crema es muy luminosa. Queda por debajo del realismo editorial aprobado en comida y fotografía. Esta propuesta no lo retoca ni lo reemplaza; requiere decisión de dirección de arte sobre el activo 3D existente antes de llamar final a Entrenar.
- No se probó Android/iOS, lector de pantalla, navegación real, búsqueda real, selección 3D vinculada, escala nativa del texto ni reproducción de videos. No se modificó `src`, no se gastaron créditos ni se publicó.
