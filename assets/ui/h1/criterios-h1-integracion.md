# H1 · Correctivo para integración

Estado: **entregado para conexión por Claude; no probado en la app**.

- `icon.png`: 1024 × 1024, opaco y a sangre.
- `android-foreground.png`, `android-background.png`, `android-monochrome.png`: 1024 × 1024; símbolo dentro del 66 % central.
- `splash-icon.png`: 1024 × 1024 transparente, símbolo sin texto. Fondos: claro `#F7F5F1`; oscuro `#10201B`.
- `notification.png`: 96 × 96, blanco transparente. `favicon.png`: 48 × 48.
- `tabs/`: SVG activo/inactivo, sin texto, viewBox 24.
- Rutas: Hoy, Progreso, Registrar, Coach y Ajustes.

`tabbar.svg` y `splash.svg` anteriores quedan como exploración y no deben conectarse. Claude debe conectar `app.config.ts` y tabs, y devolver prueba visual iOS/Android.