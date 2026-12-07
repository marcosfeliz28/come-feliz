# Huecos finales de medios (tras curar el material existente de Higgsfield)

Fecha: 2026-12-07. Solo lectura: no se genero nada ni se gasto ningun credito. Fuente: `SELECCION.csv`, contactos `contacto-fotos-*.png` y `contacto-videos-*.png`, archivos locales en `seleccion/<id>/` (start.jpg, end.jpg, video.mp4).

## Resumen

Verificado: URLs de CloudFront vivas (404 candidatos descargados sin fallos). Los clips de la app retenidos se compararon con los candidatos por fotograma: 8 candidatos de "rescate" resultaron ser EL MISMO clip ya retenido (curl-femoral-sentado, pantorrilla-de-pie, abdominal-en-maquina, pantorrilla-sentado, estiramiento-de-pecho-en-marco, remo-en-maquina-con-apoyo y otros) y se descartaron.

- Par de fotos aprobado: 84 de 92 = 31 ya aprobados + 48 aprobados + 5 aprobados con reserva (3 de estilo CGI violeta: elevacion-lateral, sentadilla-goblet, glute_bridge; 2 por diferencia sutil: estiramiento-de-cadera-arrodillado, toques-de-talon). Sin los 5 con reserva: 79.
- Video bueno: 50 de 92 = 41 ya existentes (sin defecto / prelim-pass) + 3 rescates firmes (caminata-con-mancuernas, jumping_jack, press-plano-con-barra) + 6 con reserva (extension-de-cadera-en-maquina con cabeza fuera de cuadro; estiramiento-de-pantorrilla-en-pared, toques-de-talon, cf-sw15-step-ups, press-cerrado-con-barra y cf-sw15-banded-lateral-walk por estilo CGI violeta). Solo firmes: 44.
- Huecos de foto: 8 ejercicios, 16 imagenes, 28 creditos.
- Huecos de video prioritarios (retenidos sin reemplazo): 16 ejercicios, 300 creditos a 1080p.
- Huecos de video opcionales (mapa SW-15, foto aprobada, sin video): 26 ejercicios, 487.5 creditos. Alternativa de 0 creditos: bucle de las dos fotos.
- Total prioritario: 328 creditos. Con los opcionales: 815.5. (foto 1.75, video Kling 4.0 i2v 18.75 por 5 s a 1080p; 720p sin precio conocido).

Criterio: personajes distintos aceptables; se exigio fotografia realista, equipo y posicion correctos, par inicio/fin coherente y video de ciclo completo, cuerpo entero, 720p o mas. Estilo CGI violeta: a resolucion nativa tiene piel muy lisa y acabado de render (se nota mas en mujeres); se uso solo cuando no hay diptico fotografico, siempre con reserva, y los dipticos beige/gris son claramente mas fotograficos. Se descartaron videos con resaltado muscular rosa/rojo superpuesto, recortes de cuerpo, baja resolucion (grok 736x400), flexion con rodillas y movimientos antinaturales.
Limitaciones: tecnica verificada en miniaturas, 10 fotogramas por video en los rescates y recortes nativos en una muestra de imagenes; Dot debe revisar los contactos. Las 161 generaciones de video sin match solo se filtraron por palabras del prompt (un hallazgo: 357eab80); no se inspeccionaron las de confianza baja.

## A. Huecos de foto (generar inicio y fin)

Personaje sugerido para todos: el estilo aprobado (mujer morena con coleta, camiseta y short negros, gimnasio oscuro con rack, 3:2 4K) o el hombre beige/verde de los diptico; cualquiera vale, pero el mismo para inicio y fin.

1. extension-de-cadera-en-maquina (1 imagen: fin). Existe inicio fotografico d7f1abde (mujer 4K, de pie en maquina de gluteo, pierna trasera apoyada). Generar el FIN con esa imagen como referencia (misma persona, mismo encuadre lateral): pierna de trabajo extendida hacia atras, rodilla casi recta, cadera y tronco sin inclinarse, manos en el asa. Pistas: movimiento solo de cadera, lumbar neutra.
2. superman (2 imagenes). Boca abajo en colchoneta, vista lateral. Inicio: brazos extendidos al frente, piernas rectas apoyadas, frente cerca del piso. Fin: brazos y piernas elevados 15-20 cm claramente separados del piso, mirada al suelo, cuello neutro. La diferencia debe ser evidente (el diptico 78544b93 casi no la tiene). Existe video aprobado c4644544.
3. elevacion-de-rodillas-en-estacion (2 imagenes). Estacion de rodillas (silla romana) con respaldo y apoyabrazos, vista de tres cuartos. Inicio: cuerpo colgando recto, antebrazos apoyados, espalda en el respaldo. Fin: rodillas flexionadas hacia el pecho a unos 90 grados o mas, pelvis levemente enrollada, sin balanceo. Referencia de equipo: violeta 706a6f30 (solo inicio).
4. remo-en-maquina-con-apoyo (2 imagenes). Maquina de remo con apoyo de pecho y discos (modelo de la imagen 47aa2792 y del video aa987537), vista lateral. Inicio: brazos extendidos, pecho pegado al apoyo. Fin: codos atras junto al torso, escapulas juntas, pecho sin despegarse. Video aa987537 existente (720p) queda por revisar.
5. sentadilla-con-barra (2 imagenes; ademas hoy no hay ninguna generacion). Rack, barra alta sobre trapecios. Vista lateral. Inicio: de pie, pies al ancho de hombros, barra en trapecios, espalda neutra. Fin: sentadilla por debajo del paralelo, rodillas siguiendo los pies, torso inclinado moderado, talon apoyado.
6. caminata-con-mancuernas (2 imagenes). Hombre de gimnasio oscuro (video bueno 69a6e9f1, 7dd6ddb0 inicio de pie lateral). Inicio: de pie con mancuernas a los lados, hombros atras. Fin: paso largo con una pierna adelante, brazos sin balancear, mancuernas pegadas a los muslos. Vista lateral, cuerpo completo.
7. levantarse-del-piso-sin-salto (3 imagenes, incluidas en el subtotal: tumbado, apoyo en plancha, de pie). Secuencia sin salto (burpee sin salto invertido): inicio boca abajo o plancha, pasar los pies hacia las manos, subir a de pie. Vista lateral. El diptico 34207892 (pliegue a plancha) solo cubre un tramo.
8. paso-lateral-en-semisentadilla (2 imagenes). Vista frontal, semisentadilla con rodillas alineadas, pies a ancho de cadera. Inicio: semisentadilla con pies juntos. Fin: un pie un paso a un lado, mismo nivel de cadera, rodillas hacia fuera. Sin banda (la banda corresponde a banded-lateral-walk).

Subtotal: 16 imagenes (1+2+2+2+2+2+3+2) x 1.75 = 28 creditos.

## B. Huecos de video prioritarios (retenidos sin reemplazo valido)

16 ejercicios x 18.75 = 300 creditos (5 s, 1080p). Usar la foto start/end del mismo personaje. Las fallas de cada retenido deben corregirse en el prompt.

1. bicho-muerto: alternar AMBAS diagonales (brazo derecho + pierna izquierda, luego contraria), lumbar pegada al piso. Foto: dipt. 88516094. (El candidato 7c45450f repite una sola diagonal.)
2. curl-femoral-sentado: eje de la palanca alineado con la rodilla, flexion completa. Foto: 8762d794.
3. extension-de-triceps-en-maquina: codos fijos, la pila de pesas sube/baja con la carga acoplada. Foto: 62ed308e.
4. pantorrilla-en-maquina-de-pie: perfil con antepie apoyado y ambos pies visibles, talon sube y baja. Foto: b3e621b8.
5. patada-de-gluteo-en-cuatro: extension de cadera clara (muslo sube a la altura del tronco), no solo rodilla. Foto: ae5285b4.
6. peso-muerto-rumano-en-smith: bisagra de cadera con rodillas casi rectas, cuello neutro. Foto: fe91a847.
7. plancha-lateral-corta: cadera elevada en linea hombro-cadera-rodilla. Foto: 43411c1a.
8. abdominal-en-maquina: pila con carga acoplada visible. Foto: dbd97308.
9. pantorrilla-en-maquina-sentado: antepie sobre el escalon en ambos extremos. Foto: d5875aca.
10. rodar-barra-desde-rodillas: agarre al ancho de hombros, lumbar neutra, cuello alineado. Foto: 48a041e1.
11. rotacion-de-torso-en-maquina: rotacion a ambos lados. Foto: af0db404.
12. estiramiento-de-pecho-en-marco: vista 3/4 para ver el avance del torso respecto al marco. Foto: 920c6e41.
13. levantarse-del-piso-sin-salto: secuencia hasta quedar erguido (necesita fotos A.7).
14. paso-lateral-en-semisentadilla: traslado real de pelvis, pie fijo (necesita fotos A.8).
15. press-vertical-con-barra: plano que no corte los discos en la fase alta. Foto: 810c9dee.
16. remo-inclinado-con-mancuernas: vista 3/4 para ver ambos codos. Foto: a8370dea.

Con reserva y a confirmar en pantalla completa: extension-de-cadera-en-maquina (357eab80), estiramiento-de-pantorrilla-en-pared (d082899e), toques-de-talon (0bdea321).

## C. Huecos de video opcionales (mapa SW-15 con foto aprobada y sin video)

26 ejercicios, aprox. 487.5 creditos a 1080p. La decision es del lead; la alternativa sin costo es un bucle de las dos fotos aprobadas.
band-pull-apart, banded-fire-hydrant (los dos candidatos 1e4bc0e4 y c5f02994 no muestran la elevacion), banded-standing-curl, banded-standing-hip-abduction, barbell-rear-delt-row, bench-dips, cable-curl, cable-lateral-raise, cable-pallof-press, cable-tricep-kickback, chest-supported-db-row, concentration-curl, dumbbell-calf-raise, front-squat, hack-squat, leg-curl, machine-calf-raise, one-arm-lat-pulldown, plate-loaded-lateral-raise, reverse-nordic-curl, seated-dumbbell-lateral-raise, seated-single-leg-dumbbell-calf-raise, side-lying-hip-abduction, side-lying-lateral-raise, single-leg-calf-raise, smith-machine-calf-raise (todos con prefijo `cf-sw15-`).

## D. Reservas

- Fotos CGI violeta: elevacion-lateral-con-mancuernas, sentadilla-goblet, glute_bridge (no existe diptico fotografico equivalente). Videos violeta propuestos de forma opcional para ejercicios que ya tenian video OK (lunge, plank, superman, walk, glute_bridge, elevacion-lateral, sentadilla-goblet) no son necesarios.
- Verificar a pantalla completa: toques-de-talon (lado opuesto), estiramiento-de-cadera-arrodillado (inicio y fin casi iguales), extension-de-cadera-en-maquina (cabeza fuera de cuadro).
