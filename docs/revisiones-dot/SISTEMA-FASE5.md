# Sistema integrado · Fase 5 · Macros de hoy

18-dic-2026. Base `claude/correcciones-c51@3d54fa98ceb1161a894cb470a3b9ebc969ac8d81`. Vista previa para revisión. No se modificaron dependencias, servidor, bases remotas, planes entregados, cobros ni pruebas previas.

## Resultados

| Estado | Comprobación | Evidencia |
|---|---|---|
| PASA | Hoy → Tus comidas → Tus macros de hoy. Solo aparece con `plansPreview`, perfil, meta y diario de hoy ya leído. | `src/app/(tabs)/today.tsx:444`, `src/__tests__/screens/macroCycleToday.test.tsx` |
| PASA | La diferencia usa la meta vigente y nunca muestra cantidades negativas para compensar. Un día vacío se identifica como tal. | `src/lib/macroCycle.ts:13`, `src/components/MacroCycleCard.tsx` |
| PASA | Hasta dos alternativas, una reciente y otra de biblioteca, por comida y horario. Se compara la porción habitual con kcal y los tres macros restantes. El toque abre la ficha para revisar, sin registrar. | `src/lib/macroCycle.ts:26`, prueba desde Hoy con SQLite local y un registro ficticio de guineo |
| PASA | Las series registradas favorecen opciones con proteína y carbohidratos. Sin series, la persona puede consultar el consejo de descanso. Esta elección es temporal y no cambia la meta. | `src/components/MacroCycleCard.tsx`, `src/lib/__tests__/macroCycle.test.ts` |
| PASA | Promedios de los últimos siete días hasta ayer. Solo cuentan fechas con comidas. Se compara cada fecha con su propia meta. La tendencia de peso usa el cálculo suavizado existente y requiere suficientes pesajes. | `src/lib/macroCycle.ts:57`, `src/lib/trend.ts` |
| PASA | Para orientar un ajuste se reutiliza la revisión de 14 días, con mínimo de diez días registrados y cuatro pesajes separados por al menos una semana entre extremos. El ajuste es opcional y de hasta 150 kcal. No se propone modificar macros de un plan personalizado ni una revisión pausada o ya atendida. | `src/lib/weeklyReview.ts`, `src/lib/__tests__/macroCycle.test.ts` |
| PASA | La tarjeta respeta ocultar cifras y el acceso a Revisión semanal. Si una meta de proteína supera 3 g/kg del perfil o 500 g, no se recomienda completarla. La tarjeta no cambia las metas guardadas. | `src/components/MacroCycleCard.tsx`, `src/lib/macroCycle.ts` |

Los recientes se limitan a claves de la biblioteca local que siguen vigentes, con porciones y nutrientes conocidos. No se reutilizan notas libres ni datos antiguos de etiquetas. Con el día cerrado no se sugieren más porciones. La tendencia de peso se calcula con la ventana de la app, distinta de los siete días del promedio de comidas. No se estiman calorías gastadas entrenando.

## Pruebas locales

- PASA 7/7 en dos suites nuevas con `node node_modules/jest/bin/jest.js --runInBand --silent macroCycle`. El primer intento usaba el tipo interno del botón en el simulador. La prueba nueva se corrigió para localizar el estado accesible de expansión.
- PASA 51/51 en siete suites previas con `node node_modules/jest/bin/jest.js --runInBand --silent i18nUsage i18nKeys todayDiaryFirst todayReto personalizedMacros weeklyReview suggest.test`.
- PASA TypeScript sin emisión, ESLint de los siete archivos de código y `git diff --check`. Las pruebas de navegación usan un enrutador simulado. No se ejecutaron servicios reales.

## NO PROBADO en teléfonos para este cambio

1. Abrir la candidata de QA con un perfil ficticio y registrar una porción de biblioteca. Abrir Hoy y desplegar la tarjeta. Comparar diferencias con las metas del perfil. Tocar una opción y volver sin guardar. Falla si se duplica la comida o si se rebasa alguno de los saldos.
2. Consultar el descanso y después registrar una serie. Volver a Hoy y verificar el cambio de orientación sin cambiar metas. Ocultar números y comprobar también con lector de pantalla que la tarjeta no anuncia gramos, energía ni tendencia.
3. Con registros de dos semanas, revisar promedios, tendencia y orientación. Probar una semana incompleta, un día sin registro y un plan personalizado ficticio vigente. Falla si se imputan ceros a días ausentes o se ofrece modificar el plan activo.
4. Repetir con tema oscuro, letra grande e inglés. Adjuntar SHA de candidata, modelo, versión de Android y capturas sintéticas. Verificar que con la vista previa apagada la tarjeta desaparezca.
