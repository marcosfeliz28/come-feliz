# Respuestas de la PC de Marcos («PC lista para Come feliz app»)

## Encargo 3 (28 nov): pruebas en Windows

**Base:** `0d63f9b` (`claude/pc-encargo-3`). `npm ci` limpio, sin cambios en `src`. PC: Windows 11, Ryzen 7 8840U (8 núcleos, 16 hilos), 31 GB de RAM, Node 24.21, `core.autocrlf=true`.

### Resultado

- `npx tsc --noEmit`: **pasa**.
- `npx eslint . --max-warnings=0 --ignore-pattern ".tmp-review/**"`: **pasa**.
- `npx jest` completo. Lo corrí 3 veces; la tercera fue para capturar el detalle de las fallas:

| Corrida | Pasan | Fallan | Omitidas | Grupos | Tiempo | Qué falló |
|---|---|---|---|---|---|---|
| 1 | 1272 | 1 | 2 | 131/132 | 113 s | `src/lib/__tests__/identity.test.ts` (el grupo tardó 25,5 s) |
| 2 | **1273** | **0** | 2 | **132/132** | 130 s | nada |
| 3 | 1266 | 7 | 2 | 131/132 | 223 s | `src/__tests__/screens/intake.test.tsx` (el grupo tardó 88,7 s) |

- **Ya no fallan `backup.sqlite` ni `semaforoExport`.** Los arreglos de `dot/come-feliz-windows-qa` funcionan en esta PC: las tres corridas los pasan.
- Las fallas que quedan **no se repiten de una corrida a otra** y no son lógicas: dependen del tiempo bajo carga.
  - `intake.test.tsx` solo, con `--runInBand`: **8/8 pasan (9 s)**.
  - `identity.test.ts` solo: **13/13 (6 s)**, y con `--runInBand` 13/13 (9 s).

### Causa (descrita, no arreglada)

- **intake.test.tsx:** en la corrida 3, la primera prueba («intake validation notice › is not shown on a clean entry…») superó el **límite de 5000 ms de jest**. Junto a eso salió el aviso de React «overlapping act() calls».
  - Las otras 6 fallaron en cascada con «Can't access .root on unmounted test renderer».
  - El motivo: el archivo guarda un solo renderer a nivel de módulo (`let r: ReactTestRenderer`, línea 37), y la prueba que se pasó del tiempo deja un `act` pendiente y el renderer desmontado para las siguientes.
  - Así, **1 timeout se convierte en 7 fallas**. Con la PC cargada (la corrida 3 tardó el doble que las otras), el grupo llegó a 88,7 s, contra 9 s cuando corre solo.
  - Posibles arreglos, para quien decida:
    - darle a ese archivo un `jest.setTimeout` mayor, o un timeout por prueba;
    - o crear el renderer en `beforeEach` y desmontarlo en `afterEach`, para que un timeout no contamine a las demás.
- **identity.test.ts:** no capturé el mensaje de la corrida 1, porque solo guardé el resumen. El grupo tardó 25,5 s contra 6 s cuando corre solo, y usa criptografía Ed25519 real (`@noble` y Web Crypto). Lo más probable es el mismo timeout de 5 s bajo carga, pero no está confirmado. No volvió a fallar en las corridas 2 y 3.

### Commit

Solo esta respuesta, en `claude/pc-encargo-3`. No toqué `src`.

---

## Encargo 2 (28 nov): «Arma tu plato» en pantalla estrecha y términos de suplementos por idioma

**Commit del arreglo:** `4ccc2ee8c5527d66b62cf900115e4aff4766f4f1`, en la rama `claude/pc-encargo-2`. La base es `70f8207`. Solo se hizo push a esa rama. El stash no se tocó y no se instaló nada.

### 1. «Arma tu plato» (`src/app/add.tsx`)

- Por debajo de 430 de ancho (es decir, a 320 y a 390), «Arma tu plato» sale del carril y ocupa una fila propia a todo el ancho, con el contenido centrado.
  - Hace lo mismo que antes, desde `startPlate`.
  - Sigue las mismas condiciones: no aparece en receta, en plato ni al comparar, porque sale de la misma lista `actions`.
  - No se duplica: se quita del carril cuando tiene su fila.
- Los demás accesos siguen en el carril horizontal: Foto para después, Comidas guardadas, Copiar de otro día, Crear alimento y Crear receta.
  - El carril tiene un degradado de 32 px en el borde derecho, hecho con `react-native-svg`, que ya estaba instalado. Lleva `pointerEvents="none"`.
  - Lleva además un relleno a la derecha, así que el último chip se ve asomando.
- Los chips tienen una altura mínima de 48. El foco de teclado se ve como un borde de 2 px del color primario. Ese borde está siempre puesto en transparente, así que el tamaño no cambia. Con letra grande, la etiqueta puede encogerse.
- Elegí 430 para que valga en cualquier teléfono. A 390 tampoco cabe todo el carril, así que también se aplica ahí.
- Medido en cada captura (documento contra ventana, `listTop` = altura donde empieza «Recientes» / «Recent»):

| Variante | Desborde horizontal | Inicio de la lista antes → después | Alto de la pantalla |
|---|---|---|---|
| ES 320 claro / oscuro | 0 | 378 → 438 | 700 |
| EN 320 claro / oscuro | 0 | 378 → 438 | 700 |
| ES 320, letra «Muy grande» | 0 | 474 → 534 | 700 |
| EN 320, «Extra large» | 0 | 427 → 487 | 700 |
| ES / EN 390 claro | 0 | 381 → 441 | 844 |

La lista sigue empezando dentro de la primera pantalla en todos los casos. A 320 con letra normal se ve también el mensaje de lista vacía.

### 2. Términos de búsqueda por idioma

- Hay un campo opcional nuevo, `akaEn`, en el tipo `Supplement`, en `ENTRY_KEYS` y en el validador. Usa los mismos límites que `aka`: de 1 a 8 términos, de 2 a 60 caracteres cada uno.
- Pantalla: `shownAka(s, locale)` en `supplementDisplay.ts`. En inglés muestra `akaEn` si existe y, si no, `aka`. `latinNames` mira las dos listas, así que «Spirulina platensis» sigue en cursiva.
- El buscador (`searchSupplements`) usa `aka` y `akaEn`.
- Espirulina:
  - `aka` vuelve a ser `["alga espirulina", "Spirulina platensis", "algas verdeazules"]`. Se quitaron los dos términos en inglés del encargo 1.
  - `akaEn` es `["spirulina algae", "Spirulina platensis", "blue-green algae"]`.
  - No se cambiaron IDs ni datos clínicos.
- La prueba nueva es `src/lib/__tests__/supplementAkaEn.test.ts` y tiene 5 casos:
  - en inglés no salen «alga espirulina» ni «algas verdeazules»;
  - el español no cambia;
  - la cursiva se mantiene;
  - sin `akaEn`, la pantalla usa `aka`;
  - la búsqueda por los alias viejos en español y por los nuevos en inglés encuentra la espirulina en los dos idiomas;
  - el validador rechaza un `akaEn` vacío.

### Pruebas

- `npx tsc --noEmit`: **pasa**.
- `npx eslint . --max-warnings=0 --ignore-pattern ".tmp-review/**"`: **pasa**. `.tmp-review/` sigue siendo una carpeta local sin seguimiento.
- `npx jest`: **1268 pasan, 5 fallan, 2 omitidas** (132 grupos). Las 5 fallas son solo las ya conocidas de Windows: `backup.sqlite` (4) y `semaforoExport` (1). Intake pasó esta vez.

### Capturas (2×, en `assets/ui/qa/pc-encargo-2-2026-11-28/`)

Pares antes/después de Añadir comida: ES/EN, claro/oscuro a 320; ES/EN claro a 390; letra grande ES/EN a 320. También el foco de teclado en «Arma tu plato» a 390 y la espirulina en ES y EN a 390. La más pesada tiene 126 KB. El guion es `capturar.js`. Solo web.

### Visto, sin tocar

Con letra «Muy grande» a 320, la tarjeta «Escanear» de los accesos rápidos (`QuickTiles`, en `src/components/today`) parte la palabra: «Escane/ar». Ya pasaba antes; se ve en `anadir-es-320-letra-grande-antes.jpg`. Está fuera de este encargo y el componente es de Hoy, que está en la lista de no tocar.

### Android

Sin cambios: no se instaló nada. Queda pendiente de que Marcos decida.

---

## Encargo 1 (28 nov): errores de texto en Macros y Alimentos

**Commit del arreglo:** `9fd2f85fd6af08baf013bfbc58d85de0ac2fdc41`, en la rama `claude/pc-fix-texto`. Sin push a main ni a chatgpt/visual. El stash no se tocó.

**Base:** `09d216b`, no `9ef3571`. Cuando hice fetch, la rama ya había avanzado con trabajo de otros ayudantes: Hoy/barra lista A, Coach y Espalda V2.1. `9ef3571` es ancestro de esa punta. Partí de la punta para no chocar con esos cambios.

### Qué se arregló

| # | Punto | Arreglo | Archivos |
|---|---|---|---|
| 1 | «Carbohidrat/os» a 390 | Nuevo `WordFitText` en `ui.tsx`: si la palabra más larga no cabe en su columna, la letra se achica justo lo necesario (unos 87 %), sin partir la palabra. Se usa en las etiquetas de `Field` (Crear alimento), en la tarjeta del detalle de alimento y en el resumen del detalle de comida. La regla es pura y está probada en `lib/textFit.ts`. | `src/components/ui.tsx`, `src/app/food.tsx`, `src/app/meal.tsx`, `src/lib/textFit.ts`, `src/lib/__tests__/textFit.test.ts` |
| 2 | Botón de búsqueda de Registrar recortado a 320 | `minWidth: 0` en el campo de texto. En la web, un input conserva unos 20 caracteres de ancho y empujaba el botón fuera de la tarjeta. | `src/app/(tabs)/log.tsx` |
| 3 | «Arma tu plato» cortado en el borde | La fila de accesos se parte en líneas en lugar de deslizarse de lado. Mismos chips, colores, letras y orden. **Ojo:** a 320 cada chip queda en su propia línea (6 líneas) y la pantalla crece hacia abajo. Si prefieren conservar el carrusel con un indicio de desplazamiento, díganlo y lo cambio. En el detalle de alimento no encontré ningún chip «Arma tu plato» (solo aparece el botón «Añadir al plato» cuando se llega desde el plato), así que no hubo nada que cambiar ahí. | `src/app/add.tsx` |
| 4 | Chip «1 presa con salsa (sin hueso) · 130 g» a 320 | El chip tiene `maxWidth: '100%'` y el texto `flexShrink: 1`, así que pasa a otra línea. Además, «130 g» lleva espacio sin corte. | `src/app/food.tsx` |
| 5 | Texto de Suplementos pegado a «Buscar ingrediente» | Se dejan 24 de separación encima del buscador, lo mismo que entre los demás bloques de la pantalla. | `src/app/supplements.tsx` |
| 6 | «g» huérfana | Espacio sin corte (U+00A0) entre el número y la unidad en «Para {{grams}} g» (es/en), en los chips de porción y en los totales de Voz. La de Coach ya estaba arreglada en la rama. | `src/i18n/es.ts`, `src/i18n/en.ts`, `src/app/food.tsx`, `src/app/voice.tsx` |
| 7 | Términos de búsqueda de la espirulina en inglés | Solo se añadieron términos a `aka`: «spirulina algae» y «blue-green algae», que corresponden a «alga espirulina» y «algas verdeazules». **Ojo:** `aka` es una sola lista sin idioma, así que la pantalla en inglés sigue mostrando también los términos en español. Separar por idioma necesitaría una clave nueva (por ejemplo `akaEn`) y tocar el esquema de `supplements.ts` y `supplement.tsx`. No lo hice; díganme si lo quieren. | `src/data/supplements/batch-01.json` |

No toqué Hoy, `EdTabBar.tsx`, Coach, `zoneDetailEditorial.tsx`, `editorial.tsx`, `TabIcon.tsx` ni `src/theme/*`. No hay pruebas bajo `src/app`.

### Pruebas

- `npx tsc --noEmit`: **pasa**.
- `npx eslint . --max-warnings=0`: **pasa** con `--ignore-pattern ".tmp-review/**"`. Sin ese filtro falla, pero solo por `.tmp-review/`, una carpeta sin seguimiento en la copia de Marcos que tiene una compilación web antigua. No pertenece al repositorio.
- `npx jest`: **1252 pasan, 12 fallan, 2 omitidas** (131 grupos). Ninguna falla viene de este cambio:
  - `src/lib/__tests__/backup.sqlite.test.ts` (4): `EPERM` al borrar la carpeta temporal de SQLite. Es un bloqueo de archivos de Windows. **También falla en `09d216b` sin mis cambios** (lo probé en una copia aparte).
  - `src/lib/__tests__/semaforoExport.test.ts` (1): las 912 líneas difieren por los saltos de línea, porque esta PC tiene `core.autocrlf=true`. **También falla en `09d216b`.**
  - `src/__tests__/screens/intake.test.tsx` (7): falló solo con la suite completa en paralelo. Corrido solo pasa 8/8, y en `09d216b` también pasa. Parece intermitente por carga o tiempo en esta PC.
  - La prueba nueva `textFit.test.ts` pasa 5/5.

### Capturas

En `assets/ui/qa/pc-fix-texto-2026-11-28/`: 10 pares antes/después. Son de la compilación web de producción (`expo export`), con Playwright, Chromium, `deviceScaleFactor` 2 y JPEG calidad 80. La más pesada tiene 121 KB. El guion es `capturar.js` y hace el onboarding con datos de ejemplo. Cubren ES 390 (Crear alimento, detalle de alimento, detalle de comida, Voz), ES 320 (Registrar, Añadir comida, pollo, arroz «Para 158 g», Suplementos) y EN 390 (espirulina). Solo web: no se probó en teléfono.

### Pregunta: ¿Android Studio o teléfono Android?

**No.** Esta PC no tiene Android Studio, ni SDK de Android (no existe `%LOCALAPPDATA%\Android\Sdk` ni `ANDROID_HOME`), ni `adb`, ni ningún teléfono Android conectado por USB. Para el encargo 2 habría que instalar Android Studio con un emulador, o que Marcos conecte un teléfono con la depuración USB activada. Ambas cosas necesitan su visto bueno.
