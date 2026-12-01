# Come Feliz · Sesión 2 · revisión editorial V2

**Candidatas para la revisión de Marcos: 42 PNG, nueve originales fotográficos con 27 archivos y seis pruebas PDF cerrados.** Esta entrega corrige el diagnóstico de la primera versión; no cambia la app ni sustituye la aprobación del dueño. Este paquete abarca once flujos y nueve fotografías de categoría. Convive con la propuesta separada de controles V3 de la otra sesión, preservada en `../sesion-2/`; ninguna de las dos se presume aprobada. Trabajo en `chatgpt/visual`, cotejado con Claude `191584d23a8a4dacf452bc7c91c1018ea431641b`.

Abrir [prototipo interactivo](revision.html) y [galería HD](galeria.html). El prototipo permite tema, idioma, ancho, estado y texto al 200 %. El visor conserva el viewport real seleccionado y declara su escala visual cuando debe reducirlo para caber en una ventana estrecha. Las páginas tienen desplazamiento: una captura inicial no contiene todo el texto de un recorrido largo. Para servir los archivos desde la raíz del repositorio: `python -m http.server 8765`, después abrir `/assets/ui/revision-editorial-2026-11-26/sesion-2-v2/revision.html`.

## Qué cambia

| Diagnóstico anterior | Corrección V2 | Evidencia |
| --- | --- | --- |
| Nueve iconos planos de categoría | Nueve bodegones coherentes; Proteínas reutilizada y ocho originales nuevos. Tres intentos defectuosos retirados y corregidos. | [Cierre de familia](qa/cierre-familia-categorias.md), `art/`, informes por pieza y `qa/rechazos/` |
| Pie sobre manos/tableta y recorte de dedos | Foto Coach original completa, relación 1,5; pie fuera de la fotografía. | `coach-light-390` y su revisión independiente |
| Botón junto a la navegación | Barra propia con 12 px de aire, contenido desplazable con teclado y foco visible. | [Validación independiente](qa/validacion-funcional-independiente.md) |
| Controles de navegador y tirador de textarea | Radio/checkbox propios con etiqueta táctil, campos sin tirador, ocho preguntas editables y errores recuperables. | `modules/forms-chat.js` y revisión de formulario |
| Formulario de una sola pregunta | Recorrido de ocho preguntas provisionales, resumen, edición, consentimiento y error conservando respuestas. | Prototipo Formulario; pregunta provisional no equivale a instrumento clínico validado |
| Tarjetas/avisos redundantes y jerarquía débil | Retícula abierta, inclusiones y límites agrupados, cifras útiles y botones de cara mate con profundidad corta. | Once vistas ES/EN, claro/oscuro y controles a 320 px |
| Promesas de privacidad o idoneidad no acreditadas | Cabecera y consentimiento neutrales, sin promesa de cifrado futuro o conservación del chat al cambiar de teléfono; acción Comprobar requisitos y resultados de vista previa. Las dos capturas anteriores de Requisitos se retiraron y se sustituyeron con dos dictámenes nuevos. | `qa/revision-privacidad-copy-completo.md`, `qa/retiro-privacidad-requisitos.json` y nuevos informes por SHA |
| Dosis documentadas omitidas por interpretación incorrecta | Bloques Cantidades estudiadas con texto, tipo y fuente exactos del catálogo; cantidades comprobadas en las páginas oficiales. No es prescripción individual. | `qa/correccion-interpretacion-dosis.json`, `qa/delta-dosis-documentadas.json` |
| Estado de muestra que parecía un acuse personal | Seguimiento describe revisión, entrega y reembolso de muestra sin afirmar recepción por Marcos, cobros o devoluciones reales; conserva etapas y acciones. | `qa/delta-seguimiento-copy-muestra.json`, nuevas capturas y dictámenes por SHA |
| Fuentes alejadas del contexto | Evidencia, límites, precauciones y fuente oficial próximos; fecha de consulta explícita solo cuando se comprobó. | Fichas de Espirulina y Valeriana |
| Sin foto convertido en gran marcador de producción | Valeriana conserva información y fuente con un estado discreto, sin imagen falsa del ingrediente. | Ficha Valeriana |
| Accesos inferiores omitidos en Coach/Servicios | Seguimiento de ejemplo alcanzable; Cómo funciona con pasos reales; referencias de compartir, acceso, canje, biblioteca y guía condicional. | [Implementación y mapa de rutas](qa/coach-services-implementacion.md) |
| PASS técnico presentado como acabado final | Tres responsables distintos por archivo, más reapertura del diseñador, con hashes y dictámenes; aprobación, app, teléfono e imprenta separados. | [Manifiesto](manifiesto.json), [matriz de solicitudes](qa/matriz-solicitudes-cumplimiento.md) |

## Recordatorio que queda en el proyecto

[Skill editorial](../../../../.agents/skills/come-feliz-editorial/SKILL.md), enlazado desde `assets/AGENTS.md`; [prompt por pieza](PROMPT-POR-PIEZA.md); [recuento del chat y del encargo](RECUENTO-Y-ENCARGO.md). Se comprobó el catálogo de skills accesible: no había uno de Come Feliz. Este es un skill del repositorio; no se afirma instalación en la cuenta ni en otra computadora.

El protocolo vigente relee completos skill, prompt por pieza, recordatorio compartido y prompt maestro, y registra sus cuatro hashes junto al brief. Tres PNG iniciales conservaron un preflight de dos documentos; los otros 39 y los PDF registran los cuatro. No se atribuyen retroactivamente cuatro lecturas a esos tres registros. Las salidas truncadas se repitieron antes de cerrar la pieza; el caso Valeriana EN se reexportó tras la lectura completa y los revisores ratificaron los mismos bytes y fuentes. Se produce una pieza, el autor la abre, un revisor editorial y otro de producto distintos entre sí comparan los mismos bytes, y el diseñador vuelve a abrir el archivo final y verifica su SHA. Una corrección recibe revisión nueva. Los registros iniciales de fotos describen expresamente qué lectura automatizada y qué inspección visual del agente se realizaron; no se convierten retroactivamente en una prueba diferente.

La instrucción actual de Marcos autoriza continuar los candidatos sin pausas para aprobación entre ellos. Su aprobación final sigue pendiente; no se ha movido material nuevo a `aprobados/`.

## Alcance funcional y ético

Once vistas: Coach, Servicios, Reto, Plan, Requisitos, Formulario, Seguimiento, Chat, Catálogo, Espirulina y Valeriana. El catálogo contiene el índice real de 512 entradas y nueve conteos; se modelan **dos fichas** de detalle, no 512 revisiones científicas. Las otras referencias no aparentan abrir fichas inexistentes. La búsqueda y los filtros conservan contexto al volver del detalle. Catálogo muestra solo la marca en su cabecera: se retiró un falso retorno estático. El visor informa que en la app se abre desde Progreso; la integración debe conservar el regreso nativo real.

Los destinos de app fuera de estas once vistas se conservan como referencias estáticas sin flecha ni enlace falso. No constituyen una implementación de entrenamiento, premium, canje, guía o envío de resúmenes. La fecha del código activo depende del dato de cuenta de la app; no se inventa ni demuestra una fecha en esta maqueta. El ejemplo de seguimiento y las conversaciones llevan contexto visible; no representan una cuenta, un plan entregado ni respuestas reales de Marcos.

Chat y compras permanecen desactivados en el código cotejado; el prototipo no transmite formularios ni mensajes, compra, graba o solicita permisos. Los enlaces oficiales y el correo de devoluciones pueden abrirse por una acción explícita del usuario; el correo no se envía automáticamente. Las preguntas son provisionales. Marcos se presenta como coach, sin títulos médicos inventados. Estas dos plantillas conservan las dosis estudiadas documentadas del catálogo, su tipo, texto literal y fuente oficial, con límites, precauciones y «consulta con tu médico», sin marcas ni promesas. La interpretación inicial «sin dosis» fue incorrecta y quedó retirada; la corrección y su alcance están documentados. No se alteran los datos de la app. Las fotos de polvos, cápsulas y plantas son representativas: su aspecto no acredita composición, especie, cepa o cantidad de uso.

Fuentes consultadas para las dos plantillas: [MedlinePlus · algas verdeazuladas](https://medlineplus.gov/druginfo/natural/923.html) y [NCCIH · valeriana](https://www.nccih.nih.gov/health/valerian). Una fuente accesible y su fecha de consulta no acreditan revisión clínica del contenido ni de la plataforma.

## Impresión: tamaño real y límites

La tipografía y los controles se conservan en código/vector. Las pruebas PDF se entregan para revisar papel, paginación, fuentes y tamaño de imagen; su flujo es RGB de Chromium. No hay conversión CMYK, PDF/X, perfil de imprenta, prueba física de color ni aceptación de una revista acreditados.

| Recurso | Resolución nativa | Tamaño máximo calculado a 300 ppp |
| --- | --- | --- |
| Original de categoría | 1254 × 1254 px | 10,62 × 10,62 cm |
| Derivado de categoría | 1024 × 1024 px | 8,67 × 8,67 cm |
| Miniatura de catálogo | 384 × 384 px | 3,25 × 3,25 cm |
| Captura móvil 390 a 2× | 780 × 1688 px | 6,60 × 14,29 cm |
| Captura móvil 320 a 2× | 640 × 1400 px | 5,42 × 11,85 cm |
| Foto Coach reutilizada | 1536 × 1024 px | 13,00 × 8,67 cm |

Estos tamaños son cálculos con la imagen entera; cambiar DPI o ampliar no añade detalle. La captura móvil sirve como figura pequeña. Para una página editorial, se debe componer con el texto vectorial y originales dentro de sus límites. El [informe de impresión digital](qa/INFORME-IMPRESION.md) declara resolución efectiva, fuentes, paginación, enlaces y límites de los seis PDF; todas sus páginas se abrieron y mostraron.

## Verificación de cierre

- 42 PNG finales: autor, editorial y producto por tres responsables distintos, más reapertura y SHA final. [Índice consolidado](qa/cierre-exportador-42.json).
- Nueve originales de categoría/27 archivos: ocho originales nuevos y Proteínas reutilizada. Once llamadas a Imagen de ChatGPT produjeron ocho aceptados y tres intentos retirados; ninguna herramienta de créditos externos utilizada. No se atribuye tarifa cero a la generación.
- Seis pruebas PDF, doce páginas A4 en total: Familia 1, Coach 2, Plan 3, Espirulina 2, Valeriana 2 y Formulario 2. Todas con los dos dictámenes independientes y reapertura final.
- [Regresión web independiente final](qa/regresion-final-web.md): 528 combinaciones nominales, 88 vistas al 200 %, 18 estados críticos ampliados y 12 recorridos, sobre los cinco SHA finales. Las 96 comprobaciones dirigidas reutilizan escenarios y no se suman como casos únicos. Sin desbordamientos horizontales, errores JS ni fallos de recursos detectados.
- [Registro de lo mostrado](qa/mostradas-en-chat.json): 42 PNG activos y nueve originales, más las doce páginas finales de PDF; retiradas y sustituciones identificadas por SHA.
- [Manifiesto](manifiesto.json), [hashes](SHA256SUMS.txt) y [verificación de entrega](qa/verificacion-final-entrega.json) cotejan los archivos entregados y los enlaces locales. Se conservan versiones rechazadas e historial.

## Qué queda separado de este cierre

Revisión de Marcos; revisión profesional del contenido de salud; integración por Claude; pruebas en Expo/React Native, iOS/Android, teléfono, lector de pantalla, teclado móvil y Atrás nativo; prueba física y especificación de la imprenta. Los intentos anteriores de lint/typecheck quedaron bloqueados por falta de dependencias `expo`/`tsc`; no se reportan aprobados.

La exigencia profesional se evalúa por precisión, lectura, materiales, ética y evidencia por archivo. El proceso no promete una garantía absoluta ni un aval académico.

## Revisión posterior V5 · 1 dic 2026

Se conserva V2 y sus capturas sin alteración. La variante V5 del Catálogo añade bajo cada uno de los nueve packshots la etiqueta «Envase de referencia / Packaging reference», para mantener el contexto visible al desplazarse. La etiqueta no cambia los productos, sus nombres ni los conteos. El pase triple independiente de V5 es limitado a prototipo web; la aprobación visual de Marcos sigue pendiente.

- [Abrir prototipo V5](revision-v5.html).
- [Captura V5 390 claro ES](renders/categorias-productos-reales-v5-es-light-390.png) · [390 oscuro ES](renders/categorias-productos-reales-v5-es-dark-390.png) · [320 oscuro EN](renders/categorias-productos-reales-v5-en-dark-320.png).
- [320 claro ES, texto 200 %](renders/categorias-productos-reales-v5-es-light-320-text200.png) · [desplazado hasta las tarjetas](renders/categorias-productos-reales-v5-es-light-320-text200-grid.png).
- [Triple chequeo y límites](qa/categorias-productos-reales-v5-triple-qa.md) · [matriz de 16 combinaciones](qa/categorias-productos-reales-v5-matrix.json) · [SHA-256 V5](SHA256SUMS-V5.txt).

Las nueve imágenes de envases siguen bloqueadas para distribución, impresión, publicación o publicidad hasta confirmar licencia escrita aplicable o sustituirlas por recursos licenciados. La aprobación visual no elimina ese límite ni implica prueba clínica, app, teléfono o imprenta.
