# Fichas sin foto y error: alimento y suplemento

Seis vistas candidatas con interfaz [HTML/CSS editable](fichas-fallbacks.html). Se reutiliza el icono SVG de la categoría Plantas. No se usan imágenes rechazadas, fotos nuevas ni interfaz rasterizada.

| Caso | Claro | Oscuro |
| --- | --- | --- |
| Mantequilla sin foto aprobada | [PNG](renders/fallback-butter-light.png) | [PNG](renders/fallback-butter-dark.png) |
| Error al consultar una ficha de alimento | [PNG](renders/fallback-foodError-light.png) | [PNG](renders/fallback-foodError-dark.png) |
| Valeriana sin foto individual | [PNG](renders/fallback-valerian-light.png) | [PNG](renders/fallback-valerian-dark.png) |

Controles de 320 px: [mantequilla oscura](renders/fallback-butter-dark-320.png), [valeriana oscura](renders/fallback-valerian-dark-320.png). Capturas principales 780 × 1688; controles 640 × 1400.

Datos cotejados: `b-mantequilla` en `src/data/foods-latam.ts` tiene porción «1 cucharadita», 5 g y 717 kcal/81.1 g grasa por 100 g. La muestra redondea 35.85 a **36 kcal** y 4.055 a **4.1 g** de grasa; proteína y carbohidratos se muestran como 0 g a ese redondeo. Es una ficha funcional sin la foto descartada; no reinstala el arte rechazado. El estado de error no inventa datos y ofrece reintentar o buscar.

`valerian` en `src/data/supplements/batch-01.json` pertenece a Plantas, tiene evidencia **insuficiente**, no está revisada y no tiene foto individual en `assets/supplements/webp/`. La muestra evita dosis, marcas y promesas. Incluye las precauciones principales del catálogo (alcohol/sedantes, medicamentos, embarazo/lactancia) y enlaza [la fuente NCCIH registrada en el catálogo](https://www.nccih.nih.gov/health/valerian). El SVG `assets/ui/h7/icons/plantas.svg` funciona como respaldo visual. Estas composiciones esperan revisión de Marcos; Claude debe comprobar ruta, datos, modo claro/oscuro, texto ampliado y teléfono antes de integrarlas. Costo: cero créditos.
