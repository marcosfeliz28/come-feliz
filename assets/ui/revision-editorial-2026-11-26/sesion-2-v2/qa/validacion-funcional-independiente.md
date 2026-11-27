# Validación funcional independiente · Sesión 2 V2

**Resultado del barrido final: PASS web.** Pasaron 528 combinaciones a tamaño nominal, 88 comprobaciones de ampliación al 200 %, 18 comprobaciones adicionales de estados ampliados y 11 recorridos de interacción. No se exportaron imágenes en la auditoría; cada PNG final conserva su revisión editorial por separado.

## Método

Abrí el HTML/CSS/JS local con Chromium headless. Abrí once rutas en claro y oscuro, español e inglés, a 320 × 700 y 390 × 844, con preferencia de movimiento reducido. El total de 528 combinaciones cubre los cuatro estados generales y los estados adicionales de chat, formulario, elegibilidad y seguimiento soportados por la maqueta. Revisé título primario, idioma del documento, anchos, desbordes, altura/ancho de controles, nombres de botones, JS, respuestas HTTP y tráfico. Para 200 % usé el control web `textScale=2`, verifiqué el cambio de tamaño computado y mantuve el viewport a 320 o 390 px. Este control reordena columnas, jerarquías, encabezado y navegación, y se comprueba por separado del tamaño dinámico nativo. En el registro de resultados no se contaron como fallo las fotos de categoría pendientes en `art/`. Sus cajas sí tienen que respetar la retícula aun cuando un archivo no esté disponible.

## Resultados comprobados

| Caso | Resultado | Evidencia |
| --- | --- | --- |
| Tipografía y controles a tamaño nominal | PASS en las medidas de texto y objetivos táctiles | Sin texto esencial bajo 16 px ni controles medidos bajo 48×48. No incluye controles decorativos y áreas ocultas. |
| Retos y Plan | PASS de navegación demostrada | Selección Aumento conduce a producto `guide_bulk`. 12 semanas muestra 330 USD y conserva producto `plan_12`, estado seleccionado y foco tras renderizar. |
| Requisitos | PASS de comprobación y foco | El perfil de muestra masculino oculta la pregunta de embarazo, el estado incompleto conserva el botón deshabilitado, respuestas negativas dejan compra deshabilitada y respuesta renal afirmativa conduce al aviso de consultar al médico. «Revisar respuestas» vuelve al primer enunciado con foco. |
| Formulario completo | PASS del recorrido | Ocho preguntas provisionales cotejadas, opcionales, texto escapado, revisión de ocho filas, edición retornable, confirmación y resultado local explícito. Foco en cada pregunta, revisión y final. El paso decimal ya no rompe el render. Una respuesta continua de 240 caracteres se conserva y refluye en 320 px. |
| Estados del formulario | PASS de contenido simulado | Review, sent y error muestran las ocho respuestas de muestra o explican que no se enviaron datos. El error mantiene las respuestas. |
| Chat | PASS del recorrido local comprobado | Borrador intacto al reintentar, mensaje anterior distinto, cambio de preferencia de muestra, aclaración de audio, sin tráfico a servicios externos. Carga y error de lectura muestran insignia de ejemplo en la versión medida al final. |
| Catálogo | PASS de consulta y retícula | 512 entradas, paginación local 24→48, foco en la primera añadida, Plantas 191, alias sin acentos «raiz de valeriana» y enlace a ficha cuyo ID conserva el fallback. Se comprobó el destino de fuente NCCIH en DOM. La verificación fuera del prototipo consta por separado. |
| Seguimiento | PASS de estados soportados | Hay insignia «Ejemplo» en las siete variantes comprobadas. Entregado, activo y pausado conservan acción de Mi plan fuera de uso con chat apagado. |
| Teclado | PASS en interacciones medidas | Indicador de Atrás de 3 px, selector usable con teclado y foco preservado. Foco explícito al revisar, corregir, completar o reintentar los flujos examinados. |
| Red y errores | PASS | Sin solicitudes externas ni operaciones que escriban durante las interacciones, sin fallos HTTP fuera del arte pendiente y sin excepciones en las 528 combinaciones ni en el acceso directo con parámetro decimal. |

## Hallazgos de maquetación

- El primer pase reprodujo recorte horizontal en Catálogo con imágenes parciales. A 320 px, `#content` medía 320 px con ancho desplazable de 550 px. Las celdas y el arte se limitaron a su columna. La medida final es 320/320 incluso con fotos pendientes.
- En las primeras pruebas al 200 %, los cortes afectaban títulos, pies, CTA, navegación, etiquetas de estado y enlaces largos. Los cambios limitaron columnas, permitieron reflujo de encabezado y líneas, y adaptaron la navegación fija. El barrido final de 88 vistas listas y 18 casos de estados críticos no detectó desborde. Abrí Devoluciones a 320 px en inglés con texto al 200 % y medí ancho sin recorte, con desplazamiento vertical válido.
- El primer pase aclaró Planes como destino de Entrenar fuera de la muestra y Progreso como origen del catálogo. El visor deja indicadas ambas referencias. El navegador conserva el tema y el idioma entre rutas probadas. La reapertura desde una ficha al índice se coteja como navegación web de muestra.
- Cotejé privacidades, propósito y estado futuro contra los puntos del primer pase. El cuestionario presenta el flujo completo y sigue identificado como provisional. Las precauciones están más próximas a las fuentes y el listado completo diferencia navegación de las fichas modeladas. Los escenarios de red de datos locales, cuando se enseñen, son demostraciones. Una página de estado simulado y sus metadatos no prueban disponibilidad de función, revisión clínica ni acceso a datos.

## Revalidación tras separar el CTA de Coach

64 combinaciones comprobadas de Coach (320/390, claro/oscuro, ES/EN, 100/200 %, ready/empty/loading/error), con movimiento reducido. El CTA está fuera de `#content` y aparece solo en el estado listo. Mantiene al menos 54 px de altura, 12 px respecto a la navegación fija y el destino Servicios con tema, idioma y ampliación conservados. En 390 px nominal, el contenido tiene 641 px útiles antes del panel fijo. En los cuatro estados, la navegación se mantiene dentro del viewport y el estado de carga o error conserva su anuncio semántico.

La extracción del CTA expuso una pérdida de acceso por teclado. Se corrigió dando foco al contenido desplazable en Coach listo. Verifiqué con Tab, PageDown y End en 320 px oscuro ES al 200 % y 390 px claro EN nominal que se alcanza el pie profesional. El siguiente Tab enfoca el CTA y Enter abre Servicios. El contorno visible de contenido y botón mide 3 px. PageDown desplazó 263 y 110 px respectivamente.

Repetí las 528 combinaciones nominales, las 88 vistas ampliadas y las 11 interacciones después del ajuste de Coach. Todas pasaron. Confirmé también en 320 px oscuro que buscar «espírulina», filtrar Otros, abrir la ficha y volver conserva el término, filtro y único resultado. El resultado de requisitos con respuestas completas se presenta en ES/EN como comprobación de muestra y mantiene compra deshabilitada.

## Revalidación de los accesos bajo Coach y Servicios

32 combinaciones independientes en 320/390, ES/EN y escala 100/200 %. La referencia de resumen semanal y la selección de datos de hoy se leen sin activar acciones externas. Los escenarios de acceso muestran solo la referencia correspondiente a Premium o WhatsApp. Las referencias de chat, revisión y plan siguen ocultas de forma predeterminada. La variante de canje apagado retira la referencia. Verifiqué una sola acción principal en la barra fija, Seguimiento rotulado Ejemplo con llegada al estado reembolsado, el desplegable «Conoce cómo funciona» con sus cuatro pasos al pulsar Enter y las referencias de biblioteca/guía de ejemplo en Servicios. Los elementos externos no ofrecieron enlaces o botones. Las pruebas de DOM no tuvieron desborde ni tráfico ajeno a la maqueta.

## Revalidación de pies de foto al 200 %

Se detectó que el selector de texto ampliado omitía `figcaption`. Tras incluirlo, comprobé 24 combinaciones de Coach, Espirulina y Valeriana (320/390, ES/EN y claro/oscuro). Los 16 pies fotográficos miden 32 px exactos y mantienen todo el bloque dentro del ancho. Valeriana presenta su estado sin fotografía y sin pie en las ocho combinaciones. Para Coach, Tab enfoca el área principal, PageDown y End desplazan el contenido. Los Tab siguientes pasan por Seguimiento y Cómo funciona antes del CTA fijado. Enter abre Servicios en las ocho combinaciones. Sin desborde ni pérdida de acceso. Prueba de navegador; no exporté imágenes.

## Revalidación del texto de Requisitos y Chat

24 situaciones en 320/390, ES/EN, escala 100/200 %, sobre `modules/forms-chat.js` SHA-256 `9753c1c450a2d70499b52996da36c0b2431c25e47b468239752012c89800d761`. En el filtro de Plan, el consentimiento mantiene el rol del coach sin prometer una política de uso del dato. El resultado de respuestas completas deja compra deshabilitada. La respuesta positiva de exclusión presenta «Revisión de salud necesaria» en pantalla y región viva, explica que se trata de una restricción de la vista previa y recomienda consultar a un médico. El panel de privacidad del chat abre con Enter y declara que los controles no activan avisos ni envían. La preferencia y el borrador de prueba se ejercitaron sin envío, cifrado afirmado, tráfico externo ni desborde. No se exportaron imágenes en este pase.

## Revalidación de la geometría de fotos del Catálogo

El atributo de dimensión original de la miniatura cuadrada fijaba la altura CSS a 384 px después de ajustar el ancho. En 320 px una celda mostraba una ventana de 138 × 384 y recortaba el original. Se corrigió la regla de Catálogo con `.category-thumb { height: auto; }`. Revisé 16 configuraciones (320/390, ES/EN, claro/oscuro, 100/200 %), con las nueve fotos cargadas en cada una. Las 144 mediciones respetaron la fuente natural de 384 × 384 y un cuadro CSS sin recorte por cambio de proporciones. Las cajas nominales midieron 138 o 168 px por lado y las ampliadas 288 o 350. Nombres y conteos midieron al menos 16/32 px según escala. Los objetivos superaron 48 × 48 y «Mostrar más» quedó accesible al desplazar. No hubo desborde horizontal ni exportación de imagen en este pase. Repetí las 16 configuraciones con DPR 2 tras el cambio de fuente: a escala nominal, las nueve miniaturas resuelven a 384 × 384; al 200 %, a 1024 × 1024. Los 144 recursos conservaron cuadro CSS exacto y ruta esperada.

## Hallazgo posterior en la cabecera de Requisitos

La prueba dirigida de 24 situaciones verificó consentimiento, resultados de ejemplo y el panel de privacidad de Chat. **No verificó el texto de privacidad de la cabecera de Requisitos.** Después se detectó en las dos capturas la frase «Tus respuestas no salen del teléfono». La observación de cero solicitudes durante la prueba web acredita el comportamiento de la maqueta comprobada. La frase de cabecera proporciona una garantía más amplia que esa evidencia, se lee tanto en una maqueta web como en la futura app y no se había cotejado palabra por palabra. Se retira el cierre editorial previo de ambas capturas hasta reexportación con una cabecera limitada al alcance de la muestra y nuevo pase de archivo y producto. Los dictámenes previos se conservan en el histórico. El nuevo pase abrió ambos PNG con SHA propio y confirmó «Responde antes de continuar.» y «Requisitos de ejemplo». En Chromium se cotejó el resto de preguntas, consentimiento y estados de respuesta completo/excluido en ES/EN. La última corrección bajo scroll cambia el CTA a «Comprobar requisitos» / «Check requirements» y conserva el estado inicial deshabilitado y los bytes de ambas capturas.

## Alcance de esta prueba

Ninguna captura generada. Prueba hecha en HTML y Chromium, sin ejecutar la app, un lector de pantalla real, teléfono, teclado móvil, color de impresión o papel. La auditoría editorial posterior corresponde a cada exportación abierta individualmente, con SHA y contexto. El cierre estilístico conserva el criterio de la revista médica sin atribuir validación clínica.
