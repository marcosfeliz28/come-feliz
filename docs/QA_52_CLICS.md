# QA 52 · Agente F: cada clic · candidata-19

Emulador propio `emulator-5564` (AVD qa52_F: API 33 x86_64, 720×1600, 320 dpi, 2 GB). Solo datos inventados (perfil «Prueba», 1990, 5'9", 172→171.4 lb; arroz y huevo; rutina «Rutina Prueba»; reto de ejemplo de 28 días, Cut, día 1). No se envió, publicó ni compró nada. Script: `../assets/ui/qa/encargo-52/clics/clics.js` (genera `c19-clics.jsonl`); tabla: `../assets/ui/qa/encargo-52/clics/informe.js`.

**Alcance real.** Por el cambio del coordinador (encargo 54) paré el barrido de la **c19** a mitad. Pantallas completas en c19 (11): index (enlace mal formado, ver abajo), today, training, log, plans, coach, progress, add, chat, checkin y, en parte, coach-send?kind=week. **Las otras ~60 rutas no se barrieron**. Después instalé la **c20** (`install -r` solo en emulator-5564), repetí a mano los clics que fallaron en la c19 e hice las comprobaciones nuevas. Cada fila dice si es de **[c19]** o de **[c20]**.

## Totales [c19, barrido automático]
198 registros (194 clics + 4 notas): navega 118 · cambia en la pantalla 24 · interruptor 3 · campo de texto 7 · diálogo 2 · deshabilitado 1 · sale de la app 2 · callejón 1 · «sin cambio» 11 · no localizado 25.
Revisión a mano: **ningún «no hace nada» real**. Los 11 «sin cambio» son pestañas ya activas o falsos positivos, y los 25 «no localizado» son fallos del script: en `training` y `checkin` el primer volcado se hizo antes de cargar la pantalla y se mezclaron elementos del Inicio.

## Clics muertos
- Ninguno confirmado.
- Falsos positivos [c19] (revisado en c20, donde funcionan):
  - Add: **Recent/Favorites/Mine**. La lista cambia por debajo del pliegue: «Tap the heart…» / «Create your own foods…».
  - Progress: **Weeks/Months** (Compare periods). Cambia «Last 7» ↔ «Last 30». En la c19 el script tocó el borde del chip pegado a la barra inferior.
  - Captura: `add-19-sincambio.jpg`, `progress-29-sincambio.jpg`.
- Normales: pestaña inferior de la pantalla actual (Exercises en training, Log, Plans, Coach), «7 days» y «Lunch» ya seleccionados, «Next day» deshabilitado en hoy.
- [c19] Accesibilidad: en Add las pestañas Recent/Favorites/Mine no exponían `selected`. **[c20] ya exponen `selected=true`**.

## Sacan de la app
- [c19] **Enlace desconocido `comefeliz-qa:///index`** → pantalla de desarrollo de Expo «Unmatched Route / Page could not be found» con botón **Sitemap**; tocar Sitemap dejó el teléfono en el escritorio de Android (`index-3-fuera.jpg`).
  - **[c20] corregido**: `am start -a android.intent.action.VIEW -d "comefeliz-qa:///no-existe"` muestra «Not available · This screen does not exist…» con **Back** e **Go to Home**; los dos funcionan (`c20_noexiste.jpg`).
  - Ojo: el comando pedido sin `-a VIEW` (`am start -d "comefeliz-qa://no-existe"`) abre el Inicio. No es fallo de la app: Android no le entrega ese enlace como enlace.
- [c19/c20] Checkin › «Choose from gallery» → selector de fotos del sistema (esperado). «Take photo» → aviso «No camera permission…». Es lo esperado: la QA bloquea CAMERA en `app.config.ts`.
- [c20] Ajustes › legales: **Support, Privacy policy, Terms of use, Food data sources, How to delete my account** abren **Chrome**, que se quedó en su primera pantalla «Welcome to Chrome». No la acepté, así que no vi la URL final. «What leaves your phone» abre una pantalla interna. Atrás vuelve a la app.
- [c20] Coach › **Messages** → abre `wa.me/…` en Chrome porque el emulador no tiene WhatsApp (en el teléfono abriría WhatsApp). No se envió nada.
- [c20] Diagnóstico › **Send report to Marcos** (aparece tras «Run checks») → Gmail con `mailto:[correo de soporte]`. Asunto «Come Feliz: app technical report». Cuerpo: versión, Android 33, schema 11, hora y la lista «Passed: …» de 9 chequeos. **No lleva datos personales** (ni nombre, ni peso, ni comidas). No se envió.

## Callejones sin salida
- Ninguno real. [c19] el script marcó Today › «See the day in detail», pero solo baja dentro de la misma pantalla hasta «Your day in detail» (`today-5-callejon.jpg`).
- [c19] Plans › 28-day challenge › Check requirements: el resultado («We didn’t detect warning signs», «Buy · Coming soon», «See the example guide») sale debajo del pliegue. Al tocar no se ve que pasó nada si no bajas.
- [c19] Plans › «Restore purchases»: diálogo; el script no leyó su texto. [c20] dice «Purchases aren’t available in this test build.» con OK. Es claro, no es callejón.
- [c19] Chat: «Chat unavailable · not available in this version». Tiene Atrás.

## Otros hallazgos
- [c19] Elegibilidad: el botón dice «Check requirements» en pantalla pero su etiqueta de accesibilidad es «Review my answers» (no coinciden).
- [c19] Bienvenida, paso 5: «Not now» tarda unos 4 s en pasar a la app.
- [c19] Home y algunos accesos (`today`/Your day) reinician la pila: Atrás desde ahí sale de la app. Es normal en un Inicio, pero queda anotado.
- [c20] **Borrar todos mis datos**:
  1. Abrir y Cancelar: no borra nada (el peso 171.4 lb sigue).
  2. Prueba final: CONTINUE → pide escribir DELETE. Con el campo vacío «Delete everything» no hace nada y no explica por qué.
  3. Con DELETE: «Done: this phone’s data was deleted. We start from scratch.» → OK → vuelve a la bienvenida, y `/weight` también lleva a la bienvenida. Funciona.
  - Capturas: `c20_deleteall*.jpg`.

## Capturas
Carpeta `../assets/ui/qa/encargo-52/clics/`: `index-3-fuera.jpg`, `today-5-callejon.jpg`, `add-19-sincambio.jpg`, `progress-29-sincambio.jpg`, `training-21-sincambio.jpg`, `checkin-31-fuera.jpg` (c19) y `c20_*.jpg` (c20). Todas reducidas a 270×600.

## Pendiente
- Barrer con el script las ~60 rutas que faltan, sobre la c20. Antes hay que corregir la carrera del primer volcado: esperar a que cambie la cabecera tras el enlace.
- Repetir `training` y `checkin`.

## Tabla completa [c19] (pantalla → elemento → resultado)
Columnas: página de scroll · etiqueta del dump · clase · resultado · detalle. Los «no localizado» de training/checkin son artefactos del script (ver arriba).
Totales por resultado: cambia en la pantalla 24 · navega 118 · nota 4 · SALE DE LA APP 2 · deshabilitado 1 · CALLEJÓN 1 · no localizado 25 · interruptor 3 · SIN CAMBIO 11 · campo de texto 7 · diálogo 2


### index

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 3 elementos · 1 páginas · Unmatched Route / Page could not be found. / comefeliz-qa://index |
| 0 | comefeliz-qa://index | View | cambia en la pantalla | +[comefeliz-qa:///] −[comefeliz-qa://index] · cabecera: Unmatched Route / Page could not be found. / comefeliz-qa:/// |
| 0 | Go back | ViewGroup | navega | → Your day / Your meals, water and daily log. / Log food |
| 0 | Go back | ViewGroup | nota | Atrás sacó de la app |
| 0 | Sitemap | View | SALE DE LA APP |  · Tue, Dec 8 / Phone / Messages (captura index-3-fuera.png) |

### today

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 32 elementos · 10 páginas · Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Previous day | Button | navega | → Yesterday / NUTRITION SUMMARY / Your day at a glance |
| 0 | Next day | Button | deshabilitado | enabled=false en el árbol (no responde por diseño) |
| 0 | Logged 319 of 2,080 kcal. 1,761 kcal left | Button | cambia en la pantalla | +[Protein 5%, Carbs 33%, Fat 15% ; P 5% ; C 33% ; F 15%] −[Logged 319 of 2,080 kcal. 1,761 kcal left ; 319 ; kcal] |
| 0 | Goal 2,080 kcal. Tap to change it | Button | navega | → Daily goals / 2080 / Calories |
| 0 | See the day in detail | Button | CALLEJÓN | → Your meals / Saved meals / IDEAS FROM HERE · sin Atrás/Cerrar ni barra inferior (captura today-5-callejon.png) |
| 0 | Water: 250 of 2,700 milliliters. Edit today's water | Button | cambia en la pantalla | +[Water for the day ; Water for the day, ml ; ml] −[0 ; 1,350 ; 2,700] · cabecera: NUTRITION SUMMARY / Your day at a glance / Goal |
| 1 | Add 250 ml of water | Button | cambia en la pantalla | +[Water: 500 of 2,700 milliliters. Edit today's water ; 500 / 2,700 ml] −[Water: 250 of 2,700 milliliters. Edit today's water ; 250 / 2,700 ml] |
| 1 | Today's movement: No movement logged. Open Train | Button | navega | → YOUR BODY / Train / Tap a body area or search for an exercise. Every set you log stays on this phone. |
| 2 | Breakfast: logged, 229 kcal | Button | navega | → YOUR PLATE / Breakfast / Tuesday, December 8 |
| 2 | Lunch: logged, 90 kcal | Button | navega | → YOUR PLATE / Lunch / Tuesday, December 8 |
| 2 | Dinner: not logged | Button | navega | → Search: rice, plantain… / LOG FOOD / Add to Dinner |
| 3 | Snacks: not logged | Button | navega | → Search: rice, plantain… / LOG FOOD / Add to Snacks |
| 3 | Add habits | Button | navega | → YOUR DAY / Daily habits / Pick a few habits and tick the ones you did today. A day without a tick is fine: tomorrow you go on. |
| 4 | 1 day of logging | Button | navega | → Your consistency / What you do every day, from what you log. / 1 |
| 4 | Saved meals | Button | navega | → Saved meals / Tap “Log” and all its foods are added to Breakfast. / You have no saved meals yet. On Today, tap the bookmark of a meal to save it. |
| 4 | Ideas from here. Chimi (Dominican burger). Easy ideas with flavours from here. You choose  | Button | navega | → What can I eat now? / Ideas for a snack. You choose the serving. / Chicken, beans, plantain… |
| 4 | Breakfast: 229 kcal, 1 food. Tap to see and edit | Button | navega | → YOUR PLATE / Breakfast / Tuesday, December 8 |
| 5 | Lunch: 90 kcal, 1 food. Tap to see and edit | Button | navega | → YOUR PLATE / Lunch / Tuesday, December 8 |
| 5 | Dinner: not logged. Tap to add | Button | navega | → Search: rice, plantain… / LOG FOOD / Add to Dinner |
| 5 | Snacks: not logged. Tap to add | Button | navega | → Search: rice, plantain… / LOG FOOD / Add to Snacks |
| 6 | Open day 1 | Button | navega | → 28-DAY CHALLENGE · CUT / Day 1 of 28 / Tuesday, December 8 |
| 6 | Your next step. Finish your log when you can: dinner is missing. | Button | navega | → Search: rice, plantain… / LOG FOOD / Add to Dinner |
| 7 | Weekly review. Gather 2 weeks of meals and weigh-ins | Button | navega | → FULL VIEW / Weekly review / Each week we look at what you ate and how your weight changed. You decide whether to change your goal. |
| 7 | Fasting. Start when you finish eating | Button | navega | → FULL VIEW / Fasting / A timer for your fasting window. It only counts time: your calories don’t change. |
| 7 | Protein per meal. Decide how much protein you want in each meal | Button | navega | → FULL VIEW / Protein per meal / Split your daily protein the way you like. We give ideas; you decide. |
| 8 | My routines. Your exercises, in the order you choose | Button | navega | → YOUR TRAINING / My routines / Save your routines: exercises with sets and reps or time. They are kept on this phone only. |
| 8 | (sin etiqueta Switch @557,1515) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 9 | I finished logging this day | Switch | interruptor | checked false→true (restaurado) |
| 9 | (sin etiqueta Switch @557,956) | Switch | interruptor | checked false→true (restaurado) |
| 9 | Share your day on Stories. A card with your phrase of the day; you choose what it shows. | Button | navega | → Share my day / Preview / 12/08/2026 |
| 9 | Weight. Last: 171.4 lb | Button | navega | → Weight / Log weight / 171.4 |
| 9 | Supplements. Food first; if in doubt, see what the evidence says | Button | navega | → Supplements / Ingredients, evidence and precautions. / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |

### training

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 25 elementos · 3 páginas · Training / Pick a routine, find an exercise, or start with the muscle you want to train. / Routines |
| 0 | Weekly review. Gather 2 weeks of meals and weigh-ins | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Fasting. Start when you finish eating | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Protein per meal. Decide how much protein you want in each meal | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | My routines. Your exercises, in the order you choose | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | I finished logging this day | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | (sin etiqueta Switch @557,956) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Share your day on Stories. A card with your phrase of the day; you choose what it shows. | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Weight. Last: 171.4 lb | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Supplements. Food first; if in doubt, see what the evidence says | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 1 | Log workout | Button | navega | → Log workout / Choose the exercise you want to log. / Favorites |
| 1 | My records | Button | navega | → Workout history / Sets on this phone that are not in your profile (logged before profiles existed, or under another account or identity on this phone) are kept. |
| 1 | Schedule | Button | navega | → Workout schedule / Assign a routine to a day. Set logs stay separate from your schedule. / Previous week |
| 1 | Progress | Button | navega | → Progress / Every step counts. / Illustrative scene |
| 1 | Tools | Button | navega | → Training tools / Review sets and compare sessions for the same exercise. / Compare sessions |
| 1 | 1. Routines. Create a routine or choose one you already have. | Button | navega | → YOUR TRAINING / My routines / Save your routines: exercises with sets and reps or time. They are kept on this phone only. |
| 1 | 2. Schedule. Assign a routine to a day. | Button | navega | → Workout schedule / Assign a routine to a day. Set logs stay separate from your schedule. / Previous week |
| 1 | 3. Log workout. Choose an exercise and log your sets. | Button | navega | → Log workout / Choose the exercise you want to log. / Favorites |
| 1 | 4. My records. See your personal bests. | Button | navega | → Workout history / Sets on this phone that are not in your profile (logged before profiles existed, or under another account or identity on this phone) are kept. |
| 1 | Routines from Marcos. They come with a plan. Purchase not available yet: see Plans. | Button | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura training-19-navega.png) |
| 1 | Macros | View | navega | → MACROS / Clear guidance, at your pace / What is this? |
| 1 | Exercises | View | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura training-21-sincambio.png) |
| 1 | Log | View | navega | → Search food / Search food / Scan barcode |
| 1 | Plans | View | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura training-23-navega.png) |
| 1 | Coach | View | navega | → Support at your pace. / Marcos Feliz and Génesis Vargas / MF |
| 1 | More options | Button | navega | → Progress / Settings |

### log

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 15 elementos · 3 páginas · Search food / Search food / Scan barcode |
| 0 | Search a food or dish | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Search | Button | navega | → Search: rice, plantain… / LOG FOOD / Add to Lunch |
| 0 | Scan barcode | Button | navega | → Scan barcode / Camera access needed / To read product barcodes. |
| 0 | Log with voice | Button | navega | → Log by voice / Tell me what you ate, like you would tell a friend. / Tap the microphone on your keyboard and speak. Your keyboard’s dictation turns your voice i |
| 0 | Add manually | Button | navega | → Create food / Name / e.g. Strawberry yogurt |
| 0 | Macros | View | navega | → MACROS / Clear guidance, at your pace / What is this? |
| 0 | Exercises | View | navega | → Training / Pick a routine, find an exercise, or start with the muscle you want to train. / Routines |
| 0 | Log | View | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura log-8-sincambio.png) |
| 0 | Plans | View | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura log-9-navega.png) |
| 0 | Coach | View | navega | → Support at your pace. / Marcos Feliz and Génesis Vargas / MF |
| 0 | More options | Button | navega | → Progress / Settings |
| 1 | Breakfast. White rice (cooked with oil) | Button | navega | → YOUR PLATE / Breakfast / Tuesday, December 8 |
| 1 | Lunch. Fried egg | Button | navega | → YOUR PLATE / Lunch / Tuesday, December 8 |
| 1 | Dinner. No foods logged | Button | navega | → Search: rice, plantain… / LOG FOOD / Add to Dinner |
| 2 | Snacks. No foods logged | Button | navega | → Search: rice, plantain… / LOG FOOD / Add to Snacks |

### plans

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 13 elementos · 3 páginas · Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available |
| 0 | 28-day challenge. Your meal guide and workout, day by day. | Button | navega | → CHALLENGES AND PLANS / 28-day challenge / Your meal guide and workout, day by day. · [texto «no disponible/próximamente»] (captura plans-1-navega.png) |
| 0 | Personal plan. 1, 2 or 3 months (4, 8 or 12 weeks), made for you by Marcos. | Button | navega | → CHALLENGES AND PLANS / Personal plan / Made for you by Marcos. · [texto «no disponible/próximamente»] (captura plans-2-navega.png) |
| 0 | Glutes plan. A complete plan focused on the glutes: 1, 2 or 3 months (4, 8 or 12 weeks), m | Button | navega | → CHALLENGES AND PLANS / Glutes plan / A complete plan made for you by Marcos, focused on the glutes. · [texto «no disponible/próximamente»] (captura plans-3-navega.png) |
| 0 | Workout only. The workout only, with chat and a weekly check-in. 1 month (4 weeks). | Button | navega | → CHALLENGES AND PLANS / Workout only / Just your workout, made for you by Marcos, with chat and a weekly check-in. · [texto «no disponible/próximamente»] (captura plans-4-navega.png) |
| 0 | Macros | View | navega | → MACROS / Clear guidance, at your pace / What is this? |
| 0 | Exercises | View | navega | → Training / Pick a routine, find an exercise, or start with the muscle you want to train. / Routines |
| 0 | Log | View | navega | → Search food / Search food / Scan barcode |
| 0 | Plans | View | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura plans-8-sincambio.png) |
| 0 | Coach | View | navega | → Support at your pace. / Marcos Feliz and Génesis Vargas / MF |
| 0 | More options | Button | navega | → Progress / Settings |
| 1 | Diet only. The diet only, with chat and a weekly check-in. 1 month (4 weeks). | Button | navega | → CHALLENGES AND PLANS / Diet only / Just your diet, made for you by Marcos, with chat and a weekly check-in. · [texto «no disponible/próximamente»] (captura plans-11-navega.png) |
| 1 | Restore purchases | Button | diálogo | abre diálogo: « / OK» → cerrado con OK |
| 2 | Your example challenge. Day 1 of 28 | Button | navega | → 28-DAY CHALLENGE · CUT / Day 1 of 28 / Tuesday, December 8 |

### coach

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 15 elementos · 4 páginas · Support at your pace. / Marcos Feliz and Génesis Vargas / MF |
| 0 | Plans. Browse available options in Plans. | Button | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura coach-1-navega.png) |
| 0 | Messages. Conversation with your coach. | Button | navega | → COACH · MESSAGES / Chat unavailable / Chat with your coach is not available in this version of Come Feliz. · [texto «no disponible/próximamente»] (captura coach-2-navega.png) |
| 0 | See services | Button | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura coach-3-navega.png) |
| 0 | Macros | View | navega | → MACROS / Clear guidance, at your pace / What is this? |
| 0 | Exercises | View | navega | → Training / Pick a routine, find an exercise, or start with the muscle you want to train. / Routines |
| 0 | Log | View | navega | → Search food / Search food / Scan barcode |
| 0 | Plans | View | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura coach-7-navega.png) |
| 0 | Coach | View | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura coach-8-sincambio.png) |
| 0 | More options | Button | navega | → Progress / Settings |
| 1 | Send check-in. Tell Marcos Feliz how this week went. | Button | navega | → WEEKLY CHECK-IN / How did this week go? / Week of Monday, December 7. Marcos Feliz reads it and replies in the chat. |
| 2 | Summary before sending. Look over your information calmly | Button | navega | → Review before sending / Hello / Today |
| 2 | You choose what to share. You only share what you decide | Button | navega | → Review before sending / Hello / Today |
| 2 | Supplements. What they are and what the evidence says. Food first; talk to your doctor bef | Button | navega | → Supplements / Ingredients, evidence and precautions. / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |
| 3 | See plans | Button | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura coach-14-navega.png) |
| 3 | See how it works. How your coach supports you and what you can share | Button | cambia en la pantalla | +[ ; 1 ; You choose what to send (a hello, today’s summary or the last 7 days) and which data goes in it. ; 2] −[] |

### progress

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 30 elementos · 10 páginas · Progress / Every step counts. / Illustrative scene |
| 0 | Macros | View | navega | → MACROS / Clear guidance, at your pace / What is this? |
| 0 | Exercises | View | navega | → Training / Pick a routine, find an exercise, or start with the muscle you want to train. / Routines |
| 0 | Log | View | navega | → Search food / Search food / Scan barcode |
| 0 | Plans | View | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura progress-4-navega.png) |
| 0 | Coach | View | navega | → Support at your pace. / Marcos Feliz and Génesis Vargas / MF |
| 0 | More options | Button | navega | → Progress / Settings |
| 1 | Create goal | Button | navega | → Daily goals / 2080 / Calories |
| 2 | 7 days | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura progress-8-sincambio.png) |
| 2 | 30 days | Button | cambia en la pantalla | +[Nov 9 – Dec 8 ; Of 1 of 30 days: only days with something logged. ; Days logged: 1/30 ; 1/30] −[Dec 2 – Dec 8 ; Of 1 of 7 days: only days with something logged. ; Days logged: 1/7 ; 1/7] |
| 2 | 90 days | Button | cambia en la pantalla | +[Sep 10 – Dec 8 ; Of 1 of 90 days: only days with something logged. ; Days logged: 1/90 ; 1/90] −[Dec 2 – Dec 8 ; Of 1 of 7 days: only days with something logged. ; Days logged: 1/7 ; 1/7] |
| 3 | Complete days only | Button | cambia en la pantalla | +[You haven’t marked any day complete yet («I finished logging this day» on Today).] −[] |
| 3 | Wednesday, December 2: No record | Button | cambia en la pantalla | +[] −[Tap a bar to see the day.] |
| 3 | Thursday, December 3: No record | Button | cambia en la pantalla | +[] −[Tap a bar to see the day.] |
| 3 | Friday, December 4: No record | Button | cambia en la pantalla | +[] −[Tap a bar to see the day.] |
| 3 | Saturday, December 5: No record | Button | cambia en la pantalla | +[] −[Tap a bar to see the day.] |
| 3 | Sunday, December 6: No record | Button | cambia en la pantalla | +[] −[Tap a bar to see the day.] |
| 3 | Monday, December 7: No record | Button | cambia en la pantalla | +[] −[Tap a bar to see the day.] |
| 3 | Tuesday, December 8: 319 kcal | Button | cambia en la pantalla | +[] −[Tap a bar to see the day.] |
| 4 | Show table | Button | cambia en la pantalla | +[Hide table ; Wednesday, December 2 ; No record ; Thursday, December 3] −[Show table ; Macro split (average) ; Protein 13% ; Carbs 56%] · cabecera: Complete days only / Tap a bar to see the day. / Hide table |
| 5 | Your month, Days logged, streaks, habits and wins this month | Button | navega | → DECEMBER 2026 / Your month / A summary of your month, with what you logged on this phone. |
| 6 | Your consistency, Your habits and badges | Button | navega | → Your consistency / What you do every day, from what you log. / 1 |
| 6 | Daily habits, Yes or no, one tap a day | Button | navega | → YOUR DAY / Daily habits / Pick a few habits and tick the ones you did today. A day without a tick is fine: tomorrow you go on. |
| 6 | Wins beyond the scale, What changes that the scale doesn’t see | Button | navega | → YOUR PROGRESS / Wins beyond the scale / What you notice in your daily life is progress too. Write it down when you notice it. |
| 6 | Supplements, What they are and what the evidence says | Button | navega | → Supplements / Ingredients, evidence and precautions. / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |
| 6 | Train, Pick by body area and log your sets | Button | navega | → YOUR BODY / Train / Tap a body area or search for an exercise. Every set you log stays on this phone. |
| 7 | My routines, Your exercises, in the order you choose | Button | navega | → YOUR TRAINING / My routines / Save your routines: exercises with sets and reps or time. They are kept on this phone only. |
| 7 | Measurements, Waist, hip, chest, arm, thigh and neck | Button | navega | → Measurements / Measure in the morning, with the tape straight and not tight. Saved only on this phone (and in your backups). / To estimate it, log: waist, neck. |
| 7 | Progress photos, Private, only on this phone | Button | navega | → Progress photos / Your progress photos are private: they stay on this phone, are not sent to any server and are not in Come Feliz backups. They move to a new An |
| 7 | Weeks | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura progress-29-sincambio.png) |
| 7 | Months | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura progress-30-sincambio.png) |

### add

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 24 elementos · 3 páginas · Search: rice, plantain… / LOG FOOD / Add to Lunch |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → Your day / Your meals, water and daily log. / Log food |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Search: rice, plantain… | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Breakfast | Button | cambia en la pantalla | +[Add to Breakfast] −[Add to Lunch] · cabecera: Search: rice, plantain… / LOG FOOD / Add to Breakfast |
| 0 | Lunch | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura add-6-sincambio.png) |
| 0 | Dinner | Button | cambia en la pantalla | +[Add to Dinner] −[Add to Lunch] · cabecera: Search: rice, plantain… / LOG FOOD / Add to Dinner |
| 0 | Snacks | Button | cambia en la pantalla | +[Add to Snacks] −[Add to Lunch] · cabecera: Search: rice, plantain… / LOG FOOD / Add to Snacks |
| 0 | Scan | Button | navega | → Scan barcode / Camera access needed / To read product barcodes. |
| 0 | AI photo | Button | navega | → AI photo / AI photo / Snap a photo and get calories and macros instantly. Advanced Macros includes 10 photos, and packs of 30 photos never expire. |
| 0 | Voice | Button | navega | → Log by voice / Tell me what you ate, like you would tell a friend. / Tap the microphone on your keyboard and speak. Your keyboard’s dictation turns your voice i |
| 0 | Build your plate | Button | navega | → BUILD YOUR PLATE / Your Lunch plate / Tuesday, December 8 |
| 0 | Photo for later | Button | navega | → Photos to log / Save your plate and look at it later. / Save a photo to |
| 0 | Saved meals | Button | navega | → Saved meals / Tap “Log” and all its foods are added to Lunch. / You have no saved meals yet. On Today, tap the bookmark of a meal to save it. |
| 0 | Copy from another day | Button | navega | → Copy Lunch / Pick the day to copy from. It’s added to Today, with the same portions. / There are no other days with Lunch yet. |
| 0 | Create food | Button | navega | → Create food / Name / e.g. Strawberry yogurt |
| 0 | Create recipe | Button | navega | → Create recipe / Recipe name / e.g. Mom’s rice and beans |
| 0 | Recent | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura add-18-sincambio.png) |
| 0 | Favorites | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura add-19-sincambio.png) |
| 0 | Mine | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura add-20-sincambio.png) |
| 1 | La bandera (rice, beans and chicken): White rice (cooked with oil), Stewed red beans, Stew | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 1 | Sancocho with rice and avocado: Sancocho (meat and root vegetable stew), White rice (cooke | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 1 | Fried egg. 1 egg (46 g) · Come Feliz. 90 kcal | Button | navega | → Illustrative picture. The portion and the nutrition values are those of your log. / CHECK THE SERVING / See source |
| 1 | White rice (cooked with oil). 1 cup (158 g) · Come Feliz. 229 kcal | Button | navega | → Illustrative picture. The portion and the nutrition values are those of your log. / CHECK THE SERVING / See source |

### chat

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 2 elementos · 1 páginas · COACH · MESSAGES / Chat unavailable / Chat with your coach is not available in this version of Come Feliz. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Back to Services | Button | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura chat-2-navega.png) |

### checkin

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 31 elementos · 5 páginas · WEEKLY CHECK-IN / How did this week go? / Week of Monday, December 7. Marcos Feliz reads it and replies in the chat. |
| 0 | Your day | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Log food | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Train | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Macros | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Plans | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Coach | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Progress | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Settings | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Macros | View | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Exercises | View | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Log | View | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Plans | View | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Coach | View | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | More options | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 1 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 1 | Home | Button | navega | → Your day / Your meals, water and daily log. / Log food |
| 1 | Home | Button | nota | Atrás sacó de la app |
| 1 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 1 | Back | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 1 | 1 | Button | cambia en la pantalla | +[Very hard] −[Okay] |
| 1 | 2 | Button | cambia en la pantalla | +[Hard] −[Very hard] |
| 1 | 3 | Button | cambia en la pantalla | +[Okay] −[Hard] |
| 1 | 4 | Button | cambia en la pantalla | +[Good] −[Okay] |
| 1 | 5 | Button | cambia en la pantalla | +[Very good] −[Good] |
| 1 | Share my weight: 171.4 lb | Switch | interruptor | checked false→true (restaurado) |
| 1 | What was hardest | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 2 | What went well | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 2 | My question for the coach | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 3 | Waist (in) | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 3 | Hip (in) | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 3 | Take photo | Button | diálogo | abre diálogo: « / OK» → cerrado con OK |
| 3 | Choose from gallery | Button | SALE DE LA APP |  · This app can only access the photos you select / Photos / Albums (captura checkin-31-fuera.png) |

### coach-send_kind_week

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 22 elementos · 3 páginas · Review before sending / Hello / Today |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → Your day / Your meals, water and daily log. / Log food |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Hello | Button | navega | → Review before sending / Hello / Today |

> Nota del coordinador: se quitaron del repositorio las capturas de Chrome y Gmail (c20_support, privacy, terms, fooddata, deleteaccount, coach-messages, diag-report), según la regla de no subir capturas de Chrome. Mostraban solo las pantallas de bienvenida de esas apps. También se tachó la dirección de correo de soporte.
