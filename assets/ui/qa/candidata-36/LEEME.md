# Candidata 36 (39cd3e9f) · paquete incremental sobre la 35 (a1fa5766)

Contenido (13-dic-2026), sin cambios en la app que se ve:
- Servidor: copia diaria de D1 a R2 (server/src/lib/backup.ts, 14 días). Inactiva hasta que Marcos active R2 y se cree el bucket come-feliz-backups; sin ese bucket NO desplegar con el bloque r2_buckets de wrangler.jsonc.
- Medios: 4 imágenes duplicadas exactas quitadas (docs/medios/DUPLICADOS-QUITADOS-2026-12-13.csv); 45 quedan porque las usan archivos generados o tests.
- Diseño de «mensajes para cada cliente» (docs/DISENO-MENSAJES-PARA-TODOS.md), sin código.
- SHA-256 del bundle: 787edbcee48a4d65584da5c752f99895bdc48a64872cebb51830efafb09f1bc7
- Comprobaciones: tsc app y servidor sin errores; en la rama de los duplicados jest 435 suites/4709 OK y verify:store OK; servidor vitest 72 archivos/1095 OK (por separado). No probado en teléfono.
- Aplicar: git fetch candidata-36-39cd3e9f.bundle y merge.
