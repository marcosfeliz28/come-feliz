# Matriz de solicitudes y cumplimiento · Sesión 2 v2

27 de noviembre de 2026. Corte documental durante la producción. **Los 42 PNG previstos y los PDF siguen pendientes de cierre consolidado.** Esta matriz no aprueba imágenes, no sustituye sus revisiones individuales y no acredita integración, teléfono, validación clínica o impresión física.

El responsable de este cotejo implementó `modules/forms-chat.js`; su propio informe no es revisión independiente de ese módulo. En las nueve fotografías de categorías actuó como tercer revisor de producto, distinto del autor y de B editorial. Root consolida el estado de entrega después de los pases por archivo.

## Estado vigente y fuentes

- **Fuente actual de Formularios/Chat:** SHA-256 `6c2bb998148356e243561be42742f2485205b1c91d09f468bd90e7fe4a557d52`. Lede neutral; sin promesa de lectura, cifrado, finalidad exclusiva o historial entre teléfonos.
- **Fotografías:** nueve categorías y 27 archivos con revisión de producto individual y cierre de archivo registrado por root. Son candidatos; la aprobación de Marcos está separada.
- **Suplementos:** pendiente el cotejo y la corrección del bloque exacto de dosis de las dos fichas, con sus nuevas revisiones. El encargo exige conservar las dosis ya documentadas, no eliminarlas. El catálogo de la app permanece intacto.
- **Artefactos:** 41 exportaciones nuevas en cola más la base de Coach dan 42 PNG previstos. Existencia, fuente o un PASS parcial no cierran el conjunto. Los PDF digitales y su preflight siguen pendientes.

Las rutas de artefactos se expresan respecto de `sesion-2-v2/`, salvo las que indican otra raíz.

| Clave | Fuente y alcance |
| --- | --- |
| E | `docs/ENCARGO_CHATGPT_SESION_PARALELA.md`, leído en Claude `191584d23a8a4dacf452bc7c91c1018ea431641b`. Asigna Coach/chat 088–091, servicios/retos/plan/seguimiento 098–100 y después Suplementos 081–083. |
| D | Solicitudes directas disponibles en este chat: autoevaluación de cada letra, dibujo, foto y botón; seriedad profesional; trabajo continuo; skill/prompt recordatorio; relectura por pieza y revisores que comparen con el encargo. Se recogen en `RECUENTO-Y-ENCARGO.md`; no se presume acceso a otros chats. |
| R | `assets/AGENTS.md`, skill editorial, prompt maestro, recordatorio compartido, auditoría de imagen, estándares y sala. La instrucción directa vigente prevalece. Una interpretación de esas reglas no se convierte en una instrucción de Marcos. |
| V1 | Autoevaluación anterior de `sesion-2/` y anexos. Sus lecciones se conservan; un PASS técnico anterior no prueba cierre editorial. |
| C | Código inicial sobre snapshot `b30103f7`, cotejado después contra Claude `191584d23a8a4dacf452bc7c91c1018ea431641b`. Las rutas reales incluyen `/plans` y `/supplement?id=…`; no se inventan directorios por los comodines del encargo. |

**Estados de esta matriz:** COMPROBADO identifica evidencia de un alcance concreto; EN CURSO indica implementación o cola sin cierre global; PENDIENTE CONTENIDO/QA requiere corrección y revisión; PENDIENTE EXTERNO requiere aprobación o prueba no realizada. Se conserva la diferencia entre archivo, DOM web, app, teléfono e impresión.

## Solicitudes verificables

| ID | Solicitud y fuente | Estado al corte | Evidencia concreta | Límite o condición de cierre |
| --- | --- | --- | --- | --- |
| S01 | Actuar como Sesión 2 y respetar ramas/reparto. E, D | COMPROBADO | `RECUENTO-Y-ENCARGO.md`; módulos de diseño en `chatgpt/visual`. | No se integra en producción ni se duplica Ejercicio/Comida. |
| S02 | Coach/chat, servicios/retos/plan/seguimiento y Suplementos. E | COMPROBADO como inventario | Once páginas; `qa/cola-exportacion-cobertura.json`. | La presencia de referencias no significa implementar cada ruta externa. Véanse P01/P02. |
| S03 | Leer sala, estándares, programa y originales. E, R | COMPROBADO documental | `qa/skill-verificado.md`, recuento y registros por pieza. | No atribuye lecturas, instalación o pruebas a otro equipo. |
| S04 | Cotejar cada pantalla con el código. E | COMPROBADO como paridad documentada | `qa/*-implementacion.md`, `qa/paridad-coach-services-autor.json`, `qa/validacion-funcional-independiente.md`. | El prototipo conserva o documenta accesos; no ejecuta las rutas externas de la app. |
| S05 | HTML editable, texto/iconos vectoriales y fotos separadas. E, R | COMPROBADO en código | `index.html`, `core.js`, `editorial.css`, `modules/`, `art/`. | El PNG es una referencia de revisión, no sustituto de una pantalla funcional. |
| S06 | Once vistas completas de 390 × 844, claro/oscuro. E | EN CURSO de artefactos | 22 bases previstas dentro de los 42 PNG. | Root debe completar y consolidar cada revisión por hash; la cola no prueba finalización. |
| S07 | Control de 320 px por pantalla. E | COMPROBADO en cola y DOM; cierre PNG EN CURSO | Once controles nominales a 320 y un resumen ampliado; barridos independientes. | Se distingue cobertura web de apertura/revisión del archivo exportado. |
| S08 | Estados vacío, carga y error. E | COMPROBADO en módulos/DOM; selección visual EN CURSO | Chat distingue carga/lectura/envío; formulario conserva ocho respuestas en error. | Los estados locales son escenarios, no esperas obligatorias ni resultados de servidor. |
| S09 | Mostrar originales HD identificados en grupos. E, D | REGISTRO PARCIAL; cierre de entrega EN CURSO | `qa/mostradas-en-chat.json` registra las nueve fotos originales y lo efectivamente mostrado. | La muestra no implica aprobación; root completará el registro de pantallas sin contar salidas omitidas. |
| S10 | Solo aprobación expresa pasa a `aprobados/` con SHA y sala. E | COMPROBADO como restricción | Nuevos recursos conservados como candidatos. | PENDIENTE EXTERNO: decisión de Marcos. La autorización de producir no es aprobación. |
| S11 | Entregar el original correcto si una copia pierde calidad. E | CONDICIONAL | Originales y hashes conservados. | No hay integración de esta entrega que comparar; aplicar si ocurre una pérdida posterior. |
| S12 | Recuento de solicitudes e insistencias disponibles. D | COMPROBADO documental | `RECUENTO-Y-ENCARGO.md` y esta matriz. | No reconstruye conversaciones privadas ausentes ni convierte una interpretación en pedido directo. |
| S13 | Reverificar disponibilidad del skill. D | COMPROBADO documental | `qa/skill-verificado.md`: skill de repositorio enlazado desde `assets/AGENTS.md`. | No acredita un skill instalado en la cuenta o en otra computadora. |
| S14 | Mantener skill, recordatorio y prompt. D | COMPROBADO como archivos de trabajo | `.agents/skills/come-feliz-editorial/SKILL.md`, prompt por pieza y recordatorio compartido. | La interpretación de dosis se corrige según E; no prevalece una regla resumida errónea. Véase S33. |
| S15 | Releer instrucciones antes de cada pieza, una a una. D, R | COMPROBADO en piezas registradas; EN CURSO global | `qa/preflight/`, manifiestos y nueve informes `*-product-independent.md` con hashes de lectura. | Una ficha no cubre todo el lote; las exportaciones pendientes requieren su propio ciclo. |
| S16 | Autor, editorial independiente, producto independiente y reapertura final. D, R | COMPROBADO en fotos; pipeline global EN CURSO | Nueve manifiestos de fotografías con tres responsables distintos; registros por PNG. | El ciclo antiguo de un solo revisor no equivale al protocolo ampliado. Cambios de bytes invalidan el PASS anterior. |
| S17 | Trabajar seguido y que Marcos revise después. D | COMPROBADO como regla vigente | Producción secuencial sin aprobación rutinaria entre candidatos. | No autoriza integrar/publicar ni presumir aprobación final. |
| S18 | Acabado adulto y minucioso de responsabilidad editorial profesional. D, V1 | EVALUACIÓN POR ARCHIVO; cierre global EN CURSO | Inspecciones de composición, objetos, materiales y tipografía; auditorías independientes. | Resolución o contraste no certifican excelencia ni crean aval médico/académico. |
| S19 | Realismo, microdetalle y coherencia con vaso/comidas. E, R | COMPROBADO en fotos y referencias abiertas | Ancla Proteínas, plato 07, vaso final y nueve informes de producto por tamaño. | Ninguna referencia aprueba automáticamente otra foto ni una salida impresa. |
| S20 | Conservar originales y rechazos/versiones. R | COMPROBADO | Arte original separado; `qa/rechazos/` y `qa/historial/`. | No se reconstruye una foto desde una maqueta ni se usa un rechazo como activo vigente. |
| S21 | Fotografía representativa de nueve categorías. E, R, V1 | PASS de 27 archivos; candidatos | Nueve originales PNG de 1254 px, nueve WebP de 1024 y nueve de 384; SHA por archivo y tres responsables. | No identifican molécula, especie, cepa, dosis o eficacia; requieren rótulo. No son 512 fotos individuales. |
| S22 | Source Serif 4/IBM Plex Sans, texto ≥16 px y objetivos ≥48 px. E, R | COMPROBADO en DOM; cierre visual EN CURSO | CSS, cobertura de fuentes y barridos/retomas por delta. | El CSS no sustituye revisión óptica del PNG final ni prueba nativa. |
| S23 | Controles de volumen mate sobrio y respuesta accesible. R | COMPROBADO web | `qa/button-motion-web.json`, estilos de reposo, pulsado, foco, carga y reducción de movimiento. | CSS no demuestra tacto físico o animación nativa; cada PNG solo muestra su estado. |
| S24 | Retirar controles de escritorio y tirador de textarea. V1, D | COMPROBADO en código/DOM | Inputs estilizados, etiquetas vinculadas y `resize:none`. | No se ejecutó la interfaz nativa. |
| S25 | Pies fuera del motivo esencial. V1 | COMPROBADO en las revisiones registradas | `CF.ui.photo` separa `figcaption`; manifiesto de Coach y deltas de foto. | Mantener fuente/hash reales; el estado del conjunto sigue pendiente. Véase P05. |
| S26 | Reducir repetición, tarjetas y avisos dominantes. V1, D | IMPLEMENTADO; cierre visual EN CURSO | Jerarquía editorial e insignias compactas de muestra. | En error desplazado, Ejemplo acompaña título y CTA para que el contexto viaje con el PNG. |
| S27 | Ocho preguntas, resumen, edición, consentimiento y error recuperable. V1, D | COMPROBADO en código y pruebas dirigidas | `qa/forms-chat-implementacion.md`, validación independiente y deltas del resumen/error. | Preguntas provisionales; no validación clínica. La muestra no entrega respuestas a Marcos. |
| S28 | Requisitos sin diagnóstico ni juicio de idoneidad clínica. D, R | COMPROBADO en copy y guardas | «Responde antes de continuar», «Comprobar requisitos», «Respuestas completas» y restricción de vista previa. | Se retiraron garantía de residencia en teléfono y finalidad exclusiva. Compra deshabilitada y filtro/exclusión intactos. |
| S29 | Chat futuro sin activación, entrega o persistencia falsas. E, V1 | COMPROBADO en copy/DOM del alcance probado | Privacidad de ejemplo; estado vacío sin invitación; off con Vista de ejemplo; borrador sin recibo. | `FEATURES.chat=false`. No se acreditan cifrado, historial entre teléfonos, permisos reales o servicio activo. |
| S30 | Seguimiento y estados de servicio. E | COMPROBADO en código/DOM | `form_pending`, `in_review`, `delivered`, `not_viable`, `refunded`; activo/pausado conservan diseño entregado. | Datos sintéticos. `in_review` abre revisión de muestra; no es un plan o revisión humana real. |
| S31 | Índice, conteos, búsqueda y categorías reales. E, R | COMPROBADO web | 512 IDs únicos, nueve categorías, búsqueda/alias y 24 → 48; `qa/supplements-implementacion.md`. | Solo dos fichas están modeladas; no se declaran 512 fichas completas diseñadas. |
| S32 | Ficha con foto y caso sin foto utilizables. E | IMPLEMENTADO; cierre visual/QA EN CURSO | Espirulina con foto/leyenda ilustrativa y encuadre cuadrado; Valeriana sin foto, con fallback. | La foto no identifica composición. La ausencia es un estado intencional. |
| S33 | Conservar dosis ya documentadas; fuente oficial y consulta médica, sin promesas. E | PENDIENTE CONTENIDO Y QA de dos fichas | Encargo exacto de Claude 191584d: «Las dosis que ya están en el catálogo (con su fuente oficial o la etiqueta del fabricante) se mantienen; no las quites del diseño». | La lectura anterior «sin dosis» fue errónea, no una instrucción directa. Root/Suplementos cotejan el bloque exacto de dos fichas y sus nuevos pases. Catálogo de la app intacto. |
| S34 | Marcos es coach; sin clientes o rostros reales no autorizados. E | COMPROBADO en texto/procedencia | Rol explícito, avatar MF, escena ficticia rotulada y fotos de categorías sin personas. | Su retrato real depende de su aporte. No se inventan títulos, clientes o testimonios. |
| S35 | ES/EN, 200 %, teclado, foco y movimiento reducido. R, V1 | COMPROBADO en pruebas web delimitadas | Validación independiente, parámetros/foco y deltas dirigidos con SHA propios. | No se hereda una prueba vieja al archivo nuevo. No lector de pantalla real, teclado móvil o teléfono. |
| S36 | Preparación responsable para revista/impresión. D, V1 | PENDIENTE cierre digital | Scripts de PDF y propósito de conservar texto/vectores. | Falta verificar PDF final, fuentes, tamaño físico, resolución efectiva, preflight y flujo de color. No impresión física. |
| S37 | Sin créditos externos no autorizados. R | COMPROBADO en registros | Imagen de ChatGPT y `externalCreditCalls:0` registrados. | No se afirma tarifa monetaria cero cuando la herramienta no la informó. |
| S38 | Separar QA, aprobación, integración, dispositivo e impresión. D, R | COMPROBADO documental | Manifiestos, informes por archivo y límites explícitos. | Aprobación de Marcos y pruebas externas siguen separadas; no llamar garantía al proceso. |

## Hallazgos, correcciones y límites por área

### P01/P02 · Paridad de Coach y Servicios

Se preservó la presencia de PersonalPlans mediante Seguimiento de ejemplo; compartir semana/día, WhatsApp/Premium según acceso, canje según flag y rutas de chat/check-in/Mi plan según el escenario. Cómo funciona conserva cuatro pasos. Servicios incluye referencias a biblioteca y guía de ejemplo solo cuando corresponde. `qa/paridad-coach-services-autor.json` registra 28 casos y `qa/validacion-funcional-independiente.md` registra su revalidación independiente.

Los elementos externos no tienen enlace/handler que simule ejecutar la app. La CTA de Servicios absorbe el banner de planes sin duplicarlo. La fecha de código activo y el acceso real dependen de una cuenta externa no consultada; no se inventa una fecha. Estas brechas están resueltas como **presencia y documentación de paridad**, no como implementación o prueba de las rutas externas. `qa/delta-seguimiento-review-route.json` documenta el acceso del estado en revisión al resumen de muestra.

### P03 · Cobertura visual de 320 px

La cola inicial de 34 no archivaba un control individual de las once páginas. Se amplió a 41 exportaciones nuevas más la base existente: 42 PNG previstos, con once controles nominales de 320 y un resumen al 200 %. La planificación quedó corregida; el cierre individual y consolidado sigue pendiente. Los barridos DOM y las capturas son evidencias distintas.

### P04 · Error de formulario y contexto al desplazar

El error y Reintentar están después de ocho filas. La entrada visual usa `scroll=end`; título y CTA incorporan Ejemplo/Example para no perder el contexto de muestra al salir la insignia de cabecera del encuadre. La prueba de ocho combinaciones de `qa/formulario-error-contexto-autor.json` corresponde a `74a3bdcd…e296476`, no a la fuente actual.

A 100 %, título y botón están completos a 320/390 ES/EN. Al 200 %, el título queda fuera del final absoluto en tres casos; en 320 ES el botón queda parcialmente por arriba, aunque la palabra Ejemplo se ve completa en su segunda línea. Todo el control se alcanza por scroll. El PASS se limita a **contexto visible en la CTA**, no a visibilidad simultánea de toda la sección o botón. Se conserva el límite sin reducir la letra ni ocultar respuestas.

### P05 · Fuente y archivo de cada captura

La base Coach fue reabierta con sus propios bytes: `qa/coach-light-390-render.json` registra PNG SHA-256 `7f0e9ef5005560daeb120984383487c6e864465dbb62097c214f1e94f56326d1`, revisión de ambos agentes y reapertura del autor. Conserva los SHA reales de las fuentes con que salió; no se sustituyen por las fuentes nuevas. Las correcciones posteriores de selectores o ramas ajenas no se presentan como reexportaciones de ese archivo. La trazabilidad de cada imagen se comprueba en su manifiesto; el conjunto aún no se declara cerrado.

### P06 · Miniaturas cuadradas y resolución

Producto detectó que el atributo de altura dejaba miniaturas naturales de 384 × 384 en cuadros CSS de 138 × 384 a 320 px. El autor añadió `height:auto`; `qa/fotos-producto-web.json` registra ocho escenarios y 72 miniaturas nominales con cuadro correcto, rótulo y scroll. La evidencia anterior permanece en `qa/historial/fotos-producto-web-before-height-auto.json`.

La revalidación independiente de A y `qa/delta-categorias-hd.json` amplían el alcance a 16 configuraciones y 144 recursos a DPR 2: 384 px nominales y 1024 px con texto ampliado. Los 27 archivos fotográficos no cambiaron por esas correcciones. Es verificación web; no equivale a teléfono o impresión.

### P07 · Privacidad e invitaciones no acreditadas

Root encontró en PNG una promesa que los pases anteriores habían omitido: «Tus respuestas no salen del teléfono». Se acepta el fallo y se conserva su retiro en `qa/retiro-privacidad-requisitos.json`. Se sustituyeron esa lede, la promesa de cifrado futuro, el uso exclusivo de respuestas y la conservación del chat entre teléfonos. Audio y Ajustes se acotan a muestra o diseño previsto. Los resultados completos/restrictivos y la CTA de Requisitos son neutrales, sin evaluación clínica acreditada.

La frase «Marcos leerá tus respuestas…» se había clasificado como APP previsto. Esa interpretación también resultó insuficiente: ahora es **COPY RETIRADO**. La lede actual del formulario es «Preguntas para preparar un plan de entrenamiento.» / «Questions to help prepare a training plan.». `qa/delta-lede-formulario-neutral.json` compara siete vistas: cambian únicamente dos arranques ES y el arranque EN320; resúmenes y error usan otro encabezado. La invitación del chat vacío fue retirada y el chat off lleva Vista de ejemplo. El inventario completo y las versiones están en `qa/revision-privacidad-copy-completo.md` y `qa/forms-chat-implementacion.md`.

Los handlers inspeccionados no envían respuestas ni hacen guardado persistente. Sus valores viven en `CF.memory` para los recorridos locales. Las observaciones de cero solicitudes durante acciones concretas no prueban ausencia global de red, persistencia, acceso o conservación en una plataforma real; el visor carga sus recursos del servidor local. No se acredita seguridad, cifrado, borrado seguro o funcionamiento de cuenta/backend.

### P08 · Corrección del alcance de dosis

El texto exacto de E conserva las dosis ya documentadas. La interpretación anterior de una instrucción directa «sin dosis», incluso limitada a dos muestras, fue errónea y se retira del criterio vigente. No autoriza omitir datos del diseño ni modificar el catálogo real. Root y Suplementos están cotejando solo las dos fichas modeladas para decidir el bloque exacto y repetir su QA. **Ese contenido y su cierre siguen pendientes**; esta matriz no inventa dosis ni da por terminado el cambio.

En la comparación entre `b30103f7` y Claude `191584d`, la localización `sourceDisplayName` del fabricante ya fue corregida en la app. No se conserva como defecto vigente de Claude. Eso no resuelve por sí solo el bloque de dosis o la revisión del diseño.

## Registro de pruebas: histórico y fuente actual

`qa/validacion-funcional-independiente.md` conserva 528 combinaciones nominales, 88 vistas al 200 %, 18 estados ampliados y recorridos, además de revalidaciones. Es evidencia de sus fuentes y fecha; no se renombra como un barrido nuevo del archivo actual.

La fuente actual de Formularios/Chat es `6c2bb998…a557d52`; la prueba dirigida de siete vistas está en `qa/delta-lede-formulario-neutral.json`. Los registros de privacidad (14 casos), tipografía de Requisitos (8), resumen (8), contexto de error (8), chat vacío (6) y chat off (8) mantienen sus propios SHA. `qa/forms-chat-implementacion.md` los relaciona sin atribuir pruebas antiguas a bytes posteriores. `qa/privacidad-comparacion-versiones.json` y los deltas posteriores documentan reversiones exactas; la fuente antigua no se convierte en actual por compartir comportamiento visible.

El pase de producto de fotos abre los 27 archivos exactos; los informes `qa/{id}-product-independent.md` y los nueve manifiestos identifican responsables y hashes. Las fotos representan categorías genéricas y necesitan rótulo; no identifican sustancia, especie, cepa, dosis o eficacia.

## Historial conservado y cierre pendiente

Las versiones previas de esta matriz, de la implementación y de las notas de origen se conservan sin alteración en `qa/historial/`. `qa/historial/documentacion-antes-actualizacion.json` registra sus SHA y origen. Contienen criterios luego corregidos —incluidos APP previsto para la lede y la lectura sin dosis— y no son instrucciones vigentes. Los doce hitos de fuente de Formularios/Chat, desde las primeras correcciones hasta `6c2bb998…a557d52`, se conservan en la tabla histórica de implementación. Las pruebas y PNG previos retienen su hash real.

Root completará el cierre de los **42 PNG y los PDF**, el registro de lo mostrado y la evaluación final. No se modifica aquí `ENTREGA.md`, la autoevaluación, el contrato ni `qa/mostradas-en-chat.json`. No se publica, integra o marca aprobado nada desde esta actualización documental.

Quedan separados y no acreditados por este documento: aprobación de Marcos; integración y ejecución nativa por Claude; lector de pantalla real, teclado móvil y teléfono; revisión clínica; preflight y flujo de color de los PDF; impresión física. Una estética profesional o una resolución HD no equivalen a un aval académico ni a una página lista para imprenta.
