# Come Feliz — Ronda 2 · ChatGPT (Dot)

8 de diciembre de 2026. Respuestas de autor y segunda auditoría de 200 IDs. Las propuestas retiradas conservan su ID para trazabilidad y no se reabren: quedan como duplicado, choque o descarte según la razón, no como trabajo propuesto. «A FAVOR» no autoriza integración, pagos o publicación. Las decisiones fijas del protocolo prevalecen; pruebas sintéticas y arreglos en código no sustituyen pruebas reales de tienda o del ZTE.

**Insumos auditados:** `R2-A-GEMINI.md` (`25e6fc2c57d8f934328d3c1ab5f9506763b953fd`), `R2-A-DEEPSEEK.md` (`44850698b9d366db7db1b26a9096b909378b145c`), `R1-GPT.md` (`7a2df1ba6edab04417743fbb98f42d452be02d82`), `F1-GEMINI.md` (`64b6ef19cfc74f6b21bcedfc9dfbbd2bac1c1289`) y `F1-DEEPSEEK.md` (`d95ff6075e7b3c52a5d9b97996872f3c41de2fad`). Se revisó el alcance actualizado de las 97 aceptaciones; se registraron los 55 retiros, y se conservaron las 48 posiciones favorables sin objeción.

## R2-A · Respuestas completas del autor GPT

Texto íntegro de `R2-A-GPT.md` (blob `a127f3c2a9fc7d58223fe335aae76529fe11fe38`).

# Come Feliz — Ronda 2A · Respuestas de ChatGPT a objeciones de la ronda 1

8 de diciembre de 2026. Etapa de respuesta previa a la segunda auditoría cruzada. Se contrastaron los 100 IDs de ChatGPT de cada tabla operativa: Gemini planteó cuatro objeciones de modificación y DeepSeek dio «A FAVOR» en los 100. Los otros 96 IDs no requieren respuesta en esta etapa y conservan su alcance. No implementa, publica ni activa ninguna función.

Fuentes exactas: `R1-GEMINI.md` (primera tabla; blob `230dd5f2d9c96a77ba5fe9a8a858a2973d16da5a`), `R1-DEEPSEEK.md` (blob `0230564f69edef43c44045317d60caecc2540931`) y `F1-GPT.md` (blob `c905958d077d1b80f3d961a2c2d12369c68834fe`).

| ID | Objeción, por revisor | Respuesta | Alcance actualizado para R2B |
|---|---|---|---|
| GPT-001 | Gemini: Útil para QA de candidata 14, pero validar en ZTE real no solo escritorio. DeepSeek: a favor, sin objeción. | ACEPTA | La aceptación requiere un ZTE físico con candidata-14 o sucesora que contenga el arreglo. Registrar versión, tamaño de letra y evidencia al alcanzar Combos, Recientes y Crear receta en claro/oscuro, preservando «5 + Más» y «Registrar». Escritorio y Maestro son controles complementarios; si no consta la prueba física, registrar pendiente. |
| GPT-057 | Gemini: Aplica en lógica de entrega/servidor, no solo en UI; falta validar estado real del código. DeepSeek: a favor, sin objeción. | ACEPTA | Primero verificar en el código si ya existe una entrega idempotente y si la vista distingue el estado. Si falta, mantener identidad única de la entrega en servidor, devolver/consultar la misma confirmación tras reconectar y reflejar el resultado en Central. Simular que el servidor aceptó y la confirmación se perdió: un reintento conserva exactamente la misma versión. Si ya existe, solo cubrir la regresión. |
| GPT-061 | Gemini: Útil para el editor de la Central, pero validar tras aplicar correcciones de layout. DeepSeek: a favor, sin objeción. | ACEPTA | Medir antes y después sobre la versión real de Central, incluida la corrección de layout cuando llegue. Con una plantilla de siete días y zoom de Windows ampliado, seleccionar y editar el primer y último día, guardar, reabrir sin cortes y conservar resumen y confirmación. Registrar QA del editor, no equipararlo al ZTE. |
| GPT-083 | Gemini: Exige prueba manual de TalkBack en toda la app, no solo en Macros/Suplementos. DeepSeek: a favor, sin objeción. | ACEPTA | Ejecutar gestos físicos de TalkBack en todas las áreas móviles, no solo Macros/Suplementos: foco en controles de inicio, Hoy/Registrar, Entrenar/mapa, progreso, planes, chat, PDF, compra/privacidad y ajustes si están habilitados. Verificar foco, activación, salida y retorno, con evidencia por recorrido y fase. Marcar lo deshabilitado o no probado; el árbol no es prueba manual. La Central de Windows lleva una comprobación de lector separada, no TalkBack. |

## R2-B · Reauditoría cruzada

| ID | Respuesta de autor en R2-A | Veredicto | Motivo o condición comprobable |
|---|---|---|---|
| GEM-001 | ACEPTA | A FAVOR | Resumen compacto sin ocupar altura fija; el criterio de 320/360 dp con letra muy grande protege el diario. |
| GEM-002 | ACEPTA | A FAVOR | Comparación cronometrada con tareas reales, siempre con «5 + Más» y «Registrar» intactos; la propuesta no sustituye QA-46. |
| GEM-003 | Sin objeción que responder | A FAVOR | La selección explícita de comida previene errores distintos de elegir la fecha; verificar que editar no mueva la entrada ya guardada. |
| GEM-004 | ACEPTA | A FAVOR | La triple distinción impide que un nutriente sin dato parezca cero e identifica el día sin registros sin alterar el subtotal. |
| GEM-005 | ACEPTA | A FAVOR | Compartir exige previsualización y confirmación; identidad y fotos desmarcadas por defecto. |
| GEM-006 | ACEPTA | A FAVOR | Aviso descartable y no fijo, informativo únicamente; la resolución real de anuncios sigue en el contrato de derechos. |
| GEM-007 | ACEPTA | A FAVOR | Verificar el atajo antes de construirlo evita un segundo acceso idéntico y conserva el histórico. |
| GEM-008 | RETIRA | DUPLICADO DE GPT-010 | Retiro confirmado; la misma equivalencia doméstica con trazabilidad queda cubierta por GPT-010; «primero» no justifica elevar una porción sin peso validado. |
| GEM-009 | ACEPTA | MODIFICAR | El alcance corregido es válido si 19,99 USD queda como referencia interna; en UI se usa solo precio localizado de tienda y no se muestra CTA inactivo. |
| GEM-010 | RETIRA | DUPLICADO DE GPT-008 | Retiro confirmado; gPT-008 ya cubre saldo, origen y estados, incluidos los diez análisis sin confundirlos con el paquete de 30. |
| GEM-011 | ACEPTA | MODIFICAR | La cantidad de 30 es fija y 4,99 USD es referencia interna; mostrar precio del SKU localizado y esperar cuentas/prueba real antes de activar la compra. |
| GEM-012 | ACEPTA | MODIFICAR | La aceptación reconoce verificar terminología, pero la redacción todavía fija «masa magra»; no usarla al usuario hasta confirmar que describe exactamente la magnitud aprobada. |
| GEM-013 | ACEPTA | A FAVOR | Reutilización de vocabulario y unidad aceptable si presets y valores aprobados no cambian. |
| GEM-014 | Sin objeción que responder | A FAVOR | Ver los totales de la porción y la unidad antes de confirmar acelera una decisión; probar conversión entre gramos/unidades y dato incompleto. |
| GEM-015 | ACEPTA | MODIFICAR | Mantener acceso gratuito y fallback aprobado; documentar el recuento real por build firmado, sin convertir «88» en promesa si no coincide. |
| GEM-016 | Sin objeción que responder | A FAVOR | La condición es fija; probar antes y después de publicar programas usando flags de QA, sin activar una venta real. |
| GEM-017 | ACEPTA | A FAVOR | Las pruebas de igualdad de IDs, retorno al filtro y persistencia hacen comprobables los tres controles. |
| GEM-018 | RETIRA | DUPLICADO DE GPT-072 | Retiro confirmado; la comprobación de exclusión de RepDB en el binario firmado ya forma parte de GPT-072; añadir allí inspección de activos y prueba de navegación. |
| GEM-019 | ACEPTA | A FAVOR | La alerta de récord excluye comparaciones no equivalentes de variante, unidad, métrica o usuario. |
| GEM-020 | Sin objeción que responder | A FAVOR | Prueba con rutina guardada, series y récords en cada perfil antes y después de perder un beneficio, sin mover filas ajenas. |
| GEM-021 | RETIRA | EN CONTRA | El autor retiró la tarjeta vacía: no se construye placeholder comercial antes de que existan programas. |
| GEM-022 | RETIRA | DUPLICADO DE GPT-026 | Retiro confirmado; mismo control negativo bilingüe de GPT-026; conservar separadamente los avisos legítimos de seguridad. |
| GEM-023 | RETIRA | DUPLICADO DE GPT-023 | Retiro confirmado; gPT-023 cubre ausencia de acción desde todas las rutas y retirada de una marca previa sin perder historial. |
| GEM-024 | ACEPTA | A FAVOR | Conserva precauciones y límites respaldados en bloques accesibles; no introduce una recomendación clínica. |
| GEM-025 | ACEPTA | A FAVOR | El título literal se conserva para ambas coaches y el aviso contextual no sustituye seguridad de la ficha. |
| GEM-026 | Sin objeción que responder | A FAVOR | Filtro por fuertes y moderadas con búsqueda conservada y opción «todas» entendida como todas las fichas elegibles. |
| GEM-027 | ACEPTA | A FAVOR | Prueba bilingüe por campo y fuente válida, no por igualdad textual de URLs regionales. |
| GEM-028 | Sin objeción que responder | A FAVOR | Además de favoritos, probar migración de una ficha retirada: referencia histórica legible sin republicar una ficha inactiva. |
| GEM-029 | ACEPTA | A FAVOR | Comparar dato y tendencia solo cuando sean interpretables y con fotos privadas; es una pantalla, no una predicción. |
| GEM-030 | Sin objeción que responder | A FAVOR | Caso de regresión específico: perder plan no bloquea lecturas personales de peso, medidas y fotos ya almacenadas. |
| GEM-031 | ACEPTA | A FAVOR | La presentación por ángulo no vuelve obligatoria la foto; confirmar chequeo destino antes de subir y probar reintento. |
| GEM-032 | RETIRA | DUPLICADO DE GPT-098 | Retiro confirmado; la prohibición de promesas en comunicaciones y pantallas ya está rubricada en GPT-098; incluir tarjetas visuales en su QA editorial. |
| GEM-033 | Sin objeción que responder | A FAVOR | Aislar origen y perfil de prueba también en Progreso; gráficos y exportación no deben agregar marcadores sintéticos. |
| GEM-034 | ACEPTA | A FAVOR | Exportación selectiva sin una compra y sin compartir fotos o identidad de forma implícita. |
| GEM-035 | ACEPTA | MODIFICAR | Diferenciar reto de 28 días y plan por alcance; mantener 30 USD como referencia de catálogo, no como precio estático en ficha ni pantalla de compra. |
| GEM-036 | ACEPTA | A FAVOR | Comprobación visible de los diez productos aprobados, con sus duraciones reales y sin mezclar herramientas. |
| GEM-037 | RETIRA | CHOCA CON DECISIÓN | Retiro confirmado del porcentaje automático; los SKU con 128/242/280 USD quedan en DS-050, no se reintroduce como fórmula. |
| GEM-038 | ACEPTA | A FAVOR | En UI se comunica corte antes de enviar; la fecha calculada se muestra solo tras pago y formulario completos, con caso de borde validado. |
| GEM-039 | Sin objeción que responder | A FAVOR | La frase sobre feriados merece caso de calendario y revisión bilingüe propios; solo cuenta un feriado si cae en día laborable aplicable. |
| GEM-040 | ACEPTA | A FAVOR | La revisión editorial de ciclo de 28 días no equipara mes con reto ni promete ajuste al vencimiento. |
| GEM-041 | RETIRA | DUPLICADO DE GPT-034 | Retiro confirmado; mismo contraste de entregables de Solo rutina/Solo dieta; usar GPT-034 y no escribir 70 USD en la ficha pública. |
| GEM-042 | Sin objeción que responder | A FAVOR | Distinguir chat del plan y resumen opcional de WhatsApp; guiar al primero sin anunciarlo en una fase que aún no lo permite. |
| GEM-043 | RETIRA | DUPLICADO DE GPT-046 | Retiro confirmado; gPT-046 cubre horario RD, sábado, domingo y texto fuera de horario sin impedir escribir. |
| GEM-044 | ACEPTA | A FAVOR | Coach asignada y próxima ventana de atención, sin deducir la hora de respuesta a un mensaje. |
| GEM-045 | ACEPTA | A FAVOR | Chequeo y chat se confirman en rutas diferentes, con destino y borrador explícitos y sin reenviar fotos aceptadas. |
| GEM-046 | ACEPTA | A FAVOR | Lectura, envío, retención y el derecho al borrado tienen ámbitos separados; la expiración no es un borrado. |
| GEM-047 | RETIRA | DUPLICADO DE GPT-098 | Retiro confirmado; gPT-098 recoge el control editorial de lenguaje, incluidas plantillas y respuestas preparadas; no inspeccionar chats privados para aplicarlo. |
| GEM-048 | RETIRA | DUPLICADO DE GPT-052 | Retiro confirmado; la cola de Central de GPT-052 conserva fecha, urgencia y próxima acción; no crear una segunda cola solo por corte. |
| GEM-049 | Sin objeción que responder | A FAVOR | Etiquetar el plan comprado en la ficha de servicio es distinto de la comparación antes de compra; comprobar alcance postpago. |
| GEM-050 | ACEPTA | A FAVOR | La vista operativa de Central evita programar un ajuste después de expirar, sin fijar hoy una semántica de meses. |
| GEM-051 | RETIRA | DUPLICADO DE GPT-058 | Retiro confirmado; misma separación de entornos y exclusión de indicadores/cola que GPT-058. |
| GEM-052 | ACEPTA | A FAVOR | Rige autorización real por asignación y rol más transferencia; la UI por sí sola no concede ni restringe acceso. |
| GEM-053 | ACEPTA | A FAVOR | Es la visualización de derechos, no su cálculo: debe reflejar un posible derecho propio sin anuncios al vencer el plan y no sumar créditos al plan. |
| GEM-054 | RETIRA | DUPLICADO DE GPT-054 | Retiro confirmado; gPT-054 ya valida PDF, destinatario, versión y previsualización antes de entregar; mantener los requisitos allí. |
| GEM-055 | ACEPTA | A FAVOR | Cálculo de fechas en servicio con pago y formulario, feriado L–V contado y caso exacto 18:00 antes de mostrar fecha. |
| GEM-056 | ACEPTA | A FAVOR | Reúne la matriz de idempotencia de eventos de compra, entrega y subida; usa GPT-064 y GPT-057 como casos específicos, no como proyectos paralelos. |
| GEM-057 | RETIRA | DUPLICADO DE GPT-060 | Retiro confirmado; la traza operativa con rol, estado y motivo está en GPT-060; excluir texto del chat, notas y recibos. |
| GEM-058 | Sin objeción que responder | A FAVOR | Adjuntos privados con controles de autorización del servicio y pruebas sintéticas negativas; no usar un prefijo como control por sí solo. |
| GEM-059 | ACEPTA | A FAVOR | Contabilizar por compra con atomicidad no implica resolver caducidad o acumulación sin decisión. |
| GEM-060 | ACEPTA | A FAVOR | Revisión de cobertura sintética vigente más puerta de aceptación real separada; no tratar las pruebas en programación como terminadas. |
| GEM-061 | RETIRA | DUPLICADO DE GPT-067 | Retiro confirmado; gPT-067 ya especifica degradación por dependencia sin derribar Hoy; incorporar el reintento y la lectura local al caso. |
| GEM-062 | ACEPTA | A FAVOR | Practicar solo cobro de tiendas con el catálogo aprobado, con comprobación de ausencia de cobro externo y flag de producción apagado. |
| GEM-063 | ACEPTA | A FAVOR | La conciliación de consolas y catálogo es distinta de mostrar la ficha; verifica SKU y tipo antes de fijar resultados. |
| GEM-064 | RETIRA | DUPLICADO DE GPT-070 | Retiro confirmado; la acción visible y sus tres resultados ya están en GPT-070; añadir test explícito de ubicación desde Ajustes. |
| GEM-065 | RETIRA | DUPLICADO DE GPT-077 | Retiro confirmado; la distinción de copia local y restauración de compras con su alcance se recoge en GPT-077 y debe reflejarse en ambos botones. |
| GEM-066 | RETIRA | DUPLICADO DE GPT-068 | Retiro confirmado; gPT-068 exige contraste con binario real; la revisión de promesas puede ser una prueba adicional en GPT-098, sin generar otro circuito. |
| GEM-067 | Sin objeción que responder | A FAVOR | Puerta inequívoca: sin cuentas, pruebas reales documentadas y aprobación no se enciende cobro; la simulación no la sustituye. |
| GEM-068 | RETIRA | DUPLICADO DE GPT-073 | Retiro confirmado; gPT-073 ya entrega paquete/checklist de revisión por fase; agregar evidencia por ítem sin crear un duplicado de publicación. |
| GEM-069 | RETIRA | DUPLICADO DE GPT-075 | Retiro confirmado; gPT-075 ya contrasta avisos, formularios y funciones activas con el binario por fase. |
| GEM-070 | ACEPTA | A FAVOR | Dos explicaciones diferentes: respaldo del sistema y resumen WhatsApp activo solo si el usuario lo solicita; no sustituye chat. |
| GEM-071 | ACEPTA | MODIFICAR | La ampliación acepta gratis y pago, pero su última redacción vuelve a «cuenta gratuita»; declarar y probar ambas sin recibo, con ruta pública aplicable. |
| GEM-072 | RETIRA | DUPLICADO DE GPT-050 | Retiro confirmado; el aviso neutro sin contenido privado ya se prueba en GPT-050; mantener no incluir mensajes clínicos o planes en pantalla bloqueada. |
| GEM-073 | ACEPTA | A FAVOR | Inventariar finalidad, destino y plazo por tipo de foto según flujo real y no por el nombre de la foto. |
| GEM-074 | ACEPTA | A FAVOR | Se conserva como control de preservación transversal a migraciones; incluye perfiles y artefactos más allá de derechos solapados. |
| GEM-075 | ACEPTA | A FAVOR | El rechazo o retiro se prueba por función; permiso nativo concedido no equivale a consentimiento para la transferencia. |
| GEM-076 | RETIRA | DUPLICADO DE GPT-083 | Retiro confirmado; la navegación manual no cubierta por el 45 es exactamente GPT-083, con evidencia por pantalla y gesto. |
| GEM-077 | ACEPTA | DUPLICADO DE GPT-001 | La aceptación transformó el P1 de código en la misma verificación física de GPT-001; incorporar candidata-14, tamaños Normal/Muy grande y los tres controles allí. |
| GEM-078 | RETIRA | DUPLICADO DE GPT-085 | Retiro confirmado; gPT-085 ya cruza tipografía muy grande, ancho, teclado e idiomas, conservando preferencias. |
| GEM-079 | ACEPTA | A FAVOR | Detección de cadenas sin traducción más recorridos de ayuda y errores en ambos idiomas es una prueba distinta del glosario. |
| GEM-080 | Sin objeción que responder | A FAVOR | Prueba separada de contraste y puntería táctil, no solo scroll; respetar tamaños sin compactar el área de toque. |
| GEM-081 | ACEPTA | A FAVOR | Etiquetas de controles y fotos informativas por significado, decoraciones fuera del foco; no sustituye el recorrido físico. |
| GEM-082 | RETIRA | DUPLICADO DE GPT-088 | Retiro confirmado; la auditoría de memoria en ZTE tras ciclos sin reiniciar ya es GPT-088; incorporar escenarios y comparaciones contra base. |
| GEM-083 | ACEPTA | A FAVOR | Obliga a separar costo de datos y decodificación antes de optimizar, distinto de la prueba específica del reproductor. |
| GEM-084 | ACEPTA | A FAVOR | Comparación controlada de sesión recién reiniciada y prolongada con versión de Drive registrada; puede correr dentro del mismo protocolo de memoria. |
| GEM-085 | Sin objeción que responder | A FAVOR | Comparar WebP/miniaturas con originales intactos, calidad al tamaño de uso y bytes; los activos aprobados no se regeneran automáticamente. |
| GEM-086 | Sin objeción que responder | A FAVOR | Caso de estrés distinto del catálogo de video: buscar/filtrar alimentos y suplementos grandes, preservando posición de lista y foco. |
| GEM-087 | ACEPTA | A FAVOR | Regresión automatizada con presupuesto reproducible, identificada explícitamente como complementaria a la prueba en ZTE. |
| GEM-088 | Sin objeción que responder | A FAVOR | La revisión lingüística dominicana es distinta de medir la porción; cuidar nombres regionales, sentido y coincidencia con fuente. |
| GEM-089 | RETIRA | DUPLICADO DE GPT-098 | Retiro confirmado; el control editorial ES/EN sin promesas médicas está en GPT-098; el título exacto se recoge en el glosario GPT-097. |
| GEM-090 | Sin objeción que responder | A FAVOR | Microguía contextual con cierre y retorno; probar que no agregue una pantalla obligatoria antes de una acción cotidiana. |
| GEM-091 | ACEPTA | DUPLICADO DE GEM-035 | La respuesta ya la integra en la tarjeta de GEM-035; mantener allí la búsqueda de restos de «21 días», no otro ticket. |
| GEM-092 | ACEPTA | A FAVOR | Validación documental por variante firmada, sin reabrir textos aceptados o mover casillas sin evidencia. |
| GEM-093 | Sin objeción que responder | A FAVOR | Ejemplos de preguntas operativas y de técnica con datos inventados; sin consultas médicas ni expectativa de atención constante. |
| GEM-094 | ACEPTA | A FAVOR | Control de redacción por fuente de verdad: catálogo localizado, regla de servicio y fecha efectiva; no amplía la semántica de meses. |
| GEM-095 | RETIRA | DUPLICADO DE GPT-097 | Retiro confirmado; glosario bilingüe y nombres de acciones ya están en GPT-097; incluir niveles y nombres comerciales exactos allí. |
| GEM-096 | ACEPTA | A FAVOR | Cubre varias acciones y estados accesibles, más allá del objeto de Deshacer; evitar acumulación de avisos y botones inoperantes. |
| GEM-097 | RETIRA | DUPLICADO DE GPT-099 | Retiro confirmado; gPT-099 ya da causa y acción concreta para errores/red, sin exponer códigos ni perder borrador. |
| GEM-098 | RETIRA | DUPLICADO DE GPT-098 | Retiro confirmado; la revisión de promesas médicas y absolutas ya está en GPT-098; añadir patrones 24/7 y «siempre disponible». |
| GEM-099 | Sin objeción que responder | A FAVOR | La guía editorial reutilizable no duplica el glosario: define voz, ejemplos, tono ante errores y dueño de revisión. |
| GEM-100 | RETIRA | DUPLICADO DE GPT-075 | Retiro confirmado; la comparación firmada por fase de textos/ficha/política es GPT-075; guardar evidencia del cotejo en ese inventario. |
| DS-001 | Sin objeción que responder | A FAVOR | La matriz canónica debe enumerar compras propias, derechos de plan, vigencia, anuncios y ausencia de fotos en los planes; prueben cada combinación. |
| DS-002 | ACEPTA | A FAVOR | La separación transacción/derecho permite expiración parcial sin cerrar una prestación sostenida por otro derecho válido. |
| DS-003 | Sin objeción que responder | A FAVOR | Separación de dominios útil: reembolsar la compra correspondiente no elimina diario ni invalida otro derecho vigente. |
| DS-004 | ACEPTA | A FAVOR | Catálogo canónico con tipos y diez planes exactos, confrontado con las consolas en vez de suponerlas vacías. |
| DS-005 | ACEPTA | A FAVOR | No crear escalones antiguos nuevos; cualquier registro legado sigue accesible y se prueba en migración. |
| DS-006 | Sin objeción que responder | A FAVOR | Lanzar por familias detrás de interruptores y con retorno seguro; no abrir cobro con simulaciones únicamente. |
| DS-007 | RETIRA | DUPLICADO DE GPT-069 | Retiro confirmado; gPT-069 ya exige precio que devuelve la tienda y casos locales sin prometer DOP; no confundir USD de referencia con visualización real. |
| DS-008 | RETIRA | DUPLICADO DE GPT-069 | Retiro confirmado; es el criterio negativo de GPT-069: no sustituir el precio devuelto por una cifra de ejemplo cuando la consulta de tienda falla. |
| DS-009 | Sin objeción que responder | A FAVOR | El tipo de compra tiene efectos distintos de su nombre o precio; conviene decidir y verificarlo en sandbox antes de alta definitiva. |
| DS-010 | ACEPTA | A FAVOR | Ocultar venta inactiva, no la lectura de una compra anterior; distinguir pruebas autorizadas de producto comercial. |
| DS-011 | ACEPTA | A FAVOR | Pruebas sintéticas ahora y doble restauración en sandbox, reinstalación y comprobación real cuando existan cuentas; no habilita el cobro. |
| DS-012 | Sin objeción que responder | A FAVOR | Restaurar herramientas y recuperar el plan son recorridos distintos; verificar misma cuenta en otro dispositivo y perfiles no autorizados. |
| DS-013 | Sin objeción que responder | A FAVOR | Prueba separada del derecho genérico: restaurar no recrea los 10 créditos ni afecta paquete de 30 ya consumido. |
| DS-014 | ACEPTA | A FAVOR | Modela reserva, consumo y saldo sin prescribir devolución no aprobada ni tocar la cuota de otra compra. |
| DS-015 | RETIRA | DUPLICADO DE GPT-062 | Retiro confirmado; el caso de solapamiento al expirar una compra y conservar el derecho vigente ya está definido en GPT-062. |
| DS-016 | RETIRA | DUPLICADO DE GPT-077 | La respuesta apunta a GEM-065, también retirada; su canónica vigente es GPT-077. Una copia ZIP nunca es evidencia de restauración de compra. |
| DS-017 | Sin objeción que responder | A FAVOR | Caso negativo sintético indispensable para confirmar separación entre cuentas en compras y restauración: no probar con datos reales de clientes. |
| DS-018 | Sin objeción que responder | A FAVOR | La confirmación pendiente no da plan ni créditos; incluir cancelación y luego confirmación válida como estados separados. |
| DS-019 | ACEPTA | A FAVOR | La cola muestra únicamente estados conciliados relevantes al servicio, no recibos o compras de herramientas irrelevantes. |
| DS-020 | Sin objeción que responder | A FAVOR | Dejar la cadencia como pendiente donde no se haya aprobado; no asumir renovación automática ni agotamiento mensual. |
| DS-021 | RETIRA | DUPLICADO DE GPT-064 | Retiro confirmado; gPT-064 ya prueba repetición y desorden de eventos de compra y reembolso; validar un solo servicio generado. |
| DS-022 | ACEPTA | A FAVOR | Validación de nuevas concesiones y cuotas en servidor sin revocar por defecto derechos verificados, historial ni datos locales durante una caída. |
| DS-023 | Sin objeción que responder | A FAVOR | Dos fuentes pueden ser autoritativas para dominios distintos: servidor para derechos, diario local preservado, con prueba al reconectar. |
| DS-024 | ACEPTA | A FAVOR | La revisión de conflictos conserva valores y exige elección de usuario; exportar sigue siendo voluntario. |
| DS-025 | ACEPTA | A FAVOR | La verificación offline condiciona operaciones nuevas, no archivos ya recuperados ni historial; documentar ambos caminos. |
| DS-026 | RETIRA | DUPLICADO DE GPT-060 | Retiro confirmado; gPT-060 especifica trazabilidad administrativa con rol, fecha, estado y minimización del dato. |
| DS-027 | RETIRA | DUPLICADO DE GPT-058 | Retiro confirmado; separar, marcar y excluir datos sintéticos de indicadores reales es GPT-058; sumar el filtro a ese mismo caso. |
| DS-028 | ACEPTA | A FAVOR | Conservación y exportación de historia tras caducidad o reembolso con opción de eliminar cuando se solicita, sin prolongar compras vencidas. |
| DS-029 | ACEPTA | A FAVOR | El feriado de un día laborable cuenta y el calendario no modifica esa regla; test con martes feriado y zona RD. |
| DS-030 | Sin objeción que responder | A FAVOR | Separar fecha de activación, recepción válida y vencimiento; la fecha de ajuste corresponde a otro hito, no a un corte de entrega. |
| DS-031 | RETIRA | DUPLICADO DE GPT-068 | Retiro confirmado; gPT-068 exige que funciones anunciadas estén comprobadas en el binario firmado de la fase correspondiente. |
| DS-032 | RETIRA | DUPLICADO DE GEM-070 | Retiro confirmado; gEM-070 ya plantea separar arquitectura de copias del sistema y el resumen de WhatsApp activo y optativo. |
| DS-033 | ACEPTA | MODIFICAR | La ampliación a gratis/pago es válida: ejecutar con la misma matriz de GEM-071/GPT-078 para no crear dos pruebas reales; los recibos no son requisito. |
| DS-034 | ACEPTA | A FAVOR | La revocación Apple se documenta como no comprobada hasta verificarla donde aplica; no se confunde con la orden de borrar. |
| DS-035 | RETIRA | DUPLICADO DE GPT-050 | Retiro confirmado; el caso de aviso neutro sin nombre del plan ni datos de salud ya está en GPT-050. |
| DS-036 | ACEPTA | A FAVOR | Distinguir foto, campos derivados, destino y retención; declarar según el flujo constatado, no por una etiqueta general. |
| DS-037 | Sin objeción que responder | A FAVOR | En binario firmado comprobar SDK, comportamiento y anuncios/rastreo activos por fase, sin cambiar casillas por suposición. |
| DS-038 | RETIRA | DUPLICADO DE GPT-082 | Retiro confirmado; gPT-082 ya diferencia alcance y retención por categoría; incorporar foto, PDF y formulario con plazos realmente verificados. |
| DS-039 | ACEPTA | A FAVOR | Prueba de asignación real para PDF y chat; es una comprobación defensiva del servicio con datos ficticios. |
| DS-040 | Sin objeción que responder | A FAVOR | Demostrar tres estados separados: solicitud de borrar, revocación/incidencia de tienda y reembolso; una no prueba las otras dos. |
| DS-041 | RETIRA | DUPLICADO DE GPT-035 | Retiro confirmado; el mismo inicio en pago y formulario completos se especifica en GPT-035, con estados independientes y fecha calculada. |
| DS-042 | ACEPTA | A FAVOR | Corregido el compromiso: 18:00 RD es el corte vigente, mientras que el tratamiento del minuto y fines de semana requiere prueba. |
| DS-043 | ACEPTA | A FAVOR | Separa fecha estimada antes de activar y fecha efectiva, sin convertir la duración en un mes calendario no definido. |
| DS-044 | ACEPTA | A FAVOR | Se retiran hitos universales 28/56/84 y se conservan ajustes estrictamente dentro del periodo activo. |
| DS-045 | Sin objeción que responder | A FAVOR | La igualdad mes = 28 días no está establecida para planes; mantener unidades y textos distintos de los retos sin bloquear el avance editorial. |
| DS-046 | ACEPTA | A FAVOR | Recuperación del progreso del formulario/foto se mantiene independiente de que el pago habilite el plan. |
| DS-047 | Sin objeción que responder | A FAVOR | Reinstalar y descargar la versión correcta con cuenta autorizada es distinto de ver historial de PDFs; verificar sin vínculo público. |
| DS-048 | Sin objeción que responder | A FAVOR | Tratar la pausa como prueba de ausencia donde no está habilitada; no agregar un botón de demo ni prometer que existe. |
| DS-049 | RETIRA | DUPLICADO DE GPT-040 | Retiro confirmado; gPT-040 ya exige cobertura real de 28 días y revisión de 22–28 por Marcos antes de ofrecer el reto. |
| DS-050 | ACEPTA | A FAVOR | Tarifas corregidas a referencias 128/242/280 USD y precio localizado de tienda; sin fórmula ni porcentaje público. |
| DS-051 | ACEPTA | A FAVOR | La autorización distingue lectura conservada, envío vigente y capacidad de otros planes; el reembolso afecta solo su compra. |
| DS-052 | Sin objeción que responder | A FAVOR | Especificar retención, archivo, borrado y alcance por fase antes de abrir chat; verificar que lo publicado refleje implementación y no invente plazos. |
| DS-053 | Sin objeción que responder | A FAVOR | Dejar chat de fases nuevas apagado hasta la prueba de privacidad; no apagar por arrastre el mecanismo de resumen optativo ya activo. |
| DS-054 | RETIRA | DUPLICADO DE GPT-050 | Retiro confirmado; el texto genérico sin contenido clínico está cubierto por GPT-050; incluir también los avisos desencadenados por sistema. |
| DS-055 | RETIRA | DUPLICADO DE DS-019 | Retiro confirmado; es la misma vista acotada de estado sin recibos que DS-019, no necesita un segundo proyecto. |
| DS-056 | RETIRA | DUPLICADO DE GPT-052 | Retiro confirmado; la cola por urgencia, vencimiento y siguiente acción se lee en GPT-052. |
| DS-057 | Sin objeción que responder | A FAVOR | Una etiqueta de alcance de servicio en Central evita entregar artefactos que no corresponden; probar también evolución de un reto. |
| DS-058 | ACEPTA | A FAVOR | El aviso se basa en confirmación o estado pendiente verificado y no presume latencia ni muestra datos de facturación. |
| DS-059 | RETIRA | DUPLICADO DE GPT-060 | Retiro confirmado; misma trazabilidad administrativa que DS-026/GPT-060; no hace falta registrar el cambio dos veces. |
| DS-060 | RETIRA | DUPLICADO DE GPT-058 | Retiro confirmado; mismo aislamiento de datos de prueba en Central que GPT-058; ticket único con cobertura de filtros y contadores. |
| DS-061 | ACEPTA | A FAVOR | Reproducir físicamente el bucle de tres alimentos antes de cambiar retorno; no deshacer arreglos de Hoy o Deshacer por un hallazgo anterior. |
| DS-062 | ACEPTA | A FAVOR | Preferencia de destino visible y acotada a fecha/contexto; no se impone una persistencia de dos horas. |
| DS-063 | ACEPTA | MODIFICAR | El acceso a Combos ya va en GPT-001; conservar aquí únicamente edición/duplicado que el inventario demuestre ausente, para no construir de nuevo. |
| DS-064 | Sin objeción que responder | A FAVOR | La selección múltiple agrega una acción distinta al selector de comida; mostrar total y cada alimento antes de guardar con deshacer por lote. |
| DS-065 | ACEPTA | DUPLICADO DE GPT-010 | Con la corrección ya no exige USDA por defecto: la misma equivalencia verificada por preparación y medida de GPT-010. |
| DS-066 | ACEPTA | A FAVOR | Consultas dominicanas de prueba con coincidencia exacta y evaluación documentada; no promocionar «frecuencia» sin datos. |
| DS-067 | ACEPTA | A FAVOR | Sugerencia por hora sin bloqueo validada; ver todo evita que una persona fuera del horario no pueda registrar. |
| DS-068 | ACEPTA | A FAVOR | Formato localizado distinto de valor guardado: conservar decimales significativos y no modificar el número original. |
| DS-069 | ACEPTA | A FAVOR | Confirmar si el atajo ya existe y probar cambio y deshacer de meta sin reescribir el histórico versionado. |
| DS-070 | ACEPTA | A FAVOR | Total no fijo, control de altura real y letra muy grande; el total de Registrar no equivale a la tarjeta de Hoy. |
| DS-071 | ACEPTA | A FAVOR | Convertido a regresión de disponibilidad sin pantalla de pago inactiva, no a proyecto nuevo. |
| DS-072 | ACEPTA | A FAVOR | Intención y vocabulario coherentes, con mediciones editables y fórmula aprobada inalterada. |
| DS-073 | Sin objeción que responder | A FAVOR | Conservar semáforo con motivo cuando haya datos suficientes, y estado breve cuando falten; sin calificar como saludable una tarjeta vacía. |
| DS-074 | Sin objeción que responder | A FAVOR | Un único formato consistente evita 0,15 frente a 15 %; introducir prueba ES/EN sin redondear el dato bruto. |
| DS-075 | RETIRA | CHOCA CON DECISIÓN | Retirado por el autor; queda el acceso gratuito sin cupo mientras no haya programas. |
| DS-076 | RETIRA | CHOCA CON DECISIÓN | Retirado: no hay cupo del que exceptuar; se puede probar acceso a rutinas de plan sin inventar un límite. |
| DS-077 | RETIRA | CHOCA CON DECISIÓN | Retirado: no se anuncia ni aplica un tope no aprobado. |
| DS-078 | RETIRA | DUPLICADO DE GPT-023 | Retiro confirmado; el mismo bloqueo de «Lo tomo», incluidas rutas alternativas y marcas históricas, ya está en GPT-023. |
| DS-079 | ACEPTA | A FAVOR | Precaución legible y no médica, sin absolutos, y sin una cabecera fija que tape contenido útil. |
| DS-080 | Sin objeción que responder | A FAVOR | Distinguir enlace editorial de enlace comercial y fuente de cualquier mención de producto, sin crear un nuevo canal de compra. |
| DS-081 | RETIRA | DUPLICADO DE GPT-027 | Retiro confirmado; mostrar organismo, título y fecha realmente verificada ya está contemplado en GPT-027; no actualizar checkedAt por un intento fallido. |
| DS-082 | Sin objeción que responder | A FAVOR | Sinónimos curados específicos del catálogo de suplementos, distintos de alimentos; no fusionar sustancias o formulaciones diferentes. |
| DS-083 | RETIRA | DUPLICADO DE GPT-026 | Retiro confirmado; gPT-026 y GEM-022 cubren eliminación de etiquetas negativas sin perder avisos de seguridad. |
| DS-084 | ACEPTA | A FAVOR | Candado por prestación real; acceso histórico no desaparece y Rutina Avanzada espera programas. |
| DS-085 | ACEPTA | DUPLICADO DE GEM-034 | La reformulación ya describe la misma exportación selectiva de GEM-034: no exigir compra, fotos optativas y vista previa. |
| DS-086 | Sin objeción que responder | A FAVOR | Separar finalidad, permiso y retención en fotos de evolución y fotos de análisis; prueba con ambos tipos para evitar exportaciones o destinos cruzados. |
| DS-087 | ACEPTA | A FAVOR | Depurar duplicados de listas solo si la comparación de tareas lo respalda; se conserva la barra fija. |
| DS-088 | ACEPTA | A FAVOR | Guardia de un toque a Registrar donde ya existe, sin añadir una segunda acción equivalente en la misma pantalla. |
| DS-089 | Sin objeción que responder | A FAVOR | Probar borradores durante navegación, reinicio y cambio de cuenta; preservar el suyo sin recuperar datos de un perfil diferente. |
| DS-090 | ACEPTA | DUPLICADO DE GPT-001 | La propia respuesta unifica el gate físico de candidata-14 con GPT-001; registrar evidencia del encargo 46, no otro desarrollo. |
| DS-091 | ACEPTA | DUPLICADO DE GPT-083 | Adopta TalkBack físico en todas las áreas, la misma cobertura ampliada en GPT-083 tras responder a Gemini. |
| DS-092 | ACEPTA | DUPLICADO DE GPT-085 | Se acepta la matriz de texto grande/teclado/anchos sin reducir letra en la propuesta canónica GPT-085. |
| DS-093 | ACEPTA | DUPLICADO DE GPT-088 | Los ciclos ZTE, PSS y tiempos físicos ya están en GPT-088; las métricas de arranque se anotan como parte del mismo expediente. |
| DS-094 | Sin objeción que responder | A FAVOR | Una prueba focal de Suplementos es distinta del reproductor de Rutina: medir primer toque y no decodificar fotos fuera del viewport. |
| DS-095 | ACEPTA | A FAVOR | Definir presupuesto por dispositivo y caché, no cupo arbitrario, verificando fluidez y recuperación de activos. |
| DS-096 | Sin objeción que responder | A FAVOR | Es una prueba horizontal de consistencia del horario RD entre pantalla, términos y mensajes, distinta de la ubicación en Chat. |
| DS-097 | RETIRA | DUPLICADO DE GPT-098 | Retiro confirmado; gPT-098 ya incluye detección y revisión manual bilingüe de «garantizado» y promesas médicas. |
| DS-098 | ACEPTA | A FAVOR | Puerta editorial que conserva versiones y no reabre correcciones cerradas sin una diferencia constatada. |
| DS-099 | ACEPTA | MODIFICAR | Reaprovechar candidatos sin retomas solo tras decisión editorial y prueba en app; GPT-093 conserva trazabilidad y no autoriza integración por sí solo. |
| DS-100 | ACEPTA | A FAVOR | Matriz por área/estado aceptable si identifica por separado brechas de binario firmado, cuentas reales, ZTE, lector y contenido. |
