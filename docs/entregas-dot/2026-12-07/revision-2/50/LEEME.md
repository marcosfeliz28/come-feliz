# Punto 50 · Seis plantillas PlanContent v2

Revisión del 7 de diciembre de 2026, puntos 26–34 de `docs/revisiones-dot/2026-12-07-CODIGO-DATOS.md`. **Borradores editoriales para adultos.** No son planes personalizados, déficit/superávit individual ni una indicación para publicación. Claude integra después de revisión nutricional y funcional. No se cambia el runtime, no se publica y no se toca el ZTE.

| Plantilla | Semanas | Sesiones/semana | kcal/día de ejemplo | Diferencia máxima 4P + 4C + 9G |
|---|---:|---:|---:|---:|
| `secado` | 4 | 3 | 1700–1824 | 3.53% |
| `aumento` | 8 | 4 | 2097–2287 | 3.47% |
| `gluteos-casa` | 4 | 2 | 1841–1943 | 3.93% |
| `gluteos-gimnasio` | 8 | 3 | 2024–2148 | 4.30% |
| `base-4` | 4 | 2 | 1870–2020 | 4.12% |
| `continuidad-8` | 8 | 3 | 1959–2115 | 4.65% |

## Importación y calendario

- Cada archivo `<id>.<idioma>.json` es **un payload raíz `PlanContent` v2** de la Central, sin envoltorios. Escoger el idioma antes de importarlo. No son archivos `GuideTemplate` del reto de 21 días; convertirlos sería un encargo separado.
- Cuatro semanas: 28 entradas consecutivas. Ocho semanas: 28 entradas de cuatro semanas modelo, etiquetadas **1–2, 3–4, 5–6 y 7–8**. Cada semana modelo se repite una vez antes de avanzar; no son 56 entradas ni se supone que la app adivine la repetición. El formato admite 31 entradas por payload. **Si la integración requiere avance automático a 56 fechas**, Claude deberá expandir el calendario fuera del payload o dividirlo en dos bloques entregables. Validar en Central y en «Mi plan» antes de activar.
- La progresión está en las notas y en los bloques de series/repeticiones/segundos por ejercicio; el último reduce la exigencia o consolida. Se usan números enteros como texto, segundos con `s`, descanso explícito y nota separada para movimientos unilaterales/pausas.
- Cuatro comidas por día, con pesos en gramos de porción comestible y nombres localizados. Avena pesada seca. Los IDs de alimentos están fuera del payload, en `datos-validacion.json`, porque el esquema lleva texto `food/amount` y no un ID de alimento. Las kcal provienen del catálogo, no se recalcularon a la fuerza a partir de los tres macros. Se muestran kcal redondeadas y P/C/G a una décima, en `day.note`, la propiedad compatible con la app. Son estimaciones y varían según preparación.
- Aumento aporta entre **22.99% y 26.32%** más energía de ejemplo que Secado para cada par de días. Los dos usan combinaciones y cantidades distintas. Ningún objetivo sugiere un requerimiento personal.
- Se eligió `puente-de-gluteos` (nivel `principiante`, sin equipo) en los tres borradores introductorios en vez de `peso-muerto-rumano-con-mancuernas` (`intermedio`, video retenido). En Glúteos casa también sustituye `puente-con-mancuerna` (`intermedio`); la mancuerna ligera sigue siendo necesaria para `sentadilla-goblet` (`principiante`). Los seis IDs con video retenido señalados en la auditoría no se usan. No se certificó el estado de otros medios.
- Las seis rutinas cambian en ejercicios, frecuencia, énfasis y/o estructura, no son copias. Todos los ejercicios se resuelven por ID en el catálogo propio; en Secado, Base 4 y Glúteos casa cada ID usado es de principiante.

## Reproducibilidad

```sh
node docs/entregas-dot/2026-12-07/revision-2/50/verificar.mjs ./
```

Node 24. Verifica los blobs de `planContent.ts`, `foods-latam.ts`, `own-exercises.json` y `routines.ts` registrados en el manifiesto. Base exacta de compatibilidad: candidata-9 `73403dba3d606fa7abc6c55599073a662872eb67`; árbol `85460234a8ac453dd50dd4c1fa7e05f43d0321ac`. El parser y el catálogo de alimentos coinciden byte a byte con la rama de Claude; los campos usados de los 31 ejercicios también se cotejaron con candidata-9. No se recompiló ni instaló. Con otro checkout, comparar las huellas antes de atribuir el mismo resultado. No se probó importación interactiva, conversión a «Mis rutinas», el avance del calendario, ZTE ni revisión nutricional humana.
