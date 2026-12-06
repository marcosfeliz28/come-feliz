# Come Feliz · cruce exacto de fotos para los 33 ejercicios SW-15

Fecha: 2026-12-05
Estado: auditoría de inventario; sin generación, compra, integración o publicación.

## Resultado

- IDs base: 33, extraídos de src/data/own-exercises.json en 1216fe35c1020e7ec0309402dbb034b029e2bc79.
- Pares propios exigidos: 33 × 2 = **66 fotos**.
- Coincidencias exactas con los cuatro pares v2: **0**.
- Coincidencias exactas con material propio aprobado: **0**.
- Candidatos exactos reutilizables: **0**.
- Faltantes: **33 IDs / 66 fotos**.
- src/data/ownExerciseStills.ts en la misma revisión contiene 60 IDs y **ninguno** de los 33 cf-sw15-*.

## Fuentes cotejadas

1. Base de IDs y equipo: commit 1216fe35c1020e7ec0309402dbb034b029e2bc79.
2. Cuatro pares de la candidata v2: pantorrilla en máquina sentado, curl martillo, extensión de tríceps con mancuerna y estiramiento de pecho en marco.
3. Inventario reconciliado de 64: Come-Feliz-SW15-Stills-Reconciliado-64.csv, Library ID libfile_fde3_f-17a299d2941881919cd42c15c9d4b3e4_00021c7591648191a2873caeaff1ea36.
4. En ese inventario, los únicos pares con estado APROBADO_MARCOS_INTEGRADO_EN_BASE_VERIFICADA son squat y peso-muerto-con-barra; ninguno corresponde a los 33 IDs nuevos.

## Criterio

Solo se acepta reutilización cuando coinciden movimiento, equipo, variante y ambas fases. Las referencias cercanas de la tabla son únicamente controles negativos: no se asignan. Un activo HOLD, pendiente de aprobación o con una sola fase no cuenta como candidato exacto.

## Bloqueo de procedencia

El commit aislado d3d320cbf2fdd218e5b8f0a0ed47662c53f5e04d no está resoluble en GitHub. La lista se obtuvo de la referencia alternativa autorizada 1216fe35, que documenta 33 entradas nuevas y conserva los IDs exactos.

La tabla completa está en Come-Feliz-SW15-33-Fotos-Cruce-Exacto-2026-12-05.csv.
