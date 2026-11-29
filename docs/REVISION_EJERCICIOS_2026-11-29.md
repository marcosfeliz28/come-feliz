# Revisión del catálogo de ejercicios, ES/EN (29 de noviembre de 2026)

Se revisó solo el texto JSON (`name`, `about`, `steps`, `tips`) y los campos `equipment`, `unilateral`, `primary` y `secondary`. No se abrió ni se copió ningún dibujo de RepDB.

## Totales revisados

| Concepto | Cantidad |
|---|---|
| Entradas de `src/data/exercises.json` | 609 |
| Entradas de `src/data/own-exercises.json` | 60 |
| Textos vacíos o ausentes (ES o EN) | 0 |
| Entradas con distinto número de pasos ES/EN | 0 |
| Entradas con distinto número de consejos (`tips`) ES/EN | 1 (`machine-shoulder-press`, ver dudas) |
| Marcas de la heurística de equipo/lado/recuento (casi todas ruido: «barra» genérica, «banda» de cinta, plural/singular gramatical) | unas 200 entradas marcadas; todas leídas, ninguna era contradicción |
| Contradicciones claras ES/EN | 0 |
| Correcciones aplicadas | 0 |

Comprobaciones hechas: palabras de equipo (mancuerna/dumbbell, pesa rusa/kettlebell, barra Z/EZ bar, Smith, TRX, banda/band, polea/cable, máquina/machine, disco/plate), recuento (una o dos mancuernas, «en cada mano»), lado (un brazo/una pierna frente a ambos y frente a `unilateral`), agarre (prono/supino), inhalar/exhalar, boca arriba/boca abajo, izquierda/derecha, cifras, número de pasos, y textos vacíos. Se compararon paso a paso (por índice), además del texto completo, y con pares simétricos (barra/bar, banda/band, banco/bench, anillas/rings, polea/cable). La forma del error corregido antes en `db-reverse-wrist-curl` (ES en singular/«por lado», EN con una mancuerna en cada mano, `unilateral` falso) se buscó en las 609 entradas y no se repite en ninguna. El guion usado vive fuera del repo.

## Correcciones

| id | campo | antes → después | motivo |
|---|---|---|---|
| (ninguna) | | | No se encontró ningún caso en el que un idioma contradiga al otro. Los ES/EN coinciden en equipo, recuento, lado y agarre en las 609 entradas y en las 60 propias. |

Los casos en que ES y EN coinciden entre sí pero discrepan del campo estructurado no son «el idioma minoritario»: no se tocaron y están en la tabla de dudas.

## Dudas (no modificadas)

| id | qué pasa | por qué no se tocó |
|---|---|---|
| `decline-bench-press` | `equipment` = `dumbbell`, pero ES y EN dicen «barra» / «barbell» en los pasos. Existe además `decline-bench-press-barbell`. | ES y EN coinciden; el error estaría en el campo (o en ambos textos). Decide el dueño. |
| `kettlebell-farmers-walk` | Nombre, campo y `about` EN hablan de kettlebell; el paso 1 dice «dos mancuernas pesadas» / «two heavy dumbbells» en ambos idiomas. | Los dos idiomas coinciden entre sí; hay que decidir si el paso debe decir pesas rusas. |
| `landmine-press` | `unilateral` = true, pero ES y EN describen un press a dos manos. | Posible error del campo. |
| `dumbbell-snatch` | `unilateral` = false, pero ES y EN dicen «con una mano» / «one hand». | Posible error del campo. |
| `dumbbell-tricep-extension` | `unilateral` = false, pero ES y EN dicen «una mano» / «one hand» y «repite en ambos lados». | Posible error del campo. |
| `step-ups` | `unilateral` = false; el `about` ES dice «con una pierna», el EN no lo menciona, y los pasos son de un pie. | Es una omisión del EN, no una contradicción; el campo también podría cambiar. |
| `machine-shoulder-press` | 3 consejos en ES y 2 en EN (el ES añade «Evita bloquear los codos de golpe»). | Es una omisión, no una contradicción; no se inventó la traducción. |
| `bench-pull`, `heel-elevated-squat`, `lying-tricep-extension`, `suitcase-carry` | El texto admite dos implementos («barra o mancuernas», «kettlebell o mancuerna») y el campo guarda uno solo. | ES y EN coinciden; es una elección de modelado. |
| `glute-bridge-hold`, `single-leg-calf-raise` | Campo `none`, pero ambos idiomas ofrecen una mancuerna como progresión opcional. | Coherentes entre sí; quedan en la lista permitida del test. |
| `barbell-ab-rollout` | Consejo 1: ES «discos de 20 kg», EN «45s». | Equivalentes (45 lb ≈ 20 kg); solo cambia la unidad. |
| `overhead-tricep-extension`, `t-bar-row`, `knee-push-ups`, `bicep-curl`, `hammer-curl` y otros | Los consejos (`tips`) no son traducciones literales entre sí: cada idioma trae consejos distintos en la misma posición. | No es una contradicción de equipo, recuento ni lado; solo se exige el mismo número de pasos. |
| `cheat-curl`, `close-grip-lat-pulldown`, `reverse-grip-lat-pulldown` | Campo `barbell` / `cable`, pero ambos idiomas dicen solo «peso», «barra» o «asa», sin nombrar barra olímpica ni polea. | ES y EN coinciden; falta de precisión, no contradicción. |

## Pruebas

Nuevo `src/lib/__tests__/exercisesEsEn.test.ts`: 609 entradas con todo el texto presente, mismo número de pasos ES/EN, mismos implementos nombrados en ambos idiomas, y campo `equipment` coherente con ambos textos. La lista `FIELD_ALLOWLIST` (solo para el campo `equipment`) contiene `decline-bench-press`, `glute-bridge-hold`, `single-leg-calf-raise`, `cheat-curl`, `close-grip-lat-pulldown` y `reverse-grip-lat-pulldown`; la de paridad ES/EN (`PARITY_ALLOWLIST`) está vacía.
