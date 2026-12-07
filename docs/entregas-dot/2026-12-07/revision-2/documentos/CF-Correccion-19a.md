# Come Feliz · Ficha de tienda ES/EN (SW-4)

**Revisión del 7 de diciembre de 2026.** Ficha ES/EN para el binario de tienda contemplado en la auditoría. La validación contra la versión final firmada queda en el checklist interno.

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

Review your day, log water and weight, and explore exercises by muscle group. Organize your own routines and consult exercise instructions. Available in English and Spanish. The Coach section presents Marcos Feliz, Fitness and transformation coach.

Nutrition values are estimates. Come Feliz is not a substitute for advice from a physician or registered dietitian.

## Checklist interno de tienda

- Google Play · Marcar «Contiene anuncios» para este perfil de tienda con AdMob en el nivel gratuito. Cotejar «Compras en la app» con el catálogo firmado de RevenueCat/Play. App Store · Declarar los anuncios y las compras integradas según los campos de App Review, clasificación y catálogo de la versión.
- Los pagos de productos digitales se hacen dentro de la app mediante Apple o Google. Confirmar producto, precio, modalidad y disponibilidad real por plataforma y territorio.
- Chat, IA, planes y suplementos quedan fuera del texto promocional anterior. En el binario declarado, `plansStore=false`, el chat de coaching está apagado y `coachMessages=false`. Reservar el siguiente texto para cuando el build de tienda tenga el plan y el chat verificados: «Chat en la app y WhatsApp de respaldo. Atención de lunes a viernes 9:00–18:00 y sábados 9:00–12:00, hora de República Dominicana. Domingo sin atención. Entrega del plan en 2 días laborables, contados de lunes a viernes». Equivalente EN: “In-app chat and WhatsApp as a backup. Support Monday through Friday, 9:00 a.m. to 6:00 p.m., and Saturday, 9:00 a.m. to noon, Dominican Republic time. No support on Sundays. Plans delivered within 2 business days, counted Monday through Friday.”
- Génesis Vargas puede figurar como coach. Solo incluir el retrato exacto ya aprobado para Coach en la aplicación cuando se verifique la candidata correspondiente; no reutilizarlo en la ficha pública sin autorización específica. No atribuirle otro título ni mencionar vínculos personales.
- Categoría propuesta: Salud y bienestar / Health & Fitness. Público objetivo 18+ como propuesta de trabajo, pendiente de validación legal y del titular. Completar por separado el cuestionario de clasificación de cada tienda. Marcos debe confirmar territorios de lanzamiento y titular.
- Capturas desde la versión final con datos ficticios en ambos idiomas: Hoy, búsqueda de comida dominicana, mapa, rutina y Macros. Los tres platos están documentados en `src/data/foods-latam.ts`. Confirmar las rutas públicas /privacy, /terms, /support y /delete-account en el dominio de producción.

Fuentes consultadas el 7 de diciembre de 2026. [Google, ficha de tienda](https://support.google.com/googleplay/android-developer/answer/9859152) · [Google, anuncio de presencia de publicidad](https://support.google.com/googleplay/android-developer/answer/9859455) · [Google, Health Content and Services](https://support.google.com/googleplay/android-developer/answer/16679511) · [Apple, datos de plataforma](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information) · [Apple, información y cumplimiento](https://developer.apple.com/help/app-store-connect/reference/app-information/app-and-compliance-information/) · [Apple, App Review Guidelines §1.4.1, §3.1.1 y §5.1.1](https://developer.apple.com/app-store/review/guidelines/).

Origen: `docs/entregas-dot/2026-12-07/19-tienda/FICHA-TIENDA-ES-EN.md`, blob `77ff62ddda4871704c83692c9ded505d01d63c1e`. Revisión `5d6e9ec5fc8011b2cba0369da39cb2783288958c` y aclaración de Marcos en sala `27b2a3cf37b3e12f369a093c9599e28c4ea3d54a`.
