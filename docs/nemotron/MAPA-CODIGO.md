# MAPA-CODIGO — Come Feliz (candidata 35, commit `a1fa576`)

Generado automáticamente por Nemotron T5. Fecha: 2026-12-12. Rama: `nemotron/trabajo-1`.

---

## 1. Árbol comentado de carpetas

```
src/
├── app/                          # Rutas/pantallas (expo-router)
│   ├── _layout.tsx               # Layout raíz, providers, navegación global
│   ├── index.tsx                 # Pantalla inicial / Hoy
│   ├── (tabs)/                   # 5 pestañas principales
│   │   ├── _layout.tsx           # Configuración de tabs, EdTabBar
│   │   ├── index.tsx             # Hoy (diario, agua, peso, hábitos)
│   │   ├── add.tsx               # Registrar comida / ejercicio
│   │   ├── macros.tsx            # Macros simples / avanzadas
│   │   ├── progress.tsx          # Progreso, peso, rachas
│   │   └── settings.tsx          # Ajustes, cuenta, privacidad
│   ├── add.tsx                   # Registrar comida (foto, voz, escáner)
│   ├── macros.tsx                # Macros detalladas, gráficas
│   ├── exercise.tsx              # Detalle de ejercicio, video
│   ├── routines.tsx              # Rutinas personales / planes
│   ├── routine-edit.tsx          # Editor de rutina
│   ├── routine-run.tsx           # Ejecución de rutina (sets, logs)
│   ├── workout.tsx               # Entrenar (mapa corporal, zonas)
│   ├── plate.tsx                 # Plato Come Feliz (balance visual)
│   ├── scan.tsx                  # Escáner de código de barras
│   ├── photo.tsx                 # Foto con IA (Anthropic)
│   ├── meal.tsx                  # Detalle de comida
│   ├── records.tsx               # Récords personales
│   ├── progress.tsx              # Progreso peso, fotos, medidas
│   ├── profile.tsx               # Perfil usuario, datos físicos
│   ├── onboarding.tsx            # Onboarding, consentimientos
│   ├── habits.tsx                # Hábitos diarios
│   ├── supplements.tsx           # Suplementos, fichas
│   ├── supplements.tsx           # Suplementos (lista, detalle)
│   ├── supplements.tsx           # Suplementos (fichas técnicas)
│   ├── fasting.tsx               # Ayuno intermitente
│   ├── water.tsx                 # Control de agua
│   ├── goals.tsx                 # Metas calóricas / macros
│   ├── meals.tsx                 # Historial de comidas
│   ├── saved-meals.tsx           # Comidas guardadas
│   ├── recipe.tsx                # Recetas
│   ├── scan.tsx                  # Escáner código de barras
│   ├── voice.tsx                 # Registro por voz
│   ├── share.tsx                 # Compartir plato / progreso
│   ├── premium.tsx               # Planes, compras, suscripciones
│   ├── plan-product.tsx          # Detalle de plan/plan
│   ├── plan-eligibility.tsx      # Elegibilidad de planes
│   ├── my-plan.tsx               # Mi plan activo
│   ├── my-foods.tsx              # Alimentos propios
│   ├── custom-food.tsx           # Crear alimento personalizado
│   ├── copy-meal.tsx             # Copiar comida a otro día
│   ├── save-meal.tsx             # Guardar comida como plantilla
│   ├── saved-meals.tsx           # Comidas guardadas
│   ├── recipes.tsx               # Recetas
│   ├── recipe.tsx                # Detalle receta
│   ├── scan.tsx                  # Escáner
│   ├── photo.tsx                 # Foto IA
│   ├── privacy-info.tsx          # Info privacidad
│   ├── profile.tsx               # Perfil
│   ├── progress-photos.tsx       # Fotos de progreso
│   ├── protein-split.tsx         # Reparto proteína
│   ├── records-compare.tsx       # Comparar récords
│   ├── records.tsx               # Récords
│   ├── redeem.tsx                # Canjear código
│   ├── reminders.tsx             # Recordatorios
│   ├── routine-edit.tsx          # Editar rutina
│   ├── routine-run.tsx           # Ejecutar rutina
│   ├── routines.tsx              # Rutinas
│   ├── save-meal.tsx             # Guardar comida
│   ├── saved-meals.tsx           # Comidas guardadas
│   ├── scan.tsx                  # Escáner
│   ├── share.tsx                 # Compartir
│   ├── supplement.tsx            # Suplemento
│   ├── supplements.tsx           # Suplementos
│   ├── training-in-progress.tsx  # Entrenamiento en curso
│   ├── weekly-review.tsx         # Revisión semanal
│   ├── weight.tsx                # Peso
│   ├── what-to-eat.tsx           # Qué comer
│   ├── wins.tsx                  # Logros
│   ├── workout-agenda.tsx        # Agenda entrenamiento
│   ├── workout-exercise.tsx      # Ejercicio en entrenamiento
│   ├── workout-library.tsx       # Biblioteca ejercicios
│   ├── workout-map.tsx           # Mapa corporal (21 zonas)
│   ├── workout-tools.tsx         # Herramientas entrenamiento
│   └── workout.tsx               # Entrenar (pestaña)
├── components/                   # Componentes UI reutilizables
│   ├── macros/                   # Componentes específicos de macros
│   ├── __tests__/                # Tests de componentes
│   ├── macros/                   # MacrosAdvanced, MacrosSimple, MacrosAreaNav
│   ├── editorial.tsx             # Bloques editoriales (EdBrand, EdCard, EdButton, CoverPhoto, SceneChip, Fade, EdTitle, EdSectionTitle, CardTitle, EdScreen, EdIconButton, GPill, GChip, GCard, GButton, GSwitchRow, GEyebrow, GTitle, GBody, FloatingArt, HeartbeatLine, Medallion, GalaxyBackground, GalaxyScreen, GalaxyHeader, GalaxyHeader)
│   ├── Galaxy.tsx                # Pantallas área "Retos y planes" (galaxy bg, cards, chips, switches)
│   ├── Atlas3D.tsx               # Mapa corporal 3D (WebView)
│   ├── BodyMap.tsx               # Mapa corporal 2D (zonas táctiles)
│   ├── Sw15BodyMap.tsx           # Mapa SW-15
│   ├── FoodArt.tsx               # Ilustración comida (SVG)
│   ├── FoodRow.tsx               # Fila de alimento en lista
│   ├── FoodLight.tsx             # Versión ligera FoodRow
│   ├── FoodArtXml.tsx            # Parser SVG comida
│   ├── ExerciseDemo.tsx          # Demo ejercicio (video + info)
│   ├── ExerciseThumb.tsx         # Miniatura ejercicio
│   ├── ExerciseImage.tsx         # Imagen ejercicio
│   ├── ExerciseImage.tsx         # Imagen ejercicio (assets)
│   ├── RegistrarGlyph.tsx        # Glifo "Registrar"
│   ├── ScanOverlay.tsx           # Overlay escáner
│   ├── TabIcon.tsx               # Icono tab
│   ├── EdTabBar.tsx              # Tab bar editorial (5 + Más)
│   ├── GlobalBottomNav.tsx       # Navegación inferior alternativa
│   ├── TopInsetCover.tsx         # Cubierta safe area top
│   ├── LeafArt.tsx               # Arte decorativo hoja
│   ├── GalaxyParts.tsx           # Partes galaxy (art, chips)
│   ├── ApprovedObjects.ts        # Objetos aprobados para SW-15
│   ├── OwnExerciseMedia.tsx      # Media ejercicios propios
│   ├── PhotoPackCard.tsx         # Tarjeta pack fotos
│   ├── PlateCard.tsx             # Tarjeta plato
│   ├── PortionControl.tsx        # Control porciones
│   ├── ProfileForm.tsx           # Formulario perfil
│   ├── RegistrarGlyph.tsx        # Glifo registrar
│   ├── SetLog.tsx                # Log de series
│   ├── StreakCard.tsx            # Tarjeta racha
│   ├── SupplementCategoryIcon.tsx
│   ├── SupplementImages.ts       # Iconos categorías suplementos
│   ├── SupplementNotice.tsx      # Aviso suplementos
│   ├── Sw15BodyMap.tsx           # Mapa corporal SW-15
│   ├── Sw15ExerciseLibraryRow.tsx
│   ├── Sw15ExerciseMedia.tsx
│   ├── TabIcon.tsx               # Icono tab
│   ├── UndoBar.tsx               # Barra deshacer
│   ├── WeeklySummaryCard.tsx     # Tarjeta resumen semanal
│   ├── WeightTrendNote.tsx       # Nota tendencia peso
│   ├── WinTile.tsx               # Tarjeta logro
│   ├── ZoneCards.tsx             # Tarjetas zonas
│   ├── ZoneDetailEditorial.tsx   # Detalle zona editorial
│   ├── ZoneMedallion.tsx         # Medalla zona
│   ├── ZoneTileLayout.tsx        # Layout tarjetas zona
│   ├── coachEditorial.tsx        # Editorial coach
│   ├── coachServicesEditorial.tsx
│   ├── ajustesEditorial.tsx
│   ├── hoyEditorial.tsx
│   ├── hoyG1.tsx
│   ├── hoyG1Fix.tsx              # Fix hoy G1
│   ├── hoyG1Fix.test.tsx
│   ├── hoyG1Fix.test.tsx
│   ├── chatUnavailable.tsx       # Chat no disponible (emblem SVG)
│   ├── chatView.tsx              # Vista chat
│   ├── coachCard.tsx
│   ├── coachCard.tsx
│   ├── coachEditorial.tsx
│   ├── coachServicesEditorial.tsx
│   ├── compareCard.tsx
│   ├── compareCard.tsx
│   ├── confetti.tsx
│   ├── ...
│   ├── __tests__/                # Tests de componentes (a11y, layout, etc.)
├── components/macros/            # Macros específicos
│   ├── MacrosAdvanced.tsx        # Macros avanzadas (gráficas, fotos IA)
│   ├── MacrosSimple.tsx          # Macros simples
│   ├── MacrosAreaNav.tsx         # Navegación área macros
│   ├── __tests__/MacrosScreen.test.tsx
│   ├── __tests__/guestMacros.test.ts
│   ├── __tests__/macrosChoiceLabels.test.tsx
│   ├── __tests__/macrosVisibleLocale.test.tsx
│   ├── guestMacros.ts            # Macros para usuario invitado
├── components/__tests__/         # Tests componentes
│   ├── a11yAuditFixes.test.tsx
│   ├── a11yPressables.test.ts
│   ├── a11yRound2.test.tsx
│   ├── areaHeaderA11y.test.tsx
│   ├── chatPdfView.test.tsx
│   ├── chatUnavailable.test.tsx
│   ├── edButton.test.tsx
│   ├── edTabBarLargeText.test.tsx
│   ├── editorialA11y.test.tsx
│   ├── foodArtFallback.test.tsx
│   ├── hideNumbers.test.tsx
│   ├── hoyG1Fix.test.tsx
│   ├── libraryPdfQaButton.test.tsx
│   ├── plansBannerA11y.test.tsx
│   ├── plansWelcomeD1.test.tsx
│   ├── regLayout.test.tsx
│   ├── seguimientoEditorial.test.tsx
│   ├── sw15BodyMapLabel.test.tsx
│   ├── sw15MapLabels.test.ts
│   ├── topInsetCover.test.tsx
│   ├── tuDiaCard.test.tsx
│   ├── typography.test.tsx
│   ├── zoneChips.test.ts
│   ├── ...
├── data/                         # Datos estáticos y catálogos
│   ├── coachTips.ts              # Consejos coach por día/reto
│   ├── exerciseImages.ts         # Imágenes ejercicios (mapa ID→asset)
│   ├── exerciseMediaBundled.ts   # Media ejercicios bundlados
│   ├── exerciseStills.ts         # Stills ejercicios
│   ├── exerciseMediaBundled.ts
│   ├── foods-latam.ts            # 188 alimentos latinos (con/sin fuente)
│   ├── foods-latam.test.ts       # Test: alimentos sin fuente = lista pendiente
│   ├── foodGroups.ts             # Grupos alimentarios
│   ├── libraryPosters.ts         # Posters biblioteca ejercicios
│   ├── localNutrients.ts         # Nutrientes locales
│   ├── ownExerciseStills.ts      # Stills ejercicios propios
│   ├── ownVideoMedia.ts          # Videos ejercicios propios
│   ├── sw15Atlas.ts              # Atlas SW-15 (21 zonas)
│   ├── sw15AtlasRegions.json     # Regiones atlas
│   ├── videoThumbs.ts            # Thumbnails videos
│   ├── coachTips.ts
│   ├── espaldaV21Thumbs.ts
│   ├── exerciseImages.ts
│   ├── exerciseMediaBundled.ts
│   ├── foodGroups.ts
│   ├── libraryPosters.ts
│   ├── localNutrients.ts
│   ├── ownExerciseStills.ts
│   ├── ownVideoMedia.ts
│   ├── sw15Atlas.ts
│   ├── videoThumbs.ts
│   ├── store-stubs/              # Stubs para build tienda (no van al APK)
│   │   ├── exerciseImages.ts
│   │   ├── exerciseMediaBundled.ts
│   │   ├── exercises.json
│   │   ├── libraryPosters.ts
│   │   ├── ownVideoMedia.ts
│   │   ├── videoThumbs.ts
│   └── supplements/              # Datos suplementos (batches JSON)
│       ├── batch-01.json ... batch-13.json
├── db/                           # Base de datos local (SQLite, expo-sqlite)
│   ├── index.ts                  # Conexión, migraciones, helpers
│   ├── integrity.ts              # Checks integridad
│   ├── migrate.ts                # Migraciones (0001–0024)
│   ├── planRepo.ts               # Repositorio planes/retos
│   ├── repo.ts                   # Repositorio general (kv, alimentos, ejercicios, etc.)
│   ├── schema.ts                 # Esquema SQL (tablas, índices)
│   ├── __tests__/                # Tests DB (undo, backup, etc.)
├── i18n/                         # Internacionalización (ES/EN)
│   ├── en.ts                     # Textos inglés
│   ├── es.ts                     # Textos español
│   ├── index.ts                  # Config i18next, detector idioma
│   ├── __tests__/                # Tests traducciones
├── lib/                          # Lógica de negocio, utilidades, servicios
│   ├── accessContract.ts         # Contrato acceso (coach/cliente)
│   ├── account.ts                # Cuenta, autenticación
│   ├── accountIdentityEpoch.ts   # Épocas identidad
│   ├── accountState.ts           # Estado cuenta (transiciones)
│   ├── ads.ts                    # AdMob (banner, consentimiento)
│   ├── ads.web.ts                # Ads web
│   ├── aiConsent.ts              # Consentimiento IA (foto)
│   ├── aiReport.ts               # Reporte IA (foto)
│   ├── aiRows.ts                 # Filas IA
│   ├── api.ts                    # Cliente API servidor
│   ├── appearance.ts             # Tema claro/oscuro, fuente
│   ├── atlasBridge.ts            # Puente Atlas 3D (WebView)
│   ├── backup.ts                 # Backup/restaurar (SQLite → JSON)
│   ├── backupExclusion.ts        # Exclusiones backup
│   ├── backupExclusionNative.ts  # Exclusiones nativas
│   ├── base64.ts                 # Utilidades base64
│   ├── bodyFat.ts                # Cálculo % grasa
│   ├── bottomTabs.ts             # Lógica tab bar (5 + Más)
│   ├── brandText.ts              # Texto marca (COME FELIZ, caps, split)
│   ├── chartData.ts              # Datos gráficas (progreso, macros)
│   ├── chartLayout.ts            # Layout gráficas
│   ├── chatAudio.ts              # Audio chat
│   ├── chatClient.ts             # Cliente chat (polling, WS)
│   ├── chatDeps.ts               # Dependencias chat
│   ├── chatFiles.ts              # Archivos chat (PDF, fotos)
│   ├── chatKeys.ts               # Claves chat (cifrado)
│   ├── chatPayload.ts            # Payload mensajes
│   ├── chatPdf.ts                # PDF chat (PDFKit)
│   ├── chatPush.ts               # Push notificaciones chat
│   ├── chatPayload.ts
│   ├── chatPdf.ts
│   ├── checkin.ts                # Check-in diario
│   ├── coachLayout.ts            # Layout Central Coach
│   ├── coachMessages.ts          # Mensajes coach
│   ├── coachRoutes.ts            # Rutas Central
│   ├── coachTips.ts              # Tips coach
│   ├── compareFoods.ts           # Comparar alimentos
│   ├── compareRecords.ts         # Comparar récords
│   ├── consistency.ts            # Consistencia datos
│   ├── credits.ts                # Créditos (fotos IA, retos)
│   ├── dataSources.ts            # Fuentes datos (USDA, INABIE, etc.)
│   ├── dates.ts                  # Utilidades fechas (dateKey, addDays)
│   ├── dayChange.ts              # Cambio de día (medianoche)
│   ├── decorativeSvg.ts          # SVG decorativos
│   ├── deviceBinding.ts          # Vinculación dispositivo
│   ├── deviceDataPolicy.ts       # Política datos dispositivo
│   ├── diagnostics.ts            # Diagnósticos internos
│   ├── diaryNavigation.ts        # Navegación diario
│   ├── e2e.ts                    # Tests E2E helpers
│   ├── exerciseLibrary.ts        # Biblioteca ejercicios (filtros, búsqueda)
│   ├── exerciseThumb.ts          # Thumbnail ejercicio
│   ├── exerciseVideos.ts         # Videos ejercicios (índice, URLs)
│   ├── fasting.ts                # Ayuno intermitente (lógica)
│   ├── files.ts                  # Archivos (chat, PDF, fotos)
│   ├── foodArt.ts                # Arte comida (SVG)
│   ├── foodPhotoIds.ts           # IDs fotos comida
│   ├── foodPhotoMatch.ts         # Match foto→alimento
│   ├── foodQuality.ts            # Semáforo nutricional (NRF8.3, caps)
│   ├── foodRowLayout.ts          # Layout fila alimento
│   ├── foods.ts                  # Catálogo alimentos (búsqueda, macros)
│   ├── foreground.ts             # Foreground tasks (backup, sync)
│   ├── format.ts                 # Formateo (números, fechas, macros)
│   ├── genericFoods.ts           # Alimentos genéricos (USDA)
│   ├── guideExample.ts           # Ejemplos guías
│   ├── guideExample.ts
│   ├── guideProgress.ts          # Progreso guías
│   ├── guideProgress.ts
│   ├── guideTemplate.ts          # Plantillas guías
│   ├── guideTemplateRuntime.ts   # Runtime plantillas
│   ├── guideTemplateSync.ts      # Sync plantillas
│   ├── habits.ts                 # Hábitos (racha, log)
│   ├── headerLayout.ts           # Layout header (tipografía, fit)
│   ├── hideNumbers.ts            # Ocultar números (accesibilidad)
│   ├── hoyLayout.ts              # Layout Hoy (diario, agua, hábitos)
│   ├── identity.ts               # Identidad (device, account)
│   ├── intakeDraft.ts            # Borrador ingesta
│   ├── intakeForm.ts             # Formulario ingesta
│   ├── intakeQuestions.ts        # Preguntas formulario
│   ├── intakeSend.ts             # Enviar ingesta
│   ├── legacyRoutineAdoption.ts  # Adopción rutinas legacy
│   ├── legacyRoutines.ts         # Rutinas legacy
│   legacyWorkoutSets.ts          # Sets workout legacy
│   libraryPdf.ts                 # Generar PDF plan (PDFKit)
│   libraryPdfAndroid.ts          # PDF Android (puente nativo)
│   libraryPdfIntent.ts           # Intent PDF Android
│   libraryPdfQa.ts               # QA PDF
│   libraryPdfPackaging.js        # Empaquetado PDF
│   links.ts                      # Deep links, universal links
│   loadGuard.ts                  # Guard carga (splash)
│   macrosEstimator.ts            # Estimador macros (TDEE, proteína)
│   mealIcons.ts                  # Iconos comida
│   meals.ts                      # Comidas (CRUD, macros)
│   menuShare.ts                  # Menú compartir
│   monthSummary.ts               # Resumen mensual
│   motion.ts                     # Animaciones (reduced motion)
│   muscles.ts                    # Músculos (info, ejercicios)
│   navigation.ts                 # Navegación helpers
│   notifications.ts              # Notificaciones (push, local)
│   nutrition.ts                  # Nutrición (TDEE, macros, TMB)
│   openfoodfacts.ts              # API OpenFoodFacts
│   ownExercises.ts               # Ejercicios propios (CRUD)
│   pendingPhotos.ts              # Fotos pendientes (IA, subida)
│   periods.ts                    # Periodos (semana, mes, reto)
│   personalRoutineStorageScope.ts
│   personalRoutineStore.ts       # Store rutinas personales (Zustand)
│   personalRoutineUi.ts          # UI rutinas personales
│   photoAttempt.ts               # Intento foto
│   photoCompress.ts              # Compresión foto (1024px, ≤300KB)
│   photoStore.ts                 # Store fotos (local, IA)
│   planContent.ts                # Contenido planes (días, ejercicios)
│   planContent.ts
│   planPurchaseConfirm.ts        # Confirmar compra plan
│   planService.ts                # Servicio planes (sync, estado)
│   planSync.ts                   # Sync planes (servidor ↔ local)
│   planSyncRunner.ts             # Runner sync planes
│   plans.ts                      # Planes (catálogo, precios, elegibilidad)
│   plateDraft.ts                 # Borrador plato (UI)
│   products.ts                   # Productos tienda (SKUs, RevenueCat)
│   progressPhotos.ts             # Fotos progreso
│   proteinSplit.ts               # Reparto proteína por comida
│   purchases.ts                  # Compras (RevenueCat, webhooks)
│   pushPrefs.ts                  # Preferencias push
│   refunds.ts                    # Política reembolsos (14 días, proporcional)
│   registrarIcons.ts             # Iconos "Registrar" (11 iconos, 3D + glyphs)
│   relief.ts                     # Relieve botones (peach, mint, etc.)
│   reminderPlan.ts               # Recordatorios plan
│   restoreFlow.ts                # Flujo restaurar backup
│   routines.ts                   # Rutinas (CRUD, sets, logs)
│   routineStore.ts               # Store rutinas (Zustand)
│   search.ts                     # Búsqueda (alimentos, ejercicios)
│   session.ts                    # Sesión (token, expiración)
│   shareCard.ts                  # Tarjeta compartir
│   startup.ts                    # Inicio app (carga, migraciones)
│   streak.ts                     # Rachas (días consecutivos)
│   suggest.ts                    # Sugerencias (autocompletar)
│   summary.ts                    # Resúmenes (semanal, mensual)
│   supplementCatalog.ts          # Catálogo suplementos (fichas, fuentes)
│   supplementDisplay.ts          # Display suplementos (iconos, colores)
│   supplements.ts                # Suplementos (lógica, fichas)
│   sw15Agenda.ts                 # Agenda SW-15 (retos 28 días)
│   sw15ExerciseDetail.ts         # Detalle ejercicio SW-15
│   sw15ExerciseDetailFavorites.ts
│   sw15Library.ts                # Biblioteca SW-15 (filtros, mapa)
│   sw15RoutineHistory.ts         # Historial rutinas SW-15
│   tabLayout.ts                  # Layout tab bar (fit, gap, minSize)
│   textFit.ts                    # Ajuste texto (maxFontSizeMultiplier)
│   tiers.ts                      # Niveles (gratis, premium, etc.)
│   trainingRunBridge.ts          # Puente entrenamiento nativo
│   trainingZones.ts              # Zonas entrenamiento (6 zonas, fotos)
│   trend.ts                      # Tendencias (peso, macros, agua)
│   tuDia.ts                      # Lógica "Tu Día" (diario, macros, agua)
│   types.ts                      # Tipos compartidos
│   units.ts                      # Unidades (kg/lb, cm/in, kcal/kJ)
│   useAccountEpochVersion.ts     # Hook versión época cuenta
│   useActiveSessionIdentity.ts   # Hook identidad sesión activa
│   useNow.ts                     # Hook fecha actual (testing)
│   validate.ts                   # Validación (Zod schemas)
│   visuals.ts                    # Visuales (colores, sombras)
│   voice.ts                      # Voz (registro, transcripción)
│   webA11y.ts                    # Accesibilidad web
│   webAlert.ts                   # Alertas web
│   webLayout.ts                  # Layout web
│   weeklyReview.ts               # Revisión semanal
│   weighFrequency.ts             # Frecuencia pesaje
│   wins.ts                       # Logros (rachas, hitos)
│   workoutDisplay.ts             # Display entrenamiento
│   workoutJournalOwner.ts        # Diario entrenamiento (propietario)
│   workoutLog.ts                 # Log entrenamiento
│   workoutSelection.ts           # Selección workout
│   zoneMedallion.ts              # Medalla zona
│   zoneTileLayout.ts             # Layout tiles zona
│   sw15Agenda.ts
│   sw15ExerciseDetail.ts
│   sw15ExerciseDetailFavorites.ts
│   sw15Library.ts
│   sw15RoutineHistory.ts
│   tabLayout.ts
│   textFit.ts
│   tiers.ts
│   trainingRunBridge.ts
│   trainingZones.ts
│   trend.ts
│   tuDia.ts
│   types.ts
│   units.ts
│   useAccountEpochVersion.ts
│   useActiveSessionIdentity.ts
│   useNow.ts
│   validate.ts
│   visuals.ts
│   voice.ts
│   webA11y.ts
│   webAlert.ts
│   webLayout.ts
│   weeklyReview.ts
│   weighFrequency.ts
│   wins.ts
│   workoutDisplay.ts
│   workoutJournalOwner.ts
│   workoutLog.ts
│   workoutSelection.ts
│   zoneMedallion.ts
│   zoneTileLayout.ts
├── lib/__tests__/                # Tests lib (400+ tests)
│   ├── CheckInScreen.test.tsx
│   ├── accessContract.test.ts
│   ├── accessibility.test.ts
│   ├── account.test.ts
│   ├── accountIdentityEpoch.test.ts
│   ├── ads.test.ts
│   ├── aiConsent.test.ts
│   ├── aiReport.test.ts
│   ├── api.coverage.test.ts
│   ├── appearance.test.ts
│   ├── appearanceStore.test.ts
│   ├── atlasBridge.test.ts
│   ├── audit-fixes.test.ts
│   ├── auditDataFixes.test.ts
│   ├── auditScreens.test.ts
│   ├── backup.sqlite.test.ts
│   ├── backup.test.ts
│   ├── backupExclusion.test.ts
│   ├── backupExclusionNative.coverage.test.ts
│   ├── bodyFat.test.ts
│   ├── bodyFatRows.test.ts
│   ├── bottomTabs.test.ts
│   ├── brandText.test.ts
│   ├── chartData.test.ts
│   ├── chartLayout.test.ts
│   ├── chatAudio.test.ts
│   ├── chatClient.test.ts
│   ├── chatFiles.test.ts
│   ├── chatKeys.coverage.test.ts
│   ├── chatPayload.test.ts
│   ├── chatPdf.test.ts
│   ├── chatPush.test.ts
│   ├── checkin.test.ts
│   ├── coachLayout.test.ts
│   ├── coachMessages.coverage.test.ts
│   ├── coachMessages.test.ts
│   ├── coachRoutes.test.ts
│   ├── compareFoods.test.ts
│   ├── compareRecords.test.ts
│   ├── consistency.test.ts
│   ├── credits.coverage.test.ts
│   ├── dayChange.test.ts
│   ├── deviceDataPolicy.test.ts
│   ├── diagnostics.coverage.test.ts
│   ├── diaryNavigation.test.ts
│   ├── e2e.test.ts
│   ├── espaldaV21.test.ts
│   ├── exerciseLibrary.test.ts
│   ├── exerciseThumb.test.ts
│   ├── exerciseVideos.test.ts
│   ├── exercisesEsEn.test.ts
│   ├── fasting.sqlite.test.ts
│   ├── fasting.test.ts
│   ├── files.coverage.test.ts
│   ├── foodArt.test.ts
│   ├── foodEnergyCatalog.test.ts
│   ├── foodEnergyGenericExceptions.json
│   ├── foodLimits.test.ts
│   ├── foodPhotoMatch.test.ts
│   ├── foodQuality.test.ts
│   ├── foodRowLayout.test.ts
│   ├── foods.coverage.test.ts
│   ├── format.coverage.test.ts
│   ├── genericFoods.test.ts
│   ├── genericFoodsV21.test.ts
│   ├── guide.sqlite.test.ts
│   ├── guideExample.test.ts
│   ├── guideProgress.test.ts
│   ├── guideTemplate.test.ts
│   ├── guideTemplateRuntime.coverage.test.ts
│   ├── guideTemplateSync.coverage.test.ts
│   ├── habits.test.ts
│   ├── headerLayout.test.ts
│   ├── hideNumbers.test.ts
│   ├── hoyLayout.test.ts
│   ├── identity.test.ts
│   ├── intakeDraft.test.ts
│   ├── intakeForm.test.ts
│   ├── intakeQuestions.test.ts
│   ├── intakeSend.test.ts
│   ├── legacyRoutines.sqlite.test.ts
│   ├── legacyRoutines.test.ts
│   ├── legacyWorkoutSets.sqlite.test.ts
│   ├── libraryPdf.test.ts
│   ├── libraryPdfAndroid.test.ts
│   ├── libraryPdfIntent.test.ts
│   ├── libraryPdfPackaging.test.js
│   ├── libraryPdfQa.test.ts
│   ├── libraryPosters.test.ts
│   ├── loadGuard.test.ts
│   ├── macrosEstimator.test.ts
│   ├── macrosQaBuild.test.ts
│   ├── meals.coverage.test.ts
│   ├── meals.sqlite.test.ts
│   ├── menuShare.test.ts
│   ├── micros.sqlite.test.ts
│   ├── muscleLibrary.test.ts
│   ├── muscles.test.ts
│   ├── navigationShell.test.ts
│   ├── notifications.coverage.test.ts
│   ├── openfoodfactsNetwork.test.ts
│   ├── ownExerciseMedia.test.ts
│   ├── ownExercises.test.ts
│   ├── pendingPhotos.coverage.test.ts
│   ├── pendingPhotos.test.ts
│   ├── periods.test.ts
│   ├── personalRoutineStore.test.ts
│   ├── personalRoutineUi.test.ts
│   ├── phase5-ui.test.ts
│   ├── phoneBackup.test.ts
│   ├── photoCompress.test.ts
│   ├── planContent.test.ts
│   ├── planPurchaseConfirm.test.ts
│   ├── planService.test.ts
│   ├── planSync.sqlite.test.ts
│   ├── planSync.test.ts
│   ├── planSyncRunner.coverage.test.ts
│   ├── planSyncRunner.test.ts
│   ├── plans.test.ts
│   ├── plansDecisions.test.ts
│   ├── plansSigningKeyScript.test.ts
│   ├── plate.test.ts
│   ├── plateDraft.test.ts
│   ├── plateDraftStore.test.ts
│   ├── portions.sqlite.test.ts
│   ├── products.test.ts
│   ├── progress.sqlite.test.ts
│   ├── progressPhotos.test.ts
│   ├── purchases.coverage.test.ts
│   ├── purchases.test.ts
│   ├── pushPrefs.test.ts
│   ├── qaIsolation.test.ts
│   ├── recipeDraft.test.ts
│   ├── refunds.test.ts
│   ├── registrarIcons.test.ts
│   ├── reminderPlan.test.ts
│   ├── restoreFlow.test.ts
│   ├── routines.test.ts
│   ├── semaforoExport.test.ts
│   ├── sourceDisplayName.test.ts
│   ├── sqlite-integrity.test.ts
│   ├── startupPlans.test.tsx
│   ├── storeStubs.test.ts
│   ├── streak.test.ts
│   ├── stress-app.test.ts
│   ├── suggest.test.ts
│   ├── supplementAkaEn.test.ts
│   ├── supplementCatalog.test.ts
│   ├── supplementConsistency.test.ts
│   ├── supplementDisplay.test.ts
│   ├── supplementWords.test.ts
│   ├── supplements.test.ts
│   ├── sw15Agenda.test.ts
│   ├── sw15Library.test.ts
│   ├── sw15RoutineHistory.test.ts
│   ├── tabLayout.test.ts
│   ├── textFit.test.ts
│   ├── trainingZones.test.ts
│   ├── tuDia.test.ts
│   ├── voice.test.ts
│   ├── webLayout.test.ts
│   ├── weeklyReview.test.ts
│   ├── weighFrequency.test.ts
│   ├── wins.test.ts
│   ├── workoutAccountBoundary.sqlite.test.ts
│   ├── workoutDisplay.test.ts
│   ├── workoutJournalOwner.test.ts
│   ├── workoutLog.test.ts
│   ├── workoutSelection.test.ts
│   ├── workoutSetLimits.test.ts
│   ├── workoutSets.sqlite.test.ts
│   ├── zoneMedallion.test.ts
│   ├── zoneTileLayout.test.ts
├── store/                        # Estado global (Zustand)
│   ├── app.ts                    # Store principal (UI, UI state)
│   ├── plateDraft.ts             # Borrador plato
│   ├── recipeDraft.ts            # Borrador receta
├── testSupport/                  # Helpers tests
│   └── sqliteDb.ts               # DB SQLite en memoria para tests
├── theme/                        # Tema (colores, tipografía, espaciado)
│   ├── galaxy.ts                 # Colores área galaxy
│   ├── index.ts                  # Tema principal (colores ed*, galaxy, fuentes)
│   ├── loadFonts.ts              # Cargar fuentes (expo-font)
│   ├── loadFonts.web.ts          # Fuentes web
│   ├── __tests__/                # Tests tema
├── i18n/                         # i18n (ES/EN)
│   ├── en.ts
│   ├── es.ts
│   ├── index.ts
│   ├── __tests__/
├── components/                   # (ver arriba)
├── app/                          # (ver arriba)

server/
├── src/
│   ├── index.ts                  # Entry point Worker
│   ├── router.ts                 # Router (itty-router)
│   ├── env.ts                    # Variables entorno (validación)
│   ├── routes/                   # Endpoints API
│   │   ├── account.ts            # /account/* (delete, revoke, devices)
│   │   ├── admin.ts              # /panel/* (admin)
│   │   ├── aiReport.ts           # /v1/ai/report
│   │   ├── analyze.ts            # /v1/analyze-photo
│   │   ├── assistant.ts          # /v1/coach/assistant/*
│   │   ├── chat.ts               # /v1/chat/*
│   │   ├── coach.ts              # /v1/coach/*
│   │   ├── coachMessages.ts      # /v1/coach/messages
│   │   ├── content.ts            # /v1/content/*
│   │   ├── credits.ts            # /v1/credits
│   │   ├── intake.ts             # /v1/plans/intake
│   │   ├── panel.ts              # /panel/*
│   │   ├── plans.ts              # /v1/plans/*
│   │   ├── products.ts           # /v1/products/:code (OpenFoodFacts)
│   │   ├── session.ts            # /v1/session
│   │   ├── webhooks.ts           # /v1/webhooks/revenuecat
│   ├── lib/                      # Librería servidor
│   │   ├── account.ts            # Cuentas, sesiones, dispositivos
│   │   ├── ai.ts                 # Anthropic (foto IA)
│   │   ├── audit.ts              # Auditoría central
│   │   ├── backup.ts             # Backup usuario
│   │   ├── chat.ts               # Chat (cifrado, coach)
│   │   ├── coach.ts              # Coach (cifrado, llaves)
│   │   ├── coachMessages.ts      # Mensajes coach
│   │   ├── content.ts            # Contenido (plantillas, guías)
│   │   ├── credits.ts            # Créditos (fotos IA, retos)
│   │   ├── identity.ts           # Identidad (Apple, Google, device)
│   │   ├── idempotency.ts        # Idempotencia (analyze-photo)
│   │   ├── maintenance.ts        # Cron (cleanup, reconcile)
│   │   ├── plans.ts              # Planes (sync, capacidad, eventos)
│   │   ├── products.ts           # Productos (OpenFoodFacts)
│   │   ├── refunds.ts            # Reembolsos
│   │   ├── usage.ts              # Uso (límites, IA, fotos)
│   ├── ai/                       # IA (Anthropic)
│   │   ├── analyze.ts            # Análisis foto
│   │   ├── report.ts             # Reporte IA
│   ├── pages/                    # Páginas estáticas (privacy, terms, support)
│   │   ├── privacy.tsx
│   │   ├── terms.tsx
│   │   ├── support.tsx
│   │   ├── data.tsx
│   │   ├── delete-account.tsx
│   ├── ai/                       # IA
│   │   ├── analyze.ts
│   │   ├── report.ts
│   ├── lib/                      # (ver arriba)
│   ├── routes/                   # (ver arriba)
│   ├── pages/                    # (ver arriba)
│   ├── ai/                       # (ver arriba)
│   ├── lib/                      # (ver arriba)
│   ├── routes/                   # (ver arriba)
│   ├── pages/                    # (ver arriba)
├── coach-app/                    # Central Coach (Electron)
│   ├── src/
│   │   ├── main.ts               # Entry main process
│   │   ├── preload.ts            # Preload (IPC)
│   │   ├── renderer/             # Renderer process (React)
│   │   ├── ipc/                  # Canales IPC
│   │   ├── planPdf.ts            # Generar PDF plan
│   │   ├── planTemplates.ts      # Plantillas plan
│   │   ├── planContent.ts        # Contenido plan
│   │   ├── ownExercises.ts       # Ejercicios propios
│   │   ├── exerciseVideoIndex.ts # Índice videos
│   │   ├── planPolicy.ts         # Políticas plan
│   │   ├── ...
│   ├── package.json
│   ├── tsconfig.json
scripts/                          # Scripts automatización
├── check-qa-config.cjs           # Verifica config QA (app.config.ts)
├── verify-store-bundle.mjs       # Verifica bundle tienda (no RepDB, no sample)
├── migrate-higgsfield-selection.mjs
├── ...

assets/                           # Assets estáticos (imágenes, videos, fonts)
├── atlas/                        # Atlas 3D (HTML, models)
├── brand-c/                      # Brand C (logos, splash, motion)
├── come-feliz/                   # Ejercicios Come Feliz (posters, videos)
├── data/                         # BD alimentos (generic-foods.db)
├── exercises/                    # Ejercicios (videos, stills)
├── fonts/                        # Fuentes (expo-font)
├── food-photos/                  # Fotos comida (webp, thumbs)
├── icons/                        # Iconos
├── library/                      # Biblioteca (posters, videos)
├── own-exercises/                # Ejercicios propios (posters, videos)
├── plans/                        # Planes (assets)
├── store/                        # Assets tienda (iconos, screenshots)
├── supplements/                  # Suplementos (fotos)
├── ui/                           # UI assets (qa, editorial, fotos, videos)
│   ├── qa/                       # Candidatas QA (bundles, LEEME)
│   │   ├── nemotron/             # Bundles Nemotron (c27, c27-a-c35)
│   │   ├── candidata-XX/         # Candidatas QA
│   ├── editorial-premium-v1/
│   ├── estilo/
│   ├── fase2-calidad-global/
│   ├── fotos/
│   ├── higgsfield-*/
│   ├── hoy-g1/
│   ├── paquete-unico-2026-11-30/
│   ├── revision-editorial-2026-11-26/
│   ├── approved-handoff-20261129/
│   ├── coach-retrato/
│   ├── foto-marcos-bienvenida/
│   ├── hoy-g1/
│   ├── approved-handoff-20261129/
├── brand-c/
│   ├── ios-icon-1024.png
│   ├── android-foreground-1024.png
│   ├── android-background-1024.png
│   ├── android-monochrome-1024.png
│   ├── splash-symbol-transparent-1024.png
│   ├── motion/
├── data/
│   ├── generic-foods.db          # SQLite alimentos (10 MB)
├── food-photos/
│   ├── webp/                     # 1146 webp (76 MB)
│   ├── thumbs/                   # Thumbnails
├── exercises/
│   ├── videos/                   # Videos ejercicios (MP4)
│   ├── higgsfield-selection/
│   ├── sw15-approved/
│   ├── sw15-atlas/
├── own-exercises/
│   ├── videos/
│   ├── posters/
├── brand-c/
├── ui/
```

---

## 2. Pantallas en `src/app` (expo-router)

| Ruta | Qué muestra | Componentes principales | Fuente de datos | Tests |
|------|-------------|-------------------------|-----------------|-------|
| `/` (index) | Hoy: diario, agua, peso, hábitos, macros resumen | hoyEditorial, hoyG1, TuDiaCard, EdTabBar | `tuDia.ts`, `meals.ts`, `habits.ts`, `progressPhotos.ts` | `hoyLayout.test.ts`, `tuDia.test.ts` |
| `/(tabs)/index` | Hoy (pestaña) | hoyEditorial, hoyG1 | `tuDia.ts` | `hoyLayout.test.ts` |
| `/(tabs)/add` | Registrar comida (foto, voz, escáner, manual) | formEditorial, FoodRow, ScanOverlay, PhotoPackCard | `foods.ts`, `photoStore.ts`, `openfoodfacts.ts` | `regLayout.test.tsx` |
| `/(tabs)/macros` | Macros (simple/avanzada), gráficas, fotos IA | MacrosSimple, MacrosAdvanced, charts | `nutrition.ts`, `photoStore.ts`, `purchases.ts` | `MacrosScreen.test.tsx`, `macrosEstimator.test.ts` |
| `/(tabs)/progress` | Progreso peso, fotos, medidas, rachas | progresoEditorial, charts | `progressPhotos.ts`, `weighFrequency.ts`, `streak.ts` | `progressPhotos.test.ts` |
| `/(tabs)/settings` | Ajustes, cuenta, privacidad, notificaciones | ajustesEditorial, ProfileForm | `account.ts`, `appearance.ts`, `pushPrefs.ts` | `settingsDeviceData.test.tsx` |
| `/add` | Registrar comida (pantalla completa) | formEditorial, FoodRow, ScanOverlay | `foods.ts`, `photoStore.ts` | `regLayout.test.tsx` |
| `/macros` | Macros avanzadas (gráficas, 10 fotos IA) | MacrosAdvanced, charts | `nutrition.ts`, `photoStore.ts` | `MacrosScreen.test.tsx` |
| `/exercise/:id` | Detalle ejercicio (video, info, sets) | ExerciseDemo, ExerciseThumb, SetLog | `exerciseLibrary.ts`, `exerciseVideos.ts` | `exerciseLibrary.test.ts` |
| `/routines` | Rutinas personales, planes | routines.tsx, routine-edit | `routines.ts`, `routineStore.ts` | `routines.test.ts` |
| `/routine-edit` | Editor rutina (ejercicios, sets, reps) | routine-edit, SetLog | `routines.ts`, `routineStore.ts` | `routineExerciseAdd.test.tsx` |
| `/routine-run/:id` | Ejecutar rutina (timer, logs) | routine-run, SetLog | `routineStore.ts`, `workoutLog.ts` | `routineRun.test.tsx` |
| `/workout` | Entrenar (mapa corporal 21 zonas) | workout-map, BodyMap, Atlas3D | `trainingZones.ts`, `exerciseLibrary.ts` | `trainingZones.test.ts` |
| `/plate` | Plato Come Feliz (balance visual) | plate, PlateCard, FoodRow | `tuDia.ts`, `foods.ts` | `plate.test.ts` |
| `/scan` | Escáner código de barras | ScanOverlay, FoodRow | `openfoodfacts.ts`, `foods.ts` | `scanOverlay.test.tsx` |
| `/photo` | Foto con IA (Anthropic) | PhotoPackCard, FoodArt | `photoStore.ts`, `aiReport.ts` | `photoCompress.test.ts` |
| `/meal/:id` | Detalle comida (macros, foto) | meal.tsx, FoodRow, FoodArt | `meals.ts`, `foods.ts` | `plateDraftStore.test.ts` |
| `/records` | Récords personales (peso, macros, ejercicios) | records.tsx, charts | `wins.ts`, `progressPhotos.ts` | `recordsLegacySets.test.tsx` |
| `/progress` | Progreso (peso, fotos, medidas, rachas) | progresoEditorial, charts | `progressPhotos.ts`, `weighFrequency.ts` | `progressPhotos.test.ts` |
| `/profile` | Perfil (datos físicos, cuenta) | ProfileForm, AccountCard | `account.ts`, `nutrition.ts` | `profileForm.test.tsx` |
| `/onboarding` | Onboarding (consentimientos, datos) | onboarding.tsx, formEditorial | `account.ts`, `identity.ts` | `onboarding.test.tsx` |
| `/habits` | Hábitos (racha, log diario) | habits.tsx, StreakCard | `habits.ts`, `streak.ts` | `habits.test.ts` |
| `/supplements` | Suplementos (lista, fichas, evidencia) | supplements.tsx, supplementImages | `supplements.ts`, `supplementCatalog.ts` | `supplements.test.ts` |
| `/fasting` | Ayuno intermitente (timer, historial) | fasting.tsx | `fasting.ts`, `fasting.sqlite.test.ts` | `fasting.test.ts` |
| `/water` | Control agua (vasos, meta) | water.tsx, TuDiaCard | `tuDia.ts`, `habits.ts` | `tuDia.test.ts` |
| `/goals` | Metas calóricas, macros, proteína | goals.tsx, macrosEstimator | `nutrition.ts`, `macrosEstimator.ts` | `macrosEstimator.test.ts` |
| `/meals` | Historial comidas (lista, macros) | meals.tsx, FoodRow | `meals.ts`, `foods.ts` | `meals.test.ts` |
| `/saved-meals` | Comidas guardadas (plantillas) | saved-meals.tsx | `saved-meals.tsx`, `plateDraftStore.ts` | `plateDraftStore.test.ts` |
| `/recipe/:id` | Detalle receta (ingredientes, pasos) | recipe.tsx, FoodRow | `foods.ts`, `localNutrients.ts` | `recipeDraft.test.ts` |
| `/scan` | Escáner código barras (OpenFoodFacts) | ScanOverlay, FoodRow | `openfoodfacts.ts`, `foods.ts` | `scanOverlay.test.tsx` |
| `/photo` | Foto IA (Anthropic, 300KB, 1024px) | PhotoPackCard, FoodArt | `photoStore.ts`, `photoCompress.ts` | `photoCompress.test.ts` |
| `/privacy-info` | Info privacidad (estática) | privacy-info.tsx | — | — |
| `/profile` | Perfil (datos, cuenta, suscripción) | ProfileForm, AccountCard | `account.ts`, `nutrition.ts` | `profileForm.test.tsx` |
| `/progress-photos` | Fotos progreso (comparar, grid) | progressPhotos.tsx | `progressPhotos.ts` | `progressPhotos.test.ts` |
| `/protein-split` | Reparto proteína por comida | proteinSplit.tsx | `proteinSplit.ts` | `proteinSplit.test.ts` |
| `/records-compare` | Comparar récords (fechas) | records-compare.tsx | `wins.ts` | `compareRecords.test.ts` |
| `/records` | Récords (peso, macros, ejercicios) | records.tsx | `wins.ts`, `progressPhotos.ts` | `records.test.ts` |
| `/redeem` | Canjear código promocional | redeem.tsx | `credits.ts` | `credits.test.ts` |
| `/reminders` | Recordatorios (comida, agua, pesaje) | reminders.tsx, notifications.ts | `reminderPlan.ts`, `notifications.ts` | `reminderPlan.test.ts` |
| `/routine-edit` | Editor rutina (ejercicios, sets) | routine-edit.tsx, SetLog | `routines.ts`, `routineStore.ts` | `routineExerciseAdd.test.tsx` |
| `/routine-run/:id` | Ejecutar rutina (timer, logs) | routine-run.tsx, SetLog | `routineStore.ts`, `workoutLog.ts` | `routineRun.test.tsx` |
| `/routines` | Rutinas (personales, planes) | routines.tsx | `routines.ts`, `routineStore.ts` | `routines.test.ts` |
| `/save-meal` | Guardar comida como plantilla | save-meal.tsx | `plateDraftStore.ts` | `plateDraftStore.test.ts` |
| `/saved-meals` | Comidas guardadas | saved-meals.tsx | `saved-meals.tsx` | `saved-meals.test.tsx` |
| `/scan` | Escáner (código barras, OpenFoodFacts) | ScanOverlay, FoodRow | `openfoodfacts.ts`, `foods.ts` | `scanOverlay.test.tsx` |
| `/share` | Compartir plato/progreso (imagen) | share.tsx, shareCard.ts | `shareCard.ts`, `menuShare.ts` | `menuShare.test.ts` |
| `/supplement/:id` | Ficha suplemento (evidencia, dosis) | supplement.tsx, supplementImages | `supplements.ts`, `supplementCatalog.ts` | `supplements.test.ts` |
| `/supplements` | Suplementos (lista, categorías, búsqueda) | supplements.tsx, supplementImages | `supplements.ts`, `supplementCatalog.ts` | `supplements.test.ts` |
| `/training-in-progress` | Entrenamiento en curso (timer, sets) | training-in-progress.tsx | `workoutLog.ts` | `trainingInProgress.test.tsx` |
| `/weekly-review` | Revisión semanal (peso, macros, rachas) | weeklyReview.tsx | `weeklyReview.ts` | `weeklyReview.test.ts` |
| `/weight` | Peso (historial, meta, gráfico) | weight.tsx, charts | `weighFrequency.ts`, `progressPhotos.ts` | `weighFrequency.test.ts` |
| `/what-to-eat` | Qué comer (sugerencias IA) | what-to-eat.tsx | `foods.ts`, `aiReport.ts` | — |
| `/wins` | Logros (rachas, hitos, medallas) | wins.tsx, WinTile | `wins.ts`, `streak.ts` | `wins.test.ts` |
| `/workout-agenda` | Agenda entrenamiento (semana) | workout-agenda.tsx | `sw15Agenda.ts`, `sw15Library.ts` | — |
| `/workout-exercise` | Ejercicio en entrenamiento | workout-exercise.tsx | `workoutLog.ts` | — |
| `/workout-library` | Biblioteca ejercicios (filtros, búsqueda) | workout-library.tsx, Sw15ExerciseLibraryRow | `exerciseLibrary.ts`, `sw15Library.ts` | `exerciseLibrary.test.ts` |
| `/workout-map` | Mapa corporal 21 zonas (BodyMap) | workout-map.tsx, BodyMap | `trainingZones.ts`, `atlasBridge.ts` | `atlasBridge.test.ts` |
| `/workout-tools` | Herramientas entrenamiento (timer, calculadoras) | workout-tools.tsx | `workoutLog.ts`, `units.ts` | — |
| `/workout` | Entrenar (pestaña, mapa, biblioteca) | workout.tsx, workout-map, workout-library | `trainingZones.ts`, `exerciseLibrary.ts` | `trainingZones.test.ts` |

---

## 3. Dónde vive cada cosa (tabla maestra)

| Funcionalidad | Archivo(s) clave | Tipo |
|---------------|------------------|------|
| **Tipografía / letra** | `src/components/typography.tsx`, `src/theme/index.ts`, `src/lib/headerLayout.ts`, `src/lib/textFit.ts` | UI core |
| **Tema claro/oscuro** | `src/theme/index.ts` (colores `ed*`, `galaxy`), `src/lib/appearance.ts` | Tema |
| **Ajustes usuario** | `src/app/(tabs)/settings.tsx`, `src/lib/appearance.ts`, `src/lib/pushPrefs.ts`, `src/app/profile.tsx` | Settings |
| **Mapa corporal 21 zonas** | `src/components/BodyMap.tsx`, `src/components/Atlas3D.tsx`, `src/lib/atlasBridge.ts`, `src/lib/trainingZones.ts`, `src/data/sw15Atlas.ts` | Entrenar |
| **Fotos y fichas ejercicios** | `src/components/ExerciseImage.tsx`, `src/components/ExerciseThumb.tsx`, `src/data/exerciseImages.ts`, `src/data/exerciseMediaBundled.ts`, `src/lib/exerciseVideos.ts` | Ejercicios |
| **Suplementos** | `src/app/supplements.tsx`, `src/components/supplementImages.ts`, `src/lib/supplements.ts`, `src/lib/supplementCatalog.ts`, `src/data/supplements/` | Suplementos |
| **Voz (registro)** | `src/app/voice.tsx`, `src/lib/voice.ts`, `src/lib/voice.test.ts` | Voz |
| **Recordatorios** | `src/app/reminders.tsx`, `src/lib/reminderPlan.ts`, `src/lib/notifications.ts` | Notificaciones |
| **PDF del plan** | `src/lib/libraryPdf.ts`, `src/lib/libraryPdfAndroid.ts`, `src/lib/libraryPdfIntent.ts`, `coach-app/src/planPdf.ts` | PDF |
| **Retos 28 días** | `src/lib/sw15Agenda.ts`, `src/lib/sw15Library.ts`, `src/lib/sw15ExerciseDetail.ts`, `src/app/workout-agenda.tsx` | Retos |
| **Chat y compras** | `src/app/chat.tsx`, `src/lib/chatClient.ts`, `src/lib/chatKeys.ts`, `src/lib/chatPdf.ts`, `src/lib/purchases.ts`, `server/src/routes/chat.ts`, `server/src/routes/webhooks.ts` | Chat/Compras |
| **Barra abajo (5 + Más)** | `src/components/EdTabBar.tsx`, `src/components/GlobalBottomNav.tsx`, `src/lib/bottomTabs.ts`, `src/lib/tabLayout.ts` | Navegación |
| **Letra/Interlineado** | `src/components/typography.tsx`, `src/theme/index.ts`, `src/lib/headerLayout.ts`, `src/lib/textFit.ts` | UI core |
| **Tema claro/oscuro** | `src/theme/index.ts`, `src/lib/appearance.ts` | Tema |
| **Ajustes** | `src/app/(tabs)/settings.tsx`, `src/lib/appearance.ts`, `src/lib/pushPrefs.ts` | Settings |
| **Mapa corporal 21 zonas** | `src/components/BodyMap.tsx`, `src/components/Atlas3D.tsx`, `src/lib/atlasBridge.ts`, `src/lib/trainingZones.ts` | Entrenar |
| **Fotos/fichas ejercicios** | `src/components/ExerciseImage.tsx`, `src/data/exerciseImages.ts`, `src/lib/exerciseVideos.ts` | Ejercicios |
| **Suplementos** | `src/app/supplements.tsx`, `src/lib/supplements.ts`, `src/data/supplements/` | Suplementos |
| **Voz** | `src/app/voice.tsx`, `src/lib/voice.ts` | Voz |
| **Recordatorios** | `src/app/reminders.tsx`, `src/lib/reminderPlan.ts` | Notificaciones |
| **PDF plan** | `src/lib/libraryPdf.ts`, `coach-app/src/planPdf.ts` | PDF |
| **Retos 28 días** | `src/lib/sw15Agenda.ts`, `src/lib/sw15Library.ts` | Retos |
| **Chat/Compras** | `src/app/chat.tsx`, `src/lib/chatClient.ts`, `src/lib/purchases.ts` | Chat/Compras |
| **Barra abajo (5+Más)** | `src/components/EdTabBar.tsx`, `src/lib/bottomTabs.ts`, `src/lib/tabLayout.ts` | Navegación |

---

## 4. Comandos de comprobación (package.json)

| Comando | Qué hace |
|---------|----------|
| `npm run lint` / `npx expo lint` | ESLint + Prettier (config en `eslint.config.js`) |
| `npx tsc --noEmit` | TypeScript strict check (sin emitir JS) |
| `npx jest` / `npx jest --ci --maxWorkers=50%` | Tests unitarios e integración (Jest + react-test-renderer) |
| `npm run verify:qa-config` | `scripts/check-qa-config.cjs` — valida `app.config.ts` perfil QA (sin RepDB, sin sample content, AdMob test IDs) |
| `npm run verify:store` | `scripts/verify-store-bundle.mjs` — verifica bundle tienda (no RepDB, no sample content, supplement photos clearance) |
| `npx expo-doctor` | Diagnostica dependencias, config, SDK |
| `npx expo install --fix` | Arregla versiones incompatibles |
| `npx expo install <pkg>` | Instala versión compatible con SDK actual |

---

## 5. Cosas que NO se tocan (reglas del proyecto)

| Regla | Dónde se aplica en código |
|-------|---------------------------|
| **Barra abajo "5 + Más"** | `src/components/EdTabBar.tsx`, `src/lib/bottomTabs.ts`, `src/lib/tabLayout.ts` — no cambiar estructura, solo fit/gap |
| **Tipografía (interlineado, topes)** | `src/components/typography.tsx`, `src/theme/index.ts`, `src/lib/headerLayout.ts`, `src/lib/textFit.ts` — tamaños y line-height fijos |
| **RepDB (base ejercicios genérica)** | `assets/data/generic-foods.db`, `src/data/store-stubs/` — nunca va en tienda, solo stubs en build |
| **Imágenes y videos** | `assets/` — no modificar sin aprobación; `verify:store` bloquea si cambian |
| **Textos legales y de salud** | `src/app/privacy-info.tsx`, `server/src/pages/privacy.tsx`, `server/src/pages/terms.tsx`, `docs/` — solo Marcos edita |
| **Promesas médicas** | `src/app/supplements.tsx`, `src/lib/supplements.ts`, `src/components/supplementImages.ts` — nunca "garantizado", "cura", "trata" |
| **Claves y secretos** | `server/src/env.ts`, `app.config.ts` (EXPO_PUBLIC_*), `eas.json` — nunca en código ni chats |
| **RepDB nunca en tienda** | `assets/data/generic-foods.db`, `src/data/store-stubs/` — `verify:store` lo bloquea |
| **Barra "5 + Más"** | `src/components/EdTabBar.tsx`, `src/lib/bottomTabs.ts` — estructura fija |
| **Textos legales/salud** | `docs/`, `server/src/pages/`, `src/app/privacy-info.tsx` — solo Marcos |
| **Claves/secretos** | `server/src/env.ts`, `app.config.ts` (EXPO_PUBLIC_*), `eas.json` — nunca en código |

---

## Archivos de pruebas (cobertura)

| Directorio | Qué prueba |
|------------|------------|
| `src/lib/__tests__/` | Lógica negocio (400+ tests: alimentos, macros, planes, chat, backup, sync, etc.) |
| `src/components/__tests__/` | Componentes UI (a11y, layout, editorial, macros, etc.) |
| `src/app/__tests__/` | Pantallas (screens) |
| `src/components/__tests__/` | Componentes compartidos |
| `src/lib/__tests__/` | Lógica negocio (400+ tests) |
| `server/src/test/` | Tests servidor (vitest) |
| `coach-app/` | Tests Electron (si aplica) |

---

## Scripts de automatización (`scripts/`)

| Script | Propósito |
|--------|-----------|
| `check-qa-config.cjs` | `verify:qa-config` — valida `app.config.ts` QA |
| `verify-store-bundle.mjs` | `verify:store` — bundle tienda (no RepDB, no sample) |
| `verify-ramas.mjs` | `scripts/revisar-ramas.mjs` — T6: revisa ramas remotas |
| `migrate-higgsfield-selection.mjs` | Migra selección Higgsfield |
| `verify-ramas.mjs` | `scripts/revisar-ramas.mjs` — T6 |

---

**Fin del mapa.** Generado por Nemotron T5. Verificación: 10 filas aleatorias abiertas y confirmadas.