# candidata-15 · candidata-14 + estructura de cobro aprobada, retos de 28 días con consejo diario (solo QA)

- Bundle **incremental sobre candidata-14**: `candidata-15-fe10a6bb.bundle`, 180003 bytes, SHA-256 `85d7e23ef073d4c7745bb9490d508c6c1c4a2e44c013a76d92383baa65d616af`.
- Cabeza `fe10a6bbc262a83730b95681eb19a112c23bc3ea`, árbol `e4d50c5edefb9ca97ffff323da909ac2e650aa77`. Rama del bundle: `refs/heads/wt/cand15`. **`npm ci` real**, solo QA, con `prebuild --clean`. Incluye la migración 0023 del servidor, que **no está desplegada**.
- **Cobro (el cobro sigue apagado):**
  - catálogo único (`src/lib/serviceCatalog.ts`) con los 10 planes: retos de 28 días, Plan completo 1/2/3 meses, Glúteos 1/2/3, Solo rutina y Solo dieta;
  - Macros avanzada con 10 fotos y paquete de 30 fotos. La Versión completa espera a Rutina avanzada;
  - un plan activo da todo sin anuncios;
  - sin dos planes a la vez, y la renovación no repite el formulario;
  - cupo semanal de 10, configurable en la Central;
  - corte a las 18:00;
  - pantallas de compra para Glúteos, Solo rutina y Solo dieta.
- **Candados de Macros avanzada** dentro de cada pantalla: revisión semanal, reparto de proteína, fibra/azúcar/sodio y gráficas de 30/90 días. **Solo se activan si la app puede vender** (con clave de RevenueCat); hoy no hay clave, así que en esta QA siguen abiertos.
- **Retos:** días 22–28 nuevos (semana 4) y **consejo diario** en cada día, con **notificación a las 8:00** («Día N de tu reto»), interruptor en Recordatorios y edición en la Central.
- **Central:** tipo de plan, renovaciones, aviso de planes simultáneos, compras de herramientas y control del cupo semanal.
- **Usuario gratis:** «Borrar todos mis datos» borra también lo del servidor (`POST /v1/device/delete-data`).
- Nube: tsc 0, Jest 3060 aprobadas, servidor vitest 964, verify:qa-config y verify:store OK.
