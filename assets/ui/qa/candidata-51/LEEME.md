# Candidata 51 (c532683c)

Base: candidata 50 (18d2729c). Bundle: `candidata-51-c532683c.bundle` SHA-256 `18b367968d5eb6c8b9717b7aa39b2c3d2d0ad9a8f1117808173f20925324afeb`. Aplicar: `git fetch candidata-51-c532683c.bundle wt/cand11:cand51`.

Solo QA: en Ajustes → Diagnóstico técnico aparece la línea de solo lectura `qa-conteos · Series: N · Comidas: N` (tablas `workout_sets` y `entries`), detrás de `EXPO_PUBLIC_QA_TIMINGS=1` (perfiles QA de eas.json). La pidió Claude PC para el punto 3 del encargo 85 (comparar antes y después de «Gestionar mis datos»). No entra en el informe que se comparte ni en builds de tienda (`verify:store` busca `qa-conteos`).
Verificado: tsc 0; jest 440 suites, 4722 OK, 2 omitidas; verify:store OK; verify:qa-config OK. NO probado en teléfono.
