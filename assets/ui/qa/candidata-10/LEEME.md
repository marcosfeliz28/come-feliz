# candidata-10 · candidata-9 + arreglos de los encargos 38–41 (solo QA)

- Bundle **incremental sobre candidata-9**: `candidata-10-210a476d.bundle`, 45900 bytes, SHA-256 `eda1717e0f3157446630bebbf673ce9a2ecdce4355d849d034175e72d4d60921`.
- Cabeza `210a476df8fa48b6bc432485424c025b0c4e7f22`, árbol `7ea5a754c4556267e8643b0b62090d2a31b25b81`. **`npm ci` real**, solo `APP_VARIANT=qa`, sin parches.
- **Memoria:**
  - las imágenes se decodifican al tamaño de su caja (`resizeMethod="resize"`, en 31 archivos), con unos 29 MB menos en el mapa y 12,7 MB por ficha;
  - el catálogo de suplementos se carga solo al abrirlo;
  - pendiente nativo: vaciar la caché de imágenes al ir a segundo plano.
- **Destello oscuro:** se vuelve a leer el modo del sistema antes de mostrar la app.
- **Videos:** los propios van en QA y en tienda (unos 12,6 MiB). Los de presentadores, con «Video en revisión», solo en QA.
- **Muñecos:** fuera donde hay video real; quedan 2.
- **TalkBack:** sin coma inicial, interruptores en una sola parada; las pestañas ya tenían su rol.
- **Enlace al arrancar:** ya no se pierde.
- **Otros:**
  - Macros a 1 decimal, «Inicio» traducido y sin el texto interno;
  - diálogo «Deshacer la restauración»;
  - «Más» ya no se corta.
- **Horario del chat:** L–V 9–18, sábado 9–12, domingo libre.
- Nube: tsc 0, **Jest 275/275 suites, 2568 pruebas aprobadas**, verify:qa-config y verify:store OK (43 videos propios, ninguno excluido).
