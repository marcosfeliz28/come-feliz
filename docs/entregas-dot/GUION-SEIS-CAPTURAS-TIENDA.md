# Guion de capturas para App Store y Google Play · Come Feliz 1.0

Capturar las mismas seis escenas en la build final, en español e inglés por separado, con datos enteramente sintéticos. No se tomaron capturas ni se abrió un teléfono. Sin precios, anuncios de prueba, marcas de terceros, compra, chat, planes demo ni datos personales. Los estados reales de la build mandan sobre este guion.

| Orden | Pantalla | Estado de ejemplo | ES ≤40 | EN ≤40 | ¿Por qué aquí? |
|---:|---|---|---|---|---|
| 1 | Hoy | Día de muestra con anillo, barras y comidas; ejemplo equilibrado, sin nombre ni banner. | Tu día de un vistazo (20) | Your day at a glance (20) | Presenta de inmediato la utilidad principal. |
| 2 | Diario | Abrir el día de muestra. Desayuno y almuerzo anotados, con porciones y totales ficticios. | Revisa lo que comiste (21) | Review what you ate (19) | Enseña dónde se organizan las entradas. |
| 3 | Comidas | Buscar mangú y mostrar porciones de casa de una ficha si el resultado de búsqueda no tiene una medida legible. | Encuentra comida dominicana (27) | Find Dominican foods (20) | Distingue el catálogo con un ejemplo concreto. |
| 4 | Entrenar | Rutina propia de ejemplo y una serie anotada; evitar Coach y no mostrar demostraciones de video si la build firmada no las trae. | Anota tus series (16) | Log your sets (13) | Demuestra el registro de entrenamiento. |
| 5 | Progreso | Peso de ejemplo en varios días; gráfico sin prometer una dirección o un resultado. | Mira tu progreso (16) | See your progress (17) | Presenta el historial sin promesas. |
| 6 | Suplementos | Índice con categorías y búsqueda; no mostrar dosis, textos clínicos, sustancias de riesgo ni fichas sin revisar. Si la pantalla no está en la versión final, detener esta toma y consultar alternativa. | Explora la biblioteca (21) | Explore the library (19) | Muestra cómo se explora el contenido sin recomendar consumo. |

- **iPhone:** propuesto 1320×2868 si la consola admite el iPhone elegido; **Android:** propuesto 1080×1920 según guía de QA. No estirar ni pintar contenido encima. Si la pantalla o el dispositivo real no cumplen dimensiones, verificar la configuración en la consola; no certificar una captura redimensionada como nativa.
- **PC:** confirmar que el texto nativo coincide con el idioma, capturar PNG sin datos reales y registrar versión, teléfono, idioma, fecha y SHA-256 bajo `assets/ui/qa/capturas-tienda/`; revisar recortes y legibilidad a escala de móvil. Esto no autoriza subir a tiendas.
- Fuente de alcance: `docs/COLA-DE-TRABAJO-2026-12-14.md` blob `b7929766`; medidas de referencia de `docs/PAQUETE_TIENDA_1.0.md`. La cola actual reemplaza la selección de escenas del §5 del borrador anterior.
