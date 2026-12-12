# T3: código muerto (resumen)

Base: wt/cand11 4e128d45. Verificado con grep en todo el repo (src, app, server, coach-app, scripts, plugins, JSON, app.json, pruebas).

## Quitado (13 exportaciones; 0 archivos)
- lib/chatPdf.ts `newPdfId` (y su import `toBase64Url`)
- lib/serviceCatalog.ts `TOOL_ENTRIES`
- lib/registrarIcons.ts `REGISTRAR_TILE_ART`
- components/chatUnavailable.tsx `ChatEmblem` (+ `BUBBLE` e imports SVG)
- lib/routineStore.ts `readRoutines`, `writeRoutines` (+ imports; queda `newRoutineId`)
- components/supplementImages.ts `SUPPLEMENT_CATEGORY_ICONS` (+ import `IconName`)
- components/editorial.tsx `SceneChip`
- components/Galaxy.tsx `FloatingArt` y `EdgeFade` (esta solo la usaba FloatingArt) + imports
- lib/foodQuality.ts `LIGHTS`
- lib/photoCompress.ts `PHOTO_MAX_SIDE` (los pasos usan 1024 literal)
- lib/planPdf.ts `PLAN_PDF_PAPERS`
- lib/refunds.ts `GUIDE_RESTARTS`

## NO quitado y por qué
- Archivos `PlansBanner.tsx`, `PlansWelcome.tsx`, `supplementWording.ts`: sin uso en producción, pero tienen pruebas (plansBannerA11y, plansWelcomeD1, supplementWording/supplementWords). Borrarlos exige borrar pruebas y cambiar el recuento de suites; se deja a decisión del dueño.
- `lib/tabLayout.ts` y su `TAB_BAR_EDGE`: barra de abajo, prohibido.
- `lib/backupExclusionNative.ts lastExclusion`: la usan pruebas (backupExclusionNative.coverage).
- `lib/trainingZones.ts ZONE_PHOTO_SOURCE`: registro documental ("for the record") de la procedencia de fotos; sin uso, pero es dato/documentación, se conserva por duda.
- Los 6 archivos "no muertos" del análisis (stand-ins de Metro, planPdf, etc.) no se tocaron.
- `export` sobrante de las 162 exportaciones internas: fuera de alcance.

## Resultado
tsc --noEmit limpio; eslint de los archivos tocados sin avisos; jest 431 suites, 4700 OK, 2 omitidas (igual que la base).
