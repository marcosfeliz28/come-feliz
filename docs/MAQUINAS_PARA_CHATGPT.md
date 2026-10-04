# Ejercicios con máquina para ChatGPT, en dos ventanas a la vez

Pedido del dueño (4 de octubre de 2026): una lista de ejercicios con máquina, por músculo, para hacer
los videos en dos ventanas de ChatGPT al mismo tiempo. Los nombres y los archivos los pone Claude.

Lo que haga ChatGPT es una **propuesta**: Claude revisa cada lote y Marcos aprueba la técnica antes de
usarlo en un plan.

## ¿Funciona en dos ventanas? Sí, con estas condiciones

1. **Listas distintas.** La ventana 1 hace piernas y glúteos (22 a 36) y la ventana 2 hace tren superior y
   abdomen (37 a 51). Los números, claves y nombres de archivo ya están fijados, así que nada choca.
2. **Las mismas referencias en las dos.** Adjunta en cada ventana la misma hoja de personajes (Marcos con
   la nariz corregida y la mujer). Las ventanas no comparten memoria: sin las referencias, los personajes
   cambian.
3. **Los créditos son los mismos.** Dos ventanas gastan los créditos de Higgsfield el doble de rápido. Se
   termina antes, pero no sale más barato.
4. **Lotes de 5 ejercicios.** Mándame cada lote apenas salga. Mientras ChatGPT hace el siguiente, yo lo
   reviso e integro y Marcos revisa la técnica. Un error se corrige en el lote siguiente, no al final.
5. **ChatGPT solo hace videos.** Nada de código ni de entrar al repositorio. En el paquete anterior gastó
   tiempo en un componente que la app ya tenía.
6. **Mismo formato e inventario con huellas**, para comprobarlo todo en minutos.
7. **Nunca adjuntes dibujos de la biblioteca** (son de RepDB y su licencia lo prohíbe), solo las
   referencias hechas por ChatGPT.

**Lo difícil de las máquinas:** a la IA le cuestan más que los ejercicios sin equipo, por los cables, las
poleas y la pila de pesas, que pueden deformarse o atravesar el cuerpo. Los mensajes piden máquinas
genéricas y sencillas, y conviene revisar esos detalles con lupa.

**Tamaño:** son 30 ejercicios, 60 videos más, unos 45 MB. Si hace falta recortar, empieza por los lotes
de piernas y glúteos, que son los que usará el plan de glúteos.

## Ventana 1 · Piernas y glúteos con máquina (22 a 36)

Adjunta la hoja de personajes y pega:

```
Eres ilustrador 3D y animador de demostraciones de ejercicio para la app Come Feliz, de Marcos Feliz, coach de fitness, nutricional y de transformación. Te adjunto la hoja de personajes: Marcos (con el perfil de la nariz ya corregido) y la mujer. Úsala siempre: mismas caras, ropa, proporciones y luz que en los 42 videos anteriores.

TAREA: videos de demostración de ejercicios con máquina de gimnasio, con los dos personajes. Esta ventana hace SOLO piernas y glúteos con máquina, números 22 a 36. Otra ventana hace otros números a la vez: no hagas ejercicios fuera de esta lista, no cambies los números ni las claves.

FORMATO DE CADA VIDEO (igual que los 42 anteriores)
- MP4 H.264 Constrained Baseline, 1280 × 720, 24 fps, unos 6 segundos, sin audio.
- Bucle sin salto: el último cuadro empalma con el primero.
- Fondo liso #090B18, sin estrellas, texto, logos ni marcas de agua. Cuerpo entero y máquina siempre dentro del cuadro.
- Cámara fija: sin cambios de escala ni de perspectiva.
- Un póster JPG de 1280 × 720 con la postura final y el mismo encuadre.
- Brillo coral suave #FF8A63 en los músculos indicados; es decorativo.

MÁQUINAS
- Genéricas: sin marca, logo, números ni texto. Estructura gris grafito y tapizado negro o #242B3B.
- Cables y poleas simples y visibles; los cables no atraviesan el cuerpo; la pila de pesas sin números.
- Si una máquina sale deformada o cambia de forma durante el clip, repítela antes de seguir.

NOMBRES DE ARCHIVO (exactos)
videos/NN-clave-marcos.mp4, videos/NN-clave-mujer.mp4, posters/NN-clave-marcos.jpg, posters/NN-clave-mujer.jpg
(NN es el número y clave la de la lista; por ejemplo videos/22-prensa-piernas-marcos.mp4).

ENTREGA POR LOTES DE 5 EJERCICIOS (10 videos): 22–26, 27–31 y 32–36.
Al terminar cada lote, dame un zip con videos/, posters/ e inventario.json. En el inventario, por archivo: exercise (la clave), name, name_en, character, video, poster, sha256, duration_seconds, motion (generado, o con regreso invertido) y observation (lo que veas dudoso). Sigue con el siguiente lote cuando escriba «sigue».
No escribas código, no prepares el registro TypeScript ni intentes entrar al repositorio: la integración la hace Claude.

ANTES DE ENTREGAR CADA VIDEO, REVISA
- Manos y pies completos, articulaciones posibles, el cuerpo no atraviesa la máquina.
- Técnica correcta (la revisa Marcos): espalda, rodillas, cuello y rango completo.
- Mismo personaje, ropa y máquina en todo el clip.

LISTA (número · clave · nombre)

22 · prensa-piernas · Prensa de piernas (Leg press)
   Cámara: lateral.
   INICIO: sentado en la prensa inclinada, espalda y cadera apoyadas, pies en la plataforma al ancho de la cadera y piernas casi estiradas sin bloquear las rodillas.
   FINAL: rodillas dobladas cerca de 90 grados, en línea con los pies, y la cadera sin despegarse del respaldo.
   Brillo coral: cuádriceps y glúteos.

23 · prensa-pies-altos · Prensa de piernas con pies altos (High-foot leg press)
   Cámara: lateral.
   INICIO: igual que la prensa, con los pies en la parte alta de la plataforma y un poco más abiertos.
   FINAL: rodillas dobladas cerca de 90 grados, talones apoyados y cadera pegada al respaldo.
   Brillo coral: glúteos e isquiotibiales.

24 · sentadilla-hack · Sentadilla hack (Hack squat)
   Cámara: lateral.
   INICIO: de pie en la máquina hack, espalda contra el respaldo, hombros bajo las almohadillas y pies al ancho de los hombros.
   FINAL: bajada hasta que los muslos queden paralelos a la plataforma, con los talones apoyados.
   Brillo coral: cuádriceps y glúteos.

25 · sentadilla-smith · Sentadilla en máquina Smith (Smith machine squat)
   Cámara: tres cuartos.
   INICIO: de pie con la barra guiada sobre la parte alta de la espalda y los pies un poco adelantados.
   FINAL: sentadilla con los muslos paralelos al suelo, pecho arriba y espalda recta.
   Brillo coral: cuádriceps y glúteos.

26 · hip-thrust-smith · Hip thrust en máquina Smith (Smith machine hip thrust)
   Cámara: lateral.
   INICIO: sentado en el suelo con la parte alta de la espalda apoyada en un banco, la barra guiada sobre la cadera con almohadilla y las rodillas dobladas.
   FINAL: cadera arriba hasta la línea hombros-cadera-rodillas, glúteos apretados y barbilla recogida.
   Brillo coral: glúteos.

27 · extension-piernas · Extensión de piernas en máquina (Leg extension)
   Cámara: lateral.
   INICIO: sentado, espalda apoyada, rodillas a 90 grados y el rodillo sobre los tobillos.
   FINAL: piernas estiradas sin bloquear las rodillas.
   Brillo coral: cuádriceps.

28 · curl-femoral-tumbado · Curl femoral tumbado (Lying leg curl)
   Cámara: lateral.
   INICIO: boca abajo en la máquina, rodillo detrás de los tobillos, piernas estiradas y cadera apoyada.
   FINAL: talones hacia los glúteos sin levantar la cadera.
   Brillo coral: isquiotibiales.

29 · curl-femoral-sentado · Curl femoral sentado (Seated leg curl)
   Cámara: lateral.
   INICIO: sentado con las piernas estiradas, el rodillo bajo las pantorrillas y la sujeción sobre los muslos.
   FINAL: rodillas dobladas llevando el rodillo hacia abajo y atrás.
   Brillo coral: isquiotibiales.

30 · abduccion-maquina · Abducción de cadera en máquina (Hip abduction machine)
   Cámara: de frente.
   INICIO: sentado con las almohadillas en la cara externa de las rodillas y las piernas juntas.
   FINAL: piernas abiertas hacia los lados, con la espalda apoyada.
   Brillo coral: glúteo medio.

31 · aduccion-maquina · Aducción de cadera en máquina (Hip adduction machine)
   Cámara: de frente.
   INICIO: sentado con las piernas abiertas y las almohadillas en la cara interna de las rodillas.
   FINAL: piernas juntas, con la espalda apoyada.
   Brillo coral: aductores.

32 · patada-gluteo-polea · Patada de glúteo en polea (Cable glute kickback)
   Cámara: lateral.
   INICIO: de pie frente a la polea baja, tobillera en un tobillo, manos en la máquina y tronco un poco inclinado.
   FINAL: pierna llevada hacia atrás y arriba sin arquear la zona lumbar.
   Brillo coral: glúteos.

33 · pull-through-polea · Pull-through en polea (Cable pull-through)
   Cámara: lateral.
   INICIO: de espaldas a la polea baja, cuerda entre las piernas, cadera atrás, rodillas un poco dobladas y espalda recta.
   FINAL: de pie, empujando la cadera al frente y apretando los glúteos.
   Brillo coral: glúteos e isquiotibiales.

34 · hiperextension-45 · Hiperextensión a 45 grados (45-degree back extension)
   Cámara: lateral.
   INICIO: en el banco a 45 grados con la cadera en el apoyo y el tronco inclinado hacia abajo, espalda recta.
   FINAL: tronco subido hasta quedar en línea con las piernas, sin pasarse hacia atrás.
   Brillo coral: glúteos y zona lumbar.

35 · gemelos-maquina-pie · Elevación de talones de pie en máquina (Standing calf raise machine)
   Cámara: lateral.
   INICIO: hombros bajo las almohadillas, puntas de los pies en el escalón y talones abajo.
   FINAL: de puntillas, con los talones arriba y las rodillas estiradas sin bloquear.
   Brillo coral: gemelos.

36 · gemelos-sentado · Elevación de talones sentado (Seated calf raise)
   Cámara: lateral.
   INICIO: sentado, almohadilla sobre los muslos, puntas en el escalón y talones abajo.
   FINAL: talones arriba.
   Brillo coral: sóleo y gemelos.
```

## Ventana 2 · Espalda, pecho, hombros, brazos y abdomen con máquina (37 a 51)

Adjunta la misma hoja de personajes y pega:

```
Eres ilustrador 3D y animador de demostraciones de ejercicio para la app Come Feliz, de Marcos Feliz, coach de fitness, nutricional y de transformación. Te adjunto la hoja de personajes: Marcos (con el perfil de la nariz ya corregido) y la mujer. Úsala siempre: mismas caras, ropa, proporciones y luz que en los 42 videos anteriores.

TAREA: videos de demostración de ejercicios con máquina de gimnasio, con los dos personajes. Esta ventana hace SOLO espalda, pecho, hombros, brazos y abdomen con máquina, números 37 a 51. Otra ventana hace otros números a la vez: no hagas ejercicios fuera de esta lista, no cambies los números ni las claves.

FORMATO DE CADA VIDEO (igual que los 42 anteriores)
- MP4 H.264 Constrained Baseline, 1280 × 720, 24 fps, unos 6 segundos, sin audio.
- Bucle sin salto: el último cuadro empalma con el primero.
- Fondo liso #090B18, sin estrellas, texto, logos ni marcas de agua. Cuerpo entero y máquina siempre dentro del cuadro.
- Cámara fija: sin cambios de escala ni de perspectiva.
- Un póster JPG de 1280 × 720 con la postura final y el mismo encuadre.
- Brillo coral suave #FF8A63 en los músculos indicados; es decorativo.

MÁQUINAS
- Genéricas: sin marca, logo, números ni texto. Estructura gris grafito y tapizado negro o #242B3B.
- Cables y poleas simples y visibles; los cables no atraviesan el cuerpo; la pila de pesas sin números.
- Si una máquina sale deformada o cambia de forma durante el clip, repítela antes de seguir.

NOMBRES DE ARCHIVO (exactos)
videos/NN-clave-marcos.mp4, videos/NN-clave-mujer.mp4, posters/NN-clave-marcos.jpg, posters/NN-clave-mujer.jpg
(NN es el número y clave la de la lista; por ejemplo videos/37-jalon-pecho-marcos.mp4).

ENTREGA POR LOTES DE 5 EJERCICIOS (10 videos): 37–41, 42–46 y 47–51.
Al terminar cada lote, dame un zip con videos/, posters/ e inventario.json. En el inventario, por archivo: exercise (la clave), name, name_en, character, video, poster, sha256, duration_seconds, motion (generado, o con regreso invertido) y observation (lo que veas dudoso). Sigue con el siguiente lote cuando escriba «sigue».
No escribas código, no prepares el registro TypeScript ni intentes entrar al repositorio: la integración la hace Claude.

ANTES DE ENTREGAR CADA VIDEO, REVISA
- Manos y pies completos, articulaciones posibles, el cuerpo no atraviesa la máquina.
- Técnica correcta (la revisa Marcos): espalda, rodillas, cuello y rango completo.
- Mismo personaje, ropa y máquina en todo el clip.

LISTA (número · clave · nombre)

37 · jalon-pecho · Jalón al pecho (Lat pulldown)
   Cámara: tres cuartos de frente.
   INICIO: sentado con los muslos bajo las almohadillas y los brazos estirados arriba sujetando la barra ancha.
   FINAL: barra bajada hasta la parte alta del pecho, codos hacia abajo y pecho arriba.
   Brillo coral: dorsales.

38 · remo-polea-sentado · Remo sentado en polea (Seated cable row)
   Cámara: lateral.
   INICIO: sentado con los pies apoyados, brazos estirados al frente sujetando el agarre y espalda recta.
   FINAL: agarre llevado al abdomen, codos atrás y escápulas juntas, sin balancear el tronco.
   Brillo coral: dorsales y romboides.

39 · dominadas-asistidas · Dominadas asistidas en máquina (Assisted pull-up)
   Cámara: tres cuartos.
   INICIO: rodillas en la plataforma de asistencia y brazos estirados arriba en las asas.
   FINAL: barbilla por encima de las asas, hombros abajo.
   Brillo coral: dorsales.

40 · press-pecho-maquina · Press de pecho en máquina (Machine chest press)
   Cámara: lateral.
   INICIO: sentado con la espalda apoyada, asas a la altura del pecho y codos doblados.
   FINAL: brazos extendidos al frente sin bloquear los codos.
   Brillo coral: pecho y tríceps.

41 · contractora-pecho · Contractora de pecho (pec deck) (Pec deck)
   Cámara: de frente.
   INICIO: sentado con los brazos abiertos a los lados y los codos un poco doblados en las asas.
   FINAL: brazos juntos al frente, a la altura del pecho.
   Brillo coral: pecho.

42 · aperturas-polea · Aperturas en polea (Cable fly)
   Cámara: de frente.
   INICIO: de pie entre dos poleas altas, un pie adelantado y los brazos abiertos con los codos un poco doblados.
   FINAL: manos juntas delante del pecho.
   Brillo coral: pecho.

43 · press-hombros-maquina · Press de hombros en máquina (Machine shoulder press)
   Cámara: lateral.
   INICIO: sentado con la espalda apoyada y las asas a la altura de los hombros.
   FINAL: brazos estirados arriba sin bloquear los codos.
   Brillo coral: hombros.

44 · elevacion-lateral-polea · Elevación lateral en polea (Cable lateral raise)
   Cámara: de frente.
   INICIO: de pie de lado a la polea baja, agarre en la mano más lejana y el brazo abajo cruzando el cuerpo.
   FINAL: brazo subido hacia el lado hasta la altura del hombro.
   Brillo coral: deltoides lateral.

45 · face-pull · Face pull en polea (Cable face pull)
   Cámara: tres cuartos.
   INICIO: de pie frente a la polea alta con cuerda y los brazos estirados.
   FINAL: cuerda llevada hacia la cara, codos altos y abiertos, manos a los lados de la cabeza.
   Brillo coral: parte trasera del hombro.

46 · triceps-polea · Extensión de tríceps en polea (Triceps pushdown)
   Cámara: lateral.
   INICIO: de pie frente a la polea alta, codos pegados al cuerpo y doblados, barra a la altura del pecho.
   FINAL: brazos estirados hacia abajo con los codos quietos.
   Brillo coral: tríceps.

47 · curl-polea · Curl de bíceps en polea (Cable biceps curl)
   Cámara: lateral.
   INICIO: de pie frente a la polea baja con los brazos estirados sujetando la barra.
   FINAL: barra subida hacia los hombros con los codos quietos junto al cuerpo.
   Brillo coral: bíceps.

48 · curl-biceps-maquina · Curl de bíceps en máquina (Machine biceps curl)
   Cámara: lateral.
   INICIO: sentado con los brazos sobre el apoyo, codos alineados con el eje y brazos estirados.
   FINAL: asas llevadas hacia los hombros.
   Brillo coral: bíceps.

49 · crunch-polea · Crunch en polea (Cable crunch)
   Cámara: lateral.
   INICIO: de rodillas frente a la polea alta, cuerda junto a la cabeza y cadera sobre las rodillas.
   FINAL: tronco curvado llevando los codos hacia los muslos, con la cadera quieta.
   Brillo coral: abdomen.

50 · crunch-maquina · Crunch en máquina (Machine crunch)
   Cámara: lateral.
   INICIO: sentado en la máquina con las asas o almohadillas a la altura del pecho.
   FINAL: tronco curvado hacia adelante.
   Brillo coral: abdomen.

51 · press-pallof · Press Pallof en polea (Pallof press)
   Cámara: de frente.
   INICIO: de pie de lado a la polea a la altura del pecho, agarre pegado al pecho con las dos manos.
   FINAL: brazos extendidos al frente sin dejar que el tronco gire.
   Brillo coral: oblicuos y abdomen.
```

## Para Claude (no se pega en ChatGPT): clave y ejercicio de la biblioteca

Cada video se enlazará a su ejercicio de la biblioteca solo si el ejercicio y su variante coinciden de
verdad (Claude lo comprueba al recibirlo).

| N.º | Clave | Nombre | Inglés | Biblioteca |
|---|---|---|---|---|
| 22 | `prensa-piernas` | Prensa de piernas | Leg press | `leg-press` |
| 23 | `prensa-pies-altos` | Prensa de piernas con pies altos | High-foot leg press | `high-foot-leg-press` |
| 24 | `sentadilla-hack` | Sentadilla hack | Hack squat | `hack-squat` |
| 25 | `sentadilla-smith` | Sentadilla en máquina Smith | Smith machine squat | `smith-machine-squat` |
| 26 | `hip-thrust-smith` | Hip thrust en máquina Smith | Smith machine hip thrust | `smith-machine-hip-thrust` |
| 27 | `extension-piernas` | Extensión de piernas en máquina | Leg extension | `leg-extension` |
| 28 | `curl-femoral-tumbado` | Curl femoral tumbado | Lying leg curl | `leg-curl` |
| 29 | `curl-femoral-sentado` | Curl femoral sentado | Seated leg curl | `seated-leg-curl` |
| 30 | `abduccion-maquina` | Abducción de cadera en máquina | Hip abduction machine | `hip-abduction` |
| 31 | `aduccion-maquina` | Aducción de cadera en máquina | Hip adduction machine | `hip-adduction` |
| 32 | `patada-gluteo-polea` | Patada de glúteo en polea | Cable glute kickback | `cable-kickback` |
| 33 | `pull-through-polea` | Pull-through en polea | Cable pull-through | `cable-pull-through` |
| 34 | `hiperextension-45` | Hiperextensión a 45 grados | 45-degree back extension | `machine-back-extension` |
| 35 | `gemelos-maquina-pie` | Elevación de talones de pie en máquina | Standing calf raise machine | `machine-calf-raise` |
| 36 | `gemelos-sentado` | Elevación de talones sentado | Seated calf raise | `seated-calf-raise` |
| 37 | `jalon-pecho` | Jalón al pecho | Lat pulldown | `lat-pulldown` |
| 38 | `remo-polea-sentado` | Remo sentado en polea | Seated cable row | `seated-cable-row` |
| 39 | `dominadas-asistidas` | Dominadas asistidas en máquina | Assisted pull-up | `assisted-pull-ups` |
| 40 | `press-pecho-maquina` | Press de pecho en máquina | Machine chest press | `chest-press-machine` |
| 41 | `contractora-pecho` | Contractora de pecho (pec deck) | Pec deck | `pec-deck` |
| 42 | `aperturas-polea` | Aperturas en polea | Cable fly | `cable-fly` |
| 43 | `press-hombros-maquina` | Press de hombros en máquina | Machine shoulder press | `machine-shoulder-press` |
| 44 | `elevacion-lateral-polea` | Elevación lateral en polea | Cable lateral raise | `cable-lateral-raise` |
| 45 | `face-pull` | Face pull en polea | Cable face pull | `face-pull` |
| 46 | `triceps-polea` | Extensión de tríceps en polea | Triceps pushdown | `tricep-pushdown` |
| 47 | `curl-polea` | Curl de bíceps en polea | Cable biceps curl | `cable-curl` |
| 48 | `curl-biceps-maquina` | Curl de bíceps en máquina | Machine biceps curl | `machine-bicep-curl` |
| 49 | `crunch-polea` | Crunch en polea | Cable crunch | `cable-crunch` |
| 50 | `crunch-maquina` | Crunch en máquina | Machine crunch | `machine-seated-crunch` |
| 51 | `press-pallof` | Press Pallof en polea | Pallof press | `cable-pallof-press` |
