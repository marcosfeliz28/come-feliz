# Triple QA de Coach, chat y requisitos V3 — 27 nov 2026

Los tres pases corresponden a los **mismos bytes finales** de `SHA256SUMS-V3.txt`. `PASS` significa solamente que el archivo se abre y que lo visible cumple el control del pase. No equivale a aprobación de Marcos, integración o prueba de app.

- **A, autor:** comprobé 26 PNG abiertos por PIL, dimensiones 640 × 1400 o 780 × 1688, SHA-256, texto, fotos y material visual, temas claro/oscuro y captura inicial/inferior. La foto aprobada de Coach conserva SHA-256 `0d13f1c177fd241b7b96b15661e55a2013d1d077de85d1ee06b62dc7083e0586`.
- **B, editorial independiente:** `/root/audit_medallion_images` abrió cada PNG y contrastó realismo, recorte, tono editorial, texto y afirmaciones. Tras detectar etiquetas estrechas de Coach a 320, reabrió sus cuatro bytes corregidos y dictaminó PASS limitado.
- **C, producto independiente:** `/root/audit_six_images` abrió cada PNG, comparó 320/390, temas, controles visibles y capturas desplazadas. Reabrió las cuatro capturas Coach corregidas. Dictamen PASS visual limitado.

| Archivo | SHA-256 | A | B | C |
| --- | --- | --- | --- | --- |
| `renders/v3-chat-ready-dark-320-abajo.png` | `feff3e16a87bf11bf9d18b71e6f0f2e3be20af8cce1727cd5eb3a3e1d97b6993` | PASS | PASS | PASS |
| `renders/v3-chat-ready-dark-320.png` | `ff9ad62bf05f3eab77707f6441d58a099501024f9b078015d5ba196ac743896a` | PASS | PASS | PASS |
| `renders/v3-chat-ready-dark-390.png` | `36a6ae23ecd29eeaaf384b36e277193012bde655d95b980bef5bb1b3c4f6885b` | PASS | PASS | PASS |
| `renders/v3-chat-ready-light-320-abajo.png` | `9e2731692d504bbb6d531e5f0b8fb83d4284fa18406168ea0379d934aecd8386` | PASS | PASS | PASS |
| `renders/v3-chat-ready-light-320.png` | `f2176829b032322539b8fb058f3fc8a2dd2f827735dcaa551faf6019506ef78b` | PASS | PASS | PASS |
| `renders/v3-chat-ready-light-390.png` | `991e0bcecbeb4b3877c4113676f97802c422dc0f42fa8367fc876412b467b507` | PASS | PASS | PASS |
| `renders/v3-chat-send_error-dark-320-abajo.png` | `c94fe067097635d55b14bfa62ebaf3a531d5432b2cafbcc44400b7c81e0a64bf` | PASS | PASS | PASS |
| `renders/v3-chat-send_error-dark-320.png` | `339148fb1a7eed8a437d94b9723b1a44d70d694e449671758bec7fcded561743` | PASS | PASS | PASS |
| `renders/v3-chat-send_error-dark-390.png` | `ad00cf0c1b35bc518fe21c3be1f59b0d3e4d6cba17adb806f91bc5dc0efb1f90` | PASS | PASS | PASS |
| `renders/v3-chat-send_error-light-320-abajo.png` | `f50efed5609a6c1c4ff507bea9b94a7ed9fb5969a3561db1647dd295fa45da2b` | PASS | PASS | PASS |
| `renders/v3-chat-send_error-light-320.png` | `ac71659eac1b6fea69a4a5d0d9fcd48e56efbd2ba84f58ed6a29ffdb658c8b02` | PASS | PASS | PASS |
| `renders/v3-chat-send_error-light-390.png` | `9117caa9c85317cc91228039bf6b5efec8ab762912210a84d62e467d15de3145` | PASS | PASS | PASS |
| `renders/v3-coach-ready-dark-320-abajo.png` | `0b29504872c5e7b143d4cfce4a4194c559fc99995372821263fbcb621644ee95` | PASS | PASS | PASS |
| `renders/v3-coach-ready-dark-320.png` | `6a457a92b823c53a0fc15f46d064284ad17c2e86a847a72c131d716157018f21` | PASS | PASS | PASS |
| `renders/v3-coach-ready-dark-390.png` | `fad8ac67ebe58e62478b849577adcfd45ac8186bebadcabb8d2b37c487e9db2b` | PASS | PASS | PASS |
| `renders/v3-coach-ready-light-320-abajo.png` | `199c4e886827ba90feeb217cab4d17548d0e6ae3e4e75dc0e49bc9939d8f4680` | PASS | PASS | PASS |
| `renders/v3-coach-ready-light-320.png` | `e04b0b5826916466a61217163c6cc5fd21e841dde36a41ec232a96fe4bae610b` | PASS | PASS | PASS |
| `renders/v3-coach-ready-light-390.png` | `24527c79592473ce734af31c215d5ecf13261e6f7bc06089a910e6c651397b27` | PASS | PASS | PASS |
| `renders/v3-elegibilidad-ready-dark-320-inicio.png` | `a9437675e4b8491849c9fd42628d4efc881628bb0e9f1b6a01ab7dc0f00bc79e` | PASS | PASS | PASS |
| `renders/v3-elegibilidad-ready-dark-320.png` | `f93b0f02544f92e56fa8d9d59d20ec978196a0cf919343753ae5bb8930b37c61` | PASS | PASS | PASS |
| `renders/v3-elegibilidad-ready-dark-390-inicio.png` | `e349c2d34518402fe9f822f64a88119706dc6c8561256fc8b93702c5b883984f` | PASS | PASS | PASS |
| `renders/v3-elegibilidad-ready-dark-390.png` | `eaf79cd6fb2f98baebd4f670513d778189f28904e3964f5048c2cffa1c0bce64` | PASS | PASS | PASS |
| `renders/v3-elegibilidad-ready-light-320-inicio.png` | `1416c28c39ddad994632df322b1311fc298f2e4dc1f1e3f98488378a3adf589c` | PASS | PASS | PASS |
| `renders/v3-elegibilidad-ready-light-320.png` | `18d5c763a38fb1f19b17222742b242d0b51c3620dae8c3cdb49ca5d19dd4aebd` | PASS | PASS | PASS |
| `renders/v3-elegibilidad-ready-light-390-inicio.png` | `0b9a52ad5ef009dd8892bf24c8c2a1914b767f0ecc3ad2608e79e2c1f25173ff` | PASS | PASS | PASS |
| `renders/v3-elegibilidad-ready-light-390.png` | `d7fb34ec6d2c68b9e5e050930bde7a2ac6dfc0026eaab41b0f9553d789768bb8` | PASS | PASS | PASS |

## Hallazgos y limites

El botón principal y la tableta de Coach son visibles a 320. La navegación mantiene fuente CSS de 16 px, pero usa `scaleX(.88)` para que las cinco etiquetas quepan; los revisores la leen en PNG, y queda por comprobar su legibilidad en teléfono y con texto ampliado. El chat es una muestra desactivada: se retiró la promesa de cifrado, y audio, reintento y avisos no aparentan funcionar. En requisitos se retiraron promesas no verificadas sobre privacidad y revisión clínica. Las capturas iniciales e inferiores cubren el contenido de formulario; no prueban el desplazamiento interactivo.

**No verificado:** teléfono Android/iOS, contraste instrumental, lector de pantalla, uso real de datos, compra, chat, animación de botón, respuesta táctil, scrolling en la app, aprobación de Marcos. Ninguna de estas piezas se entregó como diseño integrado por esta ficha. Coste de generación de este pase: 0 créditos.
