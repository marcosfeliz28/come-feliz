# Registrar V3 · diario, escáner y voz

**Estado:** diez referencias candidatas (cinco vistas claro/oscuro) para revisión de Marcos. [HTML editable](registrar-v3.html), [CSS](registrar-v3.css), [renderizador Playwright](render-registrar-v3.py), [44 capturas de control](renders-registrar-v3/) y [manifiesto SHA-256](SHA256SUMS-REGISTRAR-V3.txt), hash `9057aa5845b3da6c90bac759679839ad40a18da39d5cf7ca16ba842972be5c16`. Cada referencia principal mide 390 × 844 CSS a 2×; hay control inferior 390 y superior/inferior 320. Diario y error tienen además control intermedio 320 para mostrar sus tres accesos.

| ID | Estado y ruta | Claro | Oscuro |
| --- | --- | --- | --- |
| R3-01/02 | Diario con una comida previa · `/log` | [390](renders-registrar-v3/registrar-v3-diary-light-390.png) | [390](renders-registrar-v3/registrar-v3-diary-dark-390.png) |
| R3-03/04 | Error tras lectura anterior · `/log` | [390](renders-registrar-v3/registrar-v3-diary_error-light-390.png) | [390](renders-registrar-v3/registrar-v3-diary_error-dark-390.png) |
| R3-05/06 | Código sin coincidencia · `/scan` | [390](renders-registrar-v3/registrar-v3-scan_notfound-light-390.png) | [390](renders-registrar-v3/registrar-v3-scan_notfound-dark-390.png) |
| R3-07/08 | Entrada por teclado o dictado · `/voice` | [390](renders-registrar-v3/registrar-v3-voice-light-390.png) | [390](renders-registrar-v3/registrar-v3-voice-dark-390.png) |
| R3-09/10 | Interpretación ambigua · `/voice` desplazada al resultado | [390](renders-registrar-v3/registrar-v3-voice_ambiguous-light-390.png) | [390](renders-registrar-v3/registrar-v3-voice_ambiguous-dark-390.png) |

## Paridad y límites

- Diario: búsqueda en línea con control de envío claro y aparición del botón desde dos caracteres en oscuro; las filas muestran nombres de alimentos sin kcal o cantidades inventadas. La foto aprobada `07-plato-dominicano.png` está rotulada como ilustrativa y seguida de aviso cercano. El ejemplo de almuerzo «Pollo al horno» corresponde a una lectura previa. «Añadir manualmente» se propone también en oscuro para mantener paridad entre temas; esa entrada directa aún no está en el diseño oscuro del código.
- Error de lectura: usa `diary.loadError` y «Reintentar» sobre datos previos conservados, **no** representa un primer fallo sin datos válidos. Claude ya conectó `loadKeepingData`; el primer fallo sigue requiriendo cuidado para no presentar un vacío como confirmado.
- Escáner: mantiene la tarjeta sobre una superficie de cámara mate en la referencia, con «Producto no encontrado», ruta a crear alimento y reescaneo. `7500000000008` es un **código ficticio** EAN-13 con dígito de control correcto, para enseñar jerarquía; no se consultó Open Food Facts. No se generó ni grabó una vista de cámara real.
- Voz: copia el aviso nativo completo sobre dictado del teclado, posibles servidores Apple/Google, no grabación por Come Feliz, interpretación local y sin IA ni fotos. En web el código usa otro aviso; esta referencia no sustituye esa redacción. El caso «arroz con habichuelas» conserva entrada y botón «Entender» encima de «Esto entendimos» en el **mismo desplazamiento**; las dos opciones concretas son botones directos, sin porción ni CTA de guardar antes de elegir.
- Source Serif 4 + IBM Plex Sans, paleta bosque/crema/terracota, interfaz de código y vectores; foto separada. Los botones del prototipo no navegan ni guardan. Conservar en la app parámetros `meal/date`, búsqueda por teclado, validación, lector de cámara, porción editable y navegación real.

El informe A/B/C está en [TRIPLE-QA-REGISTRAR-V3-27.md](TRIPLE-QA-REGISTRAR-V3-27.md). Falta aprobación de Marcos, cotejo final de Claude, app en teléfono, cámara, dictado/teclado, texto ampliado y lector de pantalla. Cero créditos externos; ningún `src` se tocó.
