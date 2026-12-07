# candidata-11 · candidata-10 + Macros 67–90, Suplementos, Planes 48/53/60/65 y memoria nativa (solo QA)

- Bundle **incremental sobre candidata-10**: `candidata-11-e39b8dda.bundle`, 425485 bytes, SHA-256 `9d8573b4a26922d5b648015dc37a54882f03e089e4ca4d23f2192be6b639dc91`.
- Cabeza `e39b8dda1a70d183b77cc3350f6f1af55705df38`, árbol `aa9809d0411399f5374c1054de20416c2824ba42`. Rama dentro del bundle: `refs/heads/wt/cand11`. **`npm ci` real**, solo `APP_VARIANT=qa`, sin parches.
- **Memoria (nativo, sin compilar en la nube):** plugin `withLowMemoryRelief` (vacía la caché de imágenes de Fresco en `onTrimMemory ≥ UI_HIDDEN` y `onLowMemory`) y `ScreenImage`: las imágenes se sueltan 600 ms después de salir de la pantalla y mientras otra app (PDF, selector, compartir) está encima. Efecto visible esperado: las imágenes desaparecen un instante antes de abrir el PDF o el selector. Procedimiento de medición: `docs/MEMORIA_ANDROID.md`.
- **Macros 67–88 y tipografía 89–90** (escala nueva y tamaños de texto 0,93/1/1,2/1,35).
- **Suplementos:** segunda tanda de la auditoría.
- **Planes:** PDF del plan (53), dos coaches (65), versiones del plan (48) y chequeo semanal con fotos (60). Requieren las migraciones 0020–0022 en el servidor, que **todavía no está desplegado**: en el teléfono pueden salir vacíos o con error de red.
- **Central:** la cuenta atrás de colores ya se ve también en la lista (era especificidad del CSS).
- **Maestro:** los 6 flujos están ahora en `.maestro/` (1 y 6 actualizados).
- Nube: tsc 0 (app y servidor), **Jest 301/301 suites, 2831 aprobadas**, servidor vitest 927/927, verify:qa-config y verify:store OK (93 de 93 videos propios).
