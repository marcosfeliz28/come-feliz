# Come Feliz · SW-4 · Borrador de ficha de tienda ES/EN

**Estado:** borrador editorial para revisión; no publicado. Base de evidencia: `candidata-6`, `6c3dc7218b54c9a8ade13c8283242f2167acce00` (árbol `00dea1dc2dfb6ec44b4d9a14a4b309b2ce15b2a9`). Es una candidata **solo QA**; no equivale a un AAB/IPA firmado para tienda. Sin capturas nuevas en esta entrega.

## Español

| Campo | Texto | Longitud |
|---|---|---:|
| Nombre | Come Feliz: Calorías y Macros | 29/30 |
| Subtítulo (App Store) | Diario de comida y porciones | 28/30 |
| Descripción corta (Google Play) | Registra comidas y porciones, y sigue tus calorías y macros con comida latina. | 78/80 |
| Palabras clave (App Store) | `nutrición,alimentos,mangú,dominicana,latina,proteína,agua,peso,hábitos` | 74/100 bytes |

**Descripción larga** (892 caracteres):

Come Feliz te ayuda a llevar un diario de comidas sin dejar de comer lo que te gusta. Registra lo que comes y consulta tus calorías, proteínas, carbohidratos y grasas con alimentos de uso común y platos de casa como el mangú, el moro de guandules y las habichuelas guisadas.

ANOTA A TU MANERA
• Organiza tus comidas por desayuno, almuerzo, cena y meriendas.
• Ajusta la cantidad al tamaño de tu porción y revisa el cálculo antes de guardar.
• Consulta la fuente del alimento cuando esté disponible.

SIGUE TU DÍA
• Consulta lo registrado y compáralo con tus metas de calorías y macros.
• Lleva un registro de agua y peso para ver tus hábitos con el tiempo.
• Usa la app en español o inglés.

Come Feliz se creó con Marcos Feliz, coach de fitness y de transformación. Los valores nutricionales son aproximados. La app no da diagnósticos ni sustituye la orientación de un profesional de salud.

**Notas de la versión** (143 caracteres):

Registra tus comidas por porción, consulta tus calorías y macros del día y lleva un seguimiento de agua y peso. Disponible en español e inglés.

## English

| Field | Copy | Length |
|---|---|---:|
| Name | Come Feliz: Calories & Macros | 29/30 |
| Subtitle (App Store) | Food diary and portions | 23/30 |
| Short description (Google Play) | Log meals and portions, and track calories and macros with Latin foods. | 71/80 |
| Keywords (App Store) | `meal log,dominican,latin,protein,water,weight,nutrition,habit tracker` | 69/100 bytes |

**Full description** (829 characters):

Come Feliz helps you keep a food diary while eating the foods you enjoy. Log your meals and see calories, protein, carbohydrates, and fat for everyday foods and home-style dishes such as mangú, rice with pigeon peas, and stewed beans.

LOG MEALS YOUR WAY
• Organize your meals into breakfast, lunch, dinner, and snacks.
• Adjust the amount to match your portion and check the values before saving.
• See the food’s source when it’s available.

KEEP TRACK OF YOUR DAY
• Review what you logged and compare it with your calorie and macro goals.
• Log water and weight to see your habits over time.
• Use the app in Spanish or English.

Come Feliz was created with Marcos Feliz, a fitness and transformation coach. Nutrition values are estimates. The app does not provide diagnoses or replace guidance from a healthcare professional.

**Release notes** (127 characters):

Log your meals by portion, review your daily calories and macros, and track water and weight. Available in Spanish and English.

## Para revisión interna: evidencia y exclusiones

- Base editorial: [SW-4 original](https://github.com/marcosfeliz28/come-feliz/blob/09df1c702a56cf45ff1e03071cf59b6fcb6a4fd6/docs/FICHA_TIENDA_BORRADOR.md). Código inspeccionado en candidata-6: `src/app/(tabs)/today.tsx`, `food.tsx` (porciones y fuente), `src/data/foods-latam.ts` (catálogo), `src/app/(tabs)/progress.tsx`, `weight.tsx`, Ajustes e i18n. No se afirma un conteo comercial, porque el alcance de la build de tienda aún debe medirse. El texto evita promesas de resultados y etiquetas profesionales que no corresponden.
- La ficha no anuncia foto con IA, cobros, anuncios o ausencia de ellos, Chat/Coach, ni entrega de planes/retos, suplementos, recetario, RepDB, videos, atlas 3D, escáner o respaldo sin verificar. En QA están desactivados los cobros y las rutas condicionadas pertinentes; la cámara está bloqueada en QA. La búsqueda bajo demanda por Open Food Facts no demuestra disponibilidad comercial del escáner ni permite decir que toda la app funciona sin red.
- Cambios internos reportados en [LEEME de candidata-6](https://github.com/marcosfeliz28/come-feliz/blob/09df1c702a56cf45ff1e03071cf59b6fcb6a4fd6/assets/ui/qa/candidata-6/LEEME.md): el visor PDF abre en tarea Android separada; fotos propias cuando no hay un par aprobado; la ruta antigua de ejercicios ofrece una ficha en vez de quedar vacía; «Más» conserva legibilidad con letra grande. **No pegarlos como novedades públicas** hasta que consten en el AAB/IPA revisado y se hayan probado sus rutas. No se presume que sea el primer lanzamiento.
- Puerta previa a publicar: comprobar en el binario de tienda exacto los recorridos anunciados en ambos idiomas, pantalla a pantalla, revisar privacidad/Soporte, permisos y derechos de arte, generar capturas nuevas de esa build en la PC y confirmar texto de lanzamiento con Claude y Marcos. Nada enviado a consolas.
- Metadatos: [Google Play: nombre y descripciones](https://support.google.com/googleplay/android-developer/answer/9859152), [Google Play: 500 caracteres por idioma para notas](https://support.google.com/googleplay/android-developer/answer/9859348), [App Store: nombre/subtítulo](https://developer.apple.com/help/app-store-connect/reference/app-information/app-and-compliance-information/), [App Store: descripción, palabras clave en bytes y notas de versión](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information/). Google Play no recibe este campo de palabras clave; no se copian listas de términos en las descripciones.