# Encargo 64, punto 5: memoria. OUKITEL C57 S, candidata-23

Fecha: 2026-12-10, 19:24–23:51. App: com.marcosfeliz.comefeliz.qa, sin reinstalar, sin `pm clear` y sin tocar el código. Tema claro y letra Normal en todas las medidas.

## Conclusión (lo primero)
1. **Ninguna ruta, por sí sola, hace crecer la memoria sin límite.** Si la misma pantalla se abre una y otra vez por enlace, la memoria sube al principio y luego se estabiliza: hoy queda en ~240 MB, buscar en ~220 MB y mapa-corporal en ~210 MB tras 40 aperturas. La primera apertura de cada pantalla cuesta 10–35 MB (código JS, imágenes y cachés) y cada repetición, ~1,5–3 MB que en gran parte no se acumulan.
2. **No hay fuga de pantallas ni de Activities.** `Activities` se queda en **1** siempre y `dumpsys activity activities` no cambia con cada `am start` del enlace: el enlace llega a la misma MainActivity («intent has been delivered to currently running top-most instance»). Tras el BACK, Views vuelve a la cifra de Inicio. Tampoco se apilan pantallas ocultas: después de 5 enlaces y 5 BACK, un BACK desde Entrenar va a Inicio y el siguiente sale de la app (`pila_test.txt`).
3. **La corrida continua de 50 min (736 enlaces, todas las rutas en bucle, pantalla encendida) se estabiliza en 280–360 MB** y al final baja a 278 MB. No se reproduce la subida de e61 (157 → 812 MB en 82 min).
4. **Hallazgo clave: con la pantalla apagada, las pantallas no se desmontan.** A las 19:38 el teléfono se apagó solo (`mLastSleepReason=timeout`, bloqueo con tiempo forzado de 10 s, `mUserActivityTimeoutOverrideFromWindowManager=10000`). Desde ese momento, cada enlace + BACK dejaba la pantalla montada. Ejemplos con 40 enlaces: Views de 13 a **3184** en ejercicio y de 13 a **1621** en herramientas, y PSS de 150 a 286 MB, en línea recta (`pantalla_apagada_1938/conf40.csv`). Con la pantalla encendida, esas mismas rutas no crecen. Esas medidas se descartaron y todo se repitió con la pantalla encendida (`despierto.sh` pulsa WAKEUP cada 4 s).
   **Hipótesis (no probada en el código):** sin pantalla no hay frames (vsync), la animación de cierre de la pantalla no termina y react-native-screens nunca la desmonta. Si en e61 la pantalla se apagó en algún momento de las 82 min (ese informe no lo dice), esto explicaría casi todo el 157 → 812 MB. Otra explicación posible: los cambios de tema, letra e idioma que hacía la galería de e61 a mitad de la corrida (no lo medí).
5. **La pantalla más pesada es editar-rutina (`routine-edit`).** Pinta ~500–600 Views (la lista entera de ejercicios) y en este teléfono tarda **unos 3–6 s en desmontarse** tras el BACK. Las Views vuelven a 108 a los 6 s (`editar_rutina_test.txt`). Con un enlace cada 3,2 s se juntan varias a medio cerrar (hasta 4084 Views), y por eso encabeza la tabla con +125 MB. Con 40 aperturas sigue subiendo poco a poco: 152 → 269 MB, el único caso que no se estabiliza del todo. Native Heap sube de 35 a 98 MB.

## Método
- **Barrido** (`memroute.py`, `rutas15.csv`, `rutas15.log`): para cada una de las 68 rutas de la galería de e61 (`gal.py`, sin `@food`), `am force-stop`, `am start -W` y espera de 6 s. Medida 0 con `dumpsys meminfo`, que da TOTAL PSS, Java Heap, Native Heap, Graphics, Private Other, Views, ViewRootImpl, Activities y AppContexts. Después, 15 veces: `am start -a VIEW -d comefeliz-qa:///<ruta>`, espera de 2,5 s, BACK y espera de 0,7 s. Se mide también tras la 1.ª apertura y al final. Además se cuenta `dumpsys activity activities | grep -c comefeliz.qa` antes y después.
- **Graphics sale siempre 0 en este teléfono** (GPU PowerVR IMG, sin contadores de memoria gráfica en meminfo). La memoria gráfica, si la hay, cae en «Private Other» o «Unknown». Por eso la tabla muestra Private Other en lugar de Graphics.
- **Confirmación ×40** (`memconf.py`, `conf40.csv`): medidas tras 0, 1, 5, 10, 20, 30 y 40 aperturas, para editar-rutina, mapa-corporal, buscar y hoy.
- **Curva** (`curva.py`, `curva.csv`): todas las rutas en bucle (enlace + BACK) durante 50 min y `dumpsys meminfo` cada 5 min.

## Rutas ordenadas por MB ganados (15 aperturas, pantalla encendida)
«1.ª apertura» = MB tras abrir la ruta una vez. «MB por apertura» = (final − tras la 1.ª) / 14. Las Δ están en MB. Views y Activities: antes → después. La base de Views es 108 o 165 según cómo quedara Inicio tras el arranque.

| # | Ruta (pantalla) | Enlace | MB ganados (15 aperturas) | 1.ª apertura | MB por apertura (2.ª–15.ª) | Δ Native | Δ Java | Δ Private Other | Views antes → después | Activities |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | editar-rutina | `routine-edit` | **125.5** | 15.9 | 7.83 | 74.2 | 28.2 | 21.5 | 108 → 4084 | 1 → 1 |
| 2 | hoy | `today` | **73.4** | 31.0 | 3.03 | 40.6 | 7.7 | 21.2 | 165 → 402 | 1 → 1 |
| 3 | buscar | `add?q=arroz` | **69.1** | 28.0 | 2.93 | 32.9 | 12.2 | 21.3 | 108 → 593 | 1 → 1 |
| 4 | mapa-corporal | `workout-map` | **63.4** | 15.8 | 3.4 | 33.9 | 7.3 | 21.2 | 108 → 416 | 1 → 1 |
| 5 | guia | `guide` | **60.7** | 27.1 | 2.4 | 28.8 | 8.7 | 21.2 | 165 → 384 | 1 → 1 |
| 6 | progreso | `progress` | **59.3** | 35.2 | 1.72 | 24.6 | 9.4 | 20.9 | 108 → 273 | 1 → 1 |
| 7 | biblioteca | `workout-library` | **56.3** | 10.8 | 3.25 | 29.1 | 4.7 | 21.2 | 165 → 438 | 1 → 1 |
| 8 | ajustes | `settings` | **56.2** | 25.8 | 2.18 | 24.4 | 9.6 | 21.3 | 165 → 414 | 1 → 1 |
| 9 | rutina-hoy | `workout` | **51.7** | 10.2 | 2.96 | 22.1 | 6.6 | 21.3 | 165 → 713 | 1 → 1 |
| 10 | chequeo | `checkin` | **48.9** | 17.6 | 2.24 | 17.4 | 7.5 | 21.4 | 108 → 374 | 1 → 1 |
| 11 | perfil | `profile` | **47.9** | 18.7 | 2.08 | 19.4 | 5.7 | 21.2 | 165 → 280 | 1 → 1 |
| 12 | suplemento | `supplement?id=creatine` | **47.9** | 22.1 | 1.84 | 18.6 | 7.0 | 21.2 | 165 → 291 | 1 → 1 |
| 13 | coach | `coach` | **47.5** | 16.3 | 2.24 | 15.5 | 9.9 | 21.1 | 108 → 478 | 1 → 1 |
| 14 | peso | `weight` | **46.7** | 21.7 | 1.78 | 15.7 | 5.8 | 21.3 | 165 → 219 | 1 → 1 |
| 15 | registrar | `log` | **46.3** | 15.9 | 2.17 | 14.5 | 9.6 | 21.1 | 108 → 406 | 1 → 1 |
| 16 | macros | `macros` | **45.2** | 15.8 | 2.1 | 15.3 | 7.5 | 21.1 | 108 → 308 | 1 → 1 |
| 17 | ejercicio | `exercise?id=sentadilla-al-aire` | **45.0** | 18.6 | 1.89 | 16.0 | 6.6 | 20.8 | 108 → 280 | 1 → 1 |
| 18 | planes | `plans` | **44.8** | 14.9 | 2.14 | 13.8 | 9.1 | 21.1 | 108 → 372 | 1 → 1 |
| 19 | producto-plan | `plan-product` | **44.1** | 13.7 | 2.18 | 13.7 | 8.5 | 21.1 | 108 → 309 | 1 → 1 |
| 20 | reparto-proteina | `protein-split` | **44.0** | 19.7 | 1.74 | 14.3 | 7.6 | 20.9 | 108 → 172 | 1 → 1 |
| 21 | anotar-serie | `workout-exercise?id=sentadilla-al-aire` | **43.6** | 16.1 | 1.96 | 16.5 | 4.6 | 21.2 | 108 → 278 | 1 → 1 |
| 22 | requisitos-plan | `plan-eligibility?product=guide_cut` | **42.6** | 13.1 | 2.11 | 13.1 | 8.0 | 20.5 | 108 → 294 | 1 → 1 |
| 23 | que-comer | `what-to-eat` | **42.5** | 21.7 | 1.49 | 13.8 | 6.2 | 21.2 | 108 → 222 | 1 → 1 |
| 24 | recordatorios | `reminders` | **42.2** | 20.1 | 1.58 | 17.8 | 6.1 | 17.2 | 108 → 211 | 1 → 1 |
| 25 | mensaje-coach | `coach-send` | **42.1** | 18.7 | 1.67 | 13.8 | 4.7 | 21.3 | 108 → 178 | 1 → 1 |
| 26 | rutinas | `routines` | **40.7** | 14.6 | 1.87 | 10.9 | 7.4 | 21.1 | 165 → 307 | 1 → 1 |
| 27 | privacidad | `privacy-info` | **40.6** | 14.5 | 1.87 | 12.3 | 6.2 | 21.1 | 108 → 270 | 1 → 1 |
| 28 | medidas | `measurements` | **40.0** | 14.2 | 1.84 | 11.9 | 5.7 | 21.1 | 108 → 220 | 1 → 1 |
| 29 | ayuno | `fasting` | **39.8** | 12.9 | 1.92 | 10.8 | 7.6 | 20.4 | 108 → 249 | 1 → 1 |
| 30 | comida | `meal?meal=breakfast` | **39.5** | 18.6 | 1.49 | 12.3 | 4.0 | 21.1 | 108 → 204 | 1 → 1 |
| 31 | premium | `premium` | **39.5** | 13.3 | 1.87 | 11.9 | 5.8 | 21.1 | 165 → 325 | 1 → 1 |
| 32 | fotos-progreso | `progress-photos` | **39.3** | 15.8 | 1.68 | 8.2 | 8.0 | 21.3 | 108 → 214 | 1 → 1 |
| 33 | receta | `recipe` | **39.1** | 13.2 | 1.85 | 10.3 | 6.4 | 21.1 | 165 → 292 | 1 → 1 |
| 34 | crear-alimento | `custom-food` | **39.0** | 14.7 | 1.74 | 12.0 | 4.7 | 21.1 | 108 → 167 | 1 → 1 |
| 35 | entreno-en-curso | `training-in-progress` | **38.9** | 11.8 | 1.94 | 11.3 | 7.8 | 18.5 | 165 → 293 | 1 → 1 |
| 36 | cambiar-telefono | `new-phone` | **38.9** | 13.6 | 1.81 | 10.2 | 6.7 | 21.1 | 108 → 250 | 1 → 1 |
| 37 | compartir | `share` | **38.9** | 19.2 | 1.41 | 13.8 | 2.9 | 21.2 | 108 → 162 | 1 → 1 |
| 38 | mis-alimentos | `my-foods` | **38.8** | 15.0 | 1.7 | 10.5 | 6.5 | 21.1 | 108 → 232 | 1 → 1 |
| 39 | logros | `wins` | **38.8** | 17.3 | 1.53 | 12.8 | 3.5 | 20.8 | 108 → 163 | 1 → 1 |
| 40 | entrenar | `training` | **38.2** | 9.9 | 2.02 | 9.0 | 7.9 | 21.1 | 108 → 326 | 1 → 1 |
| 41 | records | `records` | **38.2** | 15.0 | 1.65 | 9.2 | 6.9 | 20.7 | 108 → 194 | 1 → 1 |
| 42 | guardar-comida | `save-meal` | **37.9** | 14.2 | 1.7 | 8.7 | 6.8 | 21.2 | 108 → 196 | 1 → 1 |
| 43 | exportar | `export-data` | **37.8** | 16.0 | 1.55 | 10.7 | 4.2 | 21.3 | 165 → 218 | 1 → 1 |
| 44 | habitos | `habits` | **37.3** | 12.9 | 1.74 | 10.5 | 6.1 | 19.3 | 165 → 298 | 1 → 1 |
| 45 | copiar-comida | `copy-meal` | **37.1** | 10.6 | 1.89 | 8.5 | 8.0 | 19.8 | 108 → 226 | 1 → 1 |
| 46 | comparar-records | `records-compare` | **36.9** | 12.3 | 1.76 | 9.2 | 6.2 | 20.8 | 108 → 238 | 1 → 1 |
| 47 | fotos-pendientes | `pending-photos` | **36.7** | 13.3 | 1.67 | 10.2 | 4.0 | 21.1 | 108 → 202 | 1 → 1 |
| 48 | comidas-guardadas | `saved-meals` | **36.5** | 9.7 | 1.92 | 8.0 | 7.7 | 20.1 | 108 → 226 | 1 → 1 |
| 49 | dictar | `voice` | **36.4** | 14.1 | 1.6 | 7.9 | 5.7 | 21.1 | 108 → 170 | 1 → 1 |
| 50 | mi-plan | `my-plan` | **36.4** | 10.2 | 1.87 | 8.6 | 7.8 | 19.3 | 108 → 226 | 1 → 1 |
| 51 | metas | `goals` | **36.1** | 13.5 | 1.62 | 9.4 | 5.4 | 20.1 | 108 → 210 | 1 → 1 |
| 52 | agenda | `workout-agenda` | **35.7** | 11.7 | 1.71 | 8.9 | 5.4 | 21.1 | 165 → 295 | 1 → 1 |
| 53 | formulario | `intake` | **35.7** | 9.8 | 1.85 | 10.0 | 7.2 | 18.1 | 108 → 204 | 1 → 1 |
| 54 | escanear | `scan` | **35.4** | 10.6 | 1.77 | 10.4 | 7.5 | 17.0 | 165 → 288 | 1 → 1 |
| 55 | comparar | `compare` | **35.3** | 11.0 | 1.74 | 9.3 | 8.1 | 17.0 | 165 → 283 | 1 → 1 |
| 56 | herramientas | `workout-tools` | **34.3** | 10.4 | 1.71 | 7.1 | 5.7 | 21.1 | 108 → 282 | 1 → 1 |
| 57 | chat | `chat` | **34.3** | 15.1 | 1.38 | 11.7 | 2.6 | 18.8 | 108 → 143 | 1 → 1 |
| 58 | resumen-semanal | `weekly-review` | **33.7** | 13.4 | 1.45 | 9.3 | 2.2 | 20.8 | 108 → 159 | 1 → 1 |
| 59 | mis-suplementos | `my-supplements` | **33.2** | 12.7 | 1.47 | 7.9 | 3.4 | 21.1 | 108 → 143 | 1 → 1 |
| 60 | plato | `plate` | **31.9** | 12.2 | 1.41 | 8.1 | 3.5 | 19.5 | 108 → 147 | 1 → 1 |
| 61 | mes | `month` | **31.8** | 13.1 | 1.33 | 7.6 | 3.5 | 19.6 | 108 → 151 | 1 → 1 |
| 62 | foto-comida | `photo` | **31.6** | 12.0 | 1.4 | 6.4 | 2.3 | 21.1 | 108 → 135 | 1 → 1 |
| 63 | llave | `key-check` | **31.3** | 9.4 | 1.56 | 7.3 | 5.8 | 17.9 | 165 → 239 | 1 → 1 |
| 64 | ejercicios | `exercises` | **31.0** | 10.0 | 1.5 | 7.5 | 5.3 | 17.4 | 165 → 237 | 1 → 1 |
| 65 | diagnostico | `diagnostics` | **28.8** | 11.3 | 1.25 | 7.4 | 1.7 | 18.9 | 165 → 193 | 1 → 1 |
| 66 | constancia | `consistency` | **27.1** | 15.2 | 0.86 | -9.9 | -0.8 | 14.9 | 165 → 289 | 1 → 1 |
| 67 | suplementos | `supplements` | **23.7** | 17.3 | 0.46 | 12.0 | -4.1 | 14.8 | 165 → 422 | 1 → 1 |
| 68 | inicio | `/` | **6.9** | 2.1 | 0.34 | 0.7 | 0.7 | 4.9 | 108 → 158 | 1 → 1 |

Fila 68, «inicio»: BACK desde Inicio cierra la app, así que el contador de Activities baja a 0. No es comparable con las demás.

Lectura de la tabla:
- Mediana: **+39 MB** por ruta en 15 aperturas, de los que ~14 MB son la 1.ª apertura y **~1,8 MB por apertura** después.
- En **Private Other** todas las rutas ganan casi lo mismo (~21 MB). Parece un coste fijo del motor JS, quizá el heap de Hermes (hipótesis), y no algo propio de cada pantalla.
- Lo que cambia de una ruta a otra es **Native Heap**. Las que más suben son editar-rutina (+74), hoy (+41), mapa-corporal (+34), buscar (+33), biblioteca (+29) y guía (+29). Son las pantallas con listas largas, imágenes o fotos de ejercicios (hipótesis: decodificación de imágenes y nodos de Fabric/Yoga).
- **Java Heap** gana poco (+2 a +12 MB, +28 en editar-rutina).

## Confirmación ×40 (pantalla encendida, `conf40.csv`)
| Ruta | PSS 0 → 1 → 5 → 10 → 20 → 30 → 40 aperturas (MB) | Native 0 → 40 | Views a los 40 | ¿Se estabiliza? |
|---|---|---|---|---|
| editar-rutina | 152 → 168 → 232 → 243 → 258 → 260 → **269** | 35 → 98 | 3588 (aún desmontándose) | Casi: +11 MB entre la 20 y la 40 |
| hoy | 153 → 186 → 233 → 241 → 237 → 236 → **244** | 35 → 90 | 345 | Sí, desde la 5.ª |
| buscar | 154 → 181 → 203 → 203 → 220 → 219 → **220** | 35 → 64 | 207 | Sí |
| mapa-corporal | 154 → 168 → 187 → 201 → 211 → 216 → **210** | 35 → 60 | 185 | Sí |

Activities = 1 y el mismo PID en todas las medidas.

## Curva continua: 50 min, 736 enlaces, pantalla encendida (`curva.csv`)
| min | 0 | 5 | 10 | 15 | 20 | 25 | 30 | 35 | 40 | 45 | 50 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| enlaces | 0 | 74 | 148 | 221 | 294 | 368 | 441 | 514 | 588 | 661 | 735 |
| TOTAL PSS (MB) | 155 | 280 | 299 | 303 | **358** | 325 | 325 | 298 | 289 | 296 | 286 (278 al cerrar) |
| Native (MB) | 36 | 89 | 90 | 92 | 130 | 99 | 95 | 76 | 78 | 77 | 74 |
| Java (MB) | 16 | 23 | 34 | 29 | 35 | 33 | 39 | 28 | 23 | 30 | 25 |
| Private Other (MB) | 20 | 47 | 51 | 55 | 58 | 54 | 54 | 58 | 54 | 54 | 54 |
| Views | 165 | 422 | 679 | 1390 | 1270 | 1631 | 1688 | 759 | 648 | 1221 | 1767 |

Activities = 1 y el mismo PID (20102) durante toda la corrida. En 5 min sube +125 MB (la primera vuelta por todas las pantallas) y después oscila entre 280 y 360 MB, sin tendencia hacia arriba. Las Views van y vienen (pantallas a medio desmontar en el momento de medir), sin crecer de forma sostenida.

Comparación con e61 (misma candidata y mismo teléfono): 157 → 294 MB (5 min) → 428 (16 min) → 623 (51 min) → 812 MB (82 min).

## Qué falta / siguiente paso
- **Repetir la curva con la pantalla apagada a propósito** (unos 10 min) para confirmar la hipótesis del punto 4 sobre toda la app y no solo sobre 2 rutas. Si se confirma, el «crecimiento sin parar» sería un efecto del método de prueba (o de un uso real con la pantalla apagada, que es raro) y no una fuga al navegar.
- Medir si los cambios de tema, letra o idioma a mitad de la corrida (lo que hacía la galería de e61) multiplican la memoria. No lo hice.
- En el código (no tocado): editar-rutina pinta la lista entera de ejercicios (~500 Views). Virtualizarla (FlatList/FlashList) reduciría el pico y el tiempo de cierre.

## Archivos (`logs/`)
`memroute.py`, `memconf.py`, `curva.py`, `despierto.sh`, `rutas15.csv/.log`, `tabla_rutas.md`, `conf40.csv/.log`, `curva.csv/.log`, `pila_test.txt`, `editar_rutina_test.txt`, `pantalla_apagada.log` (solo 1 aviso, a las 21:50:39: un fallo momentáneo de adb, «device not found»; el teléfono no se durmió, último sleep a las 19:38), `estado_final.txt`. En `pantalla_apagada_1938/` están las medidas hechas con la pantalla apagada: el barrido y ×40 de herramientas, ejercicio, hoy, agenda y peso. Se guardan como prueba del punto 4 y no cuentan para la tabla.
