# Candidata 37 (68e8a644) · incremental sobre la 36 (39cd3e9f)
Arregla lo que falló en el QA 74 (c35):
- Miniatura de Elevación lateral: nueva v3 derivada de la foto aprobada (fondo gris liso).
- «Isquiotibiales» del mapa y cabecera «Últimos 7 / 7 anteriores» usan WordFitText (no parten palabras).
- Suplementos: orden y búsqueda con claves precalculadas (mejora cambios de filtro; la apertura en frío del ZTE, ~10 s, NO se explica con medidas del PC: hace falta perfil en el teléfono).
- SHA-256 del bundle: d50154ee96576cfecf2941cb13b72ba73c246700e384f78f557325c80be3aee5
- Árbol: 2176557063ce50d23b4c61eb039b2c542a7dbfe9
- Comprobaciones: tsc 0 errores; jest 435 suites, 4710 OK, 2 omitidas; verify:store OK (1701 archivos); verify:qa-config 0. NO probado en teléfono.
