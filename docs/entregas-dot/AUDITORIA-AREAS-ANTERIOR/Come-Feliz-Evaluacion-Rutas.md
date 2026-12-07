# Come Feliz: evaluación de rutas, espacio y rendimiento
**4 de diciembre de 2026 · candidata `44c43d4e72f70e23031a73f609f316a9a9561557` · propuesta, no implementación**

## Resumen
El problema principal no es que haya 67 pantallas. Es que hoy varias se presentan como lugares distintos para hacer lo mismo. Además, la tarjeta «Comidas» promete el diario pero abre la calculadora de Macros. El tamaño de las tarjetas agrava el problema: obliga a desplazarse para descubrir lo importante. Recomiendo conservar el contenido y reducir las puertas de entrada.

**Alcance:** inventario de las 67 rutas de la candidata (excluye los dos archivos técnicos de layout), revisión estática de navegación, componentes y consultas. Se contrastó con el arranque previamente observado en el ZTE y capturas web de la candidata anterior en las zonas equivalentes. No se usaron datos reales, no se interrumpió el ZTE, y no se midieron tiempos en Android ni facilidad con usuarios nuevos. La tabla es una propuesta por ruta, no un resultado de ejecución física de cada ruta.

## Primer rediseño que recomiendo
- **Inicio:** con perfil, «Tu día» es la primera acción (diario); luego «Registrar comida» y «Entrenar». «Macros» continúa como una calculadora separada. Con invitado, dejar ver Macros Simple y proponer una vista no privada de Planes; pedir datos solo cuando la acción los necesite. Si se abre una vista previa de ejercicios, debe ser pública y no montar historial ni rutinas.
- **Entrenar:** «Mis rutinas», «Explorar ejercicios» y «Registrar entrenamiento» como acciones reconocibles. El mapa HD se ve desde Explorar y conserva su lista accesible. Agenda y Comparar récords, solo Avanzado. Una biblioteca propia de entrada; no convertir Progreso en una segunda portada de entrenamiento.
- **Planes y Coach:** Planes explica y vende; Coach acompaña. «Mi plan» es el mismo destino, no otra oferta. «Chequeo al coach» y «Revisión semanal» no son lo mismo: el primero se envía; la segunda es privada y va en Progreso. No ofrecer pagos o chat como activos si están deshabilitados.
- **Entrar y salir:** conservar «5 + Más» y «Registrar» mientras no se apruebe un cambio visual. Atrás recupera pantalla, fecha, filtros y posición cuando aplique; Inicio vuelve siempre al único Inicio. Una tarea iniciada desde una notificación tiene un regreso seguro, sin saltar al catálogo ni saltarse restricciones del modo Sencillo. Avisar si hay cambios sin guardar; no descartar ni duplicar.

### Recorridos para validar
| Intención | Hoy: punto de fricción | Propuesta y criterio |
| --- | --- | --- |
| Ver mis comidas | «Comidas» abre Macros; «Tu día» es otra entrada | Inicio → Tu día en 1 toque; Macros se llama Macros. |
| Anotar comida | Captura y diario aparecen como áreas distintas | Registrar → un buscador; foto/voz/escáner/plato secundarios. Al guardar, Hoy en la fecha elegida y Deshacer. Probar 6 guardados. |
| Empezar rutina | Varias tarjetas y accesos desde Entrenar, Progreso y la guía | Entrenar → Mis rutinas → Empezar (máximo 3 toques desde Inicio); la próxima rutina puede quedar a 2 si existe, sin inventar una. Finalizar → resumen → Mis rutinas. |
| Crear o editar | «Nueva rutina» se encuentra debajo de la lista; demasiadas tarjetas abiertas en el editor | Acción arriba; editar una fila a la vez, menú para duplicar/eliminar, confirmación al borrar. Mantener propiedad de rutinas y series. |
| Ver ejecución | Normalmente requiere decidir entre mapa, biblioteca o entrenamiento | Explorar → buscar o mapa → ficha. En una rutina, «Ver técnica» abre esa misma ficha y vuelve a la serie sin perder posición. |
| Enviar chequeo | Fecha, privacidad, peso y preguntas compiten visualmente; salida puede forzar Chat | Coach → Enviar chequeo; sentirse 1–5, una fila peso opcional, preguntas compactas y quién recibe antes de enviar. Regreso al origen correcto. |
| Ver planes como invitado | El ingreso al área manda al formulario | Mostrar catálogo público seguro; perfil y elegibilidad al elegir una acción que realmente los necesita. |
| Volver o cambiar de área | Barra visible en unas portadas, no en otras; se repiten entradas | Un solo Inicio y Atrás consistente por tarea. Probar botón Android, gesto, enlaces directos y teclado sin perder borrador. |

## Densidad en el ZTE
No reduciría toda la letra. Primero reduciría: títulos de marca repetidos, explicaciones duplicadas, marcos, rellenos, altura de fotos de cabecera y separación entre bloques. En Entrenar, como punto de partida, pasar separaciones de 22 a 14 dp y tarjetas de 76 a 60–64 dp donde el contenido lo permita. En una rutina activa: una fila de progreso + ejercicio, una franja pequeña de descanso y el registro de series a mano; la ficha técnica y los videos quedan a un toque. En el editor, una fila de 8–12 dp de padding con un solo ejercicio expandido. Mantener controles de al menos 48 dp y objetivo de 52 en botones principales; conservar cuerpo legible, contraste AA, etiquetas completas y ajuste de texto. A 320/360/390 dp, claro/oscuro, texto grande y teclado: controles en una columna si no caben, sin tapar la zona gestual. La letra de títulos o metadatos se ajusta solo tras comparar la misma pantalla en ZTE y laptop. No programar cambios de barra a partir de este informe.

## Rendimiento: qué medir y qué no asumir
1. **Cronómetro.** La rutina normal guarda una hora de inicio y calcula el tiempo del resumen; en ese código no hay un reloj periódico. La guía sí actualiza cada 250 ms durante el descanso. Probar que bajar a un refresco visible por segundo no altera el tiempo real: basar todo en la hora de fin, detener los refrescos al salir o al pasar al fondo, recalcular al volver y actualizar solo el control del reloj. También probar pausa, 0, volver del bloqueo, y no medir el cronómetro de ayuno como si fuera el mismo. No hay evidencia de que el cronómetro sea por sí solo la causa de la lentitud.
2. **Chequeo semanal.** El código obtiene los días históricos y después reduce a siete. Probar consulta acotada al intervalo, con fechas y zona horaria equivalentes, usando perfiles ficticios con pocos y muchos datos. Mantener rachas y otros usos del ayudante: no cambiar la consulta compartida sin pruebas.
3. **Apertura y fluidez.** Separar arranque frío y caliente, apertura/migración local y navegación. Medir 10 recorridos por tipo en ZTE sobre misma candidata y datos, comparar mediana y rango, y reportar primer contenido visible, primer toque útil, abrir/terminar rutina, mostrar/enviar chequeo con transporte simulado y abrir ficha/mapa. Comparar antes/después con compilaciones equivalentes; no usar Metro como medida de un APK final. No sacrificar precisión ni funcionamiento sin conexión.
4. **Espacio instalado.** El repositorio guarda ~1,19 GiB de archivos en assets, incluidos materiales editoriales y evidencias. La exportación de desarrollo de `44c43d4e` en PC produjo ~151 MB (incluye recursos, 12,1 MB de código Hermes); no es el tamaño de descarga, RAM o instalación del APK. Medir el APK/AAB final por separado, retirar evidencias y bocetos del paquete, cargar imágenes pequeñas en listas y HD en fichas, video solo a solicitud, conservar versión local adecuada y operación sin internet. No borrar los originales ni bajar la calidad de los medios aprobados.

## Orden de ejecución propuesto
1. Maquetas comparables de **Inicio, Entrenar, rutina activa y Chequeo**. Validar con 3–5 personas nuevas usando tareas, sin indicar en qué menú están. Criterio: encuentran dónde empezar, vuelven al origen y no confunden registrar comida, editar series y enviar chequeo.
2. Ajustar enlaces y textos duplicados sin romper deep links, modo Sencillo, barra vigente ni datos. Probar 320/360/390, tema claro y oscuro, texto grande, teclado, ES/EN y lector de pantalla. Registrar toques, pantallas y fallos.
3. Optimizar descanso y consulta del chequeo, revisar el peso del paquete y repetir las mediciones sobre la candidata resultante. El diseño no implica publicar.

## Inventario de rutas (67)
**Mantener** conserva un destino central. **Contextual/Secundario/Avanzado** retira exposición sobrante, no contenido. **Unir entradas** deja una puerta visible y conserva compatibilidad de rutas mientras se valida el traslado.

### Inicio y diario (22)
| Ruta | Decisión | Cambio propuesto |
| --- | --- | --- |
| `/` | Mantener | Único Inicio; darle prioridad a Tu día, Entrenar y Registrar comida. Una puerta Macros separada, no una tarjeta «Comidas» que lleve a la calculadora. |
| `/today` | Mantener | Diario y resumen; abre desde Tu día. Conservar fecha elegida, acceso a Registrar y Deshacer. |
| `/log` | Mantener | Registrar comida con acceso rápido al buscador; dejar escáner, plato, foto y voz como métodos secundarios. |
| `/add` | Unir entradas | Un solo buscador reutilizado por Registrar y sugerencias; volver sin borrar selección ni consulta. |
| `/food` | Mantener | Detalle de alimento; guardar vuelve al diario y fecha de origen. |
| `/meal` | Mantener | Detalle de comida dentro de Hoy; Atrás recupera fecha y posición. |
| `/plate` | Secundario | Armado de plato dentro de Registrar; guardar vuelve a Hoy. |
| `/photo` | Secundario | Método foto explícito, no permiso ni cámara hasta solicitarlo. Revisar resultado y guardar en Hoy. |
| `/voice` | Secundario | Método voz explícito, no permisos hasta tocar. Revisar resultado y guardar en Hoy. |
| `/scan` | Secundario | Escáner en «Otros métodos»; si no encuentra, abrir búsqueda o alimento propio. |
| `/copy-meal` | Contextual | Acción en Hoy o una comida; no otro menú de entrada. |
| `/saved-meals` | Contextual | Favoritos/Guardadas dentro de Registrar y del diario; mantiene acceso, no otra área. |
| `/save-meal` | Contextual | Guardar plantilla desde una comida, confirmar en la pantalla de origen. |
| `/my-foods` | Contextual | Biblioteca personal bajo búsqueda, no fuera del recorrido al registrar. |
| `/custom-food` | Contextual | Crear/editar desde Mis alimentos o búsqueda sin resultados. |
| `/recipe` | Contextual | Durante selección, desde el buscador; edición secundaria bajo Mis alimentos. |
| `/compare` | Avanzado contextual | Comparar alimentos desde búsqueda, distinto de Comparar récords. |
| `/pending-photos` | Contextual | Mostrar un indicador solo si hay fotos pendientes; no competir en Inicio. |
| `/what-to-eat` | Contextual | Sugerencias al registrar; conservar consulta y fecha de origen. |
| `/macros` | Mantener separado | Calculadora Simple sin cuenta y detalle Avanzado en su área. Sin anuncios de compra no habilitada. |
| `/protein-split` | Contextual | Subherramienta de objetivos de nutrición; directa desde Macros cuando proceda. |
| `/fasting` | Secundario | Herramienta opcional; al día en curso solo si la persona la activó. No mezclar su reloj con el de rutina. |


### Entrenar y rutinas (14)
| Ruta | Decisión | Cambio propuesto |
| --- | --- | --- |
| `/training` | Mantener | Portada de acción con Mis rutinas, Explorar ejercicios y registro; muestra Mapa sin depender de Avanzado. |
| `/routines` | Mantener | Mis rutinas arriba; Empezar/Editar a mano. Entregadas y propias identificadas, sin mezclar permisos. |
| `/routine-edit` | Compactar | Filas de ejercicios, una expandida al editar, acción añadir visible. Volver a lista; advertir cambios sin guardar. |
| `/routine-run` | Compactar | Ejercicio actual, serie y descanso corto. Abrir técnica a demanda; finalizar regresa a Mis rutinas y muestra resumen. |
| `/workout-library` | Mantener | Buscador principal de ejercicios propios; acceso al mapa dentro de Explorar. |
| `/workout-map` | Mantener | Mapa de ejercicios directos más lista equivalente; conservar atlas, sin tendones y sin cargar 3D al entrar a Entrenar. |
| `/workout-exercise` | Mantener | Ficha principal con foco en ejecución; fotos y video disponibles, cargar al abrir/reproducir según corresponda. |
| `/workout` | Unir entradas | No presentar dos bibliotecas en el menú. Preservar especialidades del visor anterior y entrada `intent: log` si sigue siendo el registrador. |
| `/exercises` | Secundario | Catálogo complementario con procedencia, detrás de Explorar cuando esté habilitado, no otra portada. |
| `/exercise` | Contextual | Ficha del catálogo complementario; no sustituir demostraciones propias por coincidencias de nombre. |
| `/records` | Mantener | Mis récords y «Series por fecha» disponibles en Sencillo; edición y eliminación mantienen control por perfil. |
| `/workout-agenda` | Solo Avanzado | No en Sencillo; enlace directo debe volver a Entrenar. Probar ambos modos. |
| `/records-compare` | Solo Avanzado | Nombre explícito «Comparar récords»; enlace desde Récords; sin acceso en Sencillo. |
| `/workout-tools` | Solo Avanzado | Agrupar extras sin llevar otra vez a las mismas pantallas anunciadas en la portada. |


### Planes y Coach (14)
| Ruta | Decisión | Cambio propuesto |
| --- | --- | --- |
| `/plans` | Mantener | Una sola oferta comercial. Proponer vista pública de muestra sin formulario y sin datos privados; pedir perfil al contratar o recibir. |
| `/plan-product` | Contextual | Detalle de oferta con CTA coherente y regreso a Planes; no simular cobro donde no existe. |
| `/plan-eligibility` | Contextual | Solo tras elegir el plan que lo exige; no al explorar el catálogo. |
| `/intake` | Contextual | Formulario cuando ya se eligió un servicio y se explica qué se pide; conservar borrador. |
| `/my-plan` | Mantener | Destino único de contenido entregado; acceso desde Planes y Coach solo cuando corresponda. |
| `/guide` | Contextual | Plan activo y guía de ejecución; descanso ligero, no otro inicio de ventas. |
| `/premium` | Unir entradas | Comparación comercial de beneficios bajo Planes. Mantener enlace histórico; no mostrarlo como otro catálogo. |
| `/redeem` | Secundario | Canjear código en Planes si está habilitado; no repetirlo por estado en Coach. |
| `/coach` | Mantener | Portada de seguimiento, «Enviar chequeo», mensajes y Mi plan si existen; no repetir venta. |
| `/chat` | Contextual | Mensajes del seguimiento si el estado permite acceso. Si no, indicar por qué, no un botón inerte. |
| `/checkin` | Compactar | Enviar chequeo al coach. Entrada desde Coach y atajo de Chat si está habilitado; volver a origen sin rebote y confirmar envío. |
| `/coach-send` | Contextual | Envío o canal externo explícito; no abrirlo automáticamente ni confundirlo con chat interno. |
| `/supplements` | Secundario | Una entrada de biblioteca de suplementos, no debajo de métricas ni repetida con Planes. |
| `/supplement` | Contextual | Ficha desde la biblioteca. Mantener lecturas y fuentes; no convertirla en ruta comercial por defecto. |


### Progreso, perfil y herramientas (17)
| Ruta | Decisión | Cambio propuesto |
| --- | --- | --- |
| `/progress` | Mantener en Más | Un solo resumen de evolución; mover accesos duplicados de entrenamiento o biblioteca a sus áreas, no eliminar datos. |
| `/weekly-review` | Contextual | Revisión semanal propia en Progreso, distinta de enviar chequeo al coach. |
| `/goals` | Contextual | Metas desde Progreso; Ajustes puede enlazar al mismo destino sin duplicar editor. |
| `/weight` | Contextual | Acción de peso dentro de Progreso/Hoy cuando corresponda; sin formulario de perfil repetido. |
| `/measurements` | Contextual | Medidas dentro de Progreso. |
| `/progress-photos` | Contextual | Fotos de progreso dentro de Progreso y detrás de controles privados. |
| `/month` | Secundario | Vista mensual accesible desde Progreso. |
| `/consistency` | Secundario | Constancia y rachas detrás de Progreso; no otra portada. |
| `/habits` | Secundario | Hábitos en Progreso; conservar opciones existentes. |
| `/wins` | Secundario | Logros en Progreso; mostrar solo avisos útiles, no más pasos para registrar. |
| `/share` | Contextual | Compartir cuando se invoca y con vista previa; conservar selección de datos y ocultar cifras si se eligió. |
| `/settings` | Mantener en Más | Agrupar Cuenta, Preferencias, Privacidad y Ayuda. No reactivar respaldo global, ni duplicar Perfil/Privacidad/Diagnósticos. |
| `/profile` | Contextual | Un editor único bajo Cuenta, solo con perfil. |
| `/reminders` | Contextual | Recordatorios en Ajustes; acceso contextual solo si se pide programar uno. |
| `/privacy-info` | Mantener accesible | Un acceso claro en Ajustes y enlaces contextuales donde se entregan datos. |
| `/diagnostics` | Secundario | Ayuda técnica. Mantener pruebas aisladas sin lecturas globales de datos personales. |
| `/onboarding` | Separar | No es un segundo Inicio. Solo cuando la acción necesite perfil; cancelar devuelve al origen sin perder contexto. |

## Evidencia técnica principal
`src/app/index.tsx`, `src/lib/navigation.ts`, `src/lib/bottomTabs.ts`, `src/app/(tabs)/_layout.tsx`, `src/app/(tabs)/training.tsx`, `src/app/routines.tsx`, `src/app/routine-edit.tsx`, `src/app/routine-run.tsx`, `src/app/checkin.tsx`, `src/app/guide.tsx`, `src/db/repo.ts` y exportación local de desarrollo para Android del 4 de diciembre. Tres revisiones independientes: navegación, densidad y rendimiento. No representan una prueba física completa ni aprobación de un diseño nuevo.


Control local posterior: 77 de 77 pruebas en siete suites de navegación, flujos, edición de series, mapa, chequeo, revisión semanal y SQLite. No acredita tiempos ni el recorrido físico en ZTE.
