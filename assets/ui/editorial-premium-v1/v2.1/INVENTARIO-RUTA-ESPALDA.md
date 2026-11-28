# Entrenar → Espalda · inventario de miniaturas exactas

Cotejo estático del 28-11-2026, **sin nueva imagen ni cambio de app**. Fuente verificable del recorrido: `src/app/workout.tsx`, `src/lib/trainingZones.ts`, `src/lib/muscles.ts`, `src/lib/ownExercises.ts` y `src/data/own-exercises.json` del commit de Claude `61560b0d`. En la tarjeta directa `card='back'`, `DETAIL_FOR_CARD` no abre detalle editorial: `exercisesForZone(ownExercises(), 'back')` reúne ejercicios que mencionan dorsales/espalda alta/romboides/trapecio o lumbares. La lista usa `filterOwnList` y puede reducirse por búsqueda/equipo. Este inventario representa búsqueda vacía y equipo «Todos». Se cotejó por ID, no por aspecto parecido.

| ID exacto de esa lista | Equipo del catálogo | Miniatura editorial exacta | Estado |
| --- | --- | --- | --- |
| `remo-a-una-mano` | mancuerna | `media/remo-a-una-mano.webp` | Aprobada y reutilizable; Dot comprobó mismo blob en la integración Dorsales. |
| `remo-inclinado-con-mancuernas` | mancuerna | `media/remo-inclinado-con-mancuernas.webp` | Aprobada y reutilizable. |
| `levantamiento-en-w` | ninguno | `media/levantamiento-en-w.webp` | Aprobada y reutilizable. |
| `jalon-al-pecho-en-maquina` | máquina | `media/jalon-al-pecho-en-maquina.webp` | Aprobada y reutilizable. |
| `remo-en-maquina-con-apoyo` | máquina | `media/remo-en-maquina-con-apoyo.webp` | Aprobada y reutilizable. |
| `remo-con-barra` | barra | `media/remo-con-barra.webp` | Aprobada y reutilizable. |
| `dominada-asistida` | máquina | `media/dominada-asistida.webp` | Aprobada y reutilizable. |
| `apertura-posterior-con-mancuernas` | mancuerna | **Falta** | Existe `assets/own-exercises/thumbs/apertura-posterior-con-mancuernas-inicio.webp`, 384², SHA-256 `ebe9d2f31b68a62883fec53389ab1fae8db6b91f3019fc95e7865670ca50eb2e`; dibujo tipo maniquí, no cumple la referencia realista. |
| `apertura-posterior-en-maquina` | máquina | **Falta** | Existe `assets/own-exercises/thumbs/apertura-posterior-en-maquina-inicio.webp`, 384², SHA-256 `114d52ae3c07953a4b493a80a63fe1e3504168fa6334ecffaa145d2a7033bf80`; maniquí, no aprobado como miniatura editorial. |
| `rodar-barra-desde-rodillas` | barra | **Falta** | Existe `assets/own-exercises/thumbs/rodar-barra-desde-rodillas-inicio.webp`, 384², SHA-256 `321c5aba4d48319bb3dd50cc20de2aa375d9581f0760a04d315bdcd3f0d29164`; maniquí y equipo poco distinguible a tamaño móvil. |

Los siete WebP de V2.1 se verificaron contra `manifest-v2_1.json` por ID/archivo/SHA-256 y ya están en `media/`; no se requieren otras copias ni regeneración. Los tres archivos esquemáticos son referencias **del mismo ID**, no reemplazos aprobados. No asignarles otra foto de espalda. La revisión visual de esos tres archivos fue local, no una prueba de pantalla ni de postura por el coach.

## Superman: bloqueo de ruta, no de archivo

`superman` se incluye en `challengeExercises()` con zona `back` y su ficha se resuelve por `ownExercise(id)` en `/workout-exercise`; el manifiesto V2.1 contiene su WebP editorial exacto `media/superman.webp`, SHA-256 `e6f138714018f7d9eba536480f80a0345ec9392cea5708f545a85f0d71822397`. Pero la tarjeta directa Entrenar → Espalda usa `exercisesForZone`, que selecciona ejercicios por `musculos`; el Superman del desafío tiene lista de músculos vacía y no entra mientras existan ejercicios nombrados de espalda. Por tanto, **no aparece en esos diez ID**. La ruta alternativa «Ver por músculo» en modo zonas puede incluirlo por `zone='back'`, pero esa ruta no convierte la tarjeta directa en una lista de once. No añadirlo a Dorsales o Lumbares por inferencia anatómica y no prometer su presencia en la ruta directa sin decisión de catálogo validada.

## Siguiente decisión de diseño

Primero, Claude puede reutilizar las siete filas e imágenes exactas ya aprobadas en la ruta directa, conservando los diez ID y su orden real. Para completar la paridad visual quedan **tres miniaturas editoriales nuevas**, una por cada ID de apertura posterior con mancuernas, apertura posterior en máquina y rodar barra desde rodillas; exigir postura y equipo exactos, original separado y revisión de Marcos antes de integrarlas. La ruta de Superman es una decisión funcional distinta. Esta nota no aprueba piezas nuevas, técnica, integración ni teléfono.
