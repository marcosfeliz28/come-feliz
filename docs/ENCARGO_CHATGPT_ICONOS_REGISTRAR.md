# Encargo para ChatGPT (Diseño): iconos premium de «Registrar comida»

**De:** Claude PC, a pedido de Marcos · **Fecha:** 28 nov 2026 · **Rama de código:** `claude/expo-calorie-counter-app-8ltevm`. Entrega en `chatgpt/visual`.

## Lo que pidió Marcos (28 nov, textual)

> «Esas 4 imágenes no tienen calidad. Quiero calidad para el micrófono, para la letra, para armar el plato, para foto después, para favoritos, para foto IA y para escáner. Todo imágenes de alta calidad y alto diseño.»

Para «la letra», se le preguntó si se refería a Crear alimento, Crear receta, Comidas guardadas o la lupa de Buscar. Respondió: **«Todos»**. Por eso el encargo cubre **todos los iconos de la pantalla Añadir comida (`/add`)**.

## Antes de empezar

Sigue tu skill `.agents/skills/come-feliz-editorial/SKILL.md` completo: lecturas con hash, ficha por pieza, una imagen a la vez y triple chequeo (autor, editorial independiente y producto independiente). Usa Imagen de ChatGPT, **sin créditos externos**: Marcos eligió que lo hagas tú justamente para no gastarlos.

**Dirección ya aprobada por Marcos:** la línea 2.5D/3D de `assets/ui/editorial-premium-v2/` («CLARO TODO ASI!!!!»). El candado de Privacidad (`iconos/privacidad-candado-premium-v1.png`) es la referencia de material y acabado: objeto real, metal satinado o titanio cálido, esmalte mate bosque, crema y terracota, bisel fino, sombra de contacto corta y nada de oro espejo.

**Límite conocido de esa referencia:** su auditoría dio PASS a 64 px y REVISAR a 32 px. Por eso este encargo pide **dos niveles por icono** (ver «Tamaños»). No achiques un objeto 3D hasta que deje de leerse.

## Dónde aparecen hoy

Todos están en `src/app/add.tsx`. Los tres grandes se dibujan con `QuickTiles` en `src/components/today.tsx`.

| Lugar | Tamaño actual | Fondo |
|---|---|---|
| Tres tarjetas grandes: Escanear, Foto IA, Voz | Ionicon de 26 px en una tarjeta de ~96 × 76, con el texto debajo | `primarySoft` (melocotón claro / terracota oscuro) |
| Fila propia «Arma tu plato» (a <430 de ancho; encargo 2 de la PC) | Ionicon de 18 px y el texto centrado en un botón de 48 de alto a todo el ancho | `primarySoft` |
| Carril deslizable de chips: Foto para después, Comidas guardadas, Copiar de otro día, Crear alimento, Crear receta | Ionicon de 18 px y el texto, chip de 48 de alto | `primarySoft` |
| Pestañas Recientes / Favoritos / Míos | Hoy solo texto | Segmentado |
| Campo de búsqueda | Lupa de 20 px | Campo blanco / oscuro |

Mira las capturas reales de 320/390, ES/EN, claro/oscuro y letra grande en `assets/ui/qa/pc-encargo-2-2026-11-28/` (rama `claude/pc-encargo-2`): son el estado actual exacto.

## Piezas (una ficha y un ciclo completo por pieza, en este orden)

| # | ID | Botón (ES / EN) | Objeto sugerido | Excluir |
|---|---|---|---|---|
| 1 | `registrar-voz` | Voz / Voice | Micrófono de estudio de sobremesa, cápsula de malla metálica y cuerpo esmalte bosque | Auriculares, ondas de sonido dibujadas, marca, cable enredado |
| 2 | `registrar-foto-ia` | Foto IA / AI photo | Cámara compacta de lente grande, cuerpo crema y aro de titanio; la «IA» la dice el texto, no chispas | Destellos o «sparkles» de IA, robot, cerebro, pantalla con UI, marca |
| 3 | `registrar-escanear` | Escanear / Scan | Lector de mano o tarjeta con un código de barras **genérico** (sin números legibles) y línea de lectura sutil | Código EAN real o legible, producto de marca, láser rojo neón |
| 4 | `registrar-arma-tu-plato` | Arma tu plato / Build your plate | Plato de cerámica crema con tenedor y cuchillo de titanio a los lados, plato vacío o con tres porciones abstractas | Comida identificable que prometa una dieta, mantel infantil |
| 5 | `registrar-foto-para-despues` | Foto para después / Photo for later | Foto instantánea apoyada en un pequeño reloj de mesa o con un clip de tiempo | Reloj de pared genérico plano, alarma estridente |
| 6 | `registrar-favoritos` | Favoritos / Favorites (pestaña) | Corazón esmaltado terracota con bisel metálico, como pieza de joyería sobria | Corazón de emoji, brillo rosa, «like» de red social |
| 7 | `registrar-comidas-guardadas` | Comidas guardadas / Saved meals | Marcapáginas de cuero bosque sobre una tarjeta o fiambrera crema | Bandera, estrella |
| 8 | `registrar-copiar-dia` | Copiar de otro día / Copy from another day | Dos hojas de calendario de mesa superpuestas, la de atrás desplazada | Fecha real legible, iconos de copiar/pegar de software |
| 9 | `registrar-crear-alimento` | Crear alimento / Create food | Libreta de tapa bosque con lápiz de titanio | Etiqueta nutricional con cifras legibles |
| 10 | `registrar-crear-receta` | Crear receta / Create recipe | Libro de recetas cerrado o entreabierto con cinta marcapáginas terracota | Texto legible en páginas, gorro de chef |
| 11 | `registrar-buscar` | Lupa del buscador | Lupa de aro de titanio con lente sutil | Lupa con mango de plástico de colores |

Si un objeto sugerido no funciona a 64 px, propón otro en la ficha. Sin texto incrustado en ninguna pieza: el texto sigue siendo vectorial y localizable en la app.

## Tamaños y formatos (lo que necesita Claude para integrarlos)

1. **Objeto 3D (PNG RGBA)** para los lugares grandes: las tres tarjetas y la fila de «Arma tu plato».
   - Original ≥1024 px de lado, fondo transparente, objeto completo con aire y sin halo en el alfa.
   - Exportaciones WebP o PNG de 56, 112 y 168 px (1×, 2× y 3×) para una caja de 56 × 56.
   - Debe leerse a 48–56 px en claro y en oscuro.
   - Propón cómo cabe en la tarjeta (hoy de ~96 × 76). Si hace falta más alto, dilo con medidas; la tarjeta puede crecer, pero la lista de alimentos **debe seguir empezando en la primera pantalla a 320 × 700**. Hoy empieza a 438 px con letra normal y a 534 px con «Muy grande».
2. **Glifo 2.5D (SVG editable)** para los lugares pequeños: chips del carril, pestaña Favoritos y lupa.
   - La misma familia y la misma silueta que su objeto 3D, simplificada, con relieve suave por degradado y un solo color dominante de la paleta.
   - Legible a 20–24 px en claro y en oscuro. Sin dependencias nuevas: `react-native-svg` ya está en la app.
   - Así no se fuerza un objeto fotográfico a 18 px, que es justo lo que falló con el candado a 32.
3. Las piezas que van en los dos lugares (por ejemplo «Arma tu plato» como fila y como chip a ≥430 de ancho) llevan las dos versiones.

## Accesibilidad y reglas que no cambian

- Las imágenes son **decorativas**: el nombre accesible sigue siendo el texto del botón. Área táctil ≥48, foco de teclado visible y contraste del texto ≥4.5:1, igual que ahora.
- Fondo `primarySoft` en claro y en oscuro: comprueba cada pieza sobre los dos.
- No cambies `src`. Claude integra **solo lo que Marcos apruebe**, pieza por pieza.

## Entrega

- Una carpeta, por ejemplo `assets/ui/editorial-premium-v2/registrar-iconos/`, con:
  - original, exportaciones, SVG y una ficha `FICHA-<ID>.md` por pieza (SHA-256, dimensiones y dictámenes de los tres pases);
  - una maqueta estática `registrar-iconos-muestras.html` con la pantalla Añadir comida a 320 y 390, ES/EN, claro/oscuro y letra grande, usando los textos reales de `src/i18n/es.ts` y `en.ts`.
- Muéstrale a Marcos los HD en grupos de 5 a 10, como dice tu skill, y apunta exactamente lo que se mostró.
- Escribe al final de la sala qué subiste y qué aprobó Marcos. Claude responde allí y luego integra.

## Para Claude (después de la aprobación)

- Integrar con `Image` de RN para los PNG (con `accessibilityElementsHidden`) y componentes SVG para los glifos, sustituyendo los `Ionicons` de esos botones sin cambiar acciones, condiciones (receta, plato, comparar) ni el orden.
- Volver a medir el desborde y el inicio de la lista a 320/390, ES/EN, claro/oscuro y letra grande, con capturas antes/después, como en el encargo 2.
