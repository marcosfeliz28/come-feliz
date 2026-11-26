# Come Feliz · revisión de cinco pantallas claras y fotos sueltas

Fecha: 2026-11-26. Estado actual: **once piezas aprobadas visualmente por Marcos; originales aún sin exportar ni traspasar a Claude**. No se instalaron ni publicaron. Generadas con Imagen de ChatGPT; no se compraron créditos de Higgsfield ni se generaron videos.

La ficha de implementación a 390 × 844 está en `assets/ui/FICHA-EDITORIAL-390.md`. Las dimensiones siguientes son de los PNG de revisión, no medidas de interfaz. El texto, las gráficas, las pestañas y el medidor se implementan en código/SVG. No recortar una foto de la maqueta como activo final.

| Pieza mostrada | PNG observado | Estado y nota |
|---|---:|---|
| Hoy claro | 852 × 1846 | Aprobado visualmente; agua 750 / 2,000 ml, nivel esperado 37.5%; comida y balance rotulados Ejemplo |
| Registrar comida claro | 887 × 1774 | Aprobado visualmente; estado vacío; foto dominicana ilustrativa |
| Progreso claro | 887 × 1774 | Aprobado visualmente; Actual en una línea; Inicio y Cambio debajo; valores y gráfica rotulados Ejemplo |
| Coach claro | 887 × 1774 | Aprobado visualmente; escena genérica rotulada ilustrativa; foto real del coach pendiente |
| Ajustes claro | 887 × 1774 | Aprobado visualmente; modo oscuro apagado y reducir movimiento encendido en esta muestra |
| Foto independiente: caminata | 1122 × 1402 | Aprobado visualmente; persona genérica, no retrato del dueño |
| Foto independiente: plato dominicano | 1536 × 1024 | Aprobado visualmente; pollo, arroz con habichuelas y aguacate |
| Foto independiente: carrera | 1536 × 1024 | Aprobado visualmente; escena del malecón, persona genérica |
| Foto independiente: consulta | 1536 × 1024 | Aprobado visualmente; dos personas genéricas, nunca retrato de Marcos |
| Foto independiente: ajustes | 1536 × 1024 | Aprobado visualmente; teléfono, cristal, libreta |
| Foto independiente: meta | 1536 × 1024 | Aprobado visualmente; zapato, mancuerna y agua |

## Control previo a integración

- Marcos acepta o corrige cada pieza por separado en el chat. Solo después se exporta el PNG original, sin recomprimir, y se enlaza aquí por ruta/commit para Claude.
- Al reconstruir Hoy, enlazar el vaso existente aprobado; el medidor editable representa 750/2,000 = 37.5%. Las fotos independientes son candidatas, no un reemplazo silencioso de fotografías ya aprobadas.
- Al reconstruir Progreso, reemplazar los datos de ejemplo por datos reales del usuario desde la lógica existente; conservar el orden visual Actual, Inicio, Cambio acordado con Claude.
- En Coach, no identificar a los actores generados como Marcos. La foto real del coach sigue pendiente.
- Probar después en teléfono y a 320/390 de ancho con fuente ampliada, contrastes, área táctil y movimiento reducido. Hasta entonces, estado: revisión visual en chat, sin prueba en app.

## Aprobación posterior de Marcos · 26 nov 2026

Marcos respondió a las cinco pantallas claras y seis fotos independientes mostradas en el chat: «me gustan todos, manen esa calidad en todo y aprovecha y en los proximos disenio pon a los personas un poco mas tonificados y quiero mas calidad y mas detalle en todo dentro de las imagenes». Se registra **aprobación visual de las once piezas enumeradas arriba**, no prueba en app. La muestra anterior de Piernas/cuádriceps no queda incluida de forma inequívoca en esta aprobación y continúa en revisión.

**Estado de exportación:** los binarios originales de estas once imágenes no están accesibles en el entorno actual tras el reinicio de la sesión de herramientas. Las dimensiones se verificaron en la respuesta de generación, pero los bytes no se habían persistido en Git. No sustituirlas silenciosamente por imágenes parecidas ni afirmar que Claude recibió los originales. Al recuperar los originales del chat o una exportación directa, verificar SHA y dimensiones antes de entregarlos. Cualquier reconstrucción requiere nueva revisión de Marcos.

## Recuperación de originales — 26 nov 2026

Se recuperaron y verificaron los once PNG exactos desde el visor de este chat. Dimensiones, bytes, SHA-256 y rutas constan en assets/ui/revision-editorial-2026-11-26/APROBADOS-CLAROS-Y-FOTOS.md. La nota anterior sobre originales inaccesibles refleja el estado antes de esta recuperación. Hay copias idénticas en la bóveda local de Marcos, con catálogo SQLite. La muestra Espalda sigue como candidata local sin autorización de entrega.
