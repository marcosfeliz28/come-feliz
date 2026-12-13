# Candidata 43 (ebe4b91c)

Base: candidata 42 (837fc050). Bundle: `candidata-43-ebe4b91c.bundle` SHA-256 `65dd265034b8a9bddb0860fa9eecdc938d129051b79bed7a47e55454179d5a72`. Aplicar: `git fetch candidata-43-ebe4b91c.bundle wt/cand11:cand43`. Incluye todo de c40 a c42.

Suplementos, segundo golpe a los ~9 s de la apertura en frio (medidor C38 en ZTE: list 8,6 a 9,1 s):
1. `compareKeys` ya no usa Intl: compara las claves normalizadas por codigo. Misma orden que `localeCompare` en las 512 fichas, es y en (prueba `supplementCompareKeys.test.ts` la fija). Asi no depende de que Hermes cree o reutilice un collator.
2. Al abrir y al ordenar por nombre solo se calcula la clave del nombre (`sortKeyOf`). Los textos largos de busqueda (`names`, `other`, varias normalizaciones NFD por ficha) se calculan al teclear la primera busqueda.
Verificado: tsc 0; jest 439 suites, 4721 OK, 2 omitidas; verify:qa-config y verify:store OK. NO probado en telefono. Es la candidata para el encargo 80 (reemplaza a la 42; la 42 sigue sirviendo para las filas de navegacion).
Si list sigue sobre ~3 s: la causa seria la lectura/parseo del catalogo o el render; el medidor lo mostrara en `idx`/`cmp` y `@lr`/`@lp`.
