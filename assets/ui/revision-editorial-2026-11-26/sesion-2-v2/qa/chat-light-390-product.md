# Come Feliz · Chat claro · producto independiente

**PASS para candidato de producto.** Fecha: 27 nov 2026. Responsable: auditoría independiente B, distinta del autor y de la revisión editorial. Abrí `renders/chat-light-390.png`, 780 × 1688 px, ES claro, listo, 390 × 844 CSS px. SHA-256 `85056ac479dcd8a9859ee1d331b82ddec6fdfda100dcad96cf6de5d5be24311f`.

- **Archivo.** «Conversación de ejemplo» sobre el acordeón de privacidad. El mensaje está identificado como propio. El área de texto está vacía, «Enviar» inactivo y las opciones Audio y WhatsApp completas.
- **Web.** En Chromium claro con movimiento reducido, a 390 y 320 confirmé que el envío vacío está inactivo. Al probar avisos, audio y WhatsApp, cada acción mostró un aviso de demostración. El apartado de privacidad no afirma cifrado. Enviar y reintentar conservan el borrador y muestran que no se envió un mensaje. El reintento de carga recupera la conversación de muestra. No observé solicitudes no locales o de escritura, ni nueva pestaña. Sin desborde horizontal y desplazamiento completo, 276 px a 390 y 478 px a 320 después de mostrar avisos.
- **Paridad.** `src/config.ts` mantiene `chat: false`. «Listo» es un escenario futuro de la muestra. Archivo y web, sin prueba de permisos nativos, comunicación real ni teléfono.

Lecturas registradas en el preflight.
