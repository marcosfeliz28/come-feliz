# candidata-14 · candidata-13 + arreglos del encargo 45, decisiones de Marcos y medios nuevos (solo QA)

- Bundle **incremental sobre candidata-13**: `candidata-14-d87df923.bundle`, 5223946 bytes, SHA-256 `a85424147cd2a247586993696aedf559d45fafc605cd8a4f414506c1f04a72b3`.
- Cabeza `d87df9239abdd5ff6672474ac1393b58fe4e43cb`, árbol `3eff5992afe568c950193909aacb8cbbe10c85b7`. Rama del bundle: `refs/heads/wt/cand14`. **`npm ci` real**, solo QA, con `prebuild --clean`.
- **Encargo 45:**
  - «Registrar comida» se desplaza entero con cualquier tamaño de letra; solo el buscador queda fijo arriba;
  - la caja de días del editor de la Central ya no sale aplastada;
  - «Mi plan» muestra un aviso cuando el chat está apagado.
- **Decisiones de Marcos:**
  - % de grasa opcional en «Sobre ti»;
  - **retos de 28 días**;
  - los feriados cuentan;
  - las sustancias peligrosas no se pueden marcar «Lo tomo»;
  - la tarjeta del plan dice «chat de la app» y «tu coach»;
  - en tienda no hay contenido de ejemplo, precios de referencia ni canje.
  - En QA **sí** se ve la vista previa de planes, lo cual es nuevo.
- **Central:** las compras de prueba salen marcadas «[Prueba]» y fuera de la cola, con la casilla «Mostrar compras de prueba».
- **Medios:** 12 fotos nuevas de comida dominicana (mangú, queso frito, guineítos, concón, plátanos y otras) y 2 videos nuevos: abdominal en máquina y estiramiento de pantorrilla en pared.
- **Suplementos (de la 13):** solo «Evidencia fuerte» o «moderada».
- Nube: tsc 0, Jest 2916 aprobadas, servidor vitest 943, verify:qa-config y verify:store OK (sin texto de vista previa en tienda; 86 videos excluidos comprobados).
