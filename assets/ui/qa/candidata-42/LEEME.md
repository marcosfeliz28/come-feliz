# Candidata 42 (837fc050)

Base: candidata 41 (1a8b527f). Bundle: `candidata-42-837fc050.bundle` SHA-256 `14b46bc0944ae29a947b97464ed1c141a4828b3378978aa8c036ce087a924f71`. Aplicar: `git fetch candidata-42-837fc050.bundle wt/cand11:cand42`. Incluye todo lo de c40 y c41.

Cambios (por QA 79 de Claude PC, filas SUP-FICHA-EXPLORAR-BOTON y SUP-MIS-VER-SUPLEMENTOS):
1. `supplement.tsx`: «Explorar suplementos» va a la lista (navigate) en vez de goBack, que volvia a la ficha anterior.
2. `my-supplements.tsx`: «Ver suplementos» hace push (no replace), asi Atras vuelve a «Mis suplementos» y no deja la lista duplicada.
3. Prueba `mySupplements.test.tsx` actualizada (esperaba replace, el comportamiento con el fallo).
Sin tocar: SUP-DL-FICHA-ATRAS-SISTEMA y SUP-NOENCONTRADA-ATRAS (flecha vs boton Atras del sistema en enlace profundo): decision pendiente.
Verificado: tsc 0; jest 439 suites, 4722 OK; verify:qa-config y verify:store OK. NO probado en telefono: usar la c42 para el encargo 80 (mediciones de Suplementos) y confirmar estas dos filas.
