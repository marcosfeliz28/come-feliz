# Fase 2 · Clasificación por zona para revisión

Base `aa9ce2f3` de `claude/correcciones-c51`. Corte inicial de «Todas» sin filtro de equipo. Las 21 zonas son las de `src/lib/bodyMap21.ts`. La clasificación complementaria vive en `src/data/zoneRoles.ts` y la consulta ordenada en `src/data/zoneExercises.ts`.

**PASA la clasificación de 94/94. Sigue pendiente la cobertura mínima en 12/21 zonas.** El catálogo sigue teniendo 167 ejercicios únicos. Se conservan las 74 relaciones directas originales de 73 ejercicios. De los otros 94, hay 85 con algún objetivo directo y 9 con participación solo indirecta en estas zonas.

## Criterio

- Directo significa objetivo principal de la ficha y del movimiento. Incluye el tejido objetivo de un estiramiento. Se admiten varios motores principales cuando la ejecución lo justifica.
- Indirecto significa ayuda o estabilización relevante. Estas asociaciones son una propuesta técnica para revisión. Evitamos sumar agarres y estabilizadores incidentales a todos los ejercicios. El rol pertenece a cada combinación de ID y región.
- Para caminar, saltar abriendo las piernas, levantarse del piso y remar en máquina de aire se reflejan participaciones de movimientos generales. Los flexores de cadera carecen de zona propia. En las elevaciones de piernas sin elevación de pelvis y en el estiramiento arrodillado se recoge el control del tronco. El pullover transversal con mancuerna especifica un objetivo variable según ejecución.
- Los roles se asignan por ID canónico. Se excluyen duplicados de alias del reto. Para la cuenta combinada, cada ejercicio suma una vez por zona. Un ejercicio con presencia en varias zonas conserva una sola ficha. Los filtros de disciplina mantienen las reglas de `sw15Atlas.ts`.

## Cobertura por zona

Antes había solo directos clasificados. Las dos columnas de déficit reflejan el mínimo 20 y la meta 25 respectivamente. Se calcula el faltante de cada zona por separado, con mínimo cero. «Pares» cuenta las fichas con inicio y fin disponibles.

| Zona | Antes | Faltaban 20 / 25 | Directos | Indirectos | Total | Pares | Faltan 20 / 25 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Cuello | 0 | 20 / 25 | 0 | 0 | 0 | 0 | 20 / 25 |
| Deltoide frontal | 2 | 18 / 23 | 10 | 21 | 31 | 31 | 0 / 0 |
| Pectoral | 5 | 15 / 20 | 16 | 7 | 23 | 23 | 0 / 2 |
| Bíceps | 5 | 15 / 20 | 10 | 25 | 35 | 35 | 0 / 0 |
| Antebrazo | 4 | 16 / 21 | 9 | 19 | 28 | 28 | 0 / 0 |
| Oblicuos | 4 | 16 / 21 | 7 | 3 | 10 | 10 | 10 / 15 |
| Abdomen | 4 | 16 / 21 | 9 | 20 | 29 | 29 | 0 / 0 |
| Cuádriceps | 5 | 15 / 20 | 16 | 7 | 23 | 23 | 0 / 2 |
| Tibial anterior | 0 | 20 / 25 | 0 | 1 | 1 | 1 | 19 / 24 |
| Sóleo | 4 | 16 / 21 | 8 | 5 | 13 | 13 | 7 / 12 |
| Trapecio | 2 | 18 / 23 | 7 | 22 | 29 | 29 | 0 / 0 |
| Deltoide lateral | 5 | 15 / 20 | 9 | 5 | 14 | 14 | 6 / 11 |
| Deltoide posterior | 4 | 16 / 21 | 9 | 8 | 17 | 17 | 3 / 8 |
| Tríceps | 5 | 15 / 20 | 11 | 18 | 29 | 29 | 0 / 0 |
| Dorsal ancho | 4 | 16 / 21 | 15 | 2 | 17 | 17 | 3 / 8 |
| Zona lumbar | 0 | 20 / 25 | 1 | 12 | 13 | 12 | 7 / 12 |
| Glúteos | 5 | 15 / 20 | 18 | 13 | 31 | 30 | 0 / 0 |
| Abductores (zona lateral) | 5 | 15 / 20 | 7 | 4 | 11 | 11 | 9 / 14 |
| Aductores (zona interna) | 0 | 20 / 25 | 2 | 0 | 2 | 2 | 18 / 23 |
| Isquiotibiales | 5 | 15 / 20 | 11 | 7 | 18 | 17 | 2 / 7 |
| Pantorrillas | 6 | 14 / 19 | 8 | 5 | 13 | 13 | 7 / 12 |
| **Relaciones** | **74** | **346 / 451** | **183** | **204** | **387** | **384** | **111 / 175** |

- Sumando directos e indirectos, 9 zonas alcanzan 20 y 7 alcanzan 25. Al exigir únicamente directos faltan 237 relaciones para 20 y 342 para 25. Ninguna zona llega a 20 directos. Cuello sigue vacío y tibial anterior solo tiene participación indirecta en la caminata.
- Hay miniatura de lista en 167/167 fichas y par de inicio y fin en 166/167. A `superman` le faltan las dos fotos, inicio y fin. Esto afecta a zona lumbar, glúteos e isquiotibiales. Con el requisito de par completo quedan 113 relaciones para 20 y 177 para 25. La cifra de 113 incluye dos relaciones recuperables con el mismo par de `superman`. Glúteos ya supera ambos umbrales incluso sin esa ficha.
- Las brechas son asociaciones pendientes. La cantidad de fotos depende de cuántos ejercicios nuevos y distintos se seleccionen y de las zonas justificadas de cada uno. Se verificó resolución de recursos en código. Calidad visual y uso en teléfonos quedan **NO PROBADOS** en esta prueba automática.

## Las 94 incorporaciones

La referencia al comienzo de cada ficha usa G para `src/lib/guideExample.ts`, A para `src/data/own-exercises.json` y B para `src/data/own-exercises-extra.json`, seguida del número de línea en la base. Se cotejaron los campos de músculos y el movimiento. El guion indica que no se asignó un rol de esa clase.

| N.º | ID | Ficha | Directo | Indirecto | Fundamento |
|---:|---|---|---|---|---|
| 1 | `squat` | G165 | Cuádriceps, Glúteos | Abdomen | Extensión de rodilla y cadera |
| 2 | `lunge` | G183 | Cuádriceps, Glúteos | Abductores | Impulso de la pierna delantera |
| 3 | `superman` | G202 | Zona lumbar | Glúteos, Isquiotibiales | Elevación simultánea del tronco y las piernas |
| 4 | `jumping_jack` | G220 | — | Abductores, Deltoide lateral, Pantorrillas | Apertura de brazos y piernas en cardio |
| 5 | `walk` | G229 | — | Tibial anterior, Sóleo, Pantorrillas, Glúteos | Avance del pie y despegue al caminar |
| 6 | `paso-lateral-en-semisentadilla` | A85 | Abductores | Cuádriceps, Glúteos | Paso lateral con cadera flexionada |
| 7 | `zancada-hacia-atras` | A376 | Cuádriceps, Glúteos | Abductores | Empuje al dar el paso atrás |
| 8 | `sentadilla-goblet` | A417 | Cuádriceps, Glúteos | Abdomen | Extensión con carga delante del pecho |
| 9 | `prensa-de-piernas` | A501 | Cuádriceps, Glúteos | — | Extensión simultánea de cadera y rodillas |
| 10 | `sentadilla-con-barra` | A620 | Cuádriceps, Glúteos | Abdomen, Zona lumbar | Extensión bajo carga y control del tronco |
| 11 | `remo-a-una-mano` | A784 | Dorsal ancho | Bíceps, Deltoide posterior, Trapecio | Tirón con un brazo |
| 12 | `remo-inclinado-con-mancuernas` | A825 | Dorsal ancho | Bíceps, Deltoide posterior, Trapecio, Zona lumbar | Tirón con el tronco inclinado |
| 13 | `levantamiento-en-w` | A866 | Deltoide posterior, Trapecio | — | Retracción escapular y apertura en W |
| 14 | `remo-en-maquina-con-apoyo` | A948 | Dorsal ancho | Bíceps, Deltoide posterior, Trapecio | Tirón con el torso apoyado |
| 15 | `remo-con-barra` | A989 | Dorsal ancho | Bíceps, Deltoide posterior, Trapecio, Zona lumbar | Tirón en bisagra de cadera |
| 16 | `flexion-inclinada` | A1071 | Pectoral | Tríceps, Deltoide frontal | Empuje inclinado y extensión de codo |
| 17 | `press-de-hombros-con-mancuernas` | A1358 | Deltoide frontal | Deltoide lateral, Tríceps | Empuje vertical con mancuernas |
| 18 | `press-de-hombros-en-maquina` | A1440 | Deltoide frontal | Deltoide lateral, Tríceps | Empuje vertical guiado |
| 19 | `press-vertical-con-barra` | A1522 | Deltoide frontal | Deltoide lateral, Tríceps, Abdomen | Empuje sobre la cabeza de pie |
| 20 | `curl-martillo` | A1602 | Bíceps, Antebrazo | — | Flexión con agarre neutro |
| 21 | `elevacion-de-rodillas-en-estacion` | A2086 | Abdomen | — | Elevación de rodillas con apoyo |
| 22 | `levantarse-del-piso-sin-salto` | A2168 | — | Cuádriceps, Glúteos, Deltoide frontal, Abdomen | Transición del piso a la vertical |
| 23 | `caminata-con-mancuernas` | A2211 | Antebrazo | Abdomen, Trapecio, Cuádriceps | Agarre sostenido con carga |
| 24 | `peso-muerto-con-barra` | A2254 | Glúteos, Isquiotibiales | Cuádriceps, Zona lumbar, Antebrazo | Bisagra de cadera y agarre |
| 25 | `remo-en-maquina-de-aire` | A2301 | — | Cuádriceps, Glúteos, Dorsal ancho, Bíceps, Abdomen | Impulso de piernas y tracción en cardio |
| 26 | `estiramiento-de-cadera-arrodillado` | A2383 | — | Abdomen | Control del tronco al estirar los flexores |
| 27 | `estiramiento-de-pecho-en-marco` | A2422 | Pectoral, Deltoide frontal | — | Estiramiento del pecho y hombro anterior |
| 28 | `fondos-paralelas-no-asistidos` | B3 | Pectoral, Tríceps | Deltoide frontal | Empuje en paralelas |
| 29 | `pullover-transversal-mancuerna` | B53 | — | Pectoral, Dorsal ancho | Arco del brazo con objetivo variable |
| 30 | `fondos-maquina-asistida` | B105 | Pectoral, Tríceps | Deltoide frontal | Empuje vertical asistido en paralelas |
| 31 | `press-inclinado-barra` | B151 | Pectoral | Deltoide frontal, Tríceps | Empuje inclinado con barra |
| 32 | `press-inclinado-smith` | B201 | Pectoral | Deltoide frontal, Tríceps | Empuje inclinado guiado |
| 33 | `press-plano-mancuernas` | B251 | Pectoral | Deltoide frontal, Tríceps | Empuje horizontal con mancuernas |
| 34 | `press-plano-smith` | B297 | Pectoral | Deltoide frontal, Tríceps | Empuje horizontal guiado |
| 35 | `dominada-frontal-supina` | B347 | Dorsal ancho | Bíceps, Antebrazo | Tracción vertical con agarre supino |
| 36 | `pullover-transversal-barra` | B397 | Dorsal ancho | Pectoral | Extensión del hombro con barra |
| 37 | `remo-sentado-polea-baja` | B447 | Dorsal ancho | Bíceps, Deltoide posterior, Trapecio | Tracción hacia el torso |
| 38 | `remo-polea-alta` | B493 | Dorsal ancho | Bíceps, Deltoide posterior, Trapecio | Tracción desde arriba |
| 39 | `pullover-maquina` | B539 | Dorsal ancho | — | Extensión del hombro guiada |
| 40 | `remo-inclinado-smith` | B585 | Dorsal ancho | Bíceps, Deltoide posterior, Trapecio, Zona lumbar | Tracción con tronco inclinado |
| 41 | `remo-menton-polea-baja` | B637 | Deltoide lateral, Trapecio | Bíceps | Elevación de los codos y escápulas |
| 42 | `remo-menton-smith` | B687 | Deltoide lateral, Trapecio | Bíceps | Elevación guiada de codos y escápulas |
| 43 | `remo-deltoides-posterior-polea` | B737 | Deltoide posterior | Trapecio, Bíceps | Apertura con codos altos |
| 44 | `remo-deltoides-posterior-mancuerna-banco` | B783 | Deltoide posterior | Trapecio, Bíceps | Apertura en apoyo |
| 45 | `press-arnold` | B829 | Deltoide frontal | Deltoide lateral, Tríceps | Empuje con rotación |
| 46 | `press-hombros-barra-sentado` | B927 | Deltoide frontal, Deltoide lateral | Tríceps | Empuje vertical sentado |
| 47 | `curl-predicador-barra` | B1225 | Bíceps | Antebrazo | Flexión de codo en apoyo |
| 48 | `curl-predicador-polea` | B1273 | Bíceps | Antebrazo | Flexión de codo contra polea |
| 49 | `flexiones-rodillas-apoyadas` | B1317 | Pectoral | Tríceps, Deltoide frontal | Empuje con apoyo de rodillas |
| 50 | `fondos-sentado-maquina` | B1365 | Tríceps | Pectoral, Deltoide frontal | Extensión de codos en máquina |
| 51 | `duck-hack-maquina` | B1411 | Cuádriceps | Glúteos | Extensión de rodillas en guía |
| 52 | `sentadilla-hack-smith` | B1461 | Cuádriceps | Glúteos | Extensión de rodillas en guía |
| 53 | `extension-unilateral-rodilla` | B1511 | Cuádriceps | — | Extensión aislada de una rodilla |
| 54 | `prensa-piernas-vertical` | B1555 | Cuádriceps | Glúteos | Empuje vertical de piernas |
| 55 | `elevacion-gluteo-isquiotibial-disco` | B1607 | Isquiotibiales, Glúteos | Zona lumbar | Flexión de rodilla y extensión de cadera |
| 56 | `elevacion-sentada-mancuerna` | B1659 | Sóleo | — | Flexión plantar con rodilla flexionada |
| 57 | `prensa-pantorrillas-acostado` | B1703 | Pantorrillas, Sóleo | — | Flexión plantar en prensa |
| 58 | `elevacion-talones-pie-barra` | B1749 | Pantorrillas, Sóleo | — | Flexión plantar de pie |
| 59 | `sit-up-giro-banco-inclinado` | B1795 | Abdomen, Oblicuos | — | Flexión del tronco y giro |
| 60 | `crunch-rodillas-polea` | B1845 | Abdomen | — | Flexión del tronco con cable |
| 61 | `elevacion-piernas-colgado` | B1889 | — | Abdomen, Antebrazo | Piernas al frente sin balanceo |
| 62 | `elevacion-piernas-cadera-colgado-rodillas-flexionadas` | B1939 | Abdomen | Antebrazo | Elevación de pelvis en suspensión |
| 63 | `flexion-lateral-polea` | B1989 | Oblicuos | Abdomen | Inclinación lateral resistida |
| 64 | `elevacion-piernas-banco-inclinado` | B2039 | — | Abdomen | Control de la pelvis al bajar piernas |
| 65 | `elevacion-piernas-cadera-banco-inclinado` | B2087 | Abdomen | — | Elevación de pelvis en banco |
| 66 | `flexion-lateral-banco-45` | B2133 | Oblicuos | Abdomen | Flexión lateral con apoyo |
| 67 | `buenos-dias-barra-libre` | B2283 | Isquiotibiales, Glúteos | Zona lumbar | Bisagra de cadera |
| 68 | `buenos-dias-smith` | B2335 | Isquiotibiales, Glúteos | Zona lumbar | Bisagra de cadera guiada |
| 69 | `curl-femoral-arrodillado-maquina-unilateral` | B2385 | Isquiotibiales | — | Flexión de una rodilla |
| 70 | `smith-machine-squat` | B2431 | Cuádriceps, Glúteos | Zona lumbar | Extensión de rodillas y cadera |
| 71 | `patada-gluteo-polea` | B2483 | Glúteos | Isquiotibiales | Extensión de cadera con polea |
| 72 | `aduccion-polea` | B2533 | Aductores | — | Cierre unilateral de la pierna |
| 73 | `apertura-posterior-unilateral-polea` | B2581 | Deltoide posterior | Trapecio | Apertura posterior de un brazo |
| 74 | `remo-deltoides-posterior-smith` | B2627 | Deltoide posterior | Trapecio, Bíceps | Tracción posterior guiada |
| 75 | `jalon-frontal-cerrado` | B2677 | Dorsal ancho | Bíceps | Tracción vertical con agarre estrecho |
| 76 | `elevacion-frontal-polea-unilateral` | B2723 | Deltoide frontal | — | Elevación anterior de un brazo |
| 77 | `press-smith-sentado` | B2769 | Deltoide frontal, Deltoide lateral | Tríceps | Empuje vertical guiado sentado |
| 78 | `curl-martillo-polea` | B2819 | Antebrazo | Bíceps | Agarre neutro con énfasis braquiorradial |
| 79 | `flexion-muneca-barra` | B2869 | Antebrazo | — | Flexión de muñeca |
| 80 | `encogimiento-polea` | B2917 | Trapecio | Antebrazo | Elevación escapular con cable |
| 81 | `encogimiento-smith` | B2963 | Trapecio | Antebrazo | Elevación escapular guiada |
| 82 | `press-cerrado-inclinado-barra` | B3013 | Tríceps | Pectoral, Deltoide frontal | Extensión de codos con agarre cerrado |
| 83 | `press-cerrado-plano-smith` | B3063 | Tríceps | Pectoral, Deltoide frontal | Extensión de codos en guía |
| 84 | `peso-muerto-convencional-smith` | B3113 | Glúteos, Isquiotibiales | Cuádriceps, Zona lumbar | Extensión de cadera bajo carga |
| 85 | `aduccion-maquina-sentado` | B3165 | Aductores | — | Cierre de piernas contra resistencia |
| 86 | `curl-inclinado-mancuernas` | B3209 | Bíceps | Antebrazo | Flexión de codo en banco inclinado |
| 87 | `elevacion-sentada-barra` | B3255 | Sóleo | Pantorrillas | Flexión plantar con rodilla doblada |
| 88 | `elevacion-piernas-banco-plano` | B3301 | — | Abdomen | Control lumbar al bajar piernas |
| 89 | `abduccion-polea` | B3349 | Abductores | — | Separación lateral de una pierna |
| 90 | `curl-predicador-unilateral-mancuerna` | B3399 | Bíceps | Antebrazo | Flexión de un codo con apoyo |
| 91 | `jalon-triceps-cuerda` | B3447 | Tríceps | — | Extensión del codo con cuerda |
| 92 | `press-declinado-mancuernas` | B3495 | Pectoral | Tríceps, Deltoide frontal | Empuje declinado |
| 93 | `press-inclinado-mancuernas` | B3545 | Pectoral | Tríceps, Deltoide frontal | Empuje inclinado |
| 94 | `extension-muneca-barra` | B3595 | Antebrazo | — | Extensión de muñeca |

## Prueba reproducible

`npx jest --runInBand --runTestsByPath src/data/__tests__/zoneRoles.test.ts` · **PASA 7/7**. Se probó la conservación de objetivos originales, la asignación de los 167 ID, los conteos por zona, filtros y orden en español e inglés, alias y duplicados, consultas sin mutar catálogo ni atlas y recursos de imagen. La prueba se ejecutó sobre la base indicada con la nueva clasificación local. No se modificaron pruebas existentes.
