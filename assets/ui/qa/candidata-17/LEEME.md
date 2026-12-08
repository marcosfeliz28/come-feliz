# candidata-17 · candidata-16 + Lote 1 de la decisión final (solo QA)

- Bundle **incremental sobre candidata-16**: `candidata-17-0556f037.bundle`, 80836 bytes, SHA-256 `142cd46908a8fec032520d484cc54fae81fed84a2ee5abcc452fb759e7a63d7c`.
- Cabeza `0556f0374008650fa914cc95c75522fe371c62af`, árbol `69f08efd35db0f88447ba9a63dc416b899790fb5`. Rama `refs/heads/wt/cand17`. **`npm ci` real**, solo QA, con `prebuild --clean`.
- **Venta de planes preparada** (sigue apagada: `plansStore` está en false):
  - el chat tiene su propio interruptor (`EXPO_PUBLIC_CHAT_ENABLED`);
  - la venta real ya no depende de la vista previa;
  - sin textos de ejemplo en la tienda, ni la frase de la nutricionista.
- **Cupo semanal:** se devuelve al cancelar o con un error seguro de la tienda; se guarda si el pago pudo haber pasado.
- **Génesis:** los textos dicen «tú y tu coach (Marcos Feliz o Génesis Vargas)», y la política de privacidad la nombra.
- **Borrar todos mis datos:** si el paso del servidor falla, se reintenta solo, y Ajustes lo avisa.
- **Peso:** la gráfica de 30 y 90 días queda gratis siempre.
- **Pruebas nuevas:** promesas médicas en todos los textos; respaldos de las versiones v1 a v11 sin pérdida; ensayo de migraciones 0001–0024.
- Nube: tsc 0, Jest 3195 aprobadas, servidor vitest 989, verify:qa-config y verify:store OK.
