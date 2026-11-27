# Registrar V3b · búsqueda, conexión y alimento propio

**Estado:** seis referencias candidatas para revisión de Marcos. Tres estados en claro y oscuro, con [HTML editable](registrar-v3b.html), [CSS](registrar-v3b.css), [renderizador](render-registrar-v3b.py), [30 PNG de control](renders-registrar-v3b/) y [manifiesto SHA-256](SHA256SUMS-REGISTRAR-V3B.txt), hash `b8ca46acc3c8667c476f39df0b0ebbbfa05a566461ad6f4f19f175dfc7415226`. Las referencias principales miden 390 × 844 CSS a 2×; cada estado/tema tiene control inferior a 390 y superior/intermedio/inferior a 320 × 700 CSS.

| ID | Estado y ruta | Claro | Oscuro |
| --- | --- | --- | --- |
| R3b-01/02 | Búsqueda sin resultados · `/add` | [390](renders-registrar-v3b/registrar-v3b-search_empty-light-390.png) | [390](renders-registrar-v3b/registrar-v3b-search_empty-dark-390.png) |
| R3b-03/04 | Error de conexión del escáner · `/scan` | [390](renders-registrar-v3b/registrar-v3b-scan_error-light-390.png) | [390](renders-registrar-v3b/registrar-v3b-scan_error-dark-390.png) |
| R3b-05/06 | Crear alimento propio · `/custom-food` | [390](renders-registrar-v3b/registrar-v3b-custom_food-light-390.png) | [390](renders-registrar-v3b/registrar-v3b-custom_food-dark-390.png) |

## Contratos y límites

- Búsqueda: el ejemplo «plato de prueba» se declara ficticio, no simula un alimento real. Mantiene un campo de búsqueda, borrado, creación propia y búsqueda de productos de supermercado como acción separada. El encabezado «Añadir a almuerzo» ilustra el parámetro de comida del diario. Los botones del HTML son inertes.
- Escáner: `7500000000008` es un EAN-13 ficticio con dígito de control correcto; no se consultó Open Food Facts. La cámara es una superficie mate de diseño, no una toma ni una prueba de permiso. «Reintentar» y «Escanear otro» conservan las dos salidas del error. El texto editorial amplía el copy actual de la tarjeta de la app; Claude debe cotejarlo antes de integrar.
- Alimento propio: el ejemplo muestra nombre, marca y código opcionales, porción, peso y valores por porción. Kcal es obligatorio para guardar; macronutrientes vacíos se guardan como cero en el código actual. El caso presupone alta nueva desde diario/escáner con parámetro de comida; en editar o abrir sin ese contexto la navegación posterior puede diferir. Las cifras grises `0` en macronutrientes son marcadores de campo vacío, no datos calculados.
- Source Serif 4 + IBM Plex Sans, bosque/crema/terracota; interfaz HTML/CSS y vectores editables. No hay foto nueva, captura de cámara, video ni crédito externo. La app debe conservar validación real, fuente de catálogo, parámetros `meal/date`, retroceso y accesibilidad nativa.

El registro de tres pases está en [TRIPLE-QA-REGISTRAR-V3B-27.md](TRIPLE-QA-REGISTRAR-V3B-27.md). Falta aprobación de Marcos, cotejo final de Claude, interacción real, teléfono, texto ampliado y lector de pantalla. No se tocó `src`, ni se hizo merge o publicación.
