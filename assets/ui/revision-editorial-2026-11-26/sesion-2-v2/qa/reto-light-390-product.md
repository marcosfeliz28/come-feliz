# Come Feliz · Reto claro · producto independiente

**PASS para candidato de producto.** Fecha: 27 nov 2026. Responsable: auditoría independiente B, distinta del autor y del revisor editorial. Archivo abierto `renders/reto-light-390.png`, 780 × 1688 px, ES claro, listo, 390 × 844 CSS px. SHA-256 `9f90b4341d248bd18bec51eba30ffcafeb0f04407a169ac0a068e122d9358a2a`, cotejado con el manifiesto.

- **Archivo.** Se ven «Vista previa» y «Compra no disponible» antes del selector Secado/Aumento. Secado está seleccionado. Las cuatro inclusiones y tres exclusiones se leen a 390. «Qué necesitas» empieza en el borde inferior como continuación de la vista desplazable.
- **Web.** En Chromium con movimiento reducido a 390 y 320, Aumento cambia `aria-pressed`; el CTA lleva a `page=elegibilidad&kind=guide&goal=bulk&product=guide_bulk`. Abrí los acordeones de requisitos y devoluciones. Contienen tres requisitos, cinco condiciones y el correo bajo enlace `mailto:`. Verifiqué 30 USD como precio previsto y ningún desborde de ancho. Tras expandir, el desplazamiento llega a 1062 px a 390 y 1386 px a 320, con el CTA disponible.
- **Paridad.** La rama Claude en `plan-product.tsx` usa un precio de referencia, conserva las condiciones del reto y el correo, y lo muestra como vista previa. El recorrido web simula requisitos y no ejecuta compra ni envío real. Prueba en app y teléfono fuera del alcance.

Lecturas de dirección registradas en el preflight del archivo.
