# Come Feliz · inventario y revisión de medios · 9 dic. 2026

**Base consultada:** [candidata-22 `853ff88c47f62c6ef6cfb1962710b4779286a8ff`](https://github.com/marcosfeliz28/come-feliz/blob/853ff88c47f62c6ef6cfb1962710b4779286a8ff/docs/SALA_CLAUDE_CHATGPT.md). Entrega de revisión; no modifica la app, no acredita prueba física ni autoriza integrar. No se generaron clips ni se gastaron créditos de proveedores.

## 1. Inventario reconciliado

- [`own-exercises.json`](https://github.com/marcosfeliz28/come-feliz/blob/853ff88c47f62c6ef6cfb1962710b4779286a8ff/src/data/own-exercises.json): **60 fichas base**, blob `b8f945dde536f27ce37d08f385887a6732c82dd5`.
- [`SELECCION.csv`](https://github.com/marcosfeliz28/come-feliz/blob/853ff88c47f62c6ef6cfb1962710b4779286a8ff/docs/medios/SELECCION.csv): **92 filas y 92 IDs distintos**, blob `80192b1a5538e535fabd6b505d7532ef32ad762a`. Es un inventario de medios, no solo el JSON de fichas base.
- [Encargo 54, C20 en ZTE](https://github.com/marcosfeliz28/come-feliz/blob/claude/pc-android-qa-20/docs/QA_ENCARGO_54.md): **92/92 filas con imagen visible**, pero de estilos mezclados. No implica 92 pares inicio/fin aprobados.
- [Huecos del 7 dic.](https://github.com/marcosfeliz28/come-feliz/blob/853ff88c47f62c6ef6cfb1962710b4779286a8ff/docs/medios/HUECOS-FINALES.md): 84/92 pares aceptados, 5 con reserva; 50/92 videos aceptados, 6 con reserva; 8 ejercicios con huecos de foto y 16 con huecos prioritarios de video a ese corte. No extrapolar estas cifras al estado final ni asumir que una miniatura es un par.
- El inventario inicial recuperó 60 pares WebP, 64 IDs distintos y 62 rutas MP4 en su **ámbito histórico**; no son cifras de C22. Sirve para recuperar originales, no para aprobar medios.
- Pasaron después por revisión otros casos, entre ellos abdominal en máquina y pantorrilla en pared; pantorrilla sentada quedó rechazada. No recalculo un nuevo total de aprobación sin cruzar el archivo y la decisión exactos por ID.

### Cola fotográfica publicada como referencia (7 dic.)

- `extension-de-cadera-en-maquina`
- `superman`
- `elevacion-de-rodillas-en-estacion`
- `remo-en-maquina-con-apoyo`
- `sentadilla-con-barra`
- `caminata-con-mancuernas`
- `levantarse-del-piso-sin-salto`
- `paso-lateral-en-semisentadilla`

`sentadilla-con-barra` sirve de muestra aislada para que Marcos fije el estándar. No se adjunta aquí ni queda autorizada para integrar. Nunca sustituir la foto que ya muestra la app sin confirmar variante, fases y aprobación. Mantener aparte elevación lateral, paso lateral sin banda y levantarse del piso hasta nueva decisión. Un reemplazo de sentadilla goblet no es un reemplazo de sentadilla con barra.

### Cola prioritaria de video del 7 dic. (no equivale a la cola de hoy)

1. bicho-muerto
2. curl-femoral-sentado
3. extension-de-triceps-en-maquina
4. pantorrilla-en-maquina-de-pie
5. patada-de-gluteo-en-cuatro
6. peso-muerto-rumano-en-smith
7. plancha-lateral-corta
8. abdominal-en-maquina
9. pantorrilla-en-maquina-sentado
10. rodar-barra-desde-rodillas
11. rotacion-de-torso-en-maquina
12. estiramiento-de-pecho-en-marco
13. levantarse-del-piso-sin-salto
14. paso-lateral-en-semisentadilla
15. press-vertical-con-barra
16. remo-inclinado-con-mancuernas

No contar las dos fotos animadas como demostración del movimiento. Tríceps en máquina, paso lateral y levantarse del piso siguen pausados.

## 2. Cinco videos existentes: evidencia para segunda revisión

[ZIP en la carpeta privada de trabajo que indicó Claude](https://drive.google.com/file/d/1BogV5CYT6OHO8XMzT0h53ojRDbYgXKJ5/view). SHA-256 del ZIP: `99b8fc4a5d71db4a58de4c591c3f486d432e15b74de5d5fa431cadb3aab78001`. Incluye `LEE-PRIMERO.md`, cinco MP4 remux, cuadrículas y `SHA256SUMS.txt`. El ZIP es para revisión **no para integración**.

Los cinco derivados son H.264 1280×720, 24 fps, 121 cuadros en 5.041667 s. Faststart, sin audio ni recodificar; comparación framemd5 idéntica entre fuente y derivado. Los SHA de cada derivado se verificaron. El remux no corrige técnica, recortes ni artefactos.

| ID | Dictamen de revisión de las planchas |
|---|---|
| `curl-femoral-sentado` | Candidato condicional: se ve flexión y retorno. Verificar alineación del eje y acople de rodillo/carga al reproducir. |
| `peso-muerto-rumano-en-smith` | Candidato condicional: se ve bisagra y retorno. Verificar guías, posición del cuello y constancia del agarre. No es el rumano con mancuernas. |
| `pantorrilla-en-maquina-de-pie` | Pendiente: desde el lateral no se confirma que los dos antepiés mantengan contacto. |
| `pantorrilla-en-maquina-sentado` | Retener: el apoyo de ambos antepiés no se sostiene de forma legible; parece haber despegue. |
| `press-vertical-con-barra` | Retener: en la fase alta los discos alcanzan y cortan el límite superior. No sustituye el archivo que Claude aprobó sin audio. |

## 3. Fichas: tres borradores y un duplicado evitado

**Press Pallof de pie no se propone como alta nueva:** `cf-sw15-cable-pallof-press` está en el inventario. La variante con banda se trataría como variante editorial, no duplicado automático. `cf-sw15-reverse-nordic-curl` (cuádriceps) tampoco se confunde con un Nordic de isquiotibiales.

Los tres borradores siguientes son únicos por nombre/ID en el JSON de 60 y el inventario de 92 que se revisaron, **no** una demostración de ausencia en toda la app o de asignación clínica. Claude valida IDs, clasificación, traducción y contraste con el catálogo completo antes de integrar; Marcos valida técnica. No tienen fotos ni video.

### P2. Pronación y supinación con mancuernas / Dumbbell wrist supination and pronation

- **ID propuesto:** `pronacion-supinacion-mancuernas`
- **Equipo / Equipment:** mancuernas ligeras y banco / light dumbbells and bench
- **Músculo directo del mapa / Direct map muscle:** antebrazos / forearms
- **Diferencia real:** rotación del antebrazo con muñeca neutra; no duplica los curls de flexión o extensión de muñeca.
- **Nivel editorial:** prioridad alta; recorrido lento y carga baja.

| Fase | ES | EN |
|---|---|---|
| 1. Preparación / Setup | Apoya los antebrazos y codos flexionados sobre un banco; sostén las mancuernas verticales con muñecas neutras. | Rest your forearms with your elbows bent on a bench; hold the dumbbells vertically with neutral wrists. |
| 2. Pronación / Pronation | Gira los antebrazos lentamente para orientar las palmas hacia abajo, sin doblar las muñecas. | Slowly rotate your forearms to turn your palms downward without bending your wrists. |
| 3. Supinación / Supination | Invierte el giro para orientar las palmas hacia arriba, manteniendo los codos apoyados. | Reverse the rotation to turn your palms upward while keeping your elbows supported. |
| 4. Regreso / Return | Vuelve a la posición neutra con control, sin soltar el agarre. | Return to neutral with control without releasing your grip. |

**Referencia:**

- ACE Exercise Library, *Wrist Supination & Pronation Exercises*: https://www.acefitness.org/resources/everyone/exercise-library/31/wrist-supination-and-pronation/

### P3. Extensión de espalda sobre pelota / Stability-ball back extension

- **ID propuesto:** `extension-espalda-pelota`
- **Equipo / Equipment:** pelota de estabilidad y apoyo fijo para los pies / stability ball and fixed foot support
- **Músculo directo del mapa / Direct map muscle:** lumbares / lower back
- **Diferencia real:** extensión dinámica controlada del tronco con apoyo; resuelve la ficha específica que `trainingZones.ts` declara ausente sin renombrar `superman`, bird-dog o la elevación contralateral.
- **Nivel editorial:** prioridad media; exige revisión de Marcos y exclusión/ajuste para personas con dolor o lesión de espalda.

| Fase | ES | EN |
|---|---|---|
| 1. Preparación / Setup | Apoya caderas y muslos altos sobre la pelota, fija los pies y forma una línea larga con el cuerpo. | Place your hips and upper thighs on the ball, brace your feet, and form a long line with your body. |
| 2. Descenso / Lower | Inclina el torso hacia la pelota de forma controlada sin redondear bruscamente la espalda. | Lower your torso toward the ball with control without sharply rounding your back. |
| 3. Extensión / Extend | Eleva el pecho hasta recuperar la línea del cuerpo, sin sobrepasarla. | Lift your chest until you regain the body line without moving past it. |
| 4. Regreso / Return | Haz una pausa breve y desciende de nuevo con control. | Pause briefly and lower again with control. |

**Referencias:**

- ACE, *10-minute Back Workout* (Back Extension Over a Stability Ball): https://www.acefitness.org/resources/everyone/blog/5607/10-minute-back-workout/
- ACE, enfoque de entrenamiento de espalda y mención de back extension: https://www.acefitness.org/resources/pros/expert-articles/8944/a-back-to-school-program-an-evidence-based-approach-to-training-the-back/

### P4. Curl nórdico asistido / Assisted Nordic hamstring curl

- **ID propuesto:** `curl-nordico-asistido`
- **Equipo / Equipment:** colchoneta y anclaje estable de tobillos o asistencia de un compañero / mat and stable ankle anchor or partner assistance
- **Músculo directo del mapa / Direct map muscle:** isquiotibiales / hamstrings
- **Diferencia real:** carga excéntrica de flexión de rodilla con el cuerpo como palanca; no es otra bisagra de cadera ni una copia de la máquina sentada.
- **Nivel editorial:** prioridad baja/avanzada; no debe reemplazar `curl-femoral-sentado`. Requiere regresión asistida y aprobación de Marcos antes de ofrecerlo al público general.

| Fase | ES | EN |
|---|---|---|
| 1. Preparación / Setup | Arrodíllate sobre una colchoneta con los tobillos fijados; alinea tronco y muslos. | Kneel on a mat with your ankles secured; align your trunk and thighs. |
| 2. Descenso / Lower | Inclínate hacia delante desde las rodillas lo más despacio que puedas, manteniendo la línea del cuerpo. | Lean forward from the knees as slowly as you can while keeping your body in one line. |
| 3. Asistencia / Assist | Usa las manos o la ayuda prevista antes de perder el control del descenso. | Use your hands or the planned assistance before you lose control of the descent. |
| 4. Regreso / Return | Regresa con asistencia a la posición de rodillas; no fuerces una subida sin control. | Return with assistance to the kneeling position; do not force an uncontrolled rise. |

**Referencias:**

- ACE, *6 Functional Strength and Conditioning Exercises* (Nordic Hamstring Curl): https://www.acefitness.org/resources/pros/expert-articles/5616/6-functional-strength-and-conditioning-exercises-you-re-not-using-with-your-clients/
- NSCA, progresión de Nordic hamstring curl: https://www.nsca.com/education/articles/nsca-coach/exercise-progressions-for-resuming-strength-training-following-posterior-chain-muscle-injury/
