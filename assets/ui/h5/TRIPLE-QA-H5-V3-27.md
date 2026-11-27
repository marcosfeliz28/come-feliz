# Triple QA H5 Progreso V3 — 27 nov 2026

`PASS` cubre el archivo PNG indicado y no equivale a aprobación de Marcos ni prueba de la app.

- **A / autor:** abrió 30 PNG, comprobó dimensiones 640 × 1400 o 780 × 1688, SHA-256, pares claro/oscuro y 320/390, capturas inferiores, matemáticas y contenido. Macronutrientes: 120×4 + 220×4 + 60×9 = 1,900 kcal. Cambio: 78.4 − 80.1 = −1.7 kg. El eje y está en 81/80/79/78 para y=24/70/116/162: y=65 → 80.1 redondeado; y=144 → 78.4 redondeado.
- **B / editorial independiente:** `/root/audit_medallion_images` abrió los 30 PNG finales. Detectó desfase previo de puntos y ausencia de capturas inferiores de vacío/error; revisó los archivos regenerados y dictaminó PASS visual limitado por hash.
- **C / producto independiente:** `/root/audit_six_images` abrió los 30 PNG finales y cotejó 320/390, dos temas, estados y contenido inferior. Detectó marca de 12 px, tamaño del eje SVG y capturas inferiores faltantes; confirmó corrección: marca 16 px, eje SVG 20 px (escala mínima aproximada 264/316 = 0.835, más de 16 px visibles) y cuatro controles inferiores nuevos.

| Archivo | SHA-256 | A | B | C |
| --- | --- | --- | --- | --- |
| `renders-v3/h5-v3-empty-dark-320-abajo.png` | `7c383625a53484a3df29c32bad3e9e5458c66e76025e6b17faa7ca95e38cb055` | PASS | PASS | PASS |
| `renders-v3/h5-v3-empty-dark-320.png` | `d8e2cde8c13b8b20da34bee15f25e29bfcd06a99484810f1914158d79bdd1893` | PASS | PASS | PASS |
| `renders-v3/h5-v3-empty-dark-390.png` | `88f7016ee02361ac93fefb42c035c9f847219cb4eb2d67c65c196de9aeea8848` | PASS | PASS | PASS |
| `renders-v3/h5-v3-empty-light-320-abajo.png` | `3601ab44397039aec8e5a704ea847abfcba6518aa74661de66def3b96ecc2922` | PASS | PASS | PASS |
| `renders-v3/h5-v3-empty-light-320.png` | `ffba0496798958eca205e7cac794c10a763086c9e4a8381b04bfadf12a7f7bb0` | PASS | PASS | PASS |
| `renders-v3/h5-v3-empty-light-390.png` | `03a77fc455c9fc7d103a275e8fdbf5d799580c5d0eb8c6b3fe02b81962ab3b1c` | PASS | PASS | PASS |
| `renders-v3/h5-v3-error-dark-320-abajo.png` | `bfb4bd1f821649413bb89bfaea7b9c75c53be7e514c71378337dce612ac9d080` | PASS | PASS | PASS |
| `renders-v3/h5-v3-error-dark-320.png` | `c989506bc589f2a818a75b6cd9618e03d9e76abebdf7d0ba49f3ee63349522ea` | PASS | PASS | PASS |
| `renders-v3/h5-v3-error-dark-390.png` | `ebc0d0545c31c58a43501c2d248870506ca623e41a080e92fe45aca702b206ed` | PASS | PASS | PASS |
| `renders-v3/h5-v3-error-light-320-abajo.png` | `0a5b2f6293788b1ab777827d848b73b546832733dc18e195cba4a9a80b57ac2c` | PASS | PASS | PASS |
| `renders-v3/h5-v3-error-light-320.png` | `0d5d5982b1fe86fb4c6c7fc09923ccd8079f9035e41c3ae1e3b35691954a77aa` | PASS | PASS | PASS |
| `renders-v3/h5-v3-error-light-390.png` | `6f744652e729552891682a51c43022dd8a70261a809f92fe796a3ebdede22a50` | PASS | PASS | PASS |
| `renders-v3/h5-v3-goals-dark-320-abajo.png` | `8360fd1fa810f486f0dac33659bf3c36966b429cb55ac4c04db9a51d4aac2f2f` | PASS | PASS | PASS |
| `renders-v3/h5-v3-goals-dark-320.png` | `5bc3c7211aec20b9aa4c8728f1e7f0351de6f4f9a2009e60ad93b3087b60410d` | PASS | PASS | PASS |
| `renders-v3/h5-v3-goals-dark-390.png` | `cbadbf43507bb41d8e7f653fe8d708e9e2e8c517368f628500c1807bba8758ce` | PASS | PASS | PASS |
| `renders-v3/h5-v3-goals-light-320-abajo.png` | `cff43b3b283d80f9e39cc4d4e15d197e5c072ae264e7d07d1e73c071b69aaab5` | PASS | PASS | PASS |
| `renders-v3/h5-v3-goals-light-320.png` | `dc4dda3e89ebfdc7ef07e232693ed4abfa9e577d3c6a8bc86b34264e5dbd6743` | PASS | PASS | PASS |
| `renders-v3/h5-v3-goals-light-390.png` | `2a5e1ef2f738e43f50a5345fcf088ab237617641541d730099091c2e40b7ae0a` | PASS | PASS | PASS |
| `renders-v3/h5-v3-photos-dark-320-abajo.png` | `1df2c9132f4e9fe3151e5658fe55f8d188938cf3214f9e5d3a330898a9b1ddfb` | PASS | PASS | PASS |
| `renders-v3/h5-v3-photos-dark-320.png` | `1769457939f5c03a3652a9f94c2abf72923863257aff872abd9a68d343d1fc17` | PASS | PASS | PASS |
| `renders-v3/h5-v3-photos-dark-390.png` | `edb99960e7f478d15c9aec124dfbe7c764fcb9632ef7aede62d4b4239462c4d5` | PASS | PASS | PASS |
| `renders-v3/h5-v3-photos-light-320-abajo.png` | `f597d2ccf3532d789247d28bd508f1ca07bc82b52709eb42e973e6fef2bf1720` | PASS | PASS | PASS |
| `renders-v3/h5-v3-photos-light-320.png` | `62c1ded825847b40bdcb00563525ab0f281c1b351dcb143cf43c83d70d648bde` | PASS | PASS | PASS |
| `renders-v3/h5-v3-photos-light-390.png` | `14f3436737c745bd84f1011dcee70f9ce53e3d5f8f1ce7162455be28270049b0` | PASS | PASS | PASS |
| `renders-v3/h5-v3-trend-dark-320-abajo.png` | `088581783b6ccf503a8e88a5b2f71613e5e0f7a873e979916285ce40527e3215` | PASS | PASS | PASS |
| `renders-v3/h5-v3-trend-dark-320.png` | `11585ed1f028a04dd9b2fd0b8d2928762429b2819c03bf24d510206676b5fd52` | PASS | PASS | PASS |
| `renders-v3/h5-v3-trend-dark-390.png` | `0a36fbf55c3e9370eb2236772c6a355e8adc9150eb146d693627281d5b8a429f` | PASS | PASS | PASS |
| `renders-v3/h5-v3-trend-light-320-abajo.png` | `cedd3435e05af60b8c481199d98f8383eeb1e9c6aed703f324b72837e45d782f` | PASS | PASS | PASS |
| `renders-v3/h5-v3-trend-light-320.png` | `cbb9f22fbf48557e917deadf92c5ccdeb0f47a125c22c0191308fb2c4dac4ebf` | PASS | PASS | PASS |
| `renders-v3/h5-v3-trend-light-390.png` | `1d2ecb6610a34cfccdebe67b59147bfae502daaeb38df9a96ff883c5c845bab2` | PASS | PASS | PASS |

## Limites de esta prueba

Solo se renderizó el HTML local con Chromium headless a @2 y se inspeccionaron PNG. No se midió contraste instrumental ni se comprobó interacción, ampliación de texto, lector de pantalla, scroll con gesto, React Native, privacidad real, Android/iOS o teléfono. El botón de guardar y los interruptores son candidatos desactivados; no se transmitieron datos. Los datos son ejemplos, sin objetivo médico. Coste externo: 0 créditos. Ninguna vista se declaró integrada.
