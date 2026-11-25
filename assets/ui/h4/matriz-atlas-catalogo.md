# H4 · Cotejo atlas 360°, lista accesible y catálogo

Fecha: 2026-11-25  
Rama auditada: `claude/expo-calorie-counter-app-8ltevm`  
Commit auditado: `788485aafdc7454ca696a72c8e9217952c752839`

## Alcance y estados

- **Mapeado**: el ID coincide entre `MUSCLES`, `MUSCLE_INFO`, el puente validado del atlas, la lista accesible y el filtro del catálogo.
- **Probado en app**: recorrido ejecutado en una compilación real. Esta auditoría no ejecutó la app, por lo que todos permanecen en **No**.
- El movimiento de prueba es el primer resultado que devuelve la lógica vigente de `exercisesForMuscle(ownExercises(), id)`, respetando el orden real del catálogo.
- La ruta de detalle vigente es `/workout-exercise?id=<id>`; no se añadieron rutas ni parámetros.

## Tabla verificable por zona muscular

| ID atlas | Etiqueta ES / EN | Zona simple · vista | Mapeado | Resultados catálogo | Movimiento de prueba | Ruta | Medio exacto | Probado en app |
|---|---|---|:---:|---:|---|---|---|:---:|
| `deltoids` | Deltoides / Deltoids | `shoulders` · both | Sí | Sí (10) | `levantamiento-en-w` — Levantamiento de brazos en W | `/workout` → `/workout-exercise?id=levantamiento-en-w` | Sin enlace exacto en `GUIDE_VIDEOS`; no montado | No |
| `pectorals` | Pectorales / Pectorals | `chest` · front | Sí | Sí (8) | `pushup` — Flexiones | `/workout` → `/workout-exercise?id=pushup` | `flexiones` existe y está empaquetado; **no montado** en esta ruta | No |
| `biceps` | Bíceps / Biceps | `arms` · front | Sí | Sí (6) | `jalon-al-pecho-en-maquina` — Jalón al pecho en máquina | `/workout` → `/workout-exercise?id=jalon-al-pecho-en-maquina` | Sin enlace exacto en `GUIDE_VIDEOS`; no montado | No |
| `triceps` | Tríceps / Triceps | `arms` · back | Sí | Sí (11) | `pushup` — Flexiones | `/workout` → `/workout-exercise?id=pushup` | `flexiones` existe y está empaquetado; **no montado** en esta ruta | No |
| `forearms` | Antebrazos / Forearms | `arms` · both | Sí | Sí (3) | `curl-martillo` — Curl martillo | `/workout` → `/workout-exercise?id=curl-martillo` | Sin enlace exacto en `GUIDE_VIDEOS`; no montado | No |
| `abs` | Abdomen (recto abdominal) / Abs (rectus abdominis) | `core` · front | Sí | Sí (12) | `plank` — Plancha | `/workout` → `/workout-exercise?id=plank` | `plancha` existe y está empaquetado; **no montado** en esta ruta | No |
| `obliques` | Oblicuos / Obliques | `core` · front | Sí | Sí (4) | `plank` — Plancha | `/workout` → `/workout-exercise?id=plank` | `plancha` existe y está empaquetado; **no montado** en esta ruta | No |
| `lats` | Dorsales / Lats | `back` · back | Sí | Sí (10) | `remo-a-una-mano` — Remo a una mano con mancuerna | `/workout` → `/workout-exercise?id=remo-a-una-mano` | Sin enlace exacto en `GUIDE_VIDEOS`; no montado | No |
| `lowerBack` | Lumbares / Lower back | `back` · back | Sí | Sí (0) | — | Estado vacío en `/workout` | Sin enlace exacto en `GUIDE_VIDEOS`; no montado | No |
| `glutes` | Glúteos / Glutes | `glutes` · back | Sí | Sí (15) | `squat` — Sentadilla | `/workout` → `/workout-exercise?id=squat` | `sentadilla` existe y está empaquetado; **no montado** en esta ruta | No |
| `quads` | Cuádriceps / Quadriceps | `legs` · front | Sí | Sí (10) | `squat` — Sentadilla | `/workout` → `/workout-exercise?id=squat` | `sentadilla` existe y está empaquetado; **no montado** en esta ruta | No |
| `hamstrings` | Isquiotibiales / Hamstrings | `legs` · back | Sí | Sí (11) | `glute_bridge` — Puente de glúteos | `/workout` → `/workout-exercise?id=glute_bridge` | `puente-gluteos` existe y está empaquetado; **no montado** en esta ruta | No |
| `calves` | Pantorrillas / Calves | `calves` · both | Sí | Sí (4) | `elevacion-de-talones-de-pie` — Elevación de talones de pie | `/workout` → `/workout-exercise?id=elevacion-de-talones-de-pie` | Sin enlace exacto en `GUIDE_VIDEOS`; no montado | No |

## Evidencia de geometría y accesibilidad

- `assets/atlas/atlas.html`: existe una única geometría autónoma, blob `1238600581d72ae03afb1441706c1e4cececb6f1`, **5,875,588 bytes**; está por debajo del objetivo de 6 MB.
- No hay vistas aisladas ni otras geometrías bajo `assets/atlas/`. Por tanto, se reutiliza el atlas existente; no se solicita ni genera otro cuerpo.
- `Atlas3D.tsx` carga ese HTML local, bloquea navegación externa, oculta la WebView a lectores de pantalla y cae al mapa 2D en web, error, `no3d` o timeout de 8 s.
- `atlasBridge.ts` solo acepta `ready`, `no3d` o `muscle` con uno de los 13 IDs de `MUSCLES`.
- La lista accesible está en código nativo: chips con `accessibilityLabel`, estado seleccionado y etiqueta ES/EN. El conjunto esperado es:
  - frente: `deltoids`, `pectorals`, `biceps`, `forearms`, `abs`, `obliques`, `quads`, `calves`;
  - espalda: `deltoids`, `triceps`, `forearms`, `lats`, `lowerBack`, `glutes`, `hamstrings`, `calves`.
- El respaldo 2D conserva las ocho zonas simples: `chest`, `shoulders`, `arms`, `core`, `legs`, `calves`, `back`, `glutes`.

## Huecos confirmados por lectura de código

1. **Vistas aisladas:** faltan para los 13 IDs. Solo existe el cuerpo completo rotatorio y su respaldo 2D.
2. **Lumbares:** el mapeo existe, pero el catálogo devuelve cero ejercicios directos. La lógica muestra el estado vacío y no inventa un movimiento.
3. **Medios desde el atlas:** `workout-exercise.tsx` no monta `ExerciseDemo`, video ni poster. Aunque siete filas de la tabla resuelven a movimientos con un video ya empaquetado, ninguno se muestra en este recorrido.
4. **Rutinas:** la ficha de ejercicio sí ofrece “Añadir a una rutina” y abre `/routines?add=<id>`. Sin embargo, `routine-run.tsx` no enlaza de vuelta a la ficha ni monta video/poster.
5. **Catálogo ampliado de medios:** hay 122 MP4 y sus posters en el repositorio, pero `exerciseVideos.ts` enlaza explícitamente solo la guía; no debe inferirse un enlace por nombre.
6. **Prueba de app:** los tests fuente cubren el contrato, fallback, lados y selección; no se ejecutaron en esta sesión y no equivalen a una prueba manual del flujo.

## Prueba solicitada a Claude

- Abrir `/workout`, activar nombres técnicos y comprobar las ocho opciones de frente y ocho de espalda.
- Para cada fila con movimiento: seleccionar el ID, abrir el movimiento indicado y volver.
- Para `lowerBack`: confirmar estado “sin ejercicios”, sin fallback inventado.
- Probar WebGL activo, `no3d`, timeout y mapa 2D.
- Comprobar lector de pantalla y texto grande sobre la lista nativa.
- Desde una ficha, añadir a una rutina; luego confirmar y documentar que la ejecución todavía no presenta ficha ni medio.
- Reportar commit, plataforma/dispositivo y resultado por ID antes de marcar **Probado en app**.
