# Pedido a ChatGPT: letra más pequeña, pantallas más cortas y modo sencillo/avanzado (SW-14)

Marcos, probando en su Android (1 dic 2026), dijo: la letra está muy grande; las pantallas
son muy largas, con una información tras otra; la gente se pierde; y quiere de verdad una
«versión sencilla y versión avanzada». Hubo una auditoría de solo lectura (agente) revisada
por Claude. Los hallazgos están verificados en el código.

Una rama por bloque: `chatgpt/sw-14a-letra`, `chatgpt/sw-14b-sencillo`, `chatgpt/sw-14c-navegacion`.
Pruebas en verde (tsc, eslint --max-warnings=0, jest, verify:store). Una línea en la sala por bloque.
**Todo lo visual (B y C) se le enseña a Marcos antes, con capturas, y él aprueba.**
No digas que probaste Android/iOS/accesibilidad si no lo hiciste.

## A. Letra (P1) — rama sw-14a-letra
1. **Bug**: `src/app/food.tsx` ~483: «Información nutricional» y «Para 158 g» van en una fila
   sin `flexWrap`, y se pisan. Usa `SectionTitle right={<Small…/>}` (`src/components/ui.tsx:188`) o flexWrap + flexShrink:1.
2. **Opción «Pequeña»**: hoy `TEXT_SCALES = { normal: 1, large: 1.15, xlarge: 1.3 }`
   (`src/theme/index.ts:287`). Añade `small: 0.875`. Toca también `src/lib/types.ts:142`,
   `sanitizeTextSize` en `src/lib/validate.ts:190`, el selector de `src/app/(tabs)/settings.tsx:492-502`
   (4 opciones que quepan en 360 dp) e i18n es/en. Los respaldos/exportación viejos tienen que seguir cargando.
   Agrega tests.
3. Pon un tope al agrandado de Android: hoy app × sistema no tiene límite. Usa `maxFontSizeMultiplier`
   en `src/components/typography.tsx` con un valor moderado (≈1.5, no menos, por accesibilidad).
   Revisa los sitios que miran solo `fontScale` (WinTile.tsx:25, coachServicesEditorial.tsx:218, hoyEditorial.tsx).
4. No cambies el tamaño de quien ya eligió uno. Opcional: en el onboarding, que el usuario elija el tamaño con un ejemplo.

## B. Modo sencillo / avanzado de verdad (P2) — rama sw-14b-sencillo
El modo ya existe (`mode` en `src/store/app.ts:126`, `useAdvanced()`), pero solo afecta a Macros,
Progreso, goals y meal, y el interruptor está escondido a mitad de Ajustes.
- Hazlo visible: arriba en Ajustes y como chip en Macros.
- **Sencillo**:
  - Macros: anillo/balance, comidas y diario. Se ocultan racha, hito, CoachTip, Micros y AdvancedTools.
  - Detalle de alimento: porción, cantidad, comida, kcal y macros. Fibra/azúcar/sodio, Comparar y Ver fuente solo en Avanzado.
  - add.tsx: filas compactas (arte 40 px, 1 línea de detalle).
  - Progreso: semana y peso.
  - Coach: identidad, mensaje y WhatsApp.
  - Ajustes: lo básico arriba y el resto en «Preferencias avanzadas».
- Planes y Coach: ocultar las filas «No disponible»/«Pronto» (4 en Planes, Retos/Mensajes en Coach)
  o juntarlas en una sola línea «Próximamente». **Pregúntale a Marcos cuál prefiere.**
- Nunca se borran datos al cambiar de modo; solo cambia lo que se ve.

## C. Navegación y pantallas cortas (P3) — rama sw-14c-navegacion
- En las pantallas largas (Macros, Coach, Progreso), una fila de iconos pequeños o un control segmentado arriba
  que lleve a cada sección (ancla) o a una sub-pantalla. **Haz 2 maquetas y que Marcos elija.**
- Ajustes: dividir en sub-pantallas (Apariencia y texto, Recordatorios, Datos, Legal).
- Coach: quitar la tarjeta del coach duplicada (repite CoachIdentity) y que PlansBanner y la fila «Planes» no sean lo mismo dos veces.
- Pantallas empujadas: el mismo encabezado en todas (título + atrás). Hoy muchas tienen `title:''` en `src/app/_layout.tsx:137-164`.

## D. Arreglos pendientes de Hoy (del encargo 25 de la PC, rama claude/pc-android-qa-17)
- El sombreado HeroShade de la foto se corta con un borde recto a ~2/3 (sospecha: height="100%" en `src/components/hoyG1.tsx`).
- En días pasados aún salen «Plan de hoy», «comida hoy», «Tu comida de hoy» y «Entrenar hoy». Usa textos neutros cuando el día no es hoy.
- La fecha se repite en el título de micronutrientes.
- Puede ir en la rama sw-14a-letra.
