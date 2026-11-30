# Accesibilidad y texto grande de la barra nueva (30 nov 2026)

Solo web (export con `EXPO_PUBLIC_PLANS_PREVIEW=1`, Chromium via Playwright, `es-ES`). Áreas `/`, `/training`, `/log`, `/plans`, `/coach`, `/settings`; anchos 320 y 390; claro y oscuro; letra Normal y «Muy grande» (Ajustes). Capturas `antes-*` y `despues-*` (solo 320, el caso más estrecho).

## Resultado de la auditoría
- Sin desborde horizontal en ninguna combinación (antes ni después).
- Barra inferior: 5 etiquetas visibles, sin solaparse, también a 320 con «Muy grande».
- Engranaje: `aria-label="Ajustes"` en Macros, Ejercicios, Planes y Coach. `/log` y `/settings` no lo llevan (no lo tenían por diseño).

## Arreglado
1. `/log` con «Muy grande» a 320: el chevron de «Añadir manualmente» quedaba fuera de su botón y el hint «Busca un alimento» se cortaba. `bigText` solo miraba la escala del sistema; ahora usa también la del app (`useTextScale() >= 1.3`) y el botón de buscar baja bajo el campo.
2. Ajustes con «Muy grande» a 320: «Gratis» se partía en dos líneas; la tarjeta del plan ahora envuelve y «Ver planes» baja.
3. Filas (`Row`, `ui.tsx`): el subtítulo se cortaba a 2 líneas con puntos suspensivos (p. ej. «1,290 kcal · Prot. … Grasa 39 g» en Ajustes a 320); ahora admite 2 líneas más.

## Pendiente (no tocado)
- Los interruptores miden 40x20 en el DOM web (`Hoy` «Terminé de anotar este día» y varios de Ajustes). En nativo ya tienen `hitSlop` a 44; en web no se amplía.
- «Come Feliz» (marca) se marca como recorte vertical en la auditoría; es el wordmark, no texto cortado a la vista.
