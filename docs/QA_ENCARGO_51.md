# QA encargo 51: 5 horas como cliente real (candidata-20)

- **Fecha:** 8 de diciembre de 2026, de 12:51 a 17:51 (hora del PC).
- **Teléfono:** ZTE Z2473 (Android 15, 720×1600).
- **App:** solo la QA `com.marcosfeliz.comefeliz.qa` (versión 1.0.0, candidata-20). No toqué Come Feliz normal.
- **Capturas:** `assets/ui/qa/encargo-51/` (JPG de 540 px de ancho). Revisadas una por una: no salen Chrome, Gmail, WhatsApp, la galería del teléfono, la barra de notificaciones ni Recientes. La foto de progreso es una imagen sintética («QA SINTETICA»).
- **Lo que no hice, a propósito:**
  - No envié el chequeo semanal: «Enviar» manda un mensaje al chat del coach. Llené todos los campos y comprobé que el borrador se guarda.
  - No toqué «Enviar reporte a Marcos», «Compartir» (Stories) ni «Mensajes» (WhatsApp).
  - No concedí el permiso de cámara.
  - No compré nada. En Planes solo usé «Comprobar los requisitos».

## Qué usé

| Área | Qué hice |
|---|---|
| Inicio | Agua (+250, editar, 99 999 ml, pasar la meta), meta de kcal, días anterior/siguiente, «Terminé de anotar», «Ver detalle del día», Peso, Suplementos, Comidas guardadas, Ideas, Compartir mi día, Recordatorios |
| Registrar | Buscar, porción propia («Mi porción»), cantidad con +, con 0 y con 2.5, crear alimento a mano (vacío y lleno), favorito, «Ver fuente», voz por texto, escanear (sin permiso), comida de ayer (`add?date=`), editar y borrar una entrada |
| Entrenar | Registrar series (peso, reps, segundos), borrar serie, rutina nueva, editar, duplicar, borrar, empezar y terminar rutina, mapa corporal (frente, espalda, 5 filtros), biblioteca, récords, comparar, agenda, herramientas |
| Macros y metas | Área Macros Simple y Avanzada, kg↔lb, «Usar como mi meta», Metas diarias, «Recalcular con mi perfil» |
| Progreso | Peso, gráfico de calorías, medidas (con valores malos), fotos de progreso (galería, borrar, «Guardar todas»), exportar |
| Coach y Planes | Coach, Planes, Reto de 28 días (requisitos, guía de ejemplo, «Lo comí» y «Deshacer»), Plan Glúteos, Plan personalizado |
| Perfil y Ajustes | Perfil (año 2015), Preferencias, Recordatorios (hora de la cena), Ocultar números, Semáforo, Sencillo/Vista completa, Permisos, Diagnóstico (todas ✓) |
| Temas y letra | Claro y oscuro; letra Pequeña, Normal, Grande y Muy grande |

## Los 5 más graves

1. **La proteína calculada contradice la regla que la propia app explica.** Perfil dice: «2 g por kilo de masa magra, sin pasar de 1,6 g por kilo de peso, y nunca más del 35 % de tus calorías». Con 78 kg, el Área Macros dio **230 g (42 %)** y «Recalcular con mi perfil» dio **233 g**. Con esa regla el tope sería unos 125 g. Ver `macros-resultado-230g.jpg`, `metas-recalcular-2700.jpg` y `perfil-regla-proteina.jpg`.
2. **Dos calculadoras, dos metas distintas, y una se guarda sola.** Área Macros: 2 180 kcal. «Recalcular con mi perfil»: 2 700 kcal. Además, «Recalcular» **guarda al instante**, sin pulsar Guardar ni confirmar, y borra la meta que el cliente había elegido. Atrás no la devuelve.
3. **Pérdida de lo escrito al salir.** Atrás descarta sin preguntar: el onboarding (conocido), **Crear alimento** y **Editar rutina** (nuevos). El chequeo semanal sí guarda su borrador.
4. **El teclado tapa el campo en más pantallas que Macros y Perfil:** también el agua de Inicio, «Mi porción» y los macros de Crear alimento (`teclado-agua.jpg`, `teclado-mi-porcion.jpg`, `teclado-crear-alimento.jpg`, `teclado-macros.jpg`, `teclado-perfil.jpg`). Además, al cerrar el teclado, Perfil y el registro de series saltan al final de la página.
5. **Coach queda fuera de la barra también con letra Normal**, no solo con Muy grande. Con letra Normal y `font_scale` 1.0, «Coach» mide 0 px de ancho y hay que deslizar la barra. Ver `barra-normal-sin-coach.jpg` y `barra-deslizada.jpg`.

## Clics muertos o equivocados

| Pantalla | Elemento | Qué pasó | Qué se esperaba |
|---|---|---|---|
| Metas diarias | «Recalcular con mi perfil» | Cambia y **guarda** la meta (2 180 → 2 700 kcal) sin confirmar. | Llenar los campos y esperar a «Guardar», o preguntar antes. |
| Perfil | «Guardar» con año 2015 | No pasa nada visible. El error «Come Feliz es para mayores de 18 años» está arriba, fuera de la vista. | Bajar hasta el error o mostrar un aviso junto al botón. |
| Crear alimento | «Guardar» vacío | El error «Obligatorio» de Nombre queda arriba, fuera de la vista. | Llevar al primer error. |
| Peso | «Guardar» con 9999 lb | El botón se apaga y el campo se pone rojo, sin decir por qué. | Un texto como «Escribe un peso entre X e Y» (`peso-9999-sin-mensaje.jpg`). |
| Ajustes › Preferencias | Tamaño de la letra | El texto dice «Al cambiarlo, la app vuelve a la pantalla de inicio», pero se queda en Preferencias. | Que haga lo que dice, o cambiar el texto. |
| Ajustes | «Permisos» | Abre «Qué sale de tu teléfono», la misma pantalla que la fila de Legal. No hay lista de permisos. | Ver los permisos (cámara, notificaciones) o quitar la fila. |
| Inicio | «Ver detalle del día →» | Tras el monkey 2 falló 3 veces seguidas: no bajó. Después funcionó siempre (Normal y Muy grande, Sencillo y Completa). | Bajar siempre a «Tu día en detalle». Intermitente. |
| Entrenar › Herramientas | «Ver progreso» | Abre el Progreso general (peso), no el del entrenamiento. | El progreso de las series. |
| Progreso › Metas | «Crear meta» | Abre Metas diarias (kcal). | Por el texto («Define tu próxima meta»), una meta de peso. |
| Mapa corporal | Filtros Cardio, Estiramiento y Pliometría | Todas las zonas, de frente y de espalda, dicen «0 ejercicios». Pero la biblioteca sí tiene 3 estiramientos (cadera, pantorrilla y «Estiramiento de pecho en un marco») y «Saltos de tijera»: con Estiramiento, Pectoral dice 0. El filtro falla; no faltan datos (`mapa-estiramiento-0.jpg`). | Que el filtro encuentre esos ejercicios. |
| Ficha de ejercicio | «Ejercicio anterior» en el primero de la lista | No hace nada y no se ve desactivado. | Desactivado o volver al último. |
| Escanear código | Sin permiso de cámara | Solo ofrece «Permitir cámara». | También «Escribir el código» (Crear alimento sí lo tiene). |
| Fotos de progreso | Tocar una miniatura | No se puede (`clickable=false`). | Verla en grande. |
| Productos de supermercado | «Buscar … en productos de supermercado» | «No se pudo conectar. Revisa tu internet», con wifi conectado (ping OK) y tras reiniciar la app. La API de Open Food Facts responde 200 desde el PC. Antes sí trajo un producto. | Resultados, o un error que no culpe al internet. |

**Detalles menores:**
- Tras borrar la Serie 1, la que queda sigue llamándose «Serie 2», y el aviso «Serie 2 anotada» sigue a la vista.
- Una rutina acepta el mismo ejercicio dos veces sin avisar.
- Comparar récords dice «Hoy: Hoy · Sesión anterior: Sin registro».
- Al editar el café dictado, la porción sale como «60 g · 60 g».
- En Planes, el texto de «Al terminar» habla de anuncios que vuelven, pero Diagnóstico dice que esta versión no tiene anuncios.
- Buscar «habichuelas» da 19 resultados del USDA (el primero es «Habichuelas rojas, crudas», 550 kcal) y ninguno de Come Feliz. Con «habichuelas guisadas» sí aparecen las negras y las blancas de Come Feliz. No hay «habichuelas rojas guisadas» de Come Feliz.
- Tras «Anotar serie», Peso y Repeticiones quedan vacíos. Para la siguiente serie hay que volver a escribir el mismo peso.
- Tras agregar un alimento: «1 plátano de Plátano maduro hervido quedó en Meriendas» (nombre repetido).
- La meta de 1 500 kcal convivía con macros que suman 2 701 kcal. Metas diarias avisa, pero Inicio no.

## Crashes

**Ninguno en las 5 horas.** El logcat (`-b events,crash,main`) no tiene `FATAL EXCEPTION`, `AndroidRuntime` ni ANR de la QA.

- **«Algo salió mal / Reintentar» (SQLite prepareAsync, conocido):** 0 veces.
  - 10 arranques en frío (`force-stop` y abrir).
  - 10 veces salir con Atrás y reabrir enseguida.
  - Los arranques de los monkeys y las vueltas al frente después de cada escape.
- **15:55:00:** el proceso de la QA cambió de PID durante el monkey 6, sin ninguna línea de crash. Fue después de que el monkey la mandara al launcher (ver Incidentes).
- **Ojo con el logcat:** este ZTE solo guarda los niveles W y E, y el búfer `events` no trae `am_proc_start`. Un error de JS de nivel I no saldría aquí.
- **Aviso de React Native que se repite** (85 veces en las 5 horas, al abrir el detalle de un alimento y al registrar):
  `W/ReactNativeJS: ".5" is not a valid number or percentage string.`
  Algún estilo recibe la cadena ".5" en vez del número 0.5.

## Pérdidas de datos

| Dónde | Qué se pierde | Cómo |
|---|---|---|
| Onboarding (conocido) | Todo lo escrito | Atrás sale del onboarding. **No lo volví a probar:** para volver a la bienvenida hay que «Borrar todos mis datos», y el permiso automático bloqueó ese paso. |
| Crear alimento (nuevo) | El nombre y los valores escritos | Escribí «Borrador QA», pulsé Atrás y volví a entrar: el formulario estaba vacío, sin aviso. |
| Editar rutina (nuevo) | El cambio de nombre | Cambié «Piernas QA» por «Piernas QA EDIT» y pulsé Atrás: se descartó sin preguntar. |
| Metas diarias (nuevo) | La meta que eligió el cliente | «Recalcular con mi perfil» la reemplaza al instante (ver arriba). |
| Peso del mismo día | El primer peso del día | Guardar otro peso el mismo día lo reemplaza. «Inicio» también pasa de 175 a 174.2 lb. Puede ser a propósito. |
| Historial de metas (conocido, `goalHistory.ts`) | Una entrada si la meta cambia dos veces el mismo día | Cambié la meta 4 veces hoy (1 500 → 2 200 → 2 180 → 2 700 → 2 200). La app no muestra ese historial en ninguna pantalla, así que no pude verlo desde la interfaz. |

**Bien:**
- El chequeo semanal conserva el borrador (texto, medidas y foto) al salir y volver.
- Borrar una serie, una foto, una entrada del diario o una rutina siempre pide confirmación.

## Textos cortados

| Pantalla | Texto | Letra |
|---|---|---|
| Tras agregar un alimento | Botón «List / o» | Muy grande (`listo-partido.jpg`) |
| Rutina en curso | Botón «Siguient / e» | Muy grande (`siguiente-partido.jpg`) |
| Metas diarias | «Carbohidrat / os» | Muy grande y Normal (`metas-carbohidratos.jpg`) |
| Entrenar (Vista completa) | «Registrar entrenamie / nto» y «Registrar ent / renamiento» | Muy grande y Grande (`entrenar-grande.jpg`) |
| Crear alimento | «Carbohidratos» sale más chico que «Proteína» y «Grasa», y su campo queda más alto | Muy grande (`crear-alimento-carbohidratos.jpg`) |
| Inicio, anillo de calorías | «1,630» toca el borde del círculo | Muy grande, oscuro (`inicio-anillo-muy-grande.jpg`) |
| Mapa corporal, espalda | «Abductores (zona lateral)», «Deltoide posterior» y «Deltoide lateral» se encogen hasta ser casi ilegibles | Grande (`mapa-espalda-letra-chica.jpg`) |
| Coach | Las iniciales «MF» quedan tapadas por el círculo «GV» | Muy grande (`coach-iniciales.jpg`) |
| Reto de 28 días | «Deshacer» después de «Lo comí» casi no se ve (conocido) | Normal (`deshacer-lo-comi.jpg`) |

**Hallazgos conocidos, confirmados:**
- Los títulos no salen en negrita (visto otra vez en Progreso a las 15:13).
- «Se guardarán estas 1 fotos»: no lo pude ver, porque «Guardar todas» solo aparece con 2 fotos o más. Con 2 fotos dice bien «estas 2 fotos».

## Memoria (`dumpsys meminfo`, cada 15 min)

| Hora | PSS (MB) | RSS (MB) | Nota |
|---|---|---|---|
| 12:51 | 330 | 384 |  |
| 13:06 | 484 | 562 |  |
| 13:21 | 443 | 425 | justo antes del monkey |
| 13:23 | 500 | 527 | tras monkey 1 |
| 13:36 | 474 | 488 |  |
| 13:51 | 551 | 544 | justo antes del monkey |
| 13:53 | 464 | 484 | tras monkey 2 |
| 14:07 | 355 | 472 |  |
| 14:22 | 387 | 462 | justo antes del monkey |
| 14:23 | 364 | 440 | tras monkey 3 |
| 14:37 | 473 | 522 |  |
| 14:51 | 515 | 473 | justo antes del monkey |
| 14:52 | 432 | 492 | tras monkey 4 |
| 14:54 | 494 | 557 | tras monkey extra 4 |
| 15:06 | 335 | 462 |  |
| 15:21 | 466 | 595 | justo antes del monkey |
| 15:23 | 426 | 546 | tras monkey 5 |
| 15:26 | 380 | 463 | tras monkey extra 5 |
| 15:36 | 416 | 464 |  |
| 15:51 | 384 | 430 | justo antes del monkey |
| 15:53 | 448 | 500 | tras monkey 6 |
| 15:57 | 383 | 501 | tras monkey extra 6 |
| 16:06 | 351 | 433 |  |
| 16:21 | 440 | 484 | justo antes del monkey |
| 16:23 | 399 | 447 | tras monkey 7 |
| 16:26 | 378 | 452 | tras monkey extra 7 |
| 16:36 | 386 | 470 |  |
| 16:51 | 388 | 446 | justo antes del monkey |
| 16:53 | 415 | 456 | tras monkey 8 |
| 16:57 | 368 | 432 | tras monkey extra 8 |
| 17:07 | 353 | 409 |  |
| 17:22 | 323 | 363 | justo antes del monkey |
| 17:23 | 342 | 404 | tras monkey 9 |
| 17:27 | 411 | 464 | tras monkey extra 9 |
| 17:37 | 375 | 407 |  |
| 17:50 | 390 | 396 | final |

- **Mínimo de PSS:** 323 MB (331 110 kB), a las 17:22, justo antes del monkey 9.
- **Máximo de PSS:** 551 MB (564 425 kB), a las 13:51, justo antes del monkey 2.
- **Sin fuga de memoria clara.** Después de cada monkey sube entre 20 y 90 MB, y en la lectura siguiente baja otra vez. La última lectura (17:50) es de 390 MB, apenas por encima de la primera (330 MB a las 12:51).
- La fila «justo antes del monkey» se tomó segundos antes de empezar cada ronda. Los datos en kB están en `assets/ui/qa/encargo-51/memoria.csv`; en esa copia, la nota «monkey despues» significa lo mismo.

## Monkey

- **9 rondas**, una cada 30 min: 13:21, 13:51, 14:21, 14:51, 15:21, 15:51, 16:21, 16:51 y 17:21.
- **Comando:** `monkey -p com.marcosfeliz.comefeliz.qa --throttle 300 -v 1500`.
- **Duración:** 1 500 eventos tardan unos 100 s, no 5 min.
  - Por eso, desde la ronda 2, cada ronda lleva **2 tandas extra** de 1 500 eventos. Son unos 5 min y 4 500 eventos por ronda.
  - La ronda 1 tuvo solo una tanda.
- **Resultado:** 25 tandas terminaron con «Monkey finished» y 0 con `CRASH` o `NOT RESPONDING`. La excepción es la tanda que maté por el sched viejo (ver Incidentes).
- **La app no se cayó ni una vez.**

## Opinión sobre las pantallas sin terminar

- **Mapa corporal:** los filtros Cardio, Estiramiento y Pliometría están vacíos. O se llenan, o se esconden hasta que haya ejercicios.
- **Entrenar › Herramientas:** es una lista de tres enlaces que ya están en «Mis récords», y «Ver progreso» lleva a otra parte. Yo la quitaría o la uniría con Mis récords.
- **Ajustes › Permisos:** no muestra permisos. Además hay dos bloques «Apariencia»: uno con un interruptor «Modo oscuro» que dice «Desactivado en los ajustes de tu teléfono», y otro con Sistema/Claro/Oscuro. Confunde.
- **Barra de abajo:** no hay pestaña Inicio. La primera dice «Macros» y abre el Área Macros. A Inicio solo se vuelve con el logo «Come Feliz» del encabezado. Un cliente nuevo no lo adivina. Con Coach escondido, la barra tiene 5 destinos y 1 oculto.
- **Planes:** «Vista previa · Compra no disponible» y «Comprar · Próximamente». Se ve claro que no está terminado, y eso está bien.
- **Área Macros › Historial:** dice «Aún no hay registros» aunque hoy hay comidas anotadas (pide varios días). Podría mostrar el día de hoy.
- **Fotos de progreso:** no se pueden ampliar.
- **Escanear:** sin cámara no hay alternativa en esa pantalla.
- **Macros Avanzada «De pago»:** se abre sin pagar en la QA. Si es a propósito para pruebas, está bien. Si no, falta el muro de pago.

## Incidentes con el teléfono durante el monkey

El monkey estaba atado a la QA (`-p`), pero se escapó al launcher del ZTE muchas veces (`escapes.txt`). Desde ahí cambió ajustes del teléfono. Nada de esto es culpa de la app.

| Hora | Qué pasó | Qué hice |
|---|---|---|
| ~14:26 (monkey 3) | Encendió el **modo avión** desde los ajustes rápidos. | Lo apagué a las 14:38 con `cmd connectivity airplane-mode disable`. Desde las 14:39 los monkeys usan `--pct-syskeys 0` y la guardia revisa cada 1 s. |
| 15:21–15:26 (monkey 5) | Quitó el **modo silencio** (antes había campana tachada en la barra; después no). | Lo devolví a silencio al final. |
| 15:55 (monkey 6) | La app pasó a segundo plano y su proceso se reemplazó en menos de 1 s, sin `FATAL` ni `lowmemorykiller`. Lo más probable es que el monkey la cerrara desde el launcher. | La guardia la reabrió. Arrancó bien, sin «Algo salió mal». |
| ~16:52 (monkey 8) | Otra vez **modo avión**. Además dejó la app en **pantalla dividida** (mitad de arriba). | Avión apagado a las 16:57. La pantalla dividida la vi a las 17:02; la quité y reabrí la app a pantalla completa. |
| ~17:26 (monkey 9) | Otra vez **modo avión**. | Apagado a las 17:27. |

**Nota técnica:** el `sched.sh` viejo siguió vivo después de pararlo, y a las 14:52 su monkey 4 corrió a la vez que el nuevo. Lo maté a las 14:53. Por eso el monkey 4 quedó corto y su primera tanda extra no terminó.

## Archivos

- `assets/ui/qa/encargo-51/*.jpg`: las capturas citadas arriba.
- `assets/ui/qa/encargo-51/memoria.csv`: la tabla de memoria completa.
