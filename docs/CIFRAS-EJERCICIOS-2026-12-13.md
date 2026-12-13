# Cifras de ejercicios: qué cuenta cada número (13 dic 2026)

Medido en la rama `wt/y6` con el código de la app (no con los documentos). Cada resultado sale del comando de su fila;
los marcados `[J]` salen de una sola corrida: `CIFRAS=1 CI=true npx jest src/lib/__tests__/cifrasEjercicios.test.ts | grep CIFRAS`
(prueba nueva `src/lib/__tests__/cifrasEjercicios.test.ts`, usa las mismas funciones que las pantallas).

| Cifra | Qué cuenta | Comando | Resultado real |
|---|---|---|---|
| **167** | Ejercicios que lista Explorar (`searchSw15Library` sin filtros = `ownExercises()`) | `[J]` `explorarTotal` | 167 |
| 167 = | 8 del reto + 88 fichas base + 75 fichas extra − 4 equivalentes fusionadas (`CHALLENGE_EQUIVALENTS`) | `node -e "for(const f of ['own-exercises','own-exercises-extra'])console.log(f,require('./src/data/'+f+'.json').length)"` | 88 y 75 (8 + 88 + 75 − 4 = 167) |
| **75** | Fichas «nuevas ES/EN» de Dot = filas de `own-exercises-extra.json` | `[J]` `fichasExtra`, `fichasDot` (ids de las 3 listas de `src/lib/__tests__/fixtures/dotSheetIds*.json`: 50 + 20 + 5) | 75 y 75; las 75 están en Explorar (`fichasDotEnCatalogo` = 75) |
| 75 (otro sentido) | Pares de fotos de Dot en `assets/exercises/dot-2026-12` (incluye 6 reemplazos `-v2`) | `ls assets/exercises/dot-2026-12 \| grep -c -- '-start.webp'` | 81 pares (75 ids + 6 reemplazos) |
| **164** | **No está en el repo.** Ningún documento ni código produce 164 (`grep` de «164 ejercicios/fichas» sin resultados; el 164 de `docs/medios/INTEGRACION-FOTOS-RESULTADO-2026-12-10.md` son KB por foto). Hay que pedirle a quien lo anotó el comando de ese QA | `grep -rnIE "164 (ejercicios\|fichas)" docs src` | sin resultados |
| Foto inicio+final (cualquier par que muestra la ficha) | Aprobados (selección Higgsfield/Dot o SW-15) o, si no, las fijas propias (`sw15ExercisePoses`) | `[J]` `fotoParOFijas` | 166 de 167 (falta `superman`) |
| Foto inicio+final aprobada | Solo pares aprobados (`sw15ApprovedPoses`) | `[J]` `fotoParAprobado` | 160 (131 de la selección: `fotoParSeleccion`) |
| Fijas propias inicio/final | `OWN_EXERCISE_STILLS` presentes en Explorar | `[J]` `fijasInicioFinal` | 56 |
| Miniatura | Ejercicios de Explorar con `libraryRowThumb(id)` definido | `[J]` `miniatura`, `sinFotoNiMiniatura` | 167 y 0 |
| Videos vinculados | Con video enlazado (`linkedExerciseVideo`, personaje marcos) | `[J]` `videoVinculado` | 67 |
| Videos que se muestran | Vinculados y no retenidos (`ownExerciseVideo`) | `[J]` `videoQueSeMuestra`, `videoRetenido` | 52 mostrados; 16 retenidos de Explorar en `VIDEOS_UNDER_REVIEW` |
| Videos registrados | Claves de `ownVideoMedia` y archivos `.mp4` propios | `[J]` `ownVideoMediaClaves`; `ls assets/own-exercises/videos \| wc -l` | 45 claves; 39 archivos |

## Lectura

- **167 es el número correcto de Explorar hoy**; no hay un error en la pantalla.
- **75 no es el total**: es solo el lote de Dot (fichas extra). Si un documento dice «75 ejercicios», se refiere a ese lote.
- **164 queda sin explicar**: puede ser un conteo de otro QA anterior (antes de sumar fichas) o de otra cosa (p. ej. fotos).
  No lo igualo a ninguna cifra medida; no se debe repetir en los documentos hasta tener su comando.
- La única ficha sin par de fotos es `superman`; tiene miniatura (del video).
- Resultado completo de `[J]`: `{"explorarTotal":167,"catalogoOwnExercises":167,"fichasBase":88,"fichasExtra":75,"fichasDot":75,"fichasDotEnCatalogo":75,"fichasExtraEnCatalogo":75,"fotoParAprobado":160,"fotoParSeleccion":131,"fotoParOFijas":166,"fijasInicioFinal":56,"miniatura":167,"videoVinculado":67,"videoQueSeMuestra":52,"videoRetenido":16,"ownVideoMediaClaves":45,"sinFotoNiMiniatura":0}`.
