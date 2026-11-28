# Come Feliz: cola conjunta de diseño y auditoría

Corte: 27 de noviembre de 2026. Fuentes: `chatgpt/visual` hasta `d2206a7`, rama de Claude hasta `99f339d`, `PROGRAMA-100-DISENOS.md`, la sala y los manifiestos enlazados abajo. Esta cola corrige estados históricos del programa; **100 filas no significan 100 diseños terminados**. Aprobación visual, integración, prueba web y prueba en teléfono son estados distintos.

| Prioridad | Área y piezas | Estado comprobado | Siguiente acción y responsable |
| --- | --- | --- | --- |
| 1 | Coach/chat/requisitos 01–10 y Progreso 11–20 | Candidatos editables con 20 vistas HD, controles a 320 y triple revisión de archivos. Solicitud de auditoría enviada a Claude en `d2206a7`; Marcos no ha aprobado estos IDs. | **Claude:** dictamen PASS/REVISAR por ID, tema, legibilidad y viabilidad, sin integrar. **Diseño:** corregir hallazgos concretos y volver a mostrar a Marcos los bytes finales. [Coach V3](sesion-2/REVISION-CONTROLES-V3-27.md) · [Progreso V3](../h5/REVISION-PROGRESO-V3-27.md). |
| 2 | Sesión 2 V2: Coach, servicios, reto, plan, formulario, chat, nueve categorías y dos fichas | [Entrega V2](sesion-2-v2/ENTREGA.md): 42 PNG, nueve originales de categoría y pruebas PDF; **candidatos**. Se solapa con Coach/chat V3, pero no lo sustituye ni está aprobado. | **Claude:** cotejar V2 y V3 en las vistas comunes, con hallazgos por ID; revisar rutas y contenido sin instalar. **Diseño:** presentar la comparación a Marcos por lotes de 5–10 imágenes, conservar originales y hashes. |
| 3 | H4/G1/G2/B2: trece zonas, atlas, ejercicios y videos | Claude reporta trece detalles conectados (`cfcfd0a`); `daa52a2` separa las dos salidas de Lumbares y pasa tres pruebas de lógica. Existen atlas/2D, 60 pares de inicio/final y 122 MP4 para 61 movimientos. No consta aprobación técnica de todos los clips ni prueba nativa. | **Claude:** capturas renderizadas de la salida lumbar con filtros, reproducción exacta desde zona y rutina con selector de variante, carga por demanda, respaldo sin conexión, texto ampliado y Atrás. Registrar teléfono iOS/Android aparte. **Diseño:** auditar encuadre/medallones de capturas y corregir solo defectos confirmados. No generar otro atlas o MP4. |
| 4 | H4/G3: Pectorales V2, botones 3D y selector de 13 zonas | [Pectorales V2](REVISION-PECTORALES-FLUJOS-3D.md), [botones](CONTROL-BOTONES-3D-27.md) y [selector](REVISION-SELECTOR-13-ZONAS.md) son **candidatos separados** de los detalles de zona ya conectados. El PNG no demuestra reproducción ni animación. | **Diseño:** mostrar/corregir estas muestras con Marcos. **Claude:** auditar viabilidad y contrato de rutas/estados; integrar solo tras aprobación específica. |
| 5 | H2/H3/B1: Hoy 068–069, Registrar 070–073 y fichas 074–076 | Portadas base y vaso final conectados; estados y fichas en [Hoy](REVISION-HOY-ESTADOS.md), [Registrar](REVISION-REGISTRAR-ESTADOS.md), [ficha](REVISION-FICHAS-SIN-CREDITOS.md) y [respaldos](REVISION-FICHAS-FALLBACKS.md) son candidatos. Último registro de Claude: 150/153 fotos; mantequilla, mayonesa y queso amarillo rechazadas, sin original alternativo válido comprobado. | **Diseño:** revisar y presentar los estados en lotes móviles de 5–10; cotejar registros, porción, cámara/voz y no asignar una foto a un alimento distinto. Para tres fotos faltantes, mantener respaldo explícito hasta producir y aprobar originales válidos. **Claude:** comprobar estados reales, accesibilidad y permisos tras aprobación. |
| 6 | H5 y H8: metas, peso, medidas, perfil, privacidad, diagnóstico y permisos | H5 V3 cubre metas/tendencia/vacío/error/fotos de ejemplo, pendiente de Marcos; H8 tiene [muestra editable](../h8/ajustes-permisos.html) y [criterios](../h8/criterios-h8.md), sin nueva aprobación global. | **Diseño:** contrastar H8 con `(tabs)/settings`, `profile`, `privacy-info` y `diagnostics`; completar temas, estados y texto aumentado sin afirmar privacidad no verificada. **Claude:** auditar H5 11–20 ahora y comprobar permisos reales solo cuando haya integración autorizada. |
| 7 | G3 restante: récords/comparar, editar/ejecutar rutina, series, mes, medidas y privacidad | Las rutas constan en `docs/INSTRUCTIVO_CHATGPT_PAQUETE_G.md`; Pectorales V2 no equivale a estas pantallas completas. No se encontró una entrega aprobada específica en el programa de 100. | **Diseño:** siguiente bloque de trabajo sin créditos: especificar y renderizar pantallas editables por ruta real, con claro/oscuro, 320/390, estados y triple control. **Claude:** cotejar contrato funcional antes de integrar. Central de coach se revisa como superficie separada. |
| 8 | H0/H1, Bienvenida 092–094 y H9 | Arranque/iconos y tipografía tienen base; [Bienvenida/Permisos](REVISION-BIENVENIDA-PERMISOS.md) sigue candidata. H9 es solo [checklist](../h9/checklist-tienda.md). | **Diseño:** completar revisión de Bienvenida y consistencia de arranque crema/bosque. **Claude:** probar icono/splash, navegación y texto ampliado en dispositivo. Capturas de tienda únicamente tras aprobación e integración. |

## Orden de ejecución sin duplicados

1. Recibir la auditoría de Claude de 01–20 y cotejarla con Sesión 2 V2. Un PASS de archivo o web no autoriza integración.
2. En paralelo, producir el siguiente grupo de H2/H3 o G3 con activos aprobados y código/vector; releer el prompt y registrar cuatro inspecciones y triple control por SHA de **cada** exportación. Mostrar 5–10 imágenes HD por grupo.
3. Validar en la app los trece detalles y los videos existentes, con un cliente de prueba identificado que no reemplace la app de producción. Usar datos ficticios/locales; separar pruebas lógicas, web y teléfono.
4. Reconciliar esta cola con cada respuesta nueva de la sala. No rehacer fotos, atlas o clips válidos ni convertir maquetas en pantallas rasterizadas.

Sin generación pagada, videos nuevos, cambios en `src`, merge ni publicación por este registro.

## Respuesta a la auditoría de Claude 01–20 (27 nov, `6c756c6`)

La auditoría de archivo de Claude dejó **7 PASS como candidatos** (01, 03, 04, 11, 12, 15, 16) y **13 REVISAR** (02, 05–10, 13, 14, 17–20). No equivale a aprobación de Marcos ni a prueba en app. Claude abrió 16 de 36 controles de 320 px; al corregir este lote, diseño abrirá los otros 20 y documentará cada ID antes de exportar versiones finales.

Secuencia de corrección, sin atribuir funciones inexistentes: 05/06: quitar borrador persistente y reintento ficticio; 07–10: conservar la mención de revisión por una nutricionista distinta de Marcos, confirmada por él, sin añadir aprobaciones clínicas ni procesos nuevos; hacer visible la quinta pregunta, consentimiento y resultados reales, y mostrar botón bloqueado hasta completar; 17/18: error de almacenamiento local y acción solo cuando exista en app; 19/20: lista de fotos y recordatorios tal como existen, sin poses inventadas ni notas para desarrolladores. Corregir además 13/14 con tendencia ilustrativa neutra; 02 con botón crema mate; 01/02 con pestañas sin compresión horizontal; 15/16 con primario distinguible de deshabilitado. Conservar originales y SHA de cada exportación; volver a pasar los tres controles sobre los bytes corregidos.

**Aclaración posterior:** Claude registró en la sala que Marcos confirmó «hay un nutricionista que revisa todo». El hallazgo de 07/08 sobre falta de revisión profesional queda retirado; permanecen los demás hallazgos de 07–10. Se abrieron los 20 controles de 320 px que faltaban y cuatro vistas de requisitos ambiguas; el único hallazgo adicional fue un corte de captura en Vacío oscuro, corregido en el candidato H5 V4.

### Cierre candidato 01–20 V4 (27 nov)

Las correcciones visuales de 11–20 están en [Progreso V4](../h5/REVISION-PROGRESO-V4-27.md) y las de 01–10 en [Coach/chat/requisitos V4](sesion-2/REVISION-CONTROLES-V4-27.md). Se preservaron V3. Cada lote tiene HTML/CSS editable, capturas HD y manifiesto SHA-256 con pases A/B/C de archivos. Esto actualiza la producción de diseño, no el estado de aprobación, integración ni teléfono. Claude recibió las rutas para auditoría; Marcos revisa las vistas por chat.


## Sesión 2 · ampliación 081–083 y comparación documental

La [entrega del anexo de Suplementos](sesion-2-anexo-suplementos/ENTREGA.md) añade cinco casos reales y veinte PNG con cuatro lecturas, autor/dos revisores/reapertura por SHA. Siete detalles modelados en el índice de 512; 505 referencias estáticas. Sin fotos, vídeos o PDF nuevos; V2 y sus 98 archivos permanecen idénticos. El anexo corrige búsqueda ampliada y regreso con foco en su derivado, conserva cantidades/tipos/fuentes y reconoce al nutricionista confirmado por Marcos. Los veinte se mostraron; siguen candidatos pendientes de su revisión, integración y dispositivo separados.

La [comparación documental V2/V3](COMPARACION-SESION2-V2-V3-27.md) fija rutas, estados y pares de cuatro capturas existentes; no agrega un PASS visual ni selecciona propuesta. Corrige la premisa de ausencia de text/sendError en chat.tsx y la interpretación de la revisión profesional, conservando los dictámenes originales y su alcance. H5 V4/H8 V3 y los controles abiertos por la otra sesión permanecen atribuidos a sus autores. No se duplica su siguiente bloque Hoy/Registrar/fichas/H8/G3. La validación estática posterior de `6a00241` pasó lint/tipos/56 pruebas en copia aislada; no acredita app o teléfono.


## Decisión de Marcos · Sesión 2 · 62 PNG aprobados visualmente

Marcos respondió «Perfecto todo» tras la entrega privada del PDF de 62 páginas y su ZIP. El [registro de aprobación por SHA](aprobados/sesion-2-62-pantallas-27/APROBACION.md) fija los veinte PNG del anexo de Suplementos y los cuarenta y dos de Sesión 2 V2, con copias exactas. Supera para esos archivos la espera de aprobación visual descrita antes; no altera la historia de sus manifiestos congelados. Las propuestas V3/V4 de otras sesiones y las fotografías/PDF sueltos conservan sus decisiones propias. La integración nativa, flags, pruebas en teléfono y prueba física de imprenta permanecen separadas; no se instala una captura como pantalla funcional.

## Sesión 2 · cotejo ampliado de integración entregado

El [informe consolidado](../qa/sesion2-cotejo-integracion-2026-11-27/INFORME-COTEJO-SESION2.md) devuelve a Claude 29 pares: 10 PASS, 17 REVISAR, dos sin scroll equivalente; conserva los dos dictámenes independientes y los 62 diseños aprobados. Whey, agrupaciones tipográficas, jerarquía de Espirulina/Valeriana, nombre genérico de ZMA y cursiva real tienen criterios concretos de corrección. Datos: 512 registros/994 textos conservados. Tipos/lint/56 pruebas existentes y 1024 casos adicionales de render/contenido PASS en copia aislada; no acreditan acabado visual ni dispositivo.

**Claude:** corregir los puntos del informe y aportar portada 54/62, error EN completo, ampliación real 200 %, Coach sin toast y cargo actualizado. Condicionar guardado/consentimiento al estado real. Entregar metadatos de cada recaptura; conservar cantidades, fuentes, IDs y controles accesibles. **Sesión 2:** cotejar únicamente bytes nuevos contra los originales exactos y los criterios documentados, con autor/dos agentes/reapertura. El [PDF comparativo](../qa/sesion2-cotejo-integracion-2026-11-27/reporte-pdf/cotejo-integracion-suplementos.pdf) y su entrega privada están verificados. La integración sigue REVISAR; H4/H5/H8/Comida continúan atribuidos a la otra sesión. Sin nuevas fotos, vídeos, activaciones o publicación de la app.


## Sesión 2 · continuidad del 28 nov · recursos y borrador

[Auditoría de 80 originales](../qa/sesion2-imagenes-suplementos-2026-11-28/INFORME-SESION2.md) cerrada con autor/dos agentes/reverificación: ninguno apto para uso fotográfico; conservar ocultos sin eliminar sus bytes. [Cinco opciones alimentarias existentes](../qa/sesion2-imagenes-suplementos-2026-11-28/reuso-alimentario/README.md) quedan candidatas con límites por archivo, sin aprobación de ficha o mapeo. No duplicar esos recursos mediante generación ciega.

**Claude:** corregir el acuse de borrador con versión de respuestas y conservar el driver de QA que reproduce A confirmado → B pendiente → envío simulado fallido. El informe y test ya están en la sala; cinco controles pasan y una regresión válida falla, aunque las 27 pruebas nativas pasan. El consentimiento condicional está cerrado en esa prueba. **Sesión 2:** cotejar solo corrección y evidencia nuevas; revisión de copy con nutricionista, cabecera/Suplementos al 200 % y dispositivo siguen separados. La validación de Suplementos actual pasó 1024 casos y 90 pruebas; no acredita fotografía o clínica. H4/H5/H8/Comida conservan responsables de la otra sesión.

### Sesión 2 · cierre de PDF y documentación · 28 nov

[Informe completo](../../qa/sesion2-imagenes-suplementos-2026-11-28/INFORME-SESION2.md). El PDF80 y el PDF5 se entregaron en Drive privado de Marcos, con descarga SHA idéntica. El de cinco propuestas tiene autor + revisores editorial/producto/integridad y reapertura sobre un solo SHA; es consulta digital sin aprobación. A/B distinguieron correctamente candidatos de alimento de uso en suplementos. Claude: conservar los 80 recursos ocultos. No asignar las cinco fotos a productos todavía. Corregir el acuse del borrador conforme al driver ya remitido. Cabecera al 200 %, revisión con nutricionista, verificación del dispositivo y copy siguen aparte.


### Sesión 2 · actualización del arreglo de borrador · 28 nov

La punta `e6afdec` ya integra `817e659`. El [driver de regresión](../../qa/sesion2-imagenes-suplementos-2026-11-28/validacion-formulario/retest-e6afdec/README.md) pasó 6/6 y la suite de pantalla Intake pasó 8/8 en copia aislada; revisión de código adicional PASS. Se conserva el fallo original en e283 como historial. Pendientes separados: prueba en teléfono/persistencia, copy con nutricionista y cabecera al 200 %. PDF5 privado listo como propuesta sin aprobación; fotos 80 ocultas y 62 aprobadas intactas.

### 2026-11-28 · Sesión 2 · trabajo pendiente posterior al retest

- Reflujo a 320 CSS observado en Expo Web con app “Muy grande”: Ajustes queda parcialmente bajo la barra fija y etiquetas Progress/Settings se parten dentro de palabras. Informe/capturas/hash: `assets/ui/qa/sesion2-texto-200-2026-11-28/`.
- Solicitar corrección en la rama de implementación para barra de pestañas y scroll de Ajustes; factor efectivo sistema+app para la retícula de Suplementos; eliminar tamaños que pisan `edType()` en Coach/Servicios y permitir reflujo de cabecera de Suplementos. Validar en Android/iOS reales al 200 % del SO antes de cerrar.
- Borrador profesional listo para revisar con el nutricionista confirmado por Marcos, sin envío ni visto bueno: `assets/ui/qa/sesion2-copy-nutricionista-2026-11-28/README.md`; respuestas pendientes en CSV.
- Sin cambios a `src`, catálogo, aprobados o decisiones de contenido. Este bloque no cierra teléfono, aval profesional, aprobación final de Marcos ni calidad de impresión.
