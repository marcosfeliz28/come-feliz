# Fase 2 · Ampliación del mapa para revisión

18-dic-2026 · Base `claude/correcciones-c51@3d54fa98ceb1161a894cb470a3b9ebc969ac8d81`. Uso en vista previa. Ningún cambio en producción o pruebas anteriores.

## PASA · 75 relaciones implementadas en el mapa

`src/data/extraZoneExercises.ts` añade 67 fichas ES/EN con equipo, pasos, nivel y errores comunes. Las 51 identificadas por CSV aportan 59 relaciones. P01–P16 aportan otras 16. Se conserva la procedencia del [inventario](SISTEMA-FASE2-FOTOS.md). Una ficha puede aparecer en dos zonas. El código enlaza 46 relaciones directas y 29 indirectas.

## PASA · 36 propuestas adicionales

[Detalle, fuentes y criterios técnicos](SISTEMA-FASE2-PROPUESTAS.md). `src/data/proposedZoneExercises.ts` incorpora 36 movimientos N01–N36 en ambos idiomas. El conteo combina objetivos principales y participación secundaria. No son 20 estímulos directos por zona.

| Zona | Disponibles | De las 75 | Nuevas propuestas | Proyección |
|---|---:|---:|---:|---:|
| Aductores | 2 | 12 | 6 | 20 |
| Abductores | 11 | 9 | 0 | 20 |
| Isquiotibiales | 18 | 2 | 0 | 20 |
| Sóleo | 13 | 7 | 0 | 20 |
| Pantorrillas | 13 | 7 | 0 | 20 |
| Tibial | 1 | 7 | 12 | 20 |
| Cuello | 0 | 2 | 18 | 20 |
| Oblicuos | 10 | 10 | 0 | 20 |
| Lumbar | 13 | 7 | 0 | 20 |
| Deltoide lateral | 14 | 6 | 0 | 20 |
| Deltoide posterior | 17 | 3 | 0 | 20 |
| Dorsal | 17 | 3 | 0 | 20 |

Las otras nueve zonas ya tienen al menos 20. El catálogo disponible conserva 167 ejercicios. Las 103 fichas se pueden consultar en el mapa, separadas de las que ya se pueden usar para registrar series y armar rutinas. El mínimo se alcanza en las 21 zonas solo si el coach acepta todas las propuestas. Quedarían 64 relaciones para la meta de 25. Revisar especialmente N27 frente a N30, N32 frente a CSV14 y N36 frente a P02. La unicidad del nombre y el ID no garantiza una técnica distinta.

## Comprobación

1. Entrenar → Mapa corporal → Catálogo ampliado → Todas. Elegir cuello, tibial o aductores y abrir los resultados. Confirmar la separación entre disponibles y propuestas. Acceso en `src/app/workout-map.tsx` y `src/data/zoneReview.ts`.
2. Tocar una propuesta y leer nombre, rol, equipo y pasos. Repetir en inglés y cambiar de zona. Falla si se duplica un ID dentro de la zona, se pierde el rol o se ofrece registrar una propuesta. Componente `src/components/ZoneDrafts.tsx`.
3. Fuera de vista previa, verificar que ni el selector ni un enlace activen las propuestas.

PASA TypeScript y ESLint focal. Jest 2/2 en extraZoneExercises y 5/5 en zoneDraftReview. Otras 16 pruebas de roles y traducción aprobadas. sw15Integration agotó el límite de 5 s en un caso de Entrenar bajo carga y pasó 60/60 aislada sin modificar el límite. NO PROBADO en teléfonos este cambio posterior a 3d54fa98, la técnica física ni la calidad de fotografías. No se generaron imágenes ni se gastaron créditos.
