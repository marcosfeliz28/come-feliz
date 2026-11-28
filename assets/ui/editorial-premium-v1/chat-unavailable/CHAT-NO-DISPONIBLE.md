# Chat no disponible — propuesta editorial independiente

Una sola pantalla de estado, **candidata** para Marcos. [ES claro 390 @2×](chat-no-disponible-es-light-390@2x.png) · [ES oscuro 390 @2×](chat-no-disponible-es-dark-390@2x.png) · [EN claro](chat-no-disponible-en-light-390@2x.png) · [EN oscuro](chat-no-disponible-en-dark-390@2x.png). HTML, CSS y JS son editables; el emblema es SVG y CSS, sin imagen nueva, créditos externos ni rasterización de texto/controles.

## Estado y ruta cotejados

En la rama de Claude `e652cd9`, `src/config.ts` tiene `FEATURES.chat=false`; Coach muestra Mensajes sin `onPress`, y `/chat` retorna `null` con el flag apagado. El botón **Ver servicios** de Coach llega a `/plans` en vista previa y a `/premium` en el otro caso. Esta propuesta de «Chat no disponible» no está conectada a ninguna ruta real y no anuncia fecha, cuenta, conversación, compra ni acceso activo. «Volver a Servicios» es el destino editorial: Claude decidirá y probará el retorno contextual si Marcos aprueba la pantalla. En la maqueta, Atrás y el botón solo anuncian el destino en una región accesible; **no navegan**.

El patrón visual puede reaprovecharse para un estado de Mi plan **solo después de comprobar su condición funcional y copy propios**. Esta entrega no dibuja un plan, un usuario ni una compra ficticios.

## Medidas y pruebas

- Source Serif 4 variable para títulos; IBM Plex Sans variable para lectura y acciones; bosque, crema y terracota. Tarjeta y emblema con espesor/bisel mate, luz superior izquierda y sombra corta; letras SVG/HTML nítidas.
- Texto funcional ≥16 px. Atrás 48 px de alto; botón principal 56 px normal y ~96 px en la muestra de letra grande. Foco visible, respuesta pulsada y alternativa `prefers-reduced-motion` sin desplazamiento.
- `render.py` generó ES/EN, claro/oscuro a 390 × 844 y 320 × 700 @2×; además ES 320 con letra ampliada, al inicio y al final del desplazamiento. Chrome local: fuentes cargadas, cero desborde horizontal, estado accesible por scroll a 320, CTA fijo sin taparlo, Enter sobre CTA activa el aviso de maqueta. Esto es **prueba web**, no de app ni de escalado real del sistema operativo.
- Triple pase sobre los bytes finales: autor técnico — estado/código/capturas, PASS como candidato; revisor editorial independiente — composición, copy, detalle mate y captura ampliada, PASS como candidato; revisor de producto independiente — rutas y flag, ES/EN, 320/390, temas, scroll, foco, movimiento reducido, PASS como candidato. SHA-256 de HTML `96fbb30dcfa27abdbf0b8cbe3935cd4dbd879418730fb992aa4f2a55a5dcd549`; CSS `7cf82124698a3b9c6dda20dba7303252422518632f25c7c381c7a6b738259d84`; JS `870a91993ee21a0e785cb1ad274e606407d1ece9bf91a65d89e9d9c00f799f86`.

Pendientes: revisión/aprobación de Marcos; si se autoriza integración, Claude comprueba ruta real de Servicios, textos ES/EN, Atrás nativo, letra grande y teléfono. No se tocó `src`, flags, permisos, planes, cobros o publicación.
