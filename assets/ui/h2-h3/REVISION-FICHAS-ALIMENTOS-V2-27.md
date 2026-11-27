# Fichas de alimentos V2 · revisión de Marcos

Diez candidatos HD, cinco fichas claro/oscuro. [HTML](fichas-alimentos-v2.html) y [CSS](fichas-alimentos-v2.css) conservan texto, selectores, cantidades y botones editables. Los PNG son imágenes de revisión; no se instalarían como interfaz.

| Ficha | Claro | Oscuro |
| --- | --- | --- |
| Pollo al horno, `do-pollo-horno` | [390 @2×](renders-fichas-alimentos-v2/ficha-v2-chicken-light-390.png) | [390 @2×](renders-fichas-alimentos-v2/ficha-v2-chicken-dark-390.png) |
| Mantequilla, `b-mantequilla` | [390 @2×](renders-fichas-alimentos-v2/ficha-v2-butter-light-390.png) | [390 @2×](renders-fichas-alimentos-v2/ficha-v2-butter-dark-390.png) |
| Mayonesa, `b-mayonesa` | [390 @2×](renders-fichas-alimentos-v2/ficha-v2-mayo-light-390.png) | [390 @2×](renders-fichas-alimentos-v2/ficha-v2-mayo-dark-390.png) |
| Queso amarillo (americano, en lonjas), `b-queso-amarillo` | [390 @2×](renders-fichas-alimentos-v2/ficha-v2-cheese-light-390.png) | [390 @2×](renders-fichas-alimentos-v2/ficha-v2-cheese-dark-390.png) |
| Alimento no encontrado | [390 @2×](renders-fichas-alimentos-v2/ficha-v2-error-light-390.png) | [390 @2×](renders-fichas-alimentos-v2/ficha-v2-error-dark-390.png) |

Cada pareja tiene controles 320 superior/inferior en `renders-fichas-alimentos-v2/`. [Manifiesto SHA-256](SHA256SUMS-FICHAS-ALIMENTOS-V2.txt) y [pases A/B/C](TRIPLE-QA-FICHAS-ALIMENTOS-V2-27.md) fijan los 30 bytes.

| ID | Porción × cantidad 1 | kcal | Proteína | Carbohidratos | Grasas |
| --- | --- | ---: | ---: | ---: | ---: |
| `do-pollo-horno` | 1 presa sin hueso · 110 g | 263 | 30,0 g | 0,0 g | 15,0 g |
| `b-mantequilla` | 1 cucharadita · 5 g | 36 | 0,0 g | 0,0 g | 4,1 g |
| `b-mayonesa` | 1 cucharada · 14 g | 95 | 0,1 g | 0,1 g | 10,5 g |
| `b-queso-amarillo` | 1 lonja · 21 g | 78 | 3,8 g | 0,8 g | 6,7 g |

Valores calculados desde los `per100g` y porciones de `src/data/foods-latam.ts` en la rama de Claude `99f339d`. No salen de medir la imagen. La foto de pollo es el WebP propio del catálogo `assets/food-photos/webp/do-pollo-horno.webp`, SHA-256 `d7bd75a888dfc01689cd24cb9f1f3adc30d60a6bd9fa7aae3a222a536e417511`; muestra **dos presas con hueso** y se rotula ilustrativa frente a la porción seleccionada de una presa sin hueso. Si cambia la porción, Claude debe adaptar esa nota. Las fotos de mantequilla, mayonesa y queso amarillo fueron rechazadas por nitidez y no se reutilizan. El respaldo SVG deja la ficha y el guardado disponibles; son símbolos candidatos, distintos del vector de grupo actual de la app.

`/food` es detalle Stack con Atrás y sin pestañas. «Añadir a merienda» ilustra el valor inicial cuando la ruta no contiene comida válida; al integrar se conserva `meal`, `date` y `mode` de los parámetros y se recalculan gramos, calorías y macros al editar. Las acciones de este HTML son inertes. El estado «Alimento no encontrado» no muestra porciones, macros ni guardado; «Volver a buscar» es propuesta y necesita preservar el contexto al conectar `/add`. La app actual comparte ese estado cuando no carga el catálogo: distinguir error de carga requeriría otra vista.

Sin fotos, videos o créditos nuevos, `src`, integración, lector de pantalla o teléfono probados. Esperan revisión de Marcos y cotejo de Claude.
