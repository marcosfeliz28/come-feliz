# Come Feliz · H0 · Hoja de estilo para aprobación

**Dirección:** 3D donde aporta. Volumen en los objetos que ayudan a entender el dato o la acción; texto, navegación y formularios quedan planos y legibles. Neutral, limpio y de enfoque fitness, sin señales de autoridad clínica ni promesas de resultados.

## Color y tipo

- Base crema `#F7F5F1`, verde bosque `#183E33`, verde medio `#2E6A4F`, terracota `#B74426`. En oscuro, fondo `#10201B`, superficie `#192C25` y terracota claro `#FFB39F` para texto de error. El estado seleccionado siempre lleva marca o etiqueta, nunca solo color.
- DM Serif Display para títulos (28/36/48), Inter ≥16 en controles, datos y cuerpo. Controles de al menos 48 px en esta referencia; espaciado 4/8/12/16/24/32/48.
- Contraste calculado sobre las superficies de la muestra: texto principal 14.88:1 claro y 13.50:1 oscuro; secundario 6.29:1 y 8.75:1; contornos 3.82:1 y 4.82:1; blanco sobre botón verde bosque 11.83:1. No es una auditoría del conjunto de la app.

## Volumen, controles y movimiento

- Cámara ortográfica de ¾ como punto de partida (giro 24° y altura 22°); luz principal arriba a la izquierda, relleno frontal suave y borde derecho discreto. Cerámica mate o esmalte verde. Vidrio translúcido solo cuando ayude a leer el nivel, como en el vaso. Sombras de contacto fuera del texto.
- Botón: superficie normal, pulsación en profundidad de 2 px, estado elegido con ✓, desactivado con texto y error con mensaje. Tarjeta: radio 24, borde fino y sombra de ambiente, estado vacío con ícono y texto, carga con esqueletos estáticos.
- Pulsación 120 ms; entrada 220 ms; cambio de dato hasta 640 ms; sin animación automática. Ejemplo comprobable: al tocar el botón, el agua sube hasta el mismo nivel final que se muestra de inmediato con «Reducir movimiento». Para la producción, los movimientos entregados como MP4/WebP llevarán una fija equivalente; no se requieren dependencias nuevas.

## Aplicación a todas las áreas (a producir después de aprobación)

| Área | Dónde se usa el volumen |
| --- | --- |
| Inicio / Hoy y bienvenida | Anillos, vaso, barra e insignias; tarjetas de datos planas |
| Comida y macros | Plato, cubiertos, ingredientes y objetos de escáner o voz; porciones y macros como texto |
| Metas y progreso | Gráficas con profundidad discreta sin alterar la escala; medalla y vacíos |
| Ejercicio | Atlas interactivo real, silueta 2D de respaldo, poses B2, series y récords |
| Retos, planes y coach | Objetos del reto, medallas y estados; formularios, privacidad y chat legibles y planos |
| Suplementos | Categorías 3D y arte B1 de ingredientes, sin texto, marcas ni dosis |
| Ajustes y privacidad | Iconos sobrios y estados explícitos, sin decoración sobre controles |
| App, splash y tienda | Misma forma y luz; versión estática de arranque y capturas finales solo tras aprobación |

La [muestra HTML](hoja-de-estilo.html) es autónoma con las fuentes locales del repositorio: incluye temas claro/oscuro y controles interactivos. El vaso y el ícono usan vectores con relieve visual: no son nuevos modelos GLB. Se verificó en Chrome de escritorio sin red, a 320/390/768 px y en escritorio, tema y motion reducido. No se probó en dispositivos físicos ni se integró en la app.

**Aprobación:** esta entrega es solo H0. No iniciar H1–H9 sin el visto bueno de Marcos. B1/B2/G1–G3 se cotejarán con la hoja aprobada sin editar código fuera de `assets/`; Claude realiza la integración de app.
