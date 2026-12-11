# Revisión de 3 ejercicios con video (seis MP4) | 11 dic. 2026

Solo lectura: no se integró nada, no se tocó la app, sin generación ni gasto. Fuente: `git show 5d05eb1b:assets/come-feliz/exercises/videos/<archivo>`, cotejado con `DICTAMEN-VISUAL-C24-3.md` y `VIDEOS-C24-CINCO-CLIPS-Y-COBERTURA.md` de `origin/chatgpt/entrega-total`. Los seis MP4: H.264, 1280x720 (16:9), 24 fps, 145-146 cuadros (6,04-6,08 s). Se extrajeron 12 cuadros equiespaciados (cada 12) por MP4 y se miraron las hojas de contacto en `docs/medios/revision-videos-2026-12-11/` (270x152 por cuadro, 27-37 KB cada una). Es revisión visual por muestreo; no es prueba en Android/iOS.

## Criterios
Equipo y movimiento correctos; apoyos visibles; un solo bucle; encuadre en móvil; regla de la app: un solo modelo masculino (camiseta verde, short azul marino) para media nueva; los videos de mujer existentes se quedan como están (no se amplían).

Hallazgo transversal: en los seis clips el modelo viste conjunto violeta/morado (hombre: camiseta sin mangas y short violeta; mujer: top y leggings violeta), no camiseta verde y short azul marino. Es el mismo aspecto "cgi-violeta" que `MEDIA_PROVISIONAL` ya marca como provisional en los videos de la selección Higgsfield aprobados (`press-plano-con-barra`, `press-cerrado-con-barra`, `cf-sw15-step-ups`...). Por tanto no cumple la regla del modelo verde/marino; solo puede entrar con la misma etiqueta provisional y aceptación expresa del dueño.

## Veredicto por MP4
A = se puede liberar; B = con reserva; C = no.

| MP4 | Veredicto | Motivo |
|---|---|---|
| `05-flexiones-rodillas-marcos.mp4` | **B** | Movimiento correcto: bajada, empuje, retorno; rodillas y manos apoyadas todo el clip, colchoneta visible, bucle limpio (primer y último cuadro en extensión). Reserva: modelo violeta, no verde/marino; plano 16:9 con figura baja y ancha (usable, no recortar: cortaría calzado y manos). |
| `05-flexiones-rodillas-mujer.mp4` | **C** (para ids nuevos) | Técnica y apoyos correctos y bucle bueno, pero la regla es un solo modelo masculino para media nueva; ya está empaquetado como biblioteca heredada `flexiones-rodillas` (`exerciseMediaBundled.ts`) y se queda como está. En el fondo la cadera se hunde algo más (como dice el dictamen). |
| `25-press-pecho-mancuernas-marcos.mp4` | **B** | Banco plano, dos mancuernas, codos flexionan hasta el pecho y extienden; bucle limpio (arranca y acaba con brazos arriba). Reserva: sin línea de suelo; los pies se ven en el extremo del banco pero no se puede afirmar el apoyo plantar (coincide con ChatGPT). Modelo violeta. |
| `25-press-pecho-mancuernas-mujer.mp4` | **C** (para ids nuevos) | Mismo movimiento, banco y mancuernas correctos, mismas reservas de apoyo; no cumple "un solo modelo" para media nueva. |
| `30-encogimiento-mancuernas-marcos.mp4` | **C** (original 16:9); recorte 3:4 de ChatGPT = **B** si se acepta | De pie, dos mancuernas a los lados, pies sobre la colchoneta: equipo correcto. Pero la figura ocupa ~12 % del ancho y en los 12 cuadros la elevación de hombros apenas se distingue; en móvil no se lee el movimiento (el inventario ya lo marcaba `REHACER ENCUADRE`). El recorte 540x720 (x=370) existe en el dictamen pero no está en el repo; habría que recuperarlo del paquete de ChatGPT y revisarlo. Modelo violeta. |
| `30-encogimiento-mancuernas-mujer.mp4` | **C** | Igual problema de encuadre y recorrido invisible; además regla de modelo único. |

Bucle: ninguno muestra corte ni salto en las muestras; los seis son un solo ciclo. No se revisaron cuadros de la unión uno a uno (el dictamen dice haberlo hecho solo para flexiones).

## Cómo se liberarían en la app (no hecho)
Árbol revisado: `wt/cand11`. Estado actual de los tres ids: sin video; el catálogo usa fotos (`src/data/higgsfieldSelection.ts` líneas ~253, ~328, ~493: `start/end/thumb` de `assets/exercises/dot-2026-12/*`), y `src/lib/exerciseVideoIndex.ts` no los lista en `EXERCISE_IDS_WITH_VIDEO`. `VIDEOS_UNDER_REVIEW` no los contiene (no hace falta quitarlos de ahí).

Pasos, en este orden, solo para los MP4 con A/B aceptados por el dueño (candidatos: flexiones y press plano, versión Marcos):
1. Copiar el MP4 como `assets/own-exercises/videos/<id>.mp4` (`flexiones-rodillas-apoyadas`, `press-plano-mancuernas`) y generar su póster `assets/own-exercises/posters/<id>.jpg` (un cuadro neutro, p. ej. el de extensión). Si se prefiere la ruta de la selección Higgsfield, usar `assets/exercises/higgsfield-selection/videos/<id>.mp4` + `posters/<id>.webp`.
2. Registrar el id en `src/data/ownVideoMedia.ts` (archivo generado por `scripts/bundle-exercise-media.js`: añadir la entrada ahí y regenerar, no editar a mano). Un solo video sirve a ambos personajes ("one presenter for both character choices").
3. Si va por la selección: añadir el id a `SELECTION_VIDEO_IDS` y, mientras el modelo sea violeta, a `MEDIA_PROVISIONAL` con `{ video: 'cgi-violeta' }` en `src/data/higgsfieldSelection.ts` (líneas ~646 y ~652).
4. Regenerar `src/lib/exerciseVideoIndex.ts` (`EXERCISE_IDS_WITH_VIDEO`, de 50 a 52) con la prueba `src/lib/__tests__/exerciseVideoIndex.test.ts`, que imprime las listas nuevas; actualizar también `exerciseMediaUnified.test.tsx` y `ownExerciseMedia.test.ts` si cuentan ids.
5. Encogimiento: no liberar hasta recuperar el recorte 3:4, revisarlo y repetir esta revisión; después mismos pasos 1-4 con id `encogimiento-mancuernas`.
6. Mantener los de mujer sin tocar. `VIDEOS_UNDER_REVIEW` solo se usaría si se quiere subirlos retenidos (añadir el id ahí los oculta aunque estén registrados).
No se tocó ninguno de estos archivos.
