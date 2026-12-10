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

## Galería (emulador, candidata-22)

Resumen completo y tabla contra la galería 55: [QA_59_GALERIA.md](../assets/ui/qa/encargo-59/GALERIA/QA_59_GALERIA.md). Capturas en [galeria/](../assets/ui/qa/encargo-59/GALERIA/galeria/) (751 JPG de 540 px) y planchas en [planchas/](../assets/ui/qa/encargo-59/GALERIA/planchas/).

**Lo más grave primero:**
1. En Muy grande siguen las palabras partidas en Comparar («Sancoc / ho», «Carbohidra / tos»). Es SIGUE.
2. «Algo salió mal» no aparece en ninguna de las 280 capturas. Es ARREGLADO, aunque no se probó repetir.
3. La rutina en curso de Muy grande muestra «Esta rutina ya no existe» (id de prueba). No se puede comparar con la 55.
4. Los «No disponible» de premium, chat y not-found son textos de diseño, no fallos.
5. Para cumplir el límite de 30 MB, las JPG se generaron con calidad 65 (27,57 MiB).
