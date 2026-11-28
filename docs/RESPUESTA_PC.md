# Respuestas de la PC de Marcos («PC lista para Come feliz app»)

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
