# Come Feliz · Coach, chat y requisitos V4

**Estado:** diez referencias candidatas para Marcos. La interfaz propuesta está en `controles-editoriales-v4.html` y `.css`; los PNG son capturas, no pantallas para instalar. Se conservaron V3 y la fotografía aprobada de Coach. Sin generación de imagen, video ni créditos externos en este lote.

| ID | Vista HD 780 × 1688 | Corrección principal |
| --- | --- | --- |
| 01 | [Coach claro](renders-v4/v4-coach-ready-light-390.png) | Rol de Marcos explícito; foto de él pendiente. |
| 02 | [Coach oscuro](renders-v4/v4-coach-ready-dark-390.png) | Botón crema mate, sin reflejo diagonal. |
| 03 | [Chat claro](renders-v4/v4-chat-ready-light-390.png) | Ejemplo identificado; controles no disponibles. |
| 04 | [Chat oscuro](renders-v4/v4-chat-ready-dark-390.png) | Mismo estado y lectura. |
| 05 | [Error de envío claro](renders-v4/v4-chat-send_error-light-390.png) | Estado futuro rotulado; no promete guardar borrador ni reintento. |
| 06 | [Error de envío oscuro](renders-v4/v4-chat-send_error-dark-390.png) | Mismo estado y lectura. |
| 07 | [Requisitos, inicio claro](renders-v4/v4-elegibilidad-ready-light-390.png) | Nota de nutricionista distinta de Marcos y preguntas actuales. |
| 08 | [Requisitos, inicio oscuro](renders-v4/v4-elegibilidad-ready-dark-390.png) | Mismo alcance y lectura. |
| 09 | [Requisitos, final claro](renders-v4/v4-elegibilidad-ready-light-390-bottom.png) | Consentimiento literal del plan y CTA desactivado. |
| 10 | [Requisitos, final oscuro](renders-v4/v4-elegibilidad-ready-dark-390-bottom.png) | Mismo estado y lectura. |

Los resultados que faltaban en V3 se entregan como cuatro **estados aislados del plan**: [puede seguir, claro](renders-v4/v4-elegibilidad-eligible-light-390.png), [puede seguir, oscuro](renders-v4/v4-elegibilidad-eligible-dark-390.png), [ahora no es para ti, claro](renders-v4/v4-elegibilidad-not_eligible-light-390.png) y [ahora no es para ti, oscuro](renders-v4/v4-elegibilidad-not_eligible-dark-390.png). La URL fuerza cada estado y oculta el formulario para mostrarlo; no prueba la transición de la app. La app mantiene el formulario y añade el resultado después de tocar el botón. El caso elegible de una guía tiene además enlace a una guía de ejemplo; esta lámina muestra el plan.

## Cotejo con la auditoría de Claude

- 01/02: cinco pestañas reales; a 320 px se conserva IBM Plex Sans a 16 px, sin `scaleX` ni solape. El relieve del botón oscuro es mate.
- 03–06: el chat de producción permanece desactivado. Los ejemplos no afirman cifrado, borrador persistente ni envío/reintento real. Audio y envío aparecen no disponibles.
- 07–10: cinco preguntas actuales, incluida la de riñones; el primer ítem se omite solo si el perfil real indica sexo masculino. La pantalla de ejemplo muestra el caso general sin perfil. El CTA no se habilita hasta responder todas las preguntas visibles y marcar el consentimiento. El texto del plan se copió del código; el texto de la guía existe en el HTML bajo `kind=guide`, pero no se exportó en este lote.
- Marcos confirmó que una nutricionista revisa el contenido. La lámina nombra ese rol por separado y no presenta una aprobación clínica individual ni una excepción al resultado de cualquiera de los cinco «Sí».

Se exportaron 60 PNG de control (cada estado en claro/oscuro, 390 inicio/final y 320 inicio/mitad/final); `SHA256SUMS-CONTROLES-V4.txt` identifica los bytes. Los recortes de desplazamiento son evidencia de lectura en distintas posiciones y no deben entenderse como pantallas distintas. Contraste calculado de pares principales: texto/cuerpo claro 10.86:1, texto secundario claro 5.58:1, CTA claro 5.43:1, texto/cuerpo oscuro 15.50:1, texto secundario oscuro 11.41:1 y CTA oscuro 9.80:1.

**No probado:** app Expo, teléfono, teclado, lector de pantalla, texto ampliado, navegación real, envío, compra ni resultado generado por interacción. Claude debe auditar la viabilidad antes de cualquier integración; Marcos revisa las imágenes. Nada se integra por esta entrega.
