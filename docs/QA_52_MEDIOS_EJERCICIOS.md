# QA 52 · Agente G: fotos y videos de ejercicios (candidata-19)

Código revisado: `C:\Users\marco\cf-noche\cand19` (solo lectura). Scripts y datos crudos en `C:\Users\marco\cf-noche\e52\G\` (`media.js`, `refs.js`, `style.py`, `sheet.py`, `media.json`, `refs.json`, `style.json`).
Método: cargué las funciones reales de la app (`exerciseThumb`, `ownExerciseVideo`, `guideVideo`, `sw15RegionExercises`) con TypeScript en memoria. No adiviné por nombres.

## Resumen

- **Catálogo propio (Come Feliz): 92 ejercicios.** 8 del reto + 88 de `own-exercises.json` (28 son `cf-sw15-*`), menos 4 fusionados con el reto.
- **Biblioteca RepDB: 609 ejercicios.** Solo en builds de vista previa (menú avanzado). En tienda va vacía (stub con 0).
- **Sin foto: 0.** Los 92 propios tienen miniatura. Los 609 RepDB tienen dibujo.
- **Sin video: 41 de 92 (45 %).** 15 tienen video pero está retenido en revisión. 26 `cf-sw15` nunca tuvieron video.
- **Mapa corporal: 65 ejercicios en 14 de 21 regiones activas. 36 de esos 65 (55 %) no tienen video.**
- **Retos: los 8 tienen video** en la guía y en el detalle.
- **Estilo mezclado: en las listas conviven 3 estilos.** 50 fotos de estudio beige o gris, 26 fotos SW-15 de gimnasio oscuro y 14 imágenes CGI violetas sobre azul marino.
- **Lo más grave:** 3 de los 8 ejercicios del reto (sentadilla, superman y puente de glúteos) se ven con miniatura CGI violeta oscura. Los otros 5 se ven con foto beige.
- **Referencias rotas de ejercicios: 0.** Todos los `require` de medios de ejercicios existen.
- **Archivos sin usar: 134** en `assets/own-exercises` (2,1 MB). Hay 135 más del paquete `come-feliz` que no entran a la app a propósito (39,7 MB, decisión B del dueño).

## 1. Catálogos y dónde los ve el usuario

| Catálogo | Total | Dónde se ve |
|---|---|---|
| Propio (`ownExercises()`) | 92 | Entrenar (lista por zona y buscador, `workout.tsx`), selector de rutinas (`routine-edit.tsx`, `searchOwn`), biblioteca SW-15 (`workout-library.tsx`), detalle `workout-exercise.tsx` |
| Mapa corporal SW-15 (`sw15Atlas.ts`) | 65 (de los 92) | `workout-map.tsx`. 21 regiones definidas y 14 activas |
| Reto / guía (`guideExample.ts`) | 8 | `guide.tsx` y Hoy (reto) |
| RepDB (`exercises.json`) | 609 | `/exercises`. Solo se ve si `advanced`, `FEATURES.plansPreview` y `EXPO_PUBLIC_INCLUDE_REPDB=1`. En tienda no se ve |

Origen de la miniatura de los 92 propios (`exerciseThumb`):

| Origen | Cantidad |
|---|---|
| Par Higgsfield aprobado | 53 |
| Par SW-15 aprobado | 28 |
| Recorte del póster del video (`videoThumbs`) | 11 |
| Fotos fijas propias (maniquí) | 0 como miniatura |

## 2. Ejercicios sin foto

Ninguno. Los 92 propios tienen miniatura y los 609 RepDB tienen dibujo (21 usan además un póster propio de `LIBRARY_POSTERS`).

Dos ejercicios del reto no tienen par de fotos de inicio y final en el detalle. Solo tienen video y miniatura:

| Ejercicio | Detalle |
|---|---|
| `squat` (Sentadilla) | Sin par ni fotos fijas: solo video |
| `superman` | Sin par ni fotos fijas: solo video |

Otros 9 no tienen par aprobado. En el detalle muestran las fotos fijas de maniquí blanco: `paso-lateral-en-semisentadilla`, `extension-de-cadera-en-maquina`, `peso-muerto-rumano-con-mancuernas`, `sentadilla-con-barra`, `remo-en-maquina-con-apoyo`, `elevacion-de-rodillas-en-estacion`, `levantarse-del-piso-sin-salto`, `caminata-con-mancuernas` y `peso-muerto-con-barra`.

## 3. Ejercicios sin video (41)

Se cuenta con `ownExerciseVideo(id, 'marcos')`, que es lo que reproduce la app.

### 3a. Video retenido en revisión (15, `videosUnderReview.ts`)

| Ejercicio | ¿En el mapa? |
|---|---|
| patada-de-gluteo-en-cuatro | sí |
| peso-muerto-rumano-en-smith | sí |
| peso-muerto-rumano-con-mancuernas | sí |
| curl-femoral-sentado | sí |
| pantorrilla-en-maquina-sentado | sí |
| pantorrilla-en-maquina-de-pie | sí |
| extension-de-triceps-en-maquina | sí |
| bicho-muerto | sí |
| rotacion-de-torso-en-maquina | sí |
| rodar-barra-desde-rodillas | sí |
| paso-lateral-en-semisentadilla | no |
| remo-inclinado-con-mancuernas | no |
| press-vertical-con-barra | no |
| levantarse-del-piso-sin-salto | no |
| estiramiento-de-pecho-en-marco | no |

`plancha-lateral-corta` también está retenido, pero muestra el clip de la presentadora (`PASSING_VARIANTS`), así que sí tiene video.

### 3b. Sin video ninguno (26, todos `cf-sw15` y todos en el mapa)

cable-curl, concentration-curl, cable-pallof-press, reverse-nordic-curl, front-squat, hack-squat, dumbbell-calf-raise, seated-single-leg-dumbbell-calf-raise, machine-calf-raise, cable-lateral-raise, plate-loaded-lateral-raise, seated-dumbbell-lateral-raise, side-lying-lateral-raise, band-pull-apart, barbell-rear-delt-row, cable-tricep-kickback, bench-dips, one-arm-lat-pulldown, banded-fire-hydrant, banded-standing-hip-abduction, single-leg-calf-raise, smith-machine-calf-raise, chest-supported-db-row, leg-curl, banded-standing-curl y side-lying-hip-abduction.

Solo 2 de los 28 `cf-sw15` tienen video: `banded-lateral-walk` y `step-ups`. Los dos están marcados como provisionales («cgi-violeta»).

RepDB no tiene videos (0 de 609). Es así por diseño.

## 4. Fotos de otro estilo

Medí con Python + PIL el brillo medio y el color medio del borde (1/12 del lado) de cada foto que muestra la app. Datos completos en `e52\G\style.json`.
La regla de 2 desviaciones casi no marca nada en las fotos propias (2 de 180), porque la distribución tiene varias familias y no una sola. Por eso agrupé por familias y lo revisé a ojo.

Muestra reducida: `C:\Users\marco\cf-noche\e52\out\assets\ui\qa\encargo-52\medios\familias-estilo.jpg`.

| Familia | Brillo medio | Borde (RGB) | Miniaturas en listas | Comprobado a ojo |
|---|---|---|---|---|
| A. Estudio beige (Higgsfield), la mayoría | ~170 | 206/185/161 | 36 | sí |
| B. Gimnasio gris (Higgsfield) | ~95 | ~104 gris | 9 | sí |
| C. CGI violeta sobre azul marino (Higgsfield provisional) | ~25 | 5/8/27 | 3 | sí |
| D. Estudio gris frío (Higgsfield) | ~155 | ~180 gris | 5 | sí |
| E. SW-15 gimnasio oscuro | ~50 | ~50 gris | 26 | sí |
| E'. SW-15 gimnasio claro | ~122 | ~132 gris | 2 | sí |
| F. Póster de video CGI violeta | ~30 | ~8/11/33 | 11 | sí |
| G. Fotos fijas de maniquí blanco (solo en el detalle) | ~240 | 248/247/242 | 0 | sí |
| RepDB dibujo plano | ~216 | 215/239/251 | (biblioteca) | sí |

### Atípicos que importan

| Ejercicio | Dónde | Problema |
|---|---|---|
| squat, superman (reto) | Miniatura en listas | CGI violeta oscuro (F). El resto del reto se ve beige |
| glute_bridge (reto) | Miniatura y par del detalle | CGI violeta oscuro (C). Ya marcado `MEDIA_PROVISIONAL: cgi-violeta` |
| sentadilla-goblet, elevacion-lateral-con-mancuernas | Miniatura y par | CGI violeta oscuro (C). Ya marcados provisionales |
| paso-lateral-en-semisentadilla, extension-de-cadera-en-maquina, peso-muerto-rumano-con-mancuernas, sentadilla-con-barra, remo-en-maquina-con-apoyo, elevacion-de-rodillas-en-estacion, levantarse-del-piso-sin-salto, caminata-con-mancuernas, peso-muerto-con-barra | La lista los muestra en CGI violeta (F) y el detalle con maniquí blanco (G) | Dos estilos distintos en el mismo ejercicio |
| 26 `cf-sw15` oscuros + 2 claros | Lista y mapa | Gimnasio oscuro, distinto del estudio beige |
| 9 de la familia B (press-plano-con-barra, dominada-asistida, press-de-pecho-en-maquina, press-de-hombros-en-maquina, extension-de-rodilla, curl-femoral-sentado, pantorrilla-en-maquina-sentado, extension-de-triceps-en-maquina, rotacion-de-torso-en-maquina) | Lista | Gimnasio gris dentro del set Higgsfield. Es menos grave: es foto real |
| apertura-posterior-con-mancuernas (Espalda v2.1) | Lista Espalda | Borde más claro que el resto de Espalda v2.1 (z = 2,4). Diferencia leve |

Atípicos de RepDB: 42 de 609 dibujos y 4 de 21 pósters pasan las 2 desviaciones. Revisé `leg-press-start` a ojo: es el mismo estilo plano, solo tiene más máquina gris. No es otro estilo.

## 5. Referencias rotas y archivos sin usar

### Referencias a archivos que no existen

- **Medios de ejercicios: 0.** Revisé los `require` de `src/` (sin contar tests) y todas las rutas que devuelven las funciones de la app.
- Fuera del alcance de ejercicios: `assets/plans/servicios-v3/manifest.json` apunta a 12 PNG que no existen (`assets/ui/editorial-premium-v2/...`, trofeo, checklist y glúteos). No comprobé si la app lee ese manifest al ejecutarse. El resto son scripts de QA viejos en `assets/ui/qa/` y plantillas con `${id}` en tests.

### Archivos de ejercicios que nadie usa (`assets/own-exercises`, 134 archivos, 2,1 MB)

| Carpeta | Archivos | Tamaño | Nota |
|---|---|---|---|
| `own-exercises/webp/` | 120 | 1,1 MB | Fotos fijas de inicio y final a mayor tamaño. La app usa las de `thumbs/` |
| `own-exercises/videos/` | 4 | 0,8 MB | abdominal-en-maquina, caminata-con-mancuernas, extension-de-cadera-en-maquina, toques-de-talon. Los reemplazó la selección Higgsfield |
| `own-exercises/posters/` | 4 | 0,2 MB | Los mismos 4 |
| `own-exercises/video-thumbs/` | 6 | 0,05 MB | Los mismos 4, más estiramiento-de-pantorrilla-en-pared y jumping_jack |

### Paquete `come-feliz/exercises` (no entra a la app, a propósito)

- 122 videos y 122 pósters. La app usa 50 videos y 59 pósters (`exerciseMediaBundled.ts` y `libraryPosters.ts`).
- Quedan 135 archivos (39,7 MB) solo en el repositorio. `index.ts` los referencia, pero la app solo lo importa como tipo. Es la «opción B» del dueño. No es un error, pero pesa en el repositorio.

Las 1.082 imágenes de RepDB y los 27 músculos están todos referenciados. Las carpetas `higgsfield-selection` (160) y `sw15-approved` (90) también se usan enteras.

## Lo que no revisé

- No abrí los videos. No comprobé su duración ni si los fotogramas coinciden con el ejercicio.
- No probé en el teléfono ni en el emulador. Todo sale del código y de los archivos.
