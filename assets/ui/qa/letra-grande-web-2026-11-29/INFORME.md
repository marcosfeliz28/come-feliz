# Letra grande en web, 29 nov 2026

Recorrido de las cuatro áreas con la web exportada (`EXPO_PUBLIC_PLANS_PREVIEW=1`), Playwright (Chromium) a **320 px**, ajuste **«Muy grande»** (Ajustes), ES y EN, tema claro; ES oscuro como muestra. Capturas a deviceScaleFactor 2, cada una por debajo de 400 KB.

**Alcance.** Es una prueba en navegador de escritorio con react-native-web. No se probó en teléfono (ni iOS ni Android) ni con la escala de fuente del sistema: en el teléfono pueden aparecer otros casos.

**Cómo se detectó.** Para cada nodo de texto visible, el rectángulo de cada letra (`Range`) frente a los límites de palabra (corte dentro de una palabra, o palabra cortada por el recorte de líneas); texto fuera de su contenedor con `overflow` oculto o fuera de la ventana; cajas de texto que se pisan (con comprobación de qué elemento queda encima); scroll horizontal de la página; textos recortados con puntos suspensivos. Después se revisó a ojo cada hallazgo. Los guiones de recorrido no se incluyen en el repositorio.

Notas del barrido: los datos de ejemplo son un perfil recién creado más una merienda de «Arroz blanco (con aceite)». Las pantallas de Coach, /plans y producto se vieron con `EXPO_PUBLIC_PLANS_PREVIEW=1`. El servidor «antes» corrió en el puerto 8110 y el «después» en el 8111 (dos exportaciones a la vez).

## Problemas encontrados

| Área | Ruta | Problema (320 px, «Muy grande») | Idioma | Estado |
|---|---|---|---|---|
| Macros | /add (Registrar comida) | Tres mosaicos en fila: «Escanea/r» partido a mitad de palabra | ES | Corregido: los mosaicos van uno bajo otro con texto grande (`QuickTiles` ahora usa `useTextScale`, no solo la escala del sistema) |
| Macros | /add (resultados; el componente `FoodRow` lo comparten Recientes y Favoritos, que no se recorrieron aparte) | Fila de alimento: la columna «229 kcal» dejaba el nombre en una palabra por línea y cortado («Arroz / blanco / (con …») | ES, EN | Corregido: con texto grande en pantalla estrecha las kcal pasan bajo el detalle (`src/lib/foodRowLayout.ts`) |
| Macros | /meal | Reparto de calorías: «16 %» más ancho que su tramo, se salía de la tarjeta | ES, EN | Corregido: ancho mínimo por tramo según el tamaño de letra (`MacroSplit`) |
| Macros | Hoy, /food, /custom-food, Registrar | Sin hallazgos | ES, EN | Sin cambios |
| Ejercicio | Entrenar, zonas (Piernas, Brazos, Espalda), Dorsales, Espalda, rutinas, récords, /exercise, /workout-exercise | Nombres largos recortados a dos líneas con «…» («Estiramiento de pantorrilla en …», «Dumbbell overhead triceps extension») | ES, EN | Corregido: con texto grande `ListRow` permite hasta cuatro líneas |
| Ejercicio | Ídem | Sin palabras partidas, solapes ni scroll horizontal | ES, EN | Sin cambios |
| Servicios | Coach, /plans, producto del plan, Chat no disponible, Premium | Sin palabras partidas ni solapes. Las cajas de «Coach» y «Support at your pace.» se tocan por la altura de línea del título, sin que las letras se pisen | ES, EN | Sin cambios (no es defecto visible) |
| Alimentos y seguimiento | Progreso | Gráfica de peso (Lun…Dom) y gráfica de calorías: «Sáb» y «Dom» pegadas; «dom» salía 2 px de la gráfica | ES, EN | Corregido en lo posible: etiqueta de día de 16 a 14 (suelo) según el ancho del tramo (`src/lib/chartLayout.ts`). «Sáb» y «Dom» siguen muy juntas, aunque ya no se tocan |
| Alimentos y seguimiento | Ajustes | EN: la opción «I don’t want to weigh myself» (Chip) se salía de la pantalla | EN | Corregido: `Chip` con `maxWidth: 100%` y texto que envuelve entre palabras |
| Alimentos y seguimiento | Ajustes | Descripciones de filas recortadas a dos líneas | ES, EN | Corregido con el mismo cambio de `ListRow` |
| Alimentos y seguimiento | /goals (Metas diarias) | «Carbohidratos» empujaba la caja numérica y su «g» fuera de la pantalla | ES | Corregido: la caja de `Field row` cede ancho (mínimo 80) |
| Alimentos y seguimiento | Suplementos, espirulina | Sin hallazgos (los nombres largos tipo «Galactooligosacáridos» no se parten) | ES, EN | Sin cambios |
| Alimentos y seguimiento | Onboarding (intención, datos, pasos 2 a 5) | Sin hallazgos. Los desbordes que marca el detector en el paso «Listo» son páginas fuera de pantalla del carrusel, no visibles | ES, EN | Sin cambios |

No encontrados (y por tanto no corregidos): scroll horizontal de página en ninguna ruta.

## Falsos positivos descartados

- Aviso «quedó en Meriendas» (toast) sobre las tarjetas de Hoy: es una superposición a propósito.
- Contenido que queda bajo la barra de pestañas al desplazar: es el diseño.
- Recorte vertical por la propia pantalla con scroll.

## Capturas (antes / después)

Las capturas son de la ventana de 320 px de ancho con «Muy grande», en `before` y `after`:

- `*-add-escanear-*`: mosaicos Escanear / Foto IA / Voz.
- `*-add-food-row-*`: fila de alimento.
- `*-meal-macros-*`: reparto de calorías de la merienda.
- `*-goals-carbs-*`: Metas diarias.
- `*-settings-weigh-*`: frecuencia de pesaje (el problema es solo de EN; en ES el par es igual).
- `*-progress-weekdays-*`: gráfica semanal.
- `*-workout-long-name-*`: nombre largo en la lista de Brazos (ES: «Extensión de tríceps con mancuerna»).

## Archivos cambiados

`src/components/today.tsx`, `src/components/FoodRow.tsx`, `src/components/ui.tsx` (`Field row`, `Chip`, `ListRow`), `src/components/charts.tsx`, `src/components/progresoEditorial.tsx`; nuevos `src/lib/foodRowLayout.ts` y `src/lib/chartLayout.ts` con sus pruebas. No se tocaron `editorial.tsx`, `EdTabBar.tsx`, `TabIcon.tsx` ni `src/theme/*`.
