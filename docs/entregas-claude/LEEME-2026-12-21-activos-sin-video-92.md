# Activos sin video (conteo de Claude, 21-dic-2026)

`2026-12-21-activos-sin-video-92.csv` (SHA-256 `35972ab84d10d1ef16e692dfa549187a6a310d1456a0b4381e469d65e232beaa`): los 92 ejercicios ACTIVOS de la app (de 167) para los que ninguna de estas funciones de `src/lib/exerciseVideos.ts` devuelve video: `ownExerciseVideo`, `linkedExerciseVideo`, `guideVideo` (personaje «marcos»). Salen de `ownExercises()` sobre `claude/correcciones-c51` en `7d44ebed`.

- Es un conteo de lo que la app NO reproduce hoy; no dice si existe un archivo en otra carpeta.
- Compárese con la matriz C24 de Dot (`Come-Feliz-C24-matriz-videos-92.csv`, commit `6bc133c8`): coinciden 67 IDs, 25 están solo en la matriz de Dot y 25 solo en este archivo; la unión son 117 IDs distintos.
- Solo lectura. No genera, integra ni activa nada.
