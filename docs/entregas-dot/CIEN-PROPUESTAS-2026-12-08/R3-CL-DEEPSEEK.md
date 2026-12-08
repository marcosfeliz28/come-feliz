# R3 ampliada · DeepSeek · 200 IDs reevaluados

Candidata `fe10a6bb`, paquetes `e3f5ca15`. Extraído de las respuestas de DeepSeek y ordenado por ID; **100 DS + 100 CL = 200 filas**, ninguna repetida ni ausente en la matriz. 78 filas declaran «no está en el paquete» / «no verificable» en veredicto o campo de referencia. No se homologan con comprobación de código. De las 122 restantes, 113 (59 DS y 54 CL) contienen al menos una referencia cuyo archivo y número de línea existen literalmente en `fe10a6bb`; nueve quedan sin coincidencia literal bajo este control. Comprobar la cita no prueba por sí solo que el dictamen entero sea correcto. No se implementa ni se declara aprobación de producto.

El TODO-EN-UNO.md fue enviado y recibido, pero DeepSeek reportó que solo leyó src/i18n/es.ts:1–1690, con el final cortado. La matriz de 200 se completó a partir de los paquetes de área y cuatro recuperaciones compactas en serie; no del monolito. El ranking ampliado es una entrega separada y no está afirmado en este archivo.

## Matriz canónica: 200 IDs distintos (texto del modelo)

```text
ID | ESTADO | archivo:línea | explicación/respuesta/residual
DS-001 | YA EXISTE | src/lib/serviceCatalog.ts:7-22,92 | ACEPTA a Claude. La tabla producto→derechos y `CATALOG` son la fuente única; `access.ts` no está en el paquete, pero el catálogo sí centraliza. Residual: mantener prueba de que cada compra mapea a derechos esperados; no hay prueba en este paquete.
DS-002 | DEFIENDE / NO VERIFICABLE | src/lib/planService.ts:10-27 no está en el paquete | Claude dice YA EXISTE, pero la evidencia citada no está adjunta; no se comprueba la matriz de estados. Acción: adjuntar planService/planSync o reabrir verificación.
DS-003 | NO VERIFICABLE · Claude: RETIRA | no está en el paquete | Claude cita `src/lib/access.ts`, `server/src/lib/credits.ts` y `server/test/cobro.test.ts`, pero no están en este paquete; no puedo confirmar unión de derechos ni reembolso que conserva historial. Residual: incluir esos archivos/pruebas o aceptar solo con evidencia externa verificada.
DS-004 | YA EXISTE | src/lib/serviceCatalog.ts:92-121,135 | ACEPTA a Claude. `CATALOG` define los 10 SKUs de planes, 3 herramientas y el pack de fotos; `STORE_SKUS` los filtra sin retirados. Residual: contrastar contra consolas y RevenueCat fuera del paquete; `server/test/cobro.test.ts:121` no está en el paquete.
DS-005 | YA EXISTE | src/lib/serviceCatalog.ts:27-33,117-120 | ACEPTA a Claude. `basic`, `plus`, `coach` y `coach_1m` están marcados `retired` y no entran en `PLAN_SKUS`/`STORE_SKUS`. Residual: la aceptación «no existen en tiendas ni sandbox» no es verificable desde este paquete; comprobar en consolas.
DS-006 | MODIFICAR · Claude: ACEPTA | server/src/env.ts:55-57,227-233 | Existen banderas de servidor (`PLANS_ENABLED`, `CHAT_ENABLED`), pero no veo catálogo por familia ni documento de fases/rollback (`src/config.ts` y `serviceCatalog.ts` no están en el paquete). Residual: documentar fases con catálogo y marcha atrás por familia; no hace falta código nuevo si se confirman esos interruptores.
DS-007 | ACEPTA · YA EXISTE (parcial) | src/app/premium.tsx:167 | El precio mostrado es `product.priceString` de la tienda, sin DOP inventado. La cita de Claude `src/lib/plans.ts:15-19` no está en el paquete. La aceptación «ficha y consola coinciden» no es verificable desde código: queda como chequeo de consola.
DS-008 | DEFIENDE / NO VERIFICABLE | src/app/plan-product.tsx:42-43 no está en el paquete | No se puede confirmar PREVIEW_CONTENT null ni storeStubs. Acción: adjuntar archivo/prueba antes de cerrar.
DS-009 | A FAVOR | src/lib/serviceCatalog.ts:42,92-121 | ACEPTA a Claude. `CatalogKind` no declara el tipo de compra de tienda de los 10 planes/retos (consumible o suscripción no renovable); debe decidirse antes del alta porque es inmutable. Residual: añadir campo o matriz aprobada de tipos; no crear SKUs sin esa decisión.
DS-010 | ACEPTA · YA EXISTE | src/lib/purchases.ts:41-43 | `offeredTools()` filtra `published === true`; `loadProducts` solo pide esos ids (purchases.ts:190-192). `plansStore: false` está en config, no en el paquete: no verificable aquí, pero el código no ofrece planes como producto de tienda en esta pantalla.
DS-011 | ACEPTA · YA EXISTE | src/lib/purchases.ts:237 | `restore()` existe y se usa en premium.tsx:105; el comentario premium.tsx:106-107 afirma que restaurar dos veces no duplica créditos ni servicios (garantía de servidor). La prueba `server/test/cobro.test.ts` no está en el paquete: idempotencia no verificable aquí.
DS-012 | NO VERIFICABLE · Claude: RETIRA | no está en el paquete | Claude cita `server/src/routes/webhooks.ts:49` y `server/src/lib/planStore.ts:62`; ninguno está en este paquete. No puedo comprobar recuperación por cuenta vinculada ni primer dueño. Residual: aportar rutas/planStore o prueba de aceptación.
DS-013 | NO VERIFICABLE | no está en el paquete | La idempotencia de la bolsa «macros» vive en `server/src/lib/credits.ts` y `server/test/cobro.test.ts:161`, ausentes. En el paquete, `src/lib/credits.ts:9-17` solo lee/refresca, no concede. Acción: adjuntar esos archivos para verificar `ON CONFLICT DO NOTHING`.
DS-014 | NO VERIFICABLE | no está en el paquete | `server/src/lib/credits.ts:27`, `legal.ts:104` y `cobro.test.ts:154` no están. `src/lib/refunds.ts:106` es reembolso de planes, no cuota IA; no sirve como evidencia de esta DS. Acción: adjuntar servidor/legal.
DS-015 | DEFIENDE / NO VERIFICABLE | src/lib/access.ts:15-16 no está en el paquete | Sin access.ts ni test adjunto no se verifica el solape de compras. Acción: adjuntar evidencia.
DS-016 | ACEPTA · YA EXISTE | src/lib/restoreFlow.ts:24 ; src/lib/purchases.ts:237 | `runRestore` (respaldo local) y `restore()` (compras) son módulos y flujos distintos; no comparten estado. Correcto separar evidencias.
DS-017 | NO VERIFICABLE | no está en el paquete | La prueba de segunda cuenta es `server/test/cobro.test.ts:198`, ausente. El cliente no prueba aislamiento entre cuentas. Acción: adjuntar el test o ejecutarlo.
DS-018 | YA EXISTE | src/lib/planSync.ts:133,136-138 | ACEPTA a Claude, con cita corregida: `ACCESS_STATES` excluye `payment_pending`, `paid` y `form_pending`, y `hasAccess` exige estado con acceso y `validUntil`. La cita de Claude `:123` no aplica aquí. Residual: el supuesto de que RevenueCat solo lista transacciones completadas no está verificado en este paquete.
DS-019 | DEFIENDE · NO VERIFICABLE | core.ts:160-161; main.ts:582-590; app.ts:1039-1048 no está en el paquete | Claude dice YA EXISTE, pero solo se comprueba ClientPurchase con state/refunded/test y su IPC; no la vista ni la ausencia de datos de pago. Acción: revisar app.ts y migración 0023 antes de cerrar.
DS-020 | ACEPTA · YA EXISTE (parcial) | src/lib/purchases.ts:191-192 | `loadProducts`/`loadPlanProduct` piden `PRODUCT_CATEGORY.NON_SUBSCRIPTION`; no hay suscripciones automáticas en el catálogo de este paquete. La migración 0023 y los textos i18n no están: «no prometen renovación» no verificable aquí.
DS-021 | NO VERIFICABLE · Claude: RETIRA | no está en el paquete | Claude cita migración `0013_plans.sql`, `revenuecat.ts` y `webhooks.ts`; no están en el paquete. La migración 0023 sí usa `purchase_key` único para `tool_purchases`, pero no prueba idempotencia de compra de planes. Residual: incluir 0013/revenuecat/webhooks o validar con prueba de mismo evento dos veces.
DS-022 | ACEPTA · MODIFICAR | src/lib/purchases.ts:48-55 ; src/app/premium.tsx:118-122 | Confirmo el matiz de Claude: servicios/créditos son de servidor, pero las herramientas se leen del SDK RevenueCat en el teléfono (`purchaseStateFrom`), y con caché podrían mostrarse sin red. La frontera es aceptable solo si se documenta y no se revoca offline lo ya verificado. Acción residual: nota de frontera de confianza; ojo también a `MacrosLock.tsx:29`, que desbloquea todo si no hay `REVENUECAT.apiKey` (no es cobro real, pero conviene dejarlo explícito).
DS-023 | ACEPTA · YA EXISTE | server/src/pages/legal.ts:77 | Diario nunca sale del teléfono; compras
DS-024 | EN CONTRA · Claude: ACEPTA | server/src/index.ts:143-199 | La tabla de rutas visible no expone endpoints del diario; el caso offline explícito no aplica a este servidor tal como está. Residual: si se añade sincronización del diario, reabrir conflicto/exportación; hoy no borrar ediciones sin aviso queda fuera del alcance visible.
DS-025 | YA EXISTE | src/lib/planSync.ts:128-130,136-138 | ACEPTA a Claude, con cita corregida: `effectiveNow` usa el último `serverTime` y `hasAccess` exige `now <= validUntil`; un servicio vencido no abre offline. La cita `:118,:122-127` no corresponde a esas reglas. Residual: la verificación de firma está en `:116-125`; no equivale a prueba física.
DS-026 | A FAVOR · Claude: ACEPTA | server/src/index.ts:169-173 | Hay rutas de Central (`services`, `service-status`, `service-coach`, `plan-limit`) y migraciones 0018-0023 sin tabla de auditoría de acciones. Residual: tabla append-only y escritura en la misma operación que el cambio; incluir actor cuando haya clave por coach.
DS-027 | DEFIENDE · NO VERIFICABLE | core.ts:160-161; core.ts:360-366; main.ts:582-590; app.ts:928/1076 y server/src/routes/intake.ts:317 no están en el paquete | El paquete prueba test flag e includeTest, no la etiqueta/filtro visual ni el cupo semanal sandbox. Acción: abrir UI y ruta intake.
DS-028 | ACEPTA · YA EXISTE | server/src/routes/chat.ts:488 | Reembolso conserva historial; el hueco de exportar historial de planes va a DS-085.
DS-029 | ACEPTA (DEFIENDE EN CONTRA) | src/lib/refunds.ts:77-79 | El código fija que los feriados cuentan y prohíbe calendario («Do not add a holiday calendar here»). La DS pide lo contrario de una decisión cerrada; un calendario configurable solo permitiría saltar feriados. Mantener EN CONTRA.
DS-030 | DEFIENDE / NO VERIFICABLE | src/lib/planDelivery.ts:28-51 no está en el paquete | No se comprueban arranque, corte 18:00 y vencimiento por separado; Central no adjunta. Acción: adjuntar.
DS-031 | RETIRA · DUPLICADO DE GPT-068 | server/src/pages/legal.ts:126 | Duplicado; además legal.ts:126 está desfasado, se corrige en DS-033.
DS-032 | DUPLICADO | src/lib/backupExclusion.ts:2-6 | Claude: ACEPTA. La separación «copia del sistema (iCloud)» vs «copia propia de Come Feliz» ya está en el comentario; «WhatsApp opcional» citado en legal.ts:86 no está en el paquete. El duplicado de GEM-070 no es verificable aquí (GEM-070 no está en el paquete). Residual: revisar los textos i18n (no incluidos) para que no afirmen cifrado no validado y digan «opcional» en cada canal.
DS-033 | ACEPTA · MODIFICAR | server/src/routes/account.ts:300 | Ruta de borrado sin compra ya existe; corregir legal.ts:126 y su versión inglesa.
DS-034 | NO VERIFICABLE · Claude: RETIRA | server/src/lib/appleRevoke.ts:5 | El código marca la revocación Apple como «A VERIFICAR», pero `legal.ts` no está en el paquete: no puedo confirmar que los textos usen lenguaje condicional. Residual: incluir `legal.ts` o mantener textos condicionales y revisión legal.
DS-035 | ACEPTA · YA EXISTE | server/src/routes/chat.ts:450 | Avisos sin contenido clínico; «Día N» aprobado por Marcos, no ampliar el criterio.
DS-036 | ACEPTA · MODIFICAR | server/src/pages/legal.ts:67 | Inventariar destinos reales de cada imagen y declararlos en fichas de privacidad.
DS-037 | ACEPTA · A FAVOR | src/lib/ads.ts:60 ; src/components/AdBanner.tsx:31 | Sin permiso ATT, `nonPersonalized: true` y `requestNonPersonalizedAdsOnly`. La declaración ATT en `app.config.ts:224-228` no está en el paquete: falta confirmar consolas antes de publicar.
DS-038 | MODIFICAR · Claude: ACEPTA | server/migrations/0018_plan_intakes.sql:6-11; server/src/lib/accounts.ts:297 | `plan_intakes` no tiene plazo propio en el esquema visible; solo se borra por la vía de cuenta/plan (`deleteAccountIntakeStatement`). No veo `usage.ts`/`legal.ts` para confirmar plazos por tipo. Residual: fijar plazo documentado para el formulario de salud, compatible con renovación, y reflejarlo en política.
DS-039 | NO VERIFICABLE | no está en el paquete | Claude: ACEPTA. Es real y es cambio de diseño (clave de firma por coach, filtro servidor por plan_services.coach, decisión de Marcos sobre alcance; claves de caja por coach para extremo a extremo). `plan_services.coach` y el control de acceso de coaches no figuran en este paquete, así que no se puede comprobar aquí. Residual: implementar filtro por coach en servidor + firma por coach; confirmar alcance con Marcos antes de tocar claves de caja.
DS-040 | DEFIENDE / NO VERIFICABLE | src/lib/planService.ts:25-26 no está en el paquete | No se comprueba que reembolso y borrado sean estados distintos. Acción: adjuntar planService/legal.
DS-041 | DEFIENDE / NO VERIFICABLE | src/lib/planDelivery.ts:6-7 no está en el paquete | No se verifica que el plazo inicie con pago y formulario completo. Acción: adjuntar.
DS-042 | DEFIENDE / NO VERIFICABLE | src/lib/planDelivery.ts:29-40 no está en el paquete | No se verifica corte 18:00 RD ni día natural/laborable. Acción: confirmar con Marcos y adjuntar prueba.
DS-043 | ACEPTA · MODIFICAR | src/i18n/es.ts:980 | Antes de pagar mostrar duración y plazo de entrega; fecha final al activar.
DS-044 | ACEPTA · MODIFICAR | src/i18n/es.ts:3006 | Hitos 28/56 en 2 y 3 meses; día 84 es final, no ajuste.
DS-045 | MODIFICAR | src/lib/serviceCatalog.ts:22,170-176 | ACEPTA a Claude. `serviceLabel` muestra «1 mes (4 semanas)» y el comentario fija 1 mes = 4 semanas = 28 días; si Marcos no confirma equivalencia, la UI/doc no deben equiparar. Residual: confirmar con Marcos y, si no hay confirmación, mostrar solo semanas; no bloquear el resto.
DS-046 | DEFIENDE / NO VERIFICABLE | src/lib/intakeDraft.ts:1-16 no está en el paquete | intake.tsx usa borrador (13-14, 114-125), pero el store seguro no está adjunto; no se confirma borrado al enviar. Acción: adjuntar intakeDraft/intakeDraftSecure.
DS-047 | MODIFICAR · Claude: ACEPTA | server/src/index.ts:153-156; server/migrations/0020_plan_pdf_two_coaches.sql:3-6 | Existen rutas de plan/archivo/versiones, pero la migración dice que el PDF del plan se conserva 90 días. No se ve conservación mientras el servicio está activo más 30 días. Residual: ajustar retención y texto legal; no prometer recuperación tras reinstalar sin esa regla.
DS-048 | ACEPTA · YA EXISTE | src/lib/plans.ts:37 | Pausa implementada (una vez, hasta 14 días) y publicada en los términos.
DS-049 | DEFIENDE / NO VERIFICABLE | src/lib/guideExample.ts:328 no está en el paquete | No se verifica contenido de 28 días; guide.tsx importa GUIDE_DAYS pero no lo define. Acción: adjuntar guideExample/i18n.
DS-050 | YA EXISTE | src/lib/plans.ts:17-18,32 | ACEPTA a Claude, con matiz: los precios 128/242/280 son referencia de QA/preview y el comentario menciona «15 % less», pero no hay texto de UI en este paquete; la pantalla de compra no está en el paquete. Residual: verificar en la pantalla real que no se muestre «15 %» y que el precio venga de tienda, sin activar cobro sin validación real.
DS-051 | NO VERIFICABLE · Claude: RETIRA | no está en el paquete | Claude cita `server/src/lib/chat.ts:136-151`, ausente. Las rutas de chat existen en `index.ts`, pero no puedo verificar elegibilidad por scope ni cierre por reembolso. Residual: aportar `chat.ts` y prueba compra scope/reembolso.
DS-052 | NO VERIFICABLE · Claude: RETIRA | no está en el paquete | Claude cita `usage.ts` y `legal.ts`, ausentes. No puedo verificar política visible/aplicada de 12 meses texto y 90 días audio. Residual: incluir esos archivos o prueba de política y borrado.
DS-053 | NO VERIFICABLE · Claude: RETIRA | server/src/env.ts:231-233 | Existe `chatEnabled` con defecto apagado, pero `src/config.ts` no está y en `index.ts` las rutas de chat se registran sin ver el gate en el enrutador visible. No puedo confirmar «no hay acceso en versión de tienda». Residual: verificar gate en handlers/config de tienda; no activar chat sin QA de privacidad.
DS-054 | ACEPTA · YA EXISTE | server/src/routes/chat.ts:450 | Igual que DS-035: notificación genérica, sin texto clínico.
DS-055 | DEFIENDE · NO VERIFICABLE | core.ts:160-161; main.ts:582-590; app.ts:1039-1048 no está en el paquete | Misma vista que DS-019; no se puede confirmar «estado sin pago» desde este paquete. Acción: validar app.ts antes de aceptar YA EXISTE.
DS-056 | DEFIENDE · NO VERIFICABLE | todoPlans.ts:257-260 no está en el paquete | No se puede comprobar byUrgency ni el orden por vencimiento. Acción: revisar todoPlans.ts real.
DS-057 | DEFIENDE · NO VERIFICABLE | todoPlans.ts:46-49 y serviceCatalog.ts:170 no están en el paquete | No se puede comprobar la etiqueta de scope en planes. Acción: revisar editor/lista real.
DS-058 | ACEPTA · MODIFICAR | server/src/routes/webhooks.ts:14 | Añadir aviso «Reembolsado» en la Central y avisar si hay borrador abierto.
DS-059 | DEFIENDE · NO VERIFICABLE | DS-026 no está en el paquete | Claude dice DUPLICADO DE DS-026, pero DS-026 no está aquí; no se confirma duplicado ni auditoría de estados. Acción: comparar DS-026 real.
DS-060 | DEFIENDE · NO VERIFICABLE | core.ts:160-161; main.ts:582-590; app.ts:928/1076 no está en el paquete | Misma separación de pruebas que DS-027; solo hay evidencia de modelo/IPC, no de etiqueta/filtro visual. Acción: revisar UI.
DS-061 | ACEPTA · YA EXISTE | src/app/food.tsx:52 | Comentario from=add confirma búsqueda abierta para siguiente alimento.
DS-062 | ACEPTA · YA EXISTE | src/app/add.tsx:430 | Selector Segmented<MealType> visible en Registrar.
DS-063 | ACEPTA · YA EXISTE | src/app/add.tsx:517 | Comentario QA 45: todo salvo búsqueda va en ListHeaderComponent.
DS-064 | RETIRA · EN CONTRA | src/app/add.tsx:496 | Combos de un toque ya existen; multiselección añade complejidad.
DS-065 | ACEPTA | src/data/defaultPortions.ts:10-13,23,46 | Cerveza queda como «1 can», «12 fl oz» o «1 bottle»; banana como «1 banana». No hay etiqueta literal «vaso», pero 12 fl oz cubre el caso. El test contra la base de datos no está en el paquete.
DS-066 | ACEPTA · YA EXISTE | no está en el paquete | Sin referencia comprobable en este extracto; no inventar cita.
DS-067 | RETIRA | src/data/foodMeals.ts:3-8,113; src/lib/suggest.ts:102 no está en el paquete | foodMeals sí etiqueta ceviche como L/D y desayuno como B, pero el filtro real de «¿Qué como ahora?» no se puede comprobar. Acción: adjuntar suggest.ts.
DS-068 | ACEPTA | src/components/macros/macrosDraftDisplay.ts:16-28 | roundMacrosDraft redondea a 1 decimal y arrastra 11,96 in a 12; src/lib/units.ts:16-20 no está en el paquete y no se usa como prueba.
DS-069 | ACEPTA | src/components/macros/UseAsGoal.tsx:17,59-73 | Confirmación, guardado con saveGoals y Deshacer que restaura las metas previas. Sin perfil no se muestra.
DS-070 | DEFIENDE · MODIFICAR | no está en el paquete | Sin referencia comprobable en este extracto; no inventar cita.
DS-071 | DEFIENDE · MODIFICAR | no está en el paquete | Sin referencia comprobable en este extracto; no inventar cita.
DS-072 | ACEPTA · A FAVOR | src/i18n/es.ts:46 | Unificar vocabulario de actividad entre Macros y onboarding sin tocar los factores.
DS-073 | ACEPTA · MODIFICAR | src/i18n/es.ts:1866 | Convertir «Sin color» en una línea breve, no en tarjeta de color vacía.
DS-074 | RETIRA · NO VERIFICABLE | src/components/TuDiaCard.tsx:220 no está en el paquete | No puedo comprobar «50%» frente a «3 %»: TuDiaCard.tsx y charts.tsx no están en el paquete. Acción: pedir ambos archivos y verificar un formateador único ES/EN antes de aceptar.
DS-075 | RETIRA · CHOCA CON DECISIÓN | src/lib/serviceCatalog.ts:95 | Rutina gratis sin tope; único límite técnico 30.
DS-076 | NO VERIFICABLE | src/app/routines.tsx:90; src/app/routine-edit.tsx:161 | A Claude: ACEPTA su objeción. La aceptación «rutina de plan no consume cupo» no se puede comprobar aquí: el tope se aplica a `routines.length` de rutinas personales y `ROUTINE_LIMITS` se importa en src/app/routines.tsx:15 pero su definición no está en el paquete. No hay código de rutinas de plan en estos archivos. Acción residual: bloquear el DS hasta tener DS-075 y el origen de rutinas de plan; si se confirma, contar solo rutinas personales, sin tocar compra ni activar cobro.
DS-077 | NO VERIFICABLE | src/app/routines.tsx:144; src/app/routine-edit.tsx:169-171 | A Claude: ACEPTA su objeción. No existe aviso previo al cambio de tope; solo se muestra el mensaje de tope alcanzado (`routines.full` / `routines.problem.full`). Depende de DS-075, que no está en el paquete. Acción residual: no implementar el aviso hasta definir el tope; si existe, mostrarlo antes de aplicar el cambio y mantenerlo dentro de la app.
DS-078 | ACEPTA · YA EXISTE | src/lib/supplementsTaking.ts:27 | Riesgo marcado; nunca añadir, solo quitar.
DS-079 | ACEPTA · YA EXISTE | src/app/supplement.tsx:52 | RiskCard primero bajo título, con nota antidopaje.
DS-080 | ACEPTA · YA EXISTE | src/lib/supplements.ts:596-597 | Validación exige solo name,url (o kind); sin enlaces de compra. Confirmado.
DS-081 | RETIRA · DUPLICADO DE GPT-027 | src/lib/supplements.ts:126 | checkedAt existe y se valida en :598; no se rellena ni muestra. Duplicado.
DS-082 | ACEPTA · YA EXISTE | src/lib/supplements.ts:741 | SEARCH_SYNONYMS presente; alias «ácido ascórbico» en batch-01.json:454. Confirmado.
DS-083 | ACEPTA · YA EXISTE | src/lib/supplementWording.ts:16 | NEGATIVE_EVIDENCE_CORE y solo fuerte/moderada (:235). Confirmado.
DS-084 | ACEPTA · YA EXISTE | src/app/(tabs)/progress.tsx:58 | El candado ya depende de macros avanzada (`locked = range > 7 && !macrosAdvanced`), no de escalones. Sin acción residual.
DS-085 | ACEPTA · MODIFICAR | src/i18n/es.ts:1402 | Añadir fotos de progreso opcionales con vista previa y resumen del historial de planes.
DS-086 | ACEPTA · YA EXISTE | server/src/pages/legal.ts:92 | Foto IA no se guarda; progreso local; chequeo cifrado 90 días. Destinos y plazos separados.
DS-087 | ACEPTA · MODIFICAR | src/app/(tabs)/today.tsx:384 | Hay resumen (`TuDiaCard`), `NutritionCard` y «Tus comidas»; no son listas idénticas, pero pueden percibirse duplicadas. Acción: comparar recorridos antes de consolidar; no quitar ninguna lista sin prueba funcional.
DS-088 | DEFIENDE: ya existe pestaña Registrar | src/lib/bottomTabs.ts:2 | «log» ya es pestaña directa; no requiere cambio.
DS-089 | RETIRA | src/store/plateDraft.ts:3-4 no está en el paquete | No se puede sostener el MODIFICAR con la evidencia adjunta; intakeDraft.ts y recipeDraft.ts tampoco están disponibles. Acción: adjuntar esos archivos y probar navegación.
DS-090 | ACEPTA · YA EXISTE | src/app/add.tsx:517 | Comentario confirma desplazamiento a cualquier tamaño; falta prueba física ZTE.
DS-091 | ACEPTA: TalkBack en toda la app, sin referencia comprobable | no está en el paquete | Sin extracto; cobertura manual completa sigue pendiente.
DS-092 | ACEPTA: letra muy grande en toda la app, sin referencia comprobable | no está en el paquete | Sin extracto; ZTE no cubre toda la matriz.
DS-093 | DEFIENDE · NO VERIFICABLE | package.json:70-82 | Claude dice DUPLICADO DE GPT-088, pero GPT-088 no está en el paquete y no hay script ni métricas de arranque por flujo; CL-048 es memoria automatizada, no arranque. Acción residual: mantener DS hasta enlazar GPT-088 o documentar métricas ZTE por flujo; no declarar duplicado sin evidencia en el paquete.
DS-094 | ACEPTA · YA EXISTE | src/app/supplements.tsx:372-386 | FlatList virtualizada, initialNumToRender 12. Confirmado.
DS-095 | ACEPTA · YA EXISTE | src/app/supplements.tsx:383-386 | windowSize 7, removeClippedSubviews en Android; ListScreen :21-22. Confirmado.
DS-096 | ACEPTA · YA EXISTE | src/lib/planDelivery.ts:16 | Horario L–V 9–18, sábado 9–12, domingo libre, en un solo lugar.
DS-097 | RETIRA · DUPLICADO DE GPT-098 | server/src/pages/legal.ts:239 | Duplicado; legal.ts:239 ya dice que no se garantizan resultados.
DS-098 | no está en el paquete | no está en el paquete | Sin referencia comprobable en este extracto; no se puede verificar el control editorial.
DS-099 | ACEPTA: trazabilidad de fotos por ID, sin referencia comprobable | no está en el paquete | Sin extracto verificable; mantener requisito de revisión de fotos antes de integrar.
DS-100 | ACEPTA: matriz de límites de QA, no de casos ya cubiertos | no está en el paquete | Sin extracto; pruebas sintéticas citadas por Claude no son visibles aquí.
CL-001 | MODIFICAR | src/app/(tabs)/today.tsx:547 | Hoy no muestra reto activo ni `guideProgress`; la tarjeta propuesta es nueva. Acción: confirmar servicio/fecha/idempotencia y distinguirla de retotips y GPT-039; retirar si retotips ya cubre Hoy.
CL-002 | MODIFICAR | src/app/add.tsx:517 | Duplicado de DS-070; línea adaptable, no franja fija.
CL-003 | MODIFICAR | src/app/(tabs)/progress.tsx:98 | `loadRange` retorna antes de cargar pesos cuando `locked`; por eso 30/90 días también ocultan la gráfica de peso. Acción: cargar pesos siempre y mantener el candado solo en comida; verificar contrato gratuito de peso.
CL-004 | MODIFICAR | src/app/routine-run.tsx:265-285; src/app/routine-run.tsx:195-197 | El descanso solo anuncia por `AccessibilityInfo.announceForAccessibility` en :276; no hay `Haptics.notificationAsync` ni programación/cancelación de notificación local en este archivo. `guide.tsx:711` no está en el paquete. Acción residual: al iniciar descanso (:217) programar aviso local y vibración opcional; cancelarlo al saltar (:197), retroceder/avanzar/finalizar (:233,:239) o salir; separar sonido/vibración como opción y no usar fondo continuo. Mantener la prueba QA46 y el fallo de Maestro series por teclado como referencia, sin tratar el dato de código de candidata15 como prueba física.
CL-005 | NO VERIFICABLE | src/app/onboarding.tsx:120 no está en el paquete | No puedo comprobar el paso opcional ni la llamada a `ensurePermission`; notifications.ts tampoco está. Acción: solicitar onboarding.tsx y notifications.ts; exigir «Ahora no» y permiso solo tras aceptación.
CL-006 | MODIFICAR | src/app/guide.tsx:356 | La línea 356 es GSwitchRow de macros, no preselección de porción; no hay sugerencia por meta. Mantener mín/máx de Marcos y marcar cantidades orientativas.
CL-007 | MODIFICAR | src/lib/voice.ts no está en el paquete | No se puede verificar ausencia de «chin», «puñito» ni «pote». Mantener R2: conservar modismos como texto y pedir confirmación de recipiente/gramos, sin equivalencias inventadas.
CL-008 | A FAVOR | src/data/foodCombos.ts:21-146 | Hay 12 combos diarios y ninguno de Nochebuena/Semana Santa ni habichuelas con dulce; el catálogo sí tiene do-habichuelas-con-dulce en src/data/foodGroups.ts:86. Añadir combos estacionales con alimentos existentes y probar porciones, fuentes y destino a comida.
CL-009 | DUPLICADO DE GPT-046 | src/lib/planDelivery.ts:67 | Franja RD y aviso fuera de horario unificados con GPT-046; no repetir nota.
CL-010 | A FAVOR | src/lib/chatKeys.ts:10 | Lista guiada diferencia respaldo, fotos, PDF y cuenta sin envío automático.
CL-011 | MODIFICAR | src/app/supplements.tsx:386 | Reproducir en ZTE tras scroll/carga antes de atribuir a recorte o foco.
CL-012 | DUPLICADO DE GPT-049 | src/app/(tabs)/coach.tsx:117 | Nombre de coach en hilo ya en GPT-049; no incluir nombre en pantalla bloqueada.
CL-013 | MODIFICAR | no está en el paquete | Sin referencia comprobable en este extracto; no inventar cita.
CL-014 | NO VERIFICABLE | src/app/plan-product.tsx:28 no está en el paquete | No se comprueba el null ni el gating plansStore/preview; no activar cobro sin validación real.
CL-015 | MODIFICAR | app.config.ts:35-39 | CHAT_IN_BUILD liga chat/micrófono a COME_FELIZ_CHAT; eas.json:51-56 no fija COME_FELIZ_CHAT en production y preview:19 usa PLANS_PREVIEW. src/config.ts:168 no está en el paquete. Acción: separar flags de chat, compra y micrófono; probar que comprar no dependa de preview ni que una sola variable encienda micrófono en producción.
CL-016 | MODIFICAR | src/app/(tabs)/plans.tsx:92-98 | Ya pinta Glúteos/Solo rutina/Solo dieta con flecha cuando planOpen, no «Aún no se ofrece»; pero sigue hardcodeado y no son 10 desde serviceCatalog. Acción: construir desde publicado sin duplicar GEM-036.
CL-017 | NO VERIFICABLE | src/app/plan-eligibility.tsx:160 no está en el paquete | No se verifica releaseHold ni cancelación; el servidor no está adjunto.
CL-018 | NO VERIFICABLE | src/app/my-plan.tsx:58 (parcial) | El adjunto se corta en línea 58 y no muestra botón; i18n no está. Acción: validar reglas/SKU, no fijar ±7/30 ni equiparar mes a 28 días.
CL-019 | MODIFICAR | src/i18n/es.ts:1001 | Aviso optativo y neutro tras fecha firmada; «Renovar» solo con ruta comprable autorizada.
CL-020 | MODIFICAR | src/i18n/es.ts:3066 | Cambiar a «Avisarme para volver a consultar»; hora RD opcional, sin prometer cupo.
CL-021 | A FAVOR | src/i18n/es.ts:3091 no está en el paquete | No se puede verificar el texto de cierre ni shareCard.ts. Mantener cierre con días anotados, peso solo si existe, compartir opcional y repetir sin alterar el reto anterior.
CL-022 | DUPLICADO DE GEM-049 | src/i18n/es.ts:3001 | Ficha estructurada por alcance; sumar beneficios sin precios, sin duplicar.
CL-023 | NO VERIFICABLE | src/app/plan-product.tsx no está en el paquete | No se puede revisar el bloque «Qué pasa al terminar»; no describir chat no confirmado.
CL-024 | MODIFICAR | server/src/env.ts:231-233; server/src/index.ts:146-156 | No está `src/i18n/es.ts` ni la regla efectiva de 30→7. Las rutas de chat existen, pero no se aprueba bajar a 7 ni prometer servicio gratis. Residual: mantener 30 días hasta aprobación, describir alcance «dudas sobre lo entregado» y no activar cobro sin validación real; compra solo dentro de app.
CL-025 | MODIFICAR (condicional) | src/app/premium.tsx:207 | Hoy solo se muestra el subtítulo/nota de tienda; no hay línea de métodos de pago alternos. Añadirla solo cuando Apple/Google confirmen disponibilidad en RD para el SKU; no prometer saldo/tarjetas de regalo por suposición. La ficha no está en el paquete.
CL-026 | MODIFICAR | src/app/(tabs)/today.tsx:474 | Hoy no tiene camino a planes; solo hay `AdBanner`. La tarjeta de venta requiere control de frecuencia, cierre permanente y exclusión con plan/reto activo. Acción: no activar compra ni cobro; validar gating y que no aparezca sin compra real.
CL-027 | MODIFICAR | src/lib/refunds.ts:5-15 ; src/lib/refunds.ts:106 | El comentario promete 14 días y devoluciones «sin que lo pida», y `refundFor` no tiene llamador en este paquete (solo definición). `src/i18n/es.ts:3016-3029` y `docs/DEVOLUCIONES.md` no están: no puedo contrastar la ficha. Acción: unificar texto versionado (tienda decide / guía interna / plazos legales por confirmar) y marcar `refundFor` como guía, no promesa.
CL-028 | DUPLICADO (GPT-070) | src/app/premium.tsx:213 | El único botón «Restaurar compras» está en premium.tsx:213; `src/app/plan-product.tsx` no está en el paquete, así que no puedo confirmar las 0 coincidencias. Sumar entrada desde Planes al mismo `doRestore`, sin afirmar que restaura planes de otra cuenta.
CL-029 | A FAVOR | app.ts:669-682, app.ts:809-858, app.ts:1412 no están en el paquete | Reutilizar controles del reto es correcto; residual: verificar guardado de IDs, notas libres y versiones anteriores.
CL-030 | MODIFICAR | todoPlans.ts:64-72 y planRoutines.ts:40-41,65 no están en el paquete | Señal textual/estado accesible, no solo rojo; distinguir ejercicio conocido sin video aprobado.
CL-031 | A FAVOR | app.ts:1442 no está en el paquete | Totales orientativos por ingrediente/preparación/porción; si falta dato, subtotal incompleto, no cero.
CL-032 | MODIFICAR | app.ts:1361 no está en el paquete | Poner máximo 12 y usar semanas de compra por defecto, conservando históricos de 16 sin ofrecer nuevos; validar 1/2/3 meses.
CL-033 | A FAVOR | app.ts no está en el paquete | Duplicar día/semana en borrador con confirmación; no copiar chequeos ni identidades ajenas.
CL-034 | DUPLICADO | src/lib/planTemplates.ts:12-24 | Veredicto final: DUPLICADO de GPT-053. En este paquete solo constan 6 plantillas completas de 4/8 semanas; `dayEditor`, `app.ts:1426-1446` y GPT-053 no están en el paquete, así que la cobertura de GPT-053 no se puede verificar aquí. Acción: cerrar CL-034 como duplicado y no usar 4/8/12 como equivalencia comercial; reabrir solo si GPT-053 no cubre dieta/rutina por separado.
CL-035 | MODIFICAR | clientCare.ts:46-58 | needsAttention solo mira waiting/quiet; añadir «chequeo por revisar» y «esperado no recibido» a cola canónica sin duplicar alertas. GPT-052 no está en el paquete: no confirmo duplicado.
CL-036 | MODIFICAR | main.ts:34-47; main.ts:341-351 | settings.bin y drafts.bin no tienen export/import cifrado; la copia actual es solo de llave. Diferenciar contenido/llaves y probar recuperación en entorno ficticio.
CL-037 | MODIFICAR | server/src/index.ts:205-215,222-228 | Se ven rutas heredadas `/admin` y `/panel` con gate por banderas; falta inventario de funciones y uso legítimo antes de migrar. Residual: comparar paridad, roles, respaldo y reversión; cerrar acceso heredado solo tras validar operación.
CL-038 | MODIFICAR | main.ts:290-314 | No hay bloqueo por inactividad en main.ts adjunto; usar PIN local, ocultar contenido y verificación accesible; no fijar 10 minutos sin validar operación/recuperación.
CL-039 | MODIFICAR | main.ts:123-126; main.ts:424-435 | El mensaje pide comparar por otro medio y acceptKey exige el código ofrecido; asistente de 3 pasos con canal independiente autenticado, sin pedir secretos por WhatsApp.
CL-040 | MODIFICAR | src/lib/chatKeys.ts:10 | Reenvío manual tras verificar asignación, identidad, llave y versión; evitar duplicados.
CL-041 | MODIFICAR | main.ts:196; main.ts:582-590 | Hay Notification para asistente, pero compras list read-only sin aviso de compra. Añadir notificación neutral sin prometer inmediatez; DS-058 no está: no confirmo duplicado.
CL-042 | A FAVOR | package.json:2-3; main.ts:196 | Cambio visible a «Central Come Feliz»; comprobar userData/llaves/updates antes de tocar productName.
CL-043 | MODIFICAR | src/app/(tabs)/_layout.tsx:22 | `screenOptions` no incluye `freezeOnBlur`. Acción: medir QA 45 con/sin congelar, incluyendo volver, temporizadores y pérdida de estado; no asumir que baja PSS.
CL-044 | A FAVOR | src/lib/supplementCatalog.ts:21-37 | Índice ligero distinto de fotos; comprobar alias, búsqueda, fuentes y offline.
CL-045 | MODIFICAR | src/app/(tabs)/today.tsx:584 | `Confetti` se pinta según celebración y reducción de movimiento, sin modo ligero por RAM; `Galaxy` no está en el paquete. Acción: medir en equipos objetivo y preferir reducción de movimiento; evitar umbral rígido de 3 GB.
CL-046 | MODIFICAR | scripts/bundle-exercise-media.js:9-13 | El paquete confirma ~70 MB de videos y selección, pero no el APK QA 195,6 MB ni el límite de 200 MB. Acción: medir AAB firmado por dispositivo; no fijar 150 MB; conservar fallback offline y no mover videos sin dato real de descarga.
CL-047 | A FAVOR | no está en el paquete | Experimento acotado con caché y reversión; medir memoria/tiempos; imágenes privadas fuera del caché.
CL-048 | MODIFICAR | package.json:70-82 | No hay script de memoria ni .maestro en el paquete; solo existe withLowMemoryRelief (plugins/withLowMemoryRelief.js:1-14). Acción: calibrar varias corridas ZTE y distinguir PSS máximo, tendencia y cierres; 300 MB no es puerta validada.
CL-049 | A FAVOR | index.html:10 no está en el paquete | Acotar aria-live a estado/error; comprobar con lector Windows que no narre todo ni silencie fallos.
CL-050 | A FAVOR | app.ts:206-210 no está en el paquete | Conservar foco/posición al redibujar; si se elimina nodo, volver a acción vecina predecible, nunca a otro cliente.
CL-051 | A FAVOR | app.ts:809-858 no está en el paquete | Etiquetas específicas por campo/día; probar teclado y lector en Central real.
CL-052 | A FAVOR | src/app/(tabs)/plans.tsx:47 | Migrar cadenas visibles ES/EN; linter debe distinguir claves dinámicas, accesibilidad y logs.
CL-053 | MODIFICAR | no está en el paquete | Sin referencia comprobable en este extracto; no inventar cita.
CL-054 | NO VERIFICABLE | coach-app/src/main.ts:232 no está en el paquete | No se comprueba generateTaggedPDF; requiere prueba en Electron y lectores reales.
CL-055 | MODIFICAR | server/migrations/0018_plan_intakes.sql:6-11; server/src/lib/accounts.ts:297 | `plan_intakes` no tiene plazo en el esquema y solo se borra por cuenta/plan. No adoptar 12 meses sin decisión y revisión legal/operativa. Residual: definir retención por finalidad y renovación, y publicar el plazo.
CL-056 | MODIFICAR | server/src/pages/legal.ts:90 | Redactar roles reales por coach, acceso mínimo y plazos aprobados; revisión legal valida.
CL-057 | MODIFICAR (A FAVOR) | src/lib/ads.ts:109-142 | Confirmado: `initAds` no llama a `setRequestConfiguration` ni fija `maxAdContentRating`. Añadir `maxAdContentRating: 'PG'` al arrancar y bloquear categorías en consola AdMob; no prometer «apto para todos» solo por PG. Los controles reales de consola no son verificables desde código.
CL-058 | MODIFICAR | app.config.ts:71-75 | NSPrivacyTracking: true y plugin ATT en app.config.ts:224-230; no se puede quitar ATT solo por bandera JS. Acción: revisar informe de privacidad de Xcode y conducta efectiva de AdMob; si se opta por no personalizado, cambiar manifiesto/plugin de forma coherente y probar binario firmado.
CL-059 | MODIFICAR | src/i18n/es.ts:826 | Aviso bilingüe solo donde exista grupo autorizado; no crear canal fuera del chat.
CL-060 | MODIFICAR | src/lib/validate.ts:43 | MIN_AGE=18 visible; edad mínima pendiente, validar decisión antes de bloquear.
CL-061 | NO VERIFICABLE | src/app/checkin.tsx:1-369 (sin FLAG_SECURE visible) | En checkin.tsx adjunto no aparece FLAG_SECURE; progress-photos/plugins no están. Acción: verificar captura, accesibilidad y expiración.
CL-062 | MODIFICAR | package.json:24; main.ts:6 | Electron ^45.5.0 y main.ts no importa autoUpdater; revisar por versión/soporte, no solo fecha de 90 días; aviso no bloqueante.
CL-063 | MODIFICAR | server/package.json:8 | El script de despliegue solo aplica migraciones y despliega; no hay `wrangler.jsonc`, `README` ni `maintenance.ts` en el paquete para confirmar copia manual/R2. Residual: confirmar base, cifrado, acceso, retención y simulacro de restauración en prueba antes de fijar 30 días; no activar cobro sin validación real.
CL-064 | MODIFICAR | server/src/index.ts:237-239 | `scheduled` ejecuta `runScheduled` y `cleanupAccounts` con `waitUntil`, pero no hay aviso visible si falla. Residual: configurar alerta de Cloudflare con datos mínimos, umbrales y canal autorizado; probar con aviso ficticio sin datos de usuarios.
CL-065 | MODIFICAR | src/lib/backup.ts:33 | Veredicto final: MODIFICAR. Solo existe `lastAutoBackup` (copia previa a restaurar); no se guarda la fecha del último respaldo exportado. Implementar recordatorio optativo y descartable (preferir Ajustes, y en Hoy una vez al mes), pero basarlo en un respaldo validado con `inspectBackup`, no solo en la fecha de exportación, que no prueba recuperabilidad. Riesgo si se hace solo por fecha: falsa sensación de copia recuperable.
CL-066 | NO VERIFICABLE | src/app/progress-photos.tsx no está en el paquete | No se verifica guardado múltiple ni i18n; acción con selección, permisos y sin metadatos innecesarios.
CL-067 | A FAVOR | src/i18n/es.ts:1460 | CSV opcional de peso y series, unidades/fechas claras y vista previa; sin notas ni otros perfiles.
CL-068 | A FAVOR | no está en el paquete | CI por app, servidor, Central y paquete tienda; verificar pipeline real y evitar duplicar.
CL-069 | NO VERIFICABLE | src/app/plan-product.tsx no está en el paquete | No hay prueba ni pantallas adjuntas; A FAVOR conceptual, sin evidencia. Acción: test simulado separado de CL-014.
CL-070 | NO VERIFICABLE | src/app/plan-eligibility.tsx:143-150 no está en el paquete | No se verifica weekFull/plansCapacity ni pruebas. Acción: cubrir lleno/error/libre.
CL-071 | MODIFICAR | no está en el paquete | Sin referencia comprobable en este extracto; no inventar cita.
CL-072 | A FAVOR | no está en el paquete (.maestro/) | Veredicto final: A FAVOR. Añadir flujos Maestro 8 y 9 con datos sintéticos y resultado verificable (vuelta al diario/restauración; «Lo comí» sin duplicado). La ausencia de cobertura en `.maestro/` no es verificable aquí porque el directorio no está en el paquete. Residual: ejecutar en dispositivo real; el dato de código no equivale a prueba física y Maestro series falla por teclado según QA.
CL-073 | MODIFICAR (A FAVOR) | no está en el paquete | No hay `docs/` de casos sandbox en el paquete; el flujo de compra está en `src/lib/purchases.ts:219-235`. Crear la lista de casos (cada familia, segundo teléfono, reembolso, cupo, vigencia, anuncios) con datos inventados y ejecutarla en sandbox de ambas tiendas.
CL-074 | A FAVOR | server/test/todo-plans.test.ts:242 no está en el paquete | Humo Playwright con harness simulado, fixtures propias y borrador reabierto; la prueba actual no está en el paquete.
CL-075 | NO VERIFICABLE | src/app/premium.tsx no está en el paquete | No se verifica TalkBack/letra Muy grande en cobro; a11y test no adjunto.
CL-076 | A FAVOR | no está en el paquete (backup.sqlite.test.ts) | Veredicto final: A FAVOR. Probar restauración de un respaldo ficticio por cada `SCHEMA_VERSION` publicada, comparando recuentos y contenido. El archivo citado `src/lib/__tests__/backup.sqlite.test.ts` no está en el paquete (solo se lista `backup.test.ts`), así que la premisa no es verificable aquí. Residual: prueba independiente de evolución de esquema; datos ficticios, sin datos privados.
CL-077 | A FAVOR · NO VERIFICABLE | scripts/verify-store-bundle.mjs:41 no está en el paquete | No puedo comprobar la línea citada ni src/i18n/es.ts. Acción: añadir cadenas de ejemplo/preview al guardarraíl y verificar contra export firmado de producción.
CL-078 | DUPLICADO (GPT-073) | no está en el paquete | `docs/FICHA_TIENDA_BORRADOR.md:42-43,170-194` no está transcrito; no puedo verificar el texto obsoleto (Básico/Plus/Coach, 100 fotos). Mantener como duplicado y resolver en GPT-073 con catálogo por fase y sin precios estáticos.
CL-079 | MODIFICAR | eas.json:51-56 | production apunta a workers.dev; no hay dominio propio en el paquete. Acción: no bloquear publicación por un dominio no elegido; documentar compatibilidad, escritura segura y reversión antes de cambiarlo.
CL-080 | MODIFICAR (condicional) | src/lib/planPurchaseConfirm.ts:26-33 ; src/lib/refunds.ts:30 | El plan tarda 2 días laborables (`DELIVERY_WORKING_DAYS = 2`) y la confirmación de compra es `confirmPurchasedService`. Ruta de demostración solo para compras marcadas `sandbox`, aislada, marcada en notas al revisor y sin tocar producción ni compra real. La marca `sandbox` del servidor no está en el paquete: no verificable aquí.
CL-081 | A FAVOR | src/app/supplement.tsx:334 | Revisión editorial por cantidad, fuente y uso de las seis fichas.
CL-082 | MODIFICAR | src/app/supplements.tsx:172 | Medir catálogo real; agrupación neutra con búsqueda; no ocultar 425.
CL-083 | NO VERIFICABLE | src/i18n/es.ts:2952 no está en el paquete | plans.tsx:87 no muestra «16 semanas»; no se comprueba el texto. Acción: corregir copia/catálogo en la misma revisión, sin borrar planes antiguos.
CL-084 | DUPLICADO DE GPT-097 | src/app/(tabs)/coach.tsx:216 | Nomenclatura canónica ya en glosario ES/EN; conservar «Plan Glúteos» y «tu coach».
CL-085 | NO VERIFICABLE | src/i18n/es.ts:2986 no está en el paquete | No se verifica selector; no equiparar mes a 4 semanas. Acción: «1 mes» sin paréntesis hasta decisión.
CL-086 | NO VERIFICABLE | src/i18n/es.ts:3039 no está en el paquete | No se verifica etiqueta de nutricionista; riesgo médico. Acción: control editorial y ejemplo solo en fase de prueba.
CL-087 | A FAVOR | src/i18n/es.ts:635 | Etiqueta orientada a búsqueda sin siglas; conservar procedencia y atribución en detalle.
CL-088 | MODIFICAR | scripts/build-generic-foods.js:164-171 | Toma hasta 6 porciones sin filtrar medidas confusas; porciones.csv no está en el paquete. Acción: excluir medidas raras solo de la sugerencia por defecto, preservando equivalencias e históricos.
CL-089 | A FAVOR | no
CL-090 | NO VERIFICABLE | src/lib/planPdf.ts:138 no está en el paquete | No se verifica @page A4/Carta; no cambiar por idioma sin comparar saltos, orden y tablas.
CL-091 | A FAVOR | src/i18n/es.ts:2990 | Jerga visible a lenguaje natural con pruebas ES/EN; no prometer menú alterno sin contenido confirmado.
CL-092 | DUPLICADO DE GPT-027 | src/lib/supplements.ts (sin línea visible de sourcesCheckedAt) | Fecha ya en GPT-027; script no renueva fecha de enlace bloqueado.
CL-093 | MODIFICAR | src/app/(tabs)/coach.tsx:49 | Retirar escalón comercial sin perder vínculos legados, beneficios ni resumen optativo.
CL-094 | MODIFICAR | server/src/index.ts:91-98,198-211; server/src/env.ts:220-223 | El canje heredado existe y está apagado por defecto (`coachCodesEnabled`), pero retirarlo exige inventariar dependencias y derechos concedidos. Residual: quitar pantalla/rutas/codeStore tras inventario, preservar historial con migración que no toque filas viejas y mantener compatibilidad.
CL-095 | MODIFICAR | src/app/macros.tsx:18 | MACROS_ADVANCED_UNAVAILABLE visible; unificar con contrato real.
CL-096 | A FAVOR | src/app/(tabs)/settings.tsx:439 | La fila «Diagnóstico» aparece en la variante clara en :439 y otra vez al final en :763; ambas abren `/diagnostics`. Acción: dejar una sola fila tras verificar que conserva el enlace accesible.
CL-097 | A FAVOR · NO VERIFICABLE | src/config.ts:202 no está en el paquete | No puedo confirmar que FREE_HISTORY_DAYS no se use. Acción: borrar solo tras búsqueda de referencias, splits y pruebas; no tocar el historial completo.
CL-098 | MODIFICAR | src/i18n/es.ts:299 | Prueba de claves no usadas debe respetar claves dinámicas, pluralización y accesibilidad; empezar con aviso.
CL-099 | MODIFICAR | no está en el paquete | Sin referencia comprobable en este extracto; no inventar cita.
CL-100 | NO VERIFICABLE | src/app/onboarding.tsx:136 no está en el paquete | No puedo comprobar que la bienvenida mezcle meta, estilo y modo. Acción: solicitar onboarding.tsx; si se aplica, solo para onboarding nuevo y sin cambiar a quien ya eligió vista.
```

## Recibos: 20 paquetes por área

Los 20 paquetes se guardaron en chats separados. Los límites de generación y lectura parciales se trataron como tales; solo se cuentan filas realmente devueltas, con recuperación individual de Servidor y Central y de 71 IDs mediante extractos cortos.

| Área | Sesión DeepSeek | Adjunta | IDs en salida de área | Mensaje de concurrencia |
|---|---|---|---:|---|
| 06-cobro-compras | [Abrir sesión](https://chat.deepseek.com/a/chat/s/2a3e256d-d5e4-4487-ae7c-0292d52e2f99) | No confirmado | 18 | No observado |
| 01-hoy-diario-a | [Abrir sesión](https://chat.deepseek.com/a/chat/s/344433c3-c1d7-40c9-b9f4-95f5f9db9ee2) | No confirmado | 11 | No observado |
| 01-hoy-diario-b | [Abrir sesión](https://chat.deepseek.com/a/chat/s/5129eeab-88c5-4dad-a2fb-492d6fa94fc9) | No confirmado | 0 | Sí |
| 01-hoy-diario-c | [Abrir sesión](https://chat.deepseek.com/a/chat/s/b1178d2d-b70e-42d8-bcea-0d56fc4acad7) | Sí | 0 | Sí |
| 02-macros-a | [Abrir sesión](https://chat.deepseek.com/a/chat/s/18c5b79c-4c70-42a1-99e1-72e6d9e29293) | Sí | 0 | Sí |
| 02-macros-b | [Abrir sesión](https://chat.deepseek.com/a/chat/s/fc4f298a-de06-4465-9517-356495f7c3a6) | Sí | 8 | No observado |
| 03-rutina-a | [Abrir sesión](https://chat.deepseek.com/a/chat/s/75313652-d162-4923-8ec7-6542e9986e43) | Sí | 3 | No observado |
| 03-rutina-b | [Abrir sesión](https://chat.deepseek.com/a/chat/s/c106a747-864c-4221-9cc4-98fc4554ff7f) | Sí | 0 | Sí |
| 04-suplementos | [Abrir sesión](https://chat.deepseek.com/a/chat/s/7460eb98-2a23-4e63-ad9d-98c345338c3e) | Sí | 0 | Sí |
| 05-planes-retos-a | [Abrir sesión](https://chat.deepseek.com/a/chat/s/c7f37a64-48fb-41be-a319-8c12474e62f2) | Sí | 25 | No observado |
| 05-planes-retos-b | [Abrir sesión](https://chat.deepseek.com/a/chat/s/fc6c61cc-1c0d-4dc9-aca5-ddbd8300ab50) | Sí | 9 | No observado |
| 07-chat-cifrado-y-notificaciones | [Abrir sesión](https://chat.deepseek.com/a/chat/s/cebcd727-3754-4c28-8bfd-370c069f5d2f) | Sí | 0 | Sí |
| 08-servidor-a | [Abrir sesión](https://chat.deepseek.com/a/chat/s/44079708-282f-4ad2-bf93-c7686b3652d2) | Sí | 18 | No observado |
| 08-servidor-b | [Abrir sesión](https://chat.deepseek.com/a/chat/s/7accc11d-d333-41c2-9482-24041087876c) | Sí | 0 | Sí |
| 09-central | [Abrir sesión](https://chat.deepseek.com/a/chat/s/25a7fec6-ac56-4b38-adf1-a9450e3f902a) | Sí | 0 | No observado |
| 10-config-build-seguridad | [Abrir sesión](https://chat.deepseek.com/a/chat/s/35b35b34-396d-42bf-b0e8-7c4dd380f4b6) | Sí | 9 | No observado |
| 11-backup-privacidad-borrado | [Abrir sesión](https://chat.deepseek.com/a/chat/s/3d7726b9-0618-4bab-b4e0-b9c76e222e7d) | Sí | 5 | No observado |
| 12-i18n-es | [Abrir sesión](https://chat.deepseek.com/a/chat/s/7d094d96-bba4-4ee3-96a9-ec612727a819) | Sí | 0 | Sí |
| 13-resto-app-a | [Abrir sesión](https://chat.deepseek.com/a/chat/s/b8305019-72b9-4ff7-8cf5-2d641eea2982) | Sí | 0 | Sí |
| 13-resto-app-b | [Abrir sesión](https://chat.deepseek.com/a/chat/s/f84450f7-d321-4b04-8d48-3b1b63b50174) | Sí | 0 | Sí |

## Recibos: recuperación compacta

| Lote | Sesión | IDs devueltos |
|---|---|---:|
| FALTANTES-01 | [Abrir sesión](https://chat.deepseek.com/a/chat/s/89876a1e-a25b-48d7-bb4d-11fe4e66c733) | 18 |
| SERIAL-01 | [Abrir sesión](https://chat.deepseek.com/a/chat/s/9bb9b3b8-c8b0-42e1-988b-13cf9aaac943) | 18 |
| SERIAL-02 | [Abrir sesión](https://chat.deepseek.com/a/chat/s/d7dd42ba-7d44-469d-b534-954c245ff615) | 18 |
| SERIAL-03 | [Abrir sesión](https://chat.deepseek.com/a/chat/s/cdccb415-98c9-40fd-a375-973b73198c88) | 17 |

## Propuestas opcionales de DeepSeek, contrastadas en código por el coordinador

No son cambios implementados, ni acreditan una prueba en dispositivo. Se detectaron en las respuestas por área; no se asignaron propuestas que carecían de soporte o quedaban fuera del alcance.

| ID | Evidencia de candidata fe10a6bb | Acción propuesta |
|---|---|---|
| DS-C01 | src/app/premium.tsx:98–114,178–183,213 | Hacer mutuamente excluyentes los estados de compra/restauración en la UI y cubrirlo con prueba sintética. Cada botón refleja su propio estado actualmente. |
| DS-C02 | src/components/charts.tsx:229,242,315–316 | Formatear ticks y etiquetas de barras con el locale activo; el helper actual fija en-US. Probar al menos un número grande por locale. |
| DS-C03 | src/app/guide.tsx:148,152 | Revisar incompatibilidad entre sincronizar con plansStore y devolver null cuando plansPreview está apagado; prueba combinaciones de flags y conserva las condiciones de acceso. |
| DS-C04 | src/lib/backup.ts:24–52 | Añadir prueba de clasificación de claves nuevas de exportación; mantener local lo sensible y separar compras del respaldo. La lista de exclusiones existe; no se afirma fuga actual. |

## TODO-EN-UNO: respuesta visible y límite reconocido

```text
RECIBIDO TODO-EN-UNO

Candidato declarado: wt/cand15 (fe10a6bb). Esa versión no la puedo verificar desde el paquete; solo confirmo lo que el propio archivo declara en su cabecera.

Ruta extrema inicial que puedo leer: src/i18n/es.ts:1 → export const es = {.

Ruta extrema final que puedo leer: src/i18n/es.ts:1690 → línea cortada en 'Total: {{kcal}} kcal, {{protein (el bloque se interrumpe a mitad de cadena).

Secciones que puedo leer: src/i18n/es.ts líneas 1–1690, y solo hasta donde llega el corte. src/i18n/index.ts aparece listado en la cabecera, pero su contenido no viene en el paquete; no puedo citarlo.

No puedo leer en este paquete: servidor, catálogo de SKU, accessContract, tiers.ts, refunds.ts, legal.ts, plans.tsx, plan-product.tsx, plan-eligibility.tsx, premium.tsx, chat.tsx, checkin.tsx, coach-app/*, scripts/*, eas.json, app.config.ts, pruebas, docs/. Por eso muchas filas DS quedarán como «no está en el paquete» aunque Claude haya dado ruta.

QA46 candidata14: Registrar pasó Normal y Muy grande; series falla por teclado; PDF 3/3 y copia 2/2. No infiero QA de cand15 por código; los textos de cand15 son borrador de i18n, no prueba de binario.

Decisiones fijas intactas: 10 productos aprobados, retos 28 días, 10 fotos IA, sin «Lo tomo» en sustancias peligrosas, cobro apagado, «5 + Más» y «Registrar» intactos.

text
Copy
Download
DS-001 | YA EXISTE · ACEPTA | no está en el paquete | Matriz por área; residual prueba de combinaciones, código fuera de este paquete.
DS-002 | YA EXISTE · ACEPTA | no está en el paquete | 16 estados; residual prueba de transiciones y separación compra/servicio.
DS-003 | YA EXISTE · ACEPTA | no está en el paquete | Unión de derechos; residual prueba de reembolso que conserva historial.
DS-004 | YA EXISTE · ACEPTA | no está en el paquete | STORE_SKUS; residual verificar inventario real de consolas.
DS-005 | YA EXISTE · ACEPTA | no está en el paquete | basic/plus/coach/coach_1m retired; compatibilidad conservada.
DS-006 | MODIFICAR · ACEPTA | no está en el paquete | Interruptores por familia existen; falta documento de fases con reversión.
DS-007 | YA EXISTE · RETIRA | src/i18n/es.ts:1319 | «Cargando precio…» y precio vienen de tienda; USD de referencia solo en vista previa.
DS-008 | YA EXISTE · RETIRA | src/i18n/es.ts:1304 | «Precio no disponible» es estado de tienda, no precio de ejemplo en UI.
DS-009 | A FAVOR · ACEPTA | no está en el paquete | CatalogKind no declara tipo de tienda de los 10 planes; decidir antes de crear.
DS-010 | YA EXISTE · ACEPTA | src/i18n/es.ts:1303 | «No disponible en esta versión» confirma producto apagado; residual compatibilidad de compras guardadas.
DS-011 | YA EXISTE · ACEPTA | src/i18n/es.ts:1323-1325 | «Restaurar compras», «Compras restauradas» y «No encontramos compras» ya existen; residual sandbox real.
DS-012 | YA EXISTE · ACEPTA | src/i18n/es.ts:1317 | «Tus retos y planes se recuperan con tu cuenta» ya está en UI; residual prueba en segunda cuenta.
DS-013 | YA EXISTE · ACEPTA | src/i18n/es.ts:1312 | «10 fotos con IA incluidas, que no vencen» coincide con decisión; residual idempotencia en servidor.
DS-014 | YA EXISTE · ACEPTA | src/i18n/es.ts:1329-1332 | Mensajes de fallo de compra separan red, identidad, pendiente; residual política de reembolso de cuota.
DS-015 | YA EXISTE · RETIRA | no está en el paquete | Duplicado de GPT-062; solapamiento de compras sin anuncios.
DS-016 | YA EXISTE · RETIRA | src/i18n/es.ts:1396-1397 | «Guardar respaldo del dispositivo» vs «Restaurar respaldo» separados del chat de planes.
DS-017 | YA EXISTE · ACEPTA | no está en el paquete | Segunda cuenta no ve compra; residual prueba sintética.
DS-018 | YA EXISTE · ACEPTA | no está en el paquete | Estados payment_pending/paid/form_pending no conceden; residual caso cancelado→confirmado.
DS-019 | YA EXISTE · ACEPTA | no está en el paquete | Central ya lista compras sin recibos; residual verificación en vivo.
DS-020 | YA EXISTE · ACEPTA | src/i18n/es.ts:1294 | «Pago único. Sin mensualidades.» refuerza que no hay suscripción automática.
DS-021 | YA EXISTE · RETIRA | no está en el paquete | Duplicado de GPT-064; purchase_key y revenuecat_events.
DS-022 | MODIFICAR · ACEPTA | no está en el paquete | Servicios y créditos en servidor; herramientas dependen del SDK; documentar frontera.
DS-023 | YA EXISTE · ACEPTA | src/i18n/es.ts:1393 | «Tu diario se queda en este teléfono» confirma dominio separado del servidor.
DS-024 | EN CONTRA · RETIRA | src/i18n/es.ts:1393-1394 | El diario no se sincroniza; no hay conflictos que resolver.
DS-025 | YA EXISTE · ACEPTA | no está en el paquete | validUntil firmado; residual no bloquear archivos ya descargados.
DS-026 | A FAVOR · ACEPTA | no está en el paquete | Falta tabla de acciones de Central; insertar en la misma operación del cambio.
DS-027 | YA EXISTE · RETIRA | no está en el paquete | Duplicado de GPT-058; compras de prueba ocultas.
DS-028 | YA EXISTE · ACEPTA | src/i18n/es.ts:1394 | El respaldo conserva datos; residual exportación de historial de planes.
DS-029 | EN CONTRA · RETIRA | no está en el paquete | Feriados cuentan por decisión fija; calendario configurable permitiría saltarlos.
DS-030 | YA EXISTE · ACEPTA | no está en el paquete | Hora límite, plazo y vigencia son cálculos distintos.
DS-031 | DUPLICADO DE GPT-068 · RETIRA | no está en el paquete | Ficha solo anuncia funciones activas; canónica GPT-068.
DS-032 | DUPLICADO DE GEM-070 · RETIRA | src/i18n/es.ts:1393-1394 | Copia del sistema y chat de planes separados; canónica GEM-070.
DS-033 | MODIFICAR · ACEPTA | src/i18n/es.ts:1457-1458 | «Cómo borrar mi cuenta en el servidor» existe; corregir texto legal desfasado, fuera de este paquete.
DS-034 | YA EXISTE · ACEPTA | no está en el paquete | Revocación Apple «A VERIFICAR»; residual prueba con clave real.
DS-035 | YA EXISTE · RETIRA | src/i18n/es.ts:846-847 | «El aviso no muestra el mensaje» confirma aviso neutro; duplicado GPT-050.
DS-036 | MODIFICAR · ACEPTA | no está en el paquete | Inventariar tipo, destino y retención por imagen.
DS-037 | A FAVOR · ACEPTA | no está en el paquete | ATT y anuncios no personalizados en código; falta declaración en consolas.
DS-038 | MODIFICAR · ACEPTA | src/i18n/es.ts:917-918 | Chat 90 días visible; plan_intakes sin plazo, corregir con decisión de Marcos.
DS-039 | MODIFICAR · ACEPTA | no está en el paquete | Falta clave por coach y filtro por plan_services.coach; requiere sí de Marcos.
DS-040 | YA EXISTE · ACEPTA | no está en el paquete | refunded vs deleted; estados distintos.
DS-041 | YA EXISTE · RETIRA | no está en el paquete | Plazo desde plan_intakes.created_at; duplicado GPT-035.
DS-042 | YA EXISTE · ACEPTA | src/i18n/es.ts:864 | Horario L–V 9–18, sáb 9–12, domingo libre; residual confirmar viernes noche y domingo con Marcos.
DS-043 | MODIFICAR · ACEPTA | src/i18n/es.ts:981-983 | Día 1 hoy/mañana y «Termina el {{date}}» existen; mostrar duración antes, fecha al activar.
DS-044 | MODIFICAR · ACEPTA | no está en el paquete | «Ajuste completo del plan cada 28 días» en textos de plan no está en este paquete.
DS-045 | MODIFICAR · ACEPTA | src/i18n/es.ts:985 | «Semana {{week}} de {{weeks}}» no fija equivalencia mes; Marcos confirma «1 mes (4 semanas)».
DS-046 | YA EXISTE · ACEPTA | no está en el paquete | Borrador del formulario se guarda; no concede servicio.
DS-047 | MODIFICAR · ACEPTA | src/i18n/es.ts:958-960 | «Se guarda 90 días» y «ya no está disponible»; conservar mientras servicio activo más 30 días de chat.
DS-048 | YA EXISTE · ACEPTA | src/i18n/es.ts:990-999 | Pausa «una sola vez, hasta 14 días» y «se reanuda solo» ya publicadas.
DS-049 | YA EXISTE · RETIRA | src/i18n/es.ts:505, :826, :1001 | Retos de 28 días en UI; duplicado GPT-040.
DS-050 | YA EXISTE · ACEPTA | no está en el paquete | 128/242/280 solo en vista previa; ningún texto de este paquete dice «15 %».
```

## Transcripciones de área y recuperación (los IDs se cuentan solo en la matriz)

### 06-cobro-compras

```text
Control de insumos: CASOS contiene 11 filas DS (DS-007, 010, 011, 013, 014, 016, 017, 020, 022, 029, 037) y 7 filas CL (CL-025, 027, 028, 057, 073, 078, 080): 18 en total. El código numerado de mi mensaje anterior (paquete 06-cobro-compras, cand15 fe10a6bb) sigue en contexto; cito solo rutas/líneas de ese paquete. Cuando Claude cita un archivo que no está transcrito allí (p. ej. src/lib/plans.ts, server/src/lib/credits.ts, app.config.ts, docs/..., src/app/plan-product.tsx, src/i18n/es.ts), lo marco como «no está en el paquete».

text
Copy
Download
ID | ESTADO | archivo:línea | explicación y acción residual
DS-007 | ACEPTA · YA EXISTE (parcial) | src/app/premium.tsx:167 | El precio mostrado es `product.priceString` de la tienda, sin DOP inventado. La cita de Claude `src/lib/plans.ts:15-19` no está en el paquete. La aceptación «ficha y consola coinciden» no es verificable desde código: queda como chequeo de consola.
DS-010 | ACEPTA · YA EXISTE | src/lib/purchases.ts:41-43 | `offeredTools()` filtra `published === true`; `loadProducts` solo pide esos ids (purchases.ts:190-192). `plansStore: false` está en config, no en el paquete: no verificable aquí, pero el código no ofrece planes como producto de tienda en esta pantalla.
DS-011 | ACEPTA · YA EXISTE | src/lib/purchases.ts:237 | `restore()` existe y se usa en premium.tsx:105; el comentario premium.tsx:106-107 afirma que restaurar dos veces no duplica créditos ni servicios (garantía de servidor). La prueba `server/test/cobro.test.ts` no está en el paquete: idempotencia no verificable aquí.
DS-013 | NO VERIFICABLE | no está en el paquete | La idempotencia de la bolsa «macros» vive en `server/src/lib/credits.ts` y `server/test/cobro.test.ts:161`, ausentes. En el paquete, `src/lib/credits.ts:9-17` solo lee/refresca, no concede. Acción: adjuntar esos archivos para verificar `ON CONFLICT DO NOTHING`.
DS-014 | NO VERIFICABLE | no está en el paquete | `server/src/lib/credits.ts:27`, `legal.ts:104` y `cobro.test.ts:154` no están. `src/lib/refunds.ts:106` es reembolso de planes, no cuota IA; no sirve como evidencia de esta DS. Acción: adjuntar servidor/legal.
DS-016 | ACEPTA · YA EXISTE | src/lib/restoreFlow.ts:24 ; src/lib/purchases.ts:237 | `runRestore` (respaldo local) y `restore()` (compras) son módulos y flujos distintos; no comparten estado. Correcto separar evidencias.
DS-017 | NO VERIFICABLE | no está en el paquete | La prueba de segunda cuenta es `server/test/cobro.test.ts:198`, ausente. El cliente no prueba aislamiento entre cuentas. Acción: adjuntar el test o ejecutarlo.
DS-020 | ACEPTA · YA EXISTE (parcial) | src/lib/purchases.ts:191-192 | `loadProducts`/`loadPlanProduct` piden `PRODUCT_CATEGORY.NON_SUBSCRIPTION`; no hay suscripciones automáticas en el catálogo de este paquete. La migración 0023 y los textos i18n no están: «no prometen renovación» no verificable aquí.
DS-022 | ACEPTA · MODIFICAR | src/lib/purchases.ts:48-55 ; src/app/premium.tsx:118-122 | Confirmo el matiz de Claude: servicios/créditos son de servidor, pero las herramientas se leen del SDK RevenueCat en el teléfono (`purchaseStateFrom`), y con caché podrían mostrarse sin red. La frontera es aceptable solo si se documenta y no se revoca offline lo ya verificado. Acción residual: nota de frontera de confianza; ojo también a `MacrosLock.tsx:29`, que desbloquea todo si no hay `REVENUECAT.apiKey` (no es cobro real, pero conviene dejarlo explícito).
DS-029 | ACEPTA (DEFIENDE EN CONTRA) | src/lib/refunds.ts:77-79 | El código fija que los feriados cuentan y prohíbe calendario («Do not add a holiday calendar here»). La DS pide lo contrario de una decisión cerrada; un calendario configurable solo permitiría saltar feriados. Mantener EN CONTRA.
DS-037 | ACEPTA · A FAVOR | src/lib/ads.ts:60 ; src/components/AdBanner.tsx:31 | Sin permiso ATT, `nonPersonalized: true` y `requestNonPersonalizedAdsOnly`. La declaración ATT en `app.config.ts:224-228` no está en el paquete: falta confirmar consolas antes de publicar.
CL-025 | MODIFICAR (condicional) | src/app/premium.tsx:207 | Hoy solo se muestra el subtítulo/nota de tienda; no hay línea de métodos de pago alternos. Añadirla solo cuando Apple/Google confirmen disponibilidad en RD para el SKU; no prometer saldo/tarjetas de regalo por suposición. La ficha no está en el paquete.
CL-027 | MODIFICAR | src/lib/refunds.ts:5-15 ; src/lib/refunds.ts:106 | El comentario promete 14 días y devoluciones «sin que lo pida», y `refundFor` no tiene llamador en este paquete (solo definición). `src/i18n/es.ts:3016-3029` y `docs/DEVOLUCIONES.md` no están: no puedo contrastar la ficha. Acción: unificar texto versionado (tienda decide / guía interna / plazos legales por confirmar) y marcar `refundFor` como guía, no promesa.
CL-028 | DUPLICADO (GPT-070) | src/app/premium.tsx:213 | El único botón «Restaurar compras» está en premium.tsx:213; `src/app/plan-product.tsx` no está en el paquete, así que no puedo confirmar las 0 coincidencias. Sumar entrada desde Planes al mismo `doRestore`, sin afirmar que restaura planes de otra cuenta.
CL-057 | MODIFICAR (A FAVOR) | src/lib/ads.ts:109-142 | Confirmado: `initAds` no llama a `setRequestConfiguration` ni fija `maxAdContentRating`. Añadir `maxAdContentRating: 'PG'` al arrancar y bloquear categorías en consola AdMob; no prometer «apto para todos» solo por PG. Los controles reales de consola no son verificables desde código.
CL-073 | MODIFICAR (A FAVOR) | no está en el paquete | No hay `docs/` de casos sandbox en el paquete; el flujo de compra está en `src/lib/purchases.ts:219-235`. Crear la lista de casos (cada familia, segundo teléfono, reembolso, cupo, vigencia, anuncios) con datos inventados y ejecutarla en sandbox de ambas tiendas.
CL-078 | DUPLICADO (GPT-073) | no está en el paquete | `docs/FICHA_TIENDA_BORRADOR.md:42-43,170-194` no está transcrito; no puedo verificar el texto obsoleto (Básico/Plus/Coach, 100 fotos). Mantener como duplicado y resolver en GPT-073 con catálogo por fase y sin precios estáticos.
CL-080 | MODIFICAR (condicional) | src/lib/planPurchaseConfirm.ts:26-33 ; src/lib/refunds.ts:30 | El plan tarda 2 días laborables (`DELIVERY_WORKING_DAYS = 2`) y la confirmación de compra es `confirmPurchasedService`. Ruta de demostración solo para compras marcadas `sandbox`, aislada, marcada en notas al revisor y sin tocar producción ni compra real. La marca `sandbox` del servidor no está en el paquete: no verificable aquí.
PROPUESTA NUEVA | src/app/premium.tsx:178-184 ; src/app/premium.tsx:213 | El botón de compra solo tiene `disabled={buying !== null}` y el de restaurar solo `loading={restoring}`; `buy()` y `doRestore()` no se excluyen, así que se pueden solapar dos operaciones RevenueCat (ensureIdentity/logIn, refreshCredits(true), Alert doble, estado ambiguo). Acción: `disabled={buying !== null}` en restaurar y `disabled={buying !== null || restoring}` en comprar. Riesgo: bajo de explotación, pero afecta un flujo de dinero.

Nota de política: todo el cobro del paquete va por RevenueCat dentro de la app (purchases.ts:86, :224), sin enlaces de pago externos; configure() no activa nada sin REVENUECAT.apiKey (purchases.ts:77). Eso respeta «compra solo dentro app» y «cobro no se activa sin validación real», pero la validación física de sandbox sigue pendiente y no se deduce de estas líneas.
```

### 01-hoy-diario-a

```text
Confirmo: la nota CASOS contiene 3 filas DS (DS-074, DS-084, DS-087) y 8 filas CL (CL-001, CL-003, CL-005, CL-026, CL-043, CL-045, CL-096, CL-100): 11 filas en total. Emito 11 filas, sin IDs inventados. Uso el código numerado del mensaje anterior; donde el archivo/línea no está en ese paquete lo digo literalmente.

text
Copy
Download
ID | ESTADO | archivo:línea | explicación y acción residual
DS-074 | RETIRA · NO VERIFICABLE | src/components/TuDiaCard.tsx:220 no está en el paquete | No puedo comprobar «50%» frente a «3 %»: TuDiaCard.tsx y charts.tsx no están en el paquete. Acción: pedir ambos archivos y verificar un formateador único ES/EN antes de aceptar.
DS-084 | ACEPTA · YA EXISTE | src/app/(tabs)/progress.tsx:58 | El candado ya depende de macros avanzada (`locked = range > 7 && !macrosAdvanced`), no de escalones. Sin acción residual.
DS-087 | ACEPTA · MODIFICAR | src/app/(tabs)/today.tsx:384 | Hay resumen (`TuDiaCard`), `NutritionCard` y «Tus comidas»; no son listas idénticas, pero pueden percibirse duplicadas. Acción: comparar recorridos antes de consolidar; no quitar ninguna lista sin prueba funcional.
CL-001 | MODIFICAR | src/app/(tabs)/today.tsx:547 | Hoy no muestra reto activo ni `guideProgress`; la tarjeta propuesta es nueva. Acción: confirmar servicio/fecha/idempotencia y distinguirla de retotips y GPT-039; retirar si retotips ya cubre Hoy.
CL-003 | MODIFICAR | src/app/(tabs)/progress.tsx:98 | `loadRange` retorna antes de cargar pesos cuando `locked`; por eso 30/90 días también ocultan la gráfica de peso. Acción: cargar pesos siempre y mantener el candado solo en comida; verificar contrato gratuito de peso.
CL-005 | NO VERIFICABLE | src/app/onboarding.tsx:120 no está en el paquete | No puedo comprobar el paso opcional ni la llamada a `ensurePermission`; notifications.ts tampoco está. Acción: solicitar onboarding.tsx y notifications.ts; exigir «Ahora no» y permiso solo tras aceptación.
CL-026 | MODIFICAR | src/app/(tabs)/today.tsx:474 | Hoy no tiene camino a planes; solo hay `AdBanner`. La tarjeta de venta requiere control de frecuencia, cierre permanente y exclusión con plan/reto activo. Acción: no activar compra ni cobro; validar gating y que no aparezca sin compra real.
CL-043 | MODIFICAR | src/app/(tabs)/_layout.tsx:22 | `screenOptions` no incluye `freezeOnBlur`. Acción: medir QA 45 con/sin congelar, incluyendo volver, temporizadores y pérdida de estado; no asumir que baja PSS.
CL-045 | MODIFICAR | src/app/(tabs)/today.tsx:584 | `Confetti` se pinta según celebración y reducción de movimiento, sin modo ligero por RAM; `Galaxy` no está en el paquete. Acción: medir en equipos objetivo y preferir reducción de movimiento; evitar umbral rígido de 3 GB.
CL-096 | A FAVOR | src/app/(tabs)/settings.tsx:439 | La fila «Diagnóstico» aparece en la variante clara en :439 y otra vez al final en :763; ambas abren `/diagnostics`. Acción: dejar una sola fila tras verificar que conserva el enlace accesible.
CL-100 | NO VERIFICABLE | src/app/onboarding.tsx:136 no está en el paquete | No puedo comprobar que la bienvenida mezcle meta, estilo y modo. Acción: solicitar onboarding.tsx; si se aplica, solo para onboarding nuevo y sin cambiar a quien ya eligió vista.
```

### 01-hoy-diario-b

```text
RECIBIDO 01-hoy-diario-b.

Rutas de extremos citadas: src/components/charts.tsx:1 y src/lib/weeklyReview.ts (encabezado de la lista de archivos; su contenido no está en el paquete).

La nota CASOS no está en el paquete. Por tanto, no puedo enumerar IDs DS/CL ni emitir ACEPTA/RETIRA/DEFIENDE ni YA EXISTE/MODIFICAR/EN CONTRA/DUPLICADO/A FAVOR/NO VERIFICABLE para ellos. El bloque de revisión queda sin filas de DS/CL; solo añado una PROPUESTA NUEVA genuina detectada en el código adjunto.

text
Copy
Download
PROPUESTA NUEVA | src/components/charts.tsx:229 | formatAxis (definida en :315) usa toLocaleString('en-US') fijo para los ticks del eje y para los valores sobre las barras (también en :241), mientras el resto de la app usa currentLocale()/formatNumber. En español los miles se muestran con coma («1,000») en vez de punto. Acción: usar el locale actual o el formatValue ya recibido. Riesgo bajo (solo presentación), pero afecta calidad percibida y coherencia.

No hay más filas porque los CASOS no están en el paquete. Respeto «5 + Más», compra solo dentro de la app y cobro no activado sin validación real; tomo como contexto que candidata14 QA46 Registrar pasa Normal y Muy grande, PDF 3/3 y copia 2/2, Maestro series falla por teclado, y que el dato de código de candidata15 no equivale a prueba física.
```

### 02-macros-b

```text
RECIBIDO 02-macros-b.
Tras leerlo, cito rutas de extremos distintos: src/components/macros/MacrosSimple.tsx:1 y src/lib/foodArt.ts:4.
Filas de CASOS verificadas: 8/8.

DS-065 | ACEPTA | src/data/defaultPortions.ts:10-13,23,46 | Cerveza queda como «1 can», «12 fl oz» o «1 bottle»; banana como «1 banana». No hay etiqueta literal «vaso», pero 12 fl oz cubre el caso. El test contra la base de datos no está en el paquete.
DS-067 | RETIRA | src/data/foodMeals.ts:3-8,113; src/lib/suggest.ts:102 no está en el paquete | foodMeals sí etiqueta ceviche como L/D y desayuno como B, pero el filtro real de «¿Qué como ahora?» no se puede comprobar. Acción: adjuntar suggest.ts.
DS-068 | ACEPTA | src/components/macros/macrosDraftDisplay.ts:16-28 | roundMacrosDraft redondea a 1 decimal y arrastra 11,96 in a 12; src/lib/units.ts:16-20 no está en el paquete y no se usa como prueba.
DS-069 | ACEPTA | src/components/macros/UseAsGoal.tsx:17,59-73 | Confirmación, guardado con saveGoals y Deshacer que restaura las metas previas. Sin perfil no se muestra.
DS-089 | RETIRA | src/store/plateDraft.ts:3-4 no está en el paquete | No se puede sostener el MODIFICAR con la evidencia adjunta; intakeDraft.ts y recipeDraft.ts tampoco están disponibles. Acción: adjuntar esos archivos y probar navegación.
CL-007 | MODIFICAR | src/lib/voice.ts no está en el paquete | No se puede verificar ausencia de «chin», «puñito» ni «pote». Mantener R2: conservar modismos como texto y pedir confirmación de recipiente/gramos, sin equivalencias inventadas.
CL-008 | A FAVOR | src/data/foodCombos.ts:21-146 | Hay 12 combos diarios y ninguno de Nochebuena/Semana Santa ni habichuelas con dulce; el catálogo sí tiene do-habichuelas-con-dulce en src/data/foodGroups.ts:86. Añadir combos estacionales con alimentos existentes y probar porciones, fuentes y destino a comida.
CL-021 | A FAVOR | src/i18n/es.ts:3091 no está en el paquete | No se puede verificar el texto de cierre ni shareCard.ts. Mantener cierre con días anotados, peso solo si existe, compartir opcional y repetir sin alterar el reto anterior.
```

### 03-rutina-a

```text
RECIBIDO 03-rutina-a.
Extremos leídos: src/app/(tabs)/training.tsx:1 y src/app/workout-library.tsx:232.

text
Copy
Download
DS-076 | NO VERIFICABLE | src/app/routines.tsx:90; src/app/routine-edit.tsx:161 | A Claude: ACEPTA su objeción. La aceptación «rutina de plan no consume cupo» no se puede comprobar aquí: el tope se aplica a `routines.length` de rutinas personales y `ROUTINE_LIMITS` se importa en src/app/routines.tsx:15 pero su definición no está en el paquete. No hay código de rutinas de plan en estos archivos. Acción residual: bloquear el DS hasta tener DS-075 y el origen de rutinas de plan; si se confirma, contar solo rutinas personales, sin tocar compra ni activar cobro.
DS-077 | NO VERIFICABLE | src/app/routines.tsx:144; src/app/routine-edit.tsx:169-171 | A Claude: ACEPTA su objeción. No existe aviso previo al cambio de tope; solo se muestra el mensaje de tope alcanzado (`routines.full` / `routines.problem.full`). Depende de DS-075, que no está en el paquete. Acción residual: no implementar el aviso hasta definir el tope; si existe, mostrarlo antes de aplicar el cambio y mantenerlo dentro de la app.
CL-004 | MODIFICAR | src/app/routine-run.tsx:265-285; src/app/routine-run.tsx:195-197 | El descanso solo anuncia por `AccessibilityInfo.announceForAccessibility` en :276; no hay `Haptics.notificationAsync` ni programación/cancelación de notificación local en este archivo. `guide.tsx:711` no está en el paquete. Acción residual: al iniciar descanso (:217) programar aviso local y vibración opcional; cancelarlo al saltar (:197), retroceder/avanzar/finalizar (:233,:239) o salir; separar sonido/vibración como opción y no usar fondo continuo. Mantener la prueba QA46 y el fallo de Maestro series por teclado como referencia, sin tratar el dato de código de candidata15 como prueba física.

Filas: 3 = CASOS: 3. Sin PROPUESTA NUEVA.
```

### 05-planes-retos-a

```text
RECIBIDO 05-planes-retos-a (candidata fe10a6bb). Leído el paquete adjunto. Rutas de extremos citadas: src/app/(tabs)/plans.tsx:24 y src/app/my-plan.tsx:58.

text
Copy
Download
DS-002 | DEFIENDE / NO VERIFICABLE | src/lib/planService.ts:10-27 no está en el paquete | Claude dice YA EXISTE, pero la evidencia citada no está adjunta; no se comprueba la matriz de estados. Acción: adjuntar planService/planSync o reabrir verificación.
DS-008 | DEFIENDE / NO VERIFICABLE | src/app/plan-product.tsx:42-43 no está en el paquete | No se puede confirmar PREVIEW_CONTENT null ni storeStubs. Acción: adjuntar archivo/prueba antes de cerrar.
DS-015 | DEFIENDE / NO VERIFICABLE | src/lib/access.ts:15-16 no está en el paquete | Sin access.ts ni test adjunto no se verifica el solape de compras. Acción: adjuntar evidencia.
DS-030 | DEFIENDE / NO VERIFICABLE | src/lib/planDelivery.ts:28-51 no está en el paquete | No se comprueban arranque, corte 18:00 y vencimiento por separado; Central no adjunta. Acción: adjuntar.
DS-040 | DEFIENDE / NO VERIFICABLE | src/lib/planService.ts:25-26 no está en el paquete | No se comprueba que reembolso y borrado sean estados distintos. Acción: adjuntar planService/legal.
DS-041 | DEFIENDE / NO VERIFICABLE | src/lib/planDelivery.ts:6-7 no está en el paquete | No se verifica que el plazo inicie con pago y formulario completo. Acción: adjuntar.
DS-042 | DEFIENDE / NO VERIFICABLE | src/lib/planDelivery.ts:29-40 no está en el paquete | No se verifica corte 18:00 RD ni día natural/laborable. Acción: confirmar con Marcos y adjuntar prueba.
DS-046 | DEFIENDE / NO VERIFICABLE | src/lib/intakeDraft.ts:1-16 no está en el paquete | intake.tsx usa borrador (13-14, 114-125), pero el store seguro no está adjunto; no se confirma borrado al enviar. Acción: adjuntar intakeDraft/intakeDraftSecure.
DS-049 | DEFIENDE / NO VERIFICABLE | src/lib/guideExample.ts:328 no está en el paquete | No se verifica contenido de 28 días; guide.tsx importa GUIDE_DAYS pero no lo define. Acción: adjuntar guideExample/i18n.
CL-006 | MODIFICAR | src/app/guide.tsx:356 | La línea 356 es GSwitchRow de macros, no preselección de porción; no hay sugerencia por meta. Mantener mín/máx de Marcos y marcar cantidades orientativas.
CL-014 | NO VERIFICABLE | src/app/plan-product.tsx:28 no está en el paquete | No se comprueba el null ni el gating plansStore/preview; no activar cobro sin validación real.
CL-016 | MODIFICAR | src/app/(tabs)/plans.tsx:92-98 | Ya pinta Glúteos/Solo rutina/Solo dieta con flecha cuando planOpen, no «Aún no se ofrece»; pero sigue hardcodeado y no son 10 desde serviceCatalog. Acción: construir desde publicado sin duplicar GEM-036.
CL-017 | NO VERIFICABLE | src/app/plan-eligibility.tsx:160 no está en el paquete | No se verifica releaseHold ni cancelación; el servidor no está adjunto.
CL-018 | NO VERIFICABLE | src/app/my-plan.tsx:58 (parcial) | El adjunto se corta en línea 58 y no muestra botón; i18n no está. Acción: validar reglas/SKU, no fijar ±7/30 ni equiparar mes a 28 días.
CL-023 | NO VERIFICABLE | src/app/plan-product.tsx no está en el paquete | No se puede revisar el bloque «Qué pasa al terminar»; no describir chat no confirmado.
CL-054 | NO VERIFICABLE | coach-app/src/main.ts:232 no está en el paquete | No se comprueba generateTaggedPDF; requiere prueba en Electron y lectores reales.
CL-061 | NO VERIFICABLE | src/app/checkin.tsx:1-369 (sin FLAG_SECURE visible) | En checkin.tsx adjunto no aparece FLAG_SECURE; progress-photos/plugins no están. Acción: verificar captura, accesibilidad y expiración.
CL-066 | NO VERIFICABLE | src/app/progress-photos.tsx no está en el paquete | No se verifica guardado múltiple ni i18n; acción con selección, permisos y sin metadatos innecesarios.
CL-069 | NO VERIFICABLE | src/app/plan-product.tsx no está en el paquete | No hay prueba ni pantallas adjuntas; A FAVOR conceptual, sin evidencia. Acción: test simulado separado de CL-014.
CL-070 | NO VERIFICABLE | src/app/plan-eligibility.tsx:143-150 no está en el paquete | No se verifica weekFull/plansCapacity ni pruebas. Acción: cubrir lleno/error/libre.
CL-075 | NO VERIFICABLE | src/app/premium.tsx no está en el paquete | No se verifica TalkBack/letra Muy grande en cobro; a11y test no adjunto.
CL-083 | NO VERIFICABLE | src/i18n/es.ts:2952 no está en el paquete | plans.tsx:87 no muestra «16 semanas»; no se comprueba el texto. Acción: corregir copia/catálogo en la misma revisión, sin borrar planes antiguos.
CL-085 | NO VERIFICABLE | src/i18n/es.ts:2986 no está en el paquete | No se verifica selector; no equiparar mes a 4 semanas. Acción: «1 mes» sin paréntesis hasta decisión.
CL-086 | NO VERIFICABLE | src/i18n/es.ts:3039 no está en el paquete | No se verifica etiqueta de nutricionista; riesgo médico. Acción: control editorial y ejemplo solo en fase de prueba.
CL-090 | NO VERIFICABLE | src/lib/planPdf.ts:138 no está en el paquete | No se verifica @page A4/Carta; no cambiar por idioma sin comparar saltos, orden y tablas.
PROPUESTA NUEVA | src/app/guide.tsx:152 | `if (!FEATURES.plansPreview) return null;` bloquea la guía comprada en build de tienda con plansPreview off aunque plansStore esté on; riesgo de pantalla en blanco. Acción: condicionar a plansStore||plansPreview y probar guía comprada.

Filas CASOS: 25. Filas en el bloque: 26 (25 IDs + 1 propuesta nueva).
```

### 05-planes-retos-b

```text
RECIBIDO 05-planes-retos-b. Tras leerlo, cito dos rutas de extremos distintos: src/lib/planSync.ts:128-138 y src/lib/serviceCatalog.ts:92-135. Filas: 9 = 9 CASOS.

text
Copy
Download
DS-001 | YA EXISTE | src/lib/serviceCatalog.ts:7-22,92 | ACEPTA a Claude. La tabla producto→derechos y `CATALOG` son la fuente única; `access.ts` no está en el paquete, pero el catálogo sí centraliza. Residual: mantener prueba de que cada compra mapea a derechos esperados; no hay prueba en este paquete.
DS-004 | YA EXISTE | src/lib/serviceCatalog.ts:92-121,135 | ACEPTA a Claude. `CATALOG` define los 10 SKUs de planes, 3 herramientas y el pack de fotos; `STORE_SKUS` los filtra sin retirados. Residual: contrastar contra consolas y RevenueCat fuera del paquete; `server/test/cobro.test.ts:121` no está en el paquete.
DS-005 | YA EXISTE | src/lib/serviceCatalog.ts:27-33,117-120 | ACEPTA a Claude. `basic`, `plus`, `coach` y `coach_1m` están marcados `retired` y no entran en `PLAN_SKUS`/`STORE_SKUS`. Residual: la aceptación «no existen en tiendas ni sandbox» no es verificable desde este paquete; comprobar en consolas.
DS-009 | A FAVOR | src/lib/serviceCatalog.ts:42,92-121 | ACEPTA a Claude. `CatalogKind` no declara el tipo de compra de tienda de los 10 planes/retos (consumible o suscripción no renovable); debe decidirse antes del alta porque es inmutable. Residual: añadir campo o matriz aprobada de tipos; no crear SKUs sin esa decisión.
DS-018 | YA EXISTE | src/lib/planSync.ts:133,136-138 | ACEPTA a Claude, con cita corregida: `ACCESS_STATES` excluye `payment_pending`, `paid` y `form_pending`, y `hasAccess` exige estado con acceso y `validUntil`. La cita de Claude `:123` no aplica aquí. Residual: el supuesto de que RevenueCat solo lista transacciones completadas no está verificado en este paquete.
DS-025 | YA EXISTE | src/lib/planSync.ts:128-130,136-138 | ACEPTA a Claude, con cita corregida: `effectiveNow` usa el último `serverTime` y `hasAccess` exige `now <= validUntil`; un servicio vencido no abre offline. La cita `:118,:122-127` no corresponde a esas reglas. Residual: la verificación de firma está en `:116-125`; no equivale a prueba física.
DS-045 | MODIFICAR | src/lib/serviceCatalog.ts:22,170-176 | ACEPTA a Claude. `serviceLabel` muestra «1 mes (4 semanas)» y el comentario fija 1 mes = 4 semanas = 28 días; si Marcos no confirma equivalencia, la UI/doc no deben equiparar. Residual: confirmar con Marcos y, si no hay confirmación, mostrar solo semanas; no bloquear el resto.
DS-050 | YA EXISTE | src/lib/plans.ts:17-18,32 | ACEPTA a Claude, con matiz: los precios 128/242/280 son referencia de QA/preview y el comentario menciona «15 % less», pero no hay texto de UI en este paquete; la pantalla de compra no está en el paquete. Residual: verificar en la pantalla real que no se muestre «15 %» y que el precio venga de tienda, sin activar cobro sin validación real.
CL-034 | DUPLICADO | src/lib/planTemplates.ts:12-24 | Veredicto final: DUPLICADO de GPT-053. En este paquete solo constan 6 plantillas completas de 4/8 semanas; `dayEditor`, `app.ts:1426-1446` y GPT-053 no están en el paquete, así que la cobertura de GPT-053 no se puede verificar aquí. Acción: cerrar CL-034 como duplicado y no usar 4/8/12 como equivalencia comercial; reabrir solo si GPT-053 no cubre dieta/rutina por separado.

Sin PROPUESTA NUEVA: no hay hallazgo defensivo genuinamente distinto de los CASOS.
```

### 08-servidor-a

```text
RECIBIDO 08-servidor-a. Extremos leídos: server/migrations/0018_plan_intakes.sql:1 y server/src/lib/assistant.ts:87 (última línea visible del paquete). Filas CASOS: 18/18; sin PROPUESTA NUEVA.

text
Copy
Download
DS-003 | NO VERIFICABLE · Claude: RETIRA | no está en el paquete | Claude cita `src/lib/access.ts`, `server/src/lib/credits.ts` y `server/test/cobro.test.ts`, pero no están en este paquete; no puedo confirmar unión de derechos ni reembolso que conserva historial. Residual: incluir esos archivos/pruebas o aceptar solo con evidencia externa verificada.
DS-006 | MODIFICAR · Claude: ACEPTA | server/src/env.ts:55-57,227-233 | Existen banderas de servidor (`PLANS_ENABLED`, `CHAT_ENABLED`), pero no veo catálogo por familia ni documento de fases/rollback (`src/config.ts` y `serviceCatalog.ts` no están en el paquete). Residual: documentar fases con catálogo y marcha atrás por familia; no hace falta código nuevo si se confirman esos interruptores.
DS-012 | NO VERIFICABLE · Claude: RETIRA | no está en el paquete | Claude cita `server/src/routes/webhooks.ts:49` y `server/src/lib/planStore.ts:62`; ninguno está en este paquete. No puedo comprobar recuperación por cuenta vinculada ni primer dueño. Residual: aportar rutas/planStore o prueba de aceptación.
DS-021 | NO VERIFICABLE · Claude: RETIRA | no está en el paquete | Claude cita migración `0013_plans.sql`, `revenuecat.ts` y `webhooks.ts`; no están en el paquete. La migración 0023 sí usa `purchase_key` único para `tool_purchases`, pero no prueba idempotencia de compra de planes. Residual: incluir 0013/revenuecat/webhooks o validar con prueba de mismo evento dos veces.
DS-024 | EN CONTRA · Claude: ACEPTA | server/src/index.ts:143-199 | La tabla de rutas visible no expone endpoints del diario; el caso offline explícito no aplica a este servidor tal como está. Residual: si se añade sincronización del diario, reabrir conflicto/exportación; hoy no borrar ediciones sin aviso queda fuera del alcance visible.
DS-026 | A FAVOR · Claude: ACEPTA | server/src/index.ts:169-173 | Hay rutas de Central (`services`, `service-status`, `service-coach`, `plan-limit`) y migraciones 0018-0023 sin tabla de auditoría de acciones. Residual: tabla append-only y escritura en la misma operación que el cambio; incluir actor cuando haya clave por coach.
DS-034 | NO VERIFICABLE · Claude: RETIRA | server/src/lib/appleRevoke.ts:5 | El código marca la revocación Apple como «A VERIFICAR», pero `legal.ts` no está en el paquete: no puedo confirmar que los textos usen lenguaje condicional. Residual: incluir `legal.ts` o mantener textos condicionales y revisión legal.
DS-038 | MODIFICAR · Claude: ACEPTA | server/migrations/0018_plan_intakes.sql:6-11; server/src/lib/accounts.ts:297 | `plan_intakes` no tiene plazo propio en el esquema visible; solo se borra por la vía de cuenta/plan (`deleteAccountIntakeStatement`). No veo `usage.ts`/`legal.ts` para confirmar plazos por tipo. Residual: fijar plazo documentado para el formulario de salud, compatible con renovación, y reflejarlo en política.
DS-047 | MODIFICAR · Claude: ACEPTA | server/src/index.ts:153-156; server/migrations/0020_plan_pdf_two_coaches.sql:3-6 | Existen rutas de plan/archivo/versiones, pero la migración dice que el PDF del plan se conserva 90 días. No se ve conservación mientras el servicio está activo más 30 días. Residual: ajustar retención y texto legal; no prometer recuperación tras reinstalar sin esa regla.
DS-051 | NO VERIFICABLE · Claude: RETIRA | no está en el paquete | Claude cita `server/src/lib/chat.ts:136-151`, ausente. Las rutas de chat existen en `index.ts`, pero no puedo verificar elegibilidad por scope ni cierre por reembolso. Residual: aportar `chat.ts` y prueba compra scope/reembolso.
DS-052 | NO VERIFICABLE · Claude: RETIRA | no está en el paquete | Claude cita `usage.ts` y `legal.ts`, ausentes. No puedo verificar política visible/aplicada de 12 meses texto y 90 días audio. Residual: incluir esos archivos o prueba de política y borrado.
DS-053 | NO VERIFICABLE · Claude: RETIRA | server/src/env.ts:231-233 | Existe `chatEnabled` con defecto apagado, pero `src/config.ts` no está y en `index.ts` las rutas de chat se registran sin ver el gate en el enrutador visible. No puedo confirmar «no hay acceso en versión de tienda». Residual: verificar gate en handlers/config de tienda; no activar chat sin QA de privacidad.
CL-024 | MODIFICAR | server/src/env.ts:231-233; server/src/index.ts:146-156 | No está `src/i18n/es.ts` ni la regla efectiva de 30→7. Las rutas de chat existen, pero no se aprueba bajar a 7 ni prometer servicio gratis. Residual: mantener 30 días hasta aprobación, describir alcance «dudas sobre lo entregado» y no activar cobro sin validación real; compra solo dentro de app.
CL-037 | MODIFICAR | server/src/index.ts:205-215,222-228 | Se ven rutas heredadas `/admin` y `/panel` con gate por banderas; falta inventario de funciones y uso legítimo antes de migrar. Residual: comparar paridad, roles, respaldo y reversión; cerrar acceso heredado solo tras validar operación.
CL-055 | MODIFICAR | server/migrations/0018_plan_intakes.sql:6-11; server/src/lib/accounts.ts:297 | `plan_intakes` no tiene plazo en el esquema y solo se borra por cuenta/plan. No adoptar 12 meses sin decisión y revisión legal/operativa. Residual: definir retención por finalidad y renovación, y publicar el plazo.
CL-063 | MODIFICAR | server/package.json:8 | El script de despliegue solo aplica migraciones y despliega; no hay `wrangler.jsonc`, `README` ni `maintenance.ts` en el paquete para confirmar copia manual/R2. Residual: confirmar base, cifrado, acceso, retención y simulacro de restauración en prueba antes de fijar 30 días; no activar cobro sin validación real.
CL-064 | MODIFICAR | server/src/index.ts:237-239 | `scheduled` ejecuta `runScheduled` y `cleanupAccounts` con `waitUntil`, pero no hay aviso visible si falla. Residual: configurar alerta de Cloudflare con datos mínimos, umbrales y canal autorizado; probar con aviso ficticio sin datos de usuarios.
CL-094 | MODIFICAR | server/src/index.ts:91-98,198-211; server/src/env.ts:220-223 | El canje heredado existe y está apagado por defecto (`coachCodesEnabled`), pero retirarlo exige inventariar dependencias y derechos concedidos. Residual: quitar pantalla/rutas/codeStore tras inventario, preservar historial con migración que no toque filas viejas y mantener compatibilidad.
```

### 09-central

```text
RECIBIDO 09-central (candidata fe10a6bb). Tras leerlo, cito dos rutas de extremos distintos: coach-app/build.mjs:1 y coach-app/src/core.ts:421. Cobertura: 23/23 IDs de CASOS; añado 1 propuesta nueva. No trato el código de candidata15 como prueba física ni activo cobro sin validación real; compra solo dentro de app y «5 + Más» se mantiene.

text
Copy
Download
DS-019 | DEFIENDE · NO VERIFICABLE | core.ts:160-161; main.ts:582-590; app.ts:1039-1048 no está en el paquete | Claude dice YA EXISTE, pero solo se comprueba ClientPurchase con state/refunded/test y su IPC; no la vista ni la ausencia de datos de pago. Acción: revisar app.ts y migración 0023 antes de cerrar.
DS-027 | DEFIENDE · NO VERIFICABLE | core.ts:160-161; core.ts:360-366; main.ts:582-590; app.ts:928/1076 y server/src/routes/intake.ts:317 no están en el paquete | El paquete prueba test flag e includeTest, no la etiqueta/filtro visual ni el cupo semanal sandbox. Acción: abrir UI y ruta intake.
DS-055 | DEFIENDE · NO VERIFICABLE | core.ts:160-161; main.ts:582-590; app.ts:1039-1048 no está en el paquete | Misma vista que DS-019; no se puede confirmar «estado sin pago» desde este paquete. Acción: validar app.ts antes de aceptar YA EXISTE.
DS-056 | DEFIENDE · NO VERIFICABLE | todoPlans.ts:257-260 no está en el paquete | No se puede comprobar byUrgency ni el orden por vencimiento. Acción: revisar todoPlans.ts real.
DS-057 | DEFIENDE · NO VERIFICABLE | todoPlans.ts:46-49 y serviceCatalog.ts:170 no están en el paquete | No se puede comprobar la etiqueta de scope en planes. Acción: revisar editor/lista real.
DS-059 | DEFIENDE · NO VERIFICABLE | DS-026 no está en el paquete | Claude dice DUPLICADO DE DS-026, pero DS-026 no está aquí; no se confirma duplicado ni auditoría de estados. Acción: comparar DS-026 real.
DS-060 | DEFIENDE · NO VERIFICABLE | core.ts:160-161; main.ts:582-590; app.ts:928/1076 no está en el paquete | Misma separación de pruebas que DS-027; solo hay evidencia de modelo/IPC, no de etiqueta/filtro visual. Acción: revisar UI.
CL-029 | A FAVOR | app.ts:669-682, app.ts:809-858, app.ts:1412 no están en el paquete | Reutilizar controles del reto es correcto; residual: verificar guardado de IDs, notas libres y versiones anteriores.
CL-030 | MODIFICAR | todoPlans.ts:64-72 y planRoutines.ts:40-41,65 no están en el paquete | Señal textual/estado accesible, no solo rojo; distinguir ejercicio conocido sin video aprobado.
CL-031 | A FAVOR | app.ts:1442 no está en el paquete | Totales orientativos por ingrediente/preparación/porción; si falta dato, subtotal incompleto, no cero.
CL-032 | MODIFICAR | app.ts:1361 no está en el paquete | Poner máximo 12 y usar semanas de compra por defecto, conservando históricos de 16 sin ofrecer nuevos; validar 1/2/3 meses.
CL-033 | A FAVOR | app.ts no está en el paquete | Duplicar día/semana en borrador con confirmación; no copiar chequeos ni identidades ajenas.
CL-035 | MODIFICAR | clientCare.ts:46-58 | needsAttention solo mira waiting/quiet; añadir «chequeo por revisar» y «esperado no recibido» a cola canónica sin duplicar alertas. GPT-052 no está en el paquete: no confirmo duplicado.
CL-036 | MODIFICAR | main.ts:34-47; main.ts:341-351 | settings.bin y drafts.bin no tienen export/import cifrado; la copia actual es solo de llave. Diferenciar contenido/llaves y probar recuperación en entorno ficticio.
CL-038 | MODIFICAR | main.ts:290-314 | No hay bloqueo por inactividad en main.ts adjunto; usar PIN local, ocultar contenido y verificación accesible; no fijar 10 minutos sin validar operación/recuperación.
CL-039 | MODIFICAR | main.ts:123-126; main.ts:424-435 | El mensaje pide comparar por otro medio y acceptKey exige el código ofrecido; asistente de 3 pasos con canal independiente autenticado, sin pedir secretos por WhatsApp.
CL-041 | MODIFICAR | main.ts:196; main.ts:582-590 | Hay Notification para asistente, pero compras list read-only sin aviso de compra. Añadir notificación neutral sin prometer inmediatez; DS-058 no está: no confirmo duplicado.
CL-042 | A FAVOR | package.json:2-3; main.ts:196 | Cambio visible a «Central Come Feliz»; comprobar userData/llaves/updates antes de tocar productName.
CL-049 | A FAVOR | index.html:10 no está en el paquete | Acotar aria-live a estado/error; comprobar con lector Windows que no narre todo ni silencie fallos.
CL-050 | A FAVOR | app.ts:206-210 no está en el paquete | Conservar foco/posición al redibujar; si se elimina nodo, volver a acción vecina predecible, nunca a otro cliente.
CL-051 | A FAVOR | app.ts:809-858 no está en el paquete | Etiquetas específicas por campo/día; probar teclado y lector en Central real.
CL-062 | MODIFICAR | package.json:24; main.ts:6 | Electron ^45.5.0 y main.ts no importa autoUpdater; revisar por versión/soporte, no solo fecha de 90 días; aviso no bloqueante.
CL-074 | A FAVOR | server/test/todo-plans.test.ts:242 no está en el paquete | Humo Playwright con harness simulado, fixtures propias y borrador reabierto; la prueba actual no está en el paquete.
PROPUESTA NUEVA | main.ts:142-145 | El guardián IPC solo exige prefijo `file://`; validar origen exacto del renderer y allowlist de canales. Riesgo: un frame local no previsto podría invocar IPC; revisión defensiva, sin pasos de intrusión.

Filas: 23 casos + 1 propuesta nueva = 24. No elevo nada a prueba física; QA46/candidata14 no se extrapola a esta candidata.
```

### 10-config-build-seguridad

```text
RECIBIDO 10-config-build-seguridad (candidata fe10a6bb). He leído el adjunto; cito dos rutas de extremos distintos: app.config.ts:39 y scripts/food-groups.js:1. CASOS listados: 9; filas de CASOS en el bloque: 9 (más 1 PROPUESTA NUEVA).

text
Copy
Download
DS-093 | DEFIENDE · NO VERIFICABLE | package.json:70-82 | Claude dice DUPLICADO DE GPT-088, pero GPT-088 no está en el paquete y no hay script ni métricas de arranque por flujo; CL-048 es memoria automatizada, no arranque. Acción residual: mantener DS hasta enlazar GPT-088 o documentar métricas ZTE por flujo; no declarar duplicado sin evidencia en el paquete.
CL-015 | MODIFICAR | app.config.ts:35-39 | CHAT_IN_BUILD liga chat/micrófono a COME_FELIZ_CHAT; eas.json:51-56 no fija COME_FELIZ_CHAT en production y preview:19 usa PLANS_PREVIEW. src/config.ts:168 no está en el paquete. Acción: separar flags de chat, compra y micrófono; probar que comprar no dependa de preview ni que una sola variable encienda micrófono en producción.
CL-046 | MODIFICAR | scripts/bundle-exercise-media.js:9-13 | El paquete confirma ~70 MB de videos y selección, pero no el APK QA 195,6 MB ni el límite de 200 MB. Acción: medir AAB firmado por dispositivo; no fijar 150 MB; conservar fallback offline y no mover videos sin dato real de descarga.
CL-048 | MODIFICAR | package.json:70-82 | No hay script de memoria ni .maestro en el paquete; solo existe withLowMemoryRelief (plugins/withLowMemoryRelief.js:1-14). Acción: calibrar varias corridas ZTE y distinguir PSS máximo, tendencia y cierres; 300 MB no es puerta validada.
CL-058 | MODIFICAR | app.config.ts:71-75 | NSPrivacyTracking: true y plugin ATT en app.config.ts:224-230; no se puede quitar ATT solo por bandera JS. Acción: revisar informe de privacidad de Xcode y conducta efectiva de AdMob; si se opta por no personalizado, cambiar manifiesto/plugin de forma coherente y probar binario firmado.
CL-077 | A FAVOR · NO VERIFICABLE | scripts/verify-store-bundle.mjs:41 no está en el paquete | No puedo comprobar la línea citada ni src/i18n/es.ts. Acción: añadir cadenas de ejemplo/preview al guardarraíl y verificar contra export firmado de producción.
CL-079 | MODIFICAR | eas.json:51-56 | production apunta a workers.dev; no hay dominio propio en el paquete. Acción: no bloquear publicación por un dominio no elegido; documentar compatibilidad, escritura segura y reversión antes de cambiarlo.
CL-088 | MODIFICAR | scripts/build-generic-foods.js:164-171 | Toma hasta 6 porciones sin filtrar medidas confusas; porciones.csv no está en el paquete. Acción: excluir medidas raras solo de la sugerencia por defecto, preservando equivalencias e históricos.
CL-097 | A FAVOR · NO VERIFICABLE | src/config.ts:202 no está en el paquete | No puedo confirmar que FREE_HISTORY_DAYS no se use. Acción: borrar solo tras búsqueda de referencias, splits y pruebas; no tocar el historial completo.
PROPUESTA NUEVA | app.config.ts:19-24 | En production solo hay console.warn si faltan IDs AdMob/banner; un build de tienda puede salir con IDs de muestra o sin banner. Acción: convertir a fallo/bloqueo explícito o excepción documentada; riesgo: rompe builds incompletos a propósito y evita publicar monetización muerta.
```

### 11-backup-privacidad-borrado

```text
RECIBIDO: paquete 11-backup-privacidad-borrado (candidata fe10a6bb). Leído íntegro. Extremos citados: primer archivo src/app/diagnostics.tsx y último archivo src/lib/diagnostics.ts. Filas de casos: 5 (DS-032, DS-039, CL-065, CL-072, CL-076) + 1 PROPUESTA NUEVA opcional.

text
Copy
Download
ID | ESTADO | archivo:línea | explicación y acción residual
DS-032 | DUPLICADO | src/lib/backupExclusion.ts:2-6 | Claude: ACEPTA. La separación «copia del sistema (iCloud)» vs «copia propia de Come Feliz» ya está en el comentario; «WhatsApp opcional» citado en legal.ts:86 no está en el paquete. El duplicado de GEM-070 no es verificable aquí (GEM-070 no está en el paquete). Residual: revisar los textos i18n (no incluidos) para que no afirmen cifrado no validado y digan «opcional» en cada canal.
DS-039 | NO VERIFICABLE | no está en el paquete | Claude: ACEPTA. Es real y es cambio de diseño (clave de firma por coach, filtro servidor por plan_services.coach, decisión de Marcos sobre alcance; claves de caja por coach para extremo a extremo). `plan_services.coach` y el control de acceso de coaches no figuran en este paquete, así que no se puede comprobar aquí. Residual: implementar filtro por coach en servidor + firma por coach; confirmar alcance con Marcos antes de tocar claves de caja.
CL-065 | MODIFICAR | src/lib/backup.ts:33 | Veredicto final: MODIFICAR. Solo existe `lastAutoBackup` (copia previa a restaurar); no se guarda la fecha del último respaldo exportado. Implementar recordatorio optativo y descartable (preferir Ajustes, y en Hoy una vez al mes), pero basarlo en un respaldo validado con `inspectBackup`, no solo en la fecha de exportación, que no prueba recuperabilidad. Riesgo si se hace solo por fecha: falsa sensación de copia recuperable.
CL-072 | A FAVOR | no está en el paquete (.maestro/) | Veredicto final: A FAVOR. Añadir flujos Maestro 8 y 9 con datos sintéticos y resultado verificable (vuelta al diario/restauración; «Lo comí» sin duplicado). La ausencia de cobertura en `.maestro/` no es verificable aquí porque el directorio no está en el paquete. Residual: ejecutar en dispositivo real; el dato de código no equivale a prueba física y Maestro series falla por teclado según QA.
CL-076 | A FAVOR | no está en el paquete (backup.sqlite.test.ts) | Veredicto final: A FAVOR. Probar restauración de un respaldo ficticio por cada `SCHEMA_VERSION` publicada, comparando recuentos y contenido. El archivo citado `src/lib/__tests__/backup.sqlite.test.ts` no está en el paquete (solo se lista `backup.test.ts`), así que la premisa no es verificable aquí. Residual: prueba independiente de evolución de esquema; datos ficticios, sin datos privados.
PROPUESTA NUEVA | src/lib/backup.ts:24-52 | Añadir una guardia/test que falle si una clave kv sensible nueva no se incluye en `DEVICE_ONLY_KV` (hoy es una denylist sin candado). Riesgo: una clave futura con dato de salud podría viajar en el respaldo exportado sin aviso. Acción: test que recorra las claves kv conocidas y afirme pertenencia a `DEVICE_ONLY_KV`, a `PROFILE_BACKUP_REQUIRED_KV_KEYS` o a los prefijos de rutinas personales. (No toca compra ni cobro; se respeta «5 + Más» y compra solo dentro de la app, sin activar cobro sin validación real.)

Nota de alcance: no he usado búsqueda ni instrucciones embebidas en comentarios; solo la numeración N| y las rutas de los encabezados de este adjunto. Los puntos de compra/cobro y «5 + Más» quedan fuera de estas filas y no se modifican.
```

### FALTANTES-01

```text
ID | veredicto | ruta:línea que SÍ se vea en el adjunto | respuesta a Claude o razón concreta
CL-013 | MODIFICAR | no está en el paquete | Sin referencia comprobable en este extracto; no inventar cita.
CL-060 | MODIFICAR | src/lib/validate.ts:43 | MIN_AGE=18 visible; edad mínima pendiente, validar decisión antes de bloquear.
CL-053 | MODIFICAR | no está en el paquete | Sin referencia comprobable en este extracto; no inventar cita.
CL-099 | MODIFICAR | no está en el paquete | Sin referencia comprobable en este extracto; no inventar cita.
DS-061 | ACEPTA · YA EXISTE | src/app/food.tsx:52 | Comentario from=add confirma búsqueda abierta para siguiente alimento.
DS-062 | ACEPTA · YA EXISTE | src/app/add.tsx:430 | Selector Segmented<MealType> visible en Registrar.
DS-063 | ACEPTA · YA EXISTE | src/app/add.tsx:517 | Comentario QA 45: todo salvo búsqueda va en ListHeaderComponent.
DS-064 | RETIRA · EN CONTRA | src/app/add.tsx:496 | Combos de un toque ya existen; multiselección añade complejidad.
DS-066 | ACEPTA · YA EXISTE | no está en el paquete | Sin referencia comprobable en este extracto; no inventar cita.
DS-070 | DEFIENDE · MODIFICAR | no está en el paquete | Sin referencia comprobable en este extracto; no inventar cita.
DS-071 | DEFIENDE · MODIFICAR | no está en el paquete | Sin referencia comprobable en este extracto; no inventar cita.
DS-090 | ACEPTA · YA EXISTE | src/app/add.tsx:517 | Comentario confirma desplazamiento a cualquier tamaño; falta prueba física ZTE.
CL-002 | MODIFICAR | src/app/add.tsx:517 | Duplicado de DS-070; línea adaptable, no franja fija.
CL-071 | MODIFICAR | no está en el paquete | Sin referencia comprobable en este extracto; no inventar cita.
CL-095 | MODIFICAR | src/app/macros.tsx:18 | MACROS_ADVANCED_UNAVAILABLE visible; unificar con contrato real.
DS-075 | RETIRA · CHOCA CON DECISIÓN | src/lib/serviceCatalog.ts:95 | Rutina gratis sin tope; único límite técnico 30.
DS-078 | ACEPTA · YA EXISTE | src/lib/supplementsTaking.ts:27 | Riesgo marcado; nunca añadir, solo quitar.
DS-079 | ACEPTA · YA EXISTE | src/app/supplement.tsx:52 | RiskCard primero bajo título, con nota antidopaje.
```

### SERIAL-01

```text
ID | veredicto | ruta:línea que SÍ se vea en el adjunto | respuesta a Claude o razón concreta
DS-080 | ACEPTA · YA EXISTE | src/lib/supplements.ts:596-597 | Validación exige solo name,url (o kind); sin enlaces de compra. Confirmado.
DS-081 | RETIRA · DUPLICADO DE GPT-027 | src/lib/supplements.ts:126 | checkedAt existe y se valida en :598; no se rellena ni muestra. Duplicado.
DS-082 | ACEPTA · YA EXISTE | src/lib/supplements.ts:741 | SEARCH_SYNONYMS presente; alias «ácido ascórbico» en batch-01.json:454. Confirmado.
DS-083 | ACEPTA · YA EXISTE | src/lib/supplementWording.ts:16 | NEGATIVE_EVIDENCE_CORE y solo fuerte/moderada (:235). Confirmado.
DS-094 | ACEPTA · YA EXISTE | src/app/supplements.tsx:372-386 | FlatList virtualizada, initialNumToRender 12. Confirmado.
DS-095 | ACEPTA · YA EXISTE | src/app/supplements.tsx:383-386 | windowSize 7, removeClippedSubviews en Android; ListScreen :21-22. Confirmado.
CL-011 | MODIFICAR | src/app/supplements.tsx:386 | Reproducir en ZTE tras scroll/carga antes de atribuir a recorte o foco.
CL-044 | A FAVOR | src/lib/supplementCatalog.ts:21-37 | Índice ligero distinto de fotos; comprobar alias, búsqueda, fuentes y offline.
CL-081 | A FAVOR | src/app/supplement.tsx:334 | Revisión editorial por cantidad, fuente y uso de las seis fichas.
CL-082 | MODIFICAR | src/app/supplements.tsx:172 | Medir catálogo real; agrupación neutra con búsqueda; no ocultar 425.
CL-092 | DUPLICADO DE GPT-027 | src/lib/supplements.ts (sin línea visible de sourcesCheckedAt) | Fecha ya en GPT-027; script no renueva fecha de enlace bloqueado.
CL-009 | DUPLICADO DE GPT-046 | src/lib/planDelivery.ts:67 | Franja RD y aviso fuera de horario unificados con GPT-046; no repetir nota.
CL-010 | A FAVOR | src/lib/chatKeys.ts:10 | Lista guiada diferencia respaldo, fotos, PDF y cuenta sin envío automático.
CL-012 | DUPLICADO DE GPT-049 | src/app/(tabs)/coach.tsx:117 | Nombre de coach en hilo ya en GPT-049; no incluir nombre en pantalla bloqueada.
CL-040 | MODIFICAR | src/lib/chatKeys.ts:10 | Reenvío manual tras verificar asignación, identidad, llave y versión; evitar duplicados.
CL-084 | DUPLICADO DE GPT-097 | src/app/(tabs)/coach.tsx:216 | Nomenclatura canónica ya en glosario ES/EN; conservar «Plan Glúteos» y «tu coach».
CL-093 | MODIFICAR | src/app/(tabs)/coach.tsx:49 | Retirar escalón comercial sin perder vínculos legados, beneficios ni resumen optativo.
DS-023 | ACEPTA · YA EXISTE | server/src/pages/legal.ts:77 | Diario nunca sale del teléfono; compras
```

### SERIAL-02

```text
ID | veredicto | ruta:línea que SÍ se vea en el adjunto | respuesta a Claude o razón concreta
DS-028 | ACEPTA · YA EXISTE | server/src/routes/chat.ts:488 | Reembolso conserva historial; el hueco de exportar historial de planes va a DS-085.
DS-031 | RETIRA · DUPLICADO DE GPT-068 | server/src/pages/legal.ts:126 | Duplicado; además legal.ts:126 está desfasado, se corrige en DS-033.
DS-033 | ACEPTA · MODIFICAR | server/src/routes/account.ts:300 | Ruta de borrado sin compra ya existe; corregir legal.ts:126 y su versión inglesa.
DS-035 | ACEPTA · YA EXISTE | server/src/routes/chat.ts:450 | Avisos sin contenido clínico; «Día N» aprobado por Marcos, no ampliar el criterio.
DS-036 | ACEPTA · MODIFICAR | server/src/pages/legal.ts:67 | Inventariar destinos reales de cada imagen y declararlos en fichas de privacidad.
DS-048 | ACEPTA · YA EXISTE | src/lib/plans.ts:37 | Pausa implementada (una vez, hasta 14 días) y publicada en los términos.
DS-054 | ACEPTA · YA EXISTE | server/src/routes/chat.ts:450 | Igual que DS-035: notificación genérica, sin texto clínico.
DS-058 | ACEPTA · MODIFICAR | server/src/routes/webhooks.ts:14 | Añadir aviso «Reembolsado» en la Central y avisar si hay borrador abierto.
DS-086 | ACEPTA · YA EXISTE | server/src/pages/legal.ts:92 | Foto IA no se guarda; progreso local; chequeo cifrado 90 días. Destinos y plazos separados.
DS-097 | RETIRA · DUPLICADO DE GPT-098 | server/src/pages/legal.ts:239 | Duplicado; legal.ts:239 ya dice que no se garantizan resultados.
CL-056 | MODIFICAR | server/src/pages/legal.ts:90 | Redactar roles reales por coach, acceso mínimo y plazos aprobados; revisión legal valida.
DS-043 | ACEPTA · MODIFICAR | src/i18n/es.ts:980 | Antes de pagar mostrar duración y plazo de entrega; fecha final al activar.
DS-044 | ACEPTA · MODIFICAR | src/i18n/es.ts:3006 | Hitos 28/56 en 2 y 3 meses; día 84 es final, no ajuste.
DS-072 | ACEPTA · A FAVOR | src/i18n/es.ts:46 | Unificar vocabulario de actividad entre Macros y onboarding sin tocar los factores.
DS-073 | ACEPTA · MODIFICAR | src/i18n/es.ts:1866 | Convertir «Sin color» en una línea breve, no en tarjeta de color vacía.
DS-085 | ACEPTA · MODIFICAR | src/i18n/es.ts:1402 | Añadir fotos de progreso opcionales con vista previa y resumen del historial de planes.
DS-096 | ACEPTA · YA EXISTE | src/lib/planDelivery.ts:16 | Horario L–V 9–18, sábado 9–12, domingo libre, en un solo lugar.
DS-098 | no está en el paquete | no está en el paquete | Sin referencia comprobable en este extracto; no se puede verificar el control editorial.
```

### SERIAL-03

```text
ID | veredicto | ruta:línea que SÍ se vea en el adjunto | respuesta a Claude o razón concreta (máx. 25 palabras)
DS-099 | ACEPTA: trazabilidad de fotos por ID, sin referencia comprobable | no está en el paquete | Sin extracto verificable; mantener requisito de revisión de fotos antes de integrar.
DS-100 | ACEPTA: matriz de límites de QA, no de casos ya cubiertos | no está en el paquete | Sin extracto; pruebas sintéticas citadas por Claude no son visibles aquí.
CL-019 | MODIFICAR | src/i18n/es.ts:1001 | Aviso optativo y neutro tras fecha firmada; «Renovar» solo con ruta comprable autorizada.
CL-020 | MODIFICAR | src/i18n/es.ts:3066 | Cambiar a «Avisarme para volver a consultar»; hora RD opcional, sin prometer cupo.
CL-022 | DUPLICADO DE GEM-049 | src/i18n/es.ts:3001 | Ficha estructurada por alcance; sumar beneficios sin precios, sin duplicar.
CL-052 | A FAVOR | src/app/(tabs)/plans.tsx:47 | Migrar cadenas visibles ES/EN; linter debe distinguir claves dinámicas, accesibilidad y logs.
CL-059 | MODIFICAR | src/i18n/es.ts:826 | Aviso bilingüe solo donde exista grupo autorizado; no crear canal fuera del chat.
CL-067 | A FAVOR | src/i18n/es.ts:1460 | CSV opcional de peso y series, unidades/fechas claras y vista previa; sin notas ni otros perfiles.
CL-087 | A FAVOR | src/i18n/es.ts:635 | Etiqueta orientada a búsqueda sin siglas; conservar procedencia y atribución en detalle.
CL-091 | A FAVOR | src/i18n/es.ts:2990 | Jerga visible a lenguaje natural con pruebas ES/EN; no prometer menú alterno sin contenido confirmado.
CL-098 | MODIFICAR | src/i18n/es.ts:299 | Prueba de claves no usadas debe respetar claves dinámicas, pluralización y accesibilidad; empezar con aviso.
DS-088 | DEFIENDE: ya existe pestaña Registrar | src/lib/bottomTabs.ts:2 | «log» ya es pestaña directa; no requiere cambio.
DS-091 | ACEPTA: TalkBack en toda la app, sin referencia comprobable | no está en el paquete | Sin extracto; cobertura manual completa sigue pendiente.
DS-092 | ACEPTA: letra muy grande en toda la app, sin referencia comprobable | no está en el paquete | Sin extracto; ZTE no cubre toda la matriz.
CL-047 | A FAVOR | no está en el paquete | Experimento acotado con caché y reversión; medir memoria/tiempos; imágenes privadas fuera del caché.
CL-068 | A FAVOR | no está en el paquete | CI por app, servidor, Central y paquete tienda; verificar pipeline real y evitar duplicar.
CL-089 | A FAVOR | no
```
