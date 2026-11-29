# Revisión de código: limpieza de código sin uso (2026-11-29)

Rama `wt4/limpieza`, partiendo de `origin/claude/expo-calorie-counter-app-8ltevm`. El comportamiento de la app no cambia: solo se quitó código que nada importa (ni app, ni tests, ni scripts, ni `app.json`/config, ni `require()`, ni rutas dinámicas).

Herramientas: `npx ts-prune` (sin instalar en `package.json`) más `grep -rnw` sobre todo el repo (sin `node_modules`, `docs/`) para confirmar cada candidato.

## Qué se quitó

| Archivo | Qué | Líneas |
|---|---|---|
| `src/components/diary.tsx` | Archivo completo (solo tenía `WaterTank`, sin importadores) | -32 |
| `src/components/illustrations.ts` | Archivo completo (solo `PLATE_ILLUSTRATION`, sin importadores) | -6 |
| `src/components/today.tsx` | `QuickAction` (tipo), `LogButton`, `WaterRow` y sus constantes `GLASS_ML`, `WATER_GLASS`, `MAX_WATER_ML`; imports que quedaron sin uso | -141 / +3 |
| `src/components/editorial.tsx` | `EdPill`, `EdPhotoHero` | -37 |
| `src/components/GalaxyParts.tsx` | `GBulletCard` e imports sin uso | -20 / +1 |
| `src/components/Galaxy.tsx` | `GIconBox` | -10 |
| `src/components/formEditorial.tsx` | `FormRule` | -6 |
| `src/components/FoodArt.tsx` | `foodPhotoLarge` | -5 |
| `src/components/supplementImages.ts` | `supplementPhoto` | -5 |
| `src/lib/motion.ts` | `useSettle` (solo lo usaba `WaterTank`) | -25 |
| `src/lib/units.ts` | `formatHeight` | -6 |

Total: 293 líneas eliminadas, 4 añadidas (ajustes de imports), 11 archivos tocados, 2 de ellos borrados.

Tests eliminados: ninguno (ningún test cubría el código quitado; el recuento de tests no cambia: 1436 pasan, 2 omitidos).

## Dudas (NO se tocó)

- `DaySummaryCard` (`src/components/today.tsx`): el encargo la daba por reemplazada por `TuDiaCard`, pero `TuDiaCard.tsx` hace `import type { DaySummaryCard } from './today'` y deriva sus props con `ComponentProps<typeof DaySummaryCard>`. Por eso sí hay un importador y se conserva. Para quitarla habría que declarar el tipo de props en `TuDiaCard` (cambio de refactor, no de borrado); queda como siguiente paso posible. `src/lib/tuDia.ts` también la nombra en un comentario.
- `src/components/SupplementNotice.tsx` y `src/components/SupplementCategoryIcon.tsx` (junto con `SUPPLEMENT_CATEGORY_ICONS` de `supplementImages.ts`): ningún código los importa, pero son piezas recientes (aviso médico plegable de suplementos) y el script de QA `assets/ui/revision-editorial-2026-11-26/sesion-2-anexo-suplementos/qa/verify-delivery.py` y varios JSON de QA los citan como entregables. Probablemente son un aviso de salud pendiente de conectar; no se borraron.
- Constantes y funciones sin uso que reflejan política o contrato con el servidor, o que la documentación cita: `plansPause`, `plansResume` (`src/lib/api.ts`), `ELIGIBILITY_VERSION` (`src/lib/plans.ts`, citada en `assets/ui/qa/.../REVISION-SALUD.md`), `GUIDE_RESTARTS` y `PAUSE_MAX_DAYS` (`src/lib/refunds.ts`; la segunda duplica la del servidor), `EventRejection` (`src/lib/planSync.ts`), `PHOTO_MAX_SIDE` (`src/lib/photoCompress.ts`), `lastExclusion` (`src/lib/backupExclusionNative.ts`, comentada como para la pantalla de diagnóstico), `LIGHTS` (`src/lib/foodQuality.ts`), `REGISTRAR_TILE_ART` (`src/lib/registrarIcons.ts`), `ZONE_PHOTO_SOURCE` (`src/lib/trainingZones.ts`, «for the record»). Decisión del dueño.
- `SceneChip` (`editorial.tsx`) quedó exportada pero ahora solo se usa dentro del propio archivo; se dejó el `export`.
- `src/lib/ads.web.ts`: ts-prune marca todos sus exports, pero es el reemplazo web de `ads.ts` que resuelve Metro por extensión de plataforma; no se toca.
- `assets/come-feliz/exercises/*` (`newExerciseCatalog`, `getExerciseName`, `hasKnownExecutionIssue`) y `server/`: fuera de alcance (assets y servidor).
- `src/theme/*` y `EdTabBar.tsx`/`TabIcon.tsx`: no se tocaron por regla.

## Claves i18n posiblemente sin uso (solo lista, no se borró nada)

Método: claves de `src/i18n/es.ts` cuya ruta completa no aparece como texto en `src/` (sin `src/i18n`), `scripts/` ni `app.config.ts`. Hay 670 de 670 candidatas; muchas se construyen dinámicamente (`t(`${prefijo}.${x}`)`, `titleKey`, etc.), así que NO son prueba de que estén muertas. Las marcadas con `*` cuelgan de un prefijo que el código sí usa con plantilla dinámica (535 claves) y es más probable que estén vivas.

```
common.edit
common.add
common.done
common.lockedIn
common.grams
* meals.breakfast
* meals.lunch
* meals.dinner
* meals.snack
editorial.waterScale
editorial.planSaveError
editorial.searchPlaceholder
editorial.coachPhotoPending
editorial.coachPlanTitle
editorial.coachPlanAction
editorial.coachChatSoon
editorial.settingsMore
* editorial.backPose.superman
* editorial.backPose.remo-a-una-mano
* editorial.backPose.remo-inclinado-con-mancuernas
* editorial.backPose.levantamiento-en-w
* editorial.backPose.jalon-al-pecho-en-maquina
* editorial.backPose.remo-en-maquina-con-apoyo
* editorial.backPose.remo-con-barra
* editorial.backPose.dominada-asistida
* editorial.backPose.apertura-posterior-con-mancuernas
* editorial.backPose.apertura-posterior-en-maquina
* editorial.backPose.rodar-barra-desde-rodillas
editorial.coachHowToggle
editorial.coachCardTitle
editorial.coachCardText
editorial.coachPlansText
editorial.coachSoonText
* tiers.free
* tiers.basic
* tiers.plus
* tiers.coach
* profile.activity.sedentary
* profile.activity.light
* profile.activity.moderate
* profile.activity.active
* profile.activity.very_active
* profile.activityDesc.sedentary
* profile.activityDesc.light
* profile.activityDesc.moderate
* profile.activityDesc.active
* profile.activityDesc.very_active
* profile.macroStyle.high_protein
* profile.macroStyle.balanced
* profile.macroStyleDesc.high_protein
* profile.macroStyleDesc.balanced
* profile.goal.lose
* profile.goal.maintain
* profile.goal.gain
* profile.rate.slow
* profile.rate.recommended
* profile.rate.fast
diary.overKcal
diary.ringPercent
* diary.missing.breakfast
* diary.missing.lunch
* diary.missing.dinner
diary.saveMeal
diary.eaten
diary.over
diary.overShort
diary.emptyMeal
diary.glasses
diary.waterOf
diary.quickActions
diary.mealEmptyHint
diary.addMeal.breakfast
diary.addMeal.lunch
diary.addMeal.dinner
diary.addMeal.snack
* diary.macroInitial.protein
* diary.macroInitial.carbs
* diary.macroInitial.fat
diary.waterEditA11y
streak.milestone3
streak.milestone14
streak.milestone30
add.tabs.search
* add.origin.local
* add.origin.generic
* add.origin.brand
* add.origin.off
* add.origin.custom
* add.origin.recipe
* add.origin.ai
* add.origin.quick
food.addToDiary
food.favorite
* food.source.local
* food.source.generic
* food.source.brand
* food.source.off
* food.source.custom
* food.source.recipe
* food.source.ai
* food.source.quick
food.date
* food.prep.local
* food.prep.generic
* food.prep.brand
* food.prep.off
* food.prep.custom
* food.prep.recipe
* food.prep.ai
* food.prep.quick
chat.subtitle
chat.empty
* checkin.feeling.1
* checkin.feeling.2
* checkin.feeling.3
* checkin.feeling.4
* checkin.feeling.5
* photo.confidence.low
* photo.confidence.medium
* photo.confidence.high
* photo.report.reasons.wrong_food
* photo.report.reasons.wrong_amount
* photo.report.reasons.offensive
* photo.report.reasons.other
* photo.errors.no_credits
* photo.errors.not_entitled
* photo.errors.network
* photo.errors.not_configured
* photo.errors.in_progress
* photo.errors.service_busy
* photo.errors.too_many_failures
* photo.errors.too_many_in_progress
* photo.errors.too_many_requests
* photo.errors.entitlement_error
* photo.errors.ambiguous
weight.deleteConfirm
progress.eyebrow
progress.avgCalories
progress.daysOnTarget
coach.title
coach.subtitle
coach.howSteps.0
coach.howSteps.1
coach.howSteps.2
coach.howSteps.3
coach.summary.titleNamed
coach.summary.titleTodayNamed
coach.summary.titleNamedNoDates
coach.summary.titleNoDates
coach.summary.titleTodayNamedNoDates
coach.summary.titleTodayNoDates
* coachSend.kind.hello
* coachSend.kind.today
* coachSend.kind.week
* coachSend.part.name
* coachSend.part.dates
* coachSend.part.nutrition
* coachSend.part.daysLogged
* coachSend.part.water
* coachSend.part.weight
redeem.steps.0
redeem.steps.1
redeem.steps.2
* redeem.open.appStore
* redeem.open.googlePlay
* premium.features.free.0
* premium.features.free.1
* premium.features.free.2
* premium.features.free.3
* premium.features.basic.0
* premium.features.basic.1
* premium.features.basic.2
* premium.features.plus.0
* premium.features.plus.1
* premium.features.plus.2
* premium.features.coach.0
* premium.features.coach.1
* premium.features.coach.2
* premium.purchaseFailure.network
* premium.purchaseFailure.pending
* premium.purchaseFailure.other
settings.editGoals
settings.customGoals
settings.csvHeaders.0
settings.csvHeaders.1
settings.csvHeaders.2
settings.csvHeaders.3
settings.csvHeaders.4
settings.csvHeaders.5
settings.csvHeaders.6
settings.csvHeaders.7
settings.csvHeaders.8
settings.csvHeaders.9
settings.csvHeaders.10
* account.errors.network
* account.errors.already_linked
* account.errors.wrong_account
* account.errors.not_configured
* account.errors.unavailable
* account.errors.busy
* account.errors.device_gone
* account.errors.not_linked
* account.errors.too_many_accounts
* account.errors.failed
* foodPhoto.group.legumes
* foodPhoto.group.stewedMeat
* foodPhoto.group.oats
* foodPhoto.group.bread
* foodPhoto.group.dairy
* foodPhoto.group.fish
* foodPhoto.shows.plate
* foodPhoto.shows.rice
* foodPhoto.shows.beans
* foodPhoto.shows.chicken
* foodPhoto.shows.eggs
* foodPhoto.shows.fish
* foodPhoto.shows.meat
* foodPhoto.shows.salad
* foodPhoto.shows.viveres
* foodPhoto.shows.tostones
* foodPhoto.shows.oats
* foodPhoto.shows.fruit
* foodPhoto.shows.soup
* foodPhoto.shows.bread
* foodPhoto.shows.dairy
* foodPhoto.shows.drink
* foodPhoto.shows.coffee
* foodPhoto.shows.sweet
* foodPhoto.shows.friedEgg
* foodPhoto.shows.scrambledEgg
* foodPhoto.shows.oil
* whatToEat.categories.dominican
* whatToEat.categories.latin
* whatToEat.categories.protein
* whatToEat.categories.vegetable
* whatToEat.categories.fruit
* whatToEat.categories.grain
* whatToEat.categories.dairy
* whatToEat.categories.snack
* whatToEat.categories.drink
* whatToEat.categories.sweet
* whatToEat.categories.fat
* whatToEat.categories.other
whatToEat.eyebrow
* whatToEat.for.breakfast
* whatToEat.for.lunch
* whatToEat.for.dinner
* whatToEat.for.snack
whatToEat.firstIdea
whatToEat.viewAndAdjust
* whatToEat.sort.nutrition
* whatToEat.sort.usual
* whatToEat.sort.local
consistency.eyebrow
consistency.noStreak
* consistency.badge.firstComplete
* consistency.badge.completeWeek
* consistency.badge.water7
* consistency.define.logged.title
* consistency.define.logged.text
* consistency.define.complete.title
* consistency.define.complete.text
* consistency.define.streak.title
* consistency.define.streak.text
* consistency.define.badges.title
* consistency.define.badges.text
* consistency.rule.firstComplete
* consistency.rule.completeWeek
* consistency.rule.water7
* meal.in.breakfast
* meal.in.lunch
* meal.in.dinner
* meal.in.snack
* proteinSplit.suggestion.balanced
* proteinSplit.suggestion.even
* proteinSplit.suggestion.biggerLunch
* review.why.lose
* review.why.maintain
* review.why.gain
* review.dateNo.no_target
* review.dateNo.no_rate
* review.dateNo.reached
* review.dateNo.away
* review.dateNo.too_far
* review.weekday.0
* review.weekday.1
* review.weekday.2
* review.weekday.3
* review.weekday.4
* review.weekday.5
* review.weekday.6
* light.short.green
* light.short.yellow
* light.short.orange
* light.short.red
* light.long.green
* light.long.yellow
* light.long.orange
* light.long.red
* light.rule.score
* light.rule.proteinCut
* light.rule.drinkCap
* light.rule.processedCap
* light.rule.treatCap
* light.rule.sweetenedCap
* light.rule.deepFriedCap
* light.rule.alcohol
* light.none.missingNutrients
* light.none.addedSugarUnknown
* light.none.lowEnergy
* light.none.otherGroup
* light.none.noGroup
* light.none.invalidData
* light.none.invalidCriteria
* light.nutrient.protein
* light.nutrient.fiber
* light.nutrient.vitA
* light.nutrient.vitC
* light.nutrient.calcium
* light.nutrient.iron
* light.nutrient.magnesium
* light.nutrient.potassium
* light.nutrient.satFat
* light.nutrient.sugar
* light.nutrient.sodium
workout.pickZone
* workout.gear.ninguno
* workout.gear.mancuerna
* workout.gear.barra
* workout.gear.maquina
* workout.gear.banda
* workout.gear.banco
* workout.gear.polea
* workout.gear.kettlebell
* workout.zone.glutes
* workout.zone.legs
* workout.zone.calves
* workout.zone.back
* workout.zone.chest
* workout.zone.shoulders
* workout.zone.arms
* workout.zone.full_body
* workout.zone.stretch
* routines.problem.name
* routines.problem.items
* routines.problem.exercise
* routines.problem.sets
* routines.problem.reps
* routines.problem.seconds
* compareRecords.metric.bestKg
* compareRecords.metric.totalReps
* compareRecords.metric.volume
* compareRecords.metric.bestSeconds
* habits.preset.veg
* habits.preset.water
* habits.preset.noSoda
* habits.preset.steps
* habits.preset.protein
* habits.preset.sleep
supplements.eyebrow
supplements.intro
supplements.searchLabel
supplements.searchPlaceholder
supplements.allCategories
supplements.empty
* supplements.category.proteinas
* supplements.category.aminoacidos
* supplements.category.vitaminas
* supplements.category.minerales
* supplements.category.acidos_grasos
* supplements.category.rendimiento
* supplements.category.plantas
* supplements.category.probioticos
* supplements.category.otros
* supplements.evidence.fuerte
* supplements.evidence.moderada
* supplements.evidence.limitada
* supplements.evidence.insuficiente
supplements.doseTitle
* supplements.doseKind.reference
* supplements.doseKind.studied
* supplements.doseKind.none
* supplements.doseKind.label
supplements.otherNames
supplements.ed.resultsA11y
* supplements.ed.doseTitleKind.reference
* supplements.ed.doseTitleKind.studied
* supplements.ed.doseTitleKind.label
* supplements.ed.doseTitleKind.none
* wins.kind.sleep
* wins.kind.energy
* wins.kind.clothes
* wins.kind.stairs
* wins.kind.mood
* wins.kind.cooking
* wins.kind.water
* wins.kind.strength
* wins.kind.other
* compareFoods.row.kcal
* compareFoods.row.protein
* compareFoods.row.carbs
* compareFoods.row.fat
* compareFoods.row.fiber
* compareFoods.row.sugar
* compareFoods.row.sodium
* plate.part.protein
* plate.part.vegFruit
* plate.part.starch
* plate.part.fat
* plate.part.mixed
* plate.part.other
* plate.part.unclassified
* plate.hint.addVeg
* plate.hint.addProtein
* plate.hint.addFat
* plate.hint.lessStarch
* plate.hint.mixed
* plate.hint.none
* plate.partial.addVeg
* plate.partial.addProtein
* plate.partial.addFat
* plate.partial.lessStarch
* plate.partial.mixed
pending.eyebrow
* trend.down
* trend.up
* trend.stable
* weekly.achievement.allLogged
* weekly.achievement.allComplete
* weekly.achievement.mostOnTarget
* weekly.achievement.proteinMost
* weekly.achievement.waterMost
* privacyInfo.stay1
* privacyInfo.stay2
* privacyInfo.stay3
* privacyInfo.stay4
* privacyInfo.stay5
* privacyInfo.leave1
* privacyInfo.leave2
* privacyInfo.leave3
* privacyInfo.leave4
* privacyInfo.leave5
* privacyInfo.leave6
* privacyInfo.leave7
* privacyInfo.leave8
* privacyInfo.leave9
* privacyInfo.leave10
* privacyInfo.leave11
* privacyInfo.backup1
* privacyInfo.backup2
* privacyInfo.backup3
* measurements.kind.waist
* measurements.kind.hip
* measurements.kind.chest
* measurements.kind.arm
* measurements.kind.thigh
* measurements.kind.neck
reminders.how.0
reminders.how.1
reminders.how.2
reminders.how.3
reminders.how.4
* intake.oneHint
* intake.textPlaceholder
* intake.summaryText
* intake.change
* intake.weeksTitle
* intake.confirmHint
* intake.chatOff
* intake.keyRequired
* intake.offline
* intake.rateLimited
* intake.error
* intake.questions.objetivo.q
* intake.questions.objetivo.options.0
* intake.questions.objetivo.options.1
* intake.questions.objetivo.options.2
* intake.questions.experiencia.q
* intake.questions.experiencia.options.0
* intake.questions.experiencia.options.1
* intake.questions.experiencia.options.2
* intake.questions.dias.q
* intake.questions.dias.options.0
* intake.questions.dias.options.1
* intake.questions.dias.options.2
* intake.questions.dias.options.3
* intake.questions.lugar.q
* intake.questions.lugar.options.0
* intake.questions.lugar.options.1
* intake.questions.lugar.options.2
* intake.questions.comidas.q
* intake.questions.comidas.options.0
* intake.questions.comidas.options.1
* intake.questions.comidas.options.2
* intake.questions.no_come.q
* intake.questions.alergias.q
* intake.questions.alergias.help
* intake.questions.limitaciones.q
* intake.confirmation
* planStatus.formPending.title
* planStatus.formPending.text
* planStatus.inReview.title
* planStatus.inReview.text
* planStatus.delivered.title
* planStatus.delivered.text
* planStatus.notViable.title
* planStatus.notViable.text
* planStatus.refunded.title
* planStatus.refunded.text
plans.guideCard
plans.planCard
plans.hub.glutesCard
plans.hub.soon
plans.hub.planPill
plans.product.guideIncludes.0
plans.product.guideIncludes.1
plans.product.guideIncludes.2
plans.product.guideIncludes.3
plans.product.guideExcludes.0
plans.product.guideExcludes.1
plans.product.guideExcludes.2
plans.product.planIncludes.0
plans.product.planIncludes.1
plans.product.planIncludes.2
plans.product.planIncludes.3
plans.product.planIncludes.4
plans.product.planIncludes.5
plans.product.planIncludes.6
plans.product.planExcludes.0
plans.product.planExcludes.1
plans.product.needsList.0
plans.product.needsList.1
plans.product.needsList.2
plans.product.referencePrice
plans.product.guideRefunds.0
plans.product.guideRefunds.1
plans.product.guideRefunds.2
plans.product.guideRefunds.3
plans.product.guideRefunds.4
plans.product.planRefunds.0
plans.product.planRefunds.1
plans.product.planRefunds.2
plans.product.planRefunds.3
plans.product.planRefunds.4
plans.product.planRefunds.5
plans.product.planRefunds.6
plans.product.planRefunds.7
* plans.eligibility.questions.pregnancy
* plans.eligibility.questions.eatingDisorder
* plans.eligibility.questions.kidney
* plans.eligibility.questions.glucoseMeds
* plans.eligibility.questions.heart
* plans.eligibility.buyProblem.account
* plans.eligibility.buyProblem.store
* plans.eligibility.buyProblem.pending
* plans.eligibility.buyProblem.network
* plans.eligibility.buyProblem.later
* plans.guide.meals.breakfast
* plans.guide.meals.lunch
* plans.guide.meals.snack
* plans.guide.meals.dinner
plans.guide.animationPending
* plans.demo.characters.marcos
* plans.demo.characters.mujer
* plans.library.zones.glutes
* plans.library.zones.legs
* plans.library.zones.back
* plans.library.zones.chest
* plans.library.zones.shoulders
* plans.library.zones.arms
* plans.library.zones.core
* plans.library.zones.full_body
* plans.library.zones.calves
* plans.library.zones.stretch
* plans.library.gear.none
* plans.library.gear.dumbbell
* plans.library.gear.bands
* plans.library.gear.kettlebell
* plans.library.gear.bars
* plans.library.gear.machines
* plans.library.levels.beginner
* plans.library.levels.intermediate
* plans.library.levels.advanced
* plans.library.equipment.none
* plans.library.equipment.ab_crunch_machine
* plans.library.equipment.ab_wheel
* plans.library.equipment.air_bike
* plans.library.equipment.assisted_pullup_machine
* plans.library.equipment.back_extension_machine
* plans.library.equipment.barbell
* plans.library.equipment.battle_rope
* plans.library.equipment.bicep_curl_machine
* plans.library.equipment.cable
* plans.library.equipment.chest_fly_machine
* plans.library.equipment.chest_press_machine
* plans.library.equipment.climbing_rope
* plans.library.equipment.dip_machine
* plans.library.equipment.dip_station
* plans.library.equipment.donkey_calf_raise_machine
* plans.library.equipment.dumbbell
* plans.library.equipment.elliptical
* plans.library.equipment.ez_bar
* plans.library.equipment.flat_bench
* plans.library.equipment.glute_ham_developer
* plans.library.equipment.hack_squat
* plans.library.equipment.hip_abduction_machine
* plans.library.equipment.hip_adduction_machine
* plans.library.equipment.hip_thrust_machine
* plans.library.equipment.jump_rope
* plans.library.equipment.kettlebell
* plans.library.equipment.lat_pulldown_machine
* plans.library.equipment.leg_curl
* plans.library.equipment.leg_extension
* plans.library.equipment.leg_press
* plans.library.equipment.loop_band
* plans.library.equipment.pec_deck
* plans.library.equipment.plate_loaded_lateral_raise_machine
* plans.library.equipment.plates
* plans.library.equipment.plyo_box
* plans.library.equipment.preacher_curl_machine
* plans.library.equipment.pull_up_bar
* plans.library.equipment.resistance_band
* plans.library.equipment.rings
* plans.library.equipment.rower
* plans.library.equipment.seated_calf_raise_machine
* plans.library.equipment.shoulder_press_machine
* plans.library.equipment.shrug_machine
* plans.library.equipment.ski_erg
* plans.library.equipment.slam_ball
* plans.library.equipment.sled
* plans.library.equipment.smith_machine
* plans.library.equipment.stability_ball
* plans.library.equipment.stair_climber
* plans.library.equipment.standing_calf_raise_machine
* plans.library.equipment.stationary_bike
* plans.library.equipment.suspension_trainer
* plans.library.equipment.trap_bar
* plans.library.equipment.treadmill
* plans.library.equipment.tricep_extension_machine
* plans.library.equipment.wrist_roller
* plans.library.muscles.abductors
* plans.library.muscles.adductors
* plans.library.muscles.anterior_deltoid
* plans.library.muscles.biceps_brachii
* plans.library.muscles.brachialis
* plans.library.muscles.brachioradialis
* plans.library.muscles.erector_spinae
* plans.library.muscles.forearm_extensors
* plans.library.muscles.forearm_flexors
* plans.library.muscles.forearms
* plans.library.muscles.gastrocnemius
* plans.library.muscles.gluteus_maximus
* plans.library.muscles.gluteus_medius
* plans.library.muscles.hamstrings
* plans.library.muscles.hip_flexors
* plans.library.muscles.lateral_deltoid
* plans.library.muscles.latissimus_dorsi
* plans.library.muscles.obliques
* plans.library.muscles.pectoralis_major
* plans.library.muscles.posterior_deltoid
* plans.library.muscles.quadratus_lumborum
* plans.library.muscles.quadriceps
* plans.library.muscles.rectus_abdominis
* plans.library.muscles.rhomboids
* plans.library.muscles.serratus_anterior
* plans.library.muscles.soleus
* plans.library.muscles.supraspinatus
* plans.library.muscles.transverse_abdominis
* plans.library.muscles.trapezius
* plans.library.muscles.triceps_brachii
```

## Comprobaciones

- `npx tsc --noEmit`, `npx eslint . --max-warnings=0` y `npx jest` (152 suites): todo en verde.
- `npx expo export --platform web --clear`: compila.
