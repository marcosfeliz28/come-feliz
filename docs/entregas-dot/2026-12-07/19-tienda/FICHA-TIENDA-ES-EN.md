# Come Feliz · Ficha de tienda ES/EN (SW-4)

**Borrador de producción, 7 dic 2026.** Validar contra el binario final firmado, no contra QA ni preview. No se ha enviado a las tiendas.

| Campo | Español | English |
|---|---|---|
| Nombre (30) | Come Feliz: Calorías y Macros | Come Feliz: Calories & Macros |
| Subtítulo Apple (30) | Diario de comidas y rutinas | Food diary and workouts |
| Descripción breve Play (80) | Registra tus comidas, calcula macros y organiza tus rutinas de entrenamiento. | Log meals, calculate macros, and organize your workouts. |
| Promoción Apple (170) | Lleva tu diario con tus comidas de casa y consulta tus rutinas en español o inglés. | Log your home-cooked favorites and see your workout routines in English or Spanish. |
| Palabras clave Apple (100 bytes) | diario de comidas,comida dominicana,proteína,entrenamiento,agua,peso | food diary,Dominican food,protein,workouts,water,weight |
| Notas de versión | Diario de comidas, cálculo de macros y biblioteca de ejercicios en español e inglés. | Food diary, macro calculator, and exercise library in English and Spanish. |

## Descripción (ES)
Come Feliz reúne tu diario de comidas, el cálculo de calorías y macros y tus rutinas de entrenamiento. Busca comidas dominicanas y latinas como mangú, moro de guandules y habichuelas rojas guisadas. Ajusta la porción y revisa los valores antes de guardar.

Consulta tu día, registra agua y peso y explora ejercicios por zona muscular. Organiza tus propias rutinas y consulta las fichas de los ejercicios. Está disponible en español e inglés. En la sección Coach puedes conocer a Marcos Feliz, Coach de fitness y de transformación.

Los valores nutricionales son aproximados. Come Feliz no sustituye la orientación de un médico o nutricionista.

## Description (EN)
Come Feliz brings together your food diary, calorie and macro calculator, and workout routines. Find Dominican and Latin foods such as mangú (mashed green plantains), rice with pigeon peas, and stewed red beans. Adjust the serving and review the estimates before saving.

Review your day, log water and weight, and explore exercises by muscle group. Organize your own routines and consult exercise instructions. Available in English and Spanish. The Coach section presents Marcos Feliz, a fitness and transformation coach.

Nutrition values are estimates. Come Feliz is not a substitute for advice from a physician or registered dietitian.

## Campos internos (no pegar en la descripción)
- Categoría: Salud y bienestar / Health & Fitness. Confirmar territorios, edad y titular. No inferir alcance mundial.
- Google Play: marcar «Contiene anuncios» si la versión gratuita habilita AdMob. Verificar las compras integradas por plataforma contra el binario y el catálogo de release. Solo si ambos pasan, añadir: «La versión gratuita muestra anuncios. Hay compras opcionales dentro de la app; los niveles de pago activos no muestran anuncios» / “The free tier shows ads. Optional in-app purchases are available; active paid tiers do not show ads.”
- No anunciar chat, funciones de IA, planes, suplementos ni beneficios que no estén operativos y validados.
- Capturas de la versión final con datos ficticios: Hoy, comida dominicana, mapa, rutina y Macros, ES/EN. Génesis Vargas puede figurar como coach; no publicar su retrato ni el conjunto de imágenes de Coach sin la autorización de imagen aplicable. Validar también permisos de fotos de suplementos.
- Confirmar los tres platos en el binario final; existen en `src/data/foods-latam.ts`. Comprobar que el dominio de producción y las rutas /privacy, /terms, /support y /delete-account sean accesibles sin iniciar sesión. No enviar un enlace no verificado.
- Referencias: [Google, ficha de tienda](https://support.google.com/googleplay/android-developer/answer/9859152), [Apple, información de plataforma](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information), [Apple, nombre y subtítulo](https://developer.apple.com/help/app-store-connect/reference/app-information/app-and-compliance-information/).
