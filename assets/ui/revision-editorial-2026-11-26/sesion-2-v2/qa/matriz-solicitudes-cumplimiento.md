# Matriz de solicitudes y cumplimiento · Sesión 2 v2

27 de noviembre de 2026. **Cierre digital consolidado: 42 PNG candidatos, nueve fotografías originales con sus 27 archivos y seis PDF de doce páginas A4. Regresión web final PASS sobre cinco fuentes congeladas.** Los 51 activos —42 capturas y nueve originales— constan como realmente mostrados; las doce páginas finales de PDF figuran en un registro separado. El cierre digital está completo; aprobación, integración, dispositivo e impresión física siguen como estados externos no acreditados.

Este es un informe documental que consolida registros de otros responsables. Su autor implementó `modules/forms-chat.js`; no emite un nuevo PASS independiente de su propio módulo. En las fotografías de categorías sí actuó como tercer revisor de producto, distinto del autor y del editorial. Cierre técnico/editorial de candidatos, aprobación de Marcos, integración, dispositivo y papel son estados distintos.

## Estado vigente y fuentes

- **PNG:** `qa/cierre-exportador-42.json`, 42 IDs únicos, once páginas, dos revisiones independientes y reapertura final por archivo, sin errores de verificación. Sus SHA actuales coinciden con los archivos y los informes.
- **Fotografías:** nueve originales y 18 derivados, 27 archivos con revisión independiente y cierre de archivo. Los nueve originales se mostraron en HD; siguen siendo candidatos.
- **Contenido de dosis:** cantidades exactas del catálogo restauradas en las dos fichas, con tipo, texto ES/EN, fuente y límites. Pasaron 32 casos de contenido, 24 estados y la revisión de las capturas renovadas. La interpretación anterior sin dosis quedó corregida, conservando historia; el catálogo de la app no se altera.
- **Web final:** `qa/regresion-final-web.json` y su informe Markdown registran PASS sobre cinco fuentes idénticas al inicio y al final: 528 combinaciones nominales, 88 vistas ampliadas, 18 estados críticos y 12 recorridos. Sus 96 comprobaciones dirigidas reutilizan combinaciones; no se suman como escenarios independientes.
- **Lo mostrado:** `qa/mostradas-en-chat.json` contiene 51 pares activos archivo/SHA, coincidentes con los 42 PNG cerrados y los nueve originales. Versiones retiradas y previsualizaciones PDF se registran aparte y no inflan ese total.
- **PDF:** `qa/resumen-impresion.json` e `qa/INFORME-IMPRESION.md` consolidan seis pruebas digitales candidatas cerradas: Familia, Coach, Plan, Espirulina, Valeriana y Formulario. Sus doce páginas A4 tienen dos revisiones independientes y reapertura final; todas constan como mostradas.

Las rutas de artefactos se expresan respecto de `sesion-2-v2/`, salvo las que indican otra raíz.

| Clave | Fuente y alcance |
| --- | --- |
| E | `docs/ENCARGO_CHATGPT_SESION_PARALELA.md`, leído en Claude `191584d23a8a4dacf452bc7c91c1018ea431641b`. Asigna Coach/chat 088–091, servicios/retos/plan/seguimiento 098–100 y Suplementos 081–083; exige mantener dosis ya documentadas. |
| D | Solicitudes directas disponibles: autoevaluación de cada letra, dibujo, foto y botón; seriedad profesional; trabajo continuo; skill/prompt recordatorio; relectura y revisores que comparen con el encargo. No se presume acceso a otros chats. |
| R | `assets/AGENTS.md`, skill editorial, prompt maestro, recordatorio compartido, auditoría, estándares y sala. La instrucción directa vigente prevalece; una interpretación resumida no se convierte en petición de Marcos. |
| V1 | Autoevaluación anterior y anexos de `sesion-2/`. Se conservan lecciones y errores; un PASS técnico antiguo no prueba cierre de otro archivo. |
| C | Código inicial `b30103f7`, cotejado con Claude `191584d23a8a4dacf452bc7c91c1018ea431641b`. El catálogo y las dos cantidades se contrastaron con sus datos de referencia. Rutas externas siguen siendo referencias, no funciones activadas por la maqueta. |

**Estados:** CIERRE/COMPROBADO identifica evidencia del alcance concreto. La producción digital de este alcance está cerrada; aprobación de Marcos y pruebas externas siguen sin acreditarse por este informe.

## Solicitudes verificables

| ID | Solicitud y fuente | Estado al corte | Evidencia concreta | Límite o condición de cierre |
| --- | --- | --- | --- | --- |
| S01 | Actuar como Sesión 2 y respetar ramas/reparto. E, D | COMPROBADO | `RECUENTO-Y-ENCARGO.md`; módulos de diseño en `chatgpt/visual`. | No se integra en producción ni se duplica Ejercicio/Comida. |
| S02 | Coach/chat, servicios/retos/plan/seguimiento y Suplementos. E | COMPROBADO como inventario | Once páginas; `qa/cola-exportacion-cobertura.json`. | La presencia de referencias no significa implementar cada ruta externa. Véanse P01/P02. |
| S03 | Leer sala, estándares, programa y originales. E, R | COMPROBADO documental | `qa/skill-verificado.md`, recuento y registros por pieza. | No atribuye lecturas, instalación o pruebas a otro equipo. |
| S04 | Cotejar cada pantalla con el código. E | COMPROBADO y regresión final PASS | Informes de implementación; `qa/regresion-final-web.json` sobre cinco fuentes congeladas. | Es paridad y prueba del prototipo; no ejecuta las rutas externas de la app. |
| S05 | HTML editable, texto/iconos vectoriales y fotos separadas. E, R | COMPROBADO en código | `index.html`, `core.js`, `editorial.css`, `modules/`, `art/`. | El PNG es una referencia de revisión, no sustituto de una pantalla funcional. |
| S06 | Once vistas completas de 390 × 844, claro/oscuro. E | CIERRE PNG COMPLETO como candidatos | `qa/cierre-exportador-42.json`: 42 archivos y 22 bases, SHA propios, dos revisiones independientes y reapertura. | No equivale a aprobación de Marcos, integración o salida impresa. |
| S07 | Control de 320 px por pantalla. E | CIERRE PNG y DOM FINAL completos | Once controles nominales y resumen al 200 % incluidos en el cierre de 42; regresión 528/88/18. | El texto ampliado puede requerir desplazamiento; no certifica comportamiento nativo. |
| S08 | Estados vacío, carga y error. E | COMPROBADO en DOM final y selección PNG cerrada | 528 combinaciones nominales y 18 estados críticos ampliados; PNG seleccionados con contexto de muestra. | Las 42 capturas son una selección, no una imagen de cada combinación. No son resultados de servidor. |
| S09 | Mostrar originales HD identificados en grupos. E, D | COMPROBADO: 51 activos y 12 páginas PDF mostradas | `qa/mostradas-en-chat.json`: 42 PNG y nueve originales; registro PDF separado con seis SHA finales y doce páginas. | Las versiones retiradas no se cuentan como activos ni aprobación. |
| S10 | Solo aprobación expresa pasa a `aprobados/` con SHA y sala. E | COMPROBADO como restricción | Nuevos recursos conservados como candidatos. | PENDIENTE EXTERNO: decisión de Marcos. La autorización de producir no es aprobación. |
| S11 | Entregar el original correcto si una copia pierde calidad. E | CONDICIONAL | Originales y hashes conservados. | No hay integración de esta entrega que comparar; aplicar si ocurre una pérdida posterior. |
| S12 | Recuento de solicitudes e insistencias disponibles. D | COMPROBADO documental | `RECUENTO-Y-ENCARGO.md` y esta matriz. | No reconstruye conversaciones privadas ausentes ni convierte una interpretación en pedido directo. |
| S13 | Reverificar disponibilidad del skill. D | COMPROBADO documental | `qa/skill-verificado.md`: skill de repositorio enlazado desde `assets/AGENTS.md`. | No acredita un skill instalado en la cuenta o en otra computadora. |
| S14 | Mantener skill, recordatorio y prompt. D | COMPROBADO documental | Skill, prompt y recuento corregidos conforme a `qa/correccion-interpretacion-dosis.json`. | La instrucción exacta conserva dosis documentadas; la lectura anterior sin dosis queda como error histórico. |
| S15 | Releer instrucciones antes de cada pieza, una a una. D, R | REGISTRADO con evolución histórica explícita | Cierre 42: tres PNG iniciales con dos documentos y 39 posteriores con cuatro; manifiestos de fotos. | No se atribuye retroactivamente una lectura de cuatro textos a los tres primeros. La renovación de Valeriana EN conserva su desviación y prueba nueva. |
| S16 | Autor, editorial independiente, producto independiente y reapertura final. D, R | CIERRE DIGITAL COMPLETO como candidatos | Cierre de 42 PNG, nueve manifiestos fotográficos y seis `*-print.json`, con responsables distintos y reapertura. | Este documento consolida esos registros; no emite una auditoría independiente del módulo de su autor ni garantía clínica. |
| S17 | Trabajar seguido y que Marcos revise después. D | COMPROBADO como regla vigente | Producción secuencial sin aprobación rutinaria entre candidatos. | No autoriza integrar/publicar ni presumir aprobación final. |
| S18 | Acabado adulto y minucioso de responsabilidad editorial profesional. D, V1 | REVISIÓN DIGITAL cerrada como candidatos | Inspecciones por PNG, fotografía y PDF: composición, objetos, materiales, tipografía, recorte y paginación. | No certifica excelencia universal, aceptación de una revista o revisión por médicos/científicos. |
| S19 | Realismo, microdetalle y coherencia con vaso/comidas. E, R | COMPROBADO en fotos y referencias abiertas | Ancla Proteínas, plato 07, vaso final y nueve informes de producto por tamaño. | Ninguna referencia aprueba automáticamente otra foto ni una salida impresa. |
| S20 | Conservar originales y rechazos/versiones. R | COMPROBADO | Arte original separado; `qa/rechazos/` y `qa/historial/`. | No se reconstruye una foto desde una maqueta ni se usa un rechazo como activo vigente. |
| S21 | Fotografía representativa de nueve categorías. E, R, V1 | CIERRE de 27 archivos como candidatos | Nueve originales PNG de 1254 px y derivados WebP de 1024/384; SHA y tres responsables por familia. | Se mostraron los nueve originales; no son 512 fotos ni identificación de molécula, especie, cepa, dosis o eficacia. |
| S22 | Source Serif 4/IBM Plex Sans, texto ≥16 px y objetivos ≥48 px. E, R | COMPROBADO en PNG y regresión final | Fuentes, CSS congelado, 528 combinaciones nominales y ampliación 88/18; inspecciones ópticas por PNG. | No es prueba nativa ni auditoría integral de accesibilidad. |
| S23 | Controles de volumen mate sobrio y respuesta accesible. R | COMPROBADO web | `qa/button-motion-web.json`, estilos de reposo, pulsado, foco, carga y reducción de movimiento. | CSS no demuestra tacto físico o animación nativa; cada PNG solo muestra su estado. |
| S24 | Retirar controles de escritorio y tirador de textarea. V1, D | COMPROBADO en código/DOM | Inputs estilizados, etiquetas vinculadas y `resize:none`. | No se ejecutó la interfaz nativa. |
| S25 | Pies fuera del motivo esencial. V1 | COMPROBADO en PNG y DOM final | Pies exteriores; 32 comprobaciones dirigidas de imagen/pie dentro de las matrices finales. | Se conservan las fuentes reales de cada render, sin renovar sus SHA por cambios posteriores. |
| S26 | Reducir repetición, tarjetas y avisos dominantes. V1, D | COMPROBADO en el cierre PNG | Jerarquía editorial, insignias compactas y contexto Ejemplo junto a alerta/reintento. | La conservación de contexto al final absoluto no implica que toda la sección esté simultáneamente visible al 200 %. |
| S27 | Ocho preguntas, resumen, edición, consentimiento y error recuperable. V1, D | COMPROBADO en fuente final y PNG | Regresión final de 12 recorridos y cierre de capturas; ocho respuestas, edición y resultado explícito de muestra. | Preguntas provisionales, sin validación clínica. La muestra no entrega respuestas a Marcos. |
| S28 | Requisitos sin diagnóstico ni juicio de idoneidad clínica. D, R | COMPROBADO en copy final y PNG renovados | «Responde antes de continuar», «Comprobar requisitos», «Respuestas completas» y restricción de vista previa. | Se retiraron promesas de residencia en teléfono y finalidad exclusiva; compra, filtro y exclusión mantienen sus gates. |
| S29 | Chat futuro sin activación, entrega o persistencia falsas. E, V1 | COMPROBADO en fuente final y PNG | Privacidad de ejemplo; vacío sin invitación; off con Vista de ejemplo; borrador sin recibo falso. | `FEATURES.chat=false`. No se acreditan cifrado, historial entre teléfonos, permisos o servicio activos. |
| S30 | Seguimiento y estados de servicio. E | COMPROBADO en DOM final y PNG | Estados provisionales, revisión de formulario de muestra y acceso documentado desde Coach. | No es un plan, reembolso o revisión humana real; Mi plan no se activa con chat apagado. |
| S31 | Índice, conteos, búsqueda y categorías reales. E, R | COMPROBADO en fuente final, DOM y PNG | 512 IDs cotejados con 13 lotes; búsqueda, alias y 24 → 48; nueve fotos en 144 comprobaciones a DPR 2. | Solo dos fichas están modeladas; no se declaran 512 fichas completas diseñadas. |
| S32 | Ficha con foto y caso sin foto utilizables. E | CIERRE PNG, DOM y PDF completo | Espirulina con foto cuadrada/pie exterior; Valeriana sin foto y con fallback; cantidades y precauciones preservadas. | La foto no identifica composición. La ausencia de foto es intencional; los PDF son pruebas digitales. |
| S33 | Conservar dosis documentadas; fuente oficial y consulta médica, sin promesas. E | CORREGIDO Y VERIFICADO | `qa/delta-dosis-documentadas.json`: literales ES/EN, tipo estudiada y URL exactos; 32 casos de contenido y 24 estados PASS; PNG renovados y reapertura. | La omisión inicial fue un error, no una instrucción directa. El catálogo permanece intacto; cantidades estudiadas no son consejo individual ni revisión clínica. |
| S34 | Marcos es coach; sin clientes o rostros reales no autorizados. E | COMPROBADO en texto/procedencia | Rol explícito, avatar MF, escena ficticia rotulada y fotos de categorías sin personas. | Su retrato real depende de su aporte. No se inventan títulos, clientes o testimonios. |
| S35 | ES/EN, 200 %, teclado, foco y movimiento reducido. R, V1 | REGRESIÓN FINAL PASS | Cinco fuentes estables; 528 combinaciones nominales, 88 ampliadas, 18 críticas y 12 recorridos. | No lector de pantalla real, teclado móvil o teléfono; los límites de scroll se mantienen explícitos. |
| S36 | Preparación responsable para revista/impresión. D, V1 | SEIS PRUEBAS DIGITALES cerradas como candidatas | `qa/resumen-impresion.json`, `qa/INFORME-IMPRESION.md`: 12 páginas A4, fuentes Unicode incrustadas, mínimo 12 pt, sin Type 3 ni URL local. | RGB digital; sin conversión CMYK, PDF/X o perfil de imprenta, prueba física de color/papel o aceptación de revista. |
| S37 | Sin créditos externos no autorizados. R | COMPROBADO en registros | Imagen de ChatGPT y `externalCreditCalls:0` registrados. | No se afirma tarifa monetaria cero cuando la herramienta no la informó. |
| S38 | Separar QA, aprobación, integración, dispositivo e impresión. D, R | COMPROBADO documental | Manifiestos, informes por archivo y límites explícitos. | Aprobación de Marcos y pruebas externas siguen separadas; no llamar garantía al proceso. |

## Cierre y correcciones consolidados

### Paridad de Coach, Servicios y Seguimiento

P01/P02 quedan resueltos como presencia y documentación: PersonalPlans de ejemplo hacia Seguimiento; referencias a compartir semana/día, WhatsApp/Premium según acceso, canje según flag y chat/check-in/Mi plan condicionados. Cómo funciona conserva cuatro pasos. Servicios documenta biblioteca y guía de ejemplo cuando corresponden. El acceso de revisión abre el resumen sintético, no un formulario nuevo.

Los elementos externos no simulan ejecutar rutas de la app. La fecha de código activo y el acceso real dependen de una cuenta no consultada; no se inventan. `qa/paridad-coach-services-autor.json`, `qa/delta-seguimiento-review-route.json` y la regresión final conservan ese alcance. No se acredita implementación de las rutas externas.

### Capturas completas, ancho y contexto

P03 queda cerrado: la ampliación de la cola inicial a 41 exportaciones nuevas más Coach existente dio **42 PNG finales candidatos**, con 22 bases y un control nominal a 320 de cada página. El cierre comprueba IDs, archivos, SHA, informes independientes y reapertura. La existencia del manifiesto no se presenta como aprobación del dueño.

P04 conserva un límite real de desplazamiento: el error y Reintentar aparecen después de ocho respuestas. El título y la CTA llevan Ejemplo/Example. Al final absoluto con texto al 200 %, el título o parte superior del botón pueden quedar fuera; la palabra de contexto de la acción permanece visible en los casos dirigidos y el resto se alcanza por scroll. El marco exterior del consentimiento EN320 al 200 % supera el panel en unos 12 px de altura; casilla y texto se pueden centrar y el conjunto se recorre por desplazamiento. No se promete una sección completa visible a la vez ni se reduce la letra para encajarla.

P05 queda documentado por las **fuentes reales de cada render**. Los 42 PNG no salieron todos de una misma versión de CSS o módulos. `qa/cierre-exportador-42.json` conserva esa distribución y los SHA verdaderos, sin atribuir fuentes posteriores a archivos anteriores. La base Coach, por ejemplo, mantiene PNG `7f0e9ef5005560daeb120984383487c6e864465dbb62097c214f1e94f56326d1` y sus dictámenes/reapertura propios.

P06 quedó corregido antes del cierre: `height:auto` restauró la proporción cuadrada de las miniaturas. La regresión final comprueba 144 recursos en 16 configuraciones a DPR 2: 384 px nominales y 1024 px al ampliar texto. Nombres, conteos, imágenes y pie siguen disponibles por scroll. Las nueve fotos y sus 27 archivos no se regeneraron por esa corrección.

### Copy retirado y privacidad de muestra

P07 queda corregido y la regresión final buscó las frases retiradas en cabecera, cuerpo, estados y privacidad expandida: no aparecieron promesas de residencia en teléfono, cifrado, lectura/entrega a Marcos, persistencia entre teléfonos o reembolso real. Se conserva el historial de retiros, sin defenderlo por paridad con la app.

La lede de Formulario es «Preguntas para preparar un plan de entrenamiento.» / «Questions to help prepare a training plan.». «Marcos leerá tus respuestas…» pasó de la clasificación insuficiente APP previsto a **COPY RETIRADO**. La comparación de siete vistas delimita tres arranques afectados; los cuatro resúmenes/error usan otro encabezado. Requisitos presenta respuestas completas o restricción de vista previa, sin diagnóstico o idoneidad clínica acreditados. El vacío de chat no invita a escribir y off muestra Vista de ejemplo.

La privacidad declara el alcance de los controles de ejemplo. Los handlers inspeccionados no envían respuestas ni hacen guardado persistente; `CF.memory` mantiene los valores del recorrido local. Las observaciones de cero solicitudes durante acciones concretas no acreditan ausencia global de red, persistencia, acceso o conservación en una plataforma real. El visor carga recursos del servidor local. No se acredita cifrado, borrado seguro o funcionamiento de una cuenta/backend. El inventario histórico está en `qa/revision-privacidad-copy-completo.md`.

### Dosis: corrección exacta completada

P08 queda **corregido y verificado**, sustituyendo el estado pendiente del corte anterior. E dice: «Las dosis que ya están en el catálogo (con su fuente oficial o la etiqueta del fabricante) se mantienen; no las quites del diseño». La interpretación anterior sin dosis, incluso atribuida a una petición directa para dos muestras, fue errónea y permanece solo como historia.

`qa/correccion-interpretacion-dosis.json` registra la corrección de guías y su estado inicial; `qa/delta-dosis-documentadas.json` y el cierre posterior acreditan la implementación terminada. Espirulina y Valeriana mantienen objetos de tipo `studied`, los literales ES/EN y las URL oficiales de MedlinePlus/NCCIH del catálogo `191584d`. El bloque distingue cantidad estudiada de recomendación personal, conserva consulta médica y precauciones. La fecha es de consulta de fuente; `reviewed:false` no se transforma en revisión clínica.

Pasaron **32 comprobaciones de contenido y 24 estados**, seguidas de revisión independiente del bloque accesible por desplazamiento y reapertura de las nuevas capturas. Se renovaron cinco IDs previos: los tres PNG de Espirulina conservaron bytes, pero se cotejó el nuevo bloque DOM fuera de su encuadre; las dos vistas de Valeriana cambiaron. Valeriana EN320 completó el conjunto final. El catálogo de 512 entradas permanece intacto fuera de las adiciones de presentación de dosis. Se preservan las versiones anteriores en `qa/historial/dosis-v1/`.

La corrección previa de `sourceDisplayName` del fabricante en Claude ya no es un defecto vigente. Conservar esa historia no mantiene abierto el bloque de dosis, que ahora está verificado.

## Regresión final sobre fuentes congeladas

Este informe consolida la regresión independiente de `qa/regresion-final-web.json`/`.md`, no la ejecuta de nuevo ni emite un PASS independiente propio. Terminó el 27 de noviembre a las 11:08:03 UTC, con cinco hashes iguales al inicio y al final, que también coinciden con los archivos observados en este corte.

| Archivo | SHA-256 congelado |
| --- | --- |
| `core.js` | `0119a8b7210693e1c4bddf028c2b6de3ddb6e1b7c3c9798e55556652c472c507` |
| `editorial.css` | `4c99deffb5d5fe8d0bf1c0578ce20cae34fda6af58ce458f741f5870dd016f4e` |
| `modules/coach-services.js` | `617ce3463d894925d0374c00385541e35dd0a60e13a3d4b268eaf590811ffdc2` |
| `modules/forms-chat.js` | `6c2bb998148356e243561be42742f2485205b1c91d09f468bd90e7fe4a557d52` |
| `modules/supplements.js` | `d47f65b8bf50449bdbf5028e35a6601c96d364c75f23deb71e36e31405a5126b` |

La cobertura final es **528 combinaciones nominales, 88 vistas al 200 %, 18 estados críticos ampliados y 12 recorridos**. Las 96 comprobaciones dirigidas de imágenes, cantidades y tipografía están dentro de esas matrices. Se registran cero problemas, frases retiradas, excepciones JS, fallos de recursos o tráfico externo durante el alcance probado. Es Chromium local con DPR 2 y movimiento reducido; no app, teléfono o auditoría WCAG integral.

Las pruebas históricas de 14 casos de privacidad y de cada delta conservan su SHA original. Ahora existe además una regresión completa de la fuente final; no se renombra una prueba antigua como nueva. `qa/privacidad-comparacion-versiones.json` y los deltas preservan reversiones exactas, sin convertir una fuente histórica en la actual.

## Lecturas por pieza: registro honesto

`qa/cierre-exportador-42.json` registra **tres PNG iniciales con dos documentos**: `coach-light-390`, `coach-dark-390` y `servicios-light-390`. Los **39 posteriores registran cuatro textos**: skill, prompt por pieza, recordatorio compartido y maestro. No se atribuye retroactivamente a los tres iniciales la lectura previa de cuatro documentos. Sus bytes sí recibieron dos revisores independientes y reapertura del autor.

La desviación de lectura de Valeriana EN320 se conserva en `qa/historial/lectura-valeriana-en-v1/`. Se reexportó el mismo ID después de la lectura completa en una llamada separada; la comparación mostró SHA y cinco fuentes idénticos. A y B ratificaron los metadatos y el diseñador volvió a abrir el archivo antes del cierre. La renovación documentada no borra la desviación ni inventa una lectura anterior.

## Fotografías y lo realmente mostrado

Los nueve manifiestos de fotografía tienen estado `triple-check-complete-candidate`, con autor, editorial y producto distintos, y reapertura final. Los informes `qa/{id}-product-independent.md` identifican los 27 archivos exactos. Las imágenes son representativas y requieren rótulo: no identifican compuesto, especie, cepa, dosis o eficacia.

`qa/mostradas-en-chat.json` contiene siete grupos activos con **51 archivos únicos: 42 capturas y nueve originales**. Sus pares archivo/SHA coinciden con el cierre de capturas y los nueve originales actuales. Las versiones mostradas luego retiradas, y las previsualizaciones de pruebas PDF, quedan separadas. No se cuentan como activos adicionales ni como aprobación de Marcos.

## PDF: seis cierres digitales completos

Root confirmó el cierre final y `qa/resumen-impresion.json` lo consolida a las 12:06:01 UTC. Los seis manifiestos tienen estado `triple-check-complete-candidate`, dos dictámenes y reapertura sobre el PDF exacto. Esta matriz registra ese cierre; no es un nuevo examen independiente de sus páginas por su autor.

| Prueba PDF | Páginas A4 | Estado | SHA-256 final |
| --- | --- | --- | --- |
| [Familia de categorías](../print/familia-categorias-prueba-vectorial.pdf) | 1 | Cierre digital candidato | `54bee0e0844eb12540413846986b41846dc7a0829da2705a6f9922be39e5c91e` |
| [Coach](../print/coach-prueba-vectorial.pdf) | 2 | Cierre digital candidato | `40c25ba81b85c5a55748052fd417de2ff7c6094637063cd2a0bef65838e3ade5` |
| [Plan](../print/plan-prueba-vectorial.pdf) | 3 | Cierre digital candidato | `71e4590bdff6b651db1aeb503771ddd068b172f06488b6a2f21497fc3e83d8fc` |
| [Espirulina](../print/spirulina-prueba-vectorial.pdf) | 2 | Cierre digital candidato | `05f471088031e683e12d870dc7367052a47aab29189669ce5d70d45fdf5fa306` |
| [Valeriana](../print/valeriana-prueba-vectorial.pdf) | 2 | Cierre digital candidato | `32bf42ff22147e79a48231732294ce9774ddd69a34b36591a40a0c1a76c8174f` |
| [Resumen del formulario](../print/formulario-review-prueba-vectorial.pdf) | 2 | Cierre digital candidato | `4216f18b7f360c73a296f42fa90294976700e4e15180b19de4dcd60ee0f4aaa3` |

Total: **seis PDF y doce páginas A4 (1 + 2 + 3 + 2 + 2 + 2)**. El resumen del formulario conserva las ocho respuestas en 5 + 3 filas, continuación identificada como muestra, consentimiento vacío y CTA inactiva. Su SHA final `4216f18b7f360c73a296f42fa90294976700e4e15180b19de4dcd60ee0f4aaa3` sustituye las versiones retiradas; tiene ambos dictámenes y reapertura final.

[Informe de impresión digital](INFORME-IMPRESION.md) y [resumen JSON](resumen-impresion.json) enlazan fuentes, tamaño físico, resolución fotográfica efectiva e inspecciones. Los recursos tipográficos son subconjuntos CID TrueType con Unicode, texto mínimo medido de 12 pt y sin Type 3. No hay URL local o de desarrollo; solo las dos fichas conservan enlaces oficiales. La extracción de texto y sus cajas no certifican accesibilidad PDF; las pruebas no están etiquetadas y no se declara PDF/UA.

Las doce páginas finales constan como mostradas en el bloque separado `printProofPreviews` de `qa/mostradas-en-chat.json`, por sus seis SHA finales y páginas exactas. Los intentos retirados se preservan con su motivo; no se trasladan sus PASS a una corrección. Las doce previsualizaciones no se suman a los 51 activos PNG/originales.

**Estado final del alcance digital:** ya no queda un PDF en proceso en esta matriz. Se han consolidado 42 PNG, 27 archivos fotográficos y seis pruebas PDF, junto con la regresión final y los registros de lo mostrado. Permanecen separados la aprobación de Marcos, integración/ejecución de app, teléfono y cualquier salida de imprenta. El flujo sigue siendo RGB de Chromium: no se realizaron CMYK, PDF/X, perfil de imprenta, sangrado para una publicación, prueba física de color/papel o aceptación de revista.

## Historia y alcance de esta actualización

La matriz previa a este cierre se preservó byte a byte en `qa/historial/matriz-solicitudes-antes-cierre-42-2026-11-27.md`, SHA-256 **`7e346f05185740951e245818ab5dd1f52b3fe61ad88fd437acb2dc1c7a25ceb2`**. Las copias documentales anteriores y sus SHA se conservan en `qa/historial/documentacion-antes-actualizacion.json`. Contienen estados y lecturas luego corregidos; su prosa pendiente no sustituye los registros finales ahora consolidados.

El corte intermedio con cuatro PDF se conserva en `qa/historial/matriz-solicitudes-corte-cuatro-pdf-2026-11-27.md`, SHA-256 `bcd2c98384c8f7315bcc13e08e38647808356161482e3165fcc190bd1cad004b`. Registra el estado anterior al aviso de los seis cierres y no define el estado vigente.

Esta actualización escribe solo esta matriz y sus copias históricas autorizadas. No toca UI, fuentes congeladas, skill/prompt, implementación, entrega, autoevaluación, contrato o registro de lo mostrado. No genera imágenes o PDF y no constituye un nuevo PASS independiente del módulo de su autor.

Siguen sin acreditarse por esta entrega: aprobación de Marcos, integración/ejecución nativa, lector de pantalla real, teclado móvil, teléfono físico, revisión clínica e impresión física. La seriedad editorial no equivale a revisión por científicos, médicos o premios Nobel ni a un aval académico. El cierre digital de este alcance está completo; los estados externos anteriores no se convierten por ello en aprobados o probados.
