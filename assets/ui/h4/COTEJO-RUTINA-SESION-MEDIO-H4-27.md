# H4/B2 · cotejo de rutina o sesión al medio exacto

**Resultado:** no se exporta otra pantalla. En Claude `a4d2c4c`, una rutina **no navega a la ficha** `/workout-exercise`: ejecuta el paso y su medio dentro de `/routine-run`. La ficha sí se abre desde Guía y Mi plan. Dibujar «rutina → ficha → video» como ruta instalada falsearía el producto. Esta ficha coteja las piezas ya disponibles y deja las diferencias concretas para Claude; no modifica la app ni aprueba los candidatos previos.

## Rutas verificadas

| Origen | Acción real | Destino y contenido |
| --- | --- | --- |
| `/routines` | `routines.start` / «Empezar» (`src/app/routines.tsx:113`) | `/routine-run?id=<id>`. Lee la rutina local; muestra paso `Ejercicio n de total`, nombre ES/EN, objetivo, `OwnExerciseMedia`, `SetLog` y Anterior/Siguiente/Terminar (`src/app/routine-run.tsx:135-174`). No hay enlace a `/workout-exercise` ni bloque de técnica escrita en esta ruta. |
| `/guide` | enlace del ejercicio (`src/app/guide.tsx:667`) | `/workout-exercise?id=<id>&source=guide`. |
| `/my-plan` | `myPlan.logSets` si el elemento tiene `exercise` (`src/app/my-plan.tsx:85`) | `/workout-exercise?id=<id>&source=plan`. |
| Entrenar, zona o Récords | fila de ejercicio | `/workout-exercise?id=<id>`; la ficha sí muestra pasos, errores, medio y `SetLog` (`src/app/workout-exercise.tsx`). |

Las cadenas cotejadas son `routines.run.step`, `targetWith`, `prev`, `next`, `finish`, `skipped` y `allUnavailable` en `src/i18n/es.ts` y `en.ts`. Para el medio: `plans.demo.play` = «Ver la demostración» / «Watch the demo», `error` = «No se pudo cargar la demostración. Puedes reintentar o quedarte con la imagen fija.» / «The demo could not be loaded. You can try again or keep the still image.», y `retry`/`still` = «Reintentar»/«Imagen fija» y «Try again»/«Still image». La maqueta futura no debe convertir el objetivo de series en series realizadas.

## Fixture local sin datos personales: Flexiones

`pushup` es el ID canónico de Flexiones / Push-ups. Una rutina antigua con `flexion-en-el-piso` se normaliza a `pushup` (`src/lib/ownExercises.ts:141-151`). `GUIDE_VIDEOS.pushup = 'flexiones'` y `DEFAULT_CHARACTER = 'marcos'` (`src/lib/exerciseVideos.ts:21,115`). `src/data/exerciseMediaBundled.ts:43` enlaza **exactamente** estos dos recursos; no se usó un movimiento parecido:

| Archivo existente | SHA-256 | Blob Git | Estado de esta revisión |
| --- | --- | --- | --- |
| `assets/come-feliz/exercises/posters/04-flexiones-marcos.jpg` | `71c935c860940b2d5d9652c6209326da788d670bd90ae192b5c4a5f0695682ab` | `b33178833a36a3f4c0d2285f650a9c9c2baf5919` | 1280 × 720; abierto visualmente. |
| `assets/come-feliz/exercises/videos/04-flexiones-marcos.mp4` | `9fa1a0d323c072263879688849907abf54d57f36e27e707b5507adfab6d3e4b0` | `0a7d6475581d180b2c924fc210db5451f078da44` | 644 183 bytes en Git. Identificado por código y bytes; **no reproducido ni revisado por fotogramas**. El checkout local disperso no contiene el MP4. |

El poster aparece antes del toque. `ExerciseDemo` monta el reproductor solo al pulsar; es un bucle silenciado, sin contador de repeticiones (`src/components/ExerciseDemo.tsx:45-83`). `status === 'error'` o 10 s sin primer fotograma muestra el mismo poster, Reintentar e Imagen fija (`:99-155`). Con movimiento reducido y medio enlazado, `OwnExerciseMedia.tsx:39-45` muestra solo el poster. Estos son estados **definidos en código**, no pruebas de reproducción. El medio es local; «sin conexión» por sí solo no es un estado de error específico.

## Respaldos y hallazgo de compilación

| Caso real en código | Resultado |
| --- | --- |
| ID de ejercicio válido sin video exacto, por ejemplo `levantamiento-en-w` / Levantamiento de brazos en W / Prone W raise | No está en `GUIDE_VIDEOS` ni `OWN_EXERCISE_VIDEOS`; `OwnExerciseMedia` usa sus dos WebP de inicio/fin (`src/data/ownExerciseStills.ts:27`). Son esquemas de 384 × 384, no una portada fotográfica aprobada. No se sustituye por un MP4 de otro ejercicio. |
| Sin video ni par de imágenes | `OwnExerciseMedia.tsx:47` devuelve `null`; el ejecutor conserva objetivo y registro de series, pero no tiene un bloque alternativo de técnica escrita. La ficha `/workout-exercise` sí conserva sus pasos. |
| ID retirado del catálogo en una rutina guardada | `availableItems` lo omite, `unavailableItems` cuenta el aviso; si ninguno queda disponible aparece `routines.run.allUnavailable` (`src/lib/routines.ts`, `src/app/routine-run.tsx:76-126`). |
| Compilación de tienda (`NODE_ENV=production` sin `EXPO_PUBLIC_PLANS_PREVIEW=1`) | `metro.store-stubs.js` reemplaza `exerciseMediaBundled.ts` por `{}`. Para `pushup`, `squat`, `glute_bridge` y `plank`, `ownStills` vuelve a normalizar el ID y busca la clave canónica, pero `OWN_EXERCISE_STILLS` solo tiene las claves antiguas `flexion-en-el-piso`, `sentadilla-al-aire`, `puente-de-gluteos`, `plancha-en-antebrazos`. **Deducción estática:** los cuatro quedan sin bloque visual en esa compilación aunque los WebP existan. Requiere comprobación y arreglo de Claude; no se cambió `src`. |

## Reutilización visual y revisión independiente

- G3 V2 [`Mis rutinas`](../g3/REVISION-RUTINAS-ESTADOS-V2-27.md) ya ilustra la lista y el inicio; G3 V1 [`Ejecutar rutina`](../g3/REVISION-ENTRENAMIENTO-PROGRESO-V1-27.md) ya ilustra objetivo, registro y controles a 390/320 claro/oscuro. H4 V2 [`Ficha y reproductor`](REVISION-RECORRIDO-H4-V2-27.md) muestra el patrón de poster, botón separado y error, pero es **Remo**, no Flexiones ni una ruta de rutina. Esas maquetas siguen con sus estados de aprobación históricos.
- En G3 V1 la foto bajo «Video del ejercicio» es `18-flexion-hero.png` (ropa verde, fondo gris, brazos extendidos), SHA-256 `9b9836d179987dc1fdad1d816366a54342ca2e61bd1667c65bdd222b720c4d40`. El poster real `04-flexiones-marcos.jpg` muestra ropa violeta, fondo azul oscuro y la flexión baja. **No son el mismo fotograma ni la misma persona aparente**. La foto 18 sirve para la composición editorial; no acredita el video exacto y no debe presentarse como su poster.
- Pase A: cotejo de rutas, tablas, i18n, blobs/SHA y apertura de G3 V1, H4 V2, foto 18, poster 04 y dos stills de W. Pase B independiente: confirmó visualmente que G3 V1 es solo composición y que H4 V2 usa otro ejercicio. Pase C independiente: confirmó ausencia de enlace desde rutina, mapeo 04, respaldos y brecha de claves de la compilación de tienda. Ninguno reprodujo el MP4, ejecutó la app o probó teléfono. **No hay PNG nuevo ni se declara triple QA de una imagen nueva.**

## Decisión para Claude

1. Confirmar si producto quiere un botón real desde `/routine-run` hacia `/workout-exercise`; hoy no existe. Si se añade, debe conservar el ID, el contexto de regreso y la ejecución en curso. Mientras tanto, representar la demostración **en el mismo paso**.
2. Verificar y corregir el respaldo de los cuatro IDs canónicos en compilación de tienda, con prueba de la ruta de rutina y de Guía. Mantener los WebP del ejercicio correspondiente; no usar un video cercano.
3. Probar en dispositivo poster → toque → primer fotograma → pausa/reinicio → error/reintento/imagen fija, movimiento reducido y regreso. Para aprobar técnica del MP4, revisar inicio, 25 %, 50 %, 75 % y final con Marcos. Ninguna de esas pruebas se realizó aquí.

**Estado:** cotejo estático reutilizable para H4/B2; cero imágenes, videos, créditos o datos reales nuevos. Sin `src`, integración, publicación ni aprobación añadida.
