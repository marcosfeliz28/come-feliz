# Integración de las fotos de ejercicios de Dot (ChatGPT)

Para Marcos y para el siguiente agente. Estado: **primer lote aplicado el 10 de diciembre de 2026** (53 pares; ver `docs/medios/INTEGRACION-FOTOS-RESULTADO-2026-12-10.md` y el plan `docs/medios/plan-fotos-dot-2026-12-10.csv`) y **segundo lote el 11 de diciembre de 2026** (23 pares A de los lotes nocturnos; ver `docs/medios/INTEGRACION-LOTES-RESULTADO-2026-12-11.md` y el plan `docs/medios/plan-fotos-dot-lotes-2026-12-11.csv`). Con `--replace-dot` se cambia un par de Dot anterior (archivos `-v2`).

## Qué se decidió

- Las ~206 fotos nuevas de Dot van **dentro de la app** (no se descargan por internet).
- Sustituyen a una foto actual **solo si son claramente mejores**; si no, se retiene la actual.
- Todo ejercicio tendrá también un **video** más adelante (otro encargo; no depende de estas fotos).
- Una foto sola no sirve: la app muestra un **par** (inicio y final). Las 206 fotos son unos 103 pares.

## Cómo guarda y resuelve la app las fotos hoy

| Pieza | Qué es |
| --- | --- |
| `assets/exercises/higgsfield-selection/manifest.json` | Registro con procedencia de la selección Higgsfield (53 pares, 10 videos): SHA-256, bytes, medidas, veredicto. |
| `src/data/higgsfieldSelection.ts` | Archivo **generado** con `SELECTION_POSES` (par inicio/final + miniatura por id canónico) y `MEDIA_PROVISIONAL`. |
| `src/lib/sw15ExerciseDetail.ts` | Detalle: primero los **31 pares aprobados antes** (`APPROVED_POSES` + catálogo SW-15), después `SELECTION_POSES`, al final los muñecos propios. |
| `src/lib/exerciseThumb.ts` | Miniatura de listas: selección, luego SW-15, video, muñeco. |
| `src/data/own-exercises.json` | Las 88 fichas de la biblioteca (60 base + 28 `cf-sw15-*`). Ids como `curl-con-barra`; algunos se unen a un id del reto (`sentadilla-al-aire` es `squat`, `puente-de-gluteos` es `glute_bridge`, `flexion-en-el-piso` es `pushup`, `plancha-en-antebrazos` es `plank`). |
| `src/lib/__tests__/higgsfieldSelection.test.ts` | Reglas de la selección actual: archivos y hashes, <= ~250 KB (270 000 bytes) a <= 1600 px. **No se toca.** |

Las fotos de Dot **no se mezclan** con esa carpeta. Van a `assets/exercises/dot-2026-12/` con su propio `manifest.json`. Motivo: una sustitución nunca pisa un archivo actual (siguen en disco, solo cambia a qué apunta el registro), la procedencia queda separada y el peso de lo nuevo se mide sobre una sola carpeta. El archivo generado `higgsfieldSelection.ts` junta los dos manifiestos y el par de Dot gana por id, así que **ninguna pantalla cambia de código**.

Precedencia (cambiada el 10 de diciembre de 2026): un par de Dot **gana por id** sobre los **31 pares aprobados antes** en el detalle y en las listas; los antiguos quedan de respaldo. `plan.mjs` sigue marcando REVISAR a esos ids y `apply.mjs` solo los acepta con `decision=reemplazar`. Otras opciones de `apply.mjs`: `--allow-new-ids` (la ficha del ejercicio nuevo llega aparte; las fotos esperan), `--replace-stills` (reemplazar solo los muñecos de la ficha) y la columna `foco` del plan (encuadre de la miniatura: gravedad de ImageMagick o `fx:fy` de 0 a 1). Los nombres reales de Dot (`FIN`, `-v2`, `-corregida-v3`) los entiende `plan.mjs`; el id nuevo propuesto (`id_nuevo`) es el slug sin el número de catálogo.

## El flujo, paso a paso

Requisitos: Node y ImageMagick (`convert`, `identify`) en el PC o en el entorno del agente.

1. **Recibir la entrega.** El PC (encargo 60 de `docs/ENCARGO_PC.md`; en esta rama ese encargo aún no está escrito) entrega los WebP con el nombre de los PNG del Drive (`NN-Musculo-ejercicio-fase.webp`, fases `baja`/`alta`/`inicio`/`final`) y un `manifest.csv` con `folder,name,width,height,bytes,sha256`. El `sha256` debe ser el del WebP entregado. `docs/medios/SELECCION.csv` (los 92 ids) no está en esta rama: no hace falta para este flujo.
2. **Plan.**
   `node scripts/exercise-photos/plan.mjs --manifest <manifest.csv> --out plan.csv`
   Escribe una fila por foto: fase, ejercicio normalizado, zona, `id_candidato` y `confianza` (alta/media/baja, comparando nombres ES/EN sin acentos ni plurales y sin mezclar equipos), `foto_actual` (`higgsfield`, `dot`, `previa` o `ninguna`), `accion` propuesta y `par_completo`.
   - **REEMPLAZAR**: el ejercicio ya tiene foto y el par está completo.
   - **AGREGAR**: la biblioteca lo tiene pero sin foto.
   - **REVISAR**: sin coincidencia (probablemente ejercicio nuevo), empate entre dos candidatos, par incompleto o repetido, nombre fuera de patrón, o ejercicio con par previo aprobado.
   Volver a ejecutarlo conserva las columnas humanas (`id_destino`, `orden`, `decision`) de lo ya trabajado; `--fresh` las borra.
3. **Revisar (humano).** Abrir el plan en una hoja de cálculo y mirar cada par contra la lista de «mejor» (abajo). Editar solo tres columnas, en **las dos filas** del par:
   - `decision`: `reemplazar`, `agregar` o `retener` (vacío = retener).
   - `id_destino`: solo si el candidato está mal o falta (si se deja vacío se usa `id_candidato`).
   - `orden`: `baja>alta` o `inicio>final` (qué fase es la foto de **inicio**). Por defecto, `baja` es el inicio; cámbialo cuando el movimiento empiece arriba (dominadas, jalones, elevaciones).
   El plan aprobado se guarda en el repositorio como registro de la decisión (por ejemplo `docs/medios/plan-dot-2026-12.csv`); la fecha de decisión queda además en el manifest.
4. **Aplicar.**
   `node scripts/exercise-photos/apply.mjs --plan plan.csv --webp-dir <carpeta con los WebP> --dry-run` y, si el resumen es el esperado, el mismo comando sin `--dry-run`.
   Copia a `assets/exercises/dot-2026-12/<id>-start.webp` y `<id>-end.webp`, crea `<id>-thumb.webp` (256x256, recorte centrado, WebP q82), anota en `manifest.json` el SHA-256, bytes, medidas, `source: "Dot (ChatGPT) 2026-12"`, `decision`, `decision_date`, `replaces` (qué había) y `order`, y regenera `src/data/higgsfieldSelection.ts`. Opciones: `--date AAAA-MM-DD`, `--partial` (aplica lo válido aunque haya errores), `--allow-oversize`, `--skip-hash-check`. `--check` dice si el archivo generado coincide con los manifiestos; `--regen` solo lo regenera.
   Reglas: es idempotente (repetirlo no cambia nada); si hay algún error no escribe nada; rechaza `agregar` sobre un ejercicio que ya tiene foto y `reemplazar` donde no hay nada que reemplazar; rechaza ids que no están en la biblioteca, pares incompletos o contradictorios, archivos sobre el límite de tamaño, hashes distintos a los del PC y los 31 pares previos; **nunca sobrescribe ni borra** un archivo (un par de Dot ya aplicado con otros bytes se rechaza: decídelo a mano).
5. **Pruebas.** `npx tsc --noEmit`, `npx jest` (en especial `dotPhotos`, `dotPhotoPlan`, `dotPhotoApply`, `higgsfieldSelection`), `npx expo lint` sobre lo tocado, `npm run verify:store` y `npm run verify:qa-config`. `verify:store` no necesita cambios: las fotos son medios propios (WebP) que viajan en todas las builds, igual que la selección; solo vigila RepDB, marcas y videos no permitidos.
6. **Candidata.** Commit del lote (archivos + manifest + TS + plan aprobado), una candidata nueva y revisión en el teléfono: lista, detalle, rutina, claro y oscuro, 52 y 64 px.

## Reglas de tamaño (configurables)

Viven en `scripts/exercise-photos/rules.json` y las leen `apply.mjs` y las pruebas; cambiar un número ahí cambia ambos.

| Regla | Selección Higgsfield (actual) | Fotos nuevas de Dot |
| --- | --- | --- |
| Lado largo | <= 1600 px | **<= 1280 px** |
| Peso por foto | < 270 000 bytes (~250 KB) | **<= 300 000 bytes (~300 KB)** |
| Miniatura | 384 px lado largo | 256x256, q82 |

Las fotos nuevas buscan **<= 300 KB a 1280 px**: menos lado largo, algo más de margen de peso (el PC ya las recomprime).

## Qué significa «mejor» (lista para decidir REEMPLAZAR)

Reemplazar solo si cumple **todo**; ante la duda, `retener`.

1. **Resolución**: nítida a pantalla completa del detalle, sin dientes ni compresión visible.
2. **Detalle**: manos, pies, agarre y articulaciones bien definidos, sin dedos de más ni artefactos de IA.
3. **Técnica correcta**: la postura es la del ejercicio de la ficha y no enseña un error (espalda, rodillas, codos).
4. **Equipo**: la máquina o el accesorio es el que nombra la ficha (barra frente a mancuernas, polea frente a máquina).
5. **Encuadre**: cuerpo completo y equipo dentro del cuadro, igual en inicio y final.
6. **Coherencia de estilo**: mismo modelo, luz y fondo en el par, y parecido al resto de la biblioteca (sin el violeta CGI de las fotos «con reserva»).
7. **Legible a 52 y 64 px**: en la miniatura de lista se distingue el ejercicio.
Y además: inicio y final se diferencian a simple vista (las marcadas `diferencia-sutil` fallaron en eso).

## Ejercicios nuevos (sin ficha)

Una foto con `accion = REVISAR` y sin candidato puede ser un ejercicio que la app no tiene. `apply.mjs` no lo crea: primero hay que añadir su ficha a `src/data/own-exercises.json` con el esquema de las otras (ids en minúsculas con guiones; todo campo ES con su par `_en`, misma cantidad de elementos):

`id`, `nombre`/`nombre_en`, `zona` (`glutes legs calves back chest shoulders arms core full_body stretch`), `musculos`/`musculos_en` (1 a 6), `equipo` (`ninguno mancuerna barra maquina banda banco polea kettlebell`), `nivel` (`principiante intermedio avanzado`), `pasos`/`pasos_en` (2 a 6, <= 300 caracteres), `errores`/`errores_en` (1 a 4), `facil`/`facil_en`, `dificil`/`dificil_en`, `series_sugeridas`/`series_sugeridas_en` (p. ej. `3 x 8-12`; si es por lado, «por lado» y alta en `PER_SIDE_EXERCISES` de `src/lib/ownExercises.ts`) y `seguridad`. Si falta el `_en` de un campo que existe en español, la ficha se **rechaza** en silencio (`parseOwnExercises`). **La técnica la revisa Marcos** antes de publicarla. Después se corre `npx jest` (algunas pruebas cuentan las fichas) y se ejecuta `apply.mjs` con `decision=agregar`.

## Presupuesto de tamaño de la app

Objetivo: **+~25 MB** para todo el lote (`budgetBytes` en `rules.json`; `apply.mjs` imprime el uso y las pruebas fallan si se pasa). Cuenta: ~103 pares x (2 fotos + 1 miniatura). Con fotos de ~110 KB de media da ~23 MB; con el tope de 300 KB por foto podría llegar a ~60 MB, así que **el PC debe comprimir hacia ~110 KB por foto** o se aplican menos pares. Los archivos reemplazados siguen en el repositorio pero **no entran en la app** si ya nada los requiere. Medir con `docs/MEDIR_TAMANO.md` antes de la candidata.

## Videos

Cada ejercicio tendrá video más adelante: `scripts/bundle-exercise-media.js` ya los registra por id en `src/data/ownVideoMedia.ts`. Este flujo no los toca.

## Para el siguiente agente

- No edites a mano `src/data/higgsfieldSelection.ts` ni `assets/exercises/dot-2026-12/manifest.json`: sal por `apply.mjs`.
- No empujes sin pasar `--check` y las pruebas de arriba.
- Las pruebas de extremo a extremo (`dotPhotoApply.test.ts`) crean 6 WebP sintéticos con ImageMagick en una carpeta temporal y trabajan sobre una copia de los archivos que leen; no escriben en `assets/`. Si no hay `convert`, se omiten.
