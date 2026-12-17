# Etapa 2: al menos 20 ejercicios por parte del cuerpo, directo o indirecto

## Objetivo
Al crear una rutina, elegir una parte del cuerpo y ver al menos 20 ejercicios para ella. Un ejercicio puede salir en varias
partes: en la que trabaja como músculo principal dice **Directo** y en las demás **Indirecto**.

## Partes (11)
Pecho, Espalda, Hombros, Bíceps, Tríceps, Antebrazos, Abdomen, Cuádriceps, Femorales, Glúteos, Pantorrillas.

## Qué construir
1. `src/lib/exerciseParts.ts` (puro): tabla músculo → parte (por ejemplo `pectoralis_major` → Pecho, `latissimus_dorsi` y
   `rhomboids` → Espalda, `anterior_deltoid` → Hombros, `gluteus_maximus` y `gluteus_medius` → Glúteos…). Para cada
   ejercicio: partes directas = partes de `primary`; indirectas = partes de `secondary` que no estén en las directas.
   Para los propios de Marcos, usar `zona` y `musculos` con la misma tabla.
2. Contar cuántos hay por parte con lo que ya existe (609 + 88) y escribir el conteo en «Avance». Donde una parte no
   llegue a 20 **directos + indirectos**, agregar ejercicios reales al catálogo propio (`own-exercises.json`) con
   nombre es/en, músculos, equipo, nivel y pasos. No inventes músculos: si dudas, pregúntalo en la sala.
3. Biblioteca y editor de rutinas (`src/app/workout-library.tsx`, `src/app/routine-edit.tsx`): filtro por parte, cada fila
   con su etiqueta «Directo» o «Indirecto» y su miniatura (etapa 3; hasta entonces la imagen actual).

## Criterios de aceptación
- Prueba que recorre las 11 partes y falla si alguna tiene menos de 20 ejercicios.
- Un mismo ejercicio (por ejemplo press de banca) sale en Pecho como Directo y en Tríceps y Hombros como Indirecto.
- La etiqueta se lee con lector de pantalla («Directo» / «Indirecto» dentro del nombre accesible).

## Archivos
`src/lib/exerciseParts.ts` (nuevo), `src/data/own-exercises.json`, `src/app/workout-library.tsx`, `src/app/routine-edit.tsx`,
`src/i18n/es.ts`, `src/i18n/en.ts`, pruebas en `src/lib/__tests__/exerciseParts.test.ts`.

## Avance
- [ ] Pendiente
