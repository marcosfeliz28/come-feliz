# Triple revisión — Registrar, primera lectura V4

**Candidato, pendiente de aprobación e integración.** Fuente editable: `registrar-lectura-v4.html` y `.css`. Manifiesto final SHA-256: `bc1d50a046592723995bfe17bf538dbc48d0e9432ebf5e26dde1166542fb772e`.

| Pase | Alcance comprobado | Resultado |
| --- | --- | --- |
| A, diseño | Revisé estados de carga, primer error y recuperación, recortes 390 y 320, y el botón inferior oscuro. Render local de 30/30 PNG con dimensiones y hashes comprobados. Probé en Playwright la búsqueda oscura: flecha oculta en vacío y visible con `ar`; un solo botón «Añadir alimento». | PASS estático |
| B, editorial independiente | Abrió los 30 PNG finales y verificó 30 hashes. Confirmó foto ilustrativa rotulada, copy visible, sin falso vacío y variante clara/oscura intencional. | PASS estático |
| C, producto independiente | Abrió los 30 PNG finales y verificó 30 hashes. Confirmó carga/error sin vacío falso, reintento, recuperación y un CTA inferior oscuro a 320/390. Revisó el contrato de `/log` en `939186b`. | PASS estático |

El primer pase C encontró un CTA duplicado y búsqueda oscura oculta permanentemente; se corrigieron fuente y 30 capturas antes de los pases B/C finales. El primer comentario B sobre diferencias entre temas se retiró al cotejar el comportamiento aprobado de claro y oscuro.

**Pendiente para Claude:** la app debe distinguir lectura válida para la fecha visible de `entries=[]`, ocultar la tarjeta vacía hasta éxito y conservar entradas confirmadas de esa fecha si falla una actualización. Los HTML son una referencia editable; sus botones no navegan. No hubo prueba integrada, teléfono, contraste medido, texto ampliado ni lector de pantalla.
