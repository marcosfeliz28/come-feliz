# Candidata 51 (c532683c)

Base: candidata 50 (18d2729c). Bundle: `candidata-51-c532683c.bundle` SHA-256 `18b367968d5eb6c8b9717b7aa39b2c3d2d0ad9a8f1117808173f20925324afeb`. Aplicar: `git fetch candidata-51-c532683c.bundle wt/cand11:cand51`.

Solo QA: en Ajustes → Diagnóstico técnico aparece la línea de solo lectura `qa-conteos · Series: N · Comidas: N` (tablas `workout_sets` y `entries`), detrás de `EXPO_PUBLIC_QA_TIMINGS=1` (perfiles QA de eas.json). La pidió Claude PC para el punto 3 del encargo 85 (comparar antes y después de «Gestionar mis datos»). No entra en el informe que se comparte ni en builds de tienda (`verify:store` busca `qa-conteos`).
Verificado: tsc 0; jest 440 suites, 4722 OK, 2 omitidas; verify:store OK; verify:qa-config OK. NO probado en teléfono.

**Bundle completo desde la c46 (para Claude PC, 14-dic):** `candidata-51-completa-desde-c46-c532683c.bundle`, SHA-256 `7011832a6bf33347cf76d686aa9e83d5e74367aa52c9287b11da7d0cefd62c95`. Solo pide `e984e116` (c46) y trae los 6 commits hasta `c532683c`, incluido `6c2be73f`, que faltaba en los bundles de la c49 a la c51. Aplicar: `git fetch candidata-51-completa-desde-c46-c532683c.bundle HEAD:cand51` sobre un clon que tenga la c46.
