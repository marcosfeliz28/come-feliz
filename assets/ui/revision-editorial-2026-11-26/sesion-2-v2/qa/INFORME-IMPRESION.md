# Pruebas de impresión digital · Sesión 2 V2

**Seis PDF candidatos cerrados por autor, editorial independiente, producto independiente y reapertura final del autor.** Se abrieron y mostraron todas sus páginas. Los SHA completos y responsables están en los seis registros `*-print.json`, sus dos dictámenes y [resumen JSON](resumen-impresion.json). Las fuentes de interfaz permanecieron congeladas durante esta fase.

| Prueba | Páginas A4 | Fuentes incrustadas | Imagen y resolución efectiva | Anotaciones |
| --- | --- | --- | --- | --- |
| [Familia de nueve categorías](../print/familia-categorias-prueba-vectorial.pdf) | 1 | 3 CID TrueType | 9 fotos 1254²: 568–571 ppp | 0 |
| [Coach](../print/coach-prueba-vectorial.pdf) | 2 | 7 CID TrueType | Foto 1536×1024: 461×462 ppp | 0 |
| [Plan personalizado](../print/plan-prueba-vectorial.pdf) | 3 | 7 CID TrueType | Sin fotografía; efectos grises 300 ppp | 0 |
| [Espirulina](../print/spirulina-prueba-vectorial.pdf) | 2 | 6 CID TrueType | Foto 1024²: 384 ppp | 2 |
| [Valeriana](../print/valeriana-prueba-vectorial.pdf) | 2 | 7 CID TrueType | Sin fotografía; efecto gris 300 ppp | 2 |
| [Resumen del formulario](../print/formulario-review-prueba-vectorial.pdf) | 2 | 6 CID TrueType | Sin fotografías ni imágenes raster | 0 |

Todos los recursos tipográficos figuran incrustados como subconjuntos CID TrueType con Unicode; no hay Type 3 en estas seis versiones. Texto mínimo medido: 12 pt. El texto es extraíble y sus cajas quedan dentro de cada página. Los títulos de metadatos son propios de Come Feliz y no contienen direcciones de desarrollo. Solo las dos fichas de salud conservan enlaces oficiales: dos MedlinePlus y dos NCCIH. Las acciones locales y de correo se desactivan únicamente en la composición PDF; el prototipo conserva su comportamiento documentado. No hay formulario PDF interactivo ni envío de respuestas.

## Composición y trazabilidad

La familia usa A4, margen de 16 mm, cuerpo de 178 mm y originales separados en retícula 3×3. Las otras cinco pruebas conservan una columna de 360 CSS px centrada y texto a su tamaño natural: no son capturas ampliadas. Coach conserva íntegra la foto ilustrativa y reúne el módulo de acompañamiento y el CTA en p2. Plan conserva sus veinte literales y rotula la continuación de devoluciones. Espirulina mantiene evidencia, referencia, fecha y alcance juntos en p1; la foto de 256 CSS px conserva 384 ppp, sin regenerar el original. La URL se parte entre segmentos y mantiene `923.html` entero. Valeriana conserva la cursiva botánica real y el estado sin fotografía. Formulario reparte ocho respuestas literales 5+3, repite el contexto de muestra y rotula la continuación; el consentimiento vacío y el CTA inactivo quedan completos.

Las instancias estáticas temporales se construyen desde las fuentes OFL originales, fijando todos sus ejes y verificando ausencia de `fvar`. Se renombraron CFPrintSans/CFPrintSerif para respetar el nombre reservado de Plex. Solo se incrustan en los PDF; no sustituyen las fuentes originales de la interfaz ni se entregan como nuevos TTF. [Procedencia y licencias](origen-instancias-print.json). Los scripts y sus SHA registrados permiten distinguir cada exportación de revisiones posteriores del generador.

Los nueve intentos PDF retirados se conservan en `qa/rechazos/print-*`, con sus bytes, inspecciones, motivos y dictámenes cuando llegaron a revisión independiente. Se corrigieron fuentes Type 3, metadatos de desarrollo, un error del autor al limpiar CSS, enlaces locales, cortes de botones y referencias, encabezados huérfanos y continuaciones sin contexto. Sus PASS, si los hubo, no se trasladan a los archivos corregidos.

## Límite de uso

Flujo digital RGB de Chromium. Parte de las sombras/efectos de controles se rasteriza a 300 ppp; texto e iconos no se sustituyen por una captura raster. La resolución fotográfica es suficiente para los tamaños usados aquí; no autoriza ampliación arbitraria o foto a página completa. Los originales de categoría de 1254² admiten 10,62 cm por lado a 300 ppp.

No se realizó conversión CMYK, PDF/X, perfil de imprenta, prueba física de color o papel, sangrado para una publicación específica, conformidad PDF/UA ni aceptación de revista. Los PDF no están etiquetados. Tampoco acreditan revisión clínica, ejecución nativa o aprobación de Marcos. Son pruebas digitales de diseño listas para su revisión dentro del tamaño declarado.
