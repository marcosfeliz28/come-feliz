# QA de todos los videos de ejercicios · candidata 44 · ZTE Z2473

Lista usada: `EXERCISE_IDS_WITH_VIDEO` de `src/lib/exerciseVideoIndex.ts` (cand44): **58 ejercicios con video** (el encabezado del archivo dice 60; la lista real tiene 58). Para cada uno: ficha por enlace `comefeliz-qa://exercise?id=…`, toque en «Ver la demostración», comprobación de que aparece «Pausar» y medida de movimiento y de fotogramas negros durante 5 s.

## Resultado
- **50 de 58 pasan** a la primera.
- Los 8 restantes fallaron por mi script (el botón estaba en otra altura o la región de medida no cubría el video), no por la app. Repetidos con el toque sobre el botón real y la región ampliada (`retest8.json`): los 8 muestran «Pausar» y 0 fotogramas negros; **7 con movimiento claro**.
- **Plank**: reproduce («Reproduciendo»), pero el video casi no cambia (diferencia máx. 0,2): es un ejercicio isométrico y la captura muestra la plancha quieta con respiración mínima. Lo anoto como «reproduce; sin movimiento visible», a juicio de Marcos.
- Elevación de rodillas en estación: movimiento periódico confirmado en un segundo intento (la primera lectura estaba mal).

## Límites
- Solo ficha, no rutinas (en rutinas solo probé los 8 de la c44).
- «Sin cortes» medido por brillo/diferencia entre fotogramas, sin audio ni reproducción larga.
- Ejercicios del catálogo **sin video** (el resto de la biblioteca) muestran fotos y no entran aquí.
- Conteos de series/comidas antes y después: no tomados.
