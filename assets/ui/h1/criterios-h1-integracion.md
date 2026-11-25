# H1 · Correctivo para integración

Estado: **integrado por Claude en `ee17c2cb`; pendiente de prueba en teléfono**.

- `icon.png`: 1024 × 1024, PNG RGB verdadero, sin alfa ni chunk `tRNS`, opaco y a sangre.
- `android-foreground.png`, `android-background.png`, `android-monochrome.png`: 1024 × 1024; símbolo dentro del 66 % central.
- `splash-icon.png`: 1024 × 1024 transparente, símbolo sin texto.
- Modos solicitados por Marcos: claro con fondo crema `#F7F5F1` y `splash-symbol-cream.svg`; oscuro con fondo bosque profundo `#10201B` y símbolo claro existente. La configuración la conecta Claude; este lote no cambia la app.
- `notification.png`: 96 × 96, blanco transparente. `favicon.png`: 48 × 48.
- `tabs/`: Hoy, Progreso, Coach y Ajustes usan silueta rellena en activo y contorno en inactivo; la forma, masa y color cambian, no llevan texto y usan viewBox 24. Registrar conserva su acción central.
- Rutas conectadas: Hoy, Progreso, Coach y Ajustes. Registrar conserva el botón redondo central de la app; sus SVG quedan como referencia, no como pestaña conectada.

`tabbar.svg` y `splash.svg` anteriores quedan como exploración y no deben conectarse. Claude debe actualizar los activos corregidos y devolver prueba visual en iOS/Android.

Validación pendiente: render a 24/32 px, escala de grises, claro/oscuro y teléfono. La revisión de fuente confirma cuatro pares relleno/contorno; no se afirma prueba visual en este corte.

QA visual adicional: los cuatro pares se renderizaron desde el SVG real a 24 y 32 px sobre bosque. Hoy, Progreso, Coach y Ajustes conservan silueta reconocible; relleno/contorno se distingue sin depender del color. Claro y teléfono siguen pendientes. Claude integró las siluetas y recortó las líneas internas de Coach para heredar correctamente el tema.
