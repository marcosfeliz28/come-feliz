# Come Feliz · Chat en carga oscuro · producto independiente

**REVISAR visibilidad del indicador de carga de la derecha.** 27 nov 2026 · revisión independiente B. Abrí `renders/chat-loading-dark-390.png`, 780 × 1688 px, ES oscuro, 390 × 844 CSS px. SHA-256 `3039d1f5a8a8703d879e9805c789c08994d53a84e3f51d99dbf4c176c6385dbd`.

- **Archivo.** La forma y las dos líneas de la burbuja izquierda quedan resueltas. La burbuja derecha conserva su contorno, pero se ve vacía porque su indicador interior comparte relleno. «Conversación de ejemplo» y «Cargando mensajes…» permanecen legibles.
- **Web.** En Chromium oscuro a 390 y 320 nominal, las burbujas miden 280/231 y 230/190 CSS px respectivamente. El indicador de la derecha mide 199 × 16 CSS px a 390, pero su color calculado es `rgb(41, 69, 54)`, idéntico al relleno de la burbuja. Diferenciar esos colores haría visible la barra. La revisión funcional previa verificó `aria-busy="true"`, ausencia de acciones, retorno a Coach y cero peticiones externas o distintas de GET. La corrección observada solo afecta a anchos.

Alcance de archivo y prototipo web.
