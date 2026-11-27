# Botones con profundidad editorial · muestra para Marcos

**Estado:** candidata visual, no integrada. Responde al pedido de Marcos del 27 de noviembre: alta definición y profundidad/animación creíble en cada botón. El HTML es el [espécimen editable](botones-profundidad-editorial.html); los PNG son solo referencias. Tipos, símbolos y texto se construyen en código/SVG, sin gasto de créditos ni imagen raster de interfaz.

| Muestra | Claro | Oscuro | Medida |
|---|---|---|---|
| Reposo, pulsado, acción destacada, icono y secundaria | [HD](renders/botones-3d-light.png) | [HD](renders/botones-3d-dark.png) | 390 × 844 @2, PNG 780 × 1688 |
| Foco, carga y deshabilitado | [HD](renders/botones-3d-estados-light.png) | [HD](renders/botones-3d-estados-dark.png) | 390 × 844 @2, PNG 780 × 1688 |
| Control estrecho de tipos principales | [320 claro](renders/botones-3d-light-320-control.png) | [320 oscuro](renders/botones-3d-dark-320-control.png) | 320 × 1000 @2; captura larga para inspeccionar toda la página |
| Control estrecho de estados | [320 claro](renders/botones-3d-estados-light-320-control.png) | [320 oscuro](renders/botones-3d-estados-dark-320-control.png) | 320 × 700 @2; el resto de la página continúa con desplazamiento vertical |

## Especificación para construir, después de aprobar

- Superficie mate verde bosque o terracota, borde sólido de 1 px, cambio tonal leve en la cara superior, sin brillo de plástico. Radio 15 px para botón ancho y 17 px para icono; alto táctil mínimo 54 px. Tipografía IBM Plex Sans 17 px/650; pictograma SVG 24 px. La sombra de reposo termina a 8 px y la sombra presionada queda dentro de la cara.
- Reposo → hover: elevar 1 px solo en dispositivos con puntero; reposo → pulsado: bajar 2 px, escala 0.994 y comprimir sombra, 190 ms con salida suave. Mantener la acción bajo el dedo sin salto grande. En una app nativa se implementa con capas/vector y animación de transformación; el PNG no se usa como control.
- Foco de teclado: anillo externo de 3 px con 3–4 px de aire. Carga: texto explícito, indicador de 18 px y bloqueo de envío repetido. Deshabilitado: superficie sin elevación, `disabled` semántico y texto legible. Con `prefers-reduced-motion: reduce`, no hay desplazamiento/transición ni giro del indicador; el estado de carga sigue explicado por texto.
- Contraste calculado en los colores base: texto primario claro 11.63:1, primario oscuro 8.45:1, acción terracota clara 5.34:1, terracota oscura 9.8:1. En los extremos del degradado: primario oscuro superior 7.58:1, terracota clara superior 4.81:1 y terracota oscura inferior 8.17:1. Deshabilitado: claro 5.18:1 y oscuro 5.58:1. Comprobar estos valores contra los tokens finales de la app tras integrar.

## QA y límites

El primer pase fue **REVISAR** por brillo plástico y una línea cortada. Se redujo el brillo y la sombra, se quitó el pie sobrante y se reexportó. El auditor independiente abrió las cuatro muestras 390 y los cuatro controles 320: **PASS de archivo**, sin recorte horizontal, con texto e iconos legibles. En 320 × 700 hay desplazamiento vertical esperado. Se inspeccionó `:focus-visible`, `aria-busy`, `disabled` y `prefers-reduced-motion` en el HTML; **no** se probó teclado real, tacto, lector de pantalla, app o teléfono. La animación y los tokens requieren aprobación visual de Marcos antes de que Claude los adopte.
