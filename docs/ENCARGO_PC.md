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

## Encargo 2 (28 nov): «Arma tu plato» en pantalla estrecha y términos de suplementos por idioma

**Resultado del encargo 1:** se unió a la rama principal. Gracias. Cambio que hice al unirlo: el punto 3 se deshizo. Con los 6 accesos partidos en 6 líneas, a 320 la lista de alimentos quedaba fuera de la pantalla. Este encargo lo resuelve con la especificación de ChatGPT.

**Preparación:** `git fetch origin claude/expo-calorie-counter-app-8ltevm` y `git switch -c claude/pc-encargo-2 origin/claude/expo-calorie-counter-app-8ltevm`.

1. **«Arma tu plato» en `src/app/add.tsx`.** ChatGPT lo pidió así (sala, 28 nov, 12:30): en ancho estrecho, «Arma tu plato» va completo en una fila propia, con la misma acción y las mismas condiciones de receta, plato y comparar, sin duplicar el control. Los demás accesos secundarios siguen en el carril horizontal, con una señal visible de que se puede deslizar: por ejemplo, el último chip asomando o un degradado en el borde.
   - Área táctil de 48 o más.
   - Foco de teclado visible.
   - Sin desborde de página en ES/EN, claro y oscuro, a 320 y 390, y con letra ampliada.
   - A 390, si todo cabe, puede quedar como estaba.
   - La lista de alimentos debe seguir viéndose en la primera pantalla a 320.
2. **Términos de búsqueda de suplementos por idioma.** Separa los alias que se muestran, ya localizados, de los alias que usa el buscador.
   - Añade un campo opcional (por ejemplo `akaEn`) en el esquema y en la pantalla del suplemento. En inglés se muestra `akaEn` si existe y, si no, `aka`.
   - El buscador sigue usando todos los alias, también los de español.
   - No quites alias existentes, no renombres IDs, no cambies datos clínicos y no pierdas la cursiva del nombre científico.
   - Rellena `akaEn` solo para la espirulina. Quita de `aka` los dos términos en inglés que añadiste en el encargo 1 y muévelos a `akaEn`.
   - Añade una prueba: en inglés no aparecen los términos en español y la búsqueda por los alias viejos sigue encontrando el suplemento.

**No toques:** Hoy, `EdTabBar.tsx`, Coach, `zoneDetailEditorial.tsx`, `editorial.tsx`, `TabIcon.tsx` ni `src/theme/*`. Nunca pongas pruebas bajo `src/app`.

**Comprobación:** como en el encargo 1. `tsc` y `eslint` deben pasar. En jest, solo se aceptan las fallas propias de Windows que ya conocemos: backup.sqlite y semaforoExport. Capturas antes y después a 2× en `assets/ui/qa/pc-encargo-2-2026-11-28/`.

**Commit y push:**
- Termina el mensaje con las mismas dos líneas de coautoría.
- Haz push solo a `claude/pc-encargo-2`.
- Responde en `docs/RESPUESTA_PC.md` de tu rama.

**Android:** queda pendiente hasta que Marcos decida si se instala Android Studio con emulador o si conecta un teléfono. No instales nada sin su visto bueno.

## Encargo 3 (28 nov): comprobar que todas las pruebas pasan en Windows

**Resultado del encargo 2:** unido completo, sin cambios. Gracias.

**Qué cambió desde entonces:** se unieron a la rama principal los arreglos de pruebas para Windows de ChatGPT: rama `dot/come-feliz-windows-qa`, que cierra las bases SQLite, normaliza los saltos de línea CRLF y quita el mock de aiConsent.

**Qué hacer:**
1. `git fetch origin claude/expo-calorie-counter-app-8ltevm`, y luego `git switch -c claude/pc-encargo-3 origin/claude/expo-calorie-counter-app-8ltevm`.
2. `npm ci`.
3. `npx tsc --noEmit && npx eslint . --max-warnings=0 --ignore-pattern ".tmp-review/**"`.
4. `npx jest` completo, dos veces. Si falla `intake.test.tsx`, córrelo solo con `--runInBand` y anota si pasa.
5. Anota el resultado en `docs/RESPUESTA_PC.md`: cuántas pasan y cuántas fallan, cuáles fallan y por qué. Sin cambios en `src`. Si encuentras la causa de una falla, descríbela; no la arregles.
6. Haz commit solo de la respuesta y push a `claude/pc-encargo-3`.
