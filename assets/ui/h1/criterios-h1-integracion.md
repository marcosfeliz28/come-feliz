# H1 · Correctivo para integración

Estado: **integrado por Claude en `ee17c2cb`; pendiente de prueba en teléfono**.

- `icon.png`: 1024 × 1024, PNG RGB verdadero, sin alfa ni chunk `tRNS`, opaco y a sangre.
- `android-foreground.png`, `android-background.png`, `android-monochrome.png`: 1024 × 1024; símbolo dentro del 66 % central.
- `splash-icon.png`: 1024 × 1024 transparente, símbolo sin texto.
- Splash por defecto: bosque `#183E33` en claro y bosque profundo `#10201B` en oscuro. La alternativa crema queda aplazada hasta que Marcos la elija y exista un cuenco oscuro.
- `notification.png`: 96 × 96, blanco transparente. `favicon.png`: 48 × 48.
- `tabs/`: SVG activo con trazo 2.6 px e inactivo con trazo 1.6 px; no dependen solo del color, no llevan texto y usan viewBox 24.
- Rutas conectadas: Hoy, Progreso, Coach y Ajustes. Registrar conserva el botón redondo central de la app; sus SVG quedan como referencia, no como pestaña conectada.

`tabbar.svg` y `splash.svg` anteriores quedan como exploración y no deben conectarse. Claude debe actualizar los activos corregidos y devolver prueba visual en iOS/Android.
