# Biblioteca de ejercicios · QA de fotogramas propios 02

Corte: 28 nov 2026. Segundo lote del cruce por alias: archivo exacto, equipo, postura y fase. Sin generación, dibujos RepDB, `src`, integración o créditos.

| ID Biblioteca | Archivo exacto | Blob Git | Observación | Dictamen |
|---|---|---|---|---|
| `single-arm-db-row` | `posters/28-remo-unilateral-banco-marcos.jpg` | `f906c3f00ee2c33a70ed12e1211351339788ee11` | Una rodilla y mano en banco, una mancuerna, brazo extendido: fase inferior inequívoca. | CUBIERTO |
| `one-arm-single-leg-dumbbell-romanian-deadlift` | `posters/29-peso-muerto-unilateral-marcos.jpg` | `3ced5cf24b145a762077acd4c0e216ee0ddb8fd8` | Una mancuerna y apoyo unilateral sugerido, pero no muestra bisagra ni pierna libre extendida. | CONDICIONAL |
| `seated-dumbbell-curl` | `posters/36-curl-biceps-sentado-marcos.jpg` | `fd4871a504a7cd8f7f26fa94f2dd6db5e77e6212` | Sentado, dos mancuernas y brazos abajo; solo inicio, no flexión. | CONDICIONAL |
| `db-reverse-wrist-curl` | `posters/39-extension-munecas-marcos.jpg` | `4cf769718120b7bf90df17de38714969cdf03773` | Antebrazos apoyados, palmas abajo y dos mancuernas en fase inferior. El catálogo ES dice una mancuerna/lado y EN dice ambas. | CUBIERTO CON DATO PENDIENTE |
| `bird-dog` | `posters/40-bird-dog-marcos.jpg` | `d1a79cb9a6c92bd34c06bb5041c31227849fa59a` | Cuatro apoyos y columna neutra, pero no muestra brazo/pierna contrarios extendidos. | CONDICIONAL |
| `wall-push-ups` | `posters/41-flexiones-pared-marcos.jpg` | `8f23170705a2bad4e2bc248197677112b5a3a148` | Palmas en pared y cuerpo alineado; solo posición inicial. | CONDICIONAL |
| `reverse-crunches` | `posters/45-crunch-inverso-marcos.jpg` | `36f4eb6060041ee85c5845c6d054f5275806db62` | Rodillas a 90° y brazos en suelo; cadera no se ve elevada. | CONDICIONAL |
| `side-plank` | `posters/47-plancha-lateral-piernas-marcos.jpg` | `8e5bd7265461a04358c7f46bfdaa036f609f73e3` | Antebrazo bajo hombro, piernas extendidas y caderas elevadas. | CUBIERTO |
| `standing-calf-stretch` | `posters/49-estiramiento-pantorrilla-marcos.jpg` | `0e121bdc91c79e780328a482bf2a6d95bbcfdf17` | Paso escalonado, pierna trasera recta, talón apoyado y manos en pared. La pared es apoyo del ejercicio, no una carga. | CUBIERTO |
| `butterfly-stretch` | `posters/54-estiramiento-mariposa-marcos.jpg` | `4afbc0ae743289bf4d2c39a9ac72d4e02aa9b7c9` | Plantas juntas, rodillas abiertas, torso erguido y pies sujetos. | CUBIERTO |

## Resultado

- **5 cubiertos:** remo unilateral, curl inverso de muñeca (con dato ES/EN pendiente), plancha lateral, estiramiento de pantorrilla y mariposa.
- **5 condicionales por mostrar solo el inicio:** RDL unilateral, curl sentado, bird-dog, flexiones en pared y crunch inverso.
- Total de los 20 alias auditados entre QA 01 y QA 02: **11 cubiertos** y **9 condicionales**.
- Los condicionales pueden servir como póster de entrada si producto acepta posición inicial; no acreditan ejecución ni sustituyen un video.

## Bloqueo de datos

`db-reverse-wrist-curl` no debe modificarse desde diseño: los pasos ES describen una mancuerna por lado y los EN dos simultáneas. Claude debe decidir el contrato de variante antes de usar el póster como evidencia técnica.

## Límites

Revisión estática de archivos; no video, app, teléfono ni aval del coach.
