# Resumen sanitizado para revisión posterior

## Cambios funcionales

- Rutinas: persistencia por identidad, procedencia e idempotencia; entrada por identificador de rutina/grant y navegación local del área de entrenamiento.
- Macros: modos simple y avanzado, estimador local y navegación propia del área.
- Biblioteca: catálogo y previews públicos con guardas separadas para contenido protegido.
- Inicio: shell global accesible como invitado, sin formulario obligatorio.
- Coach/planes/retos: área conectada con contenido privado protegido antes del render.
- Navegación: Inicio global, Atrás determinista y controles inferiores propios por área.
- Pruebas: contratos de acceso, rutas, navegación, macros, rutinas por identidad y biblioteca.

## Riesgos que requieren revisión

- Los derechos de pagos, ebooks y grants no están conectados a un backend autoritativo.
- La idempotencia de rutinas es local; falta coordinación transaccional remota.
- Las guardas dependen de identidad/sesión local y necesitan pruebas de integración con cambio de cuenta, deep links y restauración real.
- La candidata es un prototipo integrado; no constituye evidencia de comportamiento en dispositivo físico ni de calidad de assets.
- El ajuste de Jest es independiente para que pueda revisarse o rechazarse sin alterar la candidata congelada.

Este resumen omite código fuente, rutas personales, datos de usuario, credenciales y material visual.
