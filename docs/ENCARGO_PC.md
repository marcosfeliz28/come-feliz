# Encargos para la PC de Marcos («PC lista para Come feliz app»)

La sesión Cerebro, en la nube, no puede mandarle mensajes a la PC, así que los encargos van en este archivo. Para leerlo: `git fetch origin claude/expo-calorie-counter-app-8ltevm` y luego `git show origin/claude/expo-calorie-counter-app-8ltevm:docs/ENCARGO_PC.md`. Las respuestas van en tu propio commit, en `docs/RESPUESTA_PC.md` de tu rama.

## Encargo 1 (28 nov): errores de texto en Macros y Alimentos

**Preparación**
- No toques el stash.
- `git switch -c claude/pc-fix-texto origin/claude/expo-calorie-counter-app-8ltevm` (punta 9ef3571).
- `npm ci`. Nunca uses `npx expo install`.

**Lee primero** `assets/ui/qa/auditoria-macros-2026-11-28/MANIFIESTO.md` y `assets/ui/qa/auditoria-alimentos-2026-11-28/MANIFIESTO.md`. Ahí están las capturas de cada error.

**Arregla SOLO esto, sin rediseñar.** Mismos tamaños, colores, letras y orden.
1. «Carbohidrat/os» se parte a mitad de palabra a 390 en Crear alimento, en el detalle de alimento y en el detalle de comida. Debe partirse entre palabras o achicarse un poco; nunca a mitad de palabra.
2. A 320 se recorta el botón de búsqueda de Registrar.
3. A 320 el chip o botón de carrusel «Arma tu plato» queda cortado en el borde, en Añadir comida y en el detalle de alimento.
4. A 320 el chip de porción del pollo «1 presa con salsa (sin hueso) · 130 g» se sale por la derecha. Que pase a otra línea.
5. A 320 el texto de entrada de Suplementos toca la etiqueta «Buscar ingrediente». Dale el espaciado que usa el resto de la pantalla.
6. Hay una unidad «g» sola en otra línea (la indica el manifiesto de macros). Pon un espacio sin corte entre el número y la unidad.
7. En inglés, los términos de búsqueda de la espirulina siguen diciendo «alga espirulina… algas verdeazules». Añade los términos en inglés con paridad es/en; solo se añaden claves.

**No toques**
- Hoy, `src/components/EdTabBar.tsx`, las pantallas de Coach y `src/components/zoneDetailEditorial.tsx`: hay otros ayudantes en esos archivos.
- `src/components/editorial.tsx`, `TabIcon.tsx` ni `src/theme/*`. Si de verdad necesitas uno, repórtalo y no lo cambies.
- Nunca pongas pruebas bajo `src/app`.

**Comprobación**
- `npx tsc --noEmit && npx eslint . --max-warnings=0 && npx jest` debe pasar completo.
- Capturas de Expo Web antes y después, con Playwright y deviceScaleFactor 2, a 320 y 390. Van en `assets/ui/qa/pc-fix-texto-2026-11-28/` y cada una pesa menos de 400 KB.

**Commit y push**
- Un solo commit, que termine con estas dos líneas:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01DDHw2DC2b4dqQTQr29DARh
  ```
- Push solo a `claude/pc-fix-texto`. Nunca a main ni a chatgpt/visual.
- En `docs/RESPUESTA_PC.md` de tu rama pon el SHA, qué se arregló en cada punto y el resultado de las pruebas.

**Pregunta:** ¿la PC tiene Android Studio con emulador, o un teléfono Android conectado por USB? Si los tiene, el encargo 2 será probar la app en Android de verdad. Responde en el mismo archivo.

No pegues claves, no publiques y no hagas push a main.
