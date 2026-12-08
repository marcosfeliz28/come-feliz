# Come Feliz · Gemini · Ronda 3 ampliada con código

- **Alcance:** contraste Gemini sobre sus 100 GEM y los 100 CL; ranking sobre los 400 originales. Las propuestas GEM-C no entran al ranking. Recomendación para Claude/Fable, no orden de implementación.
- **Código:** paquetes numerados de candidata-15 fe10a6bb (paquetes de Claude en e3f5ca15); veredictos de Claude 8e5ac353 referidos a d1d63109; el binario físico QA46 es candidata-14 d87df923. No confundir estas tres referencias.
- **Entrega a Gemini:** en el hilo existente se adjuntaron TODO-EN-UNO.md (4.607.096 bytes, SHA-256 10e4974f18f13c189b5811420a84f3af53de3085c066c8225d6756016f77cace), INDICE, ESTADO y PROTOCOLO. El primer resultado evidenció lectura parcial; se repitió con ventanas numeradas exactas de ese mismo paquete, organizadas en cuatro bloques por conjunto, sin datos de contacto en copia externa ni renumeración de código.
- **Control de evidencia:** 100 GEM únicos (83 con cita primaria dentro del paquete; 52 YA EXISTE, los 52 con cita; 17 filas declaran «no está en el paquete»); 100 CL únicos (74 con cita primaria dentro del paquete, 26 con limitación literal). La comprobación de ruta y línea no implica plena corroboración semántica de todas las inferencias de Gemini. No se rellenaron citas del corpus original ni se trató un recorte como ausencia en el repositorio.
- **Cuatro observaciones opcionales:** conservar verbatim, no contar las cuatro como nuevas. GEM-C01 aporta ubicación adicional pero solapa CL-014/015/069; GEM-C03 solapa directamente CL-012. GEM-C02 es una superficie distinta relacionada con CL-012; GEM-C04 es candidata diferenciada (aviso tras restauración, no otra copia). Las cuatro citas primarias se comprobaron a nivel de línea. Ninguna se aprobó.
- **Ranking rectificado:** Gemini devolvió 183 IDs únicos con los cuatro prefijos (saltó los números 086–089). Se conservaron sin modificar en el anexo. El corte operativo retira cuatro YA EXISTE sin residual explícito (GPT-062, GPT-063, GPT-070 y GPT-072) y renumera sin reordenar los restantes: **179 candidatos**, GPT 35, GEM 25, DS 23, CL 96. Puestos 001–050 forman Top 50. No se completó por cuota. Este control no adjudica la decisión final ni sustituye QA.

## 100 respuestas GEM al veredicto de Claude, contraste focalizado

~~~text
GEM-001 | ACEPTA | YA EXISTE | src/components/TuDiaCard.tsx:118-123 | Calcula remainingOf y balance de kcal restantes o excedidas junto a macros en TuDiaCard renderizado en HoyG1Top (src/app/(tabs)/today.tsx:483); falta validar visibilidad sin scroll en ZTE.
GEM-002 | CORRIGE | PARCIAL | src/app/(tabs)/today.tsx:480-493 | Hoy ya agrupa TuDiaCard arriba con HOY_G1Top, pero falta verificar en paquete el bloque completo de reordenamiento y medir recorrido en ZTE sin tocar Registrar ni 5 + Más.
GEM-003 | ACEPTA | YA EXISTE | src/app/add.tsx:430 | Muestra Segmented de MealType antes de guardar en add.tsx y en food.tsx:478; falta verificar flujo completo desde Hoy en prueba física.
GEM-004 | ACEPTA | YA EXISTE | src/app/food.tsx:486-491 | Muestra tarjeta de aviso food.incomplete cuando food.missing tiene campos y t('micros.noData') en :503-505 sin alterar totales; sin trabajo residual de código.
GEM-005 | ACEPTA | YA EXISTE | src/app/share.tsx:33-37 | Prepara vista previa de tarjeta 9:16 y abre hoja del sistema con interruptores para números y racha (:180-184) sin promesas médicas; sin trabajo residual.
GEM-006 | DEFIENDE | PARCIAL | src/app/premium.tsx:143 | Muestra estado actual con StatusPill y oculta AdBanner en today.tsx:474, pero falta revisar reglas de visibilidad discreta en Hoy y lógica completa de ads/acceso.
GEM-007 | ACEPTA | YA EXISTE | src/app/(tabs)/today.tsx:555-567 | Incluye navegación por días (:488-489), DayHeader, enlace a /consistency (:561) y vista /month (src/app/month.tsx:24) sin borrar ni bloquear registros; sin trabajo residual.
GEM-008 | ACEPTA | PARCIAL | src/app/food.tsx:370-375 | Renderiza chips de servings en food.tsx, pero falta en el paquete src/data/foods-latam.ts para confirmar priorización de medidas caseras dominicanas en platos locales.
GEM-009 | ACEPTA | PARCIAL | src/app/premium.tsx:130-137 | Distingue owned, includedNow y estado/precio de tienda por herramienta en Versión completa, pero falta revisar la pantalla específica de Macros y candados pendientes.
GEM-010 | ACEPTA | YA EXISTE | src/app/photo.tsx:344 | Muestra t('credits.remaining', { count: credits.remaining }) y actualiza saldo tras analyzePhoto (:164-166); falta verificar saldo inicial de 10 fotos en cuenta nueva.
GEM-011 | ACEPTA | YA EXISTE | src/app/photo.tsx:345 | Renderiza PhotoPackCard emphasis al llegar credits.remaining === 0 (src/components/PhotoPackCard.tsx:13) manteniendo registro manual; compra real pendiente de tienda activa.
GEM-012 | ACEPTA | YA EXISTE | src/lib/nutrition.ts:178-180 | Calcula leanBodyMassKg sobre peso sin grasa corporal y aplica topes en highProteinGrams (:195-200) con textos en src/i18n/es.ts:480-481 y :498; sin trabajo residual.
GEM-013 | ACEPTA | PARCIAL | src/components/ProfileForm.tsx:21-24 | Define RATES para lose y gain con avisos en src/i18n/es.ts:477-479; falta en el paquete el resto de ProfileForm para verificar controles de ritmo y guardado completos.
GEM-014 | ACEPTA | YA EXISTE | src/app/food.tsx:493-500 | Muestra totales de kcal y macros para la porción activa antes de guardar en la ficha del alimento; sin trabajo residual.
GEM-015 | ACEPTA | PARCIAL | src/lib/serviceCatalog.ts:96-97 | Marca comefeliz_rutina_avanzada y comefeliz_completa con published: false y sin bloqueo en Rutina, pero falta en el paquete src/data/own-exercises.json y pantallas de Rutina.
GEM-016 | ACEPTA | YA EXISTE | src/lib/serviceCatalog.ts:95-96 | Mantiene comefeliz_rutina_avanzada con published: false hasta tener programas, dejando Rutina libre; falta publicar programas y habilitar en catálogo cuando existan.
GEM-017 | ACEPTA | PARCIAL | src/app/workout-map.tsx:68-75 | Expone WorkoutMapScreen (front/back) y RecordsScreen (src/app/records.tsx:54-57), pero falta en el paquete SetLog.tsx completo para verificar guardado inmediato de serie y récord.
GEM-018 | ACEPTA | YA EXISTE | scripts/verify-store-bundle.mjs:3-10 | Verifica bundle de producción sin EXPO_PUBLIC_INCLUDE_REPDB y falla si detecta marcadores de RepDB (:181-182); falta verificar ejecución en build final de tienda.
GEM-019 | ACEPTA | YA EXISTE | src/components/SetLog.tsx:206-212 | Evalúa isNewRecord (kg, reps, oneRm, seconds) al guardar serie y muestra won discretamente (:350-356) solo cuando hay logro; sin trabajo residual.
GEM-020 | ACEPTA | YA EXISTE | src/lib/access.ts:7-17 | Documenta y modela acceso como unión de permisos sin borrar datos locales; falta prueba automatizada específica de vencimiento/pérdida de plan conservando historial.
GEM-021 | DEFIENDE | PROPUESTA | no está en el paquete | Crear una tarjeta o sección vacía sin acción ni venta prematura añade ruido visual; falta revisar diseño de planes si se desea anticipo futuro.
GEM-022 | ACEPTA | YA EXISTE | src/lib/supplements.ts:239-244 | Define SHOWN_EVIDENCE como ['fuerte', 'moderada'] y shownEvidence devuelve null para niveles no mostrados; sin trabajo residual.
GEM-023 | ACEPTA | YA EXISTE | src/app/supplement.tsx:115-120 | Reemplaza el interruptor Lo tomo por blockedNote cuando risky es true y bloquea altas en setSupplementTaking (src/lib/supplementsTaking.ts:79); sin trabajo residual.
GEM-024 | ACEPTA | YA EXISTE | src/app/supplement.tsx:52-67 | Muestra RiskCard con alerta al inicio en fichas de riesgo y sección de límite superior ulSection (:304-308); falta verificar lectura sin scroll oculto en pantallas pequeñas.
GEM-025 | ACEPTA | YA EXISTE | src/i18n/es.ts:2284 | Define coachLine indicando que son coaches y no médicos ni nutricionistas, mostrado en src/app/supplements.tsx:221; revisar presencia en todas las fichas derivadas.
GEM-026 | ACEPTA | YA EXISTE | src/app/supplements.tsx:175-178 | Combina searchSupplements, filterByEvidence y partitionByRisk en useMemo manteniendo búsqueda y categoría; sin trabajo residual.
GEM-027 | CORRIGE | PARCIAL | no está en el paquete | Falta en el paquete src/lib/__tests__/supplements.test.ts y registros bilingües de suplementos para auditar consistencia ES/EN por ID sin forzar misma URL regional.
GEM-028 | CORRIGE | PARCIAL | src/app/my-supplements.tsx:66-69 | Filtra IDs con supplementById(id) y omite entradas retiradas en silencio en lugar de mostrar estado de no disponible con opción de quitar.
GEM-029 | ACEPTA | PARCIAL | src/app/weight.tsx:28-35 | Existen pantallas de peso, medidas (src/app/measurements.tsx:25), fotos (src/app/progress-photos.tsx:23) y comparador (src/app/compare.tsx:26), pero faltan sus cuerpos principales en el paquete.
GEM-030 | ACEPTA | PARCIAL | src/app/(tabs)/progress.tsx:57-58 | Limita rangos mayores a 7 días con locked cuando falta macrosAdvanced sin borrar datos previos, pero falta en el paquete la lógica completa de pestañas y lectura local.
GEM-031 | CORRIGE | PARCIAL | src/app/checkin.tsx:84-86 | Gestiona hasta 3 fotos opcionales en checkin.tsx, pero falta selector opcional de ángulo (frente, lado, espalda) sin volverlo obligatorio.
GEM-032 | ACEPTA | YA EXISTE | src/i18n/es.ts:2995 | Incluye aviso de contenido de ejemplo sin compra y no promete resultados garantizados (verificado en legal.ts:239); revisar textos restantes de retos si aparecen en vistas.
GEM-033 | ACEPTA | YA EXISTE | src/lib/access.ts:51-52 | Omite servicios con s.example en computeAccess y separa PREVIEW_CONTENT en src/config.ts:115-119; falta revisar filtro de compras de prueba en renderer app.ts completo.
GEM-034 | CORRIGE | PARCIAL | src/i18n/es.ts:1404-1405 | Existe exportación CSV con confirmación en es.ts:1459, pero falta en el paquete el código de exportación para ampliar a peso y medidas con vista previa sin fotos.
GEM-035 | ACEPTA | YA EXISTE | src/app/(tabs)/plans.tsx:68-96 | Separa filas para Reto de 28 días, Plan personalizado, Glúteos, Solo rutina y Solo dieta con acciones diferenciadas; falta habilitar compras en producción cuando proceda.
GEM-036 | CORRIGE | PARCIAL | src/lib/serviceCatalog.ts:101-112 | El catálogo contempla los 10 productos activos, pero falta corregir referencias residuales de 16 semanas y completar pantallas de compra pendientes.
GEM-037 | ACEPTA | YA EXISTE | src/lib/plans.ts:30-32 | Fija tarifas plan (150/285/330) y glutes (128/242/280) con ~15% de descuento redondeado sin exponer porcentaje; sin trabajo residual.
GEM-038 | ACEPTA | YA EXISTE | src/app/intake.tsx:168-169 | Calcula fecha de entrega con planDeliveryDate usando intakeAt y muestra dueBy tras enviar (:190); falta verificar texto previo al pago en la ficha del producto.
GEM-039 | ACEPTA | YA EXISTE | src/lib/planDelivery.ts:8-9 | Documenta y aplica que los feriados entre semana cuentan dentro del cómputo de días laborables junto a es.ts:3007; sin trabajo residual.
GEM-040 | ACEPTA | PARCIAL | src/i18n/es.ts:3005-3006 | Indica coaches y seguimiento del plan en la ficha y selector de idioma de PDF en coach-app/src/renderer/app.ts:1261, pero falta alinear etiqueta de ajuste cada 28 días.
GEM-041 | ACEPTA | YA EXISTE | src/lib/serviceCatalog.ts:111-112 | Publica rutina_4 y dieta_4 de 4 semanas en CATALOG con precio 70 en src/lib/plans.ts:33-34; pantallas de compra finales quedan pendientes.
GEM-042 | CORRIGE | PARCIAL | src/i18n/es.ts:810 | Indica chat no disponible y alternativa por WhatsApp en :831, pero falta confirmar y unificar la frase de acompañamiento grupal del reto en :826 y flujo del plan.
GEM-043 | ACEPTA | YA EXISTE | src/components/chatView.tsx:167-170 | Muestra coachName, rol y t('chat.hours') con horario L–V, sábado y domingo libre en RD (src/i18n/es.ts:864); sin trabajo residual.
GEM-044 | CORRIGE | PARCIAL | src/lib/planDelivery.ts:67-73 | Define withinCoachHours en horario RD, pero no está integrado en src/components/chatView.tsx:169 para informar reanudación tras domingo o cierre.
GEM-045 | CORRIGE | PARCIAL | server/src/routes/chat.ts:407-411 | Recibe partes cifradas de fotos de chequeo en handleChatPhotoPart y checkin.tsx:84-85 maneja adjuntos, pero falta refinar estados visibles sin abrir adjunto libre en chat.
GEM-046 | CORRIGE | PARCIAL | server/src/lib/chat.ts:134-151 | Limita elegibilidad del chat con CHAT_GRACE_DAYS de 30 días tras finalizar el plan; falta definir y aplicar modo lectura o copia local según decida el propietario.
GEM-047 | ACEPTA | YA EXISTE | coach-app/src/clientCare.ts:99-107 | Evalúa brandWarnings contra reglas de marca (garantías, suplementos, rol médico) y enlaza redLines en assistantMain.ts:9; sin trabajo residual.
GEM-048 | ACEPTA | YA EXISTE | coach-app/src/todoPlans.ts:256-271 | Calcula todoCountdown con fecha, hora de corte y horas restantes y ordena por urgencia con byUrgency; sin trabajo residual.
GEM-049 | ACEPTA | YA EXISTE | coach-app/src/todoPlans.ts:48-54 | Resuelve etiqueta de producto y duración vía serviceLabel en productLabel con respaldo para semanas/líneas; sin trabajo residual.
GEM-050 | CORRIGE | PROPUESTA | no está en el paquete | Falta implementar el cálculo de próximo ajuste cada 28 días desde inicio sin mostrarlo tras vencer; falta revisar UI de la Central junto a renovación.
GEM-051 | ACEPTA | YA EXISTE | server/src/routes/intake.ts:160-163 | Filtra compras sandbox por defecto en handleCoachServices y omite cuenta atrás para test en todoPlans.ts:259; falta revisar control visual completo en renderer.
GEM-052 | CORRIGE | PARCIAL | server/src/lib/coaches.ts:1-6 | Documenta que ambos coaches comparten llave operativa sin control de acceso por coach; separar credenciales/llaves requiere decisión y cambio arquitectónico.
GEM-053 | DEFIENDE | PARCIAL | src/lib/access.ts:47-60 | Calcula noAds automáticamente en computeAccess a partir de compras/entitlements vigentes; añadir otro indicador en Central duplicaría información sin acción para coaches.
GEM-054 | ACEPTA | PARCIAL | coach-app/src/main.ts:642-651 | Sube y envía el plan con PDF al marcar delivered y expone services:previewPdf (:656), pero falta en el paquete la vista previa UI completa de versiones en renderer.
GEM-055 | CORRIGE | PARCIAL | src/app/intake.tsx:168 | Usa res?.intakeAt del servidor pero cae en Date.now() local si falta; conviene depender estrictamente de marca temporal del servidor.
GEM-056 | ACEPTA | YA EXISTE | server/src/routes/analyze.ts:159-166 | Exige cabecera Idempotency-Key en analyze, usa purchaseKey en credits.ts:127 y evita duplicados en planStore; sin trabajo residual.
GEM-057 | CORRIGE | PROPUESTA | no está en el paquete | Falta en el paquete el esquema y lógica de auditoría de cambios de estado operativos para registrar quién, qué y cuándo sin mezclar chat ni recibos.
GEM-058 | ACEPTA | YA EXISTE | server/src/routes/chat.ts:417-422 | Valida propiedad de id, total y remitente client en chat_files y filtra por app_user_id en lecturas (:301); los adjuntos residen en D1 cifrados, no en R2.
GEM-059 | ACEPTA | YA EXISTE | server/src/lib/credits.ts:236-243 | Construye pools de créditos por compra (incluyendo macrosIncluded y packs) sin sumar planes y responde 402 si no quedan en analyze.ts:316-318; sin trabajo residual.
GEM-060 | ACEPTA | PARCIAL | no está en el paquete | Claude referencia pruebas de compras y borrado de cuenta, pero faltan en el paquete src/lib/__tests__/purchases.test.ts y pruebas de servidor para auditar cobertura.
GEM-061 | ACEPTA | YA EXISTE | src/app/(tabs)/today.tsx:513-517 | Muestra ErrorNote con reintento en fallo de carga manteniendo datos locales y reintento en premium.tsx:204-205; sin trabajo residual.
GEM-062 | ACEPTA | YA EXISTE | src/config.ts:137-140 | Mantiene codeRedemption condicionado a PREVIEW_BUILD y sin cobros externos; falta verificar configuración final de claves de tienda en entorno de producción.
GEM-063 | CORRIGE | PARCIAL | src/lib/serviceCatalog.ts:129-135 | Define los 10 PLAN_SKUS y 14 STORE_SKUS vigentes en código, pero falta en el paquete docs/PAQUETE_TIENDA.md para alinear precios y duraciones retiradas.
GEM-064 | CORRIGE | PARCIAL | src/app/premium.tsx:213 | Incluye botón de restaurar compras en Versión completa y enlace desde settings.tsx:470, pero es.ts:1493 indica buscarlo en Planes donde no figura.
GEM-065 | ACEPTA | YA EXISTE | src/i18n/es.ts:1394-1397 | Distingue respaldo local (que excluye compras y retos) de Restaurar compras y nombra Restaurar respaldo del dispositivo; sin trabajo residual.
GEM-066 | CORRIGE | PARCIAL | no está en el paquete | Falta en el paquete docs/FICHA_TIENDA_BORRADOR.md para validar textos de ficha frente a catálogo vigente, chat apagado y Rutina Avanzada sin publicar.
GEM-067 | ACEPTA | YA EXISTE | src/config.ts:161 | Mantiene plansStore: false bloqueando compras reales de planes hasta habilitar tienda y firma; sin trabajo residual.
GEM-068 | ACEPTA | PARCIAL | no está en el paquete | Falta en el paquete docs/TIENDAS_PREPARACION.md, docs/QA_IPHONE_TIENDA.md y docs/PAQUETE_TIENDA.md para auditar el checklist previo a publicación.
GEM-069 | CORRIGE | PARCIAL | src/i18n/es.ts:2699 | Describe el chat como encendido en leave11 aunque src/config.ts:168 lo condiciona a EXPO_PUBLIC_PLANS_PREVIEW === '1'; ajustar textos según estado real de build.
GEM-070 | ACEPTA | YA EXISTE | src/i18n/es.ts:2702-2704 | Explica respaldos propios, copia del sistema en iOS/Android (:2738) y envío manual por WhatsApp (:1212-1213, :1258); sin trabajo residual.
GEM-071 | ACEPTA | YA EXISTE | server/src/routes/account.ts:301-305 | Documenta y expone POST /v1/device/delete-data para borrar datos de cuenta gratuita sin compra ni recibo; falta revisar cuerpo completo del manejador en :309+.
GEM-072 | ACEPTA | YA EXISTE | src/i18n/es.ts:847 | Indica que el aviso no muestra el mensaje y chat.ts:38 especifica notificación neutra sin texto sensible; sin trabajo residual.
GEM-073 | ACEPTA | YA EXISTE | src/i18n/es.ts:2699-2700 | Detalla cifrado y retención de 90 días de fotos de chequeo, fotos de progreso locales (:2738) y consentimiento de IA en src/lib/aiConsent.ts:8-15; sin trabajo residual.
GEM-074 | ACEPTA | YA EXISTE | src/lib/serviceCatalog.ts:27-31 | Conserva productos retirados mapeados para no romper datos ni compras previas junto a acceso por unión en access.ts:7-17; sin trabajo residual.
GEM-075 | ACEPTA | YA EXISTE | src/lib/aiConsent.ts:8-15 | Exige consentimiento versionado (AI_CONSENT_VERSION = 3) para foto IA y formulario de salud en plan-eligibility.tsx:204; falta verificar módulo de anuncios ads.ts.
GEM-076 | ACEPTA | YA EXISTE | src/components/macros/MacrosAreaNav.tsx:27 | Usa accessibilityRole="tab" en navegación de secciones y EdTabBar.tsx:124; requiere prueba física con TalkBack en encargo 46 para validar anuncios.
GEM-077 | ACEPTA | YA EXISTE | src/app/add.tsx:517-518 | Mantiene solo el campo de búsqueda fijo y desplaza el resto en la lista para todo tamaño de letra; pendiente prueba física en ZTE.
GEM-078 | ACEPTA | PARCIAL | no está en el paquete | Falta en el paquete el código de estilos/contenedores de pantallas para auditar escala de letra grande sin recorte; requiere matriz en ZTE en encargo 46.
GEM-079 | ACEPTA | PARCIAL | no está en el paquete | Falta en el paquete src/i18n/__tests__/untranslated.test.ts y translations.test.ts para verificar cobertura de claves ES/EN.
GEM-080 | CORRIGE | PARCIAL | src/app/supplements.tsx:90-100 | Define controles táctiles con minHeight de 48 dp en Chip, pero falta prueba automática de contraste de tokens en temas claro y oscuro.
GEM-081 | ACEPTA | PARCIAL | src/app/supplements.tsx:85 | Oculta iconos decorativos con accessibilityElementsHidden, pero falta verificar cobertura de etiquetas en los 115 archivos y prueba TalkBack.
GEM-082 | ACEPTA | PARCIAL | no está en el paquete | Falta en el paquete código de memoria/sesiones de ZTE; requiere medición de memoria en uso prolongado en ZTE en encargo 46.
GEM-083 | ACEPTA | YA EXISTE | src/components/ScreenImage.tsx:10-20 | Dibuja Image solo cuando useHeavyMediaVisible es true y sustituye por View vacía fuera de foco en Android; sin trabajo residual.
GEM-084 | ACEPTA | PARCIAL | no está en el paquete | Falta en el paquete código de restauración y reinicio para auditar métricas post-reinicio; requiere medición en ZTE en encargo 46.
GEM-085 | CORRIGE | PARCIAL | no está en el paquete | Falta en el paquete inventario o scripts de activos para auditar las 104 imágenes JPG y 28 PNG restantes sin tocar originales aprobados.
GEM-086 | ACEPTA | YA EXISTE | src/app/add.tsx:41 | Aplana secciones de búsqueda en una lista virtualizada y usa FlatList en src/app/supplements.tsx:372-382; sin trabajo residual.
GEM-087 | DEFIENDE | PROPUESTA | no está en el paquete | Añadir pruebas automáticas pesadas de memoria/rendimiento en CI sin ZTE físico aporta bajo retorno frente a server/bench y pruebas reales.
GEM-088 | ACEPTA | PARCIAL | no está en el paquete | Falta en el paquete src/data/foods-latam.ts para revisar redacción de platos y porciones locales en español dominicano sin alterar gramos.
GEM-089 | ACEPTA | YA EXISTE | src/i18n/es.ts:2284 | Mantiene aclaración literal de coaches y no médicos ni nutricionistas en :2284 y :2894 junto a avisos de marca en clientCare.ts:99-103; sin trabajo residual.
GEM-090 | CORRIGE | PARCIAL | src/i18n/es.ts:454-455 | Explica repartos high_protein y balanced y grasa corporal en :423, pero falta añadir ayuda breve opcional Qué es esto en Macros sin pantallas obligatorias.
GEM-091 | ACEPTA | YA EXISTE | src/i18n/es.ts:2986-2989 | Distingue Reto de 28 días de Plan personalizado en es.ts; falta verificar textos detallados de qué incluye y excluye cada reto.
GEM-092 | ACEPTA | PARCIAL | no está en el paquete | Falta en el paquete el flujo de validación de borradores bilingües y consejos para verificar regla de activación tras revisión ES/EN.
GEM-093 | CORRIGE | PARCIAL | src/i18n/es.ts:858 | Muestra noMessages en estado vacío del chat, pero falta añadir dos ejemplos prácticos breves cuando el chat se active en builds habilitadas.
GEM-094 | CORRIGE | PARCIAL | src/app/plan-product.tsx:19-23 | Resuelve línea de producto desde params, pero falta corregir menciones residuales de 16 semanas en es.ts/en.ts y comentarios de planes.
GEM-095 | CORRIGE | PARCIAL | src/i18n/es.ts:1216 | Conserva referencia heredada codeActive de meses de Coach en textos de preview; falta unificar glosario de 10 productos, 3 herramientas, paquete y coaches.
GEM-096 | ACEPTA | YA EXISTE | src/components/UndoBar.tsx:16-19 | Implementa UndoBar con deshacer temporal y mensajes de restauración en src/i18n/es.ts:1424-1429; falta verificar confirmación al editar en vistas afectadas.
GEM-097 | ACEPTA | YA EXISTE | src/i18n/es.ts:830 | Redacta errores orientativos sin jerga técnica en sendError, purchaseFailure (:1329-1333) y importFailed (:1424); revisar paridad en diccionarios EN.
GEM-098 | ACEPTA | YA EXISTE | server/src/pages/legal.ts:239 | Indica explícitamente que los resultados son individuales y no se garantizan y brandWarnings en clientCare.ts:100 alerta sobre garantizar; sin trabajo residual.
GEM-099 | CORRIGE | PARCIAL | no está en el paquete | Falta en el paquete .agents/skills/come-feliz-editorial/SKILL.md para verificar guía editorial frente a términos y tono del glosario de las 15 áreas.
GEM-100 | ACEPTA | PARCIAL | no está en el paquete | Falta en el paquete docs/FICHA_TIENDA_BORRADOR.md y política completa para auditar coherencia cruzada final antes de publicar.
~~~

## 100 dictámenes finales CL con el contraste focalizado

~~~text
CL-001 | MODIFICA | src/app/(tabs)/today.tsx:521-548 | Acotar tarjeta a retos de 28 días aprobados sin depender de funciones externas ni duplicar avisos en Hoy.
CL-002 | MODIFICA | src/app/add.tsx:519-550 | Añadir línea de saldo diario respetando hideNumbers y sin añadir otra barra fija al encabezado.
CL-003 | ACEPTA | src/app/(tabs)/progress.tsx:58,201-203,283-299 | Separar candado de comida para dejar libre la gráfica de peso en 30 y 90 días conforme a §7.2.
CL-004 | MODIFICA | src/app/routine-run.tsx:265-285 | Añadir vibración y aviso local cancelable en routine-run.tsx sin tocar guide.tsx:710 que ya vibra y anuncia.
CL-005 | MODIFICA | src/app/onboarding.tsx:120-165 | Incluir paso opcional de recordatorios al cierre de bienvenida con opción de omitir y sin tocar 5 + Más.
CL-006 | MODIFICA | src/app/guide.tsx:356-366 | Sugerir porción según meta solo con topes validados por Marcos y sin alterar comidas automáticamente.
CL-007 | MODIFICA | no está en el paquete | Reconocer modismos locales en voz pidiendo confirmación de cantidad y marcándolos como estimación orientativa.
CL-008 | ACEPTA | src/data/foodCombos.ts:21-146 | Añadir combos locales y de temporada usando alimentos del catálogo sin alterar reglas vigentes.
CL-009 | ACEPTA | src/lib/planDelivery.ts:67-73 | Mostrar aviso local fuera de horario RD L–V 9–18 y sáb 9–12 sin prometer horas ni tocar servidor.
CL-010 | ACEPTA | src/lib/chatKeys.ts:8-11 | Orientar antes de cambiar de teléfono sobre respaldos, fotos locales, descarga de PDF y cuenta vinculada.
CL-011 | MODIFICA | src/app/supplements.tsx:376-388 | Reproducir pérdida del primer toque en ZTE tras desplazar antes de atribuir causa a removeClippedSubviews.
CL-012 | ACEPTA | src/app/(tabs)/coach.tsx:117 | Usar el nombre real de la coach asignada (Marcos o Génesis) en chat y avisos sin dejar textos fijos.
CL-013 | MODIFICA | no está en el paquete | Proteger racha en fechas festivas señaladas sin alterar feriados L–V ni recalcular historial sin criterio.
CL-014 | MODIFICA | src/app/plan-product.tsx:69 | Cambiar guarda a `FEATURES.plansStore || FEATURES.plansPreview` sin encender cobro en tienda.
CL-015 | MODIFICA | src/config.ts:168 | Desacoplar `FEATURES.chat` de `EXPO_PUBLIC_PLANS_PREVIEW` sin activar cobro ni ampliar permisos indebidos.
CL-016 | MODIFICA | src/app/(tabs)/plans.tsx:48-98 | Construir filas desde catálogo publicado cuando aplique y pasar `line` a plan-product.tsx sin precios fijos.
CL-017 | ACEPTA | src/app/plan-eligibility.tsx:159-170 | Liberar la reserva de cupo semanal al cancelar o fallar el pago sin sobrepasar el límite de 10.
CL-018 | MODIFICA | src/i18n/es.ts:1000-1002 | Habilitar acceso de renovación en Mi plan solo cuando esté aprobado y sin prometer renovación automática.
CL-019 | MODIFICA | src/i18n/es.ts:1000-1002 | Programar aviso local antes del fin del plan con opción de rechazar y sin prometer renovación automática.
CL-020 | MODIFICA | src/i18n/es.ts:3066-3067 | Permitir pedir aviso local para el lunes sin garantizar disponibilidad ni mostrar cupos restantes.
CL-021 | ACEPTA | src/i18n/es.ts:3091 | Mostrar resumen de cierre al completar los 28 días del reto con opciones de repetir o ver planes.
CL-022 | ACEPTA | src/i18n/es.ts:3016-3036 | Aclarar en las listas de inclusión que el plan y el reto quitan los anuncios mientras duran.
CL-023 | ACEPTA | server/src/pages/legal.ts:82,90-92 | Explicar en la ficha del producto qué ocurre al terminar el plan conservando datos y rutinas.
CL-024 | MODIFICA | src/i18n/es.ts:1001-1002 | Aclarar alcance del chat post-plan para dudas sin alterar el plazo de 30 días sin decisión de Marcos.
CL-025 | MODIFICA | no está en el paquete | Informar métodos de pago disponibles en consola solo si están confirmados y sin sacar cobro de la tienda.
CL-026 | MODIFICA | src/app/(tabs)/today.tsx:521-548 | Mostrar invitación discreta y descartable tras constancia sin molestar ni aparecer con plan activo.
CL-027 | MODIFICA | src/lib/refunds.ts:5-23,106-116 | Alinear textos de devoluciones con reglas de tienda y decisión de Marcos sin eliminar derechos vigentes.
CL-028 | MODIFICA | no está en el paquete | Añadir «Restaurar compras» en Planes y ficha reutilizando flujo existente y aclarando vinculación.
CL-029 | ACEPTA | coach-app/src/renderer/app.ts:667-682 | Usar selectores estructurados de alimentos y ejercicios en el editor de planes conservando notas.
CL-030 | MODIFICA | coach-app/src/todoPlans.ts:71-82 | Señalar ejercicios no reconocidos con aviso accesible y sugerencias, no solo color, sin cambiar datos.
CL-031 | ACEPTA | coach-app/src/renderer/app.ts:685-692 | Calcular totales aproximados del día en el editor de planes presentándolos como cifras orientativas.
CL-032 | MODIFICA | no está en el paquete | Limitar el selector de semanas nuevas a 12 como máximo sin borrar planes históricos de 16 semanas.
CL-033 | ACEPTA | coach-app/src/renderer/app.ts:685-692 | Añadir acciones de duplicar día y copiar semana en el editor de planes con confirmación.
CL-034 | ACEPTA | src/lib/planTemplates.ts:12-30 | Adaptar campos y plantillas al alcance de Solo dieta y Solo rutina ocultando el bloque que no toca.
CL-035 | ACEPTA | coach-app/src/clientCare.ts:46-57 | Añadir motivos de chequeo recibido sin revisar y chequeo pendiente en «Necesitan atención».
CL-036 | MODIFICA | coach-app/src/clientCare.ts:1-7 | Exportar e importar copia cifrada de notas, etiquetas y respuestas guardadas con prueba de recuperación.
CL-037 | MODIFICA | no está en el paquete | Consolidar gestión de mensajes en Central tras validar paridad, roles y control de acceso.
CL-038 | MODIFICA | no está en el paquete | Bloquear Central tras inactividad ocultando datos sensibles y validando recuperación de sesión.
CL-039 | MODIFICA | coach-app/src/main.ts:123-126 | Guiar verificación de cambio de llave en pasos claros sin pedir claves privadas por canales abiertos.
CL-040 | MODIFICA | src/lib/chatKeys.ts:8-11 | Ofrecer reenvío de la versión vigente del plan tras verificar y aceptar la llave nueva del cliente.
CL-041 | ACEPTA | coach-app/src/main.ts:793-801 | Mostrar aviso discreto en escritorio cuando se detecta un reembolso sin exponer datos sensibles.
CL-042 | ACEPTA | coach-app/src/renderer/index.html:6 | Unificar nombre visible a «Central Come Feliz» conservando la ruta de datos y llaves existentes.
CL-043 | MODIFICA | src/app/(tabs)/_layout.tsx:21-26 | Evaluar `freezeOnBlur: true` midiendo memoria y estado de pestañas en ZTE sin asumir ahorro automático.
CL-044 | ACEPTA | src/lib/supplementCatalog.ts:21-40 | Cargar suplementos con índice ligero y por tanda liberando memoria al salir de Suplementos.
CL-045 | MODIFICA | src/app/(tabs)/today.tsx:521-548 | Reducir animaciones pesadas en equipos con poca memoria midiendo efecto real sin umbral arbitrario.
CL-046 | MODIFICA | no está en el paquete | Medir tamaño real del paquete de tienda antes de mover videos o recursos a asset packs.
CL-047 | MODIFICA | no está en el paquete | Probar caché de imágenes en listas frecuentes midiendo memoria en ZTE y excluyendo fotos privadas.
CL-048 | MODIFICA | no está en el paquete | Automatizar medición de memoria en flujos clave calibrando umbrales con corridas físicas en ZTE.
CL-049 | ACEPTA | coach-app/src/renderer/index.html:10 | Quitar `aria-live="polite"` del contenedor principal de Central dejándolo solo en estado y errores.
CL-050 | ACEPTA | coach-app/src/renderer/app.ts:685-692 | Preservar el foco tras redibujar vistas en Central para navegación con teclado y lector de pantalla.
CL-051 | ACEPTA | no está en el paquete | Añadir `aria-label` específicos a los campos numéricos del editor de retos en Central.
CL-052 | ACEPTA | src/app/(tabs)/plans.tsx:46-47 | Mover cadenas bilingües incrustadas a `es.ts`/`en.ts` con prueba que impida nuevas ocurrencias.
CL-053 | MODIFICA | no está en el paquete | Permitir resumen escrito opcional en notas de voz sujeto al mismo cifrado y retención del audio.
CL-054 | MODIFICA | coach-app/src/main.ts:232-239 | Activar `generateTaggedPDF` en `printToPDF` si Electron lo admite y verificar lectura en lector.
CL-055 | MODIFICA | server/src/lib/usage.ts:112-163 | Definir retención de `plan_intakes` tras decisión de Marcos sin borrar planes entregados ni historial.
CL-056 | MODIFICA | server/src/pages/legal.ts:90,466 | Incluir a Génesis Vargas y el plazo de retención del formulario de salud en la política de privacidad.
CL-057 | MODIFICA | no está en el paquete | Configurar `maxAdContentRating` y bloqueo de categorías sensibles verificando controles en AdMob.
CL-058 | RETIRA | app.config.ts:74 | Retirar cambio en rastreo y privacidad de iOS porque no hay cambios en restricciones de pago y privacidad.
CL-059 | ACEPTA | src/i18n/es.ts:826 | Añadir aviso explícito de no compartir datos de salud ni fotos en el grupo de WhatsApp del reto.
CL-060 | MODIFICA | src/lib/validate.ts:43-53 | Exigir confirmación de mayoría de edad cumplida en elegibilidad antes de comprar con datos mínimos.
CL-061 | ACEPTA | no está en el paquete | Activar `FLAG_SECURE` en Android únicamente mientras estén abiertas fotos de progreso o chequeo.
CL-062 | MODIFICA | coach-app/src/main.ts:793-801 | Establecer revisión periódica de Electron y aviso no bloqueante por antigüedad sin perder llaves.
CL-063 | MODIFICA | server/src/lib/maintenance.ts:14-31 | Programar copia diaria en R2 y probar restauración aislada cuidando retención y datos sensibles.
CL-064 | MODIFICA | server/src/lib/maintenance.ts:30 | Configurar alertas de fallo del cron diario en Cloudflare con datos mínimos y sin información sensible.
CL-065 | MODIFICA | src/lib/backup.ts:33 | Recordar respaldo de forma discreta y optativa aclarando que no sustituye copia externa.
CL-066 | MODIFICA | src/i18n/es.ts:2738-2741 | Permitir exportar todas las fotos de progreso juntas sin metadatos innecesarios ni subirlas a servidor.
CL-067 | ACEPTA | src/i18n/es.ts:1459-1460 | Ampliar exportación CSV con peso y series de entrenamiento desde la misma acción en Ajustes.
CL-068 | ACEPTA | no está en el paquete | Configurar flujo de CI con verificación de tipos, pruebas unitarias y `verify:store`.
CL-069 | ACEPTA | src/app/plan-product.tsx:69 | Añadir prueba simulada de compra con vista previa apagada y compra encendida sin activar cobro real.
CL-070 | ACEPTA | src/app/plan-eligibility.tsx:145-151 | Cubrir con pruebas los estados de cupo lleno, error de red y disponibilidad en elegibilidad.
CL-071 | ACEPTA | no está en el paquete | Añadir flujo 7 de Maestro verificando llegada a Combos y Crear receta con letra Muy grande.
CL-072 | ACEPTA | no está en el paquete | Añadir flujos 8 y 9 de Maestro para restauración de respaldo y registro de comida en reto.
CL-073 | MODIFICA | no está en el paquete | Documentar casos de prueba sandbox para ambas tiendas sin activar cobro real antes de cuentas.
CL-074 | ACEPTA | no está en el paquete | Añadir prueba de humo automatizada de Central contra servidor simulado verificando edición y guardado.
CL-075 | ACEPTA | src/app/plan-eligibility.tsx:183-196 | Verificar TalkBack y letra Muy grande en pantallas nuevas de compra, requisitos y cupo.
CL-076 | ACEPTA | no está en el paquete | Añadir pruebas de restauración de respaldos de versiones anteriores del esquema verificando integridad.
CL-077 | ACEPTA | scripts/verify-store-bundle.mjs:42-48 | Ampliar `verify:store` para detectar textos residuales de vista previa alojados en `es.ts`.
CL-078 | ACEPTA | no está en el paquete | Actualizar `FICHA_TIENDA_BORRADOR.md` y notas del revisor al catálogo vigente de 10 productos sin precios.
CL-079 | MODIFICA | no está en el paquete | Preparar dominio propio para la API antes de publicar sin cambiar entorno hoy ni activar cobro.
CL-080 | MODIFICA | no está en el paquete | Facilitar entrega de plan de demostración en compras sandbox para revisión de tienda sin alterar reglas.
CL-081 | ACEPTA | src/app/supplement.tsx:334-338 | Completar revisión editorial de las 6 fichas `inReview` contra fuentes oficiales antes de mostrar dosis.
CL-082 | MODIFICA | src/lib/supplements.ts:235-248 | Ordenar o separar fichas sin etiqueta de evidencia manteniendo solo etiquetas fuerte y moderada sin frases negativas.
CL-083 | ACEPTA | src/app/(tabs)/plans.tsx:78-89 | Eliminar menciones residuales de 16 semanas en textos de planes manteniendo duraciones aprobadas.
CL-084 | ACEPTA | src/app/(tabs)/coach.tsx:216 | Cambiar «Plan aumento de glúteos» a «Plan Glúteos» y atribuir el chequeo directo a «tu coach».
CL-085 | MODIFICA | src/app/plan-product.tsx:71-76 | Mostrar duración como «1, 2 o 3 meses (4, 8 o 12 semanas)» sin equiparar mes calendario a 28 días.
CL-086 | ACEPTA | src/app/plan-eligibility.tsx:186 | Eliminar referencia a revisión por nutricionista en `plan-eligibility` dejando solo nota de ejemplo.
CL-087 | ACEPTA | src/i18n/es.ts:635-636 | Sustituir etiquetas técnicas de fuentes de alimentos por nombres claros conservando crédito en la ficha.
CL-088 | MODIFICA | no está en el paquete | Filtrar porciones confusas de USDA por defecto sin eliminar equivalencias respaldadas ni registros previos.
CL-089 | ACEPTA | no está en el paquete | Añadir platos dominicanos faltantes (yaroa, domplines, chenchén, lerenes) con porciones claras.
CL-090 | MODIFICA | src/lib/planPdf.ts:138 | Evaluar tamaño Carta frente a A4 para PDF en español sin romper el diseño de impresión vigente.
CL-091 | ACEPTA | src/i18n/es.ts:3020 | Sustituir la jerga interna «ronda» en la ficha del reto por redacción clara sobre repetir menú.
CL-092 | ACEPTA | no está en el paquete | Validar y mostrar la fecha de última revisión de fuentes en cada ficha de suplemento.
CL-093 | MODIFICA | src/app/(tabs)/coach.tsx:49,108,120-128 | Retirar ramas del escalón Coach retirado usando acceso de plan activo y conservando datos previos.
CL-094 | MODIFICA | src/config.ts:140 | Retirar flujo muerto de canje de códigos tras revisar dependencias y conservando historial previo.
CL-095 | MODIFICA | src/app/macros.tsx:18-38,60 | Simplificar decisiones de acceso en Macros usando `useAccess` y retirando `accessContract.ts` si queda sin uso.
CL-096 | ACEPTA | src/app/(tabs)/settings.tsx:439,763 | Eliminar la fila duplicada de «Diagnóstico» al final de Ajustes dejando solo la de Ayuda.
CL-097 | ACEPTA | src/config.ts:202 | Eliminar la constante obsoleta `FREE_HISTORY_DAYS` y sus comentarios asociados conservando diario gratis.
CL-098 | MODIFICA | src/i18n/es.ts:299 | Detectar y limpiar claves de traducción sin uso protegiendo claves interpoladas o dinámicas.
CL-099 | MODIFICA | src/app/(tabs)/coach.tsx:44,49 | Retirar lógica no usada de `tiers.ts` manteniendo lectura de escalones antiguos en `access.ts` sin anuncios.
CL-100 | ACEPTA | src/app/onboarding.tsx:138-155 | Iniciar bienvenida directamente en modo Simple dejando el cambio a Vista completa en Ajustes.
~~~

## GEM-C: cuatro observaciones textuales de Gemini

~~~text
GEM-C01 | Planes · venta | alta | src/app/plan-eligibility.tsx:99 | `if (!FEATURES.plansPreview) return null;` bloquea toda la pantalla de elegibilidad en compilaciones de tienda cuando `plansStore` se active sin vista previa | Cambiar condición a `if (!(FEATURES.plansStore || FEATURES.plansPreview)) return null;` y cubrir en prueba unitaria junto con `plan-product.tsx`.
GEM-C02 | Textos · planes | media | src/i18n/es.ts:2942,2945 | Los estados `inReview` y `notViable` en `es.ts` nombran literalmente a «Marcos» en vez de interpolar `{{coach}}`, rompiendo la atribución cuando atiende Génesis | Sustituir «Marcos» por `{{coach}}` pasando `{ coach }` en el renderizado y verificar ambas coaches en ES/EN.
GEM-C03 | Chat · privacidad | media | src/i18n/es.ts:800-801 | Los mensajes de alerta de llave cambiada (`coachKey.changed` y `coachKey.unavailable`) nombran fijo a «Marcos» en lugar de la coach asignada | Interpolación con `{{coach}}` según la coach vinculada al servicio activo y prueba de renderizado con ambos nombres.
GEM-C04 | Ajustes · datos | baja | src/lib/backup.ts:41-43 | `DEVICE_ONLY_KV` excluye `checkinReminder` y `checkinSent`, pero el usuario no recibe aviso al restaurar respaldo de que debe reconfigurar el recordatorio semanal | Añadir nota informativa tras restaurar respaldo indicando revisar recordatorios locales y verificar en flujo de restauración.
~~~

## Ranking operativo validado (001–050: Top 50; 051–179: resto)

~~~text
001 | GPT-085 | Probar teclado y letra grande en ZTE sin tapar controles
002 | GPT-083 | Ejecutar recorrido físico con TalkBack fuera de Macros y Suplementos
003 | GPT-088 | Medir memoria sostenida en ZTE tras uso repetido prolongado
004 | GPT-001 | Añadir prueba repetible de regresión para Registrar tras candidata-14
005 | CL-011 | Reproducir pérdida del primer toque tras desplazar en ZTE físico
006 | CL-043 | Añadir freezeOnBlur en pestañas y medir memoria con dumpsys
007 | GPT-090 | Sacar agregados de progreso del camino crítico inicial de Hoy
008 | GPT-089 | Validar carga bajo demanda de demostraciones con límite de memoria
009 | GPT-091 | Medir tamaño de paquete y arranque frente a base previa
010 | CL-044 | Cargar suplementos con índice ligero y liberar caché al salir
011 | CL-045 | Apagar animaciones decorativas en equipos con poca memoria medida
012 | CL-046 | Medir descarga real de AAB antes de separar videos
013 | GPT-064 | Probar idempotencia ante reintentos, duplicados y desorden de eventos
014 | CL-017 | Enviar liberación de cupo reservado al cancelar o fallar pago
015 | GPT-065 | Validar flujo de borrado sin recibo en cuentas gratuitas
016 | GPT-066 | Ensayar migración con copia previa y verificación de recuentos
017 | DS-022 | Centralizar resolución autoritativa de acceso y cuotas en servidor
018 | CL-063 | Exportar copia diaria a R2 y probar restauración aislada
019 | CL-064 | Configurar alertas de fallo del cron diario sin datos sensibles
020 | CL-014 | Mostrar ficha de producto cuando plansStore esté activo sin vista previa
021 | CL-015 | Desacoplar FEATURES.chat de EXPO_PUBLIC_PLANS_PREVIEW sin activar cobro
022 | CL-016 | Construir filas de Planes desde catálogo publicado pasando línea
023 | GPT-068 | Verificar exclusión de funciones no activas en binario firmado
024 | GPT-069 | Probar con prueba unitaria que el precio sale de la tienda
025 | GPT-073 | Armar paquete reproducible de revisión de tienda por fase
026 | DS-006 | Ajustar fase de lanzamiento por familia de producto sin cobro
027 | DS-009 | Declarar tipo de compra por SKU antes de crear en consola
028 | DS-037 | Comprobar comportamiento de ATT y anuncios antes de publicar build
029 | CL-077 | Incluir textos de ejemplo de es.ts en verify:store
030 | CL-078 | Actualizar borrador de ficha y notas de revisión al catálogo
031 | CL-086 | Eliminar referencia a revisión por nutricionista en elegibilidad y textos
032 | CL-083 | Quitar menciones residuales de dieciséis semanas en textos de planes
033 | CL-084 | Cambiar a Plan Glúteos y chequeo directo con tu coach
034 | CL-093 | Quitar ramas de escalón Coach retirado usando plan activo
035 | CL-094 | Retirar rutas, pantalla y bandera muertas de canje de códigos
036 | CL-095 | Reemplazar decisiones inventadas en Macros por useAccess y limpiar contrato
037 | CL-099 | Retirar código muerto de tiers.ts conservando lectura de escalones
038 | CL-096 | Quitar fila duplicada de Diagnóstico al final de Ajustes
039 | CL-097 | Eliminar constante obsoleta FREE_HISTORY_DAYS y comentarios asociados
040 | CL-003 | Liberar gráfica de peso en treinta y noventa días en Progreso
041 | CL-012 | Interpolar nombre de la coach asignada en chat y avisos
042 | CL-009 | Mostrar nota local fuera de horario RD al enviar mensaje
043 | CL-010 | Crear guía de cuatro pasos antes de cambiar de teléfono
044 | CL-059 | Añadir advertencia de no enviar datos de salud al grupo
045 | CL-060 | Añadir casilla obligatoria de dieciocho años cumplidos antes de comprar
046 | CL-061 | Activar FLAG_SECURE en Android solo en fotos de progreso y chequeo
047 | CL-068 | Añadir flujo de GitHub Actions con tsc, pruebas y verify:store
048 | GPT-003 | Mostrar fecha destino antes de guardar comida en otro día
049 | GPT-005 | Indicar exactamente qué revierte Deshacer en el mensaje de confirmación
050 | GPT-008 | Distinguir origen de créditos restantes entre compra y análisis
051 | GPT-011 | Separar estimaciones de alimento crudo frente a cocido sin mezclar
052 | GPT-014 | Versionar metas desde una fecha sin recalcular semanas cerradas
053 | GPT-017 | Distinguir peso total de peso por lado en récords de rutina
054 | GPT-018 | Reanudar sesión mostrando referencia al último descanso completado
055 | GPT-034 | Detallar qué incluye Solo rutina frente a Solo dieta
056 | GPT-043 | Explicar fin de plan aclarando que datos y rutinas quedan
057 | GPT-044 | Guardar borrador local de chequeo semanal ante mala conexión
058 | GPT-045 | Separar fecha del próximo ajuste de fecha de vencimiento
059 | CL-001 | Mostrar tarjeta de reto de veintiocho días en Hoy sin duplicar
060 | CL-002 | Añadir línea de saldo calórico en Registrar respetando ocultar números
061 | CL-004 | Programar vibración y notificación local cancelable al terminar descanso
062 | CL-005 | Añadir paso opcional de recordatorios al final de bienvenida
063 | CL-006 | Sugerir porción del reto según meta con topes validados
064 | CL-007 | Añadir modismos dominicanos de cantidad en voz con etiqueta supuesta
065 | CL-008 | Añadir combos de temporada con alimentos existentes del catálogo
066 | CL-013 | Proteger racha en fechas festivas señaladas sin alterar feriados
067 | CL-018 | Añadir botón de renovar un mes cuando esté habilitado
068 | CL-019 | Programar aviso local cinco días antes del fin del plan
069 | CL-020 | Añadir botón de aviso el lunes sin mostrar cupos
070 | CL-021 | Mostrar resumen al terminar reto con repetir, planes y compartir
071 | CL-022 | Añadir viñeta de beneficios sin anuncios en fichas de producto
072 | CL-023 | Añadir bloque de qué pasa al terminar en ficha del producto
073 | CL-024 | Aclarar que los treinta días post-plan son para dudas
074 | CL-025 | Añadir línea de ayuda sobre métodos de pago en tienda
075 | CL-026 | Mostrar invitación suave descartable tras catorce días sin plan activo
076 | CL-027 | Alinear política de devoluciones con decisión de tienda y propietario
077 | CL-028 | Añadir restaurar compras en Planes y ficha de producto
078 | CL-085 | Mostrar duraciones en meses con semanas entre paréntesis
079 | CL-087 | Renombrar títulos de resultados manteniendo procedencia en la ficha
080 | CL-088 | Filtrar medidas raras de USDA en porciones por defecto
081 | CL-089 | Añadir fichas de yaroa, domplines, chenchén y lerenes
082 | CL-090 | Evaluar tamaño Carta frente a A4 para PDF en español
083 | CL-091 | Sustituir palabra interna ronda por texto claro en reto
084 | CL-092 | Validar y mostrar fecha de última revisión de fuentes
085 | CL-098 | Añadir prueba que detecte claves de traducción sin uso
086 | CL-100 | Empezar bienvenida siempre en Simple dejando cambio en Ajustes
087 | GPT-053 | Vincular plantillas a objetivo, nivel y equipo en Central
088 | GPT-060 | Registrar motivo operativo en cambios de estado en Central
089 | GPT-075 | Alinear avisos y formularios de privacidad con flujos por fase
090 | GPT-092 | Completar ficha editorial de platos dominicanos con receta y rendimiento
091 | GPT-093 | Trazar fotos y videos editoriales por identificador en contenido
092 | GPT-094 | Añadir alternativas dominicanas en guías sin falsear equivalencias
093 | GPT-095 | Añadir ficha rápida de recursos y bibliografía con permiso
094 | GPT-096 | Alertar en el editor ante usos visuales dudosos a tamaño real
095 | GPT-097 | Unificar nombres de secciones y acciones en español e inglés
096 | GPT-098 | Detectar promesas médicas o absolutas antes de publicar textos
097 | GPT-100 | Mostrar qué cambió sin dar por cerrados puntos pendientes
098 | GEM-002 | Verificar reordenamiento de bloques en Hoy en ZTE sin cambiar Registrar
099 | GEM-027 | Auditar consistencia ES/EN por ID en registros de suplementos
100 | GEM-028 | Mostrar estado claro y opción quitar ante ítems retirados
101 | GEM-031 | Añadir selector opcional de ángulo en fotos de chequeo
102 | GEM-034 | Ampliar exportación con vista previa a peso y medidas
103 | GEM-036 | Validar los diez productos con duraciones y reglas exactas
104 | GEM-042 | Unificar seguimiento en chat de app y grupo de reto
105 | GEM-044 | Usar withinCoachHours en chatView para avisar reanudación tras cierre
106 | GEM-045 | Refinar estados de fotos de chequeo sin abrir adjuntos libres
107 | GEM-046 | Definir y aplicar comportamiento del chat tras vencer el plan
108 | GEM-050 | Calcular ciclo de ajuste cada veintiocho días sin mostrar vencido
109 | GEM-052 | Separar control de acceso y credenciales por coach en Central
110 | GEM-055 | Usar marca temporal del servidor para corte 18:00 y entrega
111 | GEM-057 | Implementar registro de auditoría para cambios operativos de estado
112 | GEM-063 | Alinear precios y duraciones retiradas con documentación de tienda
113 | GEM-064 | Hacer visible Restaurar compras donde los textos lo indican
114 | GEM-066 | Contrastar borrador de ficha de tienda con catálogo y funciones
115 | GEM-069 | Ajustar textos de privacidad según estado real de cada build
116 | GEM-080 | Añadir prueba automática de contraste en temas claro y oscuro
117 | GEM-085 | Auditar peso y formato de imágenes restantes sin tocar originales
118 | GEM-090 | Añadir ayuda breve opcional en reparto de macros y grasa
119 | GEM-093 | Añadir dos ejemplos breves en estado vacío del chat activo
120 | GEM-094 | Corregir menciones residuales de dieciséis semanas en textos y comentarios
121 | GEM-095 | Unificar glosario de diez productos, herramientas y coaches
122 | GEM-099 | Verificar guía editorial de las quince áreas frente a glosario
123 | DS-033 | Completar prueba y flujo de borrado sin recibo en gratuitas
124 | DS-036 | Clasificar análisis con foto IA como dato de salud cuando aplique
125 | DS-038 | Aplicar políticas diferenciadas de retención para fotos, PDF y formularios
126 | DS-039 | Restringir acceso de coaches a conversaciones y PDF por alcance
127 | DS-043 | Mostrar fecha de vencimiento calculada del servicio en pantalla
128 | DS-044 | Mostrar hitos de ajuste cada veintiocho días durante vigencia
129 | DS-045 | Marcar explícitamente decisión pendiente entre un mes y veintiocho días
130 | DS-047 | Permitir recuperar PDF del plan desde el propio servicio
131 | DS-058 | Mostrar alerta visible de reembolso sobre el servicio afectado
132 | DS-070 | Añadir mini barra de total diario en Registrar comida
133 | DS-071 | Ocultar acceso a Avanzado cuando no esté disponible para compra
134 | DS-072 | Validar presets de actividad y ritmo en flujo de bienvenida
135 | DS-073 | Evitar tarjeta vacía en semáforo cuando faltan datos diarios
136 | DS-074 | Usar formateador único de porcentajes en resúmenes y metas
137 | DS-085 | Incluir medidas y fotos en exportación con vista previa
138 | DS-087 | Mostrar total diario sin duplicar listas en Hoy
139 | DS-089 | Conservar borrador al cambiar de pantalla en el flujo
140 | DS-098 | Bloquear publicación de borradores bilingües sin validación de QA
141 | DS-100 | Completar matriz sintética de QA por área y estado
142 | CL-029 | Usar selectores estructurados de alimentos y ejercicios en editor de planes
143 | CL-030 | Marcar ejercicios sin coincidencia con aviso accesible y sugerencias
144 | CL-031 | Calcular totales orientativos del día en editor de planes
145 | CL-032 | Limitar campo de semanas del plan a doce como máximo
146 | CL-033 | Añadir botones duplicar día y copiar semana en editor
147 | CL-034 | Adaptar campos y plantillas a Solo dieta y Solo rutina
148 | CL-035 | Añadir chequeo sin revisar y chequeo faltante en Necesitan atención
149 | CL-036 | Exportar e importar copia cifrada de notas y etiquetas locales
150 | CL-037 | Mover gestión de mensajes a Central tras validar acceso
151 | CL-038 | Bloquear Central tras diez minutos sin uso ocultando datos
152 | CL-039 | Crear comprobación guiada en tres pasos ante cambio de llave
153 | CL-040 | Ofrecer reenviar versión vigente del plan tras aceptar llave nueva
154 | CL-041 | Mostrar notificación de escritorio en Windows ante reembolso de compra
155 | CL-042 | Renombrar interfaz visible a Central Come Feliz manteniendo datos
156 | CL-049 | Quitar aria-live de main dejando avisos en estado y errores
157 | CL-050 | Restaurar foco tras redibujar en Central para teclado y lector
158 | CL-051 | Añadir etiquetas aria-label a campos numéricos del editor de retos
159 | CL-052 | Mover textos en código a archivos de traducción con prueba
160 | CL-053 | Permitir resumen escrito opcional en notas de voz del coach
161 | CL-054 | Pasar generateTaggedPDF en printToPDF si Electron lo admite
162 | CL-055 | Definir borrado diferido de plan_intakes tras decisión de Marcos
163 | CL-056 | Nombrar a Génesis Vargas y plazo de formulario en privacidad
164 | CL-062 | Documentar revisión periódica de Electron y aviso por antigüedad
165 | CL-065 | Mostrar recordatorio discreto si pasan más de treinta días sin respaldo
166 | CL-066 | Añadir guardar todas las fotos de progreso sin subirlas
167 | CL-067 | Incluir peso y series de entrenamiento en exportación CSV
168 | CL-069 | Añadir prueba de versión de tienda con vista previa apagada
169 | CL-070 | Añadir pruebas de elegibilidad con cupo lleno y sin respuesta
170 | CL-071 | Añadir flujo 7 de Maestro para Combos y receta
171 | CL-072 | Añadir flujos 8 y 9 de Maestro para respaldo y reto
172 | CL-081 | Completar revisión de seis fichas inReview empezando por whey-protein
173 | CL-082 | Ordenar o separar fichas sin etiqueta de evidencia sin frases negativas
174 | CL-073 | Documentar casos sandbox para ambas tiendas sin activar cobro
175 | CL-074 | Añadir prueba de humo de Central con servidor simulado
176 | CL-075 | Probar letra Muy grande y TalkBack en pantallas de cobro
177 | CL-076 | Probar restauración de respaldos de esquemas anteriores sin pérdida
178 | CL-079 | Evaluar dominio propio para el servidor antes de publicar
179 | CL-080 | Facilitar plan de demostración en compras sandbox para revisión
~~~

## Cierre de Gemini después de rectificar el ranking

El orden prioriza primero las pruebas físicas pendientes en ZTE, accesibilidad, memoria, integridad de servidor/cupos y compuertas de tienda antes de encender comercio, seguido de mejoras funcionales, editoriales y de la Central. Se excluyeron las propuestas marcadas como EN CONTRA, DUPLICADO DE o CHOCA CON DECISIÓN en la tabla rectificada, el CL-058 retirado y los ítems YA EXISTE sin un residual específico indispensable. Falta comprobar en código y en ejecución física las pantallas ausentes del paquete, las pruebas de regresión/integración y el comportamiento real en ZTE con teclado, TalkBack y memoria prolongada. Ningún prefijo queda ausente porque esta selección integra GPT, GEM, DS y CL según elegibilidad real sin cuotas fijas. Los cambios comerciales y de privacidad permanecen bloqueados o sujetos a decisión previa sin confundir QA 46 ejecutada con lo pendiente en candidata-15.

## Anexo A: respuesta textual inicial GEM al monolito, de cobertura parcial

~~~text
GEM-001 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Textos en src/i18n/es.ts:530-571; pantalla Hoy no está en el paquete para contrastar a Claude.
GEM-002 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Cadenas de inicio/Hoy en src/i18n/es.ts:3,24,548; pantalla Hoy no está en el paquete para validar diseño G1.
GEM-003 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Claves de comidas en src/i18n/es.ts:129-134,538,556; componente de selector no está en el paquete.
GEM-004 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Avisos de datos faltantes en src/i18n/es.ts:684,723-725; lógica de ficha/totales no está en el paquete.
GEM-005 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Textos de compartir día en src/i18n/es.ts:767-783 y permiso en app.config.ts:57-58; vista de compartir no está en el paquete.
GEM-006 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Banner/anuncios en app.config.ts:16-25,232-242, src/config.ts:92-95 y src/i18n/es.ts:1526; pantallas no están en el paquete.
GEM-007 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Textos de mes/días en src/i18n/es.ts:535-536,2658-2677; pantalla Hoy no está en el paquete para verificar lo que afirma Claude.
GEM-008 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Textos de porciones en src/i18n/es.ts:710-721,2755-2766; datos de alimentos locales no están en el paquete.
GEM-009 | CORRIGE | PARCIAL | src/config.ts:69-85,121-161,197-199 | Claves de herramientas y planes en src/i18n/es.ts:397-400,1292-1339; pantalla de compra no está en el paquete.
GEM-010 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Cadenas de saldo/créditos IA en src/i18n/es.ts:1050-1051,1078-1083,1286; código del contador no está en el paquete.
GEM-011 | CORRIGE | PARCIAL | src/config.ts:74-75 | Texto de paquete 30 fotos en src/i18n/es.ts:1081,1287-1290; pantalla de compra no está en el paquete.
GEM-012 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Textos de masa magra y grasa en src/i18n/es.ts:422-424,455,480-481,498; fórmula de macros no está en el paquete.
GEM-013 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Ritmos y avisos en src/i18n/es.ts:464-469,478-479; calculadora no está en el paquete para confirmar lo que dice Claude.
GEM-014 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Textos de revisión de porción en src/i18n/es.ts:668-684,700; pantalla de ficha de alimento no está en el paquete.
GEM-015 | CORRIGE | PARCIAL | metro.store-stubs.js:7-17,24-37 | Textos de biblioteca y videos en src/i18n/es.ts:3237-3283; pantallas de Rutina no están en el paquete.
GEM-016 | CORRIGE | PARCIAL | src/config.ts:69-73,161,174 | Rutina avanzada y completa en config; no está en el paquete el archivo de catálogo ni pantallas de Rutina.
GEM-017 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Textos de mapa corporal, series y récords en src/i18n/es.ts:1900-2045; pantallas de Rutina no están en el paquete.
GEM-018 | CORRIGE | YA EXISTE | scripts/verify-store-bundle.mjs:51-70,170-182 | También en metro.store-stubs.js:15-37; falta verificar AAB/IPA firmado manualmente como indica verify-store-bundle.mjs:14.
GEM-019 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Textos de récord personal en src/i18n/es.ts:1977-1981,2000-2003; lógica de récords no está en el paquete.
GEM-020 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Mensajes de rutinas/series en src/i18n/es.ts:2004-2032,2109-2147; base SQLite y acceso no están en el paquete.
GEM-021 | ACEPTA | NO ESTÁ EN EL PAQUETE | no está en el paquete | Coincido en retirar reservar espacio vacío sin programas; pantallas de Rutina no están en el paquete.
GEM-022 | CORRIGE | PARCIAL | scripts/build-local-nutrients.js:5-6,27-48 | Niveles fuerte/moderada en src/i18n/es.ts:2263-2266,2400; pantallas y datos de suplementos no están en el paquete.
GEM-023 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Textos de bloqueo en sustancias de riesgo en src/i18n/es.ts:2291-2292,2327-2341; código de Suplementos no está en el paquete.
GEM-024 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Cadenas de dosis, UL y riesgo en src/i18n/es.ts:2270-2280,2375-2389; ficha de suplemento no está en el paquete.
GEM-025 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Aviso de rol en src/i18n/es.ts:2246,2284,2966,3006; pantalla del catálogo de suplementos no está en el paquete.
GEM-026 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Etiquetas de filtro de evidencia en src/i18n/es.ts:2352-2356; componente de filtros no está en el paquete.
GEM-027 | CORRIGE | PARCIAL | src/i18n/index.ts:23-28, app.config.ts:107-110 | es.ts está completo pero en.ts no está en el paquete ni las fichas de suplementos para cotejar ES/EN.
GEM-028 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Cadenas de lista de suplementos en src/i18n/es.ts:2285-2315; lógica de «Mis suplementos» no está en el paquete.
GEM-029 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Textos de peso, medidas, fotos y comparador en src/i18n/es.ts:2638-2657,2709-2754; pantallas no están en el paquete.
GEM-030 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Cadenas de bloqueo avanzado en src/i18n/es.ts:1175-1176,2655-2656; lógica de vencimiento y Progreso no está en el paquete.
GEM-031 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Textos de fotos en chequeo en src/i18n/es.ts:899-900,909-924; componente de chequeo no está en el paquete.
GEM-032 | ACEPTA | NO ESTÁ EN EL PAQUETE | no está en el paquete | Retiro por duplicado de GEM-098; textos en src/i18n/es.ts:3025,3036,3215, pero pantallas de retos/planes no están en el paquete.
GEM-033 | CORRIGE | PARCIAL | src/config.ts:108-119,148-155, scripts/verify-store-bundle.mjs:41-48,156-182 | Textos de ejemplo en src/i18n/es.ts:2984-2995,3007,3147; Central y planes no están en el paquete.
GEM-034 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Exportación CSV en src/i18n/es.ts:1404-1405,1459-1460; código de exportación no está en el paquete para confirmar lo que dice Claude.
GEM-035 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Cadenas de filas de planes/retos en src/i18n/es.ts:2973-3002,3059-3096; pantalla de planes no está en el paquete.
GEM-036 | CORRIGE | PARCIAL | src/config.ts:194-199 | Textos mencionan 16 semanas en src/i18n/es.ts:2975,2989; catálogo de servicios no está en el paquete.
GEM-037 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Cadenas de Glúteos en src/i18n/es.ts:2977-2978,2998-2999,3059-3071; catálogo de precios no está en el paquete para verificar cifras.
GEM-038 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Regla de 18:00 y 2 días laborables en src/i18n/es.ts:3033,3067,3079,3091; lógica de cálculo no está en el paquete.
GEM-039 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Feriados en entrega en src/i18n/es.ts:3033,3067,3079,3091; función de días laborables no está en el paquete.
GEM-040 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Ajuste cada 28 días en src/i18n/es.ts:3032,3066; lógica de planes y Central no están en el paquete.
GEM-041 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Cadenas de solo rutina y solo dieta en src/i18n/es.ts:223-226,2979-2980,3072-3095; catálogo y pantallas no están en el paquete.
GEM-042 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Textos de chat y WhatsApp del reto en src/i18n/es.ts:806,825-826,831,853; pantallas de chat/retos no están en el paquete.
GEM-043 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Horario RD y domingo libre en src/i18n/es.ts:864,3031,3065,3078,3090; componente de chat no está en el paquete.
GEM-044 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Mensajes del chat en src/i18n/es.ts:805-812,864; lógica de horario en servidor/app no está en el paquete.
GEM-045 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Adjuntos de chequeo y chat en src/i18n/es.ts:816-822,899-900,916-920; flujos de adjuntos no están en el paquete.
GEM-046 | CORRIGE | PARCIAL | server/migrations/0019_chat_pdf.sql:6-22 | Cierre/30 días en src/i18n/es.ts:1001-1002; código de chat y retención no está en el paquete.
GEM-047 | ACEPTA | NO ESTÁ EN EL PAQUETE | no está en el paquete | Retiro por duplicado de GEM-098; código de la Central y del asistente no está en el paquete.
GEM-048 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Cadenas de entrega y fecha límite en src/i18n/es.ts:2902,2942,3033; código de la Central no está en el paquete.
GEM-049 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Textos de línea y duración en src/i18n/es.ts:2972-2990,3011-3012,3097-3098; función productLabel no está en el paquete.
GEM-050 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Solo aparecen cadenas de «cada 28 días» en src/i18n/es.ts:3032,3066; código de la Central no está en el paquete.
GEM-051 | CORRIGE | PARCIAL | server/migrations/0023_services_catalog.sql:23 | Filtro de compras de prueba no está en el paquete para verificar lo que afirma Claude.
GEM-052 | CORRIGE | PARCIAL | server/migrations/0020_plan_pdf_two_coaches.sql:10-12 | La migración confirma que el campo coach no es control de acceso; código de Central/servidor no está en el paquete.
GEM-053 | ACEPTA | NO ESTÁ EN EL PAQUETE | no está en el paquete | Retiro añadir aviso extra en Central sobre «sin anuncios»; Central y lógica de derechos no están en el paquete.
GEM-054 | CORRIGE | PARCIAL | server/migrations/0021_plan_versions.sql:1-18 | Textos de versiones/PDF en src/i18n/es.ts:956-977; código de la Central no está en el paquete.
GEM-055 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | El resto de server/src más allá de analyze.ts:69 no está en el paquete para verificar cálculo de plazo.
GEM-056 | CORRIGE | PARCIAL | server/migrations/0023_services_catalog.sql:19 | Claves de idempotencia no están en el paquete para contrastar la afirmación de Claude.
GEM-057 | CORRIGE | PARCIAL | server/migrations/0018_plan_intakes.sql:1-32, server/migrations/0023_services_catalog.sql:33-37 | Auditoría operativa de cambios de estado no está en el paquete.
GEM-058 | CORRIGE | PARCIAL | server/migrations/0019_chat_pdf.sql:1-40, server/migrations/0020_plan_pdf_two_coaches.sql:3-8, server/migrations/0022_checkin_photos.sql:1-7 | R2 no aparece en migraciones 0018-0023 (usan D1/tablas); rutas del Worker no están en el paquete.
GEM-059 | CORRIGE | PARCIAL | src/config.ts:74-75, server/migrations/0023_services_catalog.sql:18-27 | Textos de fotos IA en src/i18n/es.ts:1078-1082,1286-1290; lógica de cuotas no está en el paquete.
GEM-060 | CORRIGE | PARCIAL | package.json:75, server/package.json:10 | Solo se listan nombres de pruebas sin contenido; suites de compra/borrado no están en el paquete.
GEM-061 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Mensajes de reintento/conexión en src/i18n/es.ts:18-19,641,811,860-861; pantallas y SQLite no están en el paquete.
GEM-062 | CORRIGE | PARCIAL | app.config.ts:271, src/config.ts:60-85,135-161 | Cobro solo en app en textos src/i18n/es.ts:1294-1302,1317,3043; código de compras no está en el paquete.
GEM-063 | CORRIGE | PARCIAL | src/config.ts:69-85,197-199, server/migrations/0023_services_catalog.sql:1-46 | Cadenas antiguas en src/i18n/es.ts:394-396,1216,2972,2989,2998; archivo de catálogo no está en el paquete.
GEM-064 | CORRIGE | PARCIAL | src/config.ts:161 | Restaurar compras en src/i18n/es.ts:1317,1323-1325,1394,1493; pantallas de compra y ajustes no están en el paquete.
GEM-065 | CORRIGE | PARCIAL | plugins/withBackupRules.js:1-77 | Textos de respaldo vs. restaurar en src/i18n/es.ts:1394-1398,1408,2701-2706; código de respaldo no está en el paquete.
GEM-066 | CORRIGE | PARCIAL | scripts/verify-store-bundle.mjs:1-184, src/config.ts:108-175 | Fichas de tienda y política completa no están en el paquete para contrastar con el binario.
GEM-067 | CORRIGE | PARCIAL | app.config.ts:271, src/config.ts:157-161 | plansStore: false en src/config.ts:161; falta ver el uso de plansStore en pantallas y servidor.
GEM-068 | CORRIGE | PARCIAL | scripts/verify-store-bundle.mjs:1-184, scripts/check-qa-config.cjs:1-187 | Documentación de tienda/revisión no está en el paquete para verificar su actualización.
GEM-069 | CORRIGE | PARCIAL | app.config.ts:39,196-208, src/config.ts:108-119,163-168 | Textos de chat/privacidad en src/i18n/es.ts:807,875,917,2699-2700; política completa no está en el paquete.
GEM-070 | CORRIGE | PARCIAL | app.config.ts:164-169, plugins/withBackupRules.js:4-53, modules/backup-exclusion/ios/BackupExclusionModule.swift:3-29 | Textos en src/i18n/es.ts:1212-1213,1258,1393,2696,2701-2706; flujos de respaldo/WhatsApp no están en el paquete.
GEM-071 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Borrado de datos del teléfono en src/i18n/es.ts:1438-1458; ruta /v1/device/delete-data no está en el paquete.
GEM-072 | CORRIGE | PARCIAL | app.config.ts:284-288, plugins/withQaNoPush.cjs:1-16 | Textos sin detalle en notificaciones en src/i18n/es.ts:847,2308,2950; código de notificaciones no está en el paquete.
GEM-073 | CORRIGE | PARCIAL | server/migrations/0020_plan_pdf_two_coaches.sql:6, server/migrations/0022_checkin_photos.sql:4 | Textos de fotos en src/i18n/es.ts:917-918,2685,2689-2690,2700,2738; flujos reales no están en el paquete.
GEM-074 | ACEPTA | NO ESTÁ EN EL PAQUETE | no está en el paquete | Retiro por duplicado de GEM-020; textos de conservación en src/i18n/es.ts:1395,1408,1415,2004; código de estados no está en el paquete.
GEM-075 | CORRIGE | PARCIAL | app.config.ts:187-230, src/config.ts:97-101 | Textos de consentimiento en src/i18n/es.ts:1070-1075,1469-1474,2690-2691; lógica de consentimiento no está en el paquete.
GEM-076 | CORRIGE | PARCIAL | src/i18n/es.ts:2394-2395,282-283,372-373,1985,1987 | Se ven cadenas A11y y «nueva pestaña» en es.ts; falta el código de pantallas y prueba física de TalkBack.
GEM-077 | CORRIGE | PARCIAL | plugins/withLowMemoryRelief.js:2-56 | Textos de registro en src/i18n/es.ts:598-665; falta el código de Registrar comida y prueba física en ZTE.
GEM-078 | CORRIGE | PARCIAL | src/i18n/es.ts:1348-1353 | Claves de tamaño de letra en es.ts; falta el código de escalado tipográfico y prueba física en ZTE.
GEM-079 | CORRIGE | PARCIAL | src/i18n/index.ts:22-28, src/i18n/es.ts:1-3404 | es.ts está completo, pero en.ts y las pruebas de traducción no están en el paquete.
GEM-080 | CORRIGE | PARCIAL | app.config.ts:48,177-184, src/i18n/es.ts:317-321,1354-1358 | Temas claro/oscuro y textos en es.ts; pantallas y medición de contraste no están en el paquete.
GEM-081 | ACEPTA | PARCIAL | src/i18n/es.ts:250,282,369,378,2116,2281,2359,2363 | Retiro por duplicado de GEM-076; existen etiquetas A11y en es.ts, pero componentes no están en el paquete.
GEM-082 | CORRIGE | PARCIAL | plugins/withLowMemoryRelief.js:1-98, app.config.ts:170-172 | Plugin de memoria en Android está en el paquete; falta medición prolongada en ZTE.
GEM-083 | CORRIGE | PARCIAL | plugins/withLowMemoryRelief.js:4-20,47-55, scripts/bundle-exercise-media.js:1-82 | Fresco y empaquetado de medios en config/scripts; componentes de lista/imagen no están en el paquete.
GEM-084 | ACEPTA | PARCIAL | plugins/withLowMemoryRelief.js:1-98, plugins/withBackupRules.js:1-77 | Retiro por duplicado de GEM-082; falta medición en ZTE con protocolo fijo.
GEM-085 | CORRIGE | PARCIAL | scripts/migrate-higgsfield-selection.js:16-20,100-138,162-186 | Conversión a WebP en script; activos y medición de peso real no están en el paquete.
GEM-086 | CORRIGE | NO ESTÁ EN EL PAQUETE | no está en el paquete | Cadenas de búsqueda de alimentos/suplementos en src/i18n/es.ts:622-646,2348-2366; listas no están en el paquete.
GEM-087 | DEFIENDE | PARCIAL | package.json:75-81, server/package.json:10 | Mantengo aplazar CI pesado ahora; no está en el paquete la carpeta .github ni pruebas automatizadas.
GEM-088 | CORRIGE | PARCIAL | scripts/build-generic-foods.js:5-6,123-141,194 | Textos de porciones/platos en src/i18n/es.ts:519,746,756-766,1122,1580-1581; catálogo de platos locales no está en el paquete.
GEM-089 | ACEPTA | PARCIAL | src/i18n/es.ts:1200-1201,2246,2284,2966,3006 | Retiro por duplicado de GEM-098; rol literal está en es.ts, pero pantallas no están en el paquete.
GEM-090 | CORRIGE | PARCIAL | src/i18n/es.ts:74-76,423,447,497,720-721,1708-1713 | Existen textos de ayuda/aviso en es.ts; falta el código de pantallas para ver qué falta.
GEM-091 | CORRIGE | PARCIAL | src/i18n/es.ts:2779-2782,2842,2986,3016-3026,3150-3216 | Textos de reto de 28 días en es.ts; pantallas de retos no están en el paquete para verificar residuos de 21 días.
GEM-092 | CORRIGE | PARCIAL | src/i18n/index.ts:22-28 | Regla editorial válida, pero en.ts y el flujo de revisión de textos no están en el paquete.
GEM-093 | CORRIGE | PARCIAL | app.config.ts:39,196-208, src/config.ts:142-146,162-168 | Chat apagado por defecto en config y textos en es.ts:785-796,810,852; pantallas de chat no están en el paquete.
GEM-094 | CORRIGE | PARCIAL | src/config.ts:194-199 | Se ve «4, 8 o 12 semanas» en src/i18n/es.ts:2975,2989; falta el archivo de catálogo de servicios para revisar duraciones.
GEM-095 | CORRIGE | PARCIAL | src/config.ts:69-85,194-199, src/i18n/es.ts:392-400,2964-3100 | Existen claves de niveles y planes en es.ts; catálogo de servicios no está en el paquete.
GEM-096 | CORRIGE | PARCIAL | src/i18n/es.ts:6-8,88,616,1428-1434,2025,2137,3173 | Textos de deshacer y confirmación en es.ts; componentes de UI no están en el paquete.
GEM-097 | CORRIGE | PARCIAL | src/i18n/es.ts:5,19,22,811,830,856,1083-1095,1320,1326-1333 | Mensajes de error claros en es.ts; falta código de pantallas para comprobar conservación de borradores.
GEM-098 | CORRIGE | PARCIAL | src/i18n/es.ts:82,2246,2284,2966,3025,3036,3053,3103,3215 | Textos de es.ts no muestran promesas de garantía ni 24/7; falta revisar el resto de archivos y la Central.
GEM-099 | CORRIGE | PARCIAL | src/i18n/es.ts:231-391,2242-2404,2678-2708 | Existen textos editoriales y de privacidad en es.ts; falta el código del glosario o guía editorial.
GEM-100 | ACEPTA | PARCIAL | scripts/verify-store-bundle.mjs:1-184, src/config.ts:108-175 | Retiro por duplicado de GEM-075; ficha de tienda y política completa no están en el paquete.
~~~

## Anexo B: ranking textual inicial antes de rectificar el insumo

~~~text
001 | GPT-085 | Verificar teclado y letra grande sin tapar controles
002 | GPT-083 | Probar navegación real con TalkBack en flujo físico
003 | GPT-088 | Medir memoria sostenida en ZTE tras uso repetido
004 | GPT-001 | Cerrar regresión de Registrar tras corrección de candidata-14[cite: 6, 7]
005 | CL-011 | Reproducir primer toque tras desplazar en ZTE físico[cite: 1, 6]
006 | CL-043 | Medir memoria y estado con freezeOnBlur en ZTE[cite: 2, 6]
007 | GPT-090 | Verificar que agregados no bloqueen camino crítico Hoy[cite: 6, 7]
008 | GPT-089 | Validar carga bajo demanda con presupuesto de memoria[cite: 6, 7]
009 | GPT-091 | Medir tamaño y arranque frente a base previa[cite: 6, 7]
010 | CL-044 | Verificar liberación de caché al salir de Suplementos[cite: 2, 6]
011 | CL-045 | Medir ahorro real en equipos con poca memoria[cite: 2, 6]
012 | CL-046 | Medir descarga real de paquete antes de tocar videos[cite: 2, 6]
013 | GPT-064 | Probar reintentos, duplicados y desorden de eventos idempotentes[cite: 6, 7]
014 | GPT-063 | Verificar reserva de cupo sin carreras concurrentes[cite: 6, 7]
015 | CL-017 | Soltar cupo reservado al cancelar o fallar pago[cite: 1, 6]
016 | GPT-062 | Verificar separación de derechos y aislamiento de acceso[cite: 6, 7]
017 | GPT-065 | Validar seguimiento de borrado sin comprobante de compra[cite: 6, 7]
018 | GPT-066 | Ensayar migración con respaldo y verificación de recuentos[cite: 6, 7]
019 | GPT-067 | Definir métricas de salud por ruta sin contenido[cite: 6, 7]
020 | CL-063 | Programar copia diaria en R2 y probar restauración[cite: 3, 6]
021 | CL-064 | Configurar alertas de fallos diarios sin datos sensibles[cite: 3, 6]
022 | CL-014 | Mostrar ficha de producto cuando compra esté activa[cite: 1, 6]
023 | CL-015 | Separar interruptor de chat del de vista previa[cite: 1, 6]
024 | CL-016 | Generar filas de tienda desde catálogo publicado vigente[cite: 1, 6]
025 | GPT-068 | Verificar exclusión de funciones apagadas en binario final[cite: 6, 7]
026 | GPT-069 | Confirmar que precios visibles provienen de la tienda[cite: 6, 7]
027 | GPT-070 | Mostrar estado claro al ejecutar restaurar compras[cite: 6, 7]
028 | GPT-071 | Clarificar créditos de fotos y alcance sin ambigüedad[cite: 6, 7]
029 | GPT-072 | Depurar textos, canjes y rutas de prueba en tienda[cite: 6, 7]
030 | GPT-073 | Preparar paquete reproducible de revisión por fase de tienda[cite: 6, 7]
031 | GPT-074 | Verificar apagado de anuncios y persistencia de derechos[cite: 6, 7]
032 | CL-077 | Detectar textos de ejemplo residuales en verify:store[cite: 4, 6]
033 | CL-078 | Actualizar borrador de ficha y notas de revisión[cite: 4, 6]
034 | CL-086 | Retirar mención de revisión nutricional no respaldada[cite: 4, 6]
035 | CL-083 | Eliminar referencias residuales de dieciséis semanas en textos[cite: 4, 6]
036 | CL-084 | Unificar nombre de Plan Glúteos y atribución de chequeo[cite: 4, 6]
037 | CL-093 | Retirar ramas del escalón Coach ya retirado[cite: 4, 6]
038 | CL-094 | Retirar rutas y flujos muertos de canje[cite: 4, 6]
039 | CL-095 | Unificar decisiones de acceso en pantalla de Macros[cite: 4, 6]
040 | CL-099 | Retirar lógica no usada de escalones antiguos[cite: 4, 6]
041 | CL-096 | Eliminar entrada duplicada de Diagnóstico en Ajustes[cite: 4, 6]
042 | CL-097 | Retirar constante obsoleta de días de historial gratuito[cite: 4, 6]
043 | CL-003 | Dejar gráfica de peso libre en treinta y noventa días[cite: 1, 6]
044 | CL-012 | Mostrar nombre de coach asignada en chat y avisos[cite: 1, 6]
045 | CL-009 | Mostrar aviso de horario RD fuera de atención[cite: 1, 6]
046 | CL-010 | Guiar pasos previos al cambio de teléfono sin pérdida[cite: 1, 6]
047 | CL-059 | Advertir no enviar datos de salud en grupo[cite: 3, 6]
048 | CL-060 | Pedir confirmación de mayoría de edad antes de comprar[cite: 3, 6]
049 | CL-061 | Ocultar vista previa reciente en fotos y chequeo[cite: 3, 6]
050 | CL-068 | Añadir comprobaciones automáticas de tipos, pruebas y tienda[cite: 3, 6]
051 | GPT-002 | Distinguir día sin registrar de día sin comidas[cite: 6, 7]
052 | GPT-003 | Mostrar fecha destino antes de guardar fuera de hoy[cite: 6, 7]
053 | GPT-004 | Editar porción desde fila sin recrear la comida[cite: 6, 7]
054 | GPT-005 | Indicar a qué aplica Deshacer en la confirmación[cite: 6, 7]
055 | GPT-006 | Guardar comida del diario como combo editable[cite: 6, 7]
056 | GPT-007 | Comparar sugerencia de foto con plato antes de guardar[cite: 6, 7]
057 | GPT-008 | Aclarar origen de créditos restantes sin mezclar análisis[cite: 6, 7]
058 | GPT-009 | Reconocer variantes locales sin cambiar alimento elegido[cite: 6, 7]
059 | GPT-010 | Separar medida casera de gramos en equivalencias[cite: 6, 7]
060 | GPT-011 | Distinguir crudo y cocido sin mezclar estimados[cite: 6, 7]
061 | GPT-012 | Revisar transcripción de voz antes de confirmar cantidad[cite: 6, 7]
062 | GPT-013 | Explicar factores al recalcular meta sin cambiar método[cite: 6, 7]
063 | GPT-014 | Versionar metas desde fecha sin alterar semanas cerradas[cite: 6, 7]
064 | GPT-015 | Nombrar zona muscular y ofrecer lista equivalente[cite: 6, 7]
065 | GPT-016 | Conservar variantes de ejercicio al compartir banco o equipo[cite: 6, 7]
066 | GPT-017 | Distinguir peso total de peso por lado en récords[cite: 6, 7]
067 | GPT-018 | Reanudar sesión indicando último descanso completado[cite: 6, 7]
068 | GPT-019 | Explicar sustitución por equipo sin alterar historial previo[cite: 6, 7]
069 | GPT-020 | Mostrar revisión efectiva del medio y su alternativa[cite: 6, 7]
070 | GPT-021 | Editar series en Sencillo sin activar opciones avanzadas[cite: 6, 7]
071 | CL-004 | Vibrar y programar aviso cancelable al acabar descanso[cite: 1, 6]
072 | GPT-022 | Mostrar nivel de evidencia junto al uso específico[cite: 6, 7]
073 | GPT-023 | Verificar bloqueo de Lo tomo en sustancias peligrosas[cite: 6, 7]
074 | GPT-024 | Separar porción de etiqueta del contenido activo[cite: 6, 7]
075 | GPT-025 | Registrar revisión de fuentes por lote en bitácora[cite: 6, 7]
076 | GPT-026 | Omitir etiquetas negativas conservando precauciones de seguridad[cite: 6, 7]
077 | GPT-027 | Expresar fuentes y fechas de revisión en lenguaje claro[cite: 6, 7]
078 | GPT-028 | Exportar lista privada de fichas marcadas sin perder historial[cite: 6, 7]
079 | CL-081 | Completar revisión editorial de seis fichas en revisión[cite: 4, 6]
080 | CL-082 | Definir orden o separación de fichas sin etiqueta[cite: 4, 6]
081 | CL-092 | Mostrar fecha de revisión de fuentes en cada ficha[cite: 4, 6]
082 | GPT-029 | Separar tendencia, último registro y conteo de mediciones[cite: 6, 7]
083 | GPT-030 | Explicar alcance de comparación visual de fotos[cite: 6, 7]
084 | GPT-031 | Anotar cambios de contexto sin tono diagnóstico[cite: 6, 7]
085 | GPT-032 | Conservar valor original al cambiar entre kg y lb[cite: 6, 7]
086 | GPT-033 | Mostrar constancia sin exigir días consecutivos estrictos[cite: 6, 7]
087 | GPT-034 | Detallar diferencias entre Solo rutina y Solo dieta[cite: 6, 7]
088 | GPT-035 | Indicar requisitos pendientes para iniciar cuenta del plazo[cite: 6, 7]
089 | GPT-036 | Añadir ejemplos prácticos de corte horario en ayuda[cite: 6, 7]
090 | GPT-037 | Permitir revisar formulario completo antes de enviarlo[cite: 6, 7]
091 | GPT-038 | Mostrar estado de cupo lleno sin dirigir a pago[cite: 6, 7]
092 | GPT-039 | Distinguir día de reto de fecha de compra[cite: 6, 7]
093 | GPT-040 | Validar control editorial de veintiocho días antes de vender[cite: 6, 7]
094 | GPT-041 | Identificar PDF vigente y conservar versiones entregadas[cite: 6, 7]
095 | GPT-042 | Registrar aceptación de ajuste como acuse de recibo[cite: 6, 7]
096 | GPT-043 | Explicar fin de plan sin sugerir pérdida de datos[cite: 6, 7]
097 | GPT-044 | Guardar borrador de chequeo semanal ante mala red[cite: 6, 7]
098 | GPT-045 | Separar próximo ajuste de fecha de vencimiento[cite: 6, 7]
099 | CL-001 | Acotar tarjeta de reto a veintiocho días aprobados[cite: 1, 6]
100 | CL-002 | Mostrar saldo calórico respetando ocultar números sin barra[cite: 1, 6]
101 | CL-005 | Añadir paso opcional de recordatorios al cerrar bienvenida[cite: 1, 6]
102 | CL-006 | Sugerir porción de reto con topes validados por Marcos[cite: 1, 6]
103 | CL-007 | Reconocer modismos de cantidad en voz con estimación[cite: 1, 6]
104 | CL-008 | Añadir combos de temporada usando catálogo existente[cite: 1, 6]
105 | CL-013 | Proteger racha en fiestas sin alterar feriados laborales[cite: 1, 6]
106 | CL-018 | Habilitar acceso de renovación solo cuando esté aprobado[cite: 1, 6]
107 | CL-019 | Programar aviso previo al fin de plan con rechazo[cite: 1, 6]
108 | CL-020 | Permitir pedir aviso el lunes sin mostrar cupos[cite: 1, 6]
109 | CL-021 | Mostrar resumen de cierre al terminar reto de veintiocho días[cite: 1, 6]
110 | CL-022 | Indicar beneficios incluidos sin anuncios en cada producto[cite: 1, 6]
111 | CL-023 | Explicar qué ocurre al terminar sin borrar datos[cite: 1, 6]
112 | CL-024 | Precisar alcance del chat post-plan para dudas puntuales[cite: 1, 6]
113 | CL-025 | Informar métodos de pago confirmados en consola de tienda[cite: 1, 6]
114 | CL-026 | Mostrar invitación discreta descartable tras constancia sin plan activo[cite: 2, 6]
115 | CL-027 | Alinear política de devoluciones con reglas aprobadas y tienda[cite: 2, 6]
116 | CL-028 | Exponer restaurar compras en Planes y ficha de producto[cite: 2, 6]
117 | CL-085 | Mostrar duraciones en meses con semanas entre paréntesis[cite: 4, 6]
118 | CL-087 | Simplificar títulos de resultados conservando procedencia en ficha[cite: 4, 6]
119 | CL-088 | Filtrar porciones raras de USDA por defecto[cite: 4, 6]
120 | CL-089 | Añadir platos dominicanos faltantes con porciones claras[cite: 4, 6]
121 | CL-090 | Evaluar tamaño Carta frente a A4 para PDF[cite: 4, 6]
122 | CL-091 | Sustituir término interno ronda por texto claro[cite: 4, 6]
123 | CL-098 | Depurar claves de traducción sin uso con cuidado[cite: 4, 6]
124 | CL-100 | Iniciar bienvenida en modo Simple dejando cambio en Ajustes[cite: 4, 6]
125 | GPT-047 | Distinguir borrador, enviando y enviado en texto del chat[cite: 6, 7]
126 | GPT-048 | Previsualizar fotos adjuntas y quitarlas antes de enviar[cite: 6, 7]
127 | GPT-050 | Ofrecer recordatorio con notificación neutra sin contenido sensible[cite: 6, 7]
128 | GPT-051 | Mostrar estado del servicio cuando el chat esté apagado[cite: 6, 7]
129 | GPT-052 | Mostrar próxima acción en cola de atención de Central[cite: 6, 7]
130 | GPT-053 | Asociar plantillas a objetivo, nivel y equipo en Central[cite: 6, 7]
131 | GPT-054 | Añadir control de calidad antes de entregar versión[cite: 6, 7]
132 | GPT-055 | Crear bandeja de relevo entre coaches en Central[cite: 6, 7]
133 | GPT-056 | Mostrar capacidad semanal configurada y ocupación actual[cite: 6, 7]
134 | GPT-057 | Registrar reintentos de entrega sin duplicar el plan[cite: 6, 7]
135 | GPT-058 | Separar datos de prueba de casos reales en vista[cite: 6, 7]
136 | GPT-059 | Medir entregas a tiempo sin guardar notas privadas[cite: 6, 7]
137 | GPT-060 | Registrar motivo operativo en cambios de estado[cite: 6, 7]
138 | GPT-061 | Asegurar altura útil en editor de días de plantilla[cite: 6, 7]
139 | CL-029 | Usar selectores estructurados en editor de planes manteniendo notas[cite: 2, 6]
140 | CL-030 | Señalar ejercicios sin coincidencia con aviso accesible y sugerencias[cite: 2, 6]
141 | CL-031 | Calcular totales orientativos del día en editor de planes[cite: 2, 6]
142 | CL-032 | Limitar semanas de planes nuevos a doce sin borrar[cite: 2, 6]
143 | CL-033 | Añadir duplicar día y copiar semana con confirmación[cite: 2, 6]
144 | CL-034 | Adaptar campos y plantillas a Solo dieta o rutina[cite: 2, 6]
145 | CL-035 | Añadir estados de chequeo pendiente y recibido en cola[cite: 2, 6]
146 | CL-036 | Respaldar notas y etiquetas locales con cifrado y prueba[cite: 2, 6]
147 | CL-037 | Consolidar gestión de mensajes en Central tras validar acceso[cite: 2, 6]
148 | CL-038 | Bloquear Central tras inactividad ocultando datos sensibles[cite: 2, 6]
149 | CL-039 | Guiar comprobación de cambio de llave en pasos claros[cite: 2, 6]
150 | CL-040 | Ofrecer reenvío de versión vigente tras aceptar llave nueva[cite: 2, 6]
151 | CL-041 | Mostrar aviso en escritorio ante reembolso sin datos sensibles[cite: 2, 6]
152 | CL-042 | Llamar Central Come Feliz conservando datos y llaves[cite: 2, 6]
153 | CL-049 | Limitar aria-live a estado y errores en Central[cite: 2, 6]
154 | CL-050 | Conservar foco tras redibujar vistas en Central[cite: 2, 6]
155 | CL-051 | Añadir etiquetas accesibles a campos del editor de retos[cite: 3, 6]
156 | CL-052 | Mover textos bilingües a archivos de traducción con prueba[cite: 3, 6]
157 | CL-053 | Permitir resumen escrito opcional en notas de voz[cite: 3, 6]
158 | CL-054 | Generar PDF etiquetado si Electron lo admite y verificar[cite: 3, 6]
159 | CL-055 | Definir retención de formularios tras decisión aprobada[cite: 3, 6]
160 | CL-056 | Nombrar a Génesis y retención de formulario en privacidad[cite: 3, 6]
161 | CL-057 | Configurar clasificación de anuncios y categorías sensibles verificando consola[cite: 3, 6]
162 | CL-062 | Establecer revisión periódica de Electron y aviso por antigüedad[cite: 3, 6]
163 | CL-065 | Recordar respaldo de forma discreta sin sustituir copia[cite: 3, 6]
164 | CL-066 | Guardar todas las fotos de progreso juntas sin metadatos[cite: 3, 6]
165 | CL-067 | Ampliar exportación CSV con peso y series de entrenamiento[cite: 3, 6]
166 | CL-069 | Añadir prueba simulada de compra con vista previa apagada[cite: 3, 6]
167 | CL-070 | Cubrir con pruebas cupo lleno, error y disponibilidad[cite: 3, 6]
168 | CL-071 | Añadir flujo Maestro para Combos y receta a gran letra[cite: 3, 6]
169 | CL-072 | Añadir flujos Maestro de restauración y reto de veintiocho días[cite: 3, 6]
170 | CL-073 | Preparar casos de prueba sandbox para ambas tiendas[cite: 3, 6]
171 | CL-074 | Añadir prueba de humo de Central contra servidor simulado[cite: 3, 6]
172 | CL-075 | Probar TalkBack y letra grande en pantallas de cobro[cite: 3, 6]
173 | CL-076 | Probar restauración de respaldos de versiones anteriores del esquema[cite: 4, 6]
174 | CL-079 | Evaluar dominio propio de API antes de publicar[cite: 4, 6]
175 | CL-080 | Facilitar entrega de demostración en compras sandbox para revisión[cite: 4, 6]
~~~

### Cierre inicial de Gemini

Qué probar primero: ejecutar matriz física en ZTE con TalkBack, letra grande y teclado tras cierre de Maps y Maestro 5/6[cite: 6, 7].
Qué sigue: cerrar pruebas de regresión de Registrar, idempotencia, cupo semanal y respaldo/restauración antes de cualquier despliegue[cite: 6, 7].
Qué no activar: no encender plansStore, cobro real ni cambios en 5 + Más, pago o privacidad[cite: 6, 7].
Evidencia pendiente: faltan en el paquete archivos de pruebas, pantallas de progreso/fotos, catálogos completos y corridas físicas de QA 46.
Por qué cambia: incorpora las 100 propuestas CL revisadas con código de fe10a6bb y el contexto de QA 46.

## Anexo C: ranking rectificado íntegro tal como lo numeró Gemini

~~~text
001 | GPT-085 | Probar teclado y letra grande en ZTE sin tapar controles
002 | GPT-083 | Ejecutar recorrido físico con TalkBack fuera de Macros y Suplementos
003 | GPT-088 | Medir memoria sostenida en ZTE tras uso repetido prolongado
004 | GPT-001 | Añadir prueba repetible de regresión para Registrar tras candidata-14
005 | CL-011 | Reproducir pérdida del primer toque tras desplazar en ZTE físico
006 | CL-043 | Añadir freezeOnBlur en pestañas y medir memoria con dumpsys
007 | GPT-090 | Sacar agregados de progreso del camino crítico inicial de Hoy
008 | GPT-089 | Validar carga bajo demanda de demostraciones con límite de memoria
009 | GPT-091 | Medir tamaño de paquete y arranque frente a base previa
010 | CL-044 | Cargar suplementos con índice ligero y liberar caché al salir
011 | CL-045 | Apagar animaciones decorativas en equipos con poca memoria medida
012 | CL-046 | Medir descarga real de AAB antes de separar videos
013 | GPT-064 | Probar idempotencia ante reintentos, duplicados y desorden de eventos
014 | GPT-063 | Evitar carreras en reserva de cupo semanal ante compras simultáneas
015 | CL-017 | Enviar liberación de cupo reservado al cancelar o fallar pago
016 | GPT-062 | Alinear derechos independientes y temporales en una sola fuente
017 | GPT-065 | Validar flujo de borrado sin recibo en cuentas gratuitas
018 | GPT-066 | Ensayar migración con copia previa y verificación de recuentos
019 | DS-022 | Centralizar resolución autoritativa de acceso y cuotas en servidor
020 | CL-063 | Exportar copia diaria a R2 y probar restauración aislada
021 | CL-064 | Configurar alertas de fallo del cron diario sin datos sensibles
022 | CL-014 | Mostrar ficha de producto cuando plansStore esté activo sin vista previa
023 | CL-015 | Desacoplar FEATURES.chat de EXPO_PUBLIC_PLANS_PREVIEW sin activar cobro
024 | CL-016 | Construir filas de Planes desde catálogo publicado pasando línea
025 | GPT-068 | Verificar exclusión de funciones no activas en binario firmado
026 | GPT-069 | Probar con prueba unitaria que el precio sale de la tienda
027 | GPT-070 | Mostrar estado claro de éxito, vacío o error al restaurar
028 | GPT-072 | Excluir textos, canjes y rutas de prueba en compilación de tienda
029 | GPT-073 | Armar paquete reproducible de revisión de tienda por fase
030 | DS-006 | Ajustar fase de lanzamiento por familia de producto sin cobro
031 | DS-009 | Declarar tipo de compra por SKU antes de crear en consola
032 | DS-037 | Comprobar comportamiento de ATT y anuncios antes de publicar build
033 | CL-077 | Incluir textos de ejemplo de es.ts en verify:store
034 | CL-078 | Actualizar borrador de ficha y notas de revisión al catálogo
035 | CL-086 | Eliminar referencia a revisión por nutricionista en elegibilidad y textos
036 | CL-083 | Quitar menciones residuales de dieciséis semanas en textos de planes
037 | CL-084 | Cambiar a Plan Glúteos y chequeo directo con tu coach
038 | CL-093 | Quitar ramas de escalón Coach retirado usando plan activo
039 | CL-094 | Retirar rutas, pantalla y bandera muertas de canje de códigos
040 | CL-095 | Reemplazar decisiones inventadas en Macros por useAccess y limpiar contrato
041 | CL-099 | Retirar código muerto de tiers.ts conservando lectura de escalones
042 | CL-096 | Quitar fila duplicada de Diagnóstico al final de Ajustes
043 | CL-097 | Eliminar constante obsoleta FREE_HISTORY_DAYS y comentarios asociados
044 | CL-003 | Liberar gráfica de peso en treinta y noventa días en Progreso
045 | CL-012 | Interpolar nombre de la coach asignada en chat y avisos
046 | CL-009 | Mostrar nota local fuera de horario RD al enviar mensaje
047 | CL-010 | Crear guía de cuatro pasos antes de cambiar de teléfono
048 | CL-059 | Añadir advertencia de no enviar datos de salud al grupo
049 | CL-060 | Añadir casilla obligatoria de dieciocho años cumplidos antes de comprar
050 | CL-061 | Activar FLAG_SECURE en Android solo en fotos de progreso y chequeo
051 | CL-068 | Añadir flujo de GitHub Actions con tsc, pruebas y verify:store
052 | GPT-003 | Mostrar fecha destino antes de guardar comida en otro día
053 | GPT-005 | Indicar exactamente qué revierte Deshacer en el mensaje de confirmación
054 | GPT-008 | Distinguir origen de créditos restantes entre compra y análisis
055 | GPT-011 | Separar estimaciones de alimento crudo frente a cocido sin mezclar
056 | GPT-014 | Versionar metas desde una fecha sin recalcular semanas cerradas
057 | GPT-017 | Distinguir peso total de peso por lado en récords de rutina
058 | GPT-018 | Reanudar sesión mostrando referencia al último descanso completado
059 | GPT-034 | Detallar qué incluye Solo rutina frente a Solo dieta
060 | GPT-043 | Explicar fin de plan aclarando que datos y rutinas quedan
061 | GPT-044 | Guardar borrador local de chequeo semanal ante mala conexión
062 | GPT-045 | Separar fecha del próximo ajuste de fecha de vencimiento
063 | CL-001 | Mostrar tarjeta de reto de veintiocho días en Hoy sin duplicar
064 | CL-002 | Añadir línea de saldo calórico en Registrar respetando ocultar números
065 | CL-004 | Programar vibración y notificación local cancelable al terminar descanso
066 | CL-005 | Añadir paso opcional de recordatorios al final de bienvenida
067 | CL-006 | Sugerir porción del reto según meta con topes validados
068 | CL-007 | Añadir modismos dominicanos de cantidad en voz con etiqueta supuesta
069 | CL-008 | Añadir combos de temporada con alimentos existentes del catálogo
070 | CL-013 | Proteger racha en fechas festivas señaladas sin alterar feriados
071 | CL-018 | Añadir botón de renovar un mes cuando esté habilitado
072 | CL-019 | Programar aviso local cinco días antes del fin del plan
073 | CL-020 | Añadir botón de aviso el lunes sin mostrar cupos
074 | CL-021 | Mostrar resumen al terminar reto con repetir, planes y compartir
075 | CL-022 | Añadir viñeta de beneficios sin anuncios en fichas de producto
076 | CL-023 | Añadir bloque de qué pasa al terminar en ficha del producto
077 | CL-024 | Aclarar que los treinta días post-plan son para dudas
078 | CL-025 | Añadir línea de ayuda sobre métodos de pago en tienda
079 | CL-026 | Mostrar invitación suave descartable tras catorce días sin plan activo
080 | CL-027 | Alinear política de devoluciones con decisión de tienda y propietario
081 | CL-028 | Añadir restaurar compras en Planes y ficha de producto
082 | CL-085 | Mostrar duraciones en meses con semanas entre paréntesis
083 | CL-087 | Renombrar títulos de resultados manteniendo procedencia en la ficha
084 | CL-088 | Filtrar medidas raras de USDA en porciones por defecto
085 | CL-089 | Añadir fichas de yaroa, domplines, chenchén y lerenes
090 | CL-090 | Evaluar tamaño Carta frente a A4 para PDF en español
091 | CL-091 | Sustituir palabra interna ronda por texto claro en reto
092 | CL-092 | Validar y mostrar fecha de última revisión de fuentes
093 | CL-098 | Añadir prueba que detecte claves de traducción sin uso
094 | CL-100 | Empezar bienvenida siempre en Simple dejando cambio en Ajustes
095 | GPT-053 | Vincular plantillas a objetivo, nivel y equipo en Central
096 | GPT-060 | Registrar motivo operativo en cambios de estado en Central
097 | GPT-075 | Alinear avisos y formularios de privacidad con flujos por fase
098 | GPT-092 | Completar ficha editorial de platos dominicanos con receta y rendimiento
099 | GPT-093 | Trazar fotos y videos editoriales por identificador en contenido
100 | GPT-094 | Añadir alternativas dominicanas en guías sin falsear equivalencias
101 | GPT-095 | Añadir ficha rápida de recursos y bibliografía con permiso
102 | GPT-096 | Alertar en el editor ante usos visuales dudosos a tamaño real
103 | GPT-097 | Unificar nombres de secciones y acciones en español e inglés
104 | GPT-098 | Detectar promesas médicas o absolutas antes de publicar textos
105 | GPT-100 | Mostrar qué cambió sin dar por cerrados puntos pendientes
106 | GEM-002 | Verificar reordenamiento de bloques en Hoy en ZTE sin cambiar Registrar
107 | GEM-027 | Auditar consistencia ES/EN por ID en registros de suplementos
108 | GEM-028 | Mostrar estado claro y opción quitar ante ítems retirados
109 | GEM-031 | Añadir selector opcional de ángulo en fotos de chequeo
110 | GEM-034 | Ampliar exportación con vista previa a peso y medidas
111 | GEM-036 | Validar los diez productos con duraciones y reglas exactas
112 | GEM-042 | Unificar seguimiento en chat de app y grupo de reto
113 | GEM-044 | Usar withinCoachHours en chatView para avisar reanudación tras cierre
114 | GEM-045 | Refinar estados de fotos de chequeo sin abrir adjuntos libres
115 | GEM-046 | Definir y aplicar comportamiento del chat tras vencer el plan
116 | GEM-050 | Calcular ciclo de ajuste cada veintiocho días sin mostrar vencido
117 | GEM-052 | Separar control de acceso y credenciales por coach en Central
118 | GEM-055 | Usar marca temporal del servidor para corte 18:00 y entrega
119 | GEM-057 | Implementar registro de auditoría para cambios operativos de estado
120 | GEM-063 | Alinear precios y duraciones retiradas con documentación de tienda
121 | GEM-064 | Hacer visible Restaurar compras donde los textos lo indican
122 | GEM-066 | Contrastar borrador de ficha de tienda con catálogo y funciones
123 | GEM-069 | Ajustar textos de privacidad según estado real de cada build
124 | GEM-080 | Añadir prueba automática de contraste en temas claro y oscuro
125 | GEM-085 | Auditar peso y formato de imágenes restantes sin tocar originales
126 | GEM-090 | Añadir ayuda breve opcional en reparto de macros y grasa
127 | GEM-093 | Añadir dos ejemplos breves en estado vacío del chat activo
128 | GEM-094 | Corregir menciones residuales de dieciséis semanas en textos y comentarios
129 | GEM-095 | Unificar glosario de diez productos, herramientas y coaches
130 | GEM-099 | Verificar guía editorial de las quince áreas frente a glosario
131 | DS-033 | Completar prueba y flujo de borrado sin recibo en gratuitas
132 | DS-036 | Clasificar análisis con foto IA como dato de salud cuando aplique
133 | DS-038 | Aplicar políticas diferenciadas de retención para fotos, PDF y formularios
134 | DS-039 | Restringir acceso de coaches a conversaciones y PDF por alcance
135 | DS-043 | Mostrar fecha de vencimiento calculada del servicio en pantalla
136 | DS-044 | Mostrar hitos de ajuste cada veintiocho días durante vigencia
137 | DS-045 | Marcar explícitamente decisión pendiente entre un mes y veintiocho días
138 | DS-047 | Permitir recuperar PDF del plan desde el propio servicio
139 | DS-058 | Mostrar alerta visible de reembolso sobre el servicio afectado
140 | DS-070 | Añadir mini barra de total diario en Registrar comida
141 | DS-071 | Ocultar acceso a Avanzado cuando no esté disponible para compra
142 | DS-072 | Validar presets de actividad y ritmo en flujo de bienvenida
143 | DS-073 | Evitar tarjeta vacía en semáforo cuando faltan datos diarios
144 | DS-074 | Usar formateador único de porcentajes en resúmenes y metas
145 | DS-085 | Incluir medidas y fotos en exportación con vista previa
146 | DS-087 | Mostrar total diario sin duplicar listas en Hoy
147 | DS-089 | Conservar borrador al cambiar de pantalla en el flujo
148 | DS-098 | Bloquear publicación de borradores bilingües sin validación de QA
149 | DS-100 | Completar matriz sintética de QA por área y estado
150 | CL-029 | Usar selectores estructurados de alimentos y ejercicios en editor de planes
151 | CL-030 | Marcar ejercicios sin coincidencia con aviso accesible y sugerencias
152 | CL-031 | Calcular totales orientativos del día en editor de planes
153 | CL-032 | Limitar campo de semanas del plan a doce como máximo
154 | CL-033 | Añadir botones duplicar día y copiar semana en editor
155 | CL-034 | Adaptar campos y plantillas a Solo dieta y Solo rutina
156 | CL-035 | Añadir chequeo sin revisar y chequeo faltante en Necesitan atención
157 | CL-036 | Exportar e importar copia cifrada de notas y etiquetas locales
158 | CL-037 | Mover gestión de mensajes a Central tras validar acceso
159 | CL-038 | Bloquear Central tras diez minutos sin uso ocultando datos
160 | CL-039 | Crear comprobación guiada en tres pasos ante cambio de llave
161 | CL-040 | Ofrecer reenviar versión vigente del plan tras aceptar llave nueva
162 | CL-041 | Mostrar notificación de escritorio en Windows ante reembolso de compra
163 | CL-042 | Renombrar interfaz visible a Central Come Feliz manteniendo datos
164 | CL-049 | Quitar aria-live de main dejando avisos en estado y errores
165 | CL-050 | Restaurar foco tras redibujar en Central para teclado y lector
166 | CL-051 | Añadir etiquetas aria-label a campos numéricos del editor de retos
167 | CL-052 | Mover textos en código a archivos de traducción con prueba
168 | CL-053 | Permitir resumen escrito opcional en notas de voz del coach
169 | CL-054 | Pasar generateTaggedPDF en printToPDF si Electron lo admite
170 | CL-055 | Definir borrado diferido de plan_intakes tras decisión de Marcos
171 | CL-056 | Nombrar a Génesis Vargas y plazo de formulario en privacidad
172 | CL-062 | Documentar revisión periódica de Electron y aviso por antigüedad
173 | CL-065 | Mostrar recordatorio discreto si pasan más de treinta días sin respaldo
174 | CL-066 | Añadir guardar todas las fotos de progreso sin subirlas
175 | CL-067 | Incluir peso y series de entrenamiento en exportación CSV
176 | CL-069 | Añadir prueba de versión de tienda con vista previa apagada
177 | CL-070 | Añadir pruebas de elegibilidad con cupo lleno y sin respuesta
178 | CL-071 | Añadir flujo 7 de Maestro para Combos y receta
179 | CL-072 | Añadir flujos 8 y 9 de Maestro para respaldo y reto
180 | CL-081 | Completar revisión de seis fichas inReview empezando por whey-protein
181 | CL-082 | Ordenar o separar fichas sin etiqueta de evidencia sin frases negativas
182 | CL-073 | Documentar casos sandbox para ambas tiendas sin activar cobro
183 | CL-074 | Añadir prueba de humo de Central con servidor simulado
184 | CL-075 | Probar letra Muy grande y TalkBack en pantallas de cobro
185 | CL-076 | Probar restauración de respaldos de esquemas anteriores sin pérdida
186 | CL-079 | Evaluar dominio propio para el servidor antes de publicar
187 | CL-080 | Facilitar plan de demostración en compras sandbox para revisión
~~~
