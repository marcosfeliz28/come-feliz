# Tarea 9 · Revisión editorial EN/ES de 20 pantallas y flujos

Lectura estática del recurso de traducción en la rama de Claude: `src/i18n/en.ts` blob `fb45832503aa84bd7f69ed945a470f4431f59f6c`, ES `e71214cf1ae94853962bedd91d8fc84dd3e38f42`. Una muestra de cadenas por flujo, no una prueba en teléfono. **NO PROBADO**: render, truncado, accesibilidad, compras, backup y navegación. No se editó traducción, código, precio, horario ni comportamiento.

| Pantalla / flujo | Clave | Línea EN / ES | Actual EN (o fragmento) | Sugerencia | Motivo / condición |
|---|---|---|---|---|---|
| Hoy | editorial.mealCardTitleDay | 244 / 242 | Meal for this day | Meal for the selected day | Evita la traducción literal; conserva singular. |
| Bienvenida | onboarding.pathTitle | 464 / 462 | What would you like to do? | Sin cambios | Natural y fiel al ES. |
| Diario | diary.saveMeal | 487 / 485 | Save {{meal}} as a meal | Save {{meal}} for later | Confirma que la acción crea una comida reutilizable; conserva placeholder. |
| Agregar alimento | add.networkError | 585 / 583 | Couldn’t connect. Check your internet. | Couldn’t connect. Check your internet connection. | Completa la instrucción sin atribuir causa. |
| Ficha de alimento | food.incomplete | 627 / 625 | This product is missing data for: {{fields}}. It counts as 0 g; check the label if you can. | Missing nutrition data: {{fields}}. The app counts missing values as 0 g. Check the label if you can. | Aclara que cero es un cálculo, no composición confirmada. |
| Escáner | scan.webTitle | 681 / 679 | The barcode scanner is only in the phone app | Barcode scanning is only available in the mobile app | Conserva la distinción web/móvil. |
| Foto IA | photo.addSelected | 872 / 870 | Add {{count}} to diary | Add selected items to your diary | Si se conserva el contador, usar pluralización por clave y conservar {{count}}. No tocar condiciones de permiso/cobro. |
| Receta | recipe.resumeBody | 955 / 953 | Do you want to continue it? | Keep editing this recipe? | Concreta la acción del borrador. |
| Peso | weight.chartTitle | 960 / 958 | Your logged weight | Weight history | Usar solo si el gráfico muestra una serie y no una lectura aislada; comprobar en móvil. |
| Progreso | progress.loadError | 979 / 977 | We couldn’t read your progress. Nothing was changed. | We couldn’t load your progress. Nothing changed. | Lenguaje natural para carga fallida. |
| Coach | coach.reviewText | 1022 / 1020 | Look over your information calmly | Take a moment to review your summary. | No cambia qué comparte ni a quién. |
| Ajustes / datos | settings.dataHint | 1203 / 1201 | On iPhone it is not in iCloud Backup | On iPhone, your diary isn’t included in iCloud Backup. | Aclarar el referente solamente tras confirmar el comportamiento en candidata firmada; no cambiar política de backup. |
| Cuenta | account.linkedTitle | 1265 / 1263 | Linked with {{provider}} | Linked to {{provider}} | Conserva proveedor. |
| Entrenar / mapa | workout.zoneDetailSubtitle | 1686 / 1684 | Explore this zone’s exercises | Browse exercises for this area | Usar body area/area como en la introducción; Reps y Log a set se conservan como vocabulario de gimnasio. |
| Mis rutinas | routines.empty | 1829 / 1827 | You have no routines yet. Create the first one. | No routines yet. Create your first one. | Describe estado vacío y acción sin agregar función. |
| Comparar récords | compareRecords.metric.volume | 1957 / 1955 | Volume (kg × reps) | Training volume (kg × reps) | Conservar kg en textos hasta confirmar que el cálculo está normalizado; si es dinámico, resolver en ambas lenguas y probar. |
| Suplementos | supplements.intro | 1982 / 1980 | What the most popular supplements are, what people use them for, and what the scientific evidence says. | Explore supplements, common uses, and what the scientific evidence says. | Cambiar también «más populares» en ES si se acepta: no hay ranking de uso. Mantener aviso informativo. |
| Comparar alimentos | compareFoods.title | 2104 / 2102 | Side by side | Compare foods | ‘Side by side’ puede quedar como subtítulo. Sin cambios a comparaciones. |
| Armar plato | plateBuilder.intro | 2120 / 2118 | Nothing is saved until you tap «Save». | Nothing is logged until you tap “Save all to {{meal}}.” | Escoger solución de UX que no agregue placeholder sin pasarlo; alternativa neutra ‘Use the button below to log your plate.’ Validar con el botón real. |
| Planes / retos | plans.guideTitle | 2612 / 2610 | 21-day challenge | Sin cambio automático | La traducción coincide con ES. Contrastar la duración con el producto/área antes de publicar: se aprobó 28 días para la nueva estructura, pero esta cadena puede ser del reto anterior. No renombrar sin verificar. |

Antes de aplicar: comprobar botones y variables reales, mantener acentos y plurales según el recurso, y revisar en una build de QA a 320 px y con letra grande. Las dos decisiones sensibles son alcance real del backup y duración del reto específico; ninguna se resuelve solo cambiando el inglés.
