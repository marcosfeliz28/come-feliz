# H6 · Servicios del coach, retos y chat

Estado: **muestra visual; sin cobros ni integración**.

Rutas comprobadas en la rama de Claude: `(tabs)/coach.tsx`, `plan-eligibility.tsx`, `guide.tsx`, `intake.tsx` y `chat.tsx`.

Estados cubiertos:

- servicio disponible, tienda desactivada y plan pendiente;
- formulario por pasos y texto provisional;
- reto de ejemplo;
- vista previa de WhatsApp sin envío automático;
- chat listo, vacío, carga y error;
- mensajes enviados, enviando, audio y límite de 110 s;
- referencias a los estados reales `no_account` y `off`.

No incluye datos de clientes, promesas, activación de pagos ni afirmaciones médicas.