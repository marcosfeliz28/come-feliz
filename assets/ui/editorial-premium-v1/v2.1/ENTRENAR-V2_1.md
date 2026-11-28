# Entrenar V2.1 · imágenes junto a los ocho ejercicios de Espalda

**Alcance solicitado por Marcos:** solo la lista de Espalda. Este paquete no sustituye ni aprueba el atlas 3D de Entrenar V2. La maqueta es [HTML editable](entrenar-lista-v2_1.html), [CSS](entrenar-lista-v2_1.css) y [datos/alternativas accesibles](entrenar-lista-v2_1.js). Los originales PNG de alta definición y las copias WebP móviles están en `media/`; el [manifiesto](manifest-v2_1.json) registra ruta, tamaño y SHA-256 de cada pieza y su referencia exacta.

## Vistas para revisión

[Las ocho juntas en claro](entrenar-v2_1-revision-8-light@2x.png) · [las ocho juntas en oscuro](entrenar-v2_1-revision-8-dark@2x.png). Estas dos láminas despliegan la lista completa solo para revisión; las capturas siguientes conservan el alto real de teléfono y la barra inferior.

| Ancho | Claro | Oscuro |
| --- | --- | --- |
| 320 px | [Inicio](entrenar-v2_1-light-320-lista-0@2x.png) · [medio](entrenar-v2_1-light-320-lista-1@2x.png) · [final](entrenar-v2_1-light-320-lista-2@2x.png) | [Inicio](entrenar-v2_1-dark-320-lista-0@2x.png) · [medio](entrenar-v2_1-dark-320-lista-1@2x.png) · [final](entrenar-v2_1-dark-320-lista-2@2x.png) |
| 390 px | [Inicio](entrenar-v2_1-light-390-lista-0@2x.png) · [medio](entrenar-v2_1-light-390-lista-1@2x.png) · [final](entrenar-v2_1-light-390-lista-2@2x.png) | [Inicio](entrenar-v2_1-dark-390-lista-0@2x.png) · [medio](entrenar-v2_1-dark-390-lista-1@2x.png) · [final](entrenar-v2_1-dark-390-lista-2@2x.png) |

[EN 320 oscuro, foco por teclado y movimiento reducido](entrenar-v2_1-dark-320-en-reducido@2x.png). Las capturas @2× miden 640 × 1400 o 780 × 1688 píxeles. En cada fila el nombre, el equipo y la foto son piezas separadas y editables; no se rasterizó la interfaz.

## Correspondencia exacta

| ID de catálogo | Nombre ES · equipo | WebP móvil | Referencia exacta comprobada después de generar |
| --- | --- | --- | --- |
| `superman` | Superman · sin equipo | [foto](media/superman.webp) | `assets/come-feliz/exercises/posters/06-superman-marcos.jpg`; catálogo general |
| `remo-a-una-mano` | Remo a una mano con mancuerna · mancuerna | [foto](media/remo-a-una-mano.webp) | `assets/own-exercises/thumbs/remo-a-una-mano-final.webp` |
| `remo-inclinado-con-mancuernas` | Remo inclinado con mancuernas · mancuerna | [foto](media/remo-inclinado-con-mancuernas.webp) | `assets/own-exercises/thumbs/remo-inclinado-con-mancuernas-final.webp` |
| `levantamiento-en-w` | Levantamiento de brazos en W · sin equipo | [foto](media/levantamiento-en-w.webp) | `assets/own-exercises/thumbs/levantamiento-en-w-final.webp` |
| `jalon-al-pecho-en-maquina` | Jalón al pecho en máquina · máquina | [foto](media/jalon-al-pecho-en-maquina.webp) | `assets/own-exercises/thumbs/jalon-al-pecho-en-maquina-final.webp` |
| `remo-en-maquina-con-apoyo` | Remo en máquina con apoyo · máquina | [foto](media/remo-en-maquina-con-apoyo.webp) | `assets/own-exercises/thumbs/remo-en-maquina-con-apoyo-final.webp` |
| `remo-con-barra` | Remo con barra · barra | [foto](media/remo-con-barra.webp) | `assets/own-exercises/thumbs/remo-con-barra-final.webp` |
| `dominada-asistida` | Dominada asistida en máquina · máquina | [foto](media/dominada-asistida.webp) | `assets/own-exercises/thumbs/dominada-asistida-final.webp` |

Los siete stills registrados de ejercicios propios son figuras esquemáticas tipo maniquí: **no cumplen** el criterio nuevo de Marcos para la miniatura. El póster de Superman sí muestra la postura real, pero no combina con el estudio cálido del conjunto. Se crearon ocho fotos nuevas con **ChatGPT Imagen integrado**, una por ID y sin créditos externos. La herramienta de referencia local no aceptó las rutas Windows, de modo que los prompts fueron de texto; se comparó cada resultado **después** con el medio existente del ID exacto. No atribuir a las fotos la procedencia de un fotograma ni decir que se extrajeron de los videos. Los PNG originales suman 16.968.458 B; solo los ocho WebP móviles suman **493.966 B**. El diseño utiliza los WebP sin recorte (`object-fit:contain`), conservando cabeza, manos, rodillas, pies y equipo visibles.

## Contrato para Claude: integrar solo la lista

En la punta de Claude `e652cd9`, `src/components/zoneDetailEditorial.tsx` usa `ExerciseTile` en dos columnas con miniatura 48 × 48 y, para los propios, `OWN_EXERCISE_STILLS` antes que el póster. Para este alcance, usar el mapeo explícito del manifiesto y una fila de una columna: foto 90 × 90 a 320 o 104 × 100 a 390, nombre 17/20, equipo 16/20, fila táctil ≥110 px, espacio de texto flexible, foto completa y tratamiento claro/oscuro. Decodificar las imágenes al abrir esa lista y evitar renderizarlas en otras rutas; si Metro usa `require`, los ocho WebP sí forman parte del paquete de la app (494 KB en origen). Conservar descripción accesible de la postura ES/EN y foco visible. Los PNG originales quedan para archivo/revisión, no se empaquetan en la app.

**Diferencia real de catálogos:** siete IDs están en `src/data/own-exercises.json` y `superman` en `src/data/exercises.json` (parte `back`, énfasis lumbar). No introducir Superman en la ficha de Dorsales como si fuese dorsal. Si la lista de Espalda del recorrido real agrega ambos catálogos, cada fila debe abrir su ficha propia correspondiente; si el recorrido actual solo muestra los siete propios, registrar ese octavo ID como hueco de ruta antes de decir que se integraron ocho. Preservar las fotos existentes de zona, los otros ejercicios y el atlas no aprobado. Pedir a Claude conectar exclusivamente esta lista en su rama, probarla en la ruta real con 320/390, claro/oscuro, ES/EN, foco, texto grande y navegación Atrás; informar commit, capturas, paquete de release y verificación publicada antes de llamar «producción» al resultado. Diseño no toca `src`, no mezcla ramas ni publica.

## QA y límites

- Autor: ocho IDs y equipos cotejados con los catálogos; ocho PNG originales y ocho WebP abiertos; `render-v2_1.py` verificó 8/8 imágenes decodificadas, fuentes cargadas, sin desborde, texto ni pestañas superpuestos, en 320/390 y ambos temas. EN 320: foco y Enter, `prefers-reduced-motion`, ocho textos alternativos ES/EN.
- Revisión editorial independiente: **PASS como candidatos visuales** de las ocho fotos (anatomía y equipo reconocibles, sin cortes importantes); el primer fondo vacío oscuro de W/Superman se corrigió y su recaptura pasó. No equivale a aprobación de Marcos ni del coach.
- Revisión de producto independiente: la primera exportación dejó Superman sin decodificar en dos capturas; se corrigió con carga y `img.decode()` antes de exportar. La ausencia inicial de `alt` también se corrigió. Recapturas focales: PASS. No se repitió una prueba nativa.

**Pendiente explícito:** aprobación visual de las ocho fotos nuevas por Marcos según su revisión por lote; revisión técnica de la postura por el coach; integración y pruebas nativas reales por Claude. La foto fija es orientación visual, no una secuencia completa ni validación clínica. No se alteraron V1, V2, `assets/atlas/atlas.html`, clips, permisos o lógica de la app en esta rama.
