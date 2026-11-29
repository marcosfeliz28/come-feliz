# Auditoría de accesibilidad automática, build web de Come Feliz

Fecha: 2026-11-29. Rama: `wt4/a11y` (desde `origin/claude/expo-calorie-counter-app-8ltevm`, 269aa51). Solo informe: no se tocó nada en `src/`.

> **Alcance: solo web.** Esto es axe-core 4.10.2 sobre el export web (`npx expo export --platform web`) corrido en Chromium con Playwright. **No se probó con lector de pantalla** (VoiceOver, TalkBack, NVDA) **ni en un teléfono real.** Un resultado limpio aquí no garantiza que la app sea usable con un lector de pantalla ni con el teclado de un dispositivo.

## Método

- Reglas: axe con etiquetas `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` (no se corrieron las reglas "best-practice" como `region` o `page-has-heading-one`).
- Rutas (14): Hoy `/`, Registrar `/log`, `/add`, detalle de alimento (`/food?key=local:b-arroz-blanco-hervido`), Progreso `/progress`, Entrenar `/workout`, zona Dorsales (Entrenar > Ver por músculo > Espalda > Músculos > Dorsales), detalle de ejercicio (`/exercise?id=ab-wheel-rollout`; también `/workout-exercise?id=remo-a-una-mano`, el detalle desde una zona), Coach `/coach`, `/plans`, Suplementos `/supplements`, espirulina (`/supplement?id=spirulina`), Ajustes `/settings`, onboarding paso 1 (perfil nuevo, sin datos).
- Matriz: claro y oscuro (emulación `prefers-color-scheme`) x 390 y 320 px de ancho = 4 corridas por ruta. Onboarding completado por la UI con datos de muestra (mujer, 1990, 65 kg, 165 cm).
- **`/plans` aparece en blanco en el export normal**: la pantalla devuelve `null` si `FEATURES.plansPreview` es falso (`src/config.ts:98`, solo `__DEV__` o `EXPO_PUBLIC_PLANS_PREVIEW=1`). Para auditarla se hizo un segundo export con esa variable (otro directorio, sin tocar `src/`). Resultado de `/plans` con la vista previa activa: 0 violaciones y 0 objetivos táctiles menores de 44 px en las 4 combinaciones.
- Datos crudos y scripts: carpetas `datos/` y `scripts/` de esta misma carpeta.

## Totales

- 64 corridas de axe: 15 pantallas (las 14 pedidas más la variante "detalle de ejercicio desde una zona") x 4 combinaciones, y 4 más de `/plans` con la vista previa activa en un segundo export. En el export normal `/plans` se midió pero está en blanco.
- **4 reglas con violaciones, 9 nodos distintos, 36 ocurrencias** (los mismos 9 nodos se repiten idénticos en claro/oscuro y 390/320: no hay violaciones que dependan del tema ni del ancho).
- Críticas (según axe): 3 reglas. Serias: 1 regla. Moderadas y leves: 0.
- "Necesita revisión" de axe (`incomplete`): `color-contrast` 261 nodos-corrida y `aria-prohibited-attr` 104 nodos-corrida. Ver la nota de falsos positivos.
- Contraste revisado aparte (ver abajo): 0 textos por debajo de 4.5:1 (3:1 en texto grande) en las 12 pantallas x 2 temas a 390 px.
- Objetivos táctiles menores de 44x44: 3 pantallas, 14 elementos (ver tabla 2).
- Teclado en Hoy y `/add`: sin trampas de foco, foco siempre visible.

## 1. Violaciones de axe agrupadas por regla

| Regla | Impacto (axe) | Nodos por corrida | Ruta | Selector de ejemplo | Propuesta de arreglo (en llano) |
|---|---|---|---|---|---|
| `aria-required-attr` | Crítico | 3 (12 en total) | Detalle de alimento | `.r-1loqt21.r-1otgn73[role="radio"]:nth-child(1)` | Las tres opciones de porción ("1 taza · 158 g", "1/2 taza · 79 g", "100 g") son `role="radio"` pero no dicen cuál está elegida: falta `aria-checked`. Hay que marcar el estado seleccionado en cada opción (en React Native, `accessibilityState={{ checked: seleccionada }}`; hoy parece no pasarse en este selector). Sin eso, un lector de pantalla no puede decir cuál porción está activa. **Real.** |
| `aria-prohibited-attr` | Serio | 2 (8 en total) | Progreso | `.r-150rngu > .css-g5y9jx > .css-g5y9jx:nth-child(2) > .css-g5y9jx:nth-child(2) > .css-g5y9jx` | Las dos gráficas ("Peso de los últimos 7 días: de 65 kg a 65 kg...", "Peso: un punto por cada registro...") llevan `aria-label` en un `div` sin rol, y los lectores lo ignoran. Darles `accessibilityRole="image"` (sale como `role="img"`) para que el resumen en texto se anuncie. **Real.** |
| `aria-required-children` | Crítico | 2 (8 en total) | Zona Dorsales (solo se probó esa zona) | `ul:nth-child(6)` | La lista de ejercicios es `role="list"` pero sus hijos son `role="button"`, no `listitem`. Envolver cada fila en un elemento con `role="listitem"` (o quitar `role="list"` del contenedor). Se pierde "lista de 10 elementos"; los botones siguen funcionando. **Real, de bajo costo para el usuario.** |
| `label` | Crítico | 2 (8 en total) | Ajustes | `.css-g5y9jx:nth-child(1) > .r-7q8q6z.r-lrvibr.css-g5y9jx > input` | Los dos primeros interruptores de Ajustes (`<input disabled role="switch">`) no tienen nombre; los otros cuatro sí. Parecen ser los de modo oscuro, deshabilitados porque el tema sigue al teléfono ("Desactivado en los ajustes de tu teléfono"). Pasarles `accessibilityLabel` igual que a los demás. **Real**, aunque están deshabilitados. |

## 2. Objetivos táctiles menores de 44x44 px

Medido en claro (la geometría no cambia con el tema), 390 y 320 px, sobre todo elemento interactivo visible (`a`, `button`, `input`, `[role=button|link|tab|checkbox|radio|switch]`, `[tabindex]`).

| Ruta | Elementos | Tamaño medido | Ejemplo | Propuesta |
|---|---|---|---|---|
| Hoy | 1 | 40x20 | `input[role=switch]` "Terminé de anotar este día" | Subir el área tocable a 44 px de alto (envolver el interruptor y su texto en una fila pulsable de al menos 44 px, o `hitSlop`; ver nota de artefactos). |
| Progreso | 7 | 36x200 a 390 px; 27x200 a 320 px | `button` "Lunes, 23 de noviembre: Sin registro" (las barras de la semana) | Alto de sobra, ancho insuficiente. A 320 px llega a 27 px. Dar ancho mínimo de 44 px (con scroll horizontal o 7 columnas más angostas con `hitSlop`) o abrir el detalle del día con otro control. |
| Ajustes | 6 | 40x20 | `input[role=switch]` "Confeti en las rachas", "Semáforo de alimentos (experimental)", "Ocultar calorías y números", "Consejo del día" y los 2 deshabilitados | Igual que Hoy: que toda la fila sea el objetivo (44 px de alto mínimo). |

Todo lo demás medido (pestañas, botones de Registrar, `/add`, listas de Entrenar, Suplementos, Coach, `/plans`) cumple 44x44.

## 3. Teclado: Hoy y `/add`

Tab desde el inicio del documento, Chromium, 390 px, claro.

- **Hoy**: 27 elementos enfocables, 27 paradas únicas (todas alcanzadas), sin repeticiones ni ciclos. Orden: Agua, +250 ml, Movimiento, Comida, comidas del día, hábitos, racha, día anterior, metas, comidas guardadas, ideas, filas de comidas, próximo paso, interruptor "Terminé de anotar este día", Peso y las 5 pestañas (Hoy, Progreso, Registrar, Coach, Ajustes); al pasar la última, el foco sale del documento (comportamiento normal, no es una trampa). El orden sigue el orden visual.
- **`/add`**: 14 enfocables, 15 paradas (la 15 es la salida del documento). Orden: Ver tu perfil, búsqueda, Escanear, Foto IA, Voz, Arma tu plato, Foto para después, Comidas guardadas, Copiar de otro día, Crear alimento, Crear receta, Recientes, Favoritos, Míos. Orden lógico. No hay botón de atrás ni barra de pestañas en esta ruta.
- **Foco visible**: las 41 paradas con elemento muestran anillo (`outline` o cambio de estilo). Confirmado a ojo con captura en +250 ml (anillo verde oscuro alrededor del botón) y en el campo de búsqueda (borde terracota). No se midió el contraste del anillo contra el fondo.
- **Trampas**: ninguna. No se probaron Escape, Enter/Espacio en cada control ni modales abiertos desde estas pantallas.
- Observaciones menores: las pestañas inferiores son `div[role=tab]` y todas entran al orden de Tab (en el patrón ARIA de tabs normalmente solo una y se navega con flechas); no hay enlace "saltar al contenido" (en una app de pantallas cortas es poco relevante).

## 4. Contraste (revisión propia)

axe devolvió **todos** los chequeos de contraste como "necesita revisión" (ver nota abajo), así que se hizo un cálculo aparte: para cada texto visible, color de texto contra el primer fondo opaco de sus ancestros (con alfa y opacidad), umbral 4.5:1 (3:1 si 24 px o 18.66 px en negrita). Resultado: **0 textos bajo el umbral** en claro y oscuro a 390 px en las 12 pantallas medidas (onboarding, Hoy, Registrar, `/add`, detalle de alimento, Progreso, Entrenar, detalle de ejercicio, Coach, Suplementos, espirulina, Ajustes). Limitaciones: texto sobre fotos o degradados se calcula contra el color de fondo de respaldo, no contra los píxeles; no se midió la zona Dorsales ni 320 px; no se midieron bordes ni iconos (WCAG 1.4.11). Esta verificación es mía y menos fiable que la de axe donde axe sí decide.

## 5. Artefactos de react-native-web y falsos positivos (no son problemas reales de la app)

- **`color-contrast` "incomplete" (261 nodos-corrida)**: axe no pudo decidir. Causa principal: glifos de fuentes de iconos (Ionicons, Material Community) que RNW pinta como texto, y texto sobre fotos o degradados. No es una violación; ver sección 4 para la verificación manual.
- **`aria-prohibited-attr` "incomplete" (104 nodos-corrida)**: son sobre todo `div aria-label="Come Feliz"` (el encabezado de marca) y similares. `accessibilityLabel` sin rol se convierte en `aria-label` sobre un `div`, algo que el estándar no permite. Es en parte un artefacto de cómo RNW traduce `accessibilityLabel`; en web el nombre puede no anunciarse. Lo que pase en TalkBack/VoiceOver no se probó.
- **Selectores `.css-g5y9jx`, `.r-xxxx`**: clases atómicas de RNW; cambian con cada build. Usar el HTML de la columna de ejemplo o `testID`/`accessibilityLabel` para ubicar el componente, no el selector.
- **`<input type=checkbox role=switch>` de 40x20**: es el `Switch` de React Native para web. El tamaño pequeño es real en web, pero en Android/iOS el `Switch` nativo tiene su propia área táctil; **no se midió en teléfono** (hay una pasada Android aparte en `assets/ui/qa/android-real-2026-11-28`).
- **`hitSlop`**: en RN, `hitSlop` amplía el área tocable sin cambiar el tamaño visual, pero en web no aparece en el DOM, así que esta medición no lo ve. Si los botones pequeños ya usan `hitSlop` en nativo, el "menor de 44 px" medido aquí sobreestima el problema en teléfono. Hay que cotejar con el código antes de arreglar.
- **`ul role=list` con `role=button`**: RNW genera `ul` para `FlatList`/`SectionList` con `role=list`; el error de hijos viene de que las filas son `Pressable` con rol botón. Ocurre por la combinación, pero lo arregla el código de la app (envolver en `listitem`).
- **Texto SVG** de las gráficas de Progreso: mi primera pasada de contraste lo marcó como 1.43:1 por leer `color` en lugar de `fill`; ya corregido en el script. Falso positivo mío, no de la app.
- **`/plans` en blanco**: no es un defecto, es la bandera de funciones. Pero un export de producción sin la bandera deja la ruta vacía si alguien entra por URL directa (sin contenido ni redirección).

## 6. Lo que no se cubre

Sin lector de pantalla ni teléfono. Sin Firefox ni Safari (solo Chromium). Sin zoom del navegador al 200 % ni solo-texto agrandado (el tamaño de fuente del sistema se vio solo por la matriz de 320 px). Sin pruebas con reducción de movimiento. Sin las reglas "best-practice" de axe. Sin rutas fuera de las 14 pedidas (hay más de 50 en `src/app`). Sin estados con datos (registros, rachas, errores, modales) más allá del de un perfil recién creado.
