# QA Encargo 32: candidata-2 en el ZTE (6 de diciembre de 2026)

**Resultado: 2 pasos PASAN (1 y 6), 3 FALLAN (3, 4 y 5 parcial) y el paso 2 pasa con una nota. Además, la candidata-2 se cierra al arrancar tal como sale y hay dos cierres inesperados más.**

## Qué se probó
- Candidata: `candidata-2` (`defd3a51`). El paquete del bundle (SHA-256 `ee16238b…4bfe`) y el del JSON ficticio (`838fd466…`) coinciden con el `LEEME.md`.
- Compilada en local con `APP_VARIANT=qa` (variables del perfil `qa` de `eas.json`). El `aapt` del APK dice paquete `com.marcosfeliz.comefeliz.qa`, nombre «Come Feliz QA», distinto de la app normal.
- Teléfono: ZTE Z2473 (720×1600). Se instaló **solo** el APK de QA. La app normal (`com.marcosfeliz.comefeliz`, actualizada el 3-oct) y la de desarrollo (1-dic) no cambiaron de fecha.
- **Un parche local, no de la candidata:** tal como sale, la app se cierra al abrir (ver A1). Para poder probar quité en mi copia local del manifiesto el arranque de anuncios (`tools:node="remove"` sobre `MobileAdsInitProvider`). El código de la candidata no se tocó.
- Letra Normal, español (inglés solo en el paso 4, y se devolvió), claro. Capturas en `assets/ui/qa/encargo-32/`.

## Los 6 pasos
| # | Paso | Resultado |
|---|---|---|
| 1 | Inicio y Hoy | **PASA** |
| 2 | Entrenar Sencillo | **PASA** (con una nota) |
| 3 | Rutina y Chequeo | **FALLA** |
| 4 | Macros | **FALLA** |
| 5 | Perfiles / series anteriores | **FALLA PARCIAL** (series anteriores pasa; perfiles A→B→A no se pudo probar) |
| 6 | Copias de seguridad | **PASA** (con notas) |

### 1. Inicio y Hoy: PASA
- «Tu día» abre Hoy (`1a-hoy.png`).
- Registrar comida («Arroz blanco hervido», 205 kcal) vuelve a Hoy en la misma fecha con la barra «Deshacer» (`1e-tras-agregar.png`). Deshacer deja el día como antes.
- Repetido en «Ayer»: vuelve al día anterior con «Deshacer» (`1j-ayer-tras-agregar.png`) y deshace (`1k-ayer-deshecho.png`).
- Nota: la barra «Deshacer» dura pocos segundos; hay que tocarla enseguida.

### 2. Entrenar Sencillo: PASA
- Mapa corporal: Pectoral (frente) → «5 ejercicios directos» y 5 filas (`2c-pectoral.png`); Glúteos (espalda) → 5 y 5 (`2e-gluteos.png`). El número coincide con la lista.
- «Isquiotibiales» sale completo (`2d-mapa-espalda.png`).
- Ficha de «Empuje de cadera con barra» → Atrás vuelve a «Ejercicios directos · Glúteos» (`2g-atras.png`).
- Mis récords → «Editar serie»: 10 reps → 12 reps (`2o-editada.png`).
- Nota: en Entrenar solo está «Mis rutinas» arriba; «Crear rutina» solo aparece dentro de Mis rutinas como «Nueva rutina», no junto a «Mis rutinas».

### 3. Rutina y Chequeo: FALLA
- PASA: empezar rutina («PruebaQA»), anotar series y borrar una: «Series registradas aquí» baja de 2 / 3 a 1 / 3 (`3zt-contador-2de3.png`, `3zr-contador-1de3.png`).
- PASA: botón «Entrenar» dentro de la rutina → «Continuar rutina» vuelve a la misma rutina (`3zl-entrenar-dialogo.png`, `3zk-continuar.png`). La pestaña Ejercicios de la barra, en cambio, no muestra ningún «Continuar» con una rutina en curso.
- PASA: «Terminar» → «Rutina terminada» con resumen (`3zj-resumen.png`). La tarjeta se titula «¡Récord personal!» pero dice «no hubo récords nuevos».
- **FALLA: Coach → Enviar chequeo.** En Coach solo hay «Planes», «Mensajes» y «Ver servicios» (`3zh-coach-abajo.png`); no existe «Enviar chequeo». La ruta `checkin` abre una pantalla vacía con solo la cabecera (`3zf-checkin.png`).

### 4. Macros: FALLA
- PASA: Sencillo en español e inglés; kg·cm y lb·ft/in cambian las unidades; Avanzado («De pago», sin compras) abre «Objetivos / Distribución / Historial» y se vuelve a Simple (`4a-macros.png`, `4b-kg.png`, `4c-avanzado.png`, `4f-macros-en.png`).
- **FALLA (P1): las tarjetas de opciones no muestran el texto.** En «Actividad» y «Tu intención ahora» solo se ve un recuadro con un círculo; «Media», «Alta», «Bajar», «Mantener», «Subir» existen solo para el lector de pantalla (`4b-kg.png`, `4g-opciones-en.png`). Pasa igual en español e inglés.
- Detalle: al pasar a libras, «Ritmo aproximado por semana» muestra «1.10231 lb».
- Detalle: en español «Simple» y «Avanzado» salen como dos botones apilados y en inglés como un selector de dos mitades.

### 5. Perfiles y series anteriores: FALLA PARCIAL
- **No se pudo probar perfil A → B → A:** en la variante QA no hay forma de cambiar de perfil. El botón «PQ» abre la edición del perfil (`5a-perfil.png`), no un selector, y sin cuentas no se crea otro perfil.
- PASA: restaurar el JSON ficticio → aparece «Series de antes en este teléfono · 6 series» (`5c-series-anteriores.png`) → «Son mías: añadirlas a mi perfil» pide confirmación → «Listo: añadimos 6 series a tu perfil» (`5e-anadidas.png`) → «Deshacer» las devuelve a «6 series de antes» (`5f-deshecho.png`).

### 6. Copias de seguridad: PASA (con notas)
- «Guardar respaldo del dispositivo» muestra el aviso y, al confirmar, se crea `comefeliz-respaldo-2026-12-06.json` (`6a-guardar-aviso.png`, `6b-tras-guardar.png`). No se compartió con nadie. La app solo lo ofrece por la hoja de compartir: no queda un archivo que se pueda guardar en el teléfono para restaurarlo después.
- Para la restauración usé el JSON ficticio, con el diario ya cambiado (1 comida de 205 kcal, 1 rutina, series). La app avisa de que guardó un respaldo previo (`6k-aviso-restaurar.png`, `6l-restaurado.png`).
- «Deshacer la restauración»: vuelve el diario («Registradas 205 de 1,420 kcal», `6q-diario-recuperado.png`), la rutina «PruebaQA» y las series. Las «Rutinas de antes» del respaldo se quedan, como avisa el texto.
- «Exportar diario (CSV)» pide confirmación y ofrece `comefeliz-diario-2026-12-06.csv` en la hoja de compartir (`6s-csv-hoja.png`); no abre el archivo, solo lo ofrece para compartir.

## Fallos fuera de los pasos
- **A1 (P1) La candidata-2 se cierra al arrancar.** `Invalid application ID` de AdMob. El perfil `qa` quita el plugin de anuncios de la configuración, pero el módulo sigue compilado y falla sin el identificador. Está en el paquete que sale de `eas build --profile qa`, no solo en mi compilación. Hizo falta el parche local descrito arriba.
- **A2 (P1) La app se cierra al buscar un alimento.** `SecurityException: Permission denied (missing INTERNET permission?)` en el hilo `OkHttp Dispatcher`, por una petición de red del módulo `expo-fetch`. La variante QA no tiene permiso de internet y la excepción no se captura (`crash-sin-internet.txt`). Ocurrió al buscar «arroz» desde «Añadir a Desayuno» abierto desde un día; las otras búsquedas funcionaron. No pude repetirlo a voluntad.
- **A3 (P2) La primera vez que elegí el archivo del respaldo**, la app volvió a la pantalla de inicio del teléfono sin restaurar nada. El segundo intento funcionó. No hay registro de cierre; puede ser el limpiador de memoria del ZTE.
- **A4 (P2)** «Anotar serie»: el teclado tapa el botón y los campos no se desplazan; y en el editor de rutinas el botón «Guardar rutina» está al final de la lista completa de ejercicios, tras decenas de deslizadas.
- **A5 (P2)** Hoy («Tu día») no muestra la barra inferior ni un botón de volver visible.
- **A6 (P3)** «Muy gra…» cortado en el selector de tamaño; la pestaña «Más» seleccionada muestra «M…»; «Comidas guardadas» se parte en «guardad/as» en «Añadir a Desayuno»; el texto de accesibilidad «Inicio» queda en español en inglés; en inglés, «Abductores» sale con letra más pequeña que las demás etiquetas del mapa.

## Sin probar
Perfil A → B → A (ver paso 5), lector de pantalla, claro/oscuro y letra Muy grande, y restaurar exactamente la copia hecha con «Guardar copia».

## Estado en que quedó el ZTE
App normal y de desarrollo sin tocar. «Come Feliz QA» tiene datos de prueba (comida de 205 kcal, rutina «PruebaQA», series, rutina de antes), en español. El archivo ficticio que copié a Descargas se borró.
