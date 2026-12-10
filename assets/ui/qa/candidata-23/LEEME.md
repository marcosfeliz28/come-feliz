# candidata-23 · candidata-22 + arreglos del QA 59, auditorías y herramientas de fotos (solo QA)

- Bundle **incremental sobre candidata-22**: `candidata-23-6c51f042.bundle`, 103677 bytes, SHA-256 `5ffe2a497989c2e079c7ee2bf0ca68bca592c62365455d01bff1fff83afe7a1a`.
- Cabeza `6c51f0420afa1c98b4b53c62ee9a77703c3553e3`, árbol `51b721a61ad49585c3f7e5a4f1dc849e95dfef1a`. Rama `refs/heads/wt/cand23`. 27 commits sobre la 22. `npm ci` real y `prebuild --clean`.

## Qué trae
- **Barra vieja fuera** de Metas, Reto (guía, ejercicio, ejercicios) y Escanear (botón «Atrás» flotante sobre la cámara).
- **Ajustes:** marca y «‹ Atrás» sobre el fondo, foto debajo; descripciones de Accesibilidad y Apariencia a todo el ancho; pie más corto.
- **Perfil:** «Peso actual» ya no queda tapado al saltar al error.
- **Fotos de progreso:** visor a pantalla completa al tocar una miniatura (fecha, n de m, flechas, Atrás cierra), protegido con FLAG_SECURE.
- **Versión completa y Arma tu plato:** defensas contra «Algo salió mal» al abrir (causa original no reproducida).
- **Foto con IA:** el texto dice que calorías y macros son estimados.
- **Press de pecho en el piso:** ya no usa el video de banco. Quedan 24 ejercicios con video empaquetado.
- **iPhone:** 50 identificadores SKAdNetwork de Google (comprobar contra la página oficial antes de publicar).
- **Alimentos:** 4 fuentes USDA nuevas; 83 siguen sin fuente (lista en `docs/FUENTES-ALIMENTOS-PENDIENTES-2026-12-10.md`).
- **Pruebas** portables a Windows y sin fechas fijas.
- **Servidor** (no va en el APK): bloqueo del panel por IP con espera progresiva, límite de peticiones en rutas de la Central, `CF-Connecting-IP` solo si pasó por Cloudflare. Falta subirlo.
- **Herramientas** para integrar las fotos nuevas de ejercicios (`scripts/exercise-photos/`, `docs/INTEGRACION-FOTOS-EJERCICIOS.md`). Sin fotos nuevas todavía en el APK.

Nube: tsc 0, Jest 4554 aprobadas, servidor vitest 1084, Central typecheck OK, verify:store y verify:qa-config OK.
