# Ronda 2 de accesibilidad web: pantallas que faltaban

Fecha: 2026-11-29. Rama `wt4/a11y2` (desde `origin/claude/expo-calorie-counter-app-8ltevm`, 9ea8a55). Continúa la ronda 1 (`../INFORME.md`, arreglos en `c2aa3fa`).

> **Alcance: solo web.** axe-core 4.10.2 (etiquetas `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`) sobre el export web (`EXPO_PUBLIC_PLANS_PREVIEW=1 npx expo export --platform web --clear`, servido en el puerto 8111), Chromium con Playwright. **No se probó con lector de pantalla ni en un teléfono.** Un resultado limpio aquí no garantiza que la app sea usable con VoiceOver, TalkBack o NVDA.

## Método

- 27 pantallas o estados x claro/oscuro x 390/320 px = 108 corridas, antes y después de los arreglos (mismo script, `scripts/audit.js`).
- Pantallas: onboarding (bienvenida, bienvenida con camino elegido, pasos 1 a 4); rutinas (lista vacía, nueva, lista con una rutina, editar, ejecutar, resumen); Suplementos con filtro de categoría aplicado; `/plans`; producto guía y producto plan; elegibilidad; guía; chat no disponible; canjear código; privacidad; Ajustes hasta Legal; Premium; Biblioteca (lista, detalle, filtro); Espalda lista directa (Entrenar > Espalda).
- Objetivos táctiles menores de 44 px: medidos solo en claro. Orden de foco con Tab: onboarding (bienvenida y paso 1) y `/plans`, en 390 claro.
- Datos crudos: `datos/antes.json`, `datos/despues.json`. Scripts: `scripts/`.

## Resultados

| | Antes | Después |
|---|---|---|
| Nodos con violación de axe (suma de las 108 corridas) | 134 | **0** |
| Reglas distintas con violación | 2 (`aria-required-attr`, `scrollable-region-focusable`) | 0 |
| Objetivos táctiles < 44 px (claro, 390 y 320) | 18 | 12 (ver "No cambiado") |
| Errores del script | 0 | 0 |

Desglose de lo que había (nodos sumados en las 4 combinaciones): Elegibilidad 44, Onboarding paso 3 24, paso 2 20, paso 4 16, Producto plan 16, Producto guía 8, Onboarding paso 1 4, Canjear código 2.

## Qué se arregló (solo propiedades de accesibilidad)

1. **`aria-required-attr`, radios y casillas sin `aria-checked`** (react-native-web 0.21 no convierte `accessibilityState.checked` en `aria-checked`, igual que en `c2aa3fa`). Se añadió `aria-checked` en: `OptionCard` (onboarding pasos 2 a 4, `ui.tsx`), casilla "Tengo 18 años o más" (`ProfileForm.tsx`), `FormChoice` (elegibilidad, radio y casilla, `formEditorial.tsx`), `Segmented` editorial (duración en producto guía y plan, `coachServicesEditorial.tsx`, que solo decía `selected`), y las mismas casillas aún no auditadas con el mismo patrón: `GCheckLine` (`GalaxyParts.tsx`), hábitos de Hoy (`hoyEditorial.tsx`), `photo.tsx`, `voice.tsx`, `save-meal.tsx`.
2. **Estado "seleccionado" que en web no se anunciaba** en botones de filtro: `accessibilityState.selected` sobre `role=button` no genera ningún atributo. Se añadió `aria-pressed` solo en web con el ayudante nuevo `src/lib/webA11y.ts` (`webPressed`), siguiendo lo que ya hacen `Chip` y `GChip`: categorías y "Todas" de Suplementos, `Segmented` de `ui.tsx`, barras de `charts.tsx`, tipos de `measurements.tsx` y zonas de `BodyMap.tsx`. axe no marcaba esto; es un estado que faltaba.
3. **Buscador de la Biblioteca** (`exercises.tsx`): el campo medía 36 px de alto dentro de una fila de 52; ahora `minHeight: 44` (la fila no cambia de tamaño).
4. **Canjear código a 320 px** (`redeem.tsx`): en web no hay botón de tienda y la pantalla se desplaza sin nada enfocable; el desplazador recibe `tabIndex={0}` solo en web.

## Sin violaciones desde el principio

Bienvenida y paso 0 del onboarding, todas las pantallas de rutinas, Suplementos con filtro, `/plans`, chat no disponible, privacidad, Ajustes/Legal, Premium, Biblioteca (lista, detalle) y Espalda lista directa: 0 violaciones en las 4 combinaciones, antes y después.

## Teclado (390, claro)

- Onboarding, bienvenida: 3 paradas (las dos tarjetas de camino y "Empezar"), orden visual, con anillo de foco.
- Onboarding, paso 1: 11 paradas (nombre, sexo, año, mayoría de edad, unidades, estatura, peso, Siguiente, Atrás), orden visual, sin trampas. El campo de texto no se midió por anillo propio (usa el borde).
- `/plans`: 4 paradas (Atrás, guía, plan, Biblioteca), con anillo.
- No se probaron las flechas dentro de los grupos de radios (los radios entran todos por Tab, como en la ronda 1 con las pestañas) ni Escape ni modales.

## No cambiado (a propósito)

- **12 objetivos < 44 px**: los 6 interruptores de Ajustes (40x20, 390 y 320). Ya llevan `hitSlop` desde `c2aa3fa`; en web el DOM mantiene el tamaño dibujado, así que la medición los sigue contando. No se tocó. El 44 px real solo aplica en el teléfono y no se verificó allí.
- **`incomplete` de axe**: `color-contrast` (482 nodos-corrida) y `aria-prohibited-attr` (54): mismos falsos positivos de la ronda 1 (sin medición propia de contraste en esta ronda).
- **Chat no disponible, canjear, legal**: sin hallazgos aparte del punto 4.
- Fuera de alcance: `editorial.tsx`, `EdTabBar.tsx`, `TabIcon.tsx`, `src/theme/*` (no se tocaron).

## Pruebas

`src/components/__tests__/a11yRound2.test.tsx` (7 pruebas): `aria-checked` en `OptionCard`, `FormChoice` (radio y casilla), `GCheckLine` y `Segmented` editorial; `webPressed` (web sí, teléfono no) y `aria-pressed` en `Segmented`; alto mínimo del buscador de la Biblioteca. `npx tsc --noEmit && npx eslint . --max-warnings=0 && npx jest`: sin errores, 150 suites.
