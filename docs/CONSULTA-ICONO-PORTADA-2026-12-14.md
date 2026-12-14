# Consulta con Gemini y ChatGPT: ícono, portada y capturas de la tienda

**Qué hay hoy (entregado por Claude PC, sin regenerar el logo):** ícono 512×512 y 1024×1024 con el logo «C con tenedor + F» (naranja terracota y verde bosque con borde dorado) sobre fondo verde muy oscuro; portada 1024×500 con el logo a la izquierda sobre crema, «COME FELIZ» en dos líneas (verde y terracota) y el texto «Calorías y macros, fácil». Archivos: `assets/ui/qa/qa-encargo-79/arte/` (rama `reporte-calidad`).

## Propuestas a decidir (solo composición; el logo no se toca)
**Ícono**
- **A. Como está:** logo grande centrado sobre verde oscuro. Ventaja: fiel al máster. Riesgo: el borde dorado se pierde a 48 px.
- **B. Fondo crema** (igual a la portada): más luminoso en la tienda, menos contraste con otras apps verdes.
- **C. Fondo terracota** con el logo en crema: más llamativo; hay que comprobar que la F verde no se pierda.
**Portada 1024×500**
- **A. Como está** (logo + nombre + lema corto).
- **B. Lema distinto:** «Registra tus comidas y entrenamientos» (el que pedía Dot) en vez de «Calorías y macros, fácil». Ojo: nada de promesas de resultados ni lenguaje médico.
- **C. Con una captura de la app** a la derecha (teléfono pequeño) en lugar del logo grande, para que se vea qué hace.
**Capturas (6 por plataforma, `docs/FICHA_TIENDA_BORRADOR.md` §5):** Hoy, Diario, Comidas, Entrenar, Progreso y Suplementos. Se toman con la versión final en teléfono real.

## Texto para pegar en Gemini y en ChatGPT (adjunta las dos imágenes)
> Soy el dueño de una app de hábitos de alimentación y entrenamiento, «Come Feliz», que sale en Google Play y App Store en español (República Dominicana). Te adjunto el ícono (512×512) y la portada de Google Play (1024×500) actuales. No puedes cambiar el logo. Quiero tu opinión sobre composición, no sobre el logo.
> 1) ¿Se lee el ícono a 48×48 px y dentro de la máscara redonda de Android? ¿Qué cambiarías (fondo, margen, tamaño del logo)?
> 2) ¿La portada comunica de un vistazo qué hace la app? Dame 3 lemas cortos (máximo 6 palabras) sin promesas de resultados, sin lenguaje médico y sin la palabra «garantizado».
> 3) ¿Mejor fondo crema o fondo verde oscuro para destacar en la tienda entre otras apps de nutrición?
> 4) Dime los 3 errores más comunes que hacen rechazar o pasar desapercibido un ícono o una portada, y si alguno aplica aquí.
> Responde en español, en lista corta, con una recomendación final.

## Cómo decidir
Pega las dos respuestas aquí o en el chat con Claude. Se elige la mayoría, se prepara el archivo final y Claude PC lo exporta con SHA-256. Marcos aprueba antes de subir nada a las consolas.
