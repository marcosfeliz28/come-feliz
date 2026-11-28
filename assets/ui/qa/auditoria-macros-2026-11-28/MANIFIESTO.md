# Auditoría visual «Contar macros» · capturas del estado ACTUAL

Commit auditado: **ac82be8** · Fecha: 2026-11-28 · Build web de producción (`expo export --platform web`, sin `EXPO_PUBLIC_PLANS_PREVIEW`), Chromium (Playwright 1.63), deviceScaleFactor 2, JPEG calidad 95 (sin cuantizar, sin tope de KB). Capturas de viewport (no de página completa), con la barra de pestañas fija visible, tal como se ve en pantalla.

Datos: onboarding completado en el navegador (Marcos, hombre, 1988, 178 cm, 84 kg, activo moderado, «Equilibrado») y 8 alimentos del catálogo real registrados por la UI (huevo y pan en desayuno, arroz blanco, pollo y aguacate en almuerzo, pescado en cena, guineo y yogur en meriendas) más 3 toques de «+250 ml» de agua. Sin fixtures «ejemplo». Estado «vacío» = recién terminado el onboarding; «con datos» = tras esa carga.

## Errores visibles detectados

- **Texto partido a mitad de palabra: «Carbohidrat/os» (también «Carbohidrato/s»)**
  - Crear alimento, fila Proteína / Carbohidratos / Grasa (390): `017_anadir-manual_formulario_es-390-claro.jpg`, `034_anadir-manual_formulario_es-390-oscuro.jpg`
  - Detalle de alimento, tarjeta Información nutricional (390): `094_alimento-detalle_porción y nutrientes_es-390-claro.jpg`, `095_alimento-detalle_porción y nutrientes_es-390-claro.jpg`, `096_alimento-detalle_porción y nutrientes_es-390-oscuro.jpg`, `097_alimento-detalle_porción y nutrientes_es-390-oscuro.jpg`
  - Detalle de comida (Almuerzo), resumen de macros (390): `061_comida-detalle_almuerzo con entradas_es-390-claro.jpg`, `075_comida-detalle_almuerzo con entradas_es-390-oscuro.jpg`
  - Hoy, tarjeta Balance nutricional a 320 (se parte «Carbohidrato/s»; también visible en las capturas de Movimiento y Comida que la dejan a la vista): `037_hoy-movimiento_vacío_es-320-claro.jpg`, `038_hoy-comida_vacío_es-320-claro.jpg`, `039_hoy-balance_vacío_es-320-claro.jpg`, `082_hoy-movimiento_con datos_es-320-claro.jpg`, `083_hoy-comida_con datos_es-320-claro.jpg`, `084_hoy-balance_con datos_es-320-claro.jpg`
- **Texto cortado con puntos suspensivos en la tarjeta Nutrición a 320: «Desay…», «Almuer…»**
  - Hoy a 320: `038_hoy-comida_vacío_es-320-claro.jpg`, `039_hoy-balance_vacío_es-320-claro.jpg`, `083_hoy-comida_con datos_es-320-claro.jpg`, `084_hoy-balance_con datos_es-320-claro.jpg`
- **Chip «Arma tu plato» cortado por el borde derecho, sin degradado ni indicio de que se desliza (a 320 queda «Arm»)**
  - Añadir comida y resultados de búsqueda (ES 390 claro y oscuro, 320): `010_anadir-comida_recientes vacio_es-390-claro.jpg`, `011_anadir-busqueda_resultados de búsqueda_es-390-claro.jpg`, `012_anadir-busqueda_resultados de búsqueda_es-390-claro.jpg`, `027_anadir-comida_recientes vacio_es-390-oscuro.jpg`, `028_anadir-busqueda_resultados de búsqueda_es-390-oscuro.jpg`, `029_anadir-busqueda_resultados de búsqueda_es-390-oscuro.jpg`, `044_anadir-comida_recientes vacio_es-320-claro.jpg`, `045_anadir-busqueda_resultados de búsqueda_es-320-claro.jpg`, `046_anadir-busqueda_resultados de búsqueda_es-320-claro.jpg`, `065_anadir-comida_recientes con datos_es-390-claro.jpg`, `079_anadir-comida_recientes con datos_es-390-oscuro.jpg`, `093_anadir-comida_recientes con datos_es-320-claro.jpg`
  - EN 390: el chip «Build your plate» cabe justo al borde: `110_anadir-comida_recientes vacio_en-390-claro.jpg`, `111_anadir-busqueda_resultados de búsqueda_en-390-claro.jpg`, `112_anadir-busqueda_resultados de búsqueda_en-390-claro.jpg`
- **Anillo de calorías: «1,292 kcal registradas» desborda el círculo (la palabra «registradas» cruza el trazo; a 320 el número se parte en 3 líneas en el Balance)**
  - Hoy, «Tu día de un vistazo», con datos (390 claro y oscuro, 320): `057_hoy-macros-dia_con datos_es-390-claro.jpg`, `071_hoy-macros-dia_con datos_es-390-oscuro.jpg`, `085_hoy-macros-dia_con datos_es-320-claro.jpg`
  - Hoy 320 con datos, Balance nutricional («1,292 / kcal» en dos líneas): `083_hoy-comida_con datos_es-320-claro.jpg`, `084_hoy-balance_con datos_es-320-claro.jpg`
- **Botón de búsqueda de «Buscar alimento o plato» recortado a una franja roja en el borde derecho a 320**
  - Registrar a 320: `042_registrar_vacío_es-320-claro.jpg`, `043_registrar_vacío_es-320-claro.jpg`, `087_registrar_diario con entradas_es-320-claro.jpg`, `088_registrar_diario con entradas_es-320-claro.jpg`
- **Unidad huérfana en su propia línea: «0.4 / g» (texto interpretado de voz, 390) y «Para 158 / g» (detalle de alimento, 320)**
  - Voz con texto interpretado 390 claro: `062_voz_texto interpretado_es-390-claro.jpg`, `063_voz_texto interpretado_es-390-claro.jpg`
  - Detalle de alimento 320: `098_alimento-detalle_porción y nutrientes_es-320-claro.jpg`, `099_alimento-detalle_porción y nutrientes_es-320-claro.jpg`
- **Pantalla de escáner en web: hueco en blanco de unos 200 px entre el título y el mensaje (parece faltar un icono o ilustración)**
  - Escáner (ES 390 claro, oscuro, 320 y EN): `013_escaner_alternativa web (sin cámara)_es-390-claro.jpg`, `030_escaner_alternativa web (sin cámara)_es-390-oscuro.jpg`, `047_escaner_alternativa web (sin cámara)_es-320-claro.jpg`, `113_escaner_alternativa web (sin cámara)_en-390-claro.jpg`
- **El tema oscuro NO usa el diseño editorial de Hoy ni de Registrar: otro diseño (cabecera «COME FELIZ», tarjeta «Movimiento en tu rutina», botones «Escanear»/«Dictar», sin tarjeta «Balance nutricional»). El título «Movimiento en tu rutina» queda sobre la foto con poco contraste**
  - Hoy y Registrar en oscuro: `018_hoy-arriba_vacío_es-390-oscuro.jpg`, `019_hoy-agua_vacío_es-390-oscuro.jpg`, `020_hoy-movimiento_vacío_es-390-oscuro.jpg`, `021_hoy-comida_vacío_es-390-oscuro.jpg`, `022_hoy-balance_vacío_es-390-oscuro.jpg`, `023_hoy-macros-dia_vacío_es-390-oscuro.jpg`, `024_hoy-final_vacío_es-390-oscuro.jpg`, `025_registrar_vacío_es-390-oscuro.jpg`, `026_registrar_vacío_es-390-oscuro.jpg`, `066_hoy-arriba_con datos_es-390-oscuro.jpg`, `067_hoy-agua_con datos_es-390-oscuro.jpg`, `068_hoy-movimiento_con datos_es-390-oscuro.jpg`, `069_hoy-comida_con datos_es-390-oscuro.jpg`, `070_hoy-balance_con datos_es-390-oscuro.jpg`, `071_hoy-macros-dia_con datos_es-390-oscuro.jpg`, `072_hoy-final_con datos_es-390-oscuro.jpg`, `073_registrar_diario con entradas_es-390-oscuro.jpg`, `074_registrar_diario con entradas_es-390-oscuro.jpg`
- **Barra de pestañas a 320: las etiquetas «Progreso» y «Registrar» casi se tocan**
  - Cualquier captura con barra a 320: `035_hoy-arriba_vacío_es-320-claro.jpg`, `036_hoy-agua_vacío_es-320-claro.jpg`, `037_hoy-movimiento_vacío_es-320-claro.jpg`, `038_hoy-comida_vacío_es-320-claro.jpg`, `039_hoy-balance_vacío_es-320-claro.jpg`, `040_hoy-macros-dia_vacío_es-320-claro.jpg`, `041_hoy-final_vacío_es-320-claro.jpg`, `042_registrar_vacío_es-320-claro.jpg`, `043_registrar_vacío_es-320-claro.jpg`, `044_anadir-comida_recientes vacio_es-320-claro.jpg`, `045_anadir-busqueda_resultados de búsqueda_es-320-claro.jpg`, `046_anadir-busqueda_resultados de búsqueda_es-320-claro.jpg`, `047_escaner_alternativa web (sin cámara)_es-320-claro.jpg`, `048_voz_vacío_es-320-claro.jpg`, `049_metas_metas diarias_es-320-claro.jpg`, `050_metas_metas diarias_es-320-claro.jpg`, `051_anadir-manual_formulario_es-320-claro.jpg`, `080_hoy-arriba_con datos_es-320-claro.jpg`, `081_hoy-agua_con datos_es-320-claro.jpg`, `082_hoy-movimiento_con datos_es-320-claro.jpg`, `083_hoy-comida_con datos_es-320-claro.jpg`, `084_hoy-balance_con datos_es-320-claro.jpg`, `085_hoy-macros-dia_con datos_es-320-claro.jpg`, `086_hoy-final_con datos_es-320-claro.jpg`, `087_registrar_diario con entradas_es-320-claro.jpg`, `088_registrar_diario con entradas_es-320-claro.jpg`, `089_comida-detalle_almuerzo con entradas_es-320-claro.jpg`, `090_voz_texto interpretado_es-320-claro.jpg`, `091_voz_texto interpretado_es-320-claro.jpg`, `092_progreso_con datos_es-320-claro.jpg`, `093_anadir-comida_recientes con datos_es-320-claro.jpg`, `098_alimento-detalle_porción y nutrientes_es-320-claro.jpg`, `099_alimento-detalle_porción y nutrientes_es-320-claro.jpg`
- Sin errores de: scroll horizontal del documento (medido en cada captura, ninguno), imágenes rotas (ninguna), líneas sueltas, solapes de elementos interactivos.
- La detección automática marcó solo el carrusel de chips (desplazable a propósito); está recogido arriba.

## No se pudo capturar / limitaciones de la web

- **Escáner de códigos:** la cámara no existe en web; se capturó la pantalla alternativa («El escáner de códigos de barras está solo en la app del teléfono»). Solo se vio el escáner real en nativo.
- **Voz:** el micrófono no existe en web; la pantalla es un cuadro de texto (dictado del sistema). Se capturó vacía y con el texto «arroz con pollo y un huevo» interpretado. No se grabó audio.
- **Foto IA / foto para después / cámara:** no accesibles en web, no capturadas.
- **Agua:** no hay pantalla propia; es la tarjeta «Agua» de Hoy (0 ml y 750 ml). Capturada en cada variante.
- **Movimiento con ejercicio registrado:** no se cargó ningún entrenamiento; solo el estado «sin movimiento».
- **Metas:** `/goals` capturada con los valores calculados (sin editar). Variantes EN solo de pantallas principales (390 claro); EN oscuro y EN 320 no se pidieron.
- Intermitente: al navegar a `/scan` justo después de otra pantalla apareció a veces «Come Feliz ya está abierto en otra pestaña… Reintentar» y luego «Algo salió mal / Reintentar» (visto en ES claro y en EN durante la captura). Es el bloqueo de la base de datos al recargar la página en el arnés, no se pudo atribuir a la app; se recapturó tras reintentar y esas pantallas de error no están en la carpeta.
- El export web compiló sin errores; no hay archivos de prueba bajo `src/app`.

## Tabla de capturas

| archivo | ruta | estado | idioma | tema | viewport | posición de scroll | commit |
|---|---|---|---|---|---|---|---|
| `001_hoy-arriba_vacío_es-390-claro.jpg` | `/ (tab Hoy)` | vacío | ES | claro | 390×844 | arriba (scrollTop 0px de 2681px) | ac82be8 |
| `002_hoy-agua_vacío_es-390-claro.jpg` | `/ (tab Hoy)` | vacío | ES | claro | 390×844 | sección Agua (scrollTop 355px de 2681px) | ac82be8 |
| `003_hoy-movimiento_vacío_es-390-claro.jpg` | `/ (tab Hoy)` | vacío | ES | claro | 390×844 | sección Movimiento (scrollTop 594px de 2681px) | ac82be8 |
| `004_hoy-comida_vacío_es-390-claro.jpg` | `/ (tab Hoy)` | vacío | ES | claro | 390×844 | sección Comida (scrollTop 648px de 2681px) | ac82be8 |
| `005_hoy-balance_vacío_es-390-claro.jpg` | `/ (tab Hoy)` | vacío | ES | claro | 390×844 | sección Balance nutricional (scrollTop 978px de 2681px) | ac82be8 |
| `006_hoy-macros-dia_vacío_es-390-claro.jpg` | `/ (tab Hoy)` | vacío | ES | claro | 390×844 | sección TU DÍA, DE UN VISTAZO (scrollTop 1590px de 2681px) | ac82be8 |
| `007_hoy-final_vacío_es-390-claro.jpg` | `/ (tab Hoy)` | vacío | ES | claro | 390×844 | final de la pantalla (scrollTop 2681px de 2681px) | ac82be8 |
| `008_registrar_vacío_es-390-claro.jpg` | `/log (tab Registrar)` | vacío | ES | claro | 390×844 | arriba (scrollTop 0px de 216px) | ac82be8 |
| `009_registrar_vacío_es-390-claro.jpg` | `/log (tab Registrar)` | vacío | ES | claro | 390×844 | final de la pantalla (scrollTop 216px de 216px) | ac82be8 |
| `010_anadir-comida_recientes vacio_es-390-claro.jpg` | `/add` | recientes vacio | ES | claro | 390×844 | arriba (scrollTop 0px de 0px) | ac82be8 |
| `011_anadir-busqueda_resultados de búsqueda_es-390-claro.jpg` | `/add?meal=lunch&q=arroz` | resultados de búsqueda | ES | claro | 390×844 | arriba (scrollTop 0px de 881px) | ac82be8 |
| `012_anadir-busqueda_resultados de búsqueda_es-390-claro.jpg` | `/add?meal=lunch&q=arroz` | resultados de búsqueda | ES | claro | 390×844 | final de la pantalla (scrollTop 881px de 881px) | ac82be8 |
| `013_escaner_alternativa web (sin cámara)_es-390-claro.jpg` | `/scan` | alternativa web (sin cámara) | ES | claro | 390×844 | arriba (scrollTop 0px de 0px) | ac82be8 |
| `014_voz_vacío_es-390-claro.jpg` | `/voice` | vacío | ES | claro | 390×844 | arriba (scrollTop 0px de 0px) | ac82be8 |
| `015_metas_metas diarias_es-390-claro.jpg` | `/goals` | metas diarias | ES | claro | 390×844 | arriba (scrollTop 0px de 139px) | ac82be8 |
| `016_metas_metas diarias_es-390-claro.jpg` | `/goals` | metas diarias | ES | claro | 390×844 | final de la pantalla (scrollTop 139px de 139px) | ac82be8 |
| `017_anadir-manual_formulario_es-390-claro.jpg` | `/custom-food` | formulario | ES | claro | 390×844 | arriba (scrollTop 0px de 96px) | ac82be8 |
| `018_hoy-arriba_vacío_es-390-oscuro.jpg` | `/ (tab Hoy)` | vacío | ES | oscuro | 390×844 | arriba (scrollTop 0px de 2609px) | ac82be8 |
| `019_hoy-agua_vacío_es-390-oscuro.jpg` | `/ (tab Hoy)` | vacío | ES | oscuro | 390×844 | sección Agua (scrollTop 489px de 2609px) | ac82be8 |
| `020_hoy-movimiento_vacío_es-390-oscuro.jpg` | `/ (tab Hoy)` | vacío | ES | oscuro | 390×844 | sección Movimiento en tu rutina (scrollTop 307px de 2609px) | ac82be8 |
| `021_hoy-comida_vacío_es-390-oscuro.jpg` | `/ (tab Hoy)` | vacío | ES | oscuro | 390×844 | sección Tu comida de hoy (scrollTop 824px de 2609px) | ac82be8 |
| `022_hoy-balance_vacío_es-390-oscuro.jpg` | `/ (tab Hoy)` | vacío | ES | oscuro | 390×844 | sección Nutrición (scrollTop 1154px de 2609px) | ac82be8 |
| `023_hoy-macros-dia_vacío_es-390-oscuro.jpg` | `/ (tab Hoy)` | vacío | ES | oscuro | 390×844 | sección TU DÍA, DE UN VISTAZO (scrollTop 1518px de 2609px) | ac82be8 |
| `024_hoy-final_vacío_es-390-oscuro.jpg` | `/ (tab Hoy)` | vacío | ES | oscuro | 390×844 | final de la pantalla (scrollTop 2609px de 2609px) | ac82be8 |
| `025_registrar_vacío_es-390-oscuro.jpg` | `/log (tab Registrar)` | vacío | ES | oscuro | 390×844 | arriba (scrollTop 0px de 324px) | ac82be8 |
| `026_registrar_vacío_es-390-oscuro.jpg` | `/log (tab Registrar)` | vacío | ES | oscuro | 390×844 | final de la pantalla (scrollTop 324px de 324px) | ac82be8 |
| `027_anadir-comida_recientes vacio_es-390-oscuro.jpg` | `/add` | recientes vacio | ES | oscuro | 390×844 | arriba (scrollTop 0px de 0px) | ac82be8 |
| `028_anadir-busqueda_resultados de búsqueda_es-390-oscuro.jpg` | `/add?meal=lunch&q=arroz` | resultados de búsqueda | ES | oscuro | 390×844 | arriba (scrollTop 0px de 2602px) | ac82be8 |
| `029_anadir-busqueda_resultados de búsqueda_es-390-oscuro.jpg` | `/add?meal=lunch&q=arroz` | resultados de búsqueda | ES | oscuro | 390×844 | final de la pantalla (scrollTop 2602px de 2646px) | ac82be8 |
| `030_escaner_alternativa web (sin cámara)_es-390-oscuro.jpg` | `/scan` | alternativa web (sin cámara) | ES | oscuro | 390×844 | arriba (scrollTop 0px de 0px) | ac82be8 |
| `031_voz_vacío_es-390-oscuro.jpg` | `/voice` | vacío | ES | oscuro | 390×844 | arriba (scrollTop 0px de 0px) | ac82be8 |
| `032_metas_metas diarias_es-390-oscuro.jpg` | `/goals` | metas diarias | ES | oscuro | 390×844 | arriba (scrollTop 0px de 139px) | ac82be8 |
| `033_metas_metas diarias_es-390-oscuro.jpg` | `/goals` | metas diarias | ES | oscuro | 390×844 | final de la pantalla (scrollTop 139px de 139px) | ac82be8 |
| `034_anadir-manual_formulario_es-390-oscuro.jpg` | `/custom-food` | formulario | ES | oscuro | 390×844 | arriba (scrollTop 0px de 96px) | ac82be8 |
| `035_hoy-arriba_vacío_es-320-claro.jpg` | `/ (tab Hoy)` | vacío | ES | claro | 320×700 | arriba (scrollTop 0px de 3025px) | ac82be8 |
| `036_hoy-agua_vacío_es-320-claro.jpg` | `/ (tab Hoy)` | vacío | ES | claro | 320×700 | sección Agua (scrollTop 355px de 3025px) | ac82be8 |
| `037_hoy-movimiento_vacío_es-320-claro.jpg` | `/ (tab Hoy)` | vacío | ES | claro | 320×700 | sección Movimiento (scrollTop 594px de 3025px) | ac82be8 |
| `038_hoy-comida_vacío_es-320-claro.jpg` | `/ (tab Hoy)` | vacío | ES | claro | 320×700 | sección Comida (scrollTop 626px de 3025px) | ac82be8 |
| `039_hoy-balance_vacío_es-320-claro.jpg` | `/ (tab Hoy)` | vacío | ES | claro | 320×700 | sección Balance nutricional (scrollTop 978px de 3025px) | ac82be8 |
| `040_hoy-macros-dia_vacío_es-320-claro.jpg` | `/ (tab Hoy)` | vacío | ES | claro | 320×700 | sección TU DÍA, DE UN VISTAZO (scrollTop 1612px de 3025px) | ac82be8 |
| `041_hoy-final_vacío_es-320-claro.jpg` | `/ (tab Hoy)` | vacío | ES | claro | 320×700 | final de la pantalla (scrollTop 3025px de 3025px) | ac82be8 |
| `042_registrar_vacío_es-320-claro.jpg` | `/log (tab Registrar)` | vacío | ES | claro | 320×700 | arriba (scrollTop 0px de 415px) | ac82be8 |
| `043_registrar_vacío_es-320-claro.jpg` | `/log (tab Registrar)` | vacío | ES | claro | 320×700 | final de la pantalla (scrollTop 415px de 415px) | ac82be8 |
| `044_anadir-comida_recientes vacio_es-320-claro.jpg` | `/add` | recientes vacio | ES | claro | 320×700 | arriba (scrollTop 0px de 29px) | ac82be8 |
| `045_anadir-busqueda_resultados de búsqueda_es-320-claro.jpg` | `/add?meal=lunch&q=arroz` | resultados de búsqueda | ES | claro | 320×700 | arriba (scrollTop 0px de 1978px) | ac82be8 |
| `046_anadir-busqueda_resultados de búsqueda_es-320-claro.jpg` | `/add?meal=lunch&q=arroz` | resultados de búsqueda | ES | claro | 320×700 | final de la pantalla (scrollTop 1978px de 3631px) | ac82be8 |
| `047_escaner_alternativa web (sin cámara)_es-320-claro.jpg` | `/scan` | alternativa web (sin cámara) | ES | claro | 320×700 | arriba (scrollTop 0px de 0px) | ac82be8 |
| `048_voz_vacío_es-320-claro.jpg` | `/voice` | vacío | ES | claro | 320×700 | arriba (scrollTop 0px de 0px) | ac82be8 |
| `049_metas_metas diarias_es-320-claro.jpg` | `/goals` | metas diarias | ES | claro | 320×700 | arriba (scrollTop 0px de 348px) | ac82be8 |
| `050_metas_metas diarias_es-320-claro.jpg` | `/goals` | metas diarias | ES | claro | 320×700 | final de la pantalla (scrollTop 348px de 348px) | ac82be8 |
| `051_anadir-manual_formulario_es-320-claro.jpg` | `/custom-food` | formulario | ES | claro | 320×700 | arriba (scrollTop 0px de 279px) | ac82be8 |
| `052_hoy-arriba_con datos_es-390-claro.jpg` | `/ (tab Hoy)` | con datos | ES | claro | 390×844 | arriba (scrollTop 0px de 2713px) | ac82be8 |
| `053_hoy-agua_con datos_es-390-claro.jpg` | `/ (tab Hoy)` | con datos | ES | claro | 390×844 | sección Agua (scrollTop 355px de 2713px) | ac82be8 |
| `054_hoy-movimiento_con datos_es-390-claro.jpg` | `/ (tab Hoy)` | con datos | ES | claro | 390×844 | sección Movimiento (scrollTop 594px de 2713px) | ac82be8 |
| `055_hoy-comida_con datos_es-390-claro.jpg` | `/ (tab Hoy)` | con datos | ES | claro | 390×844 | sección Comida (scrollTop 648px de 2713px) | ac82be8 |
| `056_hoy-balance_con datos_es-390-claro.jpg` | `/ (tab Hoy)` | con datos | ES | claro | 390×844 | sección Balance nutricional (scrollTop 978px de 2713px) | ac82be8 |
| `057_hoy-macros-dia_con datos_es-390-claro.jpg` | `/ (tab Hoy)` | con datos | ES | claro | 390×844 | sección TU DÍA, DE UN VISTAZO (scrollTop 1590px de 2713px) | ac82be8 |
| `058_hoy-final_con datos_es-390-claro.jpg` | `/ (tab Hoy)` | con datos | ES | claro | 390×844 | final de la pantalla (scrollTop 2713px de 2713px) | ac82be8 |
| `059_registrar_diario con entradas_es-390-claro.jpg` | `/log (tab Registrar)` | diario con entradas | ES | claro | 390×844 | arriba (scrollTop 0px de 466px) | ac82be8 |
| `060_registrar_diario con entradas_es-390-claro.jpg` | `/log (tab Registrar)` | diario con entradas | ES | claro | 390×844 | final de la pantalla (scrollTop 466px de 466px) | ac82be8 |
| `061_comida-detalle_almuerzo con entradas_es-390-claro.jpg` | `/meal?meal=lunch` | almuerzo con entradas | ES | claro | 390×844 | arriba (scrollTop 0px de 807px) | ac82be8 |
| `062_voz_texto interpretado_es-390-claro.jpg` | `/voice` | texto interpretado | ES | claro | 390×844 | arriba (scrollTop 0px de 914px) | ac82be8 |
| `063_voz_texto interpretado_es-390-claro.jpg` | `/voice` | texto interpretado | ES | claro | 390×844 | final de la pantalla (scrollTop 914px de 914px) | ac82be8 |
| `064_progreso_con datos_es-390-claro.jpg` | `/progress (tab Progreso)` | con datos | ES | claro | 390×844 | arriba (scrollTop 0px de 2483px) | ac82be8 |
| `065_anadir-comida_recientes con datos_es-390-claro.jpg` | `/add` | recientes con datos | ES | claro | 390×844 | arriba (scrollTop 0px de 300px) | ac82be8 |
| `066_hoy-arriba_con datos_es-390-oscuro.jpg` | `/ (tab Hoy)` | con datos | ES | oscuro | 390×844 | arriba (scrollTop 0px de 2641px) | ac82be8 |
| `067_hoy-agua_con datos_es-390-oscuro.jpg` | `/ (tab Hoy)` | con datos | ES | oscuro | 390×844 | sección Agua (scrollTop 489px de 2641px) | ac82be8 |
| `068_hoy-movimiento_con datos_es-390-oscuro.jpg` | `/ (tab Hoy)` | con datos | ES | oscuro | 390×844 | sección Movimiento en tu rutina (scrollTop 307px de 2641px) | ac82be8 |
| `069_hoy-comida_con datos_es-390-oscuro.jpg` | `/ (tab Hoy)` | con datos | ES | oscuro | 390×844 | sección Tu comida de hoy (scrollTop 824px de 2641px) | ac82be8 |
| `070_hoy-balance_con datos_es-390-oscuro.jpg` | `/ (tab Hoy)` | con datos | ES | oscuro | 390×844 | sección Nutrición (scrollTop 1154px de 2641px) | ac82be8 |
| `071_hoy-macros-dia_con datos_es-390-oscuro.jpg` | `/ (tab Hoy)` | con datos | ES | oscuro | 390×844 | sección TU DÍA, DE UN VISTAZO (scrollTop 1518px de 2641px) | ac82be8 |
| `072_hoy-final_con datos_es-390-oscuro.jpg` | `/ (tab Hoy)` | con datos | ES | oscuro | 390×844 | final de la pantalla (scrollTop 2641px de 2641px) | ac82be8 |
| `073_registrar_diario con entradas_es-390-oscuro.jpg` | `/log (tab Registrar)` | diario con entradas | ES | oscuro | 390×844 | arriba (scrollTop 0px de 364px) | ac82be8 |
| `074_registrar_diario con entradas_es-390-oscuro.jpg` | `/log (tab Registrar)` | diario con entradas | ES | oscuro | 390×844 | final de la pantalla (scrollTop 364px de 364px) | ac82be8 |
| `075_comida-detalle_almuerzo con entradas_es-390-oscuro.jpg` | `/meal?meal=lunch` | almuerzo con entradas | ES | oscuro | 390×844 | arriba (scrollTop 0px de 807px) | ac82be8 |
| `076_voz_texto interpretado_es-390-oscuro.jpg` | `/voice` | texto interpretado | ES | oscuro | 390×844 | arriba (scrollTop 0px de 914px) | ac82be8 |
| `077_voz_texto interpretado_es-390-oscuro.jpg` | `/voice` | texto interpretado | ES | oscuro | 390×844 | final de la pantalla (scrollTop 914px de 914px) | ac82be8 |
| `078_progreso_con datos_es-390-oscuro.jpg` | `/progress (tab Progreso)` | con datos | ES | oscuro | 390×844 | arriba (scrollTop 0px de 2483px) | ac82be8 |
| `079_anadir-comida_recientes con datos_es-390-oscuro.jpg` | `/add` | recientes con datos | ES | oscuro | 390×844 | arriba (scrollTop 0px de 300px) | ac82be8 |
| `080_hoy-arriba_con datos_es-320-claro.jpg` | `/ (tab Hoy)` | con datos | ES | claro | 320×700 | arriba (scrollTop 0px de 3153px) | ac82be8 |
| `081_hoy-agua_con datos_es-320-claro.jpg` | `/ (tab Hoy)` | con datos | ES | claro | 320×700 | sección Agua (scrollTop 355px de 3153px) | ac82be8 |
| `082_hoy-movimiento_con datos_es-320-claro.jpg` | `/ (tab Hoy)` | con datos | ES | claro | 320×700 | sección Movimiento (scrollTop 594px de 3153px) | ac82be8 |
| `083_hoy-comida_con datos_es-320-claro.jpg` | `/ (tab Hoy)` | con datos | ES | claro | 320×700 | sección Comida (scrollTop 648px de 3153px) | ac82be8 |
| `084_hoy-balance_con datos_es-320-claro.jpg` | `/ (tab Hoy)` | con datos | ES | claro | 320×700 | sección Balance nutricional (scrollTop 978px de 3153px) | ac82be8 |
| `085_hoy-macros-dia_con datos_es-320-claro.jpg` | `/ (tab Hoy)` | con datos | ES | claro | 320×700 | sección TU DÍA, DE UN VISTAZO (scrollTop 1642px de 3153px) | ac82be8 |
| `086_hoy-final_con datos_es-320-claro.jpg` | `/ (tab Hoy)` | con datos | ES | claro | 320×700 | final de la pantalla (scrollTop 3153px de 3153px) | ac82be8 |
| `087_registrar_diario con entradas_es-320-claro.jpg` | `/log (tab Registrar)` | diario con entradas | ES | claro | 320×700 | arriba (scrollTop 0px de 685px) | ac82be8 |
| `088_registrar_diario con entradas_es-320-claro.jpg` | `/log (tab Registrar)` | diario con entradas | ES | claro | 320×700 | final de la pantalla (scrollTop 685px de 685px) | ac82be8 |
| `089_comida-detalle_almuerzo con entradas_es-320-claro.jpg` | `/meal?meal=lunch` | almuerzo con entradas | ES | claro | 320×700 | arriba (scrollTop 0px de 1314px) | ac82be8 |
| `090_voz_texto interpretado_es-320-claro.jpg` | `/voice` | texto interpretado | ES | claro | 320×700 | arriba (scrollTop 0px de 1376px) | ac82be8 |
| `091_voz_texto interpretado_es-320-claro.jpg` | `/voice` | texto interpretado | ES | claro | 320×700 | final de la pantalla (scrollTop 1376px de 1376px) | ac82be8 |
| `092_progreso_con datos_es-320-claro.jpg` | `/progress (tab Progreso)` | con datos | ES | claro | 320×700 | arriba (scrollTop 0px de 2835px) | ac82be8 |
| `093_anadir-comida_recientes con datos_es-320-claro.jpg` | `/add` | recientes con datos | ES | claro | 320×700 | arriba (scrollTop 0px de 534px) | ac82be8 |
| `094_alimento-detalle_porción y nutrientes_es-390-claro.jpg` | `/food (desde búsqueda)` | porción y nutrientes | ES | claro | 390×844 | arriba (scrollTop 0px de 641px) | ac82be8 |
| `095_alimento-detalle_porción y nutrientes_es-390-claro.jpg` | `/food (desde búsqueda)` | porción y nutrientes | ES | claro | 390×844 | final de la pantalla (scrollTop 641px de 641px) | ac82be8 |
| `096_alimento-detalle_porción y nutrientes_es-390-oscuro.jpg` | `/food (desde búsqueda)` | porción y nutrientes | ES | oscuro | 390×844 | arriba (scrollTop 0px de 641px) | ac82be8 |
| `097_alimento-detalle_porción y nutrientes_es-390-oscuro.jpg` | `/food (desde búsqueda)` | porción y nutrientes | ES | oscuro | 390×844 | final de la pantalla (scrollTop 641px de 641px) | ac82be8 |
| `098_alimento-detalle_porción y nutrientes_es-320-claro.jpg` | `/food (desde búsqueda)` | porción y nutrientes | ES | claro | 320×700 | arriba (scrollTop 0px de 966px) | ac82be8 |
| `099_alimento-detalle_porción y nutrientes_es-320-claro.jpg` | `/food (desde búsqueda)` | porción y nutrientes | ES | claro | 320×700 | final de la pantalla (scrollTop 966px de 966px) | ac82be8 |
| `101_hoy-arriba_vacío_en-390-claro.jpg` | `/ (tab Hoy)` | vacío | EN | claro | 390×844 | arriba (scrollTop 0px de 2612px) | ac82be8 |
| `102_hoy-agua_vacío_en-390-claro.jpg` | `/ (tab Hoy)` | vacío | EN | claro | 390×844 | sección Water (scrollTop 355px de 2612px) | ac82be8 |
| `103_hoy-movimiento_vacío_en-390-claro.jpg` | `/ (tab Hoy)` | vacío | EN | claro | 390×844 | sección Movement (scrollTop 594px de 2612px) | ac82be8 |
| `104_hoy-comida_vacío_en-390-claro.jpg` | `/ (tab Hoy)` | vacío | EN | claro | 390×844 | sección Meal (scrollTop 648px de 2612px) | ac82be8 |
| `105_hoy-balance_vacío_en-390-claro.jpg` | `/ (tab Hoy)` | vacío | EN | claro | 390×844 | sección Nutrition balance (scrollTop 978px de 2612px) | ac82be8 |
| `106_hoy-macros-dia_vacío_en-390-claro.jpg` | `/ (tab Hoy)` | vacío | EN | claro | 390×844 | sección YOUR DAY AT A GLANCE (scrollTop 1590px de 2612px) | ac82be8 |
| `107_hoy-final_vacío_en-390-claro.jpg` | `/ (tab Hoy)` | vacío | EN | claro | 390×844 | final de la pantalla (scrollTop 2612px de 2612px) | ac82be8 |
| `108_registrar_vacío_en-390-claro.jpg` | `/log (tab Registrar)` | vacío | EN | claro | 390×844 | arriba (scrollTop 0px de 210px) | ac82be8 |
| `109_registrar_vacío_en-390-claro.jpg` | `/log (tab Registrar)` | vacío | EN | claro | 390×844 | final de la pantalla (scrollTop 210px de 210px) | ac82be8 |
| `110_anadir-comida_recientes vacio_en-390-claro.jpg` | `/add` | recientes vacio | EN | claro | 390×844 | arriba (scrollTop 0px de 0px) | ac82be8 |
| `111_anadir-busqueda_resultados de búsqueda_en-390-claro.jpg` | `/add?meal=lunch&q=rice` | resultados de búsqueda | EN | claro | 390×844 | arriba (scrollTop 0px de 1282px) | ac82be8 |
| `112_anadir-busqueda_resultados de búsqueda_en-390-claro.jpg` | `/add?meal=lunch&q=rice` | resultados de búsqueda | EN | claro | 390×844 | final de la pantalla (scrollTop 1282px de 1282px) | ac82be8 |
| `113_escaner_alternativa web (sin cámara)_en-390-claro.jpg` | `/scan` | alternativa web (sin cámara) | EN | claro | 390×844 | arriba (scrollTop 0px de 0px) | ac82be8 |
| `114_voz_vacío_en-390-claro.jpg` | `/voice` | vacío | EN | claro | 390×844 | arriba (scrollTop 0px de 0px) | ac82be8 |
| `115_metas_metas diarias_en-390-claro.jpg` | `/goals` | metas diarias | EN | claro | 390×844 | arriba (scrollTop 0px de 116px) | ac82be8 |
| `116_metas_metas diarias_en-390-claro.jpg` | `/goals` | metas diarias | EN | claro | 390×844 | final de la pantalla (scrollTop 116px de 116px) | ac82be8 |
| `117_anadir-manual_formulario_en-390-claro.jpg` | `/custom-food` | formulario | EN | claro | 390×844 | arriba (scrollTop 0px de 76px) | ac82be8 |
| `118_hoy-arriba_con datos_en-390-claro.jpg` | `/ (tab Hoy)` | con datos | EN | claro | 390×844 | arriba (scrollTop 0px de 2644px) | ac82be8 |
| `119_hoy-agua_con datos_en-390-claro.jpg` | `/ (tab Hoy)` | con datos | EN | claro | 390×844 | sección Water (scrollTop 355px de 2644px) | ac82be8 |
| `120_hoy-movimiento_con datos_en-390-claro.jpg` | `/ (tab Hoy)` | con datos | EN | claro | 390×844 | sección Movement (scrollTop 594px de 2644px) | ac82be8 |
| `121_hoy-comida_con datos_en-390-claro.jpg` | `/ (tab Hoy)` | con datos | EN | claro | 390×844 | sección Meal (scrollTop 648px de 2644px) | ac82be8 |
| `122_hoy-balance_con datos_en-390-claro.jpg` | `/ (tab Hoy)` | con datos | EN | claro | 390×844 | sección Nutrition balance (scrollTop 978px de 2644px) | ac82be8 |
| `123_hoy-macros-dia_con datos_en-390-claro.jpg` | `/ (tab Hoy)` | con datos | EN | claro | 390×844 | sección YOUR DAY AT A GLANCE (scrollTop 1590px de 2644px) | ac82be8 |
| `124_hoy-final_con datos_en-390-claro.jpg` | `/ (tab Hoy)` | con datos | EN | claro | 390×844 | final de la pantalla (scrollTop 2644px de 2644px) | ac82be8 |
| `125_registrar_diario con entradas_en-390-claro.jpg` | `/log (tab Registrar)` | diario con entradas | EN | claro | 390×844 | arriba (scrollTop 0px de 480px) | ac82be8 |
| `126_registrar_diario con entradas_en-390-claro.jpg` | `/log (tab Registrar)` | diario con entradas | EN | claro | 390×844 | final de la pantalla (scrollTop 480px de 480px) | ac82be8 |
| `127_comida-detalle_almuerzo con entradas_en-390-claro.jpg` | `/meal?meal=lunch` | almuerzo con entradas | EN | claro | 390×844 | arriba (scrollTop 0px de 777px) | ac82be8 |
| `128_voz_texto interpretado_en-390-claro.jpg` | `/voice` | texto interpretado | EN | claro | 390×844 | arriba (scrollTop 0px de 1524px) | ac82be8 |
| `129_voz_texto interpretado_en-390-claro.jpg` | `/voice` | texto interpretado | EN | claro | 390×844 | final de la pantalla (scrollTop 1524px de 1524px) | ac82be8 |
| `130_progreso_con datos_en-390-claro.jpg` | `/progress (tab Progreso)` | con datos | EN | claro | 390×844 | arriba (scrollTop 0px de 2523px) | ac82be8 |
| `131_alimento-detalle_porción y nutrientes_en-390-claro.jpg` | `/food (desde búsqueda)` | porción y nutrientes | EN | claro | 390×844 | arriba (scrollTop 0px de 545px) | ac82be8 |
| `132_alimento-detalle_porción y nutrientes_en-390-claro.jpg` | `/food (desde búsqueda)` | porción y nutrientes | EN | claro | 390×844 | final de la pantalla (scrollTop 545px de 545px) | ac82be8 |
