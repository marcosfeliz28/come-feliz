# Probióticos · pase de producto independiente

**PASS de archivo para los tres tamaños como fotografía representativa de categoría.** Candidata, pendiente de aprobación de Marcos. La reapertura final del diseñador consta en el manifiesto activo tras este pase y el editorial de B.

- Responsable: ChatGPT · /root/editorial_forms_chat · producto independiente (distinto del autor y de B editorial).
- Fecha del dictamen: `2026-11-27T09:21:54.288254+00:00`.
- Alcance: apertura visual individual de los tres archivos existentes con `view_image`, tamaño nativo disponible, revisión de encuadre/formato y uso de categoría; cotejo de mapeo en `modules/supplements.js`. No se generó ni reexportó ninguna imagen.
- Referencias abiertas: `aprobados/07-plato-dominicano.png` (cerámica/piedra/lino), SHA `a9e7f9464d6ee08ab002b25a5dbf18c25ec0071602a49af6052bf4529cf9b6ba`; `assets/ui/estilo/arte-editorial-h03-agua-final.webp` (luz/materiales/apoyo), SHA `3d154304a0565eed2a5798337d593a013996a74a4fee8e3cdaec7c5c1b4f50aa`.
- Decodificación y SHA contrastados con el manifiesto activo `qa/probioticos-production.json`; coincidencia de los tres archivos. No se heredó el dictamen de B.

## Ficha de uso

Pieza 081 · categoría `probioticos` / Probióticos / Probiotics, 7 fichas. `art/probioticos-384.webp` acompaña el nombre y conteo. Cápsulas opacas sin inscripción, como presentación genérica; no imagen de microorganismos, producto ni cepa.

## Evidencia por archivo abierto

| Archivo | Formato / dimensiones | SHA-256 | Dictamen y evidencia de producto |
| --- | --- | --- | --- |
| `art/probioticos-original.png` | PNG RGB · 1254 × 1254 px | `e448b4ecabcc474708fd15c6994c00883da2ff47ef003123ff4217cb971e2e5b` | **PASS**. Cápsulas enteras separadas en un platillo completo. Cada una presenta empalme circunferencial fino, extremos redondeados y sombra independiente, sin trama dibujada ni marcas. La composición deja aire y se mantiene apoyada en la piedra. |
| `art/probioticos-1024.webp` | WEBP RGB · 1024 × 1024 px | `d85f650eecb259b9c0119073923c0183905c7203941d35f08dd56b414c688a37` | **PASS**. Conserva las uniones finas, la separación y el borde entero del plato; no aparecen piezas pegadas o recortes por conversión. El tono claro de la cápsula se diferencia del plato por borde y sombra. |
| `art/probioticos-384.webp` | WEBP RGB · 384 × 384 px | `42aa1bee64147697b0452207154146d95cb9413f077fba19f3973ed36a2a464d` | **PASS**. Aunque el plato ocupa una parte contenida del cuadro, se distinguen cápsulas oblongas y sus posiciones separadas. El margen y el platillo no se cortan, y la identificación de categoría queda en el rótulo editable, sin depender del empalme microscópico. |

## Cotejo de contenido y límites

Cápsula opaca no demuestra microorganismos viables, especie, cepa, unidades formadoras de colonias ni conservación. La familiaridad de esta presentación no permite inferir contenido o eficacia. Se usa para una categoría amplia; el usuario identifica el ingrediente concreto mediante la ficha, evidencia y fuente.

No hay texto, marca, envase comercial, cara, sello de autoridad, pauta de uso ni promesa en estos archivos. La legibilidad de letras y controles no aplica al raster fotográfico; los nombres y los conteos quedan editables en la UI. El nombre de categoría es necesario y el código lo mantiene junto a cada miniatura, con `alt=""` decorativo y nombre accesible del botón. El encuadre cuadrado de los tres tamaños mantiene los objetos esenciales dentro; pared/arco/lino pueden terminar en el borde como ambientación.

La descripción del encargo sin dosis corresponde a las dos muestras de ficha de esta entrega por indicación directa; no se interpreta como prohibición universal ni altera el catálogo real. El número de cápsulas en una naturaleza muerta no es una pauta de consumo.

El PASS se limita a estos bytes y al uso representativo de categoría. No identifica sustancia, concentración, especie, cepa, dosis, seguridad o eficacia. Tampoco acredita integración de la app, pruebas en teléfono, revisión clínica ni impresión física. A 300 ppp, el cuadro entero equivale aproximadamente a 10.62 cm (1254), 8.67 cm (1024) o 3.25 cm (384) de lado; el destino de impresión y su color/preflight requieren comprobación aparte.

## Presentación web: incidencia corregida y retest

Se detectó una altura HTML fija: las miniaturas naturales cuadradas se mostraban en rectángulos CSS de 138 × 384 px a 320 ES claro; `object-fit:cover` recortaba el motivo. Evidencia antes del arreglo: `qa/historial/fotos-producto-web-before-height-auto.json`. El autor añadió `height:auto` a `.category-thumb`, sin cambiar estos archivos fotográficos. El catálogo aún no se había exportado; no se atribuye el fallo a un PNG ya revisado.

Retest independiente de producto **PASS**: `qa/fotos-producto-web.json`, 8 escenarios y 72 miniaturas (320/390, ES/EN, claro/oscuro), imágenes naturales 384 × 384, cuadros CSS cuadrados de 138 × 138 o 168 × 168 px, nombre persistente sin recorte, etiqueta accesible correspondiente, letra de 16 px y última categoría accesible por scroll; cero errores JS. Alcance: DOM web local sin capturas; no acredita teléfono, foco/animación o aprobación de una pantalla. La ampliación de texto y el pase completo de la interfaz corresponden a A. Se cierra esta incidencia en ese alcance; los tres SHA fotográficos permanecen intactos.

## Relectura y trazabilidad

Antes de esta pieza se reabrieron completos los cuatro documentos el `2026-11-27T09:21:40.740060+00:00`, cotejados por hash con la lectura íntegra de esta sesión. Instrucciones aplicadas: encargo exacto, forma genérica sin atribución, set/luz adulto, ausencia de texto/marcas, todos los tamaños y dictamen independiente por bytes.

| Documento | SHA-256 leído |
| --- | --- |
| `.agents/skills/come-feliz-editorial/SKILL.md` | `5af5b695cdcf686e0aa619f390daee35c6c643baff1038f4eecc4fcf3e3a5348` |
| `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/PROMPT-POR-PIEZA.md` | `3341c646f4d17505ba9a091ad6c8963198fa4bc988625d34ef4c8041835229c7` |
| `assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md` | `f49e0ed8f34392449c7c4f9eba13aa482003d4d8489a69552d1e267e728e0456` |
| `assets/ui/PROMPT_EDITORIAL_MAESTRO.md` | `910322d61941f1314f017de600f774007162a4aa85b2af3a6b73f8020a88ed27` |
