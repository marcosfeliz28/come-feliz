# Mapa de videos de ejercicios

> **El dueño delegó este mapa en Claude el 25 nov 2026** («Tú encárgate de los nombres. En comparación con los demás. Movimiento. … auditarlo tú mismo todo»). Claude lo audita por movimiento, no por nombre: para cada uno de los 61 movimientos miró fotogramas (inicio, tercio, mitad y tres cuartos del clip de Marcos) y los comparó con los pasos, músculos e imágenes inicio/final de cada ejercicio candidato de `src/data/own-exercises.json`. La columna «Aprobado (sí/no)» es el veredicto de esa auditoría; las filas «sí» ya están conectadas en la app.
>
> **Pendiente (no cambia):** la revisión de técnica de Marcos. En `inventario-122.json` sigue `coach_approved: false` y la prueba física en Android/iOS no está hecha. Esta auditoría decide qué video corresponde a qué ejercicio; no certifica que la técnica sea la que Marcos enseñaría.
>
> Regla del repositorio que se mantiene: un video nunca se asigna a un ejercicio por parecido de nombre ni en tiempo de ejecución. Cada «sí» está escrito uno por uno en `OWN_EXERCISE_VIDEOS` (y `GUIDE_VIDEOS` para los 8 del reto) en `src/lib/exerciseVideos.ts`.

Criterio de la auditoría: **sí** = mismo movimiento (misma postura y patrón); puede cambiar el implemento libre (barra/mancuerna), el apoyo (banco/piso/pared) o llevar una mini banda, siempre que los pasos escritos sigan siendo ciertos al ver el video. **no** = otro movimiento, versión unilateral/más difícil, un paso escrito que el video contradice (rodilla en la colchoneta, máquina), o un ejercicio sin equivalente.

## 1. De dónde vienen los videos

| Grupo | Dónde está | Origen | ¿Puede ir a tiendas? |
|---|---|---|---|
| **122 MP4 de Come Feliz** (61 movimientos × 2 personajes) | `assets/come-feliz/exercises/videos/` (+ portadas en `posters/`, nombres en `names.ts`, inventario en `docs/videos-ejercicios/inventario-122.json`) | **Propios de Marcos / Come Feliz.** Los hizo ChatGPT en octubre de 2026 (paquetes del 4 de oct: 18 + 24 + 80, entregados en tres ZIP; `docs/PLAN_VIDEOS_BAJO_COSTO.md`: «cuando lo hizo ChatGPT»). Son animaciones 3D realistas con dos personajes: el de Marcos y uno femenino, basados en fotos que aportó el dueño. Sin audio, 1280×720, H.264. | Sí: no son de RepDB ni de terceros. Pendiente según `inventario-122.json`: `coach_approved: false` y prueba física Android/iOS no hecha. Solo los 8 (+1 fácil) ya conectados viajan en la app (`scripts/bundle-exercise-media.js`). |
| Dibujos de RepDB (609 ejercicios) | `assets/exercises/`, `src/data/exercises.json`, `src/data/exerciseImages.ts` | **RepDB gratis** (`docs/licencias/repdb/`). Son dibujos fijos, no videos. | **No.** Solo para la vista previa de «Retos y planes»; los builds de tienda usan `src/data/store-stubs/`. Ninguno de los 122 MP4 es de RepDB. |
| Imágenes fijas de los ejercicios propios (60) | `assets/own-exercises/thumbs/`, `src/data/ownExerciseStills.ts` | Propias de la app («never RepDB»). | Sí. |

Nota sobre «variantes»: las dos variantes de cada movimiento son **dos personajes** (`-marcos` y `-mujer`), no dos versiones A/B de dificultad. La elección del personaje es preferencia de la persona, nunca se deduce de su sexo (`INSTRUCCIONES_CLAUDE_122.txt`). Por eso cada fila se decide una sola vez y vale para ambos archivos (los dos están en la app; la app muestra solo `marcos` por ahora, `DEFAULT_CHARACTER`). Marcos revisó la técnica de los 8 primeros; el resto (los 12 de glúteos y los 40 del tercer paquete) sigue **sin revisión de técnica de Marcos**.

Los nombres del video salen de `docs/videos-ejercicios/nombres-61-es-en.json`. Los candidatos salen de `src/data/own-exercises.json` (60 ejercicios) y de los 8 del reto (`squat`, `glute_bridge`, `lunge`, `pushup`, `superman`, `plank`, `jumping_jack`, `walk`; cuatro de ellos son el mismo movimiento que una entrada de la biblioteca: `CHALLENGE_EQUIVALENTS`).

## 2. Resumen de la auditoría (25 nov 2026)

- Movimientos con veredicto «sí»: **26 de 61** (25 con ejercicio propio + flexiones con rodillas como versión fácil de `pushup`). 8 ya estaban conectados (ec57f6e); **17 nuevos** conectados hoy.
- Movimientos «no»: 35 (10 tenían un candidato que no es el mismo movimiento; 25 no tienen ejercicio propio equivalente).
- Revisadas con más cuidado las 9 filas «baja» y las 7 «media»: de las 9 «baja», 8 son «no» y 1 pasó a «sí» (41, flexiones en pared = flexión inclinada); de las 7 «media», 5 son «sí» (10, 15, 25, 35, 36) y 2 «no» (50, 51).
- No salió ninguna coincidencia nueva entre los 26 videos sin candidato ni entre los 36 ejercicios sin video: se compararon uno por uno.
- Ejercicios propios (60 de la biblioteca + 8 del reto, 64 distintos): **25 con video** (21 de la biblioteca, que incluyen los 4 que son el mismo ejercicio del reto, + `lunge`, `superman`, `jumping_jack`, `walk`); **39 de la biblioteca siguen sin video** y conservan sus dos imágenes fijas.

## 3. Tabla para aprobar

| # | Clave del video | Archivos | Nombre ES / EN | Candidato(s) propio(s) | Confianza | Motivo | Aprobado (sí/no) | Auditado por Claude (por movimiento) |
|---|---|---|---|---|---|---|---|---|
| 1 | `sentadilla` | 01-sentadilla-marcos.mp4 / 01-sentadilla-mujer.mp4 | Sentadilla / Squat | `squat` (= `sentadilla-al-aire`) | alta | Mismo movimiento. YA CONECTADO (commit ec57f6e, GUIDE_VIDEOS). | **sí** | Fotogramas: de pie, brazos al frente, baja a sentadilla y sube. Mismo movimiento que `sentadilla-al-aire`. |
| 2 | `puente-gluteos` | 02-puente-gluteos-marcos.mp4 / 02-puente-gluteos-mujer.mp4 | Puente de glúteos / Glute bridge | `glute_bridge` (= `puente-de-gluteos`) | alta | Mismo movimiento. YA CONECTADO. | **sí** | Boca arriba, pies apoyados, la cadera sube y baja. Coincide con los pasos. |
| 3 | `zancada` | 03-zancada-marcos.mp4 / 03-zancada-mujer.mp4 | Zancada al frente / Forward lunge | `lunge` | alta | Zancada al frente = reto. YA CONECTADO. No es la `zancada-hacia-atras`. | **sí** | Paso al frente con el pie delantero que viaja y vuelve. Es la zancada al frente del reto (no la de atrás). |
| 4 | `flexiones` | 04-flexiones-marcos.mp4 / 04-flexiones-mujer.mp4 | Flexiones / Push-up | `pushup` (= `flexion-en-el-piso`) | alta | Mismo movimiento. YA CONECTADO. | **sí** | Plancha alta, codos doblan y el pecho baja. Mismo movimiento. |
| 5 | `flexiones-rodillas` | 05-flexiones-rodillas-marcos.mp4 / 05-flexiones-rodillas-mujer.mp4 | Flexiones con rodillas apoyadas / Knee push-up | — | — | YA CONECTADO solo como versión fácil de `pushup` (EASIER_VIDEOS); la biblioteca propia no tiene entrada de flexión de rodillas. | **sí** | Solo como versión fácil de `pushup` (EASIER_VIDEOS); no hay ejercicio propio de flexión de rodillas, así que no se agrega otro enlace. |
| 6 | `superman` | 06-superman-marcos.mp4 / 06-superman-mujer.mp4 | Superman / Superman | `superman` | alta | Mismo movimiento. YA CONECTADO. | **sí** | Boca abajo, brazos y piernas se elevan a la vez. Mismo movimiento. |
| 7 | `plancha` | 07-plancha-marcos.mp4 / 07-plancha-mujer.mp4 | Plancha / Forearm plank | `plancha-en-antebrazos` (= `plank`) | alta | Plancha en antebrazos. YA CONECTADO. | **sí** | Plancha sobre antebrazos, cuerpo en línea, casi estática. Mismo ejercicio. |
| 8 | `saltos-tijera` | 08-saltos-tijera-marcos.mp4 / 08-saltos-tijera-mujer.mp4 | Saltos de tijera / Jumping jacks | `jumping_jack` | alta | Mismo movimiento. YA CONECTADO. | **sí** | Salto abriendo piernas y brazos sobre la cabeza. Mismo movimiento. |
| 9 | `caminata` | 09-caminata-marcos.mp4 / 09-caminata-mujer.mp4 | Caminata rápida / Brisk walking | `walk` | alta | Caminata rápida del reto. YA CONECTADO. No es `caminata-con-mancuernas` (farmer carry). | **sí** | Marcha de lado con balanceo de brazos; es la caminata rápida del reto, no la caminata con mancuernas. |
| 10 | `hip-thrust` | 10-hip-thrust-marcos.mp4 / 10-hip-thrust-mujer.mp4 | Hip thrust en banco con mancuerna / Dumbbell bench hip thrust | `empuje-de-cadera-con-barra` | media | Mismo patrón (hip thrust en banco) pero el video usa mancuerna y la entrada usa barra. | **sí** | Espalda alta en el banco, mancuerna sobre la cadera, la cadera sube hasta alinear hombros-cadera-rodillas: mismo hip thrust. Cambia el implemento (mancuerna en vez de barra); el movimiento es idéntico y los pasos escritos siguen siendo ciertos. |
| 11 | `puente-una-pierna` | 11-puente-una-pierna-marcos.mp4 / 11-puente-una-pierna-mujer.mp4 | Puente de glúteos a una pierna / Single-leg glute bridge | `puente-de-gluteos` | baja | Es una variante a una pierna del puente; la entrada propia es la versión de dos pies. | **no** | Puente con una pierna levantada y la rodilla al pecho: movimiento unilateral y más difícil. El ejercicio propio pide «los dos pies». |
| 12 | `patada-cuadrupedia` | 12-patada-cuadrupedia-marcos.mp4 / 12-patada-cuadrupedia-mujer.mp4 | Patada de glúteo en cuadrupedia / Quadruped bent-knee hip extension | `patada-de-gluteo-en-cuatro` | alta | Extensión de cadera en cuatro apoyos; mismo movimiento. | **sí** | En cuatro apoyos, la rodilla doblada sube con el muslo y vuelve: coincide con el paso 2 de `patada-de-gluteo-en-cuatro`. |
| 13 | `abduccion-cuadrupedia` | 13-abduccion-cuadrupedia-marcos.mp4 / 13-abduccion-cuadrupedia-mujer.mp4 | Abducción de cadera en cuadrupedia / Fire hydrant | — | — | Fire hydrant: no hay entrada propia equivalente (`abduccion-en-maquina` es otra máquina). | **no** | Fire hydrant (abducción de cadera con rodilla doblada): el muslo se abre a un lado. No hay ejercicio propio igual; `patada-de-gluteo-en-cuatro` es extensión hacia atrás. |
| 14 | `almeja-banda` | 14-almeja-banda-marcos.mp4 / 14-almeja-banda-mujer.mp4 | Almeja con mini banda / Banded clamshell | — | — | Sin entrada propia equivalente. | **no** | Tumbada de lado con mini banda, la rodilla superior se abre. Sin equivalente propio. |
| 15 | `caminata-lateral-banda` | 15-caminata-lateral-banda-marcos.mp4 / 15-caminata-lateral-banda-mujer.mp4 | Caminata lateral con mini banda / Lateral mini-band walk | `paso-lateral-en-semisentadilla` | media | Mismo paso lateral en semisentadilla; el video usa mini banda y la entrada no pide equipo. | **sí** | Semisentadilla con pasos cortos laterales (frontal a cámara) que coincide con los pasos. Lleva mini banda en las rodillas, que el texto propio no menciona; el movimiento es el mismo. |
| 16 | `sentadilla-sumo-mancuerna` | 16-sentadilla-sumo-mancuerna-marcos.mp4 / 16-sentadilla-sumo-mancuerna-mujer.mp4 | Sentadilla sumo con mancuerna / Dumbbell sumo squat | `sentadilla-goblet` | baja | Sentadilla con mancuerna al pecho, pero con postura sumo; no es la misma. | **no** | Postura sumo con la mancuerna colgando entre las piernas; `sentadilla-goblet` es mancuerna al pecho con pies a ancho de hombros. |
| 17 | `sentadilla-bulgara` | 17-sentadilla-bulgara-marcos.mp4 / 17-sentadilla-bulgara-mujer.mp4 | Sentadilla búlgara / Bulgarian split squat | — | — | Sin entrada propia equivalente. | **no** | Sentadilla con pie trasero en banco. Sin equivalente propio. |
| 18 | `zancada-atras` | 18-zancada-atras-marcos.mp4 / 18-zancada-atras-mujer.mp4 | Zancada hacia atrás / Reverse lunge | `zancada-hacia-atras` | alta | Reverse lunge; mismo movimiento. | **sí** | El pie delantero queda fijo y el otro da un paso atrás; ambas rodillas flexionan y se vuelve empujando. Reverse lunge confirmado frente a la zancada al frente (fila 3). |
| 19 | `peso-muerto-rumano` | 19-peso-muerto-rumano-marcos.mp4 / 19-peso-muerto-rumano-mujer.mp4 | Peso muerto rumano con mancuernas / Dumbbell Romanian deadlift | `peso-muerto-rumano-con-mancuernas` | alta | Mismo movimiento y mismo equipo. | **sí** | Mancuernas frente a muslos, cadera atrás con rodillas suaves, vuelve apretando glúteos. Mismos pasos y equipo. |
| 20 | `subida-banco` | 20-subida-banco-marcos.mp4 / 20-subida-banco-mujer.mp4 | Subida al banco / Step-up | — | — | Sin entrada propia equivalente. | **no** | Subida a un cajón con un pie. Sin equivalente propio. |
| 21 | `frog-pump` | 21-frog-pump-marcos.mp4 / 21-frog-pump-mujer.mp4 | Frog pump / Frog pump | — | — | Sin entrada propia equivalente (`puente-de-gluteos` es otra técnica). | **no** | Boca arriba con plantas juntas y rodillas abiertas. Técnica distinta de `puente-de-gluteos`. |
| 22 | `sentadilla-goblet` | 22-sentadilla-goblet-marcos.mp4 / 22-sentadilla-goblet-mujer.mp4 | Sentadilla goblet con mancuerna / Dumbbell goblet squat | `sentadilla-goblet` | alta | Mismo movimiento y mismo equipo. | **sí** | Mancuerna frente al pecho, baja y sube sin soltarla. Mismos pasos y equipo. |
| 23 | `sentadilla-frontal-mancuernas` | 23-sentadilla-frontal-mancuernas-marcos.mp4 / 23-sentadilla-frontal-mancuernas-mujer.mp4 | Sentadilla frontal con dos mancuernas / Double-dumbbell front squat | `sentadilla-goblet` | baja | Sentadilla con peso al frente, pero con dos mancuernas en los hombros. | **no** | Dos mancuernas apoyadas en los hombros; `sentadilla-goblet` es una sola mancuerna al pecho y ya tiene su video (22). |
| 24 | `zancada-lateral-mancuernas` | 24-zancada-lateral-mancuernas-marcos.mp4 / 24-zancada-lateral-mancuernas-mujer.mp4 | Zancada lateral con mancuernas / Dumbbell lateral lunge | — | — | Sin entrada propia equivalente (`paso-lateral-en-semisentadilla` es caminata, no zancada). | **no** | Zancada lateral con mancuernas colgando. Sin equivalente propio. |
| 25 | `press-pecho-mancuernas` | 25-press-pecho-mancuernas-marcos.mp4 / 25-press-pecho-mancuernas-mujer.mp4 | Press de pecho con mancuernas en banco plano / Flat-bench dumbbell chest press | `press-de-pecho-en-el-piso` | media | Press con mancuernas; el video está en banco plano y la entrada es en el piso (rango distinto). | **sí** | Boca arriba con rodillas dobladas, mancuernas empujan hacia arriba sin chocar y bajan. Es el mismo press; el video está en banco plano (más recorrido) y el ejercicio propio en el piso. |
| 26 | `press-inclinado-mancuernas` | 26-press-inclinado-mancuernas-marcos.mp4 / 26-press-inclinado-mancuernas-mujer.mp4 | Press inclinado con mancuernas / Incline dumbbell chest press | — | — | Sin entrada propia equivalente. | **no** | Press en banco inclinado. Sin equivalente propio (`press-plano-con-barra` es plano y con barra). |
| 27 | `curl-martillo` | 27-curl-martillo-marcos.mp4 / 27-curl-martillo-mujer.mp4 | Curl martillo con mancuernas / Dumbbell hammer curl | `curl-martillo` | alta | Mismo movimiento y mismo equipo. | **sí** | De pie, mancuernas con palmas hacia dentro, el codo flexiona sin girar la muñeca. Mismo curl martillo. |
| 28 | `remo-unilateral-banco` | 28-remo-unilateral-banco-marcos.mp4 / 28-remo-unilateral-banco-mujer.mp4 | Remo unilateral con mancuerna y apoyo en banco / Bench-supported single-arm dumbbell row | `remo-a-una-mano` | alta | Remo a una mano con mancuerna y apoyo de la mano libre. | **sí** | Rodilla y mano libre apoyadas en el banco, la mancuerna sube con el codo hacia la cadera. Coincide con `remo-a-una-mano`. |
| 29 | `peso-muerto-unilateral` | 29-peso-muerto-unilateral-marcos.mp4 / 29-peso-muerto-unilateral-mujer.mp4 | Peso muerto rumano a una pierna con mancuerna / Single-leg dumbbell Romanian deadlift | `peso-muerto-rumano-con-mancuernas` | baja | Variante a una pierna; la entrada es a dos piernas. | **no** | Equilibrio sobre una pierna con la otra extendida atrás; el ejercicio propio es con ambos pies en el piso. |
| 30 | `encogimiento-mancuernas` | 30-encogimiento-mancuernas-marcos.mp4 / 30-encogimiento-mancuernas-mujer.mp4 | Encogimiento de hombros con mancuernas / Dumbbell shrug | — | — | Sin entrada propia equivalente. | **no** | Encogimiento de hombros: movimiento muy corto. Sin equivalente propio. |
| 31 | `extension-triceps-sobre-cabeza` | 31-extension-triceps-sobre-cabeza-marcos.mp4 / 31-extension-triceps-sobre-cabeza-mujer.mp4 | Extensión de tríceps sobre la cabeza con mancuerna / Overhead dumbbell triceps extension | `extension-de-triceps-con-mancuerna` | alta | Mismo movimiento (sobre la cabeza con mancuerna). | **sí** | De pie, la mancuerna a dos manos detrás de la cabeza, los codos flexionan y estiran. Coincide con los tres pasos. |
| 32 | `patada-triceps` | 32-patada-triceps-marcos.mp4 / 32-patada-triceps-mujer.mp4 | Patada de tríceps con mancuerna / Dumbbell triceps kickback | — | — | Sin entrada propia equivalente. | **no** | Patada de tríceps inclinado hacia delante. Distinta de la extensión sobre la cabeza. |
| 33 | `elevacion-diagonal` | 33-elevacion-diagonal-marcos.mp4 / 33-elevacion-diagonal-mujer.mp4 | Elevación diagonal con mancuerna / Dumbbell diagonal raise | `elevacion-lateral-con-mancuernas` | baja | Parecido (elevación de hombro) pero el plano es otro. | **no** | La mancuerna cruza al frente en diagonal hasta el pecho: plano frontal/diagonal, no la apertura lateral de `elevacion-lateral-con-mancuernas`. |
| 34 | `elevacion-frontal` | 34-elevacion-frontal-marcos.mp4 / 34-elevacion-frontal-mujer.mp4 | Elevación frontal con mancuernas / Dumbbell front raise | — | — | Sin entrada propia equivalente. | **no** | Elevación frontal con dos mancuernas. Sin equivalente propio. |
| 35 | `apertura-inversa-banco` | 35-apertura-inversa-banco-marcos.mp4 / 35-apertura-inversa-banco-mujer.mp4 | Apertura inversa con mancuernas en banco inclinado / Incline-bench dumbbell reverse fly | `apertura-posterior-con-mancuernas` | media | Mismo movimiento; el video usa banco inclinado y la entrada es inclinado de pie. | **sí** | Torso inclinado apoyado en banco inclinado, los brazos se abren con codos suaves y bajan sin cambiar el ángulo. Mismo movimiento; la inclinación va apoyada en el banco en vez de sostenida de pie. |
| 36 | `curl-biceps-sentado` | 36-curl-biceps-sentado-marcos.mp4 / 36-curl-biceps-sentado-mujer.mp4 | Curl de bíceps sentado con mancuernas / Seated dumbbell biceps curl | `curl-con-mancuernas` | media | Mismo curl; el video es sentado y la entrada no indica postura. | **sí** | Sentado con respaldo, codos pegados al cuerpo, las mancuernas suben al hombro y bajan sin balanceo. Mismo curl; el ejercicio propio no fija la postura. |
| 37 | `elevacion-lateral` | 37-elevacion-lateral-marcos.mp4 / 37-elevacion-lateral-mujer.mp4 | Elevación lateral con mancuernas / Dumbbell lateral raise | `elevacion-lateral-con-mancuernas` | alta | Mismo movimiento y mismo equipo. | **sí** | Brazos abren a los lados hasta la altura de los hombros y bajan. Mismo movimiento y equipo. |
| 38 | `flexion-munecas` | 38-flexion-munecas-marcos.mp4 / 38-flexion-munecas-mujer.mp4 | Flexión de muñecas con mancuernas / Dumbbell wrist curl | — | — | Sin entrada propia equivalente. | **no** | Antebrazos sobre banco. Sin equivalente propio. |
| 39 | `extension-munecas` | 39-extension-munecas-marcos.mp4 / 39-extension-munecas-mujer.mp4 | Extensión de muñecas con mancuernas / Dumbbell wrist extension | — | — | Sin entrada propia equivalente. | **no** | Antebrazos sobre banco. Sin equivalente propio. |
| 40 | `bird-dog` | 40-bird-dog-marcos.mp4 / 40-bird-dog-mujer.mp4 | Bird dog: brazo y pierna contrarios / Bird dog: opposite arm and leg | — | — | Sin entrada propia equivalente. | **no** | Cuadrupedia, brazo y pierna contrarios se extienden. Sin equivalente propio (`bicho-muerto` es boca arriba). |
| 41 | `flexiones-pared` | 41-flexiones-pared-marcos.mp4 / 41-flexiones-pared-mujer.mp4 | Flexiones en pared / Wall push-up | `flexion-inclinada` | baja | Es una flexión inclinada llevada a la pared; la entrada usa una superficie firme baja. | **sí** | Manos en una superficie firme que no se mueve (la pared), cuerpo en línea, el pecho baja y se empuja. Es la flexión inclinada con la inclinación más vertical (la más fácil). |
| 42 | `postura-nino` | 42-postura-nino-marcos.mp4 / 42-postura-nino-mujer.mp4 | Postura del niño / Child’s pose | — | — | Sin entrada propia equivalente. | **no** | Postura del niño, casi estática. Sin equivalente propio. |
| 43 | `elevacion-contralateral-prono` | 43-elevacion-contralateral-prono-marcos.mp4 / 43-elevacion-contralateral-prono-mujer.mp4 | Elevación contralateral de brazo y pierna en el suelo / Prone contralateral arm and leg raise | `superman` | baja | Parecido (boca abajo, levantar brazo/pierna) pero contralateral; `superman` ya tiene su video. | **no** | Boca abajo con brazo y pierna contrarios: distinto de `superman` (todo a la vez), que ya tiene video (6). |
| 44 | `crunch` | 44-crunch-marcos.mp4 / 44-crunch-mujer.mp4 | Crunch abdominal / Abdominal crunch | — | — | Sin entrada propia equivalente. | **no** | Crunch con manos detrás de la cabeza. Sin equivalente propio (`toques-de-talon` lleva la mano al talón; `abdominal-en-maquina` es otra máquina). |
| 45 | `crunch-inverso` | 45-crunch-inverso-marcos.mp4 / 45-crunch-inverso-mujer.mp4 | Crunch abdominal inverso / Reverse crunch | — | — | Sin entrada propia equivalente. | **no** | Rodillas a 90° hacia arriba y la cadera sube. Sin equivalente propio. |
| 46 | `plancha-lateral-rodillas` | 46-plancha-lateral-rodillas-marcos.mp4 / 46-plancha-lateral-rodillas-mujer.mp4 | Plancha lateral con rodillas apoyadas / Knee-supported side plank | `plancha-lateral-corta` | alta | Plancha lateral con rodillas apoyadas; mismo movimiento. | **sí** | De lado con rodillas dobladas, el antebrazo apoya y la cadera sube. Mismo movimiento. |
| 47 | `plancha-lateral-piernas` | 47-plancha-lateral-piernas-marcos.mp4 / 47-plancha-lateral-piernas-mujer.mp4 | Plancha lateral con piernas extendidas / Straight-leg side plank | — | — | Versión con piernas extendidas; la entrada propia es la de rodillas (ya tiene su video). | **no** | Plancha lateral con piernas rectas: otra versión; la propia es la de rodillas (ya con video 46). |
| 48 | `elevacion-talones-pared` | 48-elevacion-talones-pared-marcos.mp4 / 48-elevacion-talones-pared-mujer.mp4 | Elevación de talones con apoyo en pared / Wall-supported calf raise | `elevacion-de-talones-de-pie` | alta | Elevación de talones con una mano en la pared; mismos pasos. | **sí** | Una mano en la pared, los talones suben y bajan despacio. Mismos pasos. |
| 49 | `estiramiento-pantorrilla` | 49-estiramiento-pantorrilla-marcos.mp4 / 49-estiramiento-pantorrilla-mujer.mp4 | Estiramiento de pantorrilla en pared / Wall calf stretch | `estiramiento-de-pantorrilla-en-pared` | alta | Mismo estiramiento. | **sí** | Manos en la pared, un pie atrás con el talón en el piso, el cuerpo se inclina. Mismo estiramiento. |
| 50 | `estiramiento-pecho` | 50-estiramiento-pecho-marcos.mp4 / 50-estiramiento-pecho-mujer.mp4 | Estiramiento de pecho de pie / Standing chest stretch | `estiramiento-de-pecho-en-marco` | media | Mismo músculo; el video es de pie y la entrada es con apoyo en un marco. | **no** | Fotogramas: de pie con los brazos a los lados girando las palmas hacia fuera; no hay apoyo en un marco ni paso al frente. Es otro movimiento que `estiramiento-de-pecho-en-marco`. |
| 51 | `estiramiento-flexor-cadera-zancada` | 51-estiramiento-flexor-cadera-zancada-marcos.mp4 / 51-estiramiento-flexor-cadera-zancada-mujer.mp4 | Estiramiento de flexor de cadera en zancada / Standing lunge hip flexor stretch | `estiramiento-de-cadera-arrodillado` | media | Mismo estiramiento; el video es en zancada y la entrada es con rodilla apoyada. | **no** | Zancada de pie con la rodilla trasera estirada; el ejercicio propio pide apoyar una rodilla en la colchoneta, así que el video contradice el paso 1. |
| 52 | `estiramiento-cadera-90-banco` | 52-estiramiento-cadera-90-banco-marcos.mp4 / 52-estiramiento-cadera-90-banco-mujer.mp4 | Estiramiento de rotadores de cadera con apoyo en banco / Supine hip rotator stretch with bench support | — | — | Sin entrada propia equivalente. | **no** | Boca arriba con tobillo sobre la rodilla (figura 4) y banco. Sin equivalente propio. |
| 53 | `estiramiento-triceps` | 53-estiramiento-triceps-marcos.mp4 / 53-estiramiento-triceps-mujer.mp4 | Estiramiento de tríceps sobre la cabeza / Overhead triceps stretch | — | — | Sin entrada propia equivalente. | **no** | De pie, codo detrás de la cabeza. Sin equivalente propio. |
| 54 | `estiramiento-mariposa` | 54-estiramiento-mariposa-marcos.mp4 / 54-estiramiento-mariposa-mujer.mp4 | Estiramiento de mariposa sentado / Seated butterfly stretch | — | — | Sin entrada propia equivalente. | **no** | Sentado con plantas juntas. Sin equivalente propio. |
| 55 | `perro-boca-abajo` | 55-perro-boca-abajo-marcos.mp4 / 55-perro-boca-abajo-mujer.mp4 | Perro boca abajo / Downward-facing dog | — | — | Sin entrada propia equivalente. | **no** | Pasa de plancha a perro boca abajo. Sin equivalente propio (`levantarse-del-piso-sin-salto` es caminar con las manos, otra secuencia). |
| 56 | `extension-rodilla-sentado` | 56-extension-rodilla-sentado-marcos.mp4 / 56-extension-rodilla-sentado-mujer.mp4 | Extensión de rodilla sentado sin peso / Unweighted seated knee extension | `extension-de-rodilla` | baja | Misma articulación, pero la entrada es en máquina y el video es sin peso. | **no** | Sentado en silla y sin peso, la pierna se estira; el ejercicio propio es en máquina con rodillo ajustado y los pasos hablan de ella. |
| 57 | `plancha-alta-rotacion` | 57-plancha-alta-rotacion-marcos.mp4 / 57-plancha-alta-rotacion-mujer.mp4 | Plancha alta con rotación torácica / High plank with thoracic rotation | `plancha-en-antebrazos` | baja | Plancha, pero alta y con rotación; no es la misma. | **no** | Plancha alta con giro de torso y brazo al techo; no es la plancha en antebrazos. |
| 58 | `movilidad-tobillo-pared` | 58-movilidad-tobillo-pared-marcos.mp4 / 58-movilidad-tobillo-pared-mujer.mp4 | Movilidad de tobillo con apoyo en pared y giro de cadera / Wall-supported ankle mobility with hip rotation | — | — | Sin entrada propia equivalente. | **no** | Junto a la pared, rodilla elevada con giro de cadera. Sin equivalente propio. |
| 59 | `equilibrio-una-pierna` | 59-equilibrio-una-pierna-marcos.mp4 / 59-equilibrio-una-pierna-mujer.mp4 | Equilibrio sobre una pierna / Single-leg balance | — | — | Sin entrada propia equivalente. | **no** | Elevación de rodilla en equilibrio. Sin equivalente propio. |
| 60 | `marcha-sentado` | 60-marcha-sentado-marcos.mp4 / 60-marcha-sentado-mujer.mp4 | Marcha sentado con rodilla flexionada / Seated bent-knee march | — | — | Sin entrada propia equivalente. | **no** | Sentado, rodillas se elevan alternas. Sin equivalente propio. |
| 61 | `estiramiento-biceps-sentado` | 61-estiramiento-biceps-sentado-marcos.mp4 / 61-estiramiento-biceps-sentado-mujer.mp4 | Estiramiento de bíceps sentado / Seated biceps stretch | — | — | Sin entrada propia equivalente. | **no** | Sentado en el piso con manos atrás. Sin equivalente propio. |

## 4. Videos que siguen sin ejercicio propio

Veredicto «no» por no existir en `own-exercises.json` (ni en el reto) un ejercicio igual. Quedan guardados sin usar; si Marcos o ChatGPT crean la entrada de ejercicio (con su texto revisado), se conecta con una línea en `OWN_EXERCISE_VIDEOS`.

13 `abduccion-cuadrupedia`, 14 `almeja-banda`, 17 `sentadilla-bulgara`, 20 `subida-banco`, 21 `frog-pump`, 24 `zancada-lateral-mancuernas`, 26 `press-inclinado-mancuernas`, 30 `encogimiento-mancuernas`, 32 `patada-triceps`, 34 `elevacion-frontal`, 38 `flexion-munecas`, 39 `extension-munecas`, 40 `bird-dog`, 42 `postura-nino`, 44 `crunch`, 45 `crunch-inverso`, 47 `plancha-lateral-piernas`, 52 `estiramiento-cadera-90-banco`, 53 `estiramiento-triceps`, 54 `estiramiento-mariposa`, 55 `perro-boca-abajo`, 58 `movilidad-tobillo-pared`, 59 `equilibrio-una-pierna`, 60 `marcha-sentado`, 61 `estiramiento-biceps-sentado`.

Con candidato descartado («no» tras mirar los fotogramas): 11 `puente-una-pierna`, 16 `sentadilla-sumo-mancuerna`, 23 `sentadilla-frontal-mancuernas`, 29 `peso-muerto-unilateral`, 33 `elevacion-diagonal`, 43 `elevacion-contralateral-prono`, 50 `estiramiento-pecho`, 51 `estiramiento-flexor-cadera-zancada`, 56 `extension-rodilla-sentado`, 57 `plancha-alta-rotacion`.

## 5. Ejercicios propios sin video (39)

Siguen con sus dos imágenes fijas propias. Son los que ChatGPT cubre en su punto h (videos nuevos, un solo personaje, reutilizando primero).

- `puente-con-mancuerna`
- `abduccion-en-maquina`
- `extension-de-cadera-en-maquina`
- `peso-muerto-rumano-en-smith`
- `prensa-de-piernas`
- `extension-de-rodilla`
- `curl-femoral-sentado`
- `sentadilla-con-barra`
- `pantorrilla-en-maquina-sentado`
- `pantorrilla-en-maquina-de-pie`
- `remo-inclinado-con-mancuernas`
- `levantamiento-en-w`
- `jalon-al-pecho-en-maquina`
- `remo-en-maquina-con-apoyo`
- `remo-con-barra`
- `dominada-asistida`
- `press-de-pecho-en-maquina`
- `press-plano-con-barra`
- `apertura-en-maquina`
- `press-de-hombros-con-mancuernas`
- `press-de-hombros-en-maquina`
- `apertura-posterior-en-maquina`
- `press-vertical-con-barra`
- `curl-con-barra`
- `curl-en-maquina`
- `extension-de-triceps-en-maquina`
- `press-cerrado-con-barra`
- `bicho-muerto`
- `toques-de-talon`
- `abdominal-en-maquina`
- `rotacion-de-torso-en-maquina`
- `elevacion-de-rodillas-en-estacion`
- `rodar-barra-desde-rodillas`
- `levantarse-del-piso-sin-salto`
- `caminata-con-mancuernas`
- `peso-muerto-con-barra`
- `remo-en-maquina-de-aire`
- `estiramiento-de-cadera-arrodillado`
- `estiramiento-de-pecho-en-marco`

## 6. Cómo está conectado

1. `src/lib/exerciseVideos.ts`: `OWN_EXERCISE_VIDEOS` (id del ejercicio propio → clave del video, uno por uno) y `GUIDE_VIDEOS` (los 8 del reto). `ownExerciseVideo(id, personaje)` los consulta; `OwnExerciseMedia` lo usa con el id canónico (`canonicalOwnId`). No hay coincidencia por nombre.
2. `node scripts/bundle-exercise-media.js` regenera `src/data/exerciseMediaBundled.ts` con los videos enlazados (26 movimientos, 52 MP4 y 52 portadas, ambos personajes). Los requires son rutas literales: Metro solo guarda la referencia al archivo; un MP4 se lee cuando la persona pulsa reproducir (un reproductor a la vez, `useDemoSlot`).
3. Builds de tienda: desde el 7 dic. 2026 (decisión del titular: «son videos hechos por IA, no necesitan permisos») llevan también estos videos; ya no hay stand-in vacío para `exerciseMediaBundled.ts` (`metro.store-stubs.js` lo trata como medio propio y `verify:store` los admite por hash). RepDB sigue fuera.
4. Pruebas: `src/lib/__tests__/ownExerciseMedia.test.ts` comprueba que cada id enlazado existe en la biblioteca, que sus archivos (video y portada, Marcos y mujer) existen y que los rechazados siguen sin video.
5. Cada video conectado suma tamaño a la app; hoy `exerciseMediaBundled.ts` lleva 50 MP4 y 50 portadas (unos 29,8 MB en el export Android de tienda, medido el 7 dic. 2026), en todas las builds.
