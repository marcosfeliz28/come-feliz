# Come Feliz · Chat vacío claro · producto independiente

**REVISAR texto del estado vacío.** 27 nov 2026 · revisión independiente B. Abrí `renders/chat-empty-light-390.png`, 780 × 1688 px, ES claro, 390 × 844 CSS px. SHA-256 `dde2dcff7e52ad1207c861efa56115d0100eb4ecb31be89e33790170ff1e5fc5`.

- **Archivo.** «Conversación de ejemplo» y el estado vacío son legibles. «Escríbele a Marcos cuando quieras» puede llevar a interpretar que el canal ya está disponible. «Todavía no hay mensajes» describe el estado por sí solo.
- **Web.** En Chromium claro a 390 nominal y 320 con texto al 200 %, comprobé conversación sin mensajes y «Enviar» bloqueado con campo vacío o solo espacios. Con texto, el envío simulado conserva el borrador, mantiene el estado vacío y comunica que no salió ningún mensaje. Audio, WhatsApp y avisos muestran respuestas de ejemplo. Registré cero llamadas a micrófono, permisos de avisos, ventanas externas o red de envío. No hubo desborde horizontal. El botón de envío mide 54 CSS px de alto a 390 nominal.
- **Alcance.** Archivo y prototipo web. La revisión de paridad previa de chat registró `chat: false` en la app. Corresponde reabrir los bytes siguientes tras retirar la invitación.

