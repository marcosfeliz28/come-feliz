# Fichas editoriales sin créditos — revisión de Marcos

Estas son **maquetas candidatas** de Registrar alimento y Suplementos. La interfaz se conserva en [HTML/CSS editable](fichas-sin-creditos.html); solo las fotografías son WebP existentes. No están aprobadas ni conectadas a la app.

| Vista | Captura HD |
| --- | --- |
| Pollo al horno, claro | [390 × 844 @2x](renders/ficha-food-light.png) |
| Pollo al horno, oscuro | [390 × 844 @2x](renders/ficha-food-dark.png) |
| Espirulina, claro | [390 × 844 @2x](renders/ficha-supplement-light.png) |
| Espirulina, oscuro | [390 × 844 @2x](renders/ficha-supplement-dark.png) |
| Pollo, valores y acción | [390 × 844 @2x](renders/ficha-food-light-detalle.png) |
| Espirulina, información | [390 × 844 @2x](renders/ficha-supplement-dark-detalle.png) |
| Pollo, ancho menor | [320 × 700 @2x](renders/ficha-food-light-320.png) |
| Espirulina, ancho menor | [320 × 700 @2x](renders/ficha-supplement-dark-320.png) |

## Fuentes y datos

- Alimento `do-pollo-horno`: [`assets/food-photos/webp/do-pollo-horno.webp`](../../food-photos/webp/do-pollo-horno.webp), SHA-256 `d7bd75a888dfc01689cd24cb9f1f3adc30d60a6bd9fa7aae3a222a536e417511`. La foto muestra **dos presas con hueso** y la pantalla lo dice explícitamente; la porción seleccionada de la maqueta es **una** presa sin hueso de 110 g. El catálogo `src/data/foods-latam.ts` marca por 100 g: 239 kcal, proteína 27,3 g, carbohidratos 0 g y grasas 13,6 g. Para 110 g, el redondeo mostrado es 263 kcal, 30 g, 0 g y 15 g. El momento “almuerzo” es un estado de ejemplo editable. Para una representación exacta de la porción se necesitaría otra foto; no se generó ni se sustituyó la fuente existente.
- Suplemento `spirulina`: [`assets/supplements/webp/spirulina.webp`](../../supplements/webp/spirulina.webp), SHA-256 `981c8d5f855ef1837b3c3f0c38a3efd9f584302de269d5946834ba12c05aafb0`. `src/data/supplements/batch-01.json` la clasifica en `otros` con evidencia `limitada` e incluye una fuente [MedlinePlus](https://medlineplus.gov/druginfo/natural/923.html). Confirmé que el enlace oficial abre y lo hice funcional en la maqueta. No añadí dosis ni beneficios.

## Revisión realizada

- Render de escritorio de Chrome headless en 390 × 844 y 320 × 700, escala 2; cuatro portadas, dos desplazamientos y dos anchos menores. Fotografías cargadas desde las rutas originales.
- Inspección visual de texto, macronutrientes, barra inferior y fotografía. Corregido el desbordamiento de “Carbohidratos”. Una revisión independiente detectó la discrepancia de cantidad y hueso en la foto del pollo, y una fuente de suplemento que parecía enlazable sin serlo; aclaré la primera en la pantalla y conecté la segunda a la fuente oficial del catálogo. La foto sigue siendo de presentación, no una medición visual de 110 g.
- Pendiente: aprobación de Marcos, revisión de Claude de correspondencia con componentes reales y prueba en teléfono. No se ha probado pulsación, lector de pantalla ni persistencia.

Costo de generación: **0 créditos**. No se creó foto ni video.
