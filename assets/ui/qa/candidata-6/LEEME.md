# candidata-6 · candidata-5 + arreglos del Encargo 35 (solo QA)

- Bundle: `candidata-6-6c3dc721.bundle`, 2218776 bytes, SHA-256 `b5469fd1a08a372ac161fdd37dae8139654b3d330c4fb4a3191e65bb3892507a`.
- Cabeza `6c3dc7218b54c9a8ade13c8283242f2167acce00`, árbol `00dea1dc2dfb6ec44b4d9a14a4b309b2ce15b2a9`. Hace falta `npm ci`. Solo `APP_VARIANT=qa`, sin parches locales.
- Cambios sobre candidata-5:
  - **PDF:** el visor se abre como tarea nueva, así que la app no se queda esperando a Firefox. Las copias de más de 1 h se limpian al abrir otro PDF.
  - **Fotos:** la ficha muestra las fotos propias de inicio y final cuando no hay un par aprobado (puente, flexión, plancha…).
  - **`exercise?id=`** ya no queda en blanco: explica que es de «Retos y planes» y ofrece la ficha propia.
  - **Barra con letra Grande / Muy grande:** las etiquetas no crecen más de lo que cabe y «Más» ya no se corta. Con letra Normal, la barra queda idéntica.
- Nube: tsc 0, ESLint 0, **Jest 252/252 suites, 2238 pruebas aprobadas**, verify:qa-config OK.
