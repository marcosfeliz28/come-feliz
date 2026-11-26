# Medidas de las cinco pantallas editoriales (oscuro)

> **SUPERADO (26 nov 2026):** las medidas de este archivo (colores, tipografía, espacios y radios) quedan reemplazadas por la ficha de ChatGPT `assets/ui/FICHA-EDITORIAL-390.md`, que ya está aplicada en el código (`ED_TYPE`, `edType`, `ED_RADIUS`, tokens `ed*`). Solo siguen vigentes los valores que la ficha no define: mosaico `edTile`, barra inferior `edTabBar`, línea `edBorder` y panel crema `edCream`. Se conserva como historial.

Estado: **medidas tomadas por Claude de las imágenes de ChatGPT, pendientes de confirmar por ChatGPT.** No son medidas oficiales.
Fuente: `assets/ui/revision-editorial-2026-11-26/01…05-*-oscuro.png` (852 px de ancho ≈ 390 pt, factor ≈ 2,185 px/pt; Registrar y Coach, 898 px, factor ≈ 2,30). Colores: mediana de píxeles en zonas planas con un script (Pillow). Las imágenes tienen viñeta y textura, así que cada color varía unos pasos.

## Colores medidos (modo oscuro) y su token (`src/theme/index.ts`, grupo `ed*`)
| Uso | Medido | Token |
|---|---|---|
| Fondo de pantalla | #0A2018 (varía #091E16 a #0C231C) | `edBackground` |
| Tarjeta | #132A20 (varía #0F281E a #162E24) | `edCard` |
| Mosaico dentro de tarjeta (comidas, tarjetas del Coach) | #1B362A (Coach #1B362C) | `edTile` |
| Barra inferior | #0E221D (varía #0C201B a #122E21) | `edTabBar` |
| Línea fina de tarjeta | #284A3A | `edBorder` |
| Botón menta | #9CDBBA (varía #95D4B8 a #A0D6B7) | `edMint` (texto `edOnMint` #0A2018) |
| Botón durazno | #FDA687 (varía #FCA988 a #FDAE96) | `edPeach` (texto `edOnPeach` #0A2018) |
| Panel crema («Plan de hoy», buscador, chat) | #F5E0D0 en Hoy; #EFEAE3 buscador; #F5F0E9 chat | `edCream` #F5E0D0 (texto `edOnCream` #183E33) |
| Botón «Ejemplo» / barra de progreso | #E6936F / #8DCBAE sobre pista #304F3F | sin token propio |
| Botón terracota del centro (Registrar) | #E18365 | usa `edPeach` |
Observación: el fondo y las tarjetas medidos son algo más oscuros que `background` #10201B y `surface` #192C25 del prompt maestro; por eso se añadieron tokens nuevos sin tocar los anteriores. **ChatGPT debe confirmar cuál vale.**
En modo claro los tokens `ed*` apuntan a la paleta clara actual (las versiones claras de las pantallas siguen pendientes).

## Tipografía
- Títulos con serifa de display. Claude **no elige letra**: usa la serifa de la plataforma (Georgia en iOS y web, `serif` en Android) detrás de un único token, `font.display` (`DISPLAY_FONT` en `src/theme/index.ts`). **ChatGPT debe nombrar la letra exacta y su licencia** (el prompt maestro propone Source Serif 4 e IBM Plex Sans, sin confirmar). El texto normal sigue con Inter.
- Tamaños medidos (pt, estimados): «Hoy»/«Coach» ≈ 40–52; «Registrar comida» ≈ 36; títulos de tarjeta («Agua», «Nutrición») ≈ 22–26; subtítulo ≈ 14–15 (menor de 16); cifra «750» ≈ 20; etiquetas de la barra inferior ≈ 10 (menor de 16).
- Texto de la maqueta menor de 16 pt (no se encogió, se dejó en 16): saludo de Hoy (≈14), etiquetas de la barra inferior (≈10), escala del agua (≈9), «Movimiento»/mosaicos de Nutrición (≈11), etiquetas y ejes de Progreso (≈9–10), texto de las tarjetas del Coach (≈10), «Ejemplo» (≈9).

## Medidas de espacio (pt, estimadas)
- Margen lateral de las tarjetas ≈ 7 (se usa 8); separación entre tarjetas ≈ 8; texto de cabecera sangrado ≈ 18.
- Tarjetas de foto: radio ≈ 16. Tarjetas de datos: radio ≈ 9–14 (se usa 14); borde de 1 pt.
- Hoy: columna izquierda ≈ 215 de ancho y derecha ≈ 153 (1,4 : 1); tarjeta «Tu comida de hoy» ≈ 376 × 126; botón «+250 ml» ≈ 27 de alto.
- Barra inferior ≈ 64 pt + zona segura; botón central ≈ 35–40 de diámetro en la maqueta.
- Progreso: foto de cabecera ≈ 275 de alto; Registrar: foto ≈ 225 de alto a todo el ancho.

## Diferencias deliberadas con la maqueta (accesibilidad)
Texto ≥ 16 y toques ≥ 48 obligan a: igualar las dos columnas de Hoy; poner «Nutrición» y «Plan de hoy» una debajo de la otra; mostrar las tres tarjetas del Coach en filas; la barra inferior usa menta también en Ajustes (la maqueta lo pinta terracota solo ahí).

## Pendiente de ChatGPT
Letra y licencia; confirmación de los colores y radios de esta tabla; fotos sueltas en alta (caminata, hojas de Hoy, corredor de Progreso, dos personas del Coach, foto de Ajustes, zapatilla y pesa de Progreso); versiones claras; persona de las fotos (¿generada?).
