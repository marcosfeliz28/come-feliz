# Fichas de alimentos V3 · respuesta a la auditoría de Claude

**Estado:** diez referencias candidatas (cinco fichas claro/oscuro) para revisión de Marcos. Conserva V2 y sus originales. La interfaz fuente es [HTML](fichas-alimentos-v3.html) y [CSS](fichas-alimentos-v3.css); los PNG de Chrome son capturas de revisión, no una pantalla plana para instalar. Cero generación de foto o video y cero créditos externos.

| ID | Ficha | Claro | Oscuro |
| --- | --- | --- | --- |
| F3-01/02 | `do-pollo-horno` · Pollo al horno | [390](renders-fichas-alimentos-v3/ficha-v3-chicken-light-390.png) | [390](renders-fichas-alimentos-v3/ficha-v3-chicken-dark-390.png) |
| F3-03/04 | `b-mantequilla` · Mantequilla | [390](renders-fichas-alimentos-v3/ficha-v3-butter-light-390.png) | [390](renders-fichas-alimentos-v3/ficha-v3-butter-dark-390.png) |
| F3-05/06 | `b-mayonesa` · Mayonesa | [390](renders-fichas-alimentos-v3/ficha-v3-mayo-light-390.png) | [390](renders-fichas-alimentos-v3/ficha-v3-mayo-dark-390.png) |
| F3-07/08 | `b-queso-amarillo` · Queso americano en lonjas | [390](renders-fichas-alimentos-v3/ficha-v3-cheese-light-390.png) | [390](renders-fichas-alimentos-v3/ficha-v3-cheese-dark-390.png) |
| F3-09/10 | Alimento ya no disponible | [390](renders-fichas-alimentos-v3/ficha-v3-error-light-390.png) | [390](renders-fichas-alimentos-v3/ficha-v3-error-dark-390.png) |

Cada pareja tiene controles 390 inferior y 320 superior/medio/inferior; las cuatro fichas con datos tienen además una captura 390 con «Ver fuente» abierto. [Renderizador](render-fichas-alimentos-v3.py) y [manifiesto SHA-256](SHA256SUMS-FICHAS-ALIMENTOS-V3.txt), SHA-256 del manifiesto `19b7dcf419939b044208a82abc309ad22b0b691f50831b5dcc3cf7502923b082`. Playwright capturó un viewport exacto de 390 × 844 o 320 × 700 CSS a escala 2: 58/58 PNG y 58/58 hashes verificados. El informe de tres pases se anexa tras el dictamen de los dos revisores independientes.

## Correcciones funcionales y editoriales

- **Fuente visible:** botón «Ver fuente» abre panel con base «Catálogo local», referencia USDA e ID exacto, más enlace oficial construido por `parseReference` de la app. El enlace se copió del código; no se ha probado la página remota desde esta revisión. El origen no depende de la fotografía.
- **Nutrientes:** sodio en las cuatro fichas; azúcar solo en mayonesa y queso porque esas son las dos con dato en `per100g`. Fibra y los valores de azúcar ausentes se marcan como **sin dato**, nunca como 0. La ficha mantiene porción, cantidad, selector de comida y el botón «Agregar a merienda» de la ruta por defecto, en el idioma del código.
- **Fotos:** el WebP aprobado de pollo `assets/food-photos/webp/do-pollo-horno.webp` (SHA-256 `d7bd75a888dfc01689cd24cb9f1f3adc30d60a6bd9fa7aae3a222a536e417511`) se reutiliza sin cambios, con aviso cercano de que sus dos presas con hueso no representan la porción seleccionada de una presa sin hueso. Mantequilla, mayonesa y queso usan un respaldo editorial neutro «Foto no disponible»: ninguna de las tres fotos rechazadas reaparece ni se sustituye por un icono que parezca otro alimento.
- **Error:** reproduce `food.notFound` = «Este alimento ya no está disponible.»; el regreso se describe como «pantalla anterior», pues `/food` admite varias rutas de origen. A 320 tiene espacio alrededor del icono y el texto. No ofrece macros inventados ni CTA de búsqueda que la ruta actual no tiene.
- **Controles:** Source Serif 4 + IBM Plex Sans, mínimo 16 px de lectura, filas y controles principales de al menos 48 px de alto, acción principal de 52 px; límites de controles contrastados al menos 3:1 en los colores medidos del prototipo. Se muestran los radios de porción reales, «Mi porción», cantidad decimal editable, paso ± y comidas. Son controles visuales del prototipo; «Ver fuente» despliega el panel y el enlace es real. Claude debe conservar al integrar el cálculo, los pasos de 0,5, el piso de 0,25 para el stepper, la entrada manual válida >0 y ≤100, porciones personalizadas y los parámetros `meal/date/mode` que ya existen en `food.tsx`.

| ID | Porción seleccionada | Energía | Proteína | Carbohidratos | Grasas | Azúcar | Sodio | Registro USDA |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `do-pollo-horno` | 110 g | 263 kcal | 30,0 g | 0,0 g | 15,0 g | sin dato | 90 mg | 171450 |
| `b-mantequilla` | 5 g | 36 kcal | 0,0 g | 0,0 g | 4,1 g | sin dato | 32 mg | 173430 |
| `b-mayonesa` | 14 g | 95 kcal | 0,1 g | 0,1 g | 10,5 g | 0,1 g | 89 mg | 171009 |
| `b-queso-amarillo` | 21 g | 78 kcal | 3,8 g | 0,8 g | 6,7 g | 0,5 g | 351 mg | 171290 |

Valores derivados de `src/data/foods-latam.ts` por gramos; no salen de medir las imágenes. La ruta `/food` es Stack sin pestañas. La comida inicial es Merienda si no hay `meal` válido; al integrar deben mantenerse `meal`, `date`, `mode`, el selector, las porciones reales, el manejo de entrada existente y los estados condicionales (`food.incomplete`, datos ocultos). Falta prueba de app, teclado, texto ampliado, lector de pantalla y teléfono. Esta entrega no acredita aprobación de Marcos ni integración de Claude.
