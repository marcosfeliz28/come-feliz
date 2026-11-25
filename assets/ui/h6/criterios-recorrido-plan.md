# H6 · Recorrido y estados del servicio

Complementa `h6/servicios-chat.html`; no repite servicios ni estados del chat.

- Cotejado con `plan-eligibility.tsx`, `intake.tsx` y `guide.tsx`.
- Recorrido: elegibilidad → formulario → revisión → entrega.
- Estados incluidos: formulario, enviado/en revisión, entregado, no viable y carga.
- “No viable” no diagnostica ni activa cobro. Las funciones siguen apagadas cuando lo indica la configuración.
- Evita reenvíos durante carga/revisión y mantiene una salida clara.
- Texto ≥16 px; pasos tienen número/check además de color.
- La muestra no compra, envía, activa servicios ni usa datos reales. Claude conserva la lógica y prueba estados.
