# Botones con profundidad editorial: muestra para Marcos

**Estado:** candidata visual, sin integración. El [HTML editable](botones-profundidad-editorial.html) define controles vectoriales y de código; las imágenes solo sirven para revisión. La propuesta responde al pedido de botones animados, realistas y de alta definición, con una profundidad física sobria.

| Estado | Claro | Oscuro | Medida de la captura |
| --- | --- | --- | --- |
| Reposo, pulsado, acción, icono y secundaria | [HD](renders/botones-3d-light.png) | [HD](renders/botones-3d-dark.png) | 390 × 844 @2; PNG 780 × 1688 |
| Foco, carga y deshabilitado | [HD](renders/botones-3d-estados-light.png) | [HD](renders/botones-3d-estados-dark.png) | 390 × 844 @2; PNG 780 × 1688 |
| Control estrecho de tipos | [320 claro](renders/botones-3d-light-320-control.png) | [320 oscuro](renders/botones-3d-dark-320-control.png) | Captura larga 320 × 1000 @2 |
| Control estrecho de estados | [320 claro](renders/botones-3d-estados-light-320-control.png) | [320 oscuro](renders/botones-3d-estados-dark-320-control.png) | Captura larga 320 × 900 @2; PNG 640 × 1800 |

## Especificación de diseño

- Superficie mate bosque o terracota, borde sólido de 1 px, leve variación tonal superior y sombra corta de contacto. Radio 15 px en botón ancho y 17 px en icono; objetivo táctil mínimo 54 px. IBM Plex Sans 17 px/650 e icono SVG 24 px. Sin brillo plástico, halo o sombra flotante.
- En puntero fino, elevar 1 px al pasar. Al pulsar, descender 2 px, escala 0.994 y comprimir la sombra durante 190 ms. Foco de teclado: anillo externo de 3 px y 3–4 px de aire. Carga: texto explícito, indicador de 18 px y bloqueo del envío repetido. Deshabilitado: sin elevación, atributo `disabled` y texto legible. Con movimiento reducido, eliminar desplazamiento, transición y giro.
- Contraste calculado en los colores base del espécimen: texto primario claro 11.63:1, oscuro 8.45:1; terracota clara 5.34:1, oscura 9.8:1; deshabilitado claro 5.18:1, oscuro 5.58:1. Tras integrar, repetir la medición con los tokens reales de la app.

## QA y límites

El primer pase fue **REVISAR** por brillo plástico y una línea cortada. Se redujeron reflejo y sombra y se reexportó. En un tercer pase independiente apareció otro defecto: las dos capturas de estados a 320 cortaban la tarjeta final. Las reexporté a 320 × 900 @2; ambos archivos finales muestran tarjeta y explicación completas y obtuvieron PASS **de archivo**. No se hereda el PASS de los bytes anteriores.

Inspeccioné el HTML para `:focus-visible`, `aria-busy`, `disabled` y `prefers-reduced-motion`. Las capturas no prueban tacto, teclado real, lector de pantalla, animación ejecutada, app o teléfono. El diseño y el movimiento necesitan revisión de Marcos antes de que Claude los adopte. Coste de esta corrección: 0 créditos.
