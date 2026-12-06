# candidata-5 · candidata-4 + detalles del Encargo 34 (solo QA)

- Bundle: `candidata-5-a8ab5fd6.bundle`, 2198916 bytes, SHA-256 `f24ba04ed1e74cf718f21d5a614b0c9fc1bceeefe0a06bec9754df4d85f8902d`.
- Cabeza `a8ab5fd693aa302669ed0f7532518052875fbdbd`, árbol `3785bd32c29ca867b2b95fe287c8d07c1acce188`. Hace falta `npm ci`. Solo `APP_VARIANT=qa`, sin parches locales.
- Cambios sobre candidata-4:
  - **fotos de 4 ejercicios del reto:** sentadilla, puente, flexión y plancha recuperan su foto de inicio y final (alias exactos, `79a06213` de Dot);
  - **prueba de Chat** con la vista real;
  - **D1:** el botón del PDF ya no se queda «ocupado» si el visor falla o tarda;
  - **D3:** en Coach, más margen al final del desplazamiento.
- Nube: tsc 0, ESLint 0, **Jest 252/252 suites, 2220 pruebas aprobadas**, verify:qa-config OK.
