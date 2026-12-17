# Fase 2 · Revisión de fotos para llegar a 20 ejercicios por zona

17 de diciembre de 2026 · Base `aa9ce2f3` con la clasificación local de Fase 2. **Propuesta para revisión. Cero altas, encargos de imagen o aprobaciones.**

En «Todas» hay 9 zonas con 20 o más y 12 por debajo. Faltan **111 relaciones ejercicio–zona**. Revisaría primero **51 pares** del inventario que podrían aportar hasta **59 relaciones**. Para otras 16 propongo tomas nuevas. Quedan **36 sin propuesta defendible** en aductores, tibial y cuello, incluso si se acepta todo lo anterior. La meta posterior es 25. Hoy las 111 siguen pendientes.

## Cómo leer el recuento

- Fuente del corte local en `src/data/__tests__/zoneRoles.test.ts`, prueba `reports distinct direct and indirect totals`, y `src/data/zoneRoles.ts`. Cada ID canónico suma una vez por zona, sea objetivo directo (D) o participación indirecta relevante (I). Brecha = máximo entre cero y 20 − D − I.
- Inventario externo `ComeFeliz-116.csv`, SHA-256 `c5fdd7c7608e94f7788b051371eeab73c386c7bf5b31c5675e803adbac40dad9`. Cotejo de los nombres, columnas Inicio, Final y Revisión con el mapa. No se verificaron aquí los píxeles, las referencias externas, la licencia ni la identidad del modelo. Los números de las columnas CSV son filas numeradas de ese inventario, no ID de la app.
- Las columnas CSV D e I son hipótesis para revisar con la ejecución a la vista. El rol puede diferir de la zona escrita en la hoja. Si se rechaza un par, se descartan todas sus relaciones propuestas. Si solo se rechaza un rol, se resta ese rol. «Sin cubrir» supone aceptación completa de los candidatos y las tomas nuevas.
- La prueba `distinguishes row thumbnails from actual start and end pairs` registra una excepción en el catálogo actual. Para **`superman`** falta el par aunque hay miniatura. Propuesta adicional, fuera del recuento de nuevas altas, `superman-inicio` boca abajo con brazos extendidos y mirada al suelo, `superman-fin` elevación corta de brazos y piernas con pelvis apoyada y cuello alineado. Requiere revisión de técnica.

## Grupo 1 · Piernas y cadera

| Zona | D + I hoy | Faltan | CSV D | CSV I | Tomas nuevas | Sin cubrir |
|---|---:|---:|---|---|---|---:|
| Aductores | 2 + 0 | 18 | 13, 14, 15, 16 | 5, 9, 83 | P01–P05 | 6 |
| Abductores | 7 + 4 | 9 | 91, 92, 106 | 8, 11, 82, 89, 102, 108 | — | 0 |
| Isquiotibiales | 11 + 7 | 2 | 82, 93 | — | — | 0 |
| Sóleo | 8 + 5 | 7 | 114 | 113, 115, 116 | P06–P08 | 0 |
| Pantorrillas | 8 + 5 | 7 | 113, 115, 116 | 114 | P09–P11 | 0 |

Examinar primero las láminas 13, 89, 93 y L113–L116b. En 14 debe verse la compresión del balón. En 91 la rodilla se abre con los pies juntos, a diferencia de la abducción lateral de pierna extendida. En 106 el apoyo es sentado y la resistencia es una minibanda. Para 8, 11, 82, 89, 102 y 108 confirmar la estabilización lateral de pelvis o la resistencia a la aducción. Si solo hay apoyo incidental, descartar el rol. En 114 verificar rodilla flexionada frente al estiramiento existente en pared. Revisar especialmente si el mapa admite además la zona general de pantorrillas. Para 116 distinguir el descenso unilateral de una subida unilateral convencional.

## Grupo 2 · Tibial, cuello, tronco y hombro

| Zona | D + I hoy | Faltan | CSV D | CSV I | Tomas nuevas | Sin cubrir |
|---|---:|---:|---|---|---|---:|
| Tibial anterior | 0 + 1 | 19 | 99, 100 | — | P12–P16 | 12 |
| Cuello | 0 + 0 | 20 | 97, 98 | — | — | 18 |
| Oblicuos | 7 + 3 | 10 | 77, 78, 79, 80 | 24, 31, 63, 70, 85, 92 | — | 0 |
| Lumbar | 1 + 12 | 7 | 85, 86, 87, 88 | 81, 84, 96 | — | 0 |
| Deltoide lateral | 9 + 5 | 6 | 28 | 18, 27, 29, 30, 31 | — | 0 |

En 99 y 100 comprobar que sube el antepié y el talón sigue apoyado. Para cuello solo se proponen 97 y 98, movilidad activa cómoda, sin carga ni ayuda de las manos. Revisión profesional antes de aceptarlas. Se excluyen puentes sobre la cabeza, lastre y giros forzados. No multiplicar por lado, postura o ángulo para alcanzar la cuota. En 24, 31, 63, 70, 85 y 92 buscar resistencia real a rotación o flexión lateral. En 86–88 confirmar que el objetivo es movilidad lumbar y en 96 que el movimiento parte de la cadera. En los empujes de hombro revisar la trayectoria del brazo, especialmente en 18 y 27. Descartar la asociación lateral si predomina el avance frontal sin participación lateral relevante.

## Grupo 3 · Hombro posterior y espalda

| Zona | D + I hoy | Faltan | CSV D | CSV I | Tomas nuevas | Sin cubrir |
|---|---:|---:|---|---|---|---:|
| Deltoide posterior | 9 + 8 | 3 | 58 | 50, 56 | — | 0 |
| Dorsal | 15 + 2 | 3 | 49, 51, 54 | — | — | 0 |

En 58 exigir trayectoria en T, distinta de la W existente. Comprobar apertura de codos en 50 y 56 antes de asociarlos al hombro posterior. Distinguir la dominada prona 49 de la supina y la asistida, el remo en suspensión 51 del remo en barra 50 y el jalón de brazos rectos 54 del jalón al pecho. Si el gesto coincide con una ficha actual, conservar una sola ficha.

## Registro para localizar los 51 pares

Hasta el 100, paquete declarado `ComeFeliz-100.zip`. Desde el 101, `Piernas-101-116.zip`. Cada lámina y fila remite a las dos poses del ejercicio en el inventario. Los números 31, 82, 85, 92 y 113–116 aparecen en dos zonas. Se revisan una sola vez.

| N.º | Ejercicio | Lámina | Fila |
|---:|---|---|---:|
| 5 | Sentadilla sumo sin carga | 05.png | 1 |
| 8 | Sentadilla con minibanda | 05.png | 4 |
| 9 | Zancada lateral | 09.png | 1 |
| 11 | Zancadas caminando con mancuernas | 09.png | 3 |
| 13 | Aducción de cadera de lado | 13.png | 1 |
| 14 | Presión isométrica de balón entre rodillas | 13.png | 2 |
| 15 | Balanceo de aductores en cuadrupedia | 13.png | 3 |
| 16 | Mariposa sentada | 13.png | 4 |
| 18 | Flexión en pica | 17.png | 2 |
| 24 | Press unilateral con mancuerna en banco plano | 21.png | 4 |
| 27 | Press vertical con disco | T2.png | 2 |
| 28 | Elevación lateral con banda pisada | 25.png | 4 |
| 29 | Press Z con mancuernas | 29.png | 1 |
| 30 | Press unilateral con pesa rusa en media rodilla | 29.png | 2 |
| 31 | Press unilateral de pie con pesa rusa | 29.png | 3 |
| 49 | Dominada con agarre prono amplio | B1.png | 1 |
| 50 | Remo invertido bajo barra fija | B1.png | 2 |
| 51 | Remo inclinado en anillas | 49.png | 3 |
| 54 | Jalón en polea con brazos rectos | 53.png | 2 |
| 56 | Remo sentado en el suelo con banda | 53.png | 4 |
| 58 | Elevación en T boca abajo | 57.png | 2 |
| 63 | Remo renegado con mancuernas hexagonales | 61.png | 3 |
| 70 | Plancha alta con toques de hombro | 69.png | 2 |
| 77 | Bicicleta abdominal | C1.png | 1 |
| 78 | Giro ruso sin carga | 77.png | 2 |
| 79 | Plancha lateral con descenso de cadera | 77.png | 3 |
| 80 | Inclinación lateral de pie con mancuerna | 77.png | 4 |
| 81 | Balanceo a dos manos con pesa rusa | 81.png | 1 |
| 82 | Peso muerto a una pierna con una mancuerna | 81.png | 2 |
| 83 | Peso muerto sumo con barra | 81.png | 3 |
| 84 | Peso muerto con barra hexagonal y asas altas | 81.png | 4 |
| 85 | Extensión cruzada en cuadrupedia | 85.png | 1 |
| 86 | Gato y vaca | 85.png | 2 |
| 87 | Extensión lumbar boca abajo con apoyo de manos | 85.png | 3 |
| 88 | Postura del niño desde cuadrupedia | 85.png | 4 |
| 89 | Puente de glúteos a una pierna | 89.png | 1 |
| 91 | Apertura de rodilla de lado en concha | 89.png | 3 |
| 92 | Plancha lateral larga con abducción de cadera | 89.png | 4 |
| 93 | Curl femoral deslizante con toalla | 93.png | 1 |
| 96 | Extensión de cadera en banco de 45 grados | 93.png | 4 |
| 97 | Rotación cervical sentada | 97.png | 1 |
| 98 | Inclinación lateral cervical | 97.png | 2 |
| 99 | Elevación de puntas en banco | 99.png | 1 |
| 100 | Elevación de puntas contra la pared | 99.png | 2 |
| 102 | Descenso lateral de escalón con toque de talón | L102.png | 1 |
| 106 | Abducción de cadera sentada con minibanda | L106.png | 1 |
| 108 | Marcha en puente de glúteos | L108.png | 1 |
| 113 | Flexión plantar con banda elástica | L113.png | 1 |
| 114 | Estiramiento de sóleo con rodilla flexionada | L114.png | 1 |
| 115 | Caminata de puntillas | L115.png | 1 |
| 116 | Descenso de talón a una pierna con subida bilateral | L116b.png | 1 |

**Retenidos fuera de las cuentas.** 37, extensión de tríceps tumbado con barra Z (`N37.png`), inicio arriba y final abajo, comprobar apoyo de cabeza y continuidad del agarre. 53, tirón de banda hacia la cara (`N53.png`), la banda se superpone a la cara, revisar recorrido y agarre lejano. No usar 53 para cerrar el hueco posterior.

## Tomas adicionales propuestas

Cada código local P identifica dos nombres de toma, por ejemplo `P01-inicio` y `P01-fin`. No son archivos recibidos ni órdenes de producción. Mismo sujeto de la referencia del 30 de noviembre, misma ropa, escala, lado, cámara y equipo. Cuerpo y apoyos visibles en ambas poses. Las descripciones son para revisar encuadres.

| Par | Ejercicio | Inicio → fin |
|---|---|---|
| P01 | Aducción de pie con banda anclada al costado | Pierna abierta, banda tensa al costado → pierna de trabajo junto a la de apoyo y anclaje visible |
| P02 | Aducción deslizante de pie con apoyo fijo | Manos en barra fija, pie lateral en disco alejado → disco bajo la cadera con el tronco estable |
| P03 | Plancha lateral de aductores con apoyo de rodilla en banco bajo | Rodilla superior en soporte, cadera en suelo → pelvis elevada, antebrazo apoyado, pierna inferior libre |
| P04 | Aducción tumbado boca arriba con piernas sobre deslizadores | Piernas separadas y talones sobre discos → talones juntos sin levantar la pelvis |
| P05 | Puente con compresión de balón entre rodillas | Pelvis apoyada y balón entre rodillas → cadera elevada con balón comprimido y pies quietos |
| P06 | Elevación de talones en sentadilla apoyada en pared | Rodillas dobladas, espalda en pared y talones apoyados → talones arriba sin variar altura de cadera |
| P07 | Avance de rodilla hacia pared con talón fijo | Pie plano frente a pared → rodilla adelantada y talón en el suelo, vista de perfil |
| P08 | Elevación de talones en zancada estática con rodilla flexionada | Apoyo de manos y pie adelantado plano → talón de ese pie elevado sin extender la rodilla |
| P09 | Marcha en pendiente ascendente | Plano lateral de rampa y contacto del pie → despegue del antepié trasero en la misma pendiente |
| P10 | Salto corto de tobillos con aterrizaje bilateral | Antepiés apoyados → breve fase aérea, pies paralelos y plano completo |
| P11 | Subida de escalón con elevación final del talón | Pie superior plano y otro en suelo → cuerpo sobre escalón y talón del apoyo elevado, barandilla a la vista |
| P12 | Dorsiflexión con banda anclada delante del pie | Pie relajado con banda al frente → antepié hacia la espinilla y talón fijo |
| P13 | Marcha de talones junto a apoyo fijo | Puntas arriba con apoyo de talones → paso alterno de talón con apoyo fijo al alcance |
| P14 | Dorsiflexión sentado con barra tibial | Antepiés sujetos en dispositivo y empeines bajos → puntas arriba sin extender rodillas |
| P15 | Control excéntrico del antepié al dar un paso | Talón en contacto y dedos elevados → planta desciende hasta el suelo, mismo pie y perfil |
| P16 | Dorsiflexión activa en decúbito con rodilla extendida | Pierna apoyada y tobillo relajado → pie flexionado hacia la espinilla sin mover rodilla |

**Control de duplicados.** Comparar P01 con `aduccion-polea`, P02 con 9, P05 con 14, P07 con 114, P09 con `walk`, P11 con `cf-sw15-step-ups`, P13 con 115 y P15–P16 con 99–100. Un cambio de aparato, encuadre, velocidad o posición por sí solo no justifica una alta. P15 exige comprobar el descenso en secuencia y P09 la pendiente y el gesto. Si las imágenes no distinguen la técnica, retener. Los números 30 y 31 solo se separan si la media rodilla y la postura de pie exigen un control distinto. Para P03 exigir apoyo estable y revisión de dificultad. Para P04 y P10 verificar control de la apertura y del aterrizaje antes de proponer una ficha.

## Cierre de cada grupo

1. Revisar lámina y fila originales, comprobar referencia técnica, permiso de uso e identidad. Adjuntar recorte de inicio y final, procedencia, hash de cada archivo y decisión.
2. Comparar con el catálogo y sus alias. Documentar ID único, diferencia técnica, zona y rol con justificación. Retener anatomía incoherente, agarres discontinuos, oclusiones, apoyos imposibles y poses indistinguibles.
3. Solo tras aceptación editorial y técnica, verificar ficha bilingüe, ambas poses y miniatura. Volver a contar por ID en «Todas», ES y EN. PASA una zona al alcanzar 20 distintos con evidencia. FALLA si depende de un duplicado, una imagen retenida o una relación sin justificar. No convertir la lista en conteo real antes de la integración.
