# QA 52 · Agente F: cada clic · candidata-20

Emulador propio `emulator-5564` (AVD qa52_F, API 33). APK `qa-c20.apk` (com.marcosfeliz.comefeliz.qa), instalada solo ahí. Usé solo datos inventados: perfil «Prueba», arroz y huevo, peso 171.4 lb, «Rutina Prueba» y el reto de ejemplo, día 1. No se envió, publicó ni compró nada. Fuera de la app no hice capturas: solo anoto a qué app sale.

**Alcance [c20]: 67 pantallas, 979 clics** (más 55 notas). Script: `../assets/ui/qa/encargo-52/clics-c20/clics.js` (datos en `c20-clics.jsonl`). Sale de la versión de la c19 con tres cambios:
- Espera a que la pantalla pedida esté pintada antes de leer el árbol. Esto corrige la carrera que en la c19 mezclaba elementos del Inicio en training y checkin.
- Marca como «volcado fallido» cuando uiautomator no puede leer la pantalla.
- No hace capturas fuera de la app.

Las 7 pantallas barridas solo en la c19 (today, log, plans, coach, progress, add y chat) **no** se repitieron; ver `QA_52_CLICS.md`. De `routine-edit` con la rutina existente se cortó el barrido a la mitad, porque el resto eran las mismas 86 filas del catálogo, ya probadas en `routine-edit` nueva.

## Clics muertos o que sacan de la app (primero lo más grave)

| Gravedad | Pantalla → elemento | Qué pasa [c20] | Verificado |
|---|---|---|---|
| **Media** | Guía (reto de ejemplo) → «See how to do it: Squat / Glute bridge / …» | Abre una pantalla que dice **«This exercise is not on the list.»** con un botón «Open the Glute bridge page», que sí abre la ficha. El mensaje es falso y obliga a dar un paso de más. (`c20m-guide-exercise.jpg`) | a mano |
| **Media (accesibilidad)** | Guía → «Set 1/2/3 of …», «Woman/Marcos»; Weekly review → días; Reminders → días; Workout map → All/Weights/Front; Profile/Macros → Female/Male, unidades, objetivo… | El toque **funciona**: el chip o la serie se marca a la vista. Pero el árbol de accesibilidad no expone `selected`/`checked`, así que un lector de pantalla no sabe qué está elegido. Son la mayoría de los 80 «sin cambio» del script. Ojo: las pestañas de Add (Recent/Favorites/Mine) ya lo exponen. (`guide-24-sincambio.jpg`, `weekly-review-8-sincambio.jpg`, `workout-map-7-sincambio.jpg`) | capturas |
| Baja (accesibilidad) | Ajustes, Coach-send, Consistency: interruptores | Cada fila con interruptor tiene además un **Switch interno sin etiqueta**, que se anuncia dos veces o sin nombre. | árbol |
| Baja | Ajustes → «Dark mode» y «Reduce motion» | Interruptores con `enabled=false`: no responden. Parece que el modo oscuro se maneja con Apariencia (System/Light/Dark), pero el interruptor muerto confunde. | árbol |
| Info | Ajustes → Support, Privacy policy, Terms of use, Food data sources, How to delete my account · Privacy info → Full privacy policy, Food data sources · Premium → Terms, Privacy | Sale a **Chrome** (com.android.chrome), como se pedía. | script + a mano |
| Info | Coach → Messages · Meal → «Send this menu on WhatsApp» | Sale a **Chrome** con `wa.me` porque el emulador no tiene WhatsApp; en el teléfono abriría WhatsApp. No se envió nada. | a mano / script |
| Info | Diagnóstico → «Run checks» → «Send report to Marcos» | Sale a **Gmail** con un borrador al correo de Marcos. El cuerpo solo lleva versión, Android, schema, hora y 9 chequeos «Passed»: **sin datos personales**. No se envió. | a mano |
| Info | Diagnóstico → «Open test PDF (QA)» | Sale al visor de PDF de Google (com.google.android.apps.docs). | script |
| Info | Checkin, Pending photos, Progress photos → galería · Ajustes → «Restore device backup» · Share → «Share» | Salen al selector de fotos del sistema, al selector de archivos y a la hoja de compartir de Android. Lo esperado. | script |
| Info | Scan / Reminders → «Open settings» · Fasting → «Start fasting now» | Ajustes de la app en Android y diálogo de permiso del sistema (la QA bloquea cámara y notificaciones). Atrás vuelve. | script |
| Info | Checkin → «Take photo» · Progress photos → «Take photo» | Aviso «No camera permission…»: la cámara está bloqueada a propósito en la QA. | a mano |

**No hay ningún «no hace nada» real.** Los demás «sin cambio» los revisé a mano o por captura y son normales:
- Chip o pestaña ya seleccionados: Cut, 8 weeks, Lunch, Snacks en el alimento, Search en la biblioteca, «Sets by date», «Mine», «All types», «Spread out»…
- La pestaña inferior de la pantalla actual.
- «Save» con el peso sin cambiar.
- «Recalculate from my profile» con la meta ya calculada.
- «What you need» (Plans) se despliega bien al repetirlo a mano (`c20m-whatyouneed.jpg`).
- Las comidas del alimento: Breakfast→Snacks cambia «Add to …».

## Callejones sin salida
Ninguno real. Los 9 que marcó el script son Workout map: al tocar un músculo se elige y la pantalla baja a la lista; el botón Atrás sigue arriba. Los otros dos son «Open settings» (Scan y Reminders), que es una pantalla de Android de la que Atrás vuelve.

## Otras comprobaciones [c20]
- **Enlace inexistente.** `am start -a android.intent.action.VIEW -d "comefeliz-qa:///no-existe"` muestra «Not available» con **Back** e **Go to Home**, y los dos funcionan. Sin `-a VIEW` Android abre el Inicio y no le pasa el enlace a la app: no es fallo de la app.
- **Botones que envían o borran: abren confirmación y se cancelaron.**
  - Checkin → «Send to Marcos Feliz» abre otro paso con «Send to Marcos Feliz / Cancel» y un aviso de cifrado.
  - Saved meals → «Delete My Breakfast»: «Delete “My Breakfast”? …» con Cancel/Delete.
  - Routines → «Delete the routine»: Cancel/Delete.
  - Guía → «Remove the example»: confirmación.
  - Todos se cancelaron; la comida guardada y la rutina siguen ahí.
- **Borrar todos mis datos:** en el informe anterior cancelar no borraba nada y confirmar con DELETE dejaba la app como nueva. Esta vez el script no lo tocó (está en la lista de «a mano»).
- **Volcados fallidos:** la Guía, con el vídeo de demostración en marcha, hace que uiautomator falle a ratos («could not get idle state»). El script reintenta.
- Sin parámetros, `compare` y `exercise?id=ab-wheel-rollout` dicen «This food is no longer available» y «This exercise is not on the list». `exercises` dice que la biblioteca no está disponible en esta versión. Lo esperado.

## Capturas (reducidas, 270×600)
Carpeta `../assets/ui/qa/encargo-52/clics-c20/`: `c20m-guide-exercise.jpg`, `c20m-whatyouneed.jpg`, `c20m-deletemeal.jpg`, `guide-24-sincambio.jpg`, `weekly-review-8-sincambio.jpg`, `workout-map-7-sincambio.jpg`.

## Tabla completa [c20] (pantalla → elemento → resultado)
Columnas: página de scroll · etiqueta del dump · clase · resultado · detalle. «sin cambio» en un chip casi siempre significa «se marcó, pero sin estado de accesibilidad» (ver arriba).
Totales por resultado: deshabilitado 15 · navega 499 · nota 55 · SIN CAMBIO 80 · cambia en la pantalla 202 · interruptor 64 · campo de texto 58 · diálogo 14 · SALE DE LA APP 16 · no localizado 20 · CALLEJÓN 9 · a mano 2


### inicio

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 15 elementos · 2 páginas · What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | , COME FELIZ | ViewGroup | deshabilitado | enabled=false en el árbol (no responde por diseño) |
| 0 | Your day | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Log food | Button | navega | → Search food / Search food / Scan barcode |
| 0 | Train | Button | navega | → Training / Pick a routine, find an exercise, or start with the muscle you want to train. / Routines |
| 0 | Macros | Button | navega | → MACROS / Clear guidance, at your pace / What is this? |
| 0 | Plans | Button | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura inicio-6-navega.png) |
| 0 | Coach | Button | navega | → Support at your pace. / Marcos Feliz and Génesis Vargas / MF |
| 0 | Macros | View | navega | → MACROS / Clear guidance, at your pace / What is this? |
| 0 | Exercises | View | navega | → Training / Pick a routine, find an exercise, or start with the muscle you want to train. / Routines |
| 0 | Log | View | navega | → Search food / Search food / Scan barcode |
| 0 | Plans | View | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura inicio-11-navega.png) |
| 0 | Coach | View | navega | → Support at your pace. / Marcos Feliz and Génesis Vargas / MF |
| 0 | More options | Button | navega | → Progress / Settings |
| 1 | Progress | Button | navega | → Progress / Every step counts. / Illustrative scene |
| 1 | Settings | Button | navega | → Settings / Your experience, under your control. / Profile |

### training

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 16 elementos · 1 páginas · Training / Pick a routine, find an exercise, or start with the muscle you want to train. / Routines |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | Routines | Button | navega | → YOUR TRAINING / My routines / Save your routines: exercises with sets and reps or time. They are kept on this phone only. |
| 0 | Explore | Button | navega | → Exercise library / Explore Come Feliz movements. / Favorites |
| 0 | Body map | Button | navega | → Select an area on the image or in the list. / Filter by type / All |
| 0 | Create routine | Button | navega | → YOUR TRAINING / New routine / Routine name |
| 0 | Log workout | Button | navega | → Log workout / Choose the exercise you want to log. / Favorites |
| 0 | My records | Button | navega | → Workout history / Sets on this phone that are not in your profile (logged before profiles existed, or under another account or identity on this phone) are kept. |
| 0 | Schedule | Button | navega | → Workout schedule / Assign a routine to a day. Set logs stay separate from your schedule. / Previous week |
| 0 | Progress | Button | navega | → Progress / Every step counts. / Illustrative scene |
| 0 | Tools | Button | navega | → Training tools / Review sets and compare sessions for the same exercise. / Compare sessions |
| 0 | Macros | View | navega | → MACROS / Clear guidance, at your pace / What is this? |
| 0 | Exercises | View | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura training-12-sincambio.png) |
| 0 | Log | View | navega | → Search food / Search food / Scan barcode |
| 0 | Plans | View | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura training-14-navega.png) |
| 0 | Coach | View | navega | → Support at your pace. / Marcos Feliz and Génesis Vargas / MF |
| 0 | More options | Button | navega | → Progress / Settings |

### checkin

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 18 elementos · 4 páginas · WEEKLY CHECK-IN / How did this week go? / Week of Monday, December 7. Marcos Feliz reads it and replies in the chat. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Back | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Back | Button | nota | Atrás sacó de la app |
| 0 | 1 | Button | cambia en la pantalla | +[Very hard] −[Okay] |
| 0 | 2 | Button | cambia en la pantalla | +[Hard] −[Very hard] |
| 0 | 3 | Button | cambia en la pantalla | +[Okay] −[Hard] |
| 0 | 4 | Button | cambia en la pantalla | +[Good] −[Okay] |
| 0 | 5 | Button | cambia en la pantalla | +[Very good] −[Good] |
| 0 | Share my weight: 171.4 lb | Switch | interruptor | checked false→true (restaurado) |
| 0 | What was hardest | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 1 | What went well | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 1 | My question for the coach | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 1 | Waist (in) | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 2 | Hip (in) | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 2 | Take photo | Button | diálogo | abre diálogo: « / OK» → cerrado con OK |
| 2 | Choose from gallery | Button | SALE DE LA APP | com.google.android.providers.media.module |
| 2 | Send to Marcos Feliz | Button | cambia en la pantalla | +[ ; It goes encrypted through the chat: you and both coaches on the team (Marcos Feliz and Génesis Vargas) can read it, so either of them can support you.] −[Send to Marcos Feliz ; ] |

### coach-send_kind_week

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 22 elementos · 3 páginas · Review before sending / Hello / Today |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Hello | Button | navega | → Review before sending / Hello / Today |
| 0 | Today | Button | cambia en la pantalla | +[Preview:  Prueba’s summary for today (12/8) Calories: 319 kcal (goal 2,080) Protein: 10 g ·  Carbs: 45 g ·  Fat: 11 g Days logged: 1/1 Water: 0 LSent from Come Feliz ; Prueba’s summary for today (12/8] −[Preview:  Prue |
| 0 | 7 days | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura coach-send_kind_week-6-sincambio.png) |
| 0 | Your name | Switch | interruptor | checked true→false (restaurado) |
| 0 | (sin etiqueta Switch @545,605) | Switch | interruptor | checked true→false (restaurado) |
| 0 | The dates | Switch | interruptor | checked true→false (restaurado) |
| 0 | (sin etiqueta Switch @545,716) | Switch | interruptor | checked true→false (restaurado) |
| 0 | Calories and macros | Switch | interruptor | checked true→false (restaurado) |
| 0 | (sin etiqueta Switch @545,827) | Switch | interruptor | checked true→false (restaurado) |
| 0 | Days logged | Switch | interruptor | checked true→false (restaurado) |
| 0 | (sin etiqueta Switch @545,938) | Switch | interruptor | checked true→false (restaurado) |
| 0 | Water | Switch | interruptor | checked true→false (restaurado) |
| 0 | (sin etiqueta Switch @545,1049) | Switch | interruptor | checked true→false (restaurado) |
| 0 | Weight | Switch | interruptor | checked false→true (restaurado) |
| 0 | (sin etiqueta Switch @545,1172) | Switch | interruptor | checked false→true (restaurado) |
| 1 | (sin etiqueta Switch @545,258) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 1 | (sin etiqueta Switch @545,381) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 2 | See plans | Button | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura coach-send_kind_week-21-navega.png) |
| 2 | Cancel | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |

### coach-send_kind_today

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 23 elementos · 3 páginas · Review before sending / Hello / Today |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Hello | Button | navega | → Review before sending / Hello / Today |
| 0 | Today | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura coach-send_kind_today-5-sincambio.png) |
| 0 | 7 days | Button | cambia en la pantalla | +[Preview:  Prueba’s summary (12/2 – 12/8) Average calories: 319 kcal (goal 2,080) Protein: 10 g ·  Carbs: 45 g ·  Fat: 11 g Days logged: 1/7 Water: 0 LSent from Come Feliz ; Prueba’s summary (12/2 – 12] −[Preview:  Prue |
| 0 | Your name | Switch | interruptor | checked true→false (restaurado) |
| 0 | (sin etiqueta Switch @545,605) | Switch | interruptor | checked true→false (restaurado) |
| 0 | The dates | Switch | interruptor | checked true→false (restaurado) |
| 0 | (sin etiqueta Switch @545,716) | Switch | interruptor | checked true→false (restaurado) |
| 0 | Calories and macros | Switch | interruptor | checked true→false (restaurado) |
| 0 | (sin etiqueta Switch @545,827) | Switch | interruptor | checked true→false (restaurado) |
| 0 | Days logged | Switch | interruptor | checked true→false (restaurado) |
| 0 | (sin etiqueta Switch @545,938) | Switch | interruptor | checked true→false (restaurado) |
| 0 | Water | Switch | interruptor | checked true→false (restaurado) |
| 0 | (sin etiqueta Switch @545,1049) | Switch | interruptor | checked true→false (restaurado) |
| 0 | Weight | Switch | interruptor | checked false→true (restaurado) |
| 0 | (sin etiqueta Switch @545,1172) | Switch | interruptor | checked false→true (restaurado) |
| 1 | (sin etiqueta Switch @545,168) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 1 | (sin etiqueta Switch @545,265) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 1 | (sin etiqueta Switch @545,388) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 2 | See plans | Button | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura coach-send_kind_today-22-navega.png) |
| 2 | Cancel | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |

### coach-send_kind_hello

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 8 elementos · 2 páginas · Review before sending / Hello / Today |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Hello | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura coach-send_kind_hello-4-sincambio.png) |
| 0 | Today | Button | navega | → Review before sending / Hello / Today |
| 0 | 7 days | Button | navega | → Review before sending / Hello / Today |
| 0 | Cancel | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Cancel | Button | nota | Atrás sacó de la app |
| 1 | See plans | Button | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura coach-send_kind_hello-8-navega.png) |

### compare

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 3 elementos · 1 páginas · This food is no longer available. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |

### consistency

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 7 elementos · 4 páginas · Your consistency / What you do every day, from what you log. / 1 |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 1 | What does each one count? | Button | navega | → Last 7 days / Dec 2 – Dec 8 / Wed |
| 2 | Show badges | Switch | navega | → Last 7 days / Dec 2 – Dec 8 / Wed |
| 2 | (sin etiqueta Switch @545,1572) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 3 | (sin etiqueta Switch @545,1341) | Switch | cambia en la pantalla | +[3 days in a row logging. Log something 3 days in a row. 1 of 3 so far ; 3 days in a row logging ; Log something 3 days in a row ; Your first complete day. Mark a day as complete. 0 of 1 so far] −[Show badges ; They rew |

### copy-meal_meal_breakfast

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 3 elementos · 1 páginas · Copy Breakfast / Pick the day to copy from. It’s added to Today, with the same portions. / There are no other days with Breakfast yet. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |

### custom-food

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 13 elementos · 2 páginas · Create food / Name / e.g. Strawberry yogurt |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Name | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Brand (optional) | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Barcode (optional) | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Serving | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Grams (or ml) per serving, g | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Calories, kcal | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 1 | Protein, g | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 1 | Carbs, g | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 1 | Fat, g | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 1 | Save | Button | cambia en la pantalla | +[Required ; Check this value] −[] |

### diagnostics

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 5 elementos · 1 páginas · Technical diagnostics / Runs transaction, deletion, clean-up and migration checks in a temporary file, and checks, without changing anything, that this phone’s  |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Run checks | Button | cambia en la pantalla | +[Database ; Passed: Database update ; A new database updates to the current version. ; Passed: Failed update] −[Open test PDF (QA) ;  ; Come Feliz 1.0.0 · android 33 · schema 11 · 2026-12-08T16:43:28.823Z] |
| 0 | Open test PDF (QA) | Button | SALE DE LA APP | com.google.android.apps.docs |

### exercise_id_ab-wheel-rollout

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 2 elementos · 1 páginas · This exercise is not on the list. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |

### exercises

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 2 elementos · 1 páginas · TRAINING / Exercise library / The exercise library is not available in this version of the app. |
| 0 | Come Feliz | View | deshabilitado | enabled=false en el árbol (no responde por diseño) |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |

### export-data

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 7 elementos · 1 páginas · Export my data / Files you keep: your diary, weight, measurements and sets as CSV (they open in Excel or Google Sheets), and all your progress photos. All free, |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Food diary (CSV), What you logged, with portions, calories and macros | Button | diálogo | abre diálogo: «The file will have the food diary stored on this phone (from every profile that used it): personal data, what was eaten and when. Share it only with people you choose. / CANCEL / EXPORT» → cerrado con Canc |
| 0 | Weight (CSV), Every weigh-in, in kg and lb | Button | diálogo | abre diálogo: «The file will have every weigh-in stored on this phone: personal data. Share it only with people you choose. / CANCEL / EXPORT» → cerrado con Cancelar (CANCEL) |
| 0 | Measurements (CSV), Waist, hip and the rest, in cm and inches | Button | diálogo | abre diálogo: «The file will have every body measurement stored on this phone: personal data. Share it only with people you choose. / CANCEL / EXPORT» → cerrado con Cancelar (CANCEL) |
| 0 | Workout sets (CSV), The sets of the profile you use, with weight and reps | Button | diálogo | abre diálogo: «The file will have the workout sets of the profile you use on this phone. Share it only with people you choose. / CANCEL / EXPORT» → cerrado con Cancelar (CANCEL) |

### fasting

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 9 elementos · 2 páginas · FULL VIEW / Fasting / A timer for your fasting window. It only counts time: your calories don’t change. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Got it | Button | cambia en la pantalla | +[Start it when you finish your last meal. We’ll let you know when it ends if you allow notifications. ; Fasting doesn’t change your calorie or macro goals. ; Your latest fasts ; Your finished fasts wil] −[Before you sta |
| 0 | 14:10 | Button | cambia en la pantalla | +[14 hours without eating and 10 to eat. You can drink water.] −[16 hours without eating and 8 to eat. You can drink water.] |
| 0 | 16:8 | Button | cambia en la pantalla | +[16 hours without eating and 8 to eat. You can drink water.] −[14 hours without eating and 10 to eat. You can drink water.] |
| 0 | 18:6 | Button | cambia en la pantalla | +[18 hours without eating and 6 to eat. You can drink water.] −[16 hours without eating and 8 to eat. You can drink water.] |
| 0 | Other hours | Button | cambia en la pantalla | +[One hour less of fasting ;  ; One hour more of fasting ; ] −[] |
| 0 | Start fasting now | Button | SALE DE LA APP | com.google.android.permissioncontroller |

### guide

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 40 elementos · 11 páginas · 28-DAY CHALLENGE · CUT / Day 1 of 28 / Tuesday, December 8 |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Previous day | Button | deshabilitado | enabled=false en el árbol (no responde por diseño) |
| 0 | Next day | Button | navega | → 28-DAY CHALLENGE · CUT / Day 2 of 28 / Wednesday, December 9 |
| 1 | Show calories and macros | Switch | interruptor | checked true→false (restaurado) |
| 1 | I ate it: Breakfast | Button | navega | → of 28 / Meals: 0 of 4 / Workout: 2 of 12 sets |
| 2 | I ate it: Lunch | Button | cambia en la pantalla | +[How much did you eat? ; Portion times 0.5 ; ½ ; Portion times 0.75] −[I ate it: Lunch ; 178 kcal · P 18 g · C 27 g · F 1 g ; I ate it: Snack ; ] |
| 2 | I ate it: Snack | Button | cambia en la pantalla | +[How much did you eat? ; Portion times 0.5 ; ½ ; Portion times 0.75] −[I ate it: Snack ;  ; DINNER] |
| 3 | I ate it: Dinner | Button | navega | → SNACK / Plain Greek yogurt (nonfat) · 170 g / Apple · 150 g |
| 3 | Marcos | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura guide-10-sincambio.png) |
| 3 | Woman | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura guide-11-sincambio.png) |
| 4 |  | ViewGroup | cambia en la pantalla | +[Pause the demo: Squat ;  ; Pause ; Watch from the start: Squat] −[ ; Watch the demo: Squat ; Watch the demo] |
| 4 | Watch the demo: Squat | Button | cambia en la pantalla | +[Pause the demo: Squat ;  ; Pause ; Watch from the start: Squat] −[ ; Watch the demo: Squat ; Watch the demo] |
| 5 | See how to do it: Squat | Button | navega | → This exercise is not on the list. / Open the Squat page |
| 5 | Set 1 of Squat | Button | cambia en la pantalla | +[] −[] |
| 5 | Set 2 of Squat | Button | cambia en la pantalla | +[] −[] |
| 5 | Set 3 of Squat | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura guide-17-sincambio.png) |
| 5 | Log weight and reps for Squat | Button | navega | → LEGS / Squat / Difficulty: Beginner |
| 5 |  | ViewGroup | cambia en la pantalla | +[] −[] |
| 6 | Watch the demo: Glute bridge | Button | cambia en la pantalla | +[Pause the demo: Glute bridge ;  ; Pause ; Watch from the start: Glute bridge] −[ ; Watch the demo: Glute bridge ; Watch the demo] |
| 6 | See how to do it: Glute bridge | Button | navega | → This exercise is not on the list. / Open the Glute bridge page |
| 6 | Log weight and reps for Glute bridge | Button | navega | → GLUTES / Glute bridge / Difficulty: Beginner |
| 7 | (sin etiqueta ViewGroup @76,0) | ViewGroup | no localizado | no se pudo volver a encontrar en el árbol |
| 7 | Set 1 of Glute bridge | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura guide-24-sincambio.png) |
| 7 | Set 2 of Glute bridge | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura guide-25-sincambio.png) |
| 7 | Set 3 of Glute bridge | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura guide-26-sincambio.png) |
| 7 | Watch the demo: Lunge | Button | cambia en la pantalla | +[ ;  ; On to the next set! ; Pause the demo: Lunge] −[Watch the demo: Lunge ; Take a long step forward and lower until both knees are close to a right angle. Push back with the front foot and switch legs.] |
| 8 | See how to do it: Lunge | Button | navega | → This exercise is not on the list. / Open the Lunge page |
| 8 | Set 1 of Lunge | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura guide-29-sincambio.png) |
| 8 | Set 2 of Lunge | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura guide-30-sincambio.png) |
| 8 | Set 3 of Lunge | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura guide-31-sincambio.png) |
| 8 | Log weight and reps for Lunge | Button | navega | → LEGS / Lunge / Difficulty: Beginner |
| 9 | Watch the demo: Plank | Button | cambia en la pantalla | +[Pause the demo: Plank ;  ; Pause ; Watch from the start: Plank] −[ ; Watch the demo: Plank ; Watch the demo] |
| 9 | See how to do it: Plank | Button | navega | → This exercise is not on the list. / Open the Plank page |
| 9 | Set 1 of Plank | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura guide-35-sincambio.png) |
| 9 | Set 2 of Plank | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura guide-36-sincambio.png) |
| 9 | Set 3 of Plank | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura guide-37-sincambio.png) |
| 9 | Log time for Plank | Button | navega | → CORE / Plank / Difficulty: Beginner |
| 10 | , Mark the day as done | Button | cambia en la pantalla | +[, Day done · Unmark ;  ; Day done · Unmark] −[, Mark the day as done ;  ; Mark the day as done] |
| 10 | , Remove the example | Button | diálogo | abre diálogo: «What you marked in the challenge is deleted. What you logged in your diary stays. / CANCEL / REMOVE THE EXAMPLE» → cerrado con Cancelar (CANCEL) |

### habits

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 11 elementos · 2 páginas · YOUR DAY / Daily habits / Pick a few habits and tick the ones you did today. A day without a tick is fine: tomorrow you go on. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | I ate vegetables | Button | cambia en la pantalla | +[0 days of the last 7 ; Delete I ate vegetables ;  ; Your own habit] −[You have no habits yet. Pick one below to start.] |
| 0 | I drank enough water | Button | cambia en la pantalla | +[Delete I drank enough water] −[] |
| 0 | No soda | Button | cambia en la pantalla | +[Delete No soda] −[Your habits stay on this phone and in your backup. They are not sent to anyone.] |
| 0 | I walked 8,000 steps | Button | cambia en la pantalla | +[Delete I walked 8,000 steps] −[] |
| 0 | I slept what I need | Button | cambia en la pantalla | +[Delete I slept what I need] −[] |
| 1 | I had protein at every meal | Button | cambia en la pantalla | +[Delete I had protein at every meal] −[] |
| 1 | Your own habit | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 1 | Add my habit | Button | deshabilitado | enabled=false en el árbol (no responde por diseño) |

### intake

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 1 elementos · 1 páginas · Your questionnaire / For your personal plan. You and both coaches on the team (Marcos Feliz and Génesis Vargas) can read it, so either of them can support you.  |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |

### key-check

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 3 elementos · 1 páginas ·  |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |

### meal_meal_breakfast

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 9 elementos · 4 páginas · YOUR PLATE / Breakfast / Tuesday, December 8 |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 1 | Fried egg, 1 egg: 90 kcal and 6 grams of protein | Button | navega | → Illustrative picture. The portion and the nutrition values are those of your log. / WHAT YOU LOGGED / See source |
| 1 | Split your protein by meal | Button | navega | → FULL VIEW / Protein per meal / Split your daily protein the way you like. We give ideas; you decide. |
| 2 | Add to Breakfast | Button | navega | → Search: rice, plantain… / LOG FOOD / Add to Breakfast |
| 2 | Save meal | Button | navega | → Save meal / Name / My Breakfast |
| 2 | Copy from another day | Button | navega | → Copy Breakfast / Pick the day to copy from. It’s added to Today, with the same portions. / There are no other days with Breakfast yet. |
| 2 | Send this menu on WhatsApp | Button | SALE DE LA APP | com.android.chrome |

### measurements

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 10 elementos · 2 páginas · Measurements / Measure in the morning, with the tape straight and not tight. Saved only on this phone (and in your backups). / To estimate it, log: waist, neck. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Waist, in | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Hip, in | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Chest, in | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Arm, in | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Thigh, in | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Neck, in | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Save | Button | deshabilitado | enabled=false en el árbol (no responde por diseño) |

### month

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 3 elementos · 1 páginas · DECEMBER 2026 / Your month / A summary of your month, with what you logged on this phone. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |

### my-foods

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 5 elementos · 2 páginas · My foods & recipes / Create food / Create recipe |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Create food | Button | navega | → Create food / Name / e.g. Strawberry yogurt |
| 0 | Create recipe | Button | navega | → Create recipe / Recipe name / e.g. Mom’s rice and beans |

### my-plan

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 3 elementos · 1 páginas · My plan / Your plan will show up here / You will see your coach’s plan here once the coach service is active. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |

### my-supplements

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 4 elementos · 1 páginas · My supplements / What you take, kept only on this phone. / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | General information. Consult your doctor. | Button | cambia en la pantalla | +[− ; General information, not medical advice. Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. Talk with your doctor before taking any supplement, espe] −[+] |
| 0 | See supplements | Button | navega | → Supplements / Ingredients, evidence and precautions. / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |
| 0 | Daily supplements reminder | Switch | cambia en la pantalla | +[Time ; 15 minutes earlier ;  ; 09:00] −[] |

### new-phone

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 5 elementos · 2 páginas · Before you change phones / Four steps to take what is yours. Each one says where it stands on this phone. / 1. Save a backup |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Go to Settings › Save device backup | Button | navega | → Settings / Your experience, under your control. / Profile |
| 1 | Link in Settings | Button | navega | → Settings / Your experience, under your control. / Profile |

### pending-photos

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 10 elementos · 2 páginas · Photos to log / Save your plate and look at it later. / Save a photo to |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Breakfast | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura pending-photos-4-sincambio.png) |
| 0 | Lunch | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura pending-photos-5-sincambio.png) |
| 0 | Dinner | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura pending-photos-6-sincambio.png) |
| 0 | Snacks | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura pending-photos-7-sincambio.png) |
| 0 | Take photo | Button | cambia en la pantalla | +[No camera permission ; The camera is blocked for Come Feliz. You can allow it in the phone’s settings or pick a photo from the gallery. ; Open phone settings ; ] −[Nothing pending ; You have no photos to log. ; AI ana |
| 0 | Choose from gallery | Button | SALE DE LA APP | com.google.android.providers.media.module |
| 1 | See privacy | Button | cambia en la pantalla | +[ ; The app keeps a new copy of the photo in its private folder on the phone. It isn’t in Come Feliz backups and isn’t sent to anyone, unless you choose to analyze it with AI.] −[] |

### photo_meal_breakfast

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 4 elementos · 1 páginas · AI photo / AI photo / Snap a photo and get calories and macros instantly. Advanced Macros includes 10 photos, and packs of 30 photos never expire. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | See plans | Button | navega | → Full version / Tools you buy once and keep. Plans with a coach are in Plans. / You have: Free · [texto «no disponible/próximamente»] (captura photo_meal_breakfast-4-navega.png) |

### plan-eligibility_product_guide

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 11 elementos · 3 páginas · Before you start / Answer before continuing. / Example questions: the final ones will be in the final version of the app. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Do you have, or have you had, an eating disorder such as anorexia, bulimia or binge eating | RadioButton | interruptor | checked false→true (restaurado) |
| 0 | Do you have, or have you had, an eating disorder such as anorexia, bulimia or binge eating | RadioButton | interruptor | checked false→true (restaurado) |
| 0 | Do you have kidney disease? Yes | RadioButton | interruptor | checked false→true (restaurado) |
| 0 | Do you have kidney disease? No | RadioButton | interruptor | checked false→true (restaurado) |
| 0 | Do you use insulin or another medicine to lower your blood sugar? Yes | RadioButton | interruptor | checked false→true (restaurado) |
| 0 | Do you use insulin or another medicine to lower your blood sugar? No | RadioButton | interruptor | checked false→true (restaurado) |
| 1 | Do you have heart disease, or have you been told not to exercise? Yes | RadioButton | interruptor | checked false→true (restaurado) |
| 1 | Do you have heart disease, or have you been told not to exercise? No | RadioButton | interruptor | checked false→true (restaurado) |
| 1 | I understand the guide is general guidance and doesn’t replace my doctor or a dietitian. | CheckBox | interruptor | checked false→true (restaurado) |
| 1 | Review my answers | Button | deshabilitado | enabled=false en el árbol (no responde por diseño) |

### plan-product_kind_guide

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 8 elementos · 3 páginas · CHALLENGES AND PLANS / 28-day challenge / Your meal guide and workout, day by day. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | Cut | RadioButton | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura plan-product_kind_guide-3-sincambio.png) |
| 0 | Bulk | RadioButton | interruptor | checked false→true (restaurado) |
| 0 | What you need | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura plan-product_kind_guide-5-sincambio.png) |
| 1 | Refunds | Button | cambia en la pantalla | +[Refunds are requested through the store where you paid (Apple or Google). The store decides whether it applies; the app does not refund money by itself. ; Marcos may also review your case and, if he f] −[Expected price |
| 1 | Check the requirements | Button | navega | → Before you start / Answer before continuing. / Example questions: the final ones will be in the final version of the app. |
| 2 | Restore purchases | Button | diálogo | abre diálogo: « / OK» → cerrado con OK |

### plan-product_kind_plan_weeks_8

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 9 elementos · 4 páginas · CHALLENGES AND PLANS / Personal plan / Made for you by Marcos. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | 4 weeks | RadioButton | interruptor | checked false→true (restaurado) |
| 0 | 8 weeks | RadioButton | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura plan-product_kind_plan_weeks_8-4-sincambio.png) |
| 0 | 12 weeks | RadioButton | interruptor | checked false→true (restaurado) |
| 2 | What you need | Button | cambia en la pantalla | +[Being 18 or older ; Answering the health questions before paying ; An Apple or Google account, once buying is available] −[You’ll see the price in the store before paying. ; Check the requirements] |
| 2 | Refunds | Button | cambia en la pantalla | +[Refunds are requested through the store where you paid (Apple or Google). The store decides whether it applies; the app does not refund money by itself. ; Marcos may also review your case and, if he f] −[Expected price |
| 2 | Check the requirements | Button | navega | → Before you start / Answer before continuing. / Example questions: the final ones will be in the final version of the app. |
| 3 | Restore purchases | Button | diálogo | abre diálogo: « / OK» → cerrado con OK |

### plate

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 9 elementos · 1 páginas · BUILD YOUR PLATE / Your Lunch plate / Breakfast |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Breakfast | Button | cambia en la pantalla | +[Your Breakfast plate] −[Your Lunch plate] · cabecera: BUILD YOUR PLATE / Your Breakfast plate / Breakfast |
| 0 | Lunch | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura plate-5-sincambio.png) |
| 0 | Dinner | Button | cambia en la pantalla | +[Your Dinner plate] −[Your Lunch plate] · cabecera: BUILD YOUR PLATE / Your Dinner plate / Breakfast |
| 0 | Snacks | Button | cambia en la pantalla | +[Your Snacks plate] −[Your Lunch plate] · cabecera: BUILD YOUR PLATE / Your Snacks plate / Breakfast |
| 0 | Add a food | Button | navega | → Search: rice, plantain… / BUILD YOUR PLATE / Add to the plate |
| 0 | Cancel | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |

### premium

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 7 elementos · 2 páginas · Full version / Tools you buy once and keep. Plans with a coach are in Plans. / You have: Free |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | See benefits | Button | cambia en la pantalla | +[10 AI photos included, they never expire ; See less ; ] −[See benefits ; Restore purchases ; ] |
| 0 | Restore purchases | Button | diálogo | abre diálogo: « / OK» → cerrado con OK |
| 1 | Terms of use | Button | SALE DE LA APP | com.android.chrome |
| 1 | Privacy policy | Button | SALE DE LA APP | com.android.chrome |

### progress-photos

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 5 elementos · 1 páginas · Progress photos / Your progress photos are private: they stay on this phone, are not sent to any server and are not in Come Feliz backups. They move to a new An |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Take photo | Button | diálogo | abre diálogo: « / OK» → cerrado con OK |
| 0 | From gallery | Button | SALE DE LA APP | com.google.android.providers.media.module |

### recipe

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 8 elementos · 2 páginas · Create recipe / Recipe name / e.g. Mom’s rice and beans |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Recipe name | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Number of servings | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Final cooked weight (optional), g | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 1 | Add ingredient | Button | navega | → Search: rice, plantain… / Add ingredient / Scan |
| 1 | Save | Button | deshabilitado | enabled=false en el árbol (no responde por diseño) |

### records-compare

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 3 elementos · 1 páginas · Compare records / Today's session against the previous one, exercise by exercise. / You have not logged any sets yet. Once you do, you can compare. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |

### records

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 7 elementos · 1 páginas · Workout history / Sets on this phone that are not in your profile (logged before profiles existed, or under another account or identity on this phone) are kept. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Sets by date | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura records-4-sincambio.png) |
| 0 | Muscles | Button | cambia en la pantalla | +[ ; No sets have identified muscles.] −[ ; No workouts on these dates.] |
| 0 | Records | Button | cambia en la pantalla | +[Compare sessions ;  ; My routines ; ] −[Log workout ;  ;  ; No workouts on these dates.] |
| 0 | Log workout | Button | navega | → YOUR BODY / Train / Tap a body area or search for an exercise. Every set you log stays on this phone. |

### routine-edit

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 86 elementos · 15 páginas · YOUR TRAINING / New routine / Routine name |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Routine name | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Search exercise to add | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Alternating heel taps, Core | Button | navega | → YOUR TRAINING / New routine / Routine name |
| 0 | Band pull-apart, Shoulders | Button | navega | → YOUR TRAINING / New routine / Routine name |
| 0 | Banded quadruped hip abduction, Glutes | Button | navega | → YOUR TRAINING / New routine / Routine name |
| 0 | Barbell back squat, Legs | Button | navega | → YOUR TRAINING / New routine / Routine name |
| 0 | Barbell bench press, Chest | Button | navega | → YOUR TRAINING / New routine / Routine name |
| 1 | Barbell bent-over row, Back | Button | cambia en la pantalla | +[Sets ; Reps ; Sets of Barbell bent-over row ; Reps of Barbell bent-over row] −[Barbell deadlift ; Full body ; Barbell front squat, Legs ; Barbell front squat] · cabecera: Sets / Reps / 3 |
| 1 | Barbell biceps curl, Arms | Button | cambia en la pantalla | +[Sets ; Reps ; Sets of Barbell biceps curl ; Reps of Barbell biceps curl] −[Barbell deadlift ; Full body ; Barbell front squat, Legs ; Barbell front squat] · cabecera: Sets / Reps / 3 |
| 1 | Barbell deadlift, Full body | Button | cambia en la pantalla | +[Sets ; Reps ; Sets of Barbell deadlift ; Reps of Barbell deadlift] −[Barbell deadlift ; Full body ; Barbell front squat, Legs ; Barbell front squat] · cabecera: Sets / Reps / 3 |
| 1 | Barbell front squat, Legs | Button | cambia en la pantalla | +[Sets ; Reps ; Sets of Barbell front squat ; Reps of Barbell front squat] −[Barbell deadlift ; Full body ; Barbell front squat, Legs ; Barbell front squat] · cabecera: Sets / Reps / 3 |
| 1 | Barbell hip thrust, Glutes | Button | cambia en la pantalla | +[Sets ; Reps ; Sets of Barbell hip thrust ; Reps of Barbell hip thrust] −[Barbell deadlift ; Full body ; Barbell front squat, Legs ; Barbell front squat] · cabecera: Sets / Reps / 3 |
| 2 | Barbell overhead press, Shoulders | Button | navega | → Band pull-apart / Shoulders / Banded quadruped hip abduction |
| 2 | Bench dips, Arms | Button | cambia en la pantalla | +[Band pull-apart, Shoulders ; Band pull-apart ; Banded quadruped hip abduction, Glutes ; Banded quadruped hip abduction] −[Bent-over barbell rear-delt row, Shoulders ; Bent-over barbell rear-delt row ; Bent-over dumbbel |
| 2 | Bent-knee side plank, Core | Button | navega | → Band pull-apart / Shoulders / Banded quadruped hip abduction |
| 2 | Bent-over barbell rear-delt row, Shoulders | Button | cambia en la pantalla | +[Band pull-apart, Shoulders ; Band pull-apart ; Banded quadruped hip abduction, Glutes ; Banded quadruped hip abduction] −[Bent-over barbell rear-delt row, Shoulders ; Bent-over barbell rear-delt row ; Bent-over dumbbel |
| 2 | Bodyweight side-lying hip abduction, Glutes | Button | cambia en la pantalla | +[Band pull-apart, Shoulders ; Banded quadruped hip abduction, Glutes ; Banded quadruped hip abduction ; Barbell back squat, Legs] −[Bent-over barbell rear-delt row, Shoulders ; Bent-over barbell rear-delt row ; Bent-ove |
| 3 | Bent-over dumbbell row, Back | Button | cambia en la pantalla | +[Barbell deadlift, Full body ; Barbell deadlift ; Barbell front squat, Legs ; Barbell front squat] −[Cable Pallof press ; Cable triceps kickback, Arms ; Cable triceps kickback ; Captain's chair knee raise, Core] · cabec |
| 3 | Bodyweight step-up, Legs | Button | cambia en la pantalla | +[Barbell deadlift, Full body ; Barbell deadlift ; Barbell front squat, Legs ; Barbell front squat] −[Cable Pallof press ; Cable triceps kickback, Arms ; Cable triceps kickback ; Captain's chair knee raise, Core] · cabec |
| 3 | Brisk walk, Full body | Button | cambia en la pantalla | +[Barbell biceps curl, Arms ; Barbell deadlift, Full body ; Barbell deadlift ; Barbell front squat, Legs] −[Cable Pallof press, Core ; Cable Pallof press ; Cable triceps kickback, Arms ; Cable triceps kickback] · cabecer |
| 3 | Cable Pallof press, Core | Button | cambia en la pantalla | +[Barbell deadlift, Full body ; Barbell deadlift ; Barbell front squat, Legs ; Barbell front squat] −[Cable Pallof press ; Cable triceps kickback, Arms ; Cable triceps kickback ; Captain's chair knee raise, Core] · cabec |
| 3 | Cable triceps kickback, Arms | Button | cambia en la pantalla | +[Barbell biceps curl, Arms ; Barbell deadlift, Full body ; Barbell deadlift ; Barbell front squat, Legs] −[Cable Pallof press ; Cable triceps kickback, Arms ; Cable triceps kickback ; Captain's chair knee raise, Core] · |
| 3 | Captain's chair knee raise, Core | Button | cambia en la pantalla | +[Barbell biceps curl, Arms ; Barbell deadlift, Full body ; Barbell deadlift ; Barbell front squat, Legs] −[Cable Pallof press, Core ; Cable Pallof press ; Cable triceps kickback, Arms ; Cable triceps kickback] · cabecer |
| 4 | Chest-supported machine row, Back | Button | cambia en la pantalla | +[Bent-knee side plank, Core ; Bent-knee side plank ; Bent-over barbell rear-delt row, Shoulders ; Bent-over barbell rear-delt row] −[Dead bug, Core ; Dead bug ; Doorway chest stretch, Stretches ; Doorway chest stretch]  |
| 4 | Chest-supported two-dumbbell row, Back | Button | cambia en la pantalla | +[Bent-knee side plank, Core ; Bent-knee side plank ; Bent-over barbell rear-delt row, Shoulders ; Bent-over barbell rear-delt row] −[Dead bug, Core ; Dead bug ; Doorway chest stretch, Stretches ; Doorway chest stretch]  |
| 4 | Close-grip barbell bench press, Arms | Button | navega | → Core / Bent-over barbell rear-delt row / Shoulders |
| 4 | Dead bug, Core | Button | cambia en la pantalla | +[Bent-knee side plank, Core ; Bent-knee side plank ; Bent-over barbell rear-delt row, Shoulders ; Bent-over barbell rear-delt row] −[Dead bug, Core ; Dead bug ; Doorway chest stretch, Stretches ; Doorway chest stretch]  |
| 4 | Dumbbell biceps curl, Arms | Button | navega | → Core / Bent-over barbell rear-delt row / Shoulders |
| 5 | Doorway chest stretch, Stretches | Button | navega | → Cable Pallof press / Core / Cable triceps kickback |
| 5 | Dumbbell concentration curl, Arms | Button | navega | → Cable Pallof press / Core / Cable triceps kickback |
| 5 | Dumbbell farmer carry, Full body | Button | navega | → Cable Pallof press / Core / Cable triceps kickback |
| 5 | Dumbbell floor press, Chest | Button | navega | → Cable Pallof press / Core / Cable triceps kickback |
| 5 | Dumbbell glute bridge, Glutes | Button | navega | → Cable Pallof press / Core / Cable triceps kickback |
| 5 | Dumbbell hammer curl, Arms | Button | navega | → Cable Pallof press / Core / Cable triceps kickback |
| 6 | Dumbbell lateral raise, Shoulders | Button | cambia en la pantalla | +[Close-grip barbell bench press, Arms ; Close-grip barbell bench press ; Dead bug, Core ; Dead bug] −[Dumbbell Romanian deadlift, Legs ; Dumbbell Romanian deadlift ; Legs ; Dumbbell shoulder press, Shoulders] · cabecera |
| 6 | Dumbbell overhead triceps extension, Arms | Button | cambia en la pantalla | +[Close-grip barbell bench press, Arms ; Close-grip barbell bench press ; Dead bug, Core ; Dead bug] −[Dumbbell reverse fly ; Dumbbell Romanian deadlift, Legs ; Dumbbell Romanian deadlift ; Legs] · cabecera: Close-grip b |
| 6 | Dumbbell reverse fly, Shoulders | Button | navega | → Close-grip barbell bench press / Arms / Dead bug |
| 6 | Dumbbell Romanian deadlift, Legs | Button | navega | → Arms / Dead bug / Core |
| 6 | Glute bridge, Glutes | Button | navega | → Close-grip barbell bench press / Arms / Dead bug |
| 7 | Dumbbell shoulder press, Shoulders | Button | navega | → Dumbbell floor press / Chest / Dumbbell glute bridge |
| 7 | Goblet squat, Legs | Button | navega | → Dumbbell floor press / Chest / Dumbbell glute bridge |
| 7 | Hack squat machine squat, Legs | Button | navega | → Dumbbell floor press / Chest / Dumbbell glute bridge |
| 7 | Half-kneeling hip flexor stretch, Stretches | Button | navega | → Dumbbell floor press / Chest / Dumbbell glute bridge |
| 7 | Incline push-up, Chest | Button | cambia en la pantalla | +[Dumbbell floor press, Chest ; Dumbbell floor press ; Dumbbell glute bridge, Glutes ; Dumbbell glute bridge] −[Stretches ; Incline push-up, Chest ; Incline push-up ; Indoor rowing machine, Full body] · cabecera: Dumbbel |
| 7 | Indoor rowing machine, Full body | Button | navega | → Dumbbell floor press / Chest / Dumbbell glute bridge |
| 8 | Jumping jacks, Full body | Button | cambia en la pantalla | +[Dumbbell reverse fly, Shoulders ; Dumbbell reverse fly ; Shoulders ; Dumbbell Romanian deadlift, Legs] −[Lateral steps with an above-knee miniband, Glutes ; Lateral steps with an above-knee miniband ; Leg extension, Le |
| 8 | Kneeling barbell rollout, Core | Button | cambia en la pantalla | +[Dumbbell reverse fly, Shoulders ; Dumbbell reverse fly ; Shoulders ; Dumbbell Romanian deadlift, Legs] −[Lateral steps with an above-knee miniband, Glutes ; Lateral steps with an above-knee miniband ; Leg extension, Le |
| 8 | Lateral squat walk, Glutes | Button | cambia en la pantalla | +[Dumbbell reverse fly, Shoulders ; Dumbbell reverse fly ; Shoulders ; Dumbbell Romanian deadlift, Legs] −[Lateral steps with an above-knee miniband, Glutes ; Lateral steps with an above-knee miniband ; Leg extension, Le |
| 8 | Lateral steps with an above-knee miniband, Glutes | Button | cambia en la pantalla | +[Dumbbell reverse fly, Shoulders ; Dumbbell reverse fly ; Dumbbell Romanian deadlift, Legs ; Dumbbell Romanian deadlift] −[Lateral squat walk ; Lateral steps with an above-knee miniband, Glutes ; Lateral steps with an a |
| 8 | Leg extension, Legs | Button | cambia en la pantalla | +[Dumbbell reverse fly, Shoulders ; Dumbbell reverse fly ; Dumbbell Romanian deadlift, Legs ; Dumbbell Romanian deadlift] −[Lateral squat walk ; Lateral steps with an above-knee miniband, Glutes ; Lateral steps with an a |
| 8 | Leg press, Legs | Button | cambia en la pantalla | +[Hack squat machine squat, Legs ; Half-kneeling hip flexor stretch, Stretches ; Half-kneeling hip flexor stretch ; Stretches] −[Machine biceps curl, Arms ; Machine biceps curl ; Machine chest fly, Chest ; Machine chest  |
| 9 | Low cable biceps curl, Arms | Button | cambia en la pantalla | +[Hack squat machine squat, Legs ; Half-kneeling hip flexor stretch, Stretches ; Half-kneeling hip flexor stretch ; Stretches] −[Machine biceps curl, Arms ; Machine biceps curl ; Machine chest fly, Chest ; Machine chest  |
| 9 | Lunge, Legs | Button | cambia en la pantalla | +[Hack squat machine squat, Legs ; Half-kneeling hip flexor stretch, Stretches ; Half-kneeling hip flexor stretch ; Stretches] −[Machine biceps curl ; Machine chest fly, Chest ; Machine chest fly ; Machine chest press, C |
| 9 | Machine biceps curl, Arms | Button | cambia en la pantalla | +[Hack squat machine squat, Legs ; Half-kneeling hip flexor stretch, Stretches ; Half-kneeling hip flexor stretch ; Stretches] −[Machine biceps curl, Arms ; Machine biceps curl ; Machine chest fly, Chest ; Machine chest  |
| 9 | Machine chest fly, Chest | Button | cambia en la pantalla | +[Lateral squat walk, Glutes ; Lateral squat walk ; Lateral steps with an above-knee miniband, Glutes ; Lateral steps with an above-knee miniband] −[Machine hip extension ; Machine lat pulldown, Back ; Machine lat pulldo |
| 9 | Machine chest press, Chest | Button | cambia en la pantalla | +[Hack squat machine squat, Legs ; Half-kneeling hip flexor stretch, Stretches ; Half-kneeling hip flexor stretch ; Stretches] −[Machine biceps curl, Arms ; Machine biceps curl ; Machine chest fly, Chest ; Machine chest  |
| 10 | Machine crunch, Core | Button | cambia en la pantalla | +[Lateral squat walk, Glutes ; Lateral squat walk ; Lateral steps with an above-knee miniband, Glutes ; Lateral steps with an above-knee miniband] −[Machine hip extension ; Machine lat pulldown, Back ; Machine lat pulldo |
| 10 | Machine hip abduction, Glutes | Button | cambia en la pantalla | +[Lateral squat walk, Glutes ; Lateral squat walk ; Lateral steps with an above-knee miniband, Glutes ; Lateral steps with an above-knee miniband] −[Machine lat pulldown, Back ; Machine lat pulldown ; Machine shoulder pr |
| 10 | Machine hip extension, Glutes | Button | cambia en la pantalla | +[Lateral squat walk, Glutes ; Lateral squat walk ; Lateral steps with an above-knee miniband, Glutes ; Lateral steps with an above-knee miniband] −[Machine lat pulldown, Back ; Machine lat pulldown ; Machine shoulder pr |
| 10 | Machine lat pulldown, Back | Button | cambia en la pantalla | +[Lateral squat walk, Glutes ; Lateral squat walk ; Lateral steps with an above-knee miniband, Glutes ; Lateral steps with an above-knee miniband] −[Machine lat pulldown, Back ; Machine lat pulldown ; Machine shoulder pr |
| 10 | Machine torso rotation, Core | Button | navega | → Glutes / Lateral steps with an above-knee miniband / Glutes |
| 11 | Machine shoulder press, Shoulders | Button | cambia en la pantalla | +[Lunge, Legs ; Legs ; Machine biceps curl, Arms ; Machine biceps curl] −[One-arm cable lat pulldown, Back ; One-arm cable lat pulldown ; One-arm dumbbell row, Back ; One-arm dumbbell row] · cabecera: Legs / Machine bice |
| 11 | Machine triceps extension, Arms | Button | cambia en la pantalla | +[Lunge, Legs ; Lunge ; Legs ; Machine biceps curl, Arms] −[One-arm cable lat pulldown, Back ; One-arm cable lat pulldown ; One-arm dumbbell row, Back ; One-arm dumbbell row] · cabecera: Lunge / Legs / Machine biceps cur |
| 11 | Machine-assisted pull-up, Back | Button | cambia en la pantalla | +[Lunge, Legs ; Machine biceps curl, Arms ; Machine biceps curl ; Machine chest fly, Chest] −[One-arm cable lat pulldown ; One-arm dumbbell row, Back ; One-arm dumbbell row ; Plank, Core] · cabecera: Machine biceps curl  |
| 11 | One-arm cable lat pulldown, Back | Button | cambia en la pantalla | +[Lunge, Legs ; Legs ; Machine biceps curl, Arms ; Machine biceps curl] −[One-arm cable lat pulldown, Back ; One-arm cable lat pulldown ; One-arm dumbbell row, Back ; One-arm dumbbell row] · cabecera: Legs / Machine bice |
| 11 | One-arm dumbbell row, Back | Button | navega | → Machine hip extension / Glutes / Machine lat pulldown |
| 11 | Plank, Core | Button | cambia en la pantalla | +[Lunge, Legs ; Legs ; Machine biceps curl, Arms ; Machine biceps curl] −[One-arm cable lat pulldown, Back ; One-arm cable lat pulldown ; One-arm dumbbell row, Back ; One-arm dumbbell row] · cabecera: Legs / Machine bice |
| 12 | Plate-loaded machine lateral raise, Shoulders | Button | cambia en la pantalla | +[Machine hip extension, Glutes ; Machine hip extension ; Machine lat pulldown, Back ; Machine lat pulldown] −[Push-ups, Chest ; Push-ups ; Chest ; Quadruped hip extension, Glutes] · cabecera: Machine hip extension / Glu |
| 12 | Prone machine leg curl, Legs | Button | cambia en la pantalla | +[Machine hip extension, Glutes ; Machine hip extension ; Machine lat pulldown, Back ; Machine lat pulldown] −[Push-ups, Chest ; Push-ups ; Chest ; Quadruped hip extension, Glutes] · cabecera: Machine hip extension / Glu |
| 12 | Prone W raise, Back | Button | cambia en la pantalla | +[Machine hip extension, Glutes ; Machine hip extension ; Machine lat pulldown, Back ; Machine lat pulldown] −[Prone W raise ; Push-ups, Chest ; Push-ups ; Chest] · cabecera: Machine hip extension / Glutes / Machine lat  |
| 12 | Push-ups, Chest | Button | navega | → Machine hip extension / Glutes / Machine lat pulldown |
| 12 | Quadruped hip extension, Glutes | Button | cambia en la pantalla | +[Machine hip extension, Glutes ; Machine hip extension ; Machine lat pulldown, Back ; Machine lat pulldown] −[Push-ups, Chest ; Push-ups ; Chest ; Quadruped hip extension, Glutes] · cabecera: Machine hip extension / Glu |
| 12 | Reverse lunge, Legs | Button | cambia en la pantalla | +[Machine-assisted pull-up, Back ; Machine-assisted pull-up ; One-arm cable lat pulldown, Back ; One-arm cable lat pulldown] −[Seated dumbbell lateral raise, Shoulders ; Seated dumbbell lateral raise ; Seated leg curl, L |
| 13 | Reverse Nordic curl, Legs | Button | cambia en la pantalla | +[Machine-assisted pull-up, Back ; One-arm cable lat pulldown, Back ; One-arm cable lat pulldown ; One-arm dumbbell row, Back] −[Seated dumbbell lateral raise ; Seated leg curl, Legs ; Seated leg curl ; Seated machine ca |
| 13 | Reverse pec deck, Shoulders | Button | cambia en la pantalla | +[Machine-assisted pull-up, Back ; One-arm cable lat pulldown, Back ; One-arm cable lat pulldown ; One-arm dumbbell row, Back] −[Seated dumbbell lateral raise, Shoulders ; Seated dumbbell lateral raise ; Seated leg curl, |
| 13 | Seated dumbbell lateral raise, Shoulders | Button | cambia en la pantalla | +[Machine-assisted pull-up, Back ; One-arm cable lat pulldown, Back ; One-arm cable lat pulldown ; One-arm dumbbell row, Back] −[Seated dumbbell lateral raise, Shoulders ; Seated dumbbell lateral raise ; Seated leg curl, |
| 13 | Seated leg curl, Legs | Button | navega | → One-arm cable lat pulldown / One-arm dumbbell row / Plank |
| 13 | Seated machine calf raise, Calves | Button | cambia en la pantalla | +[Machine-assisted pull-up, Back ; One-arm cable lat pulldown, Back ; One-arm cable lat pulldown ; One-arm dumbbell row, Back] −[Seated dumbbell lateral raise, Shoulders ; Seated dumbbell lateral raise ; Seated leg curl, |
| 14 | Seated single-leg dumbbell calf raise, Calves | Button | cambia en la pantalla | +[Prone machine leg curl, Legs ; Prone W raise, Back ; Prone W raise ; Push-ups, Chest] −[Single-arm cable lateral raise ; Smith machine Romanian deadlift, Glutes ; Smith machine Romanian deadlift ; Squat, Legs] · cabece |
| 14 | Side-lying dumbbell lateral raise, Shoulders | Button | cambia en la pantalla | +[Prone W raise, Back ; Prone W raise ; Push-ups, Chest ; Push-ups] −[Single-arm cable lateral raise ; Smith machine Romanian deadlift, Glutes ; Smith machine Romanian deadlift ; Squat, Legs] · cabecera: Prone W raise /  |
| 14 | Single-arm cable lateral raise, Shoulders | Button | cambia en la pantalla | +[Prone W raise, Back ; Prone W raise ; Push-ups, Chest ; Push-ups] −[Smith machine Romanian deadlift, Glutes ; Smith machine Romanian deadlift ; Squat, Legs ; Squat] · cabecera: Prone W raise / Push-ups / Chest |
| 14 | Smith machine Romanian deadlift, Glutes | Button | cambia en la pantalla | +[Prone W raise, Back ; Prone W raise ; Push-ups, Chest ; Push-ups] −[Smith machine Romanian deadlift, Glutes ; Smith machine Romanian deadlift ; Squat, Legs ; Squat] · cabecera: Prone W raise / Push-ups / Chest |
| 14 | Squat, Legs | Button | cambia en la pantalla | +[Prone machine leg curl, Legs ; Prone W raise, Back ; Prone W raise ; Push-ups, Chest] −[Single-arm cable lateral raise ; Smith machine Romanian deadlift, Glutes ; Smith machine Romanian deadlift ; Squat, Legs] · cabece |

### routines

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 15 elementos · 2 páginas · YOUR TRAINING / My routines / Save your routines: exercises with sets and reps or time. They are kept on this phone only. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Create routine | Button | navega | → YOUR TRAINING / New routine / Routine name |
| 0 | Mine | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura routines-5-sincambio.png) |
| 0 | All | Button | cambia en la pantalla | +[These are the routines available on this device.] −[] |
| 0 | All types | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura routines-7-sincambio.png) |
| 0 | Strength / weights | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura routines-8-sincambio.png) |
| 0 | Cardio | Button | cambia en la pantalla | +[ ; No routines of this type.] −[Rutina Prueba ; 1 exercise ; Strength / weights · Exercise level: Beginner ; Start] |
| 0 | Stretching | Button | cambia en la pantalla | +[ ; No routines of this type.] −[Rutina Prueba ; 1 exercise ; Strength / weights · Exercise level: Beginner ; Start] |
| 0 | Plyometrics | Button | cambia en la pantalla | +[ ; No routines of this type.] −[Rutina Prueba ; 1 exercise ; Strength / weights · Exercise level: Beginner ; Start] |
| 0 | Start | Button | navega | → EXERCISE 1 OF 1 / Band pull-apart / Rutina Prueba |
| 0 | Edit | Button | navega | → YOUR TRAINING / Edit routine / Routine name |
| 0 | Duplicate | Button | cambia en la pantalla | +[Rutina Prueba (copy)] −[Your routines are kept on this phone only. Nobody else receives them.] |
| 0 | Delete the routine Rutina Prueba | Button | diálogo | abre diálogo: «Rutina Prueba / CANCEL / DELETE» → cerrado con Cancelar (CANCEL) |

### save-meal_meal_breakfast

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 6 elementos · 1 páginas · Save meal / Name / My Breakfast |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Name | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Fried egg, 1 egg, 90 | CheckBox | interruptor | checked true→false (restaurado) |
| 0 | Save (1) | Button | diálogo | abre diálogo: «Find it in Add → Saved meals. / OK» → cerrado con OK |

### saved-meals_meal_breakfast

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 5 elementos · 1 páginas · Saved meals / Tap “Log” and all its foods are added to Breakfast. / My Breakfast |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Delete My Breakfast | Button | diálogo | abre diálogo: « / CANCEL / DELETE» → cerrado con Cancelar (CANCEL) |
| 0 | Log in Breakfast | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |

### scan

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 4 elementos · 1 páginas · Scan barcode / Camera access needed / To read product barcodes. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Open settings | Button | CALLEJÓN | → Come Feliz QA / Open / Uninstall · sin Atrás/Cerrar ni barra inferior (captura scan-4-callejon.png) |

### share

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 12 elementos · 3 páginas · Share my day / Preview / 12/08/2026 |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 1 | Today I logged my meals | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura share-4-sincambio.png) |
| 1 | Today I ate happy in the DR | Button | cambia en la pantalla | +[Preview of the card to share: Today I ate happy in the DR , 1 day of logging, Tuesday, December 8] −[Preview of the card to share: Today I logged my meals, 1 day of logging, Tuesday, December 8] |
| 1 | Today I ate happy and healthy in the DR | Button | cambia en la pantalla | +[Preview of the card to share: Today I ate happy and healthy in the DR , 1 day of logging, Tuesday, December 8] −[Preview of the card to share: Today I logged my meals, 1 day of logging, Tuesday, December 8] · cabecera: |
| 1 | Show calories and macros | Switch | interruptor | checked false→true (restaurado) |
| 1 | (sin etiqueta Switch @545,1322) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 2 | (sin etiqueta Switch @545,690) | Switch | interruptor | checked false→true (restaurado) |
| 2 | Show my streak | Switch | interruptor | checked true→false (restaurado) |
| 2 | (sin etiqueta Switch @545,805) | Switch | interruptor | checked true→false (restaurado) |
| 2 | Share | Button | SALE DE LA APP | android |

### supplements

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 69 elementos · 15 páginas · Supplements / Ingredients, evidence and precautions. / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | General information. Consult your doctor. | Button | cambia en la pantalla | +[− ; General information, not medical advice. Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. Talk with your doctor before taking any supplement, espe] −[+ ; Whey prote |
| 0 | My supplements | Button | navega | → My supplements / What you take, kept only on this phone. / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |
| 0 | Search ingredients | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Open entry for Whey protein, Moderate evidence | Button | navega | → PROTEINS / Whey protein / Search terms: whey, whey protein, milk whey |
| 0 | Open entry for Creatine monohydrate, Strong evidence | Button | navega | → PERFORMANCE / Creatine monohydrate / Search terms: creatine |
| 0 | Open entry for Vitamin D, Moderate evidence | Button | navega | → VITAMINS / Vitamin D / Search terms: cholecalciferol, sunshine vitamin |
| 1 | Open entry for Omega-3 (fish oil), Moderate evidence | Button | navega | → FATTY ACIDS / Omega-3 (fish oil) / Search terms: fish oil, EPA and DHA, krill oil |
| 1 | All | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura supplements-9-sincambio.png) |
| 1 | Proteins, 24 entries, filter. Packaging reference | Button | navega | → Search ingredients / Name, ingredient or use / Explore categories |
| 1 | Amino acids, 47 entries, filter. Packaging reference | Button | navega | → Search ingredients / Name, ingredient or use / Explore categories |
| 2 | Vitamins, 38 entries, filter. Packaging reference | Button | navega | → Proteins / Packaging reference / 24 |
| 2 | Minerals, 54 entries, filter. Packaging reference | Button | navega | → Proteins / Packaging reference / 24 |
| 2 | Fatty acids, 22 entries, filter. Packaging reference | Button | navega | → Proteins / Packaging reference / 24 |
| 2 | Performance, 28 entries, filter. Packaging reference | Button | navega | → Proteins / Packaging reference / 24 |
| 3 | Plants, 189 entries, filter. Packaging reference | Button | navega | → Fatty acids / Performance / Packaging reference |
| 3 | Probiotics, 7 entries, filter. Packaging reference | Button | navega | → Fatty acids / Performance / Packaging reference |
| 4 | Other, 99 entries, filter. Packaging reference | Button | navega | → Plants / Packaging reference / 189 |
| 5 | Strong evidence | Button | navega | → Evidence depends on the intended use; consult each source. / Evidence level / All |
| 5 | Moderate evidence | Button | navega | → Ingredient index / Evidence depends on the intended use; consult each source. / Evidence level |
| 5 | By name | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura supplements-21-sincambio.png) |
| 5 | By evidence | Button | cambia en la pantalla | +[Open entry for Caffeine ; Caffeine ; Performance · Strong evidence ; Open entry for Creatine monohydrate] −[Open entry for 5-HTP (5-hydroxytryptophan) ; 5-HTP (5-hydroxytryptophan) ; Amino acids · Moderate evidence ; O |
| 5 | Open entry for 5-HTP (5-hydroxytryptophan) | Button | navega | → AMINO ACIDS / 5-HTP (5-hydroxytryptophan) / Search terms: 5-HTP, hydroxytryptophan, griffonia |
| 6 | Open entry for Alpha-lipoic acid | Button | navega | → OTHER / Alpha-lipoic acid / Search terms: ALA, thioctic acid |
| 6 | Open entry for Anhydrous caffeine (pure powder) | Button | navega | → PERFORMANCE / Anhydrous caffeine (pure powder) / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |
| 6 | Open entry for Bacillus coagulans | Button | navega | → PROBIOTICS / Bacillus coagulans / Search terms: Heyndrickxia coagulans, Lactobacillus sporogenes |
| 6 | Open entry for Beta-alanine | Button | navega | → AMINO ACIDS / Beta-alanine / Search terms: beta alanine, β-alanine |
| 6 | Open entry for Black seed | Button | navega | → PLANTS / Black seed / Search terms: nigella, Nigella sativa, black cumin |
| 7 | Open entry for Bifidobacterium lactis | Button | navega | → PROBIOTICS / Bifidobacterium lactis / Search terms: B. lactis, Bifidobacterium animalis subsp. lactis |
| 7 | Open entry for Black tea | Button | navega | → PLANTS / Black tea / Search terms: black tea, black Camellia sinensis |
| 7 | Open entry for Boron | Button | navega | → MINERALS / Boron / Search terms: boron, boric acid |
| 7 | Open entry for Boswellia (Indian frankincense) | Button | navega | → PLANTS / Boswellia (Indian frankincense) / Search terms: Boswellia serrata, frankincense |
| 7 | Open entry for Calcium | Button | navega | → MINERALS / Calcium / Search terms: calcium carbonate, calcium citrate |
| 8 | Open entry for Caffeine | Button | navega | → PERFORMANCE / Caffeine / Search terms: coffee, anhydrous caffeine, energy drinks |
| 8 | Open entry for Calcium ascorbate (buffered vitamin C) | Button | navega | → VITAMINS / Calcium ascorbate (buffered vitamin C) / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |
| 8 | Open entry for Calcium bisglycinate | Button | navega | → MINERALS / Calcium bisglycinate / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |
| 8 | Open entry for Calcium carbonate | Button | navega | → MINERALS / Calcium carbonate / Search terms: calcium carbonate |
| 8 | Open entry for Calcium citrate malate | Button | navega | → MINERALS / Calcium citrate malate / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |
| 9 | Open entry for Calcium citrate | Button | navega | → MINERALS / Calcium citrate / Search terms: calcium citrate |
| 9 | Open entry for Cannabidiol (CBD) | Button | navega | → PLANTS / Cannabidiol (CBD) / Search terms: CBD, cannabidiol |
| 9 | Open entry for Capsicum (chili pepper) | Button | navega | → PLANTS / Capsicum (chili pepper) / Search terms: chili, capsaicin, chili pepper |
| 9 | Open entry for Choline | Button | navega | → VITAMINS / Choline / Search terms: choline |
| 9 | Open entry for Collagen peptides | Button | navega | → PROTEINS / Collagen peptides / Search terms: hydrolyzed collagen, collagen |
| 9 | Open entry for Cranberry | Button | navega | → PLANTS / Cranberry / Search terms: cranberry |
| 10 | Open entry for Creatine monohydrate | Button | navega | → PERFORMANCE / Creatine monohydrate / Search terms: creatine |
| 10 | Open entry for Cyanocobalamin (vitamin B12) | Button | navega | → VITAMINS / Cyanocobalamin (vitamin B12) / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |
| 10 | Open entry for Devil's claw | Button | navega | → PLANTS / Devil's claw / Search terms: devil's claw, Harpagophytum |
| 10 | Open entry for Dextrose | Button | navega | → PERFORMANCE / Dextrose / Search terms: glucose, dextrose |
| 10 | Open entry for DHA (docosahexaenoic acid) | Button | navega | → FATTY ACIDS / DHA (docosahexaenoic acid) / Search terms: docosahexaenoic acid |
| 11 | Open entry for DHEA (dehydroepiandrosterone) | Button | navega | → OTHER / DHEA (dehydroepiandrosterone) / Search terms: DHEA, dehydroepiandrosterone |
| 11 | Open entry for Egg protein | Button | navega | → PROTEINS / Egg protein / Search terms: egg white protein |
| 11 | Open entry for Electrolytes | Button | navega | → MINERALS / Electrolytes / Search terms: oral rehydration salts, sodium, potassium and magnesium, sports drinks |
| 11 | Open entry for Ferrous fumarate | Button | navega | → MINERALS / Ferrous fumarate / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |
| 11 | Open entry for Ferrous sulfate (iron) | Button | navega | → MINERALS / Ferrous sulfate (iron) / Search terms: ferrous sulfate, iron sulfate |
| 12 | Open entry for Fiber (psyllium) | Button | navega | → OTHER / Fiber (psyllium) / Search terms: psyllium, psyllium husk, soluble fiber |
| 12 | Open entry for Folic acid (folate) | Button | navega | → VITAMINS / Folic acid (folate) / Search terms: folate, vitamin B9 |
| 12 | Open entry for Ginger | Button | navega | → PLANTS / Ginger / Search terms: Zingiber officinale, ginger |
| 12 | Open entry for Glucomannan (from konjac) | Button | navega | → OTHER / Glucomannan (from konjac) / Search terms: konjac, glucomannan |
| 12 | Open entry for Glucosamine HCl (hydrochloride) | Button | navega | → OTHER / Glucosamine HCl (hydrochloride) / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |
| 13 | Open entry for Hibiscus (roselle) | Button | navega | → PLANTS / Hibiscus (roselle) / Search terms: Jamaica flower, Hibiscus sabdariffa, roselle |
| 13 | Open entry for Hydrolyzed whey protein | Button | navega | → PROTEINS / Hydrolyzed whey protein / Search terms: Whey hydrolysate |
| 13 | Open entry for Iodine | Button | navega | → MINERALS / Iodine / Search terms: iodine supplement, potassium iodide |
| 13 | Open entry for Iodine drops | Button | navega | → MINERALS / Iodine drops / Marcos Feliz and Génesis Vargas are fitness and transformation coaches, not doctors or dietitians. |
| 13 | Open entry for Iron | Button | navega | → MINERALS / Iron / Search terms: iron supplement, ferrous sulfate |
| 14 | Open entry for Iron bisglycinate | Button | navega | → MINERALS / Iron bisglycinate / Search terms: iron bisglycinate |
| 14 | Open entry for Krill oil | Button | navega | → FATTY ACIDS / Krill oil / Search terms: krill oil, krill omega-3 |
| 14 | Open entry for L-theanine | Button | navega | → AMINO ACIDS / L-theanine / Search terms: theanine |
| 14 | Open entry for Lactase | Button | navega | → OTHER / Lactase / Search terms: lactase enzyme |
| 14 | Open entry for Lactobacillus acidophilus | Button | navega | → PROBIOTICS / Lactobacillus acidophilus / Search terms: L. acidophilus, acidophilus probiotic |

### training-in-progress

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 4 elementos · 1 páginas · Train / Go to Train |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Go to Train | Button | navega | → Training / Pick a routine, find an exercise, or start with the muscle you want to train. / Routines |

### voice_meal_breakfast

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 5 elementos · 2 páginas · Log by voice / Tell me what you ate, like you would tell a friend. / Tap the microphone on your keyboard and speak. Your keyboard’s dictation turns your voice i |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | What you ate | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Understand | Button | deshabilitado | enabled=false en el árbol (no responde por diseño) |

### weekly-review

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 12 elementos · 2 páginas · FULL VIEW / Weekly review / Each week we look at what you ate and how your weight changed. You decide whether to change your goal. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Goal weight, lb | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Save | Button | deshabilitado | enabled=false en el árbol (no responde por diseño) |
| 0 | Monday | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura weekly-review-6-sincambio.png) |
| 0 | Tuesday | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura weekly-review-7-sincambio.png) |
| 0 | Wednesday | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura weekly-review-8-sincambio.png) |
| 0 | Thursday | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura weekly-review-9-sincambio.png) |
| 0 | Friday | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura weekly-review-10-sincambio.png) |
| 0 | Saturday | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura weekly-review-11-sincambio.png) |
| 1 | Sunday | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura weekly-review-12-sincambio.png) |

### weight

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 7 elementos · 2 páginas · Weight / Log weight / 171.4 |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Log weight | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Save | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura weight-5-sincambio.png) |
| 1 | Edit the weight of Dec 8 | Button | cambia en la pantalla | +[Log weight, lb ; One day earlier ;  ; One day later] −[171.4 lb, Tuesday, December 8 ; Edit the weight of Dec 8 ;  ; Delete the weight of Dec 8] |
| 1 | Delete the weight of Dec 8 | Button | cambia en la pantalla | +[Delete this weight? ; Cancel ; Delete] −[] |

### what-to-eat

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 20 elementos · 3 páginas · What can I eat now? / Ideas for a snack. You choose the serving. / Chicken, beans, plantain… |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Search an idea | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | All | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura what-to-eat-5-sincambio.png) |
| 0 | Dominican | Button | navega | → What can I eat now? / Ideas for a snack. You choose the serving. / Chicken, beans, plantain… |
| 0 | Latin | Button | cambia en la pantalla | +[1 empanada · 90 g ; 243 kcal · Protein 10 g ; See and adjust the serving of Arepa with cheese, 1 arepa: 432 kcal and 15 grams of protein ; Arepa with cheese] −[See and adjust the serving of Chimi (Dominican burger), 1  |
| 0 | Protein | Button | navega | → What can I eat now? / Ideas for a snack. You choose the serving. / Chicken, beans, plantain… |
| 0 | Breakfast | Button | navega | → What can I eat now? / Ideas for your breakfast. You choose the serving. / Chicken, beans, plantain… |
| 0 | Lunch | Button | navega | → What can I eat now? / Ideas for your lunch. You choose the serving. / Chicken, beans, plantain… |
| 0 | Dinner | Button | navega | → What can I eat now? / Ideas for your dinner. You choose the serving. / Chicken, beans, plantain… |
| 0 | Snacks | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura what-to-eat-12-sincambio.png) |
| 0 | See and adjust the serving of Chimi (Dominican burger), 1 chimi: 705 kcal and 32 grams of  | Button | navega | → Illustrative picture. The portion and the nutrition values are those of your log. / CHECK THE SERVING / See source |
| 0 | Add Chimi (Dominican burger) to favorites | Button | cambia en la pantalla | +[Favorites ;  ; Remove Chimi (Dominican burger) from favorites] −[Protein ;  ; Add Chimi (Dominican burger) to favorites] |
| 0 | See and adjust the serving of Cheese quesadilla, 1 quesadilla: 360 kcal and 16 grams of pr | Button | navega | → Illustrative picture. The portion and the nutrition values are those of your log. / CHECK THE SERVING / See source |
| 0 | Add Cheese quesadilla to favorites | Button | cambia en la pantalla | +[Remove Cheese quesadilla from favorites] −[Add Cheese quesadilla to favorites] |
| 0 | See and adjust the serving of Argentine beef empanada (baked), 1 empanada: 243 kcal and 10 | Button | navega | → Illustrative picture. The portion and the nutrition values are those of your log. / CHECK THE SERVING / See source |
| 0 | Add Argentine beef empanada (baked) to favorites | Button | cambia en la pantalla | +[Remove Argentine beef empanada (baked) from favorites] −[Add Argentine beef empanada (baked) to favorites ; ] |
| 1 | Explore ideas | Button | cambia en la pantalla | +[Kind of food ; All ; Favorites ; Dominican] −[Explore ideas ;  ; You choose the portion ; Each idea comes with its usual portion; you can change it before logging.] · cabecera: Kind of food / All / Favorites |
| 2 | Search another food | Button | navega | → Search: rice, plantain… / LOG FOOD / Add to Snacks |

### wins

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 13 elementos · 4 páginas · YOUR PROGRESS / Wins beyond the scale / What you notice in your daily life is progress too. Write it down when you notice it. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Log today: I sleep better | Button | cambia en la pantalla | +[] −[] |
| 0 | Log today: I have more energy | Button | cambia en la pantalla | +[] −[] |
| 0 | Log today: My clothes fit better | Button | cambia en la pantalla | +[] −[] |
| 0 | Log today: I climb stairs without getting tired | Button | cambia en la pantalla | +[] −[] |
| 1 | Log today: I feel in a better mood | Button | cambia en la pantalla | +[] −[] |
| 1 | Log today: I cooked at home | Button | cambia en la pantalla | +[] −[] |
| 1 | Log today: I drank more water | Button | cambia en la pantalla | +[] −[] |
| 1 | Log today: I am stronger | Button | cambia en la pantalla | +[] −[] |
| 1 | Log my win | Button | deshabilitado | enabled=false en el árbol (no responde por diseño) |
| 2 | Your win, in your words | EditText | campo de texto | campo de texto: se puede enfocar/escribir |

### workout-agenda

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 14 elementos · 2 páginas · Workout schedule / Assign a routine to a day. Set logs stay separate from your schedule. / Previous week |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Previous week | Button | navega | → Workout schedule / Assign a routine to a day. Set logs stay separate from your schedule. / Previous week |
| 0 | Next week | Button | navega | → Workout schedule / Assign a routine to a day. Set logs stay separate from your schedule. / Previous week |
| 0 | ✓ Today · Tuesday, Dec 8, No routine | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura workout-agenda-6-sincambio.png) |
| 0 | Wednesday, Dec 9, No routine | Button | cambia en la pantalla | +[Today · Tuesday, Dec 8, No routine ; Today · Tuesday, Dec 8 ; ✓ Wednesday, Dec 9, No routine ; ✓ Wednesday, Dec 9] −[✓ Today · Tuesday, Dec 8, No routine ; ✓ Today · Tuesday, Dec 8 ; Wednesday, Dec 9, No routine ; Wedn |
| 0 | Thursday, Dec 10, No routine | Button | cambia en la pantalla | +[Today · Tuesday, Dec 8, No routine ; Today · Tuesday, Dec 8 ; ✓ Thursday, Dec 10, No routine ; ✓ Thursday, Dec 10] −[✓ Today · Tuesday, Dec 8, No routine ; ✓ Today · Tuesday, Dec 8 ; Thursday, Dec 10, No routine ; Thur |
| 0 | Friday, Dec 11, No routine | Button | cambia en la pantalla | +[Today · Tuesday, Dec 8, No routine ; Today · Tuesday, Dec 8 ; ✓ Friday, Dec 11, No routine ; ✓ Friday, Dec 11] −[✓ Today · Tuesday, Dec 8, No routine ; ✓ Today · Tuesday, Dec 8 ; Friday, Dec 11, No routine ; Friday, De |
| 0 | Saturday, Dec 12, No routine | Button | cambia en la pantalla | +[Today · Tuesday, Dec 8, No routine ; Today · Tuesday, Dec 8 ; ✓ Saturday, Dec 12, No routine ; ✓ Saturday, Dec 12] −[✓ Today · Tuesday, Dec 8, No routine ; ✓ Today · Tuesday, Dec 8 ; Saturday, Dec 12, No routine ; Satu |
| 0 | Sunday, Dec 13, No routine | Button | cambia en la pantalla | +[Today · Tuesday, Dec 8, No routine ; Today · Tuesday, Dec 8 ; ✓ Sunday, Dec 13, No routine ; ✓ Sunday, Dec 13] −[✓ Today · Tuesday, Dec 8, No routine ; ✓ Today · Tuesday, Dec 8 ; Sunday, Dec 13, No routine ; Sunday, De |
| 0 | Monday, Dec 14, No routine | Button | cambia en la pantalla | +[Today · Tuesday, Dec 8, No routine ; Today · Tuesday, Dec 8 ; ✓ Monday, Dec 14, No routine ; ✓ Monday, Dec 14] −[✓ Today · Tuesday, Dec 8, No routine ; ✓ Today · Tuesday, Dec 8 ; Monday, Dec 14, No routine ; Monday, De |
| 1 | Rutina Prueba | Button | cambia en la pantalla | +[✓ Today · Tuesday, Dec 8, Rutina Prueba ; ✓ Rutina Prueba ; Remove routine from this day ; Start today's routine] −[✓ Today · Tuesday, Dec 8, No routine] · cabecera: ✓ Today · Tuesday, Dec 8 / Rutina Prueba / Wednesday |
| 1 | Rutina Prueba (copy) | Button | cambia en la pantalla | +[Rutina Prueba ; ✓ Rutina Prueba (copy)] −[✓ Rutina Prueba ; Rutina Prueba (copy)] |

### workout-exercise_id_ab-wheel-rollout

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 3 elementos · 1 páginas · This exercise is not in the library. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |

### workout-library

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 79 elementos · 15 páginas · Exercise library / Explore Come Feliz movements. / Favorites |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Favorites | Button | cambia en la pantalla | +[0 exercises ; No favorites yet. Star an exercise to save it here.] −[Exercise name or muscle ; 92 exercises ; A ; Open exercise details for Alternating heel taps] |
| 0 | Body map | Button | navega | → Select an area on the image or in the list. / Filter by type / All |
| 0 | Search | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura workout-library-4-sincambio.png) |
| 0 | Exercise name or muscle | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Filter | Button | navega | → Filter / Equipment / All |
| 0 | Open exercise details for Alternating heel taps | Button | navega | → CORE / Alternating heel taps / Previous exercise |
| 0 | Open exercise details for Band pull-apart | Button | navega | → SHOULDERS / Band pull-apart / Previous exercise |
| 0 | Open exercise details for Banded quadruped hip abduction | Button | navega | → GLUTES / Banded quadruped hip abduction / Previous exercise |
| 0 | Open exercise details for Barbell back squat | Button | navega | → LEGS / Barbell back squat / Previous exercise |
| 1 | Open exercise details for Barbell bench press | Button | navega | → CHEST / Barbell bench press / Previous exercise |
| 1 | Open exercise details for Barbell bent-over row | Button | navega | → Barbell bent-over row / Previous exercise / Next exercise |
| 1 | Open exercise details for Barbell biceps curl | Button | navega | → ARMS / Barbell biceps curl / Previous exercise |
| 1 | Open exercise details for Barbell deadlift | Button | navega | → FULL BODY / Barbell deadlift / Previous exercise |
| 1 | Open exercise details for Barbell hip thrust | Button | navega | → GLUTES / Barbell hip thrust / Previous exercise |
| 2 | Open exercise details for Barbell front squat | Button | navega | → LEGS / Barbell front squat / Previous exercise |
| 2 | Open exercise details for Barbell overhead press | Button | navega | → SHOULDERS / Barbell overhead press / Previous exercise |
| 2 | Open exercise details for Bench dips | Button | navega | → ARMS / Bench dips / Previous exercise |
| 2 | Open exercise details for Bent-knee side plank | Button | navega | → CORE / Bent-knee side plank / Previous exercise |
| 2 | Open exercise details for Bent-over barbell rear-delt row | Button | navega | → SHOULDERS / Bent-over barbell rear-delt row / Previous exercise |
| 2 | Open exercise details for Bent-over dumbbell row | Button | navega | → Bent-over dumbbell row / Previous exercise / Next exercise |
| 3 | Open exercise details for Bodyweight side-lying hip abduction | Button | navega | → GLUTES / Bodyweight side-lying hip abduction / Previous exercise |
| 3 | Open exercise details for Bodyweight step-up | Button | navega | → LEGS / Bodyweight step-up / Previous exercise |
| 3 | Open exercise details for Brisk walk | Button | navega | → FULL BODY / Brisk walk / Previous exercise |
| 3 | Open exercise details for Cable Pallof press | Button | navega | → CORE / Cable Pallof press / Previous exercise |
| 3 | Open exercise details for Cable triceps kickback | Button | navega | → ARMS / Cable triceps kickback / Previous exercise |
| 4 | Open exercise details for Captain's chair knee raise | Button | navega | → CORE / Captain's chair knee raise / Previous exercise |
| 4 | Open exercise details for Chest-supported machine row | Button | navega | → Chest-supported machine row / Previous exercise / Next exercise |
| 4 | Open exercise details for Chest-supported two-dumbbell row | Button | navega | → Chest-supported two-dumbbell row / Previous exercise / Next exercise |
| 4 | Open exercise details for Close-grip barbell bench press | Button | navega | → ARMS / Close-grip barbell bench press / Previous exercise |
| 4 | Open exercise details for Dead bug | Button | navega | → CORE / Dead bug / Previous exercise |
| 5 | Open exercise details for Doorway chest stretch | Button | navega | → STRETCHES / Doorway chest stretch / Previous exercise |
| 5 | Open exercise details for Dumbbell biceps curl | Button | navega | → ARMS / Dumbbell biceps curl / Previous exercise |
| 5 | Open exercise details for Dumbbell concentration curl | Button | navega | → ARMS / Dumbbell concentration curl / Previous exercise |
| 5 | Open exercise details for Dumbbell farmer carry | Button | navega | → FULL BODY / Dumbbell farmer carry / Previous exercise |
| 5 | Open exercise details for Dumbbell floor press | Button | navega | → CHEST / Dumbbell floor press / Previous exercise |
| 6 | Open exercise details for Dumbbell glute bridge | Button | navega | → GLUTES / Dumbbell glute bridge / Previous exercise |
| 6 | Open exercise details for Dumbbell hammer curl | Button | navega | → ARMS / Dumbbell hammer curl / Previous exercise |
| 6 | Open exercise details for Dumbbell lateral raise | Button | navega | → SHOULDERS / Dumbbell lateral raise / Previous exercise |
| 6 | Open exercise details for Dumbbell overhead triceps extension | Button | navega | → ARMS / Dumbbell overhead triceps extension / Previous exercise |
| 6 | Open exercise details for Dumbbell reverse fly | Button | navega | → SHOULDERS / Dumbbell reverse fly / Previous exercise |
| 6 | Open exercise details for Dumbbell Romanian deadlift | Button | navega | → LEGS / Dumbbell Romanian deadlift / Previous exercise |
| 7 | Open exercise details for Dumbbell shoulder press | Button | navega | → SHOULDERS / Dumbbell shoulder press / Previous exercise |
| 7 | Open exercise details for Glute bridge | Button | navega | → GLUTES / Glute bridge / Previous exercise |
| 7 | Open exercise details for Goblet squat | Button | navega | → LEGS / Goblet squat / Previous exercise |
| 7 | Open exercise details for Hack squat machine squat | Button | navega | → LEGS / Hack squat machine squat / Previous exercise |
| 8 | Open exercise details for Half-kneeling hip flexor stretch | Button | navega | → STRETCHES / Half-kneeling hip flexor stretch / Previous exercise |
| 8 | Open exercise details for Incline push-up | Button | navega | → CHEST / Incline push-up / Previous exercise |
| 8 | Open exercise details for Indoor rowing machine | Button | navega | → FULL BODY / Indoor rowing machine / Previous exercise |
| 8 | Open exercise details for Jumping jacks | Button | navega | → FULL BODY / Jumping jacks / Previous exercise |
| 9 | Open exercise details for Kneeling barbell rollout | Button | navega | → CORE / Kneeling barbell rollout / Previous exercise |
| 9 | Open exercise details for Lateral squat walk | Button | navega | → GLUTES / Lateral squat walk / Previous exercise |
| 9 | Open exercise details for Lateral steps with an above-knee miniband | Button | navega | → GLUTES / Lateral steps with an above-knee miniband / Previous exercise |
| 9 | Open exercise details for Leg extension | Button | navega | → LEGS / Leg extension / Previous exercise |
| 10 | Open exercise details for Leg press | Button | navega | → LEGS / Leg press / Previous exercise |
| 10 | Open exercise details for Low cable biceps curl | Button | navega | → ARMS / Low cable biceps curl / Previous exercise |
| 10 | Open exercise details for Lunge | Button | navega | → LEGS / Lunge / Previous exercise |
| 10 | Open exercise details for Machine biceps curl | Button | navega | → ARMS / Machine biceps curl / Previous exercise |
| 10 | Open exercise details for Machine chest fly | Button | navega | → CHEST / Machine chest fly / Previous exercise |
| 11 | Open exercise details for Machine chest press | Button | navega | → CHEST / Machine chest press / Previous exercise |
| 11 | Open exercise details for Machine crunch | Button | navega | → CORE / Machine crunch / Previous exercise |
| 11 | Open exercise details for Machine hip abduction | Button | navega | → GLUTES / Machine hip abduction / Previous exercise |
| 11 | Open exercise details for Machine hip extension | Button | navega | → GLUTES / Machine hip extension / Previous exercise |
| 11 | Open exercise details for Machine lat pulldown | Button | navega | → Machine lat pulldown / Previous exercise / Next exercise |
| 12 | Open exercise details for Machine shoulder press | Button | navega | → SHOULDERS / Machine shoulder press / Previous exercise |
| 12 | Open exercise details for Machine torso rotation | Button | navega | → CORE / Machine torso rotation / Previous exercise |
| 12 | Open exercise details for Machine triceps extension | Button | navega | → ARMS / Machine triceps extension / Previous exercise |
| 12 | Open exercise details for Machine-assisted pull-up | Button | navega | → Machine-assisted pull-up / Previous exercise / Next exercise |
| 12 | Open exercise details for One-arm cable lat pulldown | Button | navega | → One-arm cable lat pulldown / Previous exercise / Next exercise |
| 13 | Open exercise details for One-arm dumbbell row | Button | navega | → One-arm dumbbell row / Previous exercise / Next exercise |
| 13 | Open exercise details for Plank | Button | navega | → CORE / Plank / Previous exercise |
| 13 | Open exercise details for Plate-loaded machine lateral raise | Button | navega | → SHOULDERS / Plate-loaded machine lateral raise / Previous exercise |
| 13 | Open exercise details for Prone machine leg curl | Button | navega | → LEGS / Prone machine leg curl / Previous exercise |
| 13 | Open exercise details for Prone W raise | Button | navega | → Prone W raise / Previous exercise / Next exercise |
| 14 | Open exercise details for Push-ups | Button | navega | → CHEST / Push-ups / Previous exercise |
| 14 | Open exercise details for Quadruped hip extension | Button | navega | → GLUTES / Quadruped hip extension / Previous exercise |
| 14 | Open exercise details for Reverse lunge | Button | navega | → LEGS / Reverse lunge / Previous exercise |
| 14 | Open exercise details for Reverse Nordic curl | Button | navega | → LEGS / Reverse Nordic curl / Previous exercise |
| 14 | Open exercise details for Reverse pec deck | Button | navega | → SHOULDERS / Reverse pec deck / Previous exercise |

### workout-map

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 19 elementos · 3 páginas · Select an area on the image or in the list. / Filter by type / All |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | All | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura workout-map-2-sincambio.png) |
| 0 | Weights | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura workout-map-3-sincambio.png) |
| 0 | Cardio | Button | cambia en la pantalla | +[Pectoral, 0 exercises ; 0 exercises ; Biceps, 0 exercises] −[Pectoral, 5 exercises ; 5 exercises ; Biceps, 5 exercises] |
| 0 | Stretching | Button | cambia en la pantalla | +[Pectoral, 0 exercises ; 0 exercises ; Biceps, 0 exercises] −[Pectoral, 5 exercises ; 5 exercises ; Biceps, 5 exercises] |
| 0 | Plyometrics | Button | cambia en la pantalla | +[Pectoral, 0 exercises ; 0 exercises ; Biceps, 0 exercises] −[Pectoral, 5 exercises ; 5 exercises ; Biceps, 5 exercises] |
| 0 | Front | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura workout-map-7-sincambio.png) |
| 0 | Rear | Button | navega | → Select an area on the image or in the list. / Filter by type / All |
| 0 | Pectoral | Button | CALLEJÓN | → Pectoral  ✓ / 5 exercises / Biceps · sin Atrás/Cerrar ni barra inferior (captura workout-map-9-callejon.png) |
| 0 | Obliques | Button | CALLEJÓN | → Muscle areas / Pectoral / 5 exercises · sin Atrás/Cerrar ni barra inferior (captura workout-map-10-callejon.png) |
| 0 | Biceps | Button | CALLEJÓN | → Pectoral / 5 exercises / Biceps  ✓ · sin Atrás/Cerrar ni barra inferior (captura workout-map-11-callejon.png) |
| 0 | Abdominals | Button | CALLEJÓN | → Muscle areas / Pectoral / 5 exercises · sin Atrás/Cerrar ni barra inferior (captura workout-map-12-callejon.png) |
| 0 | Quadriceps | Button | navega | → Obliques / Abdominals / Quadriceps |
| 0 | Pectoral, 5 exercises | Button | CALLEJÓN | → Pectoral  ✓ / 5 exercises / Biceps · sin Atrás/Cerrar ni barra inferior (captura workout-map-14-callejon.png) |
| 0 | Biceps, 5 exercises | Button | CALLEJÓN | → Pectoral / 5 exercises / Biceps  ✓ · sin Atrás/Cerrar ni barra inferior (captura workout-map-15-callejon.png) |
| 1 | Obliques, 4 exercises | Button | cambia en la pantalla | +[Obliques · See targeted exercises ; Obliques  ✓ ; Targeted exercises · Obliques ; 4 targeted exercises] −[Obliques ; Targeted exercises ; Choose an area to see its exercises. ; Tap an area on the figure or in «Muscle a |
| 1 | Abdominals, 4 exercises | Button | cambia en la pantalla | +[Abdominals · See targeted exercises ; Abdominals  ✓ ; Targeted exercises · Abdominals ; 4 targeted exercises] −[Abdominals ; Targeted exercises ; Choose an area to see its exercises. ; Tap an area on the figure or in « |
| 1 | Quadriceps, 5 exercises | Button | cambia en la pantalla | +[Quadriceps · See targeted exercises ; Quadriceps  ✓ ; Targeted exercises · Quadriceps ; 5 targeted exercises] −[Quadriceps ; Targeted exercises ; Choose an area to see its exercises. ; Tap an area on the figure or in « |
| 1 | Soleus, 4 exercises | Button | CALLEJÓN | → Triceps / 5 exercises / Latissimus dorsi · sin Atrás/Cerrar ni barra inferior (captura workout-map-19-callejon.png) |

### workout-tools

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 6 elementos · 1 páginas · Training tools / Review sets and compare sessions for the same exercise. / Compare sessions |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Compare sessions | Button | cambia en la pantalla | +[Compare records ; Today's session against the previous one, exercise by exercise. ; You have not logged any sets yet. Once you do, you can compare.] −[Training tools ; Review sets and compare sessions for the same exer |
| 0 | View history | Button | cambia en la pantalla | +[Workout history ; Sets on this phone that are not in your profile (logged before profiles existed, or under another account or identity on this phone) are kept. If there are any, they appear separatel] −[Training tools |
| 0 | View progress | Button | navega | → Progress / Every step counts. / Illustrative scene |

### workout

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 14 elementos · 2 páginas · YOUR BODY / Train / Tap a body area or search for an exercise. Every set you log stays on this phone. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Search exercises | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | HD muscle map (2D) | Button | navega | → Select an area on the image or in the list. / Filter by type / All |
| 0 | Legs, 30 exercises | Button | navega | → YOUR BODY / Train / Tap a body area or search for an exercise. Every set you log stays on this phone. |
| 0 | Glutes, 22 exercises | Button | navega | → MOVEMENT / BODY ZONE / Train / Explore this zone's exercises |
| 0 | Back, 12 exercises | Button | navega | → YOUR BODY / Train / Tap a body area or search for an exercise. Every set you log stays on this phone. |
| 0 | Chest, 8 exercises | Button | navega | → MOVEMENT / BODY ZONE / Train / Explore this zone's exercises |
| 0 | Core, 14 exercises | Button | navega | → MOVEMENT / BODY ZONE / Train / Explore this zone's exercises |
| 0 | Arms, 23 exercises | Button | navega | → YOUR BODY / Train / Tap a body area or search for an exercise. Every set you log stays on this phone. |
| 1 | View by muscle | Button | navega | → Front / Simple zones / Muscles |
| 1 | My records | Button | navega | → Workout history / Sets on this phone that are not in your profile (logged before profiles existed, or under another account or identity on this phone) are kept. |
| 1 | My routines | Button | navega | → YOUR TRAINING / My routines / Save your routines: exercises with sets and reps or time. They are kept on this phone only. |

### food(arroz)

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 17 elementos · 3 páginas · Illustrative picture. The portion and the nutrition values are those of your log. / CHECK THE SERVING / See source |
| 0 | Back | Button | navega | → rice / LOG FOOD / Add to Snacks |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Add White rice (cooked with oil) to favorites | Button | cambia en la pantalla | +[Remove White rice (cooked with oil) from favorites ; ] −[Add White rice (cooked with oil) to favorites ; ] |
| 0 | See where these values come from | Button | navega | → Illustrative picture. The portion and the nutrition values are those of your log. / CHECK THE SERVING / See source |
| 0 | Compare with another food | Button | navega | → Search: rice, plantain… / COMPARE / Pick the second food |
| 0 | 1 cup · 158 g | RadioButton | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura food(arroz)-6-sincambio.png) |
| 0 | 1 lunch serving · 240 g | RadioButton | interruptor | checked false→true (restaurado) |
| 0 | 100 g | RadioButton | interruptor | checked false→true (restaurado) |
| 0 | My portion | Button | navega | → Illustrative picture. The portion and the nutrition values are those of your log. / CHECK THE SERVING / See source |
| 0 | Quantity | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Decrease quantity | Button | cambia en la pantalla | +[] −[] |
| 0 | Increase quantity | Button | cambia en la pantalla | +[] −[] |
| 0 | Add to Snacks | Button | navega | → Search: rice, plantain… / LOG FOOD / Add to Snacks |
| 1 | Breakfast | Button | cambia en la pantalla | +[Add to Breakfast] −[Add to Snacks] |
| 1 | Lunch | Button | cambia en la pantalla | +[Add to Lunch] −[Add to Snacks] |
| 1 | Dinner | Button | cambia en la pantalla | +[Add to Dinner] −[Add to Snacks] |
| 1 | Snacks | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura food(arroz)-17-sincambio.png) |

### routine-run(Rutina Prueba)

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 8 elementos · 2 páginas · EXERCISE 1 OF 1 / Band pull-apart / Rutina Prueba |
| 0 | Back | Button | navega | → YOUR TRAINING / My routines / Save your routines: exercises with sets and reps or time. They are kept on this phone only. |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Train | Button | navega | → Train / Continue routine / Log separately |
| 0 | View technique | Button | cambia en la pantalla | +[Return to set ; See exercise details] −[View technique ; Log set ; Weight (lb) ; Reps] |
| 0 | Weight (lb) | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Reps | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Log set | Button | cambia en la pantalla | +[Check the numbers: the weight must be a positive number and the reps a whole number. Enter at least one of them.] −[] |

### routine-edit(Rutina Prueba)

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 88 elementos · 15 páginas · YOUR TRAINING / Edit routine / Routine name |
| 0 | Back | Button | navega | → YOUR TRAINING / My routines / Save your routines: exercises with sets and reps or time. They are kept on this phone only. |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Routine name | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Sets of Band pull-apart | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Reps of Band pull-apart | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Move Band pull-apart up | Button | deshabilitado | enabled=false en el árbol (no responde por diseño) |
| 0 | Move Band pull-apart down | Button | deshabilitado | enabled=false en el árbol (no responde por diseño) |
| 0 | Remove Band pull-apart | Button | navega | → YOUR TRAINING / Edit routine / Routine name |
| 0 | Search exercise to add | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Alternating heel taps, Core | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 0 | Band pull-apart, Shoulders | Button | cambia en la pantalla | +[2. Band pull-apart] −[Add exercises ;  ; Search exercise to add ; Alternating heel taps, Core] |
| 1 | Banded quadruped hip abduction, Glutes | Button | navega | → Sets / Reps / 3 |
| 1 | Barbell back squat, Legs | Button | navega | → Sets / Reps / 3 |
| 1 | Barbell bench press, Chest | Button | navega | → Sets / Reps / 3 |
| 1 | Barbell bent-over row, Back | Button | navega | → Sets / Reps / 3 |
| 1 | Barbell deadlift, Full body | Button | navega | → Sets / Reps / 3 |
| 2 | Barbell biceps curl, Arms | Button | cambia en la pantalla | +[Add exercises ;  ; Search exercise to add ; Alternating heel taps, Core] −[Barbell overhead press, Shoulders ; Barbell overhead press ; Bench dips, Arms ; Bench dips] · cabecera: Add exercises / Alternating heel taps  |
| 2 | Barbell front squat, Legs | Button | cambia en la pantalla | +[Add exercises ;  ; Search exercise to add ; Alternating heel taps, Core] −[Barbell overhead press, Shoulders ; Barbell overhead press ; Bench dips, Arms ; Bench dips] · cabecera: Add exercises / Alternating heel taps  |
| 2 | Barbell hip thrust, Glutes | Button | cambia en la pantalla | +[Add exercises ;  ; Search exercise to add ; Alternating heel taps, Core] −[Barbell overhead press, Shoulders ; Barbell overhead press ; Bench dips, Arms ; Bench dips] · cabecera: Add exercises / Alternating heel taps  |
| 2 | Barbell overhead press, Shoulders | Button | cambia en la pantalla | +[Add exercises ;  ; Search exercise to add ; Alternating heel taps, Core] −[Barbell overhead press, Shoulders ; Barbell overhead press ; Bench dips, Arms ; Bench dips] · cabecera: Add exercises / Alternating heel taps  |
| 2 | Bench dips, Arms | Button | cambia en la pantalla | +[Add exercises ;  ; Search exercise to add ; Alternating heel taps, Core] −[Barbell overhead press, Shoulders ; Barbell overhead press ; Bench dips, Arms ; Bench dips] · cabecera: Add exercises / Alternating heel taps  |
| 2 | Bent-knee side plank, Core | Button | cambia en la pantalla | +[Add exercises ;  ; Search exercise to add ; Alternating heel taps, Core] −[Barbell overhead press, Shoulders ; Barbell overhead press ; Bench dips, Arms ; Bench dips] · cabecera: Add exercises / Alternating heel taps  |
| 3 | Bent-over barbell rear-delt row, Shoulders | Button | cambia en la pantalla | +[Barbell back squat, Legs ; Barbell bench press, Chest ; Barbell bench press ; Chest] −[Bodyweight side-lying hip abduction ; Bodyweight step-up, Legs ; Bodyweight step-up ; Brisk walk, Full body] · cabecera: Barbell be |
| 3 | Bent-over dumbbell row, Back | Button | cambia en la pantalla | +[Barbell back squat, Legs ; Barbell bench press, Chest ; Barbell bench press ; Chest] −[Bodyweight side-lying hip abduction ; Bodyweight step-up, Legs ; Bodyweight step-up ; Brisk walk, Full body] · cabecera: Barbell be |
| 3 | Bodyweight side-lying hip abduction, Glutes | Button | cambia en la pantalla | +[Barbell back squat, Legs ; Barbell bench press, Chest ; Barbell bench press ; Chest] −[Bodyweight side-lying hip abduction ; Bodyweight step-up, Legs ; Bodyweight step-up ; Brisk walk, Full body] · cabecera: Barbell be |
| 3 | Bodyweight step-up, Legs | Button | navega | → Barbell bench press / Chest / Barbell bent-over row |
| 3 | Brisk walk, Full body | Button | cambia en la pantalla | +[Barbell back squat, Legs ; Barbell bench press, Chest ; Barbell bench press ; Chest] −[Bodyweight side-lying hip abduction ; Bodyweight step-up, Legs ; Bodyweight step-up ; Brisk walk, Full body] · cabecera: Barbell be |
| 3 | Cable Pallof press, Core | Button | cambia en la pantalla | +[Barbell bench press, Chest ; Barbell bench press ; Chest ; Barbell bent-over row, Back] −[Bodyweight step-up, Legs ; Bodyweight step-up ; Brisk walk, Full body ; Brisk walk] · cabecera: Barbell bench press / Chest / Ba |
| 4 | Cable triceps kickback, Arms | Button | cambia en la pantalla | +[Barbell hip thrust, Glutes ; Barbell hip thrust ; Barbell overhead press, Shoulders ; Barbell overhead press] −[Chest-supported machine row, Back ; Chest-supported machine row ; Chest-supported two-dumbbell row, Back ; |
| 4 | Captain's chair knee raise, Core | Button | cambia en la pantalla | +[Barbell hip thrust, Glutes ; Barbell hip thrust ; Barbell overhead press, Shoulders ; Barbell overhead press] −[Chest-supported machine row, Back ; Chest-supported machine row ; Chest-supported two-dumbbell row, Back ; |
| 4 | Chest-supported machine row, Back | Button | cambia en la pantalla | +[Barbell hip thrust, Glutes ; Barbell hip thrust ; Barbell overhead press, Shoulders ; Barbell overhead press] −[Chest-supported machine row, Back ; Chest-supported machine row ; Chest-supported two-dumbbell row, Back ; |
| 4 | Chest-supported two-dumbbell row, Back | Button | cambia en la pantalla | +[Barbell hip thrust, Glutes ; Barbell hip thrust ; Barbell overhead press, Shoulders ; Barbell overhead press] −[Chest-supported machine row, Back ; Chest-supported machine row ; Chest-supported two-dumbbell row, Back ; |
| 4 | Close-grip barbell bench press, Arms | Button | cambia en la pantalla | +[Barbell hip thrust, Glutes ; Barbell hip thrust ; Barbell overhead press, Shoulders ; Barbell overhead press] −[Chest-supported machine row, Back ; Chest-supported machine row ; Chest-supported two-dumbbell row, Back ; |
| 5 | Dead bug, Core | Button | cambia en la pantalla | +[Bent-over dumbbell row, Back ; Bodyweight side-lying hip abduction, Glutes ; Bodyweight side-lying hip abduction ; Glutes] −[Dumbbell biceps curl, Arms ; Dumbbell biceps curl ; Dumbbell concentration curl, Arms ; Dumbb |
| 5 | Doorway chest stretch, Stretches | Button | cambia en la pantalla | +[Bent-over dumbbell row, Back ; Bodyweight side-lying hip abduction, Glutes ; Bodyweight side-lying hip abduction ; Glutes] −[Dumbbell biceps curl, Arms ; Dumbbell biceps curl ; Dumbbell concentration curl, Arms ; Dumbb |
| 5 | Dumbbell biceps curl, Arms | Button | cambia en la pantalla | +[Bent-over dumbbell row, Back ; Bodyweight side-lying hip abduction, Glutes ; Bodyweight side-lying hip abduction ; Glutes] −[Dumbbell biceps curl, Arms ; Dumbbell biceps curl ; Dumbbell concentration curl, Arms ; Dumbb |
| 5 | Dumbbell concentration curl, Arms | Button | cambia en la pantalla | +[Bent-over dumbbell row, Back ; Bodyweight side-lying hip abduction, Glutes ; Bodyweight side-lying hip abduction ; Glutes] −[Dumbbell biceps curl, Arms ; Dumbbell biceps curl ; Dumbbell concentration curl, Arms ; Dumbb |
| 5 | Dumbbell farmer carry, Full body | Button | cambia en la pantalla | +[Bent-over dumbbell row, Back ; Bodyweight side-lying hip abduction, Glutes ; Bodyweight side-lying hip abduction ; Glutes] −[Dumbbell biceps curl, Arms ; Dumbbell biceps curl ; Dumbbell concentration curl, Arms ; Dumbb |
| 6 | Dumbbell floor press, Chest | Button | navega | → Captain's chair knee raise / Core / Chest-supported machine row |
|  | - |  | nota | barrido cortado aquí a propósito: el resto son las mismas filas del catálogo de ejercicios ya probadas en routine-edit (nueva) |

### settings

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 62 elementos · 12 páginas · Settings / Your experience, under your control. / Profile |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Personal details | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Preferences | Button | navega | → Profile / Daily goals / 2,080 kcal · Prot. 226 g · Carbs 135 g · Fat 71 g |
| 0 | Permissions | Button | navega | → YOUR PRIVACY / What leaves your phone / In short sentences, based on the app’s data map. |
| 0 | Manage my data | Button | navega | → Save device backup / Restore device backup / Before you change phones |
| 0 | Macros | View | navega | → MACROS / Clear guidance, at your pace / What is this? |
| 0 | Exercises | View | navega | → Training / Pick a routine, find an exercise, or start with the muscle you want to train. / Routines |
| 0 | Log | View | navega | → Search food / Search food / Scan barcode |
| 0 | Plans | View | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura settings-9-navega.png) |
| 0 | Coach | View | navega | → Support at your pace. / Marcos Feliz and Génesis Vargas / MF |
| 0 | More options | Button | navega | → Progress / Settings |
| 1 | Reduce motion | Switch | deshabilitado | enabled=false en el árbol (no responde por diseño) |
| 1 | (sin etiqueta Switch @552,748) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 1 | Dark mode | Switch | deshabilitado | enabled=false en el árbol (no responde por diseño) |
| 1 | (sin etiqueta Switch @552,1078) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 1 | See plans | Button | navega | → Full version / Tools you buy once and keep. Plans with a coach are in Plans. / You have: Free · [texto «no disponible/próximamente»] (captura settings-16-navega.png) |
| 2 | (sin etiqueta Switch @552,287) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 2 | Profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 2 | Daily goals, 2,080 kcal · Prot. 226 g · Carbs 135 g · Fat 71 g | Button | navega | → Daily goals / 2080 / Calories |
| 2 | Weight | Button | navega | → Weight / Log weight / 171.4 |
| 2 | My foods & recipes | Button | navega | → My foods & recipes / Create food / Create recipe |
| 2 | Reminders | Button | navega | → Reminders / Keep up your habits, without the hassle. / Notifications are blocked |
| 3 | Streak confetti | Switch | interruptor | checked true→false (restaurado) |
| 3 | (sin etiqueta Switch @545,705) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 3 | Food traffic light (experimental) | Switch | interruptor | checked false→true (restaurado) |
| 3 | (sin etiqueta Switch @545,962) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 3 | Hide calories and numbers | Switch | interruptor | checked false→true (restaurado) |
| 3 | (sin etiqueta Switch @545,1238) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 3 | Tip of the day | Switch | interruptor | checked true→false (restaurado) |
| 4 | (sin etiqueta Switch @545,172) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 4 | (sin etiqueta Switch @545,448) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 4 | (sin etiqueta Switch @545,674) | Switch | no localizado | no se pudo volver a encontrar en el árbol |
| 4 | Every day | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura settings-33-sincambio.png) |
| 4 | Once a week | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura settings-34-sincambio.png) |
| 4 | I don’t want to weigh myself | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura settings-35-sincambio.png) |
| 5 | Simple | Button | cambia en la pantalla | +[The essentials to log and see your day. You can switch to Full view anytime.] −[Free. Everything in Simple, plus measurements, progress photos and fasting.] |
| 5 | Full view | Button | cambia en la pantalla | +[Free. Everything in Simple, plus measurements, progress photos and fasting.] −[The essentials to log and see your day. You can switch to Full view anytime.] |
| 5 | System | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura settings-38-sincambio.png) |
| 5 | Light | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura settings-39-sincambio.png) |
| 5 | Dark | Button | cambia en la pantalla | +[] −[] |
| 6 | System | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura settings-41-sincambio.png) |
| 6 | On | Button | cambia en la pantalla | +[] −[] · cabecera: Free. Everything in Simple, plus measurements, progress photos and fasting. / Appearance / System |
| 6 | Off | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura settings-43-sincambio.png) |
| 6 | Small | Button | cambia en la pantalla | +[Phone setting ; Español ; English] −[] · cabecera: Appearance / System / Light |
| 6 | Normal | Button | cambia en la pantalla | +[] −[Phone setting ; Español ; English] · cabecera: Free. Everything in Simple, plus measurements, progress photos and fasting. / Appearance / System |
| 6 | Large | Button | navega | → I don’t want to weigh myself / With “I don’t want to weigh myself”, Today doesn’t show the weight row. With “Once a week”, it shows it if you haven’t logged a w |
| 6 | Extra large | Button | no localizado | no se pudo volver a encontrar en el árbol |
| 7 | Phone setting | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura settings-48-sincambio.png) |
| 7 | Español | Button | navega | → Desactivado / Sistema sigue el ajuste de tu teléfono. Activado limita animaciones y transiciones. / Tamaño de la letra |
| 7 | English | Button | navega | → Text size / Small / Normal |
| 7 | Save device backup | Button | diálogo | abre diálogo: «The file will have the app’s data stored on this phone, from every profile that used it: the diary, weights, sets, routines and the rest. It does not include your progress photos or the history of your cha |
| 7 | Restore device backup | Button | SALE DE LA APP | com.google.android.documentsui |
| 8 | Before you change phones, Backup, progress photos, plan PDF and account | Button | navega | → Before you change phones / Four steps to take what is yours. Each one says where it stands on this phone. / 1. Save a backup |
| 8 | Export my data (CSV and photos) | Button | navega | → Export my data / Files you keep: your diary, weight, measurements and sets as CSV (they open in Excel or Google Sheets), and all your progress photos. All free, |
| 9 | Support | Button | SALE DE LA APP | com.android.chrome |
| 9 | What leaves your phone, What stays here and what leaves, in short sentences | Button | navega | → YOUR PRIVACY / What leaves your phone / In short sentences, based on the app’s data map. |
| 9 | Privacy policy | Button | SALE DE LA APP | com.android.chrome |
| 9 | Terms of use | Button | SALE DE LA APP | com.android.chrome |
| 10 | Food data sources | Button | SALE DE LA APP | com.android.chrome |
| 10 | Delete all my data from this phone, Leaves the app as if just installed. Without a linked  | Button | a mano | no tocado por el script (enviaría/borraría): revisado a mano |
| 10 | How to delete my account on the server, Deleting this phone’s data does not delete your ac | Button | a mano | no tocado por el script (enviaría/borraría): revisado a mano |
| 11 | Technical diagnostics, Database and ads checks on this phone | Button | navega | → Technical diagnostics / Runs transaction, deletion, clean-up and migration checks in a temporary file, and checks, without changing anything, that this phone’s  |

### profile

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 28 elementos · 8 páginas · Profile / What’s your name? (optional) / Prueba |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura profile-3-sincambio.png) |
| 0 | What’s your name? (optional) | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Female | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura profile-5-sincambio.png) |
| 0 | Male | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura profile-6-sincambio.png) |
| 0 | Year of birth | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | I am 18 or older | CheckBox | interruptor | checked true→false (restaurado) |
| 0 | Pounds & feet | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura profile-9-sincambio.png) |
| 0 | Kilograms & cm | Button | cambia en la pantalla | +[Height, cm ; cm ; Current weight, kg ; kg] −[Height, feet ; ft ; Height, inches ; in] |
| 0 | Height, feet | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Height, inches | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Current weight, lb | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 1 | Body fat (optional), % | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 1 | Sedentary, Desk job, almost no exercise | RadioButton | interruptor | checked false→true (restaurado) |
| 2 | Light, Walking or light exercise 1–3 days a week | RadioButton | interruptor | checked false→true (restaurado) |
| 2 | Moderate, Real workouts (30–60 min) 3–5 days a week | RadioButton | no localizado | no se pudo volver a encontrar en el árbol |
| 2 | Very high, Heavy physical job or training twice a day | RadioButton | interruptor | checked false→true (restaurado) |
| 3 | High, Hard workouts 6–7 days a week | RadioButton | interruptor | checked false→true (restaurado) |
| 3 | Lose weight | RadioButton | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura profile-20-sincambio.png) |
| 3 | Maintain my weight | RadioButton | interruptor | checked false→true (restaurado) |
| 3 | Gain weight / build muscle | RadioButton | interruptor | checked false→true (restaurado) |
| 4 | Gentle, 0.6 lb per week | RadioButton | interruptor | checked false→true (restaurado) |
| 4 | Recommended, 1.1 lb per week | RadioButton | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura profile-24-sincambio.png) |
| 4 | Fast, 1.7 lb per week | RadioButton | cambia en la pantalla | +[ ; Fast pace: keeping your muscle mass and energy may be harder; check how you feel every week. ; Balanced, The app’s own split, not personal advice. Cited guideline: the Dietary Guidelines for Ameri] −[Your protein i |
| 6 | High protein, Recommended by the coach. Protein at about half of your calories, carbohydra | RadioButton | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura profile-26-sincambio.png) |
| 6 | Balanced, The app’s own split, not personal advice. Cited guideline: the Dietary Guideline | RadioButton | cambia en la pantalla | +[Fast ; 1.7 lb per week ; Save ; ] −[Your protein is 43% instead of 50%, because of the ceiling of 3.75 g per kg of lean mass (your weight without body fat), and never more than 3 g per kg of body weight. Carbohydrates |
| 7 | Save | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |

### goals

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 11 elementos · 2 páginas · Daily goals / 2080 / Calories |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Calories, kcal | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Protein, g | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Carbs, g | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Fat, g | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Water, L | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Save | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Save | Button | nota | Atrás sacó de la app |
| 0 | Recalculate from my profile | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura goals-10-sincambio.png) |
| 0 | Protein per meal | Button | navega | → FULL VIEW / Protein per meal / Split your daily protein the way you like. We give ideas; you decide. |

### macros

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 33 elementos · 5 páginas · MACROS / Clear guidance, at your pace / What is this? |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | What is this? | Button | cambia en la pantalla | +[ ; Macros are the three nutrients that give calories: protein, carbohydrates and fat. Here you use your details (age, height, weight and activity) to work out how many calories and how many grams of ] −[ ; We start f |
| 0 | Simple · Free | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura macros-5-sincambio.png) |
| 0 | Advanced Macros · Paid | Button | navega | → MACROS / Clear guidance, at your pace / What is this? |
| 0 | Female | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura macros-7-sincambio.png) |
| 0 | Male | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura macros-8-sincambio.png) |
| 0 | Birth year | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 0 | Macros | View | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura macros-10-sincambio.png) |
| 0 | Exercises | View | navega | → Training / Pick a routine, find an exercise, or start with the muscle you want to train. / Routines |
| 0 | Log | View | navega | → Log food / Today, December 8 / Search food |
| 0 | Plans | View | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura macros-13-navega.png) |
| 0 | Coach | View | navega | → Support at your pace. / Marcos Feliz and Génesis Vargas / MF |
| 0 | More options | Button | navega | → Progress / Settings |
| 1 | kg · cm | Button | navega | → Just what we need for an estimate / We start from your profile. Your goals stay the same until you decide. / Sex (for the formula) |
| 1 | lb · ft/in | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura macros-17-sincambio.png) |
| 1 | Height (feet), ft | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 1 | Height (inches), in | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 1 | Weight, lb | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 2 | Sedentary, Little movement | RadioButton | interruptor | checked false→true (restaurado) |
| 2 | Light, Light movement | RadioButton | interruptor | checked false→true (restaurado) |
| 2 | Moderate, Frequent activity | RadioButton | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura macros-23-sincambio.png) |
| 2 | High, Intense training | RadioButton | interruptor | checked false→true (restaurado) |
| 2 | Very high, Very demanding activity | RadioButton | interruptor | checked false→true (restaurado) |
| 3 | Lose weight | RadioButton | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura macros-26-sincambio.png) |
| 3 | Maintain weight | RadioButton | interruptor | checked false→true (restaurado) |
| 3 | Gain weight | RadioButton | interruptor | checked false→true (restaurado) |
| 3 | Approximate change per week, lb | EditText | campo de texto | campo de texto: se puede enfocar/escribir |
| 4 | Calculate with the Come Feliz formula | Button | navega | → Carbs / 135 g / 26% |
| 4 | Estimate | View | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura macros-31-sincambio.png) |
| 4 | Result | View | navega | → Carbs / 135 g / 26% |
| 4 | Help | View | navega | → MACROS / Clear guidance, at your pace / What is this? |

### protein-split

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 15 elementos · 2 páginas · FULL VIEW / Protein per meal / Split your daily protein the way you like. We give ideas; you decide. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Spread out | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura protein-split-4-sincambio.png) |
| 0 | Same in all 3 meals | Button | cambia en la pantalla | +[Breakfast: 75 grams ; Lunch: 75 grams ; Dinner: 75 grams ; Snacks: 0 grams] −[Breakfast: 55 grams ; Lunch: 80 grams ; Dinner: 70 grams ; Snacks: 20 grams] |
| 0 | More at lunch | Button | cambia en la pantalla | +[Breakfast: 45 grams ; Lunch: 100 grams ; Dinner: 55 grams ; Snacks: 25 grams] −[Breakfast: 55 grams ; Lunch: 80 grams ; Dinner: 70 grams ; Snacks: 20 grams] |
| 0 | Breakfast: 5 g less | Button | cambia en la pantalla | +[Breakfast: 50 grams ; Adds up to 220 g. Your daily goal: 226 g.] −[Breakfast: 55 grams ; Adds up to 225 g. Your daily goal: 226 g.] |
| 0 | Breakfast: 5 g more | Button | cambia en la pantalla | +[Breakfast: 60 grams ; Adds up to 230 g. Your daily goal: 226 g.] −[Breakfast: 55 grams ; Adds up to 225 g. Your daily goal: 226 g.] |
| 0 | Lunch: 5 g less | Button | cambia en la pantalla | +[Lunch: 75 grams ; Adds up to 220 g. Your daily goal: 226 g.] −[Lunch: 80 grams ; Adds up to 225 g. Your daily goal: 226 g.] |
| 0 | Lunch: 5 g more | Button | cambia en la pantalla | +[Lunch: 85 grams ; Adds up to 230 g. Your daily goal: 226 g.] −[Lunch: 80 grams ; Adds up to 225 g. Your daily goal: 226 g.] |
| 0 | Dinner: 5 g less | Button | cambia en la pantalla | +[Dinner: 65 grams ; Adds up to 220 g. Your daily goal: 226 g.] −[Dinner: 70 grams ; Adds up to 225 g. Your daily goal: 226 g.] |
| 0 | Dinner: 5 g more | Button | cambia en la pantalla | +[Dinner: 75 grams ; Adds up to 230 g. Your daily goal: 226 g.] −[Dinner: 70 grams ; Adds up to 225 g. Your daily goal: 226 g.] |
| 0 | Snacks: 5 g less | Button | cambia en la pantalla | +[Snacks: 15 grams ; Adds up to 220 g. Your daily goal: 226 g.] −[Snacks: 20 grams ; Adds up to 225 g. Your daily goal: 226 g.] |
| 0 | Snacks: 5 g more | Button | cambia en la pantalla | +[Snacks: 25 grams ; Adds up to 230 g. Your daily goal: 226 g.] −[Snacks: 20 grams ; Adds up to 225 g. Your daily goal: 226 g.] |
| 1 | Save | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |

### reminders

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 24 elementos · 4 páginas · Reminders / Keep up your habits, without the hassle. / Notifications are blocked |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 0 | Open settings | Button | CALLEJÓN | → Come Feliz QA / Open / Uninstall · sin Atrás/Cerrar ni barra inferior (captura reminders-4-callejon.png) |
| 0 | Edit times | Button | cambia en la pantalla | +[ ; Time ; Breakfast: 15 minutes earlier ; ] −[Every 2 hours · 10:00 to 20:00 ; Water reminders, Every 2 hours · 10:00 to 20:00 ; Change how often water reminders go off] |
| 0 | Reminder: Breakfast, 08:00 | Switch | cambia en la pantalla | +[Reminder: Breakfast, 08:00, Won’t go off until you allow notifications ;  ; Won’t go off until you allow notifications] −[Reminder: Breakfast, 08:00 ; Every 2 hours · 10:00 to 20:00 ; Water reminders, Every 2 hours ·  |
| 0 | Change the time: Breakfast | Button | cambia en la pantalla | +[ ; Time ; Breakfast: 15 minutes earlier ; ] −[Water] |
| 0 | Reminder: Lunch, 12:30 | Switch | cambia en la pantalla | +[Reminder: Lunch, 12:30, Won’t go off until you allow notifications] −[Reminder: Lunch, 12:30 ; 19:00 ; Water] |
| 0 | Change the time: Lunch | Button | cambia en la pantalla | +[ ; Time ; Lunch: 15 minutes earlier ; ] −[Dinner ; Reminder: Dinner, 19:00 ; Change the time: Dinner] |
| 0 | Reminder: Dinner, 19:00 | Switch | cambia en la pantalla | +[19:00] −[Reminder: Dinner, 19:00 ; Change the time: Dinner] |
| 0 | Change the time: Dinner | Button | cambia en la pantalla | +[ ; Time ; Dinner: 15 minutes earlier ; ] −[Daily challenge messages] |
| 0 | Water reminders, Every 2 hours · 10:00 to 20:00 | Switch | cambia en la pantalla | +[Water reminders, Every 2 hours · 10:00 to 20:00, Won’t go off until you allow notifications] −[Water reminders, Every 2 hours · 10:00 to 20:00 ; 28-day challenge ; Daily challenge messages] |
| 0 | Change how often water reminders go off | Button | cambia en la pantalla | +[ ; How often] −[] |
| 1 | Daily challenge messages, Every day at 08:00 while your challenge is running, Won’t go off | Switch | cambia en la pantalla | +[Daily challenge messages, Every day at 08:00 while your challenge is running ; Monday ; Mon ; Tuesday] −[Daily challenge messages, Every day at 08:00 while your challenge is running, Won’t go off until you allow notifi |
| 1 | Rest time, 22:00 – 07:00 | Switch | interruptor | checked false→true (restaurado) |
| 1 | Change the rest time | Button | navega | → Dinner / 19:00 / Won’t go off until you allow notifications |
| 2 | Monday | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura reminders-17-sincambio.png) |
| 2 | Tuesday | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura reminders-18-sincambio.png) |
| 2 | Wednesday | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura reminders-19-sincambio.png) |
| 2 | Thursday | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura reminders-20-sincambio.png) |
| 2 | Friday | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura reminders-21-sincambio.png) |
| 2 | Saturday | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura reminders-22-sincambio.png) |
| 2 | Sunday | Button | SIN CAMBIO | el árbol no cambió tras 3,3 s (captura reminders-23-sincambio.png) |
| 3 | How reminders work | Button | cambia en la pantalla | +[ ; • ; They are set up with a day and time for the next 10 days (water, for 4) and set up again each time you open the app or log something.] −[] |

### privacy-info

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 5 elementos · 11 páginas · YOUR PRIVACY / What leaves your phone / In short sentences, based on the app’s data map. |
| 0 | Back | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Home | Button | navega | → What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | Home | Button | nota | Atrás sacó de la app |
| 0 | See your profile | Button | navega | → Profile / What’s your name? (optional) / Prueba |
| 10 | Full privacy policy | Button | SALE DE LA APP | com.android.chrome |
| 10 | Food data sources | Button | SALE DE LA APP | com.android.chrome |

### onboarding

| # | Elemento | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| – | (pantalla) | – | – | 15 elementos · 2 páginas · What would you like to do? / Your day / Your meals, water and daily log. |
| 0 | , COME FELIZ | ViewGroup | deshabilitado | enabled=false en el árbol (no responde por diseño) |
| 0 | Your day | Button | navega | → Today / NUTRITION SUMMARY / Your day at a glance |
| 0 | Log food | Button | navega | → Log food / Today, December 8 / Search food |
| 0 | Train | Button | navega | → Training / Pick a routine, find an exercise, or start with the muscle you want to train. / Routines |
| 0 | Macros | Button | navega | → MACROS / Clear guidance, at your pace / What is this? |
| 0 | Macros | View | navega | → MACROS / Clear guidance, at your pace / What is this? |
| 0 | Exercises | View | navega | → Training / Pick a routine, find an exercise, or start with the muscle you want to train. / Routines |
| 0 | Log | View | navega | → Log food / Today, December 8 / Search food |
| 0 | Plans | View | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura onboarding-9-navega.png) |
| 0 | Coach | View | navega | → Support at your pace. / Marcos Feliz and Génesis Vargas / MF |
| 0 | More options | Button | navega | → Progress / Settings |
| 1 | Plans | Button | navega | → Challenges and plans / Food and training, guided by Marcos. / Preview  Buying is not available · [texto «no disponible/próximamente»] (captura onboarding-12-navega.png) |
| 1 | Progress | Button | navega | → Progress / Every step counts. / Illustrative scene |
| 1 | Settings | Button | navega | → Settings / Your experience, under your control. / Profile |
| 1 | Coach | View | navega | → Support at your pace. / Marcos Feliz and Génesis Vargas / MF |
