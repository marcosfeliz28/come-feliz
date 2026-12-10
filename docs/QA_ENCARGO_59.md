# QA encargo 59: candidata-22 (PARCIAL)

Pruebas de la candidata-22 (HEAD d20f741e), compilada con `npm ci` real y `prebuild --clean`.
- La compilación salió bien en 16,6 minutos.
- El APK pesa 260 MB y trae 3 ABI: arm64-v8a, armeabi-v7a y x86_64.

**Estado:**
- ZTE: completo.
- Maestro: completo.
- Galería del emulador: todavía en curso, se añadirá al terminar.

## Lo más serio primero
- **SIGUE: la barra vieja aparece en Metas, Escanear y Reto.**
- **SIGUE: Ajustes tiene una imagen de cabecera con el «Atrás» flotando.** Progreso y Entrenar muestran solo la marca.
- **NUEVO: Chequeo usa FLAG_SECURE**, así que sale en negro en las capturas. Confirmar si es intencional.
- **NUEVO: en Ajustes › Perfil, la etiqueta «Peso actual» queda medio tapada** al desplazarse hasta el error.
- **Aumento:** la compra dice «Comprar · Próximamente»; se entra por «Ver la guía de ejemplo».

## Arreglado en la 22 (ZTE)
- Hoy conserva las metas de los días pasados.
- En Recordatorios, toda la fila activa el interruptor: la fila mide 56 dp y la flecha 48 dp.
- Ya no hay botones muertos en Crear alimento ni en Perfil.
- Se rechaza un peso de 9999.
- Permisos abre una hoja.
- Escanear sin cámara explica qué pasa.
- El teclado funciona bien.
- «Ver cómo se hace» abre la hoja directamente.
- **Arranque en frío:** 10 de 10 sin «Algo salió mal». Tiempos: 2918–3226 ms, con una mediana de unos 3040 ms.

## Maestro
9 de 9 flujos pasan en la ronda 1. El flujo 8 solo se corrió una vez.

## No probado
- «Guardar» de la bienvenida: necesita `pm clear`.
- Alternativas de Aumento (pollo, maní, tilapia): hay que avanzar el día.

## Archivos
- `assets/ui/qa/encargo-59/ZTE/QA_59_ZTE.md` y sus capturas.
- `assets/ui/qa/encargo-59/MAESTRO/QA_59_MAESTRO.md`.
