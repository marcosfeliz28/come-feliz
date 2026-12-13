# Candidata 41 (1a8b527f)

Base: candidata 40 (ebda7ce4). Bundle: `candidata-41-1a8b527f.bundle` SHA-256 `ac0b26a6aa7b65f76e1f7c422162265145030f9f88b6acffec4135a2d5896e19`. Aplicar: `git fetch candidata-41-1a8b527f.bundle wt/cand11:cand41`.

Causa del tardar de Suplementos (hipotesis apoyada por el medidor de Dot, ZTE, C38, 4 arranques en frio): list=8982, 9060, 8835, 8632 ms de ~9,4 s; lectura de catalogo ~100 ms, resto de pasos 2-4 ms. Dentro de la lista, el ordenamiento usaba `localeCompare(b, locale)`, que en Hermes/Android crea un collator en cada comparacion.
Cambio: `compareKeys` en `src/lib/supplements.ts` usa un solo `Intl.Collator` por idioma (mismo orden; respaldo a localeCompare si no existe). Prueba nueva `supplementCompareKeys.test.ts`.
Verificado: tsc 0; jest 439 suites, 4722 OK, 2 omitidas; verify:qa-config y verify:store OK. NO probado en telefono: hay que repetir las 4 mediciones en frio con esta candidata (encargo 80). Si el tiempo no baja de ~3 s, la causa es otra (siguiente sospecha: normalizacion NFD al calcular las claves la primera vez).
