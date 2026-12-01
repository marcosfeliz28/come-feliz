# SW-10 · revisión de inglés

Fecha: 1 dic 2026. Base: `claude/expo-calorie-counter-app-8ltevm` (`f2ff36dc`).

## Alcance verificado

- `src/i18n/en.ts` y `src/i18n/es.ts` tienen exactamente las mismas claves, incluidas las variantes plurales y los arreglos.
- Los marcadores `{{…}}` coinciden entre idiomas y no hay cadenas vacías.
- La prueba anti-regresión cubre de forma explícita la barra nueva, la bienvenida/selección de camino y los textos de Planes y del paquete único.
- La prueba de texto no traducido recorre todas las cadenas inglesas y rechaza vocabulario español accidental, conservando solo nombres de comida dominicana permitidos.

## Evidencia automatizada

- `src/i18n/__tests__/translations.test.ts`: paridad completa de claves, marcadores y cobertura explícita del texto nuevo.
- `src/i18n/__tests__/untranslated.test.ts`: detector de español accidental en `en.ts`.
- `src/__tests__/screens/i18nKeys.test.ts`: cada clave literal usada por una pantalla existe en ambos idiomas.

No se cambió la intención del texto ni se añadió una promesa de resultados. Esta revisión comprueba cobertura y consistencia técnica; la corrección editorial final por una persona angloparlante sigue siendo recomendable antes de publicar.
