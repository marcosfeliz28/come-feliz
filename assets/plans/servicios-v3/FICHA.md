# Servicios V3, iconos (integración)

Origen: `origin/chatgpt/visual` commit ca675289, `assets/ui/editorial-premium-v2/aprobados-servicios-v3/`. Los nueve PNG, `manifest.json` y `ENTREGA-CLAUDE.md` están copiados byte a byte; los SHA-256 constan en `manifest.json` y los comprueba `src/__tests__/brandAndServiciosV3.test.ts`.
`runtime/<nombre>.png`, `@2x`, `@3x` son copias byte-exactas de los 56, 112 y 168 px (densidad de Metro). Solo en `src/app/plans.tsx`: trofeo (Reto de 21 días) y checklist (Plan personalizado) sobre placa crema de 60 dp con el icono a 46 dp (88 % de la cara); glúteos sin placa, 54 dp en caja de 60 dp. Decorativos y ocultos a lectores de pantalla; el título de la fila sigue al lado.
