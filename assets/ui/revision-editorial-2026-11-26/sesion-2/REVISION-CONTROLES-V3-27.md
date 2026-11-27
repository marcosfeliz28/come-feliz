# Come Feliz — Coach, chat y requisitos V3

**Estado:** candidato visual. Marcos revisa estas piezas antes de pasarlas a Claude como diseño aprobado. La app no cambió. La foto de Coach se reutiliza de `../aprobados/24-coach-hero-consulta.png` (SHA-256 `0d13f1c177fd241b7b96b15661e55a2013d1d077de85d1ee06b62dc7083e0586`); no se generó arte ni video nuevo y el coste externo de este lote fue 0.

## Diez vistas para revisar en el celular

Todas las vistas de 390 px se exportaron a 780 × 1688 PNG. La interfaz sigue editable en `controles-editoriales-v3.html` y `.css`; las capturas son referencias, no pantallas rasterizadas de la app.

| ID | Vista |
| --- | --- |
| 01 | [Coach claro](renders/v3-coach-ready-light-390.png) |
| 02 | [Coach oscuro](renders/v3-coach-ready-dark-390.png) |
| 03 | [Chat de ejemplo claro](renders/v3-chat-ready-light-390.png) |
| 04 | [Chat de ejemplo oscuro](renders/v3-chat-ready-dark-390.png) |
| 05 | [Error de envío claro](renders/v3-chat-send_error-light-390.png) |
| 06 | [Error de envío oscuro](renders/v3-chat-send_error-dark-390.png) |
| 07 | [Requisitos, inicio claro](renders/v3-elegibilidad-ready-light-390-inicio.png) |
| 08 | [Requisitos, inicio oscuro](renders/v3-elegibilidad-ready-dark-390-inicio.png) |
| 09 | [Requisitos, final claro](renders/v3-elegibilidad-ready-light-390.png) |
| 10 | [Requisitos, final oscuro](renders/v3-elegibilidad-ready-dark-390.png) |

Los 16 controles adicionales a 320 px, arriba y abajo cuando hace falta desplazamiento, están en `renders/v3-*-320*.png`; `SHA256SUMS-V3.txt` fija los 26 archivos exactos. La captura de error representa un estado de diseño, no un mensaje que se haya enviado. El chat y la compra siguen desactivados en la app.

## Cambios de esta propuesta

- Coach muestra manos y tableta completas, pie fuera de la foto, botón principal antes de los enlaces y navegación completa a 320 px. La fuente de las pestañas permanece en 16 px; sus etiquetas se comprimen solo en ancho a 320 px.
- Chat muestra el aviso de prototipo, controles de audio y reintento desactivados, y un interruptor de avisos desactivado. Retiré la promesa no verificada de cifrado de extremo a extremo. Las capturas desplazadas a 320 px cubren los controles inferiores.
- Requisitos usa radio y casilla de apariencia propia, con preguntas completas en la vista inferior. La muestra ya no afirma que los datos nunca salen del teléfono ni que una profesional ya revisó las preguntas definitivas. Antes de usar datos reales, Claude deberá resolver el aviso y consentimiento reales.
- Los botones tienen relieve mate discreto y estados de presión, foco, deshabilitado y movimiento reducido declarados en CSS. Las capturas estáticas no verifican su interacción.

## Alcance del control

Autor: comprobó dimensiones, apertura de los 26 PNG, SHA-256, comparación con el original aprobado y lectura visual a 320/390 en claro/oscuro. Los pases independientes B (editorial) y C (producto) abrieron los bytes finales y quedan en [TRIPLE-QA-CONTROLES-V3-27.md](TRIPLE-QA-CONTROLES-V3-27.md). **No probados:** teléfono físico, accesibilidad con lector, contraste medido, envío real, privacidad real, navegación de app y experiencia táctil. La foto de Coach es ilustrativa; falta la foto de Marcos. Ninguna pieza pasa a integración por esta ficha.
