# Etapa 1: el día conectado (comidas + ejercicio + macros), guardado 365 días

## Objetivo
Que cada día tenga en un solo lugar lo comido, el ejercicio hecho y la meta de macros, y que el teléfono guarde solo
los últimos 365 días de eso.

## Qué construir
1. **Correr las pruebas de lo que hizo Claude** (`daily-macros`, `goals`, `UseAsGoal`) y arreglar lo que falle.
2. **Resumen del día** `src/lib/daySummary.ts` (puro + una función que lee): para una fecha devuelve
   `{ date, goal (de dayGoalsFor), food (sumTotals de entries), exerciseKcal (kv exerciseKcal), workout: { sets, exercises[] }
   (de workout_sets), remaining, macros (macroLines) }`. «Mis macros de hoy» pasa a usarlo, y muestra una tarjeta
   «Ejercicio de hoy» con los ejercicios anotados ese día (nombre y número de series), que abre el registro del ejercicio.
3. **Ver días anteriores**: en «Mis macros de hoy», flechas de día anterior/siguiente (como el diario de MyFitnessPal), hasta
   365 días atrás, nunca después de hoy. La ruta ya acepta `?date=YYYY-MM-DD`.
4. **Retención de 365 días** `src/lib/dayRetention.ts`: al abrir la app (una vez al día) borra lo anterior a hoy − 365 días en
   `entries`, `workout_sets`, `water`, `day_status`, kv `exerciseKcal` y las entradas viejas de `goalHistory` (deja la
   última anterior al corte, para que el día 365 siga teniendo su meta). **No toca** pesos, medidas, fotos de progreso,
   récords, planes ni recetas.
5. Aviso en Ajustes > Privacidad: «Tus comidas, ejercicios y macros se guardan un año en este teléfono».

## Criterios de aceptación
- Con datos de prueba de 400 días, tras la limpieza quedan exactamente los 365 últimos en cada tabla nombrada; pesos y fotos intactos.
- La limpieza corre como máximo una vez por día y nunca borra el día de hoy.
- Una copia restaurada con días de más de un año los borra en la siguiente limpieza, sin fallar la restauración.
- «Mis macros de hoy» muestra los ejercicios anotados ese día y cambia de día con las flechas.
- Pruebas: `src/lib/__tests__/daySummary.test.ts`, `src/lib/__tests__/dayRetention.test.ts` (con SQLite en memoria como
  `planRoutineImport.sqlite.test.ts`), y la prueba de pantalla de `daily-macros` ampliada.

## Archivos
`src/lib/daySummary.ts` (nuevo), `src/lib/dayRetention.ts` (nuevo), `src/db/repo.ts`, `src/app/daily-macros.tsx`,
`src/app/_layout.tsx` (llamada diaria), `src/i18n/es.ts`, `src/i18n/en.ts`.

## Avance
- [ ] Pendiente
