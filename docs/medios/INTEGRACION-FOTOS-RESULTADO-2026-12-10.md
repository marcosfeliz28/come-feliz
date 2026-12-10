# Integración de las fotos de Dot (fase 1) — resultado, 10 de diciembre de 2026

Decisión de Marcos (10 dic): entran ya las fotos calificadas A y las B de fondo claro; las REHACER y RETENER se quedan fuera.
Fuente de la decisión por ejercicio: `docs/REVISION-FASE1-FOTOS-2026-12-10.md` (tabla de la sección 2, en el repositorio principal).
Plan aprobado (una fila por foto, con `decision`, `id_destino`, `orden` y `foco`): `docs/medios/plan-fotos-dot-2026-12-10.csv`.

## Qué entró

**53 pares (106 fotos WebP + 53 miniaturas de 256×256): 3 reemplazos y 50 ejercicios nuevos.**

| Reemplazo | Qué había | Foto usada |
| --- | --- | --- |
| `cf-sw15-cable-curl` | par aprobado antes (de los 31) | curl unilateral en polea, inicio/fin, 1024×1280 |
| `cf-sw15-concentration-curl` | par aprobado antes (de los 31) | curl de concentración, baja/alta, 1280×853 |
| `extension-de-cadera-en-maquina` | solo los muñecos de la ficha | extensión de cadera en máquina, **original** de 1254×1254 (no la v2) |

Versiones elegidas: la más alta de cada fase (por ejemplo pullover transversal con mancuerna: FIN-v2; extensión unilateral: v3; duck hack y prensa vertical: v2; elevación glúteo-isquiotibial con disco: alta-corregida-v3; flexiones con rodillas: inicio-v2 + fin-v3); las fotos sin sufijo y los díptico quedan fuera (cada descarte está anotado en la columna `nota` del plan).
Orden: `baja>alta` para los archivos alta/baja y `inicio>final` para inicio/fin (26 pares con inicio/final). Solo se toca la columna `orden` si alguien ve un par al revés.

## Ejercicios nuevos y sus ids (esperan su ficha)

El id es el slug normalizado del nombre del ejercicio **sin el número de catálogo de Dot** (`158-remo-sentado-polea-baja` → `remo-sentado-polea-baja`); `plan.mjs` lo escribe en la columna `id_nuevo` y coincide con `id_destino`. Estos 50 ids ya tienen foto en la app pero **no tienen ficha** en `src/data/own-exercises.json`, así que la biblioteca todavía no los muestra:

`buenos-dias-barra-libre`, `buenos-dias-smith`, `crunch-rodillas-polea`, `curl-femoral-arrodillado-maquina-unilateral`, `curl-inverso-barra`, `curl-inverso-polea`, `curl-predicador-barra`, `curl-predicador-inverso-barra`, `curl-predicador-inverso-polea`, `curl-predicador-polea`, `dominada-frontal-supina`, `duck-hack-maquina`, `elevacion-frontal-pie-barra-recta`, `elevacion-frontal-unilateral-mancuerna`, `elevacion-gluteo-isquiotibial-disco`, `elevacion-piernas-banco-inclinado`, `elevacion-piernas-cadera-banco-inclinado`, `elevacion-piernas-cadera-colgado-rodillas-flexionadas`, `elevacion-piernas-colgado`, `elevacion-sentada-mancuerna`, `elevacion-talones-pie-barra`, `encogimiento-barra`, `encogimiento-mancuernas`, `extension-unilateral-rodilla`, `flexion-lateral-banco-45`, `flexion-lateral-polea`, `flexiones-rodillas-apoyadas`, `fondos-maquina-asistida`, `fondos-paralelas-no-asistidos`, `fondos-sentado-maquina`, `prensa-pantorrillas-acostado`, `prensa-piernas-vertical`, `press-arnold`, `press-hombros-barra-sentado`, `press-inclinado-barra`, `press-inclinado-smith`, `press-plano-mancuernas`, `press-plano-smith`, `pullover-maquina`, `pullover-transversal-barra`, `pullover-transversal-mancuerna`, `remo-deltoides-posterior-mancuerna-banco`, `remo-deltoides-posterior-polea`, `remo-inclinado-smith`, `remo-menton-polea-baja`, `remo-menton-smith`, `remo-polea-alta`, `remo-sentado-polea-baja`, `sentadilla-hack-smith`, `sit-up-giro-banco-inclinado`.

Cuando llegue cada ficha con ese mismo id, sus fotos aparecen solas (detalle, rutina y listas; la prueba `dotPhotos.test.ts` lo comprueba). Mientras tanto nada falla: el detalle no encuentra par (sin nombre no hay texto alternativo), las miniaturas por id no lanzan error y las pruebas separan «ids que esperan ficha» de los que ya la tienen.

## Miniaturas

La miniatura de lista sale de la foto de inicio (256×256, WebP q82). El recorte centrado cortaba la cabeza en casi todas las verticales (4:5 y 2:3) y en 7 horizontales, así que se añadió una columna `foco` al plan (nombre de gravedad de ImageMagick o `fx:fy` entre 0 y 1; se guarda en el manifest como `thumb.focus`): las verticales van con `0.5:0.12` (arriba) y 8 casos con foco propio (`pullover-transversal-barra`, `remo-sentado-polea-baja`, `curl-predicador-inverso-polea`, `flexiones-rodillas-apoyadas`, `elevacion-gluteo-isquiotibial-disco`, `elevacion-sentada-mancuerna`, `prensa-pantorrillas-acostado`, `prensa-piernas-vertical`). Las tres cuadradas (`fondos-paralelas-no-asistidos`, `pullover-transversal-mancuerna`, `extension-de-cadera-en-maquina`) y las horizontales sin problema van centradas. Se revisaron las 53 en una plancha de contacto. La hoja de detalle usa la foto completa con su proporción real (vertical, 3:2, 1:1…).

## Peso añadido

**+9,72 MB** en la app (9,35 MB de fotos de detalle, 0,37 MB de miniaturas), de un presupuesto de 25 MB. Cada foto pesa como máximo 164 KB (media 92 KB; el tope es 300 KB) y mide ≤ 1280 px de lado largo; todas pasaron las reglas de `scripts/exercise-photos/rules.json`. Los archivos reemplazados siguen en disco (no se borra nada), pero ya no entran en la app si nada más los usa; medir con `docs/MEDIR_TAMANO.md` antes de la candidata.

## Qué no entró y por qué

De los 96 ejercicios de la revisión: 53 entran. El resto:

- **REHACER (33)**: 24 por fondo oscuro/estilo (camiseta azul o negra sobre fondo oscuro, fotos de muñeca con la cara cortada) y 9 por defectos de técnica, anatomía o equipo (sobre todo fotos de la mujer: pies sobre los rodillos, máquinas con geometría imposible, logo Nike, disco sobre la cara). Pedido a Dot en la sección 6 de la revisión.
- **RETENER ACTUAL (10)**: la foto de la app ya es igual o mejor (`press-de-pecho-en-el-piso`, `apertura-posterior-con-mancuernas`, `apertura-posterior-en-maquina`, `press-de-hombros-con-mancuernas`, `extension-de-rodilla` bilateral, `prensa-de-piernas`, `curl-con-mancuernas`, press de pecho supino en máquina…) y 4 C que coinciden con ejercicios que la app ya cubre.
- **Elevación glúteo-isquiotibial con barra (#180)**: Dot la retiene y la rehace; **elevación sentada con disco (#81)**: sin fase alta real, a rehacer.
- Díptico de #12 y #13 y las versiones antiguas o alternativas de cada ejercicio (anotadas en el plan).

## A tener en cuenta antes de publicar

- Marcos pidió «A y B de fondo claro»; se siguió al pie de la letra la columna «Decisión» de la revisión, que ya aplica esa regla. Entraron varias B de fondo medio y con ropa gris o negra (por ejemplo `curl-inverso-barra`, `elevacion-talones-pie-barra`, `encogimiento-mancuernas`); si Marcos quiere solo las de fondo claro, basta cambiar `decision` a `retener` en el plan y rehacer (no se borra nada).
- Marcadas «(revisar)» en la revisión y que entraron: `dominada-frontal-supina` (agarre: parece prono, no supino; confirmar), `elevacion-frontal-pie-barra-recta`, `duck-hack-maquina`, `extension-unilateral-rodilla`, `sit-up-giro-banco-inclinado`, `elevacion-piernas-banco-inclinado`, `buenos-dias-smith`, `flexion-lateral-polea`, `prensa-pantorrillas-acostado`, `elevacion-gluteo-isquiotibial-disco` (pared verde profunda), y la mujer en 21 ejercicios con reservas (sección 4 de la revisión). La técnica de cada ficha nueva la revisa Marcos.
- `flexiones-rodillas-apoyadas` es 16:9 (1672×941 de origen, 1280×720): su miniatura recorta a un cuadrado y pierde las piernas; la foto completa se ve entera en la hoja.

## Cómo quedó el código

- Un par de Dot **gana por id** sobre los 31 pares aprobados antes en el detalle (`sw15ExerciseDetail.ts`) y en las listas (`exerciseThumb.ts`, `libraryRowThumb`); los pares antiguos quedan de respaldo.
- `apply.mjs` ahora acepta `--allow-new-ids` (ficha pendiente), `--replace-stills` (reemplazar el muñeco de la ficha) y la columna `foco`; `plan.mjs` entiende los nombres reales de Dot (FIN/fin, -v2/-v3/-corregida-v3) y propone `id_nuevo`.
- Pruebas: `dotPhotos.test.ts` (manifest, hashes, tamaños, ids únicos, plan = manifest, todo ejercicio integrado con inicio/final/miniatura, ids a la espera), `dotPrecedence.test.ts` (precedencia y respaldo), `dotPhotoPlan.test.ts` y `dotPhotoApply.test.ts` (herramientas).
