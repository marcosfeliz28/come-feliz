# Mapa de videos de ejercicios (borrador)

> **BORRADOR — Marcos aprueba cada fila; nada se conecta hasta su aprobación.**
>
> Regla del repositorio: un video nunca se asigna a un ejercicio por parecido de nombre de forma automática. Esta tabla es solo una propuesta de Claude; la columna «Aprobado (sí/no)» está vacía a propósito. Hasta que Marcos la llene, no se toca `GUIDE_VIDEOS` ni ningún otro enlace.

## 1. De dónde vienen los videos

| Grupo | Dónde está | Origen | ¿Puede ir a tiendas? |
|---|---|---|---|
| **122 MP4 de Come Feliz** (61 movimientos × 2 personajes) | `assets/come-feliz/exercises/videos/` (+ portadas en `posters/`, nombres en `names.ts`, inventario en `docs/videos-ejercicios/inventario-122.json`) | **Propios de Marcos / Come Feliz.** Los hizo ChatGPT en octubre de 2026 (paquetes del 4 de oct: 18 + 24 + 80, entregados en tres ZIP; `docs/PLAN_VIDEOS_BAJO_COSTO.md`: «cuando lo hizo ChatGPT»). Son animaciones 3D realistas con dos personajes: el de Marcos y uno femenino, basados en fotos que aportó el dueño. Sin audio, 1280×720, H.264. | Sí: no son de RepDB ni de terceros. Pendiente según `inventario-122.json`: `coach_approved: false` y prueba física Android/iOS no hecha. Solo los 8 (+1 fácil) ya conectados viajan en la app (`scripts/bundle-exercise-media.js`). |
| Dibujos de RepDB (609 ejercicios) | `assets/exercises/`, `src/data/exercises.json`, `src/data/exerciseImages.ts` | **RepDB gratis** (`docs/licencias/repdb/`). Son dibujos fijos, no videos. | **No.** Solo para la vista previa de «Retos y planes»; los builds de tienda usan `src/data/store-stubs/`. Ninguno de los 122 MP4 es de RepDB. |
| Imágenes fijas de los ejercicios propios (60) | `assets/own-exercises/thumbs/`, `src/data/ownExerciseStills.ts` | Propias de la app («never RepDB»). | Sí. |

Nota sobre «variantes»: las dos variantes de cada movimiento son **dos personajes** (`-marcos` y `-mujer`), no dos versiones A/B de dificultad. La elección del personaje es preferencia de la persona, nunca se deduce de su sexo (`INSTRUCCIONES_CLAUDE_122.txt`). Por eso cada fila se aprueba una sola vez y vale para ambos archivos. Marcos aprobó la técnica de los 8 ya conectados; el resto de los 122 (los 12 de glúteos y los 40 del tercer paquete) **no están revisados**.

Los nombres del video salen de `docs/videos-ejercicios/nombres-61-es-en.json`. Los candidatos salen de `src/data/own-exercises.json` (60 ejercicios) y de los 8 del reto (`squat`, `glute_bridge`, `lunge`, `pushup`, `superman`, `plank`, `jumping_jack`, `walk`; cuatro de ellos son el mismo movimiento que una entrada de la biblioteca: `CHALLENGE_EQUIVALENTS`).

## 2. Resumen

- Videos con candidato: 35 de 61 (alta 19, media 7, baja 9); de las altas, 8 ya están conectadas.
- Videos sin candidato propio: 26.
- Ejercicios propios sin video: 36 de 60 de la biblioteca (los 8 del reto tienen todos video).

Criterio: **alta** = mismo movimiento y mismo equipo; **media** = mismo movimiento con una diferencia (equipo, postura, apoyo) que Marcos debe aceptar o rechazar; **baja** = solo parecido, probablemente no conviene conectarlo.

## 3. Tabla para aprobar

| # | Clave del video | Archivos | Nombre ES / EN | Candidato(s) propio(s) | Confianza | Motivo | Aprobado (sí/no) |
|---|---|---|---|---|---|---|---|
| 1 | `sentadilla` | 01-sentadilla-marcos.mp4 / 01-sentadilla-mujer.mp4 | Sentadilla / Squat | `squat` (= `sentadilla-al-aire`) | alta | Mismo movimiento. YA CONECTADO (commit ec57f6e, GUIDE_VIDEOS). | |
| 2 | `puente-gluteos` | 02-puente-gluteos-marcos.mp4 / 02-puente-gluteos-mujer.mp4 | Puente de glúteos / Glute bridge | `glute_bridge` (= `puente-de-gluteos`) | alta | Mismo movimiento. YA CONECTADO. | |
| 3 | `zancada` | 03-zancada-marcos.mp4 / 03-zancada-mujer.mp4 | Zancada al frente / Forward lunge | `lunge` | alta | Zancada al frente = reto. YA CONECTADO. No es la `zancada-hacia-atras`. | |
| 4 | `flexiones` | 04-flexiones-marcos.mp4 / 04-flexiones-mujer.mp4 | Flexiones / Push-up | `pushup` (= `flexion-en-el-piso`) | alta | Mismo movimiento. YA CONECTADO. | |
| 5 | `flexiones-rodillas` | 05-flexiones-rodillas-marcos.mp4 / 05-flexiones-rodillas-mujer.mp4 | Flexiones con rodillas apoyadas / Knee push-up | — | — | YA CONECTADO solo como versión fácil de `pushup` (EASIER_VIDEOS); la biblioteca propia no tiene entrada de flexión de rodillas. | |
| 6 | `superman` | 06-superman-marcos.mp4 / 06-superman-mujer.mp4 | Superman / Superman | `superman` | alta | Mismo movimiento. YA CONECTADO. | |
| 7 | `plancha` | 07-plancha-marcos.mp4 / 07-plancha-mujer.mp4 | Plancha / Forearm plank | `plancha-en-antebrazos` (= `plank`) | alta | Plancha en antebrazos. YA CONECTADO. | |
| 8 | `saltos-tijera` | 08-saltos-tijera-marcos.mp4 / 08-saltos-tijera-mujer.mp4 | Saltos de tijera / Jumping jacks | `jumping_jack` | alta | Mismo movimiento. YA CONECTADO. | |
| 9 | `caminata` | 09-caminata-marcos.mp4 / 09-caminata-mujer.mp4 | Caminata rápida / Brisk walking | `walk` | alta | Caminata rápida del reto. YA CONECTADO. No es `caminata-con-mancuernas` (farmer carry). | |
| 10 | `hip-thrust` | 10-hip-thrust-marcos.mp4 / 10-hip-thrust-mujer.mp4 | Hip thrust en banco con mancuerna / Dumbbell bench hip thrust | `empuje-de-cadera-con-barra` | media | Mismo patrón (hip thrust en banco) pero el video usa mancuerna y la entrada usa barra. | |
| 11 | `puente-una-pierna` | 11-puente-una-pierna-marcos.mp4 / 11-puente-una-pierna-mujer.mp4 | Puente de glúteos a una pierna / Single-leg glute bridge | `puente-de-gluteos` | baja | Es una variante a una pierna del puente; la entrada propia es la versión de dos pies. | |
| 12 | `patada-cuadrupedia` | 12-patada-cuadrupedia-marcos.mp4 / 12-patada-cuadrupedia-mujer.mp4 | Patada de glúteo en cuadrupedia / Quadruped bent-knee hip extension | `patada-de-gluteo-en-cuatro` | alta | Extensión de cadera en cuatro apoyos; mismo movimiento. | |
| 13 | `abduccion-cuadrupedia` | 13-abduccion-cuadrupedia-marcos.mp4 / 13-abduccion-cuadrupedia-mujer.mp4 | Abducción de cadera en cuadrupedia / Fire hydrant | — | — | Fire hydrant: no hay entrada propia equivalente (`abduccion-en-maquina` es otra máquina). | |
| 14 | `almeja-banda` | 14-almeja-banda-marcos.mp4 / 14-almeja-banda-mujer.mp4 | Almeja con mini banda / Banded clamshell | — | — | Sin entrada propia equivalente. | |
| 15 | `caminata-lateral-banda` | 15-caminata-lateral-banda-marcos.mp4 / 15-caminata-lateral-banda-mujer.mp4 | Caminata lateral con mini banda / Lateral mini-band walk | `paso-lateral-en-semisentadilla` | media | Mismo paso lateral en semisentadilla; el video usa mini banda y la entrada no pide equipo. | |
| 16 | `sentadilla-sumo-mancuerna` | 16-sentadilla-sumo-mancuerna-marcos.mp4 / 16-sentadilla-sumo-mancuerna-mujer.mp4 | Sentadilla sumo con mancuerna / Dumbbell sumo squat | `sentadilla-goblet` | baja | Sentadilla con mancuerna al pecho, pero con postura sumo; no es la misma. | |
| 17 | `sentadilla-bulgara` | 17-sentadilla-bulgara-marcos.mp4 / 17-sentadilla-bulgara-mujer.mp4 | Sentadilla búlgara / Bulgarian split squat | — | — | Sin entrada propia equivalente. | |
| 18 | `zancada-atras` | 18-zancada-atras-marcos.mp4 / 18-zancada-atras-mujer.mp4 | Zancada hacia atrás / Reverse lunge | `zancada-hacia-atras` | alta | Reverse lunge; mismo movimiento. | |
| 19 | `peso-muerto-rumano` | 19-peso-muerto-rumano-marcos.mp4 / 19-peso-muerto-rumano-mujer.mp4 | Peso muerto rumano con mancuernas / Dumbbell Romanian deadlift | `peso-muerto-rumano-con-mancuernas` | alta | Mismo movimiento y mismo equipo. | |
| 20 | `subida-banco` | 20-subida-banco-marcos.mp4 / 20-subida-banco-mujer.mp4 | Subida al banco / Step-up | — | — | Sin entrada propia equivalente. | |
| 21 | `frog-pump` | 21-frog-pump-marcos.mp4 / 21-frog-pump-mujer.mp4 | Frog pump / Frog pump | — | — | Sin entrada propia equivalente (`puente-de-gluteos` es otra técnica). | |
| 22 | `sentadilla-goblet` | 22-sentadilla-goblet-marcos.mp4 / 22-sentadilla-goblet-mujer.mp4 | Sentadilla goblet con mancuerna / Dumbbell goblet squat | `sentadilla-goblet` | alta | Mismo movimiento y mismo equipo. | |
| 23 | `sentadilla-frontal-mancuernas` | 23-sentadilla-frontal-mancuernas-marcos.mp4 / 23-sentadilla-frontal-mancuernas-mujer.mp4 | Sentadilla frontal con dos mancuernas / Double-dumbbell front squat | `sentadilla-goblet` | baja | Sentadilla con peso al frente, pero con dos mancuernas en los hombros. | |
| 24 | `zancada-lateral-mancuernas` | 24-zancada-lateral-mancuernas-marcos.mp4 / 24-zancada-lateral-mancuernas-mujer.mp4 | Zancada lateral con mancuernas / Dumbbell lateral lunge | — | — | Sin entrada propia equivalente (`paso-lateral-en-semisentadilla` es caminata, no zancada). | |
| 25 | `press-pecho-mancuernas` | 25-press-pecho-mancuernas-marcos.mp4 / 25-press-pecho-mancuernas-mujer.mp4 | Press de pecho con mancuernas en banco plano / Flat-bench dumbbell chest press | `press-de-pecho-en-el-piso` | media | Press con mancuernas; el video está en banco plano y la entrada es en el piso (rango distinto). | |
| 26 | `press-inclinado-mancuernas` | 26-press-inclinado-mancuernas-marcos.mp4 / 26-press-inclinado-mancuernas-mujer.mp4 | Press inclinado con mancuernas / Incline dumbbell chest press | — | — | Sin entrada propia equivalente. | |
| 27 | `curl-martillo` | 27-curl-martillo-marcos.mp4 / 27-curl-martillo-mujer.mp4 | Curl martillo con mancuernas / Dumbbell hammer curl | `curl-martillo` | alta | Mismo movimiento y mismo equipo. | |
| 28 | `remo-unilateral-banco` | 28-remo-unilateral-banco-marcos.mp4 / 28-remo-unilateral-banco-mujer.mp4 | Remo unilateral con mancuerna y apoyo en banco / Bench-supported single-arm dumbbell row | `remo-a-una-mano` | alta | Remo a una mano con mancuerna y apoyo de la mano libre. | |
| 29 | `peso-muerto-unilateral` | 29-peso-muerto-unilateral-marcos.mp4 / 29-peso-muerto-unilateral-mujer.mp4 | Peso muerto rumano a una pierna con mancuerna / Single-leg dumbbell Romanian deadlift | `peso-muerto-rumano-con-mancuernas` | baja | Variante a una pierna; la entrada es a dos piernas. | |
| 30 | `encogimiento-mancuernas` | 30-encogimiento-mancuernas-marcos.mp4 / 30-encogimiento-mancuernas-mujer.mp4 | Encogimiento de hombros con mancuernas / Dumbbell shrug | — | — | Sin entrada propia equivalente. | |
| 31 | `extension-triceps-sobre-cabeza` | 31-extension-triceps-sobre-cabeza-marcos.mp4 / 31-extension-triceps-sobre-cabeza-mujer.mp4 | Extensión de tríceps sobre la cabeza con mancuerna / Overhead dumbbell triceps extension | `extension-de-triceps-con-mancuerna` | alta | Mismo movimiento (sobre la cabeza con mancuerna). | |
| 32 | `patada-triceps` | 32-patada-triceps-marcos.mp4 / 32-patada-triceps-mujer.mp4 | Patada de tríceps con mancuerna / Dumbbell triceps kickback | — | — | Sin entrada propia equivalente. | |
| 33 | `elevacion-diagonal` | 33-elevacion-diagonal-marcos.mp4 / 33-elevacion-diagonal-mujer.mp4 | Elevación diagonal con mancuerna / Dumbbell diagonal raise | `elevacion-lateral-con-mancuernas` | baja | Parecido (elevación de hombro) pero el plano es otro. | |
| 34 | `elevacion-frontal` | 34-elevacion-frontal-marcos.mp4 / 34-elevacion-frontal-mujer.mp4 | Elevación frontal con mancuernas / Dumbbell front raise | — | — | Sin entrada propia equivalente. | |
| 35 | `apertura-inversa-banco` | 35-apertura-inversa-banco-marcos.mp4 / 35-apertura-inversa-banco-mujer.mp4 | Apertura inversa con mancuernas en banco inclinado / Incline-bench dumbbell reverse fly | `apertura-posterior-con-mancuernas` | media | Mismo movimiento; el video usa banco inclinado y la entrada es inclinado de pie. | |
| 36 | `curl-biceps-sentado` | 36-curl-biceps-sentado-marcos.mp4 / 36-curl-biceps-sentado-mujer.mp4 | Curl de bíceps sentado con mancuernas / Seated dumbbell biceps curl | `curl-con-mancuernas` | media | Mismo curl; el video es sentado y la entrada no indica postura. | |
| 37 | `elevacion-lateral` | 37-elevacion-lateral-marcos.mp4 / 37-elevacion-lateral-mujer.mp4 | Elevación lateral con mancuernas / Dumbbell lateral raise | `elevacion-lateral-con-mancuernas` | alta | Mismo movimiento y mismo equipo. | |
| 38 | `flexion-munecas` | 38-flexion-munecas-marcos.mp4 / 38-flexion-munecas-mujer.mp4 | Flexión de muñecas con mancuernas / Dumbbell wrist curl | — | — | Sin entrada propia equivalente. | |
| 39 | `extension-munecas` | 39-extension-munecas-marcos.mp4 / 39-extension-munecas-mujer.mp4 | Extensión de muñecas con mancuernas / Dumbbell wrist extension | — | — | Sin entrada propia equivalente. | |
| 40 | `bird-dog` | 40-bird-dog-marcos.mp4 / 40-bird-dog-mujer.mp4 | Bird dog: brazo y pierna contrarios / Bird dog: opposite arm and leg | — | — | Sin entrada propia equivalente. | |
| 41 | `flexiones-pared` | 41-flexiones-pared-marcos.mp4 / 41-flexiones-pared-mujer.mp4 | Flexiones en pared / Wall push-up | `flexion-inclinada` | baja | Es una flexión inclinada llevada a la pared; la entrada usa una superficie firme baja. | |
| 42 | `postura-nino` | 42-postura-nino-marcos.mp4 / 42-postura-nino-mujer.mp4 | Postura del niño / Child’s pose | — | — | Sin entrada propia equivalente. | |
| 43 | `elevacion-contralateral-prono` | 43-elevacion-contralateral-prono-marcos.mp4 / 43-elevacion-contralateral-prono-mujer.mp4 | Elevación contralateral de brazo y pierna en el suelo / Prone contralateral arm and leg raise | `superman` | baja | Parecido (boca abajo, levantar brazo/pierna) pero contralateral; `superman` ya tiene su video. | |
| 44 | `crunch` | 44-crunch-marcos.mp4 / 44-crunch-mujer.mp4 | Crunch abdominal / Abdominal crunch | — | — | Sin entrada propia equivalente. | |
| 45 | `crunch-inverso` | 45-crunch-inverso-marcos.mp4 / 45-crunch-inverso-mujer.mp4 | Crunch abdominal inverso / Reverse crunch | — | — | Sin entrada propia equivalente. | |
| 46 | `plancha-lateral-rodillas` | 46-plancha-lateral-rodillas-marcos.mp4 / 46-plancha-lateral-rodillas-mujer.mp4 | Plancha lateral con rodillas apoyadas / Knee-supported side plank | `plancha-lateral-corta` | alta | Plancha lateral con rodillas apoyadas; mismo movimiento. | |
| 47 | `plancha-lateral-piernas` | 47-plancha-lateral-piernas-marcos.mp4 / 47-plancha-lateral-piernas-mujer.mp4 | Plancha lateral con piernas extendidas / Straight-leg side plank | — | — | Versión con piernas extendidas; la entrada propia es la de rodillas (ya tiene su video). | |
| 48 | `elevacion-talones-pared` | 48-elevacion-talones-pared-marcos.mp4 / 48-elevacion-talones-pared-mujer.mp4 | Elevación de talones con apoyo en pared / Wall-supported calf raise | `elevacion-de-talones-de-pie` | alta | Elevación de talones con una mano en la pared; mismos pasos. | |
| 49 | `estiramiento-pantorrilla` | 49-estiramiento-pantorrilla-marcos.mp4 / 49-estiramiento-pantorrilla-mujer.mp4 | Estiramiento de pantorrilla en pared / Wall calf stretch | `estiramiento-de-pantorrilla-en-pared` | alta | Mismo estiramiento. | |
| 50 | `estiramiento-pecho` | 50-estiramiento-pecho-marcos.mp4 / 50-estiramiento-pecho-mujer.mp4 | Estiramiento de pecho de pie / Standing chest stretch | `estiramiento-de-pecho-en-marco` | media | Mismo músculo; el video es de pie y la entrada es con apoyo en un marco. | |
| 51 | `estiramiento-flexor-cadera-zancada` | 51-estiramiento-flexor-cadera-zancada-marcos.mp4 / 51-estiramiento-flexor-cadera-zancada-mujer.mp4 | Estiramiento de flexor de cadera en zancada / Standing lunge hip flexor stretch | `estiramiento-de-cadera-arrodillado` | media | Mismo estiramiento; el video es en zancada y la entrada es con rodilla apoyada. | |
| 52 | `estiramiento-cadera-90-banco` | 52-estiramiento-cadera-90-banco-marcos.mp4 / 52-estiramiento-cadera-90-banco-mujer.mp4 | Estiramiento de rotadores de cadera con apoyo en banco / Supine hip rotator stretch with bench support | — | — | Sin entrada propia equivalente. | |
| 53 | `estiramiento-triceps` | 53-estiramiento-triceps-marcos.mp4 / 53-estiramiento-triceps-mujer.mp4 | Estiramiento de tríceps sobre la cabeza / Overhead triceps stretch | — | — | Sin entrada propia equivalente. | |
| 54 | `estiramiento-mariposa` | 54-estiramiento-mariposa-marcos.mp4 / 54-estiramiento-mariposa-mujer.mp4 | Estiramiento de mariposa sentado / Seated butterfly stretch | — | — | Sin entrada propia equivalente. | |
| 55 | `perro-boca-abajo` | 55-perro-boca-abajo-marcos.mp4 / 55-perro-boca-abajo-mujer.mp4 | Perro boca abajo / Downward-facing dog | — | — | Sin entrada propia equivalente. | |
| 56 | `extension-rodilla-sentado` | 56-extension-rodilla-sentado-marcos.mp4 / 56-extension-rodilla-sentado-mujer.mp4 | Extensión de rodilla sentado sin peso / Unweighted seated knee extension | `extension-de-rodilla` | baja | Misma articulación, pero la entrada es en máquina y el video es sin peso. | |
| 57 | `plancha-alta-rotacion` | 57-plancha-alta-rotacion-marcos.mp4 / 57-plancha-alta-rotacion-mujer.mp4 | Plancha alta con rotación torácica / High plank with thoracic rotation | `plancha-en-antebrazos` | baja | Plancha, pero alta y con rotación; no es la misma. | |
| 58 | `movilidad-tobillo-pared` | 58-movilidad-tobillo-pared-marcos.mp4 / 58-movilidad-tobillo-pared-mujer.mp4 | Movilidad de tobillo con apoyo en pared y giro de cadera / Wall-supported ankle mobility with hip rotation | — | — | Sin entrada propia equivalente. | |
| 59 | `equilibrio-una-pierna` | 59-equilibrio-una-pierna-marcos.mp4 / 59-equilibrio-una-pierna-mujer.mp4 | Equilibrio sobre una pierna / Single-leg balance | — | — | Sin entrada propia equivalente. | |
| 60 | `marcha-sentado` | 60-marcha-sentado-marcos.mp4 / 60-marcha-sentado-mujer.mp4 | Marcha sentado con rodilla flexionada / Seated bent-knee march | — | — | Sin entrada propia equivalente. | |
| 61 | `estiramiento-biceps-sentado` | 61-estiramiento-biceps-sentado-marcos.mp4 / 61-estiramiento-biceps-sentado-mujer.mp4 | Estiramiento de bíceps sentado / Seated biceps stretch | — | — | Sin entrada propia equivalente. | |

## 4. Videos sin candidato propio

Estos movimientos no existen todavía en `own-exercises.json` ni entre los 8 del reto. Marcos decide si se crea la entrada de ejercicio (con su texto revisado) o si el video queda guardado sin usar.

- 05 `flexiones-rodillas`: Flexiones con rodillas apoyadas / Knee push-up
- 13 `abduccion-cuadrupedia`: Abducción de cadera en cuadrupedia / Fire hydrant
- 14 `almeja-banda`: Almeja con mini banda / Banded clamshell
- 17 `sentadilla-bulgara`: Sentadilla búlgara / Bulgarian split squat
- 20 `subida-banco`: Subida al banco / Step-up
- 21 `frog-pump`: Frog pump / Frog pump
- 24 `zancada-lateral-mancuernas`: Zancada lateral con mancuernas / Dumbbell lateral lunge
- 26 `press-inclinado-mancuernas`: Press inclinado con mancuernas / Incline dumbbell chest press
- 30 `encogimiento-mancuernas`: Encogimiento de hombros con mancuernas / Dumbbell shrug
- 32 `patada-triceps`: Patada de tríceps con mancuerna / Dumbbell triceps kickback
- 34 `elevacion-frontal`: Elevación frontal con mancuernas / Dumbbell front raise
- 38 `flexion-munecas`: Flexión de muñecas con mancuernas / Dumbbell wrist curl
- 39 `extension-munecas`: Extensión de muñecas con mancuernas / Dumbbell wrist extension
- 40 `bird-dog`: Bird dog: brazo y pierna contrarios / Bird dog: opposite arm and leg
- 42 `postura-nino`: Postura del niño / Child’s pose
- 44 `crunch`: Crunch abdominal / Abdominal crunch
- 45 `crunch-inverso`: Crunch abdominal inverso / Reverse crunch
- 47 `plancha-lateral-piernas`: Plancha lateral con piernas extendidas / Straight-leg side plank
- 52 `estiramiento-cadera-90-banco`: Estiramiento de rotadores de cadera con apoyo en banco / Supine hip rotator stretch with bench support
- 53 `estiramiento-triceps`: Estiramiento de tríceps sobre la cabeza / Overhead triceps stretch
- 54 `estiramiento-mariposa`: Estiramiento de mariposa sentado / Seated butterfly stretch
- 55 `perro-boca-abajo`: Perro boca abajo / Downward-facing dog
- 58 `movilidad-tobillo-pared`: Movilidad de tobillo con apoyo en pared y giro de cadera / Wall-supported ankle mobility with hip rotation
- 59 `equilibrio-una-pierna`: Equilibrio sobre una pierna / Single-leg balance
- 60 `marcha-sentado`: Marcha sentado con rodilla flexionada / Seated bent-knee march
- 61 `estiramiento-biceps-sentado`: Estiramiento de bíceps sentado / Seated biceps stretch

## 5. Ejercicios propios sin video

No tienen ningún video candidato en el paquete de 122 (siguen con sus dos imágenes fijas propias). Un video de confianza «baja» arriba no cuenta como cobertura.

- `puente-con-mancuerna`: Puente con mancuerna / Dumbbell glute bridge (glutes, mancuerna)
- `abduccion-en-maquina`: Abducción de cadera en máquina / Machine hip abduction (glutes, maquina)
- `extension-de-cadera-en-maquina`: Extensión de cadera en máquina / Machine hip extension (glutes, maquina)
- `peso-muerto-rumano-en-smith`: Peso muerto rumano en máquina guiada / Smith machine Romanian deadlift (glutes, maquina)
- `prensa-de-piernas`: Prensa de piernas / Leg press (legs, maquina)
- `curl-femoral-sentado`: Curl femoral sentado / Seated leg curl (legs, maquina)
- `sentadilla-con-barra`: Sentadilla con barra / Barbell back squat (legs, barra)
- `pantorrilla-en-maquina-sentado`: Pantorrilla en máquina sentado / Seated machine calf raise (calves, maquina)
- `pantorrilla-en-maquina-de-pie`: Pantorrilla en máquina de pie / Standing machine calf raise (calves, maquina)
- `remo-inclinado-con-mancuernas`: Remo inclinado con mancuernas / Bent-over dumbbell row (back, mancuerna)
- `levantamiento-en-w`: Levantamiento de brazos en W / Prone W raise (back, ninguno)
- `jalon-al-pecho-en-maquina`: Jalón al pecho en máquina / Machine lat pulldown (back, maquina)
- `remo-en-maquina-con-apoyo`: Remo en máquina con apoyo / Chest-supported machine row (back, maquina)
- `remo-con-barra`: Remo con barra / Barbell bent-over row (back, barra)
- `dominada-asistida`: Dominada asistida en máquina / Machine-assisted pull-up (back, maquina)
- `press-de-pecho-en-maquina`: Press de pecho en máquina / Machine chest press (chest, maquina)
- `press-plano-con-barra`: Press plano con barra / Barbell bench press (chest, barra)
- `apertura-en-maquina`: Apertura de pecho en máquina / Machine chest fly (chest, maquina)
- `press-de-hombros-con-mancuernas`: Press de hombros con mancuernas / Dumbbell shoulder press (shoulders, mancuerna)
- `press-de-hombros-en-maquina`: Press de hombros en máquina / Machine shoulder press (shoulders, maquina)
- `apertura-posterior-en-maquina`: Apertura posterior en máquina / Reverse pec deck (shoulders, maquina)
- `press-vertical-con-barra`: Press vertical con barra / Barbell overhead press (shoulders, barra)
- `curl-con-barra`: Curl de bíceps con barra / Barbell biceps curl (arms, barra)
- `curl-en-maquina`: Curl de bíceps en máquina / Machine biceps curl (arms, maquina)
- `extension-de-triceps-en-maquina`: Extensión de tríceps en máquina / Machine triceps extension (arms, maquina)
- `press-cerrado-con-barra`: Press cerrado con barra / Close-grip barbell bench press (arms, barra)
- `bicho-muerto`: Bicho muerto / Dead bug (core, ninguno)
- `toques-de-talon`: Toques de talón / Alternating heel taps (core, ninguno)
- `abdominal-en-maquina`: Abdominal en máquina / Machine crunch (core, maquina)
- `rotacion-de-torso-en-maquina`: Rotación de torso en máquina / Machine torso rotation (core, maquina)
- `elevacion-de-rodillas-en-estacion`: Elevación de rodillas en estación / Captain's chair knee raise (core, maquina)
- `rodar-barra-desde-rodillas`: Rodar barra desde las rodillas / Kneeling barbell rollout (core, barra)
- `levantarse-del-piso-sin-salto`: Levantarse del piso sin salto / Walk-out to stand (full_body, ninguno)
- `caminata-con-mancuernas`: Caminata con mancuernas / Dumbbell farmer carry (full_body, mancuerna)
- `peso-muerto-con-barra`: Peso muerto con barra / Barbell deadlift (full_body, barra)
- `remo-en-maquina-de-aire`: Remo en máquina de aire / Indoor rowing machine (full_body, maquina)

## 6. Cómo se usará una vez aprobado

1. Marcos escribe «sí» o «no» en cada fila (o cambia el candidato).
2. Claude pasa solo las filas «sí» a `GUIDE_VIDEOS` / `canonicalOwnId` en `src/lib/exerciseVideos.ts`, una por una, y ejecuta `node scripts/bundle-exercise-media.js`.
3. Cada video conectado suma tamaño a la app; conviene aprobar por tandas y medir.
