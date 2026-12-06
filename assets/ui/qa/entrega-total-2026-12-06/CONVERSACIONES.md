# Conversaciones de Come Feliz

Corte de auditoría: 6 dic. 2026, hora de República Dominicana (UTC−04). **Inventario cerrado.** Se distinguen archivos entregados, duplicados verificables, trabajo no producido y materiales que se mantienen en su origen por privacidad o derechos. Este archivo no traslada credenciales, enlaces privados, insumos personales ni temas ajenos. La aprobación de una pieza antigua no se extiende a lotes posteriores.

## Chat principal de Come Feliz

**Última actividad pertinente:** 6 dic. 2026, 08:00 RD (seguimiento interno). Este es un chat mixto; aquí solo se inventaría Come Feliz. Se pidió auditar e integrar sobre la app existente, simplificar Inicio, el mapa, fichas, macros, Biblioteca y el entrenamiento, y probar antes del despliegue. Se contrastaron paquetes, se verificaron flujos en QA y se separaron las pruebas físicas de las simuladas. La integración y la decisión de publicación quedaron a cargo de Claude.

**Decisiones de Marcos, literales y por alcance:**
- 2 dic., 14:40 RD: «Deja «5 + Más» y «Registrar» como están.» La misma intervención pidió usar la rama de Claude como base.
- 2 dic., 21:50 RD: «Está casi listo, pero la pantalla Hoy quedó sin acceso y al guardar una comida se vuelve al Inicio.»
- 2 dic., 22:05 RD: «Enséñame primero 3 ejercicios de muestra.»
- 3 dic., 00:29 RD: «Haz los dos mapas, de frente y de espalda, en lámina de anatomía sin short y en alta calidad, para que sirvan a la vez para SW-1 y SW-15. Antes de seguir, enséñamelos para que los apruebe.»
- 3 dic., 00:58 RD: «Lo apruebo». Se refiere a las láminas mostradas, no a las 32 parejas candidatas.
- 3 dic., 02:18 RD: «Autorizo los suplementos, ya conseguí los permisos, ya los tengo, así que puedes publicarlo.» No cubre el PDF del recetario.
- 3 dic., 08:26 RD: «Elimina todos esos áreas, mus, tendones y todos esos músculos que no llevan ejercicio directo y no los pongas, por favor.»
- 4 dic., 10:11 RD: «La barra queda como está hasta que yo apruebe el cambio visual.»
- 4 dic., 16:29 RD: «Quiero el diseño en español e inglés.»
- 6 dic., 07:40 RD: «Sí, actualiza solo Come Feliz QA». Autorización acotada; la orden inmediatamente posterior priorizó la entrega, así que no se ejecutó en esta fase.
- 6 dic., 07:40 RD: «Desde hoy Claude dirige el trabajo de Come Feliz. Tú fabricas y él decide e integra.» Y: «No gastes créditos de Higgsfield ni de ningún servicio sin mi «sí» para esa tanda.» Revoca el permiso general nocturno.
- 6 dic., 07:59 RD: «Escribe «Entrega total lista» solo cuando el manifiesto y `CONVERSACIONES.md` estén completos.»
- 6 dic., 08:00 RD: «auto recuerdate hacer todo esto cada 30 minutos hasta que termines, si tienes inconvenientes avisame». Seguimiento interno, no informes periódicos.

**Piezas:** los binarios/expedientes de cada frente se cruzan con sus secciones y con [el manifiesto](MANIFIESTO.md), no se contabilizan dos veces. QA anterior: el mapa abrió, el descanso y +15/Saltar funcionaron y después de borrar una serie ficticia seguía 1/3. Se retiraron serie y rutina ficticias. Guardar/Deshacer del desayuno ficticio devolvió al diario y quedó vacío al relanzar. Candidata técnica de cinco frentes `ae7434a7808bb7c0bd84483585a491df986db419`: 113 pruebas focales; la compilación posterior no se declara verificada.

**Pendiente:** aprobación de Claudia/Claude para integración, prueba física de la ligera y compilación con el lector PDF. Datos de otros temas, cuentas, referencias de clientes e identidad del dispositivo se omitieron de este chat mixto. Los temas ajenos se excluyeron.

## Sala de coordinación Claude–Dot en GitHub

**Última actividad revisada:** 6 dic. 2026 (orden y añadido). Es el documento de traspaso que dirige Claude; registra bases, correcciones, paquetes y veredictos. La orden de entrega sale de `496cd038a6dbdf548a51a935e35f9df3dd9f0287`. El candidato más reciente que Claude publica define la base para trabajo futuro; no se reescribieron las bases de los artefactos históricos.

**Piezas ya en GitHub:** `docs/SALA_CLAUDE_CHATGPT.md` en las ramas de Claude y Dot; `assets/ui/qa/handoff-claude-2026-12-04/integ-hoy-sw15-4da9b73b.bundle` (sobre `5f317d63`; SHA-256 `a62508151777af37ee470b37285acf9368dde5674bbf889ae2f7fc683e51ba74`) y su LEEME. La entrega no sustituye esa cadena. No se repite el registro de sala ni enlaces privados de auditoría.

**Decisión:** la asignación, selección e integración quedan a Claude, como pidió Marcos el 6 dic. a las 07:40 RD. **Pendiente:** última revisión cruzada de los candidatos retenidos y pruebas de integración; no se publicó ninguna app.

## Rastreo de proyectos e hilos

Se paginó el registro de conversaciones Dot (11 IDs distintos adjuntos, incluida una aparición archivada), la búsqueda por «Come Feliz» (14 resultados de conversación distintos; las coincidencias ajenas no cuentan), y las 11 páginas superiores accesibles (6 relevantes, reseñadas abajo). No se halló un Space separado con ese nombre. Estudio de diseño se verificó mediante su ID ya conocido. La ausencia de resultados no confirma que un hilo histórico nunca existiera; El ID que compartió Marcos permitió revisar completo el hilo 2/6; se comprobó que es el mismo hilo que se siguió como punto 9. Una alusión de «Come Feliz» en otro tema no se tomó como trabajo del proyecto.

## 1/6 Inicio · Inicio/Hoy, arranque y navegación
**Conversación:** 01–06 dic 2026, hora RD (150 ítems del historial). **Pedido y trabajo:** Inicio único para invitado, botones por área, regreso a Hoy en fecha seleccionada y Deshacer que persista en SQLite. Se preparó maqueta web, un candidato Expo y fixes aislados de arranque SQLite, escala sin remontar rutas, armazón/guest y selector obsoleto. Se corrigió Deshacer exacto y transaccional sobre `f7e8b102 → 7e329787`; D2 lo conserva en los cinco archivos y pasó 22 pruebas focales, TypeScript y lint. En el ZTE, el QA `7e329787` abrió Hoy, guardó un registro ficticio, lo deshizo y conservó Hoy vacío después de reabrir. Esto no acredita la candidata posterior ni los dos flujos completos en otra fecha/perfil.

- **Piezas:** `come-feliz-inicio-nav-prototype.zip` (original SHA-256 `4dd0e68b0359fcfd0d2d96389fb30c6292718fd141e4048fa8ed737499471bd0`, referencia `8ff802b1`), en la copia saneada [prototipo Inicio](conversaciones/anexos/inicio/prototipo-inicio-y-navegacion-saneado.zip). `Come-Feliz-candidato-Inicio-Expo.zip` (original `61ada5dc53b2fc1706aef9d9e5547d601525e67157fa9eee0e06c9710aa316d371`, base canónica `4489c6a6d9a07b5003b9120690c7854a0d5e2acf`), en [candidato y documentos](conversaciones/anexos/inicio/candidato-inicio-expo-delta-sin-contexto.zip): contrato de rutas, aceptación, preimágenes, README y delta de las preimágenes aisladas `38a243a2 → 22f7e584` sin líneas de contexto identificables. No es el ZIP original ni un parche probado de nuevo.
- **Código Windows:** `d672defc` (arranque), `95bb35d1` (escala), `d2714bd8` (armazón), `aa5c53d0` (acceso Macros invitado), `7a57de87` (montaje de barra) y `7f74bccb` (retira selector obsoleto). Esas puntas de trabajo no están todas publicadas como commits independientes. El bundle puente de Chat conserva `7a57de87` exacto y equivalentes por `patch-id` estable de `d672defc → cb152abe`, `95bb35d1 → 6f288138`, `d2714bd8 → e00e8d1c` y `aa5c53d0 → 76bbc7c8`. El delta aislado `7f74bccb` se coteja por separado con el bloque de código de la entrega; no se superponen variantes visuales a la barra actual. Alternativas de Deshacer `37e6c703` y `7faa8184` ya existen en GitHub. La ruta canónica `7e329787 → … → d2b2a694` se recupera del [bundle Windows](codigo/windows-candidatas-desde-3eabb114.bundle). `app-release.apk` del primer QA y su `BUILD-STATUS.txt` se inventarían con 12 ZTE; APK `3524a977c2d0aebd7666c7e2d772724a488a708c2510bf476e0972dc268045b5`, 273 879 351 bytes, no en el árbol Git.
- **Decisiones textuales verificadas en la sala principal (no en el hilo):** 02 dic, 08:47, «comienza con arranque y navegacion». 02 dic, 21:50, «Claude revisó el paquete 3e18fbd0. Está casi listo, pero la pantalla Hoy quedó sin acceso y al guardar una comida se vuelve al Inicio. Lee la nota en la sala, arregla los 2 puntos bloqueantes y mándame el paquete nuevo.» 04 dic, 10:11, «La barra queda como está hasta que yo apruebe el cambio visual.»
- **Pendiente / privacidad:** pruebas físicas adicionales de fecha anterior en la candidata posterior, comparación y decisión de integración por Claude. Los originales de las maquetas contienen un nombre en ejemplos, notas o contexto de parche; se conserva la huella pero no se republican esos bytes.

## 2/6 Inventario visual y ZTE · también referido como «punto 9 / Inventario y fotos»

**Período:** 1 dic. 2026, 23:44 a 5 dic., 20:53 RD. Se revisaron 334 ítems únicos, sin truncamientos y hasta el fin del historial, a partir del identificador suministrado por Marcos. El mismo hilo contiene «Sección 9 continuada» y el resultado H4 visible en la captura. Se contabiliza una sola conversación.

**Qué se pidió y qué se hizo:** inventariar medios por ID, atender la percepción de tamaño en el ZTE antes de rediseñar y preparar sustituciones exactas sin regenerar fotos aprobadas. Se separaron 60 IDs propios (120 poses semánticas, 116 huellas únicas), 54 fichas propias con foto en el flujo .dev y 609 fichas/1.082 slots RepDB fuera de tienda. No se confunde el recuento histórico de 673 entradas con ese corte. Se produjo el cruce de 33 fichas, el piloto de preproducción de 3 y el lote A de 15 IDs sin generar. El #74 quedó retenido por no poder verificar la mecánica y el #33 por simetría no verificable. No son aprobaciones clínicas o de publicación.

**Pruebas exactas:** el primer .dev quedó blanco pese a Metro activo en el snapshot `98c403294d82156df99f3db8eea5f4c4e20654ee`; no se atribuyó a un fallo de la app. En el ZTE, `e21e426f36118acbcc221c815eb047c64a6efc4a` conservó la rutina ficticia, reprodujo video propio y abrió un borrador de Biblioteca, pero no tenía barra global «5 + Más». El correctivo `7a57de87523e1c5b1d46a7416a15702c323db7dc` sí pasó navegación, etiquetas, «Más», escala grande y gesto Android en la .dev. No se verificaron TalkBack, iOS, compras, backend o producción. H4 fue incrementado sobre `f0a23a65` y probado además en Windows con base `0373cc12d0a5437ebc1e3199a179fcdaab006d02`, head `0711eba9a32b4586d9b8ccab0114435bb7bf89ae`, árbol `2219559a744b67a92798314e6d5e49070b582d35`; 9/9 y 84/84, sin fusión, APK ni nueva prueba ZTE de H4.

**Piezas trasladadas:** el parche H4 en `conversaciones/anexos/inventario-visual/`, más dos cruces (MD/CSV), dos fichas de preproducción (MD/CSV), la plancha de 320 px, ZIP A original, paquetes saneados de auditoría y de H4, documentación saneada de Gemini y huella del ZIP original de auditoría. Ya estaban archivados los 67 PNG de SW-15 con índices, los dos manifiestos de integración, el ZIP de dos pares y el H4 alternativo de la nube. Véanse rutas y SHA-256 en MANIFIESTO.md.

**Piezas identificadas fuera de la rama:** el ZIP de pose 720p guarda fotogramas que incluyen referencias de identidad personal; se conservó en su origen, sin republicarlos. El paquete bruto Gemini contiene medios de referencia y retomas retenidas; se extrajo documentación, no se considera una nueva votación o aprobación de Gemini. El ZIP bruto del 2 dic. contiene evidencia nativa del dispositivo y datos de identificación; se entregó el anexo técnico saneado, no reportes del dispositivo. El ZIP `Come-Feliz-Remo-Aire-Propuesta-Privada-2026-12-05.zip` se recuperó en Windows (1.160.093 bytes, SHA-256 `a021b724e694b413ed971eb38fa224e7994b6a86d20b3609137c2d770ee02d90`). Se subió [solo la documentación saneada de Remo al Aire](media/remo-aire/remo-aire-2026-12-05-evidencia-saneada.zip); el original incluye una ruta personal y dos fotogramas con rostro identificable sin autorización de redistribución verificada, y no se copió. Se recuperaron y cotejaron seis archivos históricos de Windows: [qa-zte-e21e426f-informe-saneado.md](conversaciones/anexos/inventario-visual/qa-zte-e21e426f-informe-saneado.md), [qa-zte-e21e426f-matriz.csv](conversaciones/anexos/inventario-visual/qa-zte-e21e426f-matriz.csv), [qa-zte-7a57de87-informe-saneado.md](conversaciones/anexos/inventario-visual/qa-zte-7a57de87-informe-saneado.md), [qa-zte-7a57de87-matriz.csv](conversaciones/anexos/inventario-visual/qa-zte-7a57de87-matriz.csv), [seccion9-inventario-fotos-pase-1-saneado.md](conversaciones/anexos/inventario-visual/seccion9-inventario-fotos-pase-1-saneado.md), [seccion9-abdominal-74-evidencia-saneada.csv](conversaciones/anexos/inventario-visual/seccion9-abdominal-74-evidencia-saneada.csv). Las dos matrices conservan sus bytes originales; los otros cuatro anexos están saneados. Del pase #74 se conservaron también los dos scripts, la cronología y huellas de sus cinco fotogramas y el índice de huellas del expediente, bajo `conversaciones/anexos/inventario-visual/abdominal-74/`. Las imágenes comparativas y los fotogramas con rostros no se redistribuyen sin autorización de esos originales; sus huellas públicas en la rama no incluyen las imágenes. Las capturas o medios de referencia citados por los informes no se consideran trasladados sin su propia verificación. No se copiaron números de serie, usuarios ni rutas personales.

**Decisiones de Marcos en el chat principal, 3 dic., 00:21 RD:** «Autorizo las 3 fotos», solo las tres muestras. **No hay cita directa nueva atribuible dentro de 2/6:** las consignas de ese hilo llegaron como delegaciones, no mensajes directos de Marcos. No se confunde un informe de otra IA con aprobación del usuario.

**Pendiente:** cotejo de los archivos locales identificados, dictamen por ficha, final hack, revisión técnica/biomecánica y prueba ZTE de los cambios que Claude decida integrar.


## 02 Entrenar Sencillo · Mis récords y mapa
**Conversación:** 04–06 dic 2026, hora RD (73 ítems). **Pedido y trabajo:** editar series en Sencillo independientemente de Comparar, exponer Mapa a través de Explorar, revisar Mis récords y respetar barra/Registrar. El ZTE con QA `7e329787` sí abrió fichas y volvió conservando zona; se comprobaron Pectoral (5) y Dorsal ancho (2), edición y Mis récords. Se aisló el anuncio doble de resultados y se hizo que «Isquiotibiales/Hamstrings» se muestre íntegro en pantallas angostas; la cadena fuente pasó 48/48 pruebas, incluidas ES/EN y simulaciones de 320/360/390 px.

- **Piezas:** `entrenar-light.jpg` y `entrenar-dark.jpg`, originales exactos ya en `assets/ui/qa/higgsfield-fotos-2026-11-29/` de base88 (SHA-256 respectivos `77c2206afca2823203a03c52772a09213d6018662f043fc0d0a67d52e400d9c8` y `0667d0944603fb81cfd73cb56605356ddb39ea66d5c65f392e7e4ff427a89bd6`). Son recortes web históricos, no capturas nativas. `sw15-isquiotibiales-7f41ffe9.zip` (SHA-256 `28de7c67ccfab16269e841aae43470f3af593f3db66ecc22e82fd66e8d9c2b30`), y `d2-h4-talkback-05d094c5.zip` (`0bbcd97ef1c7a633ebfba2270b91a575e97ed3d99b8e24e20eb407690700a1c9`), evidencias históricas, no binarios desplegables. Su fuente está en el [bundle Windows](codigo/windows-candidatas-desde-3eabb114.bundle): `d2b2a694 → 79a06213 → 05d094c5 → 7f41ffe9`; también se portó a candidata `ae7434a7` en `2e896dea` y `21482eb3`. `sw15-talkback-1216fe35.zip` (`e5608e63ee21879258d27696e3bc1bc647ba10c2a0dd39c20cb12b1d4d4c08bc`) quedó en Biblioteca privada; usa otra implementación y no se aplica tal cual a D2. El parche legado exacto y los informes H4/rótulo, algunos saneados con las rutas de usuario omitidas, se agrupan en [anexo de evidencias SW-15](conversaciones/anexos/entrenar/sw15-evidencias-y-talkback-legacy-saneado.zip); no duplica los parches actuales ya conservados por el bundle.
- **Decisiones textuales verificadas en la sala principal:** 03 dic, 08:26, «Elimina todos esos áreas, mus, tendones y todos esos músculos que no llevan ejercicio directo y no los pongas, por favor.» 04 dic, 10:11, «Corrige en Entrenar: (A) que editar series funcione también en modo Sencillo y (B) que el mapa aparezca en Sencillo. La barra queda como está hasta que yo apruebe el cambio visual. Enséñame capturas de la barra, de Entrenar Sencillo, de Mis récords y del mapa.» 04 dic, 16:29, «Quiero todo esos detalles musculares, cada uno con una opción. Y comenzamos de cinco a veinte ejercicios por opción. No importa que los ejercicios se repitan. Comienza a elaborarlo. Quiero el diseño en español e inglés.»
- **Pendiente / privacidad:** anuncio único/foco con TalkBack físico y rótulo corregido en la APK exacta; el QA físico anterior no prueba esos cambios. Se excluyen las cuatro planchas `visual-1.jpg` a `visual-4.jpg`: vistas mixtas con nombre/iniciales o con diario/constancia; no copiar esos datos. Sí se conservaron los dos recortes de Entrenar sin datos ni iniciales ya versionados.

## 03 Rutina activa y Chequeo
**Conversación:** 04–06 dic 2026, hora RD (68 ítems). **Pedido y trabajo:** menor densidad y recorrido claro sin sacrificar reloj, descanso, controles o letra accesible; comprobar contador tras borrar. En QA físico `7e329787` se comprobó descanso, sumar 15 s y saltar, y se reprodujo el contador obsoleto `1/3` tras borrar; se limpiaron los datos de prueba. La corrección persistida `67968858` dio 7/7 y conservó el reloj; D2 contiene el equivalente y la densidad `24 → 16 dp` bajo 360 vía `0373cc12` (variante `ce4df892` equivalente), con controles de al menos 48 dp. La candidata `ae7434a7` registró 113/113, sin cierre de compilación en ese hilo.

- **Piezas:** [parche exploratorio + preimágenes](conversaciones/anexos/rutina/routine-counter-fix-f0a23a65.zip), base `f0a23a65`, no candidato del APK; [matriz 320/360/390](conversaciones/anexos/rutina/RUTINA_COMPACTA_MATRIZ_320_360_390.md), [guion de rendimiento](conversaciones/anexos/rutina/RENDIMIENTO_VERSION_PRUEBA.md) y [CSV de resultados](conversaciones/anexos/rutina/RENDIMIENTO_RESULTADOS.csv), plantilla sin mediciones físicas. `Come-Feliz-Contador-67968858-private.zip` (SHA-256 `317270a650b26c0615bd28902a4e2467c38c4aa414ecf3e16988a4b74398fad1`) existe en Biblioteca; su código original ya quedó en el [bundle Windows](codigo/windows-candidatas-desde-3eabb114.bundle), con las variantes compactas y D2. Los nombres de bundle mencionados como requisito en intentos previos no eran archivos creados. Los logs de la compilación de la candidata pertenecen al frente de APK/ZTE, no son un APK nuevo.
- **Decisión textual verificada en la sala principal:** 04 dic, 12:34, «La rutina más pequeña, la letra más pequeña, el espacio más pequeño para que sea más grande. O sea que ocupe menos espacio las áreas.» «Necesito que sea más friendly sin perder la calidad de todo lo que tenemos dentro, por favor».
- **Pendiente / privacidad:** en APK candidata, borrar y ver `1/3 → 0/3` sin salir ni alterar reloj, Chequeo con dos perfiles y medición física de tiempos; no convertir la matriz en resultados. El ZIP original de Biblioteca conserva una dirección de autor en cabecera Git que no se replica como ZIP; el código equivalente y los SHA de referencia sí constan. No se incluyen datos de diario, peso ni perfiles reales.

## Macros · Sencillo y Avanzado (archivada)
**Conversación:** 01–06 dic 2026, hora RD (90 ítems). **Pedido y trabajo:** abrir Macros gratis desde Inicio sin cuenta, separar Avanzado, soportar ES/EN y unidades. Se hizo prototipo web y candidato didáctico Expo, luego Simple invitado con cálculo real `2f244c73`; el recorrido se comprobó en Web y Sencillo ES/EN y kg/lb en QA del ZTE. Avanzado de la APK previa fue visible como pantalla, pero siguió bloqueado para la identidad probada. El permiso sintético en `d2b2a694 → 89e21bd7` pasó 18/18 y se integró en `a28fcb64` de candidata `ae7434a7`: solo QA local sin API/claves/tienda, no compra ni permiso real.

- **Piezas:** [prototipo Web y candidato RN](conversaciones/anexos/macros/prototipo-y-candidato-macros-saneado.zip): 10 archivos web, guía saneada compartida por ambos y 9 archivos nativos del candidato `Come-Feliz-candidato-Macros-Expo.zip` (original SHA-256 `28b1302dc7b59acac31de24e85f8ad52470aeb75498c9b8fe322ac7dcd656d1e`). Entrega histórica, no aplicación instalable. El commit de Simple invitado `2f244c73`, sobre `6f288138`, se conserva por `patch-id` equivalente en `a675dfbf` del bundle puente de Chat. Avanzado QA se conserva en el [bundle Windows](codigo/windows-candidatas-desde-3eabb114.bundle) por `a28fcb64`. También se extrajo el [diff exacto de la prueba de flujo](conversaciones/anexos/macros/prueba-macros-flujo-7e329787.patch), +29 líneas de `MacrosScreen.test.tsx` sobre `7e329787`; no era código de producción ni se hicieron nuevas pruebas al transferirlo.
- **Decisiones textuales verificadas en la sala principal:** 01 dic, 23:35, «La página principal debe tener los macros como una opción separada al que no quiera utilizarlo. Simplemente use los macros, la versión simple, la avanzada. Igual dos, tres versiones y que alguna de ellas cueste algo, se pague por Pay y Google Pay.» 04 dic, 10:11, «Se meten Agenda/Comparar, Macros ES/EN y quitar «Al abrir la app».» 06 dic, 07:40, «Sí, actualiza solo Come Feliz QA».
- **Pendiente / privacidad:** Avanzado sintético completo en APK nueva/ZTE; derechos, nivel comercial y compra/restauración no probados. Un nombre en la guía de origen se retiró en la copia marcada. No se incluyen claves, perfiles ni recibos.

## 5/6 Ejercicios y Mis rutinas · perfiles y respaldos

**Última actividad:** 6 dic. 2026 RD; 303 ítems recuperados hasta el final del historial. El trabajo acotó el acceso a series, rutinas y Agenda al dueño activo, mantuvo las filas históricas sin atribuir y probó A→B→A con datos ficticios. El arreglo posterior preserva todas las series locales y excluye `workout_sets` del respaldo global; no crea un respaldo autorizado de series por perfil. La copia combinada anterior mostró un timeout y una reejecución aislada, no una suite global en verde.

**Piezas:** `historicos/05-perfiles/`: paquetes `cf-routines-on-undo-28381596.zip`, `cf-personal-routine-ui-f29c0ca3.zip`, `come-feliz-routines-profile-handoff-956183d5.zip` y `come-feliz-identity-cut-d23c1946.zip`. Código más reciente en el bundle de Windows (equivalente de `b3da45c6` incluido en `ae7434a7`). Informe de cruce F7 y parches iniciales de propietario/respaldo se identificaron por separado; no se cuentan como cambios actuales. **Decisiones:** el subhilo no expuso mensajes directos de Marcos; la regla de no atribuir históricos se documenta como alcance, no como cita. **Pendiente:** respaldos autenticados por perfil, recuperación con consentimiento y prueba física. Se omitió cualquier identidad de perfil que pudiera constar en contextos de prueba.

## 4/6 Planes, Retos y Coach / Chat

**Última actividad:** 5 dic. 2026 RD; 156 ítems hasta fin de historial. Se trabajó catálogo y entrega de rutinas con restauración, y un reintento de Chat que conserva el mensaje si se pierde la confirmación. Las pruebas de Planes y Chat fueron de código/simulación; el catálogo de Planes está desactivado por defecto. `690f715f` añadió una prueba del componente real de Chat con transporte simulado.

**Piezas:** `historicos/06-planes-chat/0001-feat-reconcile-restored-plan-routine-delivery.patch`; `Come-Feliz-Restore-Delivery-Review-2026-12-05-saneado.zip` (incluye prueba y manifiesto, con una ruta personal retirada); `codigo/chat-690f715f-desde-9d9c1b3f.bundle` y sus tres parches. El parche de estados premium `0001-test-cover-premium-restore-delivery-states.patch`, el ZIP inicial `Come-Feliz-candidato-Planes-Retos-Coach-Expo.zip` y el prototipo `Come-Feliz-prototipo-catalogo-coach.zip` no se declaran transferidos sin confirmación en manifiesto. **Decisión, sala, 1 dic. 23:35 RD:** «Entonces la de los planes y retos y oferta de planes de glúteo y de dieta. Debe tener otra parte del chat» (extracto). **Pendiente:** tienda real, Android y backend de Chat; no hubo cobros ni recibos reales. Cualquier configuración de servicios queda fuera.

## 6/6 Biblioteca, suplementos y libros

**Última actividad:** 6 dic. 2026 RD; 177 ítems hasta fin. Se diseñó la Biblioteca, se verificó su ruta en QA antigua y se preparó `cc45e2f8` para un PDF ficticio con una URI de contenido y permiso temporal. El lector depende de un puente Android no incorporado todavía en ese candidato. El laboratorio separado de 13 pruebas no equivale a abrir un PDF en el teléfono.

**Piezas:** código `cc45e2f8` del bundle, `codigo/PDF-Preflight-Android.md`, dos ZIP y dos parches de `historicos/07-biblioteca-lab/` y `cf-library-zte-qa-evidencia-saneada-20261206.zip` (la captura con indicador de cuenta se excluyó; no demuestra apertura PDF). De la propuesta `162c6f84` se entregaron la [matriz](historicos/07-biblioteca-permisos/BIBLIOTECA_MATRIZ_PERMISOS_FOTOS_CATEGORIAS.md) y la [plantilla](historicos/07-biblioteca-permisos/BIBLIOTECA_MATRIZ_PERMISOS_FOTOS_CATEGORIAS.template.json) saneadas, y el [registro original del PDF pendiente](historicos/07-biblioteca-permisos/BIBLIOTECA_PDF_DOMINICANO_PENDIENTE.md). El registro no es una copia del recetario. **Decisión, sala, 3 dic. 02:18 RD:** «Autorizo los suplementos, ya conseguí los permisos, ya los tengo, así que puedes publicarlo.» Es para suplementos; no cubre el recetario. **Pendiente:** PDF original autorizado, puente nativo compatible y prueba en ZTE. No se reproducen referencias de cuentas.

## Estudio de diseño / Mapa SW-15

**Período observado:** 24 nov. (23:45)–5 dic. 2026 RD; 1.588 ítems, sin truncamiento, paginación agotada. Se trabajó identidad, maquetas móviles y mapa bilingüe; las pruebas de código verificaron rutas de 14 zonas. Se construyó matriz de 33 fichas/66 fases, separando composites antiguos de las 32 parejas candidatas posteriores. Candidatos no son aprobaciones ni reemplazos.

**Piezas:** paquete A–H en `chatgpt/paquete-unico-2026-11-30` (`8ff802b1`), másteres en `chatgpt/approved-handoff-20261129` (`11096d84`), servicios V3 `ca675289`, HTML de Sencillo/Avanzado, opciones de navegación, B7 y fallback SW-16 y fichas de huecos en ramas históricas. Un ZIP nuevo para el repositorio en esta entrega: `historicos/08-estudio/SW15-Preproduccion-B-abcae07f.zip`. Véanse el manifiesto para las 32 parejas originales y las instantáneas de matriz, correcciones y validador. **Decisiones directas verificadas:** 29 nov., 16:56 «no repitas imagenes que ya aprove.»; 1 dic., 09:37 «aprobadas todas» (maquetas previas), 12:39 «b sube a 7 destinos» y 12:41 «perfecto, procede» (maqueta B7 histórica). En sala, 3 dic. «Lo apruebo» para las dos láminas, no los 33 pares. Otras decisiones del mismo hilo: 25 nov. 22:37 «elige una zona, que se detalle mas la parte del cuerpo que se va trabajar y que las personas esten mas en forma»; 26 nov. 09:56 «Apruebo la imagen, continúa con las demás. pero no me hagas aprobar una a la vez. ponme a aprobar de cinco a diez a la vez.»; 26 nov. 19:40 «apronado las imagenes de los gluteos»; 26 nov. 19:53 «continua sin parar con los demas por favor, y estan aprobados todos» (ese lote histórico, no los 33 pares posteriores); 27 nov. 08:12 «Continua y mándale eso a Claude para que audite». **Pendiente:** prueba táctil/TalkBack, revisión de los candidatos por ficha y par final de pantorrilla en hack. Se omitió identificación de cuentas y recursos privados.

## 9. Inventario y fotos

El número 9 se utilizó para el trabajo de 2/6. El historial, medio y estados se registran una sola vez en la sección 2/6.


## 10. Videos de ejecución — inventario, dictámenes y QA

**Última actividad:** 6 dic. 2026, 06:37 RD; 135 ítems únicos, paginación completa. Se separaron los lotes de 159 originales, 16 retomas prioritarias, 48 originales (21 preliminares y 27 retenidos) y externos. V3 auditó 47 archivos y uno sin medio; V4/V5 conciliaron 36 fichas sin forzar variantes. El MP4 de marcha sentada #60 se mantiene retenido: alterna, pero el apoyo de manos no coincide con la Guía.

**Piezas:** `videos/` contiene los inventarios de 159 y 48, V2/V3/V4/V5, los cruces de 27 y de 14, el ZIP Combined y el prototipo de compresión, el piloto de marcha y su expediente, más el piloto de press plano y tres planchas comparativas. Los ZIP de perfil/medio separados están representados en Combined; V1 es una versión histórica sustituida por V2. Los paquetes locales de próximo build/patch 7e incluyen rutas personales y no se copian tal cual. Las dos anclas de rumano que muestran un rostro identificable se conservan en el expediente privado original, sin moverlas al repositorio en ausencia de confirmación específica. **Decisiones, sala:** 2 dic., 23:23 RD «Autorizo a que gastes todos los créditos necesarios para hacer todos los videos que hacen falta»; sustituido el 6 dic., 07:40 RD por «No gastes créditos de Higgsfield ni de ningún servicio sin mi «sí» para esa tanda.» No implica aceptación de pilotos. **Pendiente:** dictámenes técnicos, 27 originales retenidos, prueba ZTE e integración por ID.

## 11. Auditorías de Come Feliz

**Última actividad:** 5 dic. 2026, 11:45 RD; 79 ítems hasta fin del cursor. Se reunió una revisión defensiva de código y experiencia con 71 controles. DeepSeek recibió diez documentos saneados y devolvió un informe parcial: no tuvo todo el árbol ni ejecutó el APK. Gemini revisó posteriormente tres dípticos; #32 y #34 sin corrección crítica, #33 pendiente por simetría. No fue aprobación de Claude ni del lote R2 de ocho medios.

**Piezas:** `historicos/11-auditorias/` contiene el paquete técnico DeepSeek, el anexo de validación física y las dos partes exactas del ZIP visual R2. Uniendo las partes en orden se obtiene el ZIP original, SHA-256 `ef0e756188567556abfb9f82d158c1e6640df2a32b5ab2e8abaaeabef271d36b`. Los tres dípticos de Gemini son evidencia de revisión, no pares aprobados; se conservaron referencias en el hilo de origen sin incluir links privados de las cuentas. **Decisiones de Marcos:** 2 dic. «Lo correcto es que DeepSeek revise el código también, no solo la evidencia, para que esté más compacto todo.»; 5 dic. «Sí, enviar a DeepSeek ahora»; 5 dic. «Envíaselo a Gemini por el web». **Pendiente:** dictamen final de Claude, reproducción/QA física y revisar simetría de #33 antes de retomar. Se omitieron cualquier cuenta, enlace privado y dato técnico sensible no necesario.

## 12. Paquete de prueba y ZTE

**Última actividad del hilo:** 5 dic. 2026, 22:21 RD (6 dic. 02:21 UTC); 236 ítems con cursor agotado. La QA `4288FF81…F545F` comprobó mapa, edición aislada, récords y Macros simple, con fallos iniciales en Deshacer y descontar una serie. La QA `7e329787` pasó retest de Ayer; el chat principal hizo la prueba posterior de Hoy y reprodujo el contador. D2 exacta `d2b2a694`: 212.344.399 B y cero MP4, no se instaló ni se probó físicamente.

**Piezas:** `codigo/apk-ligera-d2-config-efectiva-saneada.zip`, `historicos/12-zte/` con dos TXT saneados de pruebas 2–4 y rutina, analizador de peso, fixture sintético e informe. Existen ZIP/prebuild de QA y cuatro capturas privadas históricas, y protocolo/resultado de Hoy–Ayer; su existencia no certifica que estén en esta rama. APK de prueba, certificado/clave privada, serial, logs/XML e identidad de cuenta se mantienen fuera. **Decisiones, sala:** 4 dic. «La barra queda como está hasta que yo apruebe el cambio visual.» 6 dic. «Sí, actualiza solo Come Feliz QA», antecede la decisión de priorizar envío a Claude sin instalar en esta fase. **Pendiente:** validar D2 o la candidata que designe Claude, TalkBack, reloj/contador, Chequeo y rendimiento en Android sin publicaciones.

## Crear imagen moderna

**Última actividad:** 30 nov. 2026 RD. Se probaron cuatro maquetas de «Tu día, de un vistazo» con un plato más realista, relieve y vista cenital. Las referencias de terceros se usaron solo para orientación. Se recuperaron las cuatro salidas originales para esta entrega.

**Piezas:** `conversaciones/work/crear-imagen-moderna/`: `01-daily-nutrition.png`, `02-3d-dashboard.png`, `03-plated-meal.png`, `04-plated-meal-ref-20.png`. Las imágenes aportadas y las 20 referencias no se copian como producción propia. **Decisión, 28 nov.:** «Toma de esa imagen el patrón a seguir y modifica el nuestro entonces.» El asistente entendió referencia 20. **Pendiente:** aprobación final, recepción del traspaso e integración.

## Describe Imagen Detallada

**Última actividad:** 24 nov. 2026 RD. Se describió la maqueta, se redactó un prompt de iluminación y textura y se produjo una imagen fotográfica editorial. **Pieza:** `conversaciones/work/describe-imagen-detallada/Photorealistic fitness meal editorial.png`; el prompt quedó en el chat. **Decisión, 24 nov.:** «@Create image haz esa imagen que te envié con más calidad y realidad en todo». **Pendiente:** aprobación e integración; la referencia recibida no se cuenta como imagen producida.

## Diseño pantalla bienvenida

**Última actividad:** 4 oct. 2026 RD. Se diseñaron cuatro pantallas para Android/iOS y se rehízo Bienvenida. Se reportaron lotes de 18, 42 y después 122 clips de 61 ejercicios con catálogo ES/EN y reproductor candidato. Cotejo: los 122 clips de los ZIP completos coinciden por SHA-256 con el inventario de GitHub, y las tres partes coinciden 31/31, 48/48 y 43/43. El ZIP de presentación contiene Bienvenida revisión 2, las cuatro láminas y el recurso Higgsfield; no es prueba física.

**Piezas:** `Come_Feliz_Android_iOS.zip`, lámina inicial galáctica, guía de estilo y cuatro instrucciones/revisiones del paquete se detallan en el manifiesto. Clips exactos preexistentes en `docs/videos-ejercicios/inventario-122.json` y `assets/come-feliz/exercises/videos/`; no duplicados. Históricos rastreados: `Come_Feliz_18_videos_app.zip`, `Come_Feliz_18_videos_completo.zip`, `Come_Feliz_integracion_Claude.zip`, `Come_Feliz_42_videos_app.zip`, `Come_Feliz_componente_y_42_videos.zip`, `Come_Feliz_61_ejercicios_122_videos.zip`, `Come_Feliz_61_ejercicios_122_videos_ES_EN.zip`, tres partes ES/EN, `Come_Feliz_ejercicio_62_BORRADORES.zip` y `Come_Feliz_ejercicio_62_maestros_y_revision.zip`; se archivaron [37 auxiliares históricos de 12 ZIP](conversaciones/work/diseno-bienvenida/Come_Feliz_Auxiliares_Historicos_Video_2026-12-06.zip) (33 archivos exactos y cuatro saneados; se evitaron 20 auxiliares ya idénticos en GitHub) y [10 másteres que documentan a Marcos como personaje](conversaciones/work/diseno-bienvenida/archivo-privado-marcos/no-publicar), tras su autorización de archivar material propio en la rama privada. No se redistribuyen imágenes de insumo ni archivos con identidades o derechos de terceros sin verificar. El #62 es RETAKE: no integrar ni publicar.

**Decisiones:** 3 oct. «No me gusta la primera página introductoria, no me gustó. Usa algún plugin para que mejores eso. Me gustó el de los retos y planes, me gustó el de reto 21 días y me gustó un día de reto también.» 4 oct. «Le envié todo eso, continúa con los demás videos.» **Pendiente:** QA física en Android/iOS y resolver #62, retenido por encuadre.

## Auditoría De Seguridad App · frente Come Feliz

**Última actividad:** 3 oct. 2026 RD. Se hicieron revisiones defensivas, hoja de ruta para Claude y revisión visual con Gemini; base `32089ac` atribuida solo a la segunda revisión. No se verificó entrega nativa ni se presupuso que correcciones comunicadas quedaron en producción.

**Piezas:** evidencia visual (propuesta Markdown, ZIP de seis pantallas estáticas, imagen final y dos renders auxiliares), según manifiesto. Los informes históricos `Come_Feliz_Auditoria_y_Plan_para_Claude.docx`, `Come_Feliz_Segunda_Auditoria_32089ac.docx`, `CLAUDE.md`, `Come_Feliz_Documento_Maestro.zip`, resolución final en MD/PDF y `AUDITORIA_RETOS_Y_PLANES_PARA_CLAUDE.md` se identifican sin replicar contenido sensible de seguridad del hilo. **Decisiones:** 30 sep. «En ese caso crea la resolución final de la doble auditoría, con todas las propuestas y puntos encontrados para enviárselas a Claude.»; 1 oct. «Dame acceso a las fotos que hiciste también para enviárselas». **Pendiente:** verificación defensiva de candidatos exactos y pruebas de Retos/Planes; sin autorización para vender o publicar desde este hilo.

## Audita este semáforo nutricional

**Última actividad:** 2 oct. 2026 RD. Se revisó el Excel de insumo `Come_Feliz_revision_semaforo.xlsx`, con inconsistencias de clasificación y trazabilidad. **Pieza:** `conversaciones/work/semaforo-nutricional/Instrucciones_Claude_Come_Feliz.docx`, instrucciones para Claude, no el Excel corregido. **Decisión, 2 oct.:** «Organízalo y dale las instrucciones a Claude». **Pendiente:** cambios en el Excel y comprobación en la app; no consta envío directo desde esa conversación.

## Auditoría completa web · solo el frente Come Feliz

**Última actividad:** 2 oct. 2026 RD. Se excluyó la auditoría inicial de otro sitio. Para Come Feliz se produjeron la guía de micronutrientes, rediseño de cinco maquetas y lotes de alimentos. El recuento histórico quedó en 93 imágenes generadas de 153 y cinco propuestas Canva por enlace, 55 pendientes según el último mensaje. Eso no prueba incorporación ni licencias.

**Piezas:** guía de micronutrientes/DOCX, paquete de rediseño ZIP y [guía original de rediseño](conversaciones/work/auditoria-web/Guia_Rediseno_Come_Feliz_Claude.docx), instrucciones de 18, 21 y 93 fotos registrados en manifiesto. Localizados históricamente: ZIP de datos de micronutrientes; lotes `Come_Feliz_18_Fotos` y `Come_Feliz_21_Fotos` para Claude y originales; `Come_Feliz_6_Originales_Pendientes.zip`, `huevo-frito.png`, `huevo-revuelto.png`, `aceite.png`; cinco ZIP `Tanda_##_Para_Claude`, once `Originales_Parte` y `Come_Feliz_Control_93_Fotos_y_60_Pendientes.zip`. El ZIP Canva con enlaces privados se omite. No se declara trasladado un lote no cotejado por huella. **Decisiones, 2 oct.:** «hazlo usando @Higgsfield» (tres fotos); «procede» (resolución 1K); «@Canva has las pendiente con @Canva». Son decisiones históricas, no autorizan gasto hoy. **Pendiente:** recuperar/cotejar archivos faltantes y probar integración; sin publicar datos de proveedores/personas.


### Cotejo de originales de alimentos

- Entregados: el ZIP de 21 PNG originales; el ZIP de 21 JPG, WebP y anexos; y los 11 ZIP de PNG originales de las 93 propuestas. Se preservaron los bytes por segmentos con SHA-256 propio y SHA-256 del archivo reconstruido. Véase [el inventario de reconstrucción](MANIFIESTO.md#reconstrucción-de-zip-entregados-en-partes).
- Los 228 WebP (42 del ZIP de 21 y 186 de los cinco de 93, incluidas miniaturas) coinciden exactamente con archivos preexistentes en el árbol de la rama de entrega. Los ZIP de 18 optimizadas y de las cinco tandas no se repitieron: se recuperaron sus auxiliares exactos en el [anexo de 43 archivos](conversaciones/work/auditoria-web/Come-Feliz-Anexos-Originales-Alimentos-Historicos.zip), que también guarda los auxiliares del reenvío de seis PNG que ya estaban entre los 21 originales. El huevo frito reenviado coincide con el de 21 originales. `huevo-revuelto.png` y `aceite.png` también coinciden byte por byte con miembros del ZIP de 21; no se duplicaron.
- El contenedor `Come_Feliz_18_Fotos_Originales.zip` (28.937.438 B, SHA-256 `87e6837917be26028454638e1680736b7ef154db39b9aaececc43017792f8ce3`) no tiene fin de índice y se corta en `pescado.png`; no se subió. Los 18 PNG sí están resguardados en el ZIP sano de 21 originales ya entregado: 12 miembros completos del archivo dañado coinciden por SHA y CRC, y los seis restantes se cotejaron por SHA con el reenvío sano de seis. No se regeneraron fotos ni se arregló el archivo original. El ZIP histórico `Datos_Micronutrientes_Come_Feliz_Claude.zip` (original SHA-256 `163484019dc25ab3aaab1549c14476ed23e0ebe48f8f83c68f3991c86938dda5`) se reconstruyó como copia saneada en cuatro partes, conservando por huella los miembros de USDA, la base SQLite generada (integridad correcta), la guía, scripts y validaciones. La base se originó en [USDA FoodData Central (CC0)](https://fdc.nal.usda.gov/). No se copió el libro externo de [CoFID 2021](https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid) porque contiene una ruta local en los metadatos; se conservan su procedencia y huella. La copia no equivale a aprobación clínica ni a integración. En los ZIP de control/Canva existen enlaces privados; no se publican. Los 55 pendientes no fueron producidos.
- El piloto histórico de sentadilla con una referencia personal sin autorización de redistribución verificable y los másteres restantes que no acreditan propiedad o permiso se mantienen en su origen. Los diez másteres propios verificados se archivaron de forma privada, incluido el #62 (retenido, no integrar); no se copian enlaces de descarga privados. Se archivaron los auxiliares elegibles de video según su índice de procedencia, no todos los medios y referencias originales.

## Come Feliz correcciones focales de banco y abducción

**Última actividad:** 2026-12-05 11:52 RD. **Tipo:** página asociada, no conversación con aprobación independiente.

Plan técnico de retoque de los dos pilotos. Preserva equipo, cámara y técnica; fija la corrección puntual de apoyo de pie y continuidad de banda.

**Pieza:** [instantánea saneada](conversaciones/espacios/01-banco-abduccion.md). Los binarios y parches relacionados se cuentan en su conversación de origen, no dos veces. **Decisión textual:** no consta una aprobación directa en el documento; se conserva la distinción entre evidencia, candidato y aprobado. **Pendiente:** Revisión del par final exacto en ambos ejercicios; no acredita generación nueva ni integración.

## Come Feliz seguimiento por frentes

**Última actividad:** 2026-12-03 08:49 RD. **Tipo:** página asociada, no conversación con aprobación independiente.

Tablero anterior que separa migración y trabajo visual, con conclusiones preliminares de Gemini y DeepSeek.

**Pieza:** [instantánea saneada](conversaciones/espacios/02-seguimiento-por-frentes.md). Los binarios y parches relacionados se cuentan en su conversación de origen, no dos veces. **Decisión textual:** no consta una aprobación directa en el documento; se conserva la distinción entre evidencia, candidato y aprobado. **Pendiente:** Pruebas exactas de perfiles, kg/repeticiones y ambos accesos a Registrar; no equivale a un dictamen de aprobación.

## Come Feliz validador de pares y fases SW 15

**Última actividad:** 2026-12-05 20:14 RD. **Tipo:** página asociada, no conversación con aprobación independiente.

Validador para 33 IDs y 66 fases exactas. Registró composites históricos como no aptos para sustituir fases separadas.

**Pieza:** [instantánea saneada](conversaciones/espacios/03-validador-sw15.md). Los binarios y parches relacionados se cuentan en su conversación de origen, no dos veces. **Decisión textual:** no consta una aprobación directa en el documento; se conserva la distinción entre evidencia, candidato y aprobado. **Pendiente:** Ejecutar el validador contra los 32 candidatos de esta entrega antes de integración; el hack sigue retenido.

## Come Feliz incorporación aislada de cuatro pares exactos

**Última actividad:** 2026-12-05 11:28 RD. **Tipo:** página asociada, no conversación con aprobación independiente.

Propuso cuatro pares WebP en un worktree independiente y verificó ID/equipo. No instaló ni publicó.

**Pieza:** [instantánea saneada](conversaciones/espacios/04-cuatro-pares.md). Los binarios y parches relacionados se cuentan en su conversación de origen, no dos veces. **Decisión textual:** no consta una aprobación directa en el documento; se conserva la distinción entre evidencia, candidato y aprobado. **Pendiente:** Distinguir esta propuesta del parche final que conserva solo dos pares; falta aprobación técnica.

## Come Feliz Seguimiento de los 12 frentes

**Última actividad:** 2026-12-06 07:40 RD. **Tipo:** página asociada, no conversación con aprobación independiente.

Tablero de QA con secciones de navegación, entrenamiento, macros, perfiles, planes, Biblioteca, medios, auditorías y APK.

**Pieza:** [instantánea saneada](conversaciones/espacios/05-tablero-12-frentes.md). Los binarios y parches relacionados se cuentan en su conversación de origen, no dos veces. **Decisión textual:** no consta una aprobación directa en el documento; se conserva la distinción entre evidencia, candidato y aprobado. **Pendiente:** Validación de candidata nueva en el ZTE y aprobación de Claude; ya no hay informes periódicos.

## Come Feliz parche portable de cuatro pares exactos

**Última actividad:** 2026-12-05 11:49 RD. **Tipo:** página asociada, no conversación con aprobación independiente.

En el corte reproducible conservó dos pares (pantorrilla sentada y extensión de tríceps) y retuvo curl martillo y estiramiento.

**Pieza:** [instantánea saneada](conversaciones/espacios/06-parche-dos-pares.md). Los binarios y parches relacionados se cuentan en su conversación de origen, no dos veces. **Decisión textual:** no consta una aprobación directa en el documento; se conserva la distinción entre evidencia, candidato y aprobado. **Pendiente:** Integración y pruebas físicas de los dos pares; no reemplazar las otras fichas sin validación.

## Tabla de control

Los archivos pueden corresponder a más de un hilo; esta tabla no suma archivos dos veces. Se distingue la evidencia de una tarea de la aplicación final.

| Conversación | Piezas encontradas | Piezas subidas o ya en GitHub | Pendientes |
|---|---|---|---|
| Chat principal de Come Feliz | Instrucciones, aprobaciones, solicitudes de entregas y pruebas | Remisiones al manifiesto y a secciones de origen | No se considera resuelta una promesa sin artefacto o verificación |
| Sala Claude–Dot | Orden, añadido, bases y recepción de paquetes históricos | Historial de la sala y bundle Claude de base | Anunciar solo después del cierre |
| 1/6 Inicio | Prototipo, candidato y corrección Hoy | 2 ZIP saneados; Windows verificable | Repetir Hoy/Deshacer en compilación final |
| 2/6 Inventario visual y ZTE (punto 9) | Historial completo, 67 imágenes SW-15, índices, H4, preproducción y pruebas históricas | 21 anexos adicionales, parche H4 exacto y medios/índices ya archivados | Medios históricos pendientes de cotejo; aprobación por ficha y QA de versión final |
| 02 Entrenar Sencillo | Rótulo, mapa, foco y evidencia anterior | Windows + 1 ZIP histórico saneado | TalkBack y foco físico en candidato final |
| 03 Rutina activa y Chequeo | 4 anexos de rutina y rendimiento, correcciones de Windows | Anexos y bundle | Reloj/contador/continuidad con la versión que integre Claude |
| Macros | Prototipo y parche de flujo | 1 ZIP saneado y 1 parche focal | Avanzado en teléfono |
| 5/6 Ejercicios/Mis rutinas | 4 paquetes de rutinas/perfiles | 4 ZIP | Continuidad con dos perfiles y aplicación final |
| 4/6 Planes y Coach / Chat | Restauración, prueba Premium y último Chat | 3 piezas históricas, bundle y parches Chat | Backend, compras reales y ZTE |
| 6/6 Biblioteca | 4 piezas de código/lab y evidencia anterior del ZTE | 8 archivos y preflight Windows | Abrir PDF en Android con el puente nativo |
| Estudio de diseño | Preproducción B, variantes históricas y matriz | 1 ZIP y paquetes históricos referidos; pares se registran en SW-15 | QA táctil y técnica; hack retenido |
| 10. Videos | Cuatro expedientes de originales/candidatos, cruzados y pilotos | ZIP, CSV y pilotos en `videos/`, medios exactos ya en repositorio referidos | Aprobación y playback; no sustituir retenidos |
| 11. Auditorías | Revisión física, paquete defensivo y cotejo visual R2 | Anexos, ZIP saneado y R2 en 2 partes | DeepSeek parcial; falta dictamen nuevo |
| 12. Paquete de prueba y ZTE | Configuración ligera, evidencia de peso y pruebas físicas antiguas | Anexos QA y ZIP de configuración; no se subió ni instaló el APK | APK final en el ZTE |
| Crear imagen moderna | 4 maquetas | 4 PNG | Aprobación/integración |
| Describe Imagen Detallada | 1 imagen editorial y prompt histórico | 1 PNG | Aprobación/integración |
| Diseño pantalla bienvenida | Pantallas, instrucciones, 122 clips y ZIP auxiliares | 7 entregables de diseño; 122 clips idénticos preexistentes | 37 auxiliares y 10 másteres propios archivados; variante 62 retenida; medios de terceros no copiados |
| Auditoría De Seguridad App | 5 entregables de visual y registros de auditoría | 5 entregables visuales; informes sensibles no copiados | Pruebas defensivas e integración |
| Audita este semáforo nutricional | Instrucciones y Excel de origen | 1 DOCX; no se duplicó el insumo | Excel corregido y validación en app |
| Auditoría completa web (solo Come Feliz) | 228 WebP idénticos, documentos, lotes y originales de alimentos | Ver sección de alimentos y manifiesto | 18 PNG preservados en copia sana; integración y medios no autorizados permanecen fuera |
| Espacio: correcciones focales de banco y abducción | 1 espacio | 1 instantánea saneada | Validación técnica |
| Espacio: seguimiento por frentes | 1 espacio | 1 instantánea saneada | Seguimiento posterior |
| Espacio: validador de pares y fases SW 15 | 1 espacio | 1 instantánea saneada | Resultado candidato, no aceptación |
| Espacio: incorporación aislada de cuatro pares exactos | 1 espacio | 1 instantánea saneada | Integración y prueba física |
| Espacio: Seguimiento de los 12 frentes | 1 espacio | 1 instantánea saneada | Cierres bajo decisión de Claude |
| Espacio: parche portable de cuatro pares exactos | 1 espacio | 1 instantánea saneada | Decisión de aplicación |
