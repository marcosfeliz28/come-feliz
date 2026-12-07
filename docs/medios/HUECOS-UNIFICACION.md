# Huecos de unificación (mapa SW-15 / detalle / rutina) — candidata-7 (`d6d1008d`)

Base: `/home/user/wt/cand7`. Alcance verificado: 92 ejercicios en el catálogo (8 del reto + 60 propios + 28 `cf-sw15-*`, menos 4 fusionados). 65 llegan desde las 14 zonas activas del mapa (`sw15RegionExercises`, `DIRECT` en `src/data/sw15Atlas.ts:52-70`; ningún id de `DIRECT` queda oculto por la etiqueta). 27 solo por tarjetas de Entrenar / búsqueda / guía.

Cómo se resuelve hoy el medio:
- Detalle (`src/app/workout-exercise.tsx:198` → `Sw15ExerciseMedia`): par = `sw15ExercisePoses` (3 aprobados originales + 28 `SW15_APPROVED_CATALOG_POSES`, si no stills dibujados propios por id canónico/alias, si no «Imagen no disponible»); video = `ownExerciseVideo(id, 'marcos')` (`GUIDE_VIDEOS` / `OWN_EXERCISE_VIDEOS` paquete, si no `ownVideoMedia` por id).
- Rutina en ejecución (`src/app/routine-run.tsx:203` → `OwnExerciseMedia`): video, o stills propios, o nada.

## H1 (alto) — Las 28 fichas `cf-sw15-*` no muestran nada en la rutina
`src/components/OwnExerciseMedia.tsx:16` (`ownStills` solo lee `OWN_EXERCISE_STILLS`) y `:50` (`if (!stills) return null;`). Los 28 ids de `SW15_APPROVED_CATALOG_POSES` no tienen stills ni video ⇒ `routine-run` devuelve `null`, aunque su par aprobado existe. Arreglo: que `OwnExerciseMedia` use `sw15ExercisePoses(id)` (ya canónico y con alias) como en el detalle. Lista: los 28 `cf-sw15-*` (columna «par aprobado» de la matriz).

## H2 (alto) — Se muestran 21 videos con defecto documentado; solo uno está suprimido
Solo `peso-muerto-rumano-con-mancuernas` está oculto (`Sw15ExerciseMedia.tsx:21-22`), y únicamente en el detalle: `OwnExerciseMedia.tsx:31` sigue reproduciéndolo en `routine-run`. Los otros 21 (14 en el mapa) tienen veredicto RETENIDO de Dot (auditoría 48 o 159) y se reproducen igual:
- En el mapa (14): `patada-de-gluteo-en-cuatro`, `extension-de-cadera-en-maquina`, `peso-muerto-rumano-en-smith`, `curl-femoral-sentado`, `pantorrilla-en-maquina-sentado`, `pantorrilla-en-maquina-de-pie`, `extension-de-triceps-en-maquina`, `bicho-muerto`, `plancha-lateral-corta`, `toques-de-talon`, `abdominal-en-maquina`, `rotacion-de-torso-en-maquina`, `rodar-barra-desde-rodillas`, `estiramiento-de-pantorrilla-en-pared`.
- Fuera del mapa (7): `paso-lateral-en-semisentadilla`, `remo-inclinado-con-mancuernas`, `press-vertical-con-barra`, `estiramiento-de-pecho-en-marco`, `levantarse-del-piso-sin-salto`, `caminata-con-mancuernas`, `jumping_jack` (REHACER ENCUADRE).
Arreglo: un conjunto `VIDEO_EN_REVISION` (por id) usado por `ownExerciseVideo` (así sirve a detalle y rutina) con la leyenda `workout.videoUnderReview`. Ya existe `assets/come-feliz/exercises/review-policy.ts` (`hasKnownExecutionIssue`, `blockedAssets` vacío) sin ningún import: reutilizable. Decisión del lead: suprimir o dejar con etiqueta.

## H3 (medio, gratis) — Video que existe y pasa, sin vínculo a una ficha que sí existe
`cf-sw15-step-ups` (Subida a banco sin carga, Cuádriceps; zona `cuadriceps` del mapa, `sw15Atlas.ts:57`) no tiene video. El paquete trae `20-subida-banco-marcos.mp4` (existe en `assets/come-feliz/exercises/videos/`, no está en `bundledExerciseMedia`; `MAPA_VIDEOS_EJERCICIOS.md` fila 20 lo marcó «sin entrada propia» el 25-nov, antes de que existiera el `cf-sw15-step-ups`). Dot: PASS_PRELIMINAR en la auditoría 48, pero REVISAR TÉCNICA en la 159 ⇒ **candidato que necesita cotejo de fotogramas con el par aprobado**, no un hecho. Si pasa: `OWN_EXERCISE_VIDEOS['cf-sw15-step-ups'] = 'subida-banco'` + `node scripts/bundle-exercise-media.js`.
Otros cruces paquete↔`cf-sw15-*` que solo cabría mirar (esperado: no coinciden por equipo): 13 abducción cuadrupedia (sin banda) ↔ `cf-sw15-banded-fire-hydrant`; 15 caminata lateral (retenido) ↔ `cf-sw15-banded-lateral-walk`; 32 patada de tríceps (mancuerna) ↔ `cf-sw15-cable-tricep-kickback` (polea).

## H4 (medio) — Detalle con video bueno pero «inicio/fin» en muñeco o «Imagen no disponible»
Los 60 stills propios son muñecos dibujados (montaje de 8 muestras revisado). Mapa: 36 de 65 ejercicios no tienen par aprobado ⇒ muñeco. De esos 36: 14 con video retenido (necesitan foto nueva), 20 con video sin defecto en muestras o PASS (foto gratis posible desde fotogramas), 2 sin nada (`press-plano-con-barra`, `press-cerrado-con-barra`).
Sin stills ni par (`sw15ExercisePoses` → `null` ⇒ dos «Imagen no disponible» junto a un video aprobado): `lunge`, `superman`, `jumping_jack`, `walk` (no hay clave en `OWN_EXERCISE_STILLS`; alcanzables por guía/búsqueda, no por mapa ni tarjetas). `glute_bridge`, `pushup`, `plank` tienen video aprobado por Marcos y solo muñeco. Arreglo gratis: fotogramas inicio/fin de esos videos.

## H5 (bajo) — Movimiento reducido
`Sw15ExerciseMedia.tsx:48` oculta el bloque de video por completo con «reducir movimiento»; `OwnExerciseMedia.tsx:36-44` sí muestra el póster. Unificar (mostrar póster).

## H6 (bajo) — Personaje
`DEFAULT_CHARACTER = 'marcos'` (`exerciseVideos.ts:116`); varios PASS de Dot son de la variante `mujer` (10 hip-thrust, 22 goblet, 41 flexiones-pared, 46 plancha lateral rodillas): la aprobación no se transfiere al clip que la app reproduce. `46-plancha-lateral-rodillas`: marcos HOLD, mujer PASS (opción gratis solo si el dueño acepta presentadora distinta para esa ficha; hoy «un solo presentador»).

## Sin hueco (comprobado)
Alias/canónico: `glute_bridge`→`puente-de-gluteos`, `pushup`→`flexion-en-el-piso`, `plank`→`plancha-en-antebrazos`, `squat`→`sentadilla-al-aire` resuelven bien stills y videos (`GUIDE_VIDEOS` por id canónico). Todas las claves de `GUIDE_VIDEOS`/`OWN_EXERCISE_VIDEOS` existen en `bundledExerciseMedia` y en el catálogo; todo video tiene miniatura en `videoThumbs`. `marcha-sentado` no está en `src/` (solo `assets/come-feliz/exercises/index.ts:42,282`, paquete): no hay ficha, no es alcanzable; sus pilotos (Kling i2v) quedaron retenidos, y no merece créditos hasta que exista una ficha.
