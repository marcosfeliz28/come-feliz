# QA 55 · Agente B: emulador Android 10 (720×1280) · candidata-21

## Equipo
- AVD `qa52_B` (Android 10, `google_apis`), serial `emulator-5554`. No se tocó el teléfono físico ni otro emulador.
- Se instaló `qa-c21.apk` con `install -r` sobre los datos de la QA 52 (perfil «Prueba», reto de ejemplo Secado).
- El emulador trae Drive (`com.google.android.apps.docs`) como visor de PDF.
- **No trae TalkBack** (no hay `com.google.android.marvin.talkback`, ni Play Store para instalarlo).
  - Por eso la parte de lector de pantalla se comprobó con `uiautomator dump --compressed`: clase (rol), `content-desc`, `checkable`, `checked` y `selected` de cada nodo.
  - No hay registro de voz en `logcat`. Los ajustes de accesibilidad no se cambiaron: siguen en `null` / `0`.
- Scripts: `e55/B/h.sh` y `e55/B/ax.sh` (+ `ax.py`). Volcados `*.xml` y capturas `*.png` en `e55/B/`. Capturas reducidas en `capturas/`.

## Tabla

| # | Comprobación | Estado | Evidencia |
|---|---|---|---|
| 1 | PDF de Biblioteca: 5 aperturas seguidas (Diagnóstico › «Abrir PDF de prueba (QA)», con Atrás entre cada una) | **ARREGLADO** | Ronda 1: hubo 5 `START u0 … application/pdf` en logcat; los intentos 2–5 dejan `mCurrentFocus` en `com.google.android.apps.docs/…PdfViewerActivity`. El 1.º, a los 6 s, aún estaba en negro (Drive arrancando en frío) y luego Atrás volvió a la app. Ronda 2, esperando 10 s: los **5 de 5** muestran `PdfViewerActivity` al frente, con 5 `START` en logcat. Ningún «El visor del PDF anterior sigue abierto…» (`viewer_busy`). Tras cada Atrás: `com.marcosfeliz.comefeliz.qa/.MainActivity`. `capturas/01-pdf-visor-drive.jpg` |
| 1b | Otro lugar que abra el PDF de Biblioteca | n/a | En el código solo lo usa `LibraryPdfQaButton` (pantalla `diagnostics`). El «PDF de tu plan» se descarga del servidor y no pasa por `libraryPdfIntent.ts`. |
| 1c | Sin visor de PDF (Drive desactivado con `pm disable-user`; luego se volvió a activar) | OK | La app muestra la alerta «No hay un lector de PDF disponible. Instala uno e inténtalo de nuevo.». `capturas/02-pdf-sin-visor-alerta.jpg` |
| 2 | Perfil: sexo y unidades | **ARREGLADO** | `RadioButton` con `checkable`; el elegido tiene `checked` y `selected` («Hombre», «Kilos y cm»). `capturas/03-perfil-sexo-unidades.jpg` |
| 3 | Perfil: actividad, objetivo, ritmo y proteína | ARREGLADO (con un matiz) | `RadioButton` con `checked` en el elegido, pero **sin `selected`**. TalkBack dirá «marcado» y no «seleccionado», a diferencia de los chips de sexo y unidades. Es coherente con su rol de opción, así que no es fallo; lo anoto por si se quiere la misma palabra en todo. |
| 4 | Macros: plan, sexo, unidades, objetivo | **ARREGLADO** | «Simple · Gratis», «Hombre» y «kg · cm» tienen `checked` y `selected`. Actividad y objetivo («Bajar») tienen solo `checked`, igual que en Perfil. Las pestañas Estimar/Resultado/Ayuda tienen `selected`. `capturas/04-macros-sexo.jpg`, `05-macros-objetivo.jpg` |
| 5 | Mapa corporal: filtros | **ARREGLADO** | Todas/Pesas/Cardio/Estiramiento/Pliometría y Frente/Espalda son `RadioButton`. Al tocar «Cardio», pasa a `checked`+`selected` y «Todas» se desmarca. `capturas/06-mapa-filtro-cardio.jpg` |
| 6 | Recordatorios: días | **ARREGLADO** | `ToggleButton` con el nombre largo («lunes»…) y `checked`+`selected`. Al tocar «lunes» se desmarca, y al volver a tocarlo se marca otra vez (lo dejé como estaba). `capturas/09-recordatorios-lunes-off.jpg` |
| 7 | Recordatorios: interruptores dicen su estado | **ARREGLADO** | `Switch` `checkable`, con etiqueta completa (por ejemplo «Recordatorio: Desayuno, 08:00») y `checked`, que cambia a ACTIVADO/DESACTIVADO al tocarlo. Lo probé y lo devolví a apagado. `capturas/07-…`, `08-recordatorios-desayuno-on.jpg` |
| 8 | Recordatorios: fila con interruptor = un solo control | **SIGUE** | La fila no es un control. Son el título («Desayuno») y la hora («08:00») como textos sueltos, más el `Switch` pequeño ([433,761][527,815] = 47×27 dp) y el botón «Cambiar la hora». Tocar el texto de la fila **no** cambia el interruptor. El origen es `src/app/reminders.tsx`, en la fila que monta `<Switch>` (~l. 425): el `Switch` lleva la etiqueta, pero la fila no es `Pressable` ni agrupa los textos. TalkBack se para en el título, en la hora y en el interruptor, que además mide menos de 48 dp de alto. |
| 9 | Ajustes: interruptores | **ARREGLADO** | Cada fila es **un** `Switch` a todo lo ancho ([81,…][639,…]), sin hijos accionables. Son «Semáforo de alimentos», «Ocultar calorías y números», «Consejo del día» y «Confeti en las rachas». Al tocar el texto de «Consejo del día», `checked` pasa de true a false (y luego lo devolví). Los grupos Apariencia, Idioma, Letra y Vista son `RadioButton` con `checked`+`selected`. `capturas/10-ajustes-switches.jpg`, `11-…` |
| 10 | Guía: series | **ARREGLADO** | `ToggleButton` con la etiqueta «Serie 1 de Plancha». Al marcarla: `checked="true" selected="true"`; al desmarcarla vuelve a false. «Mostrar calorías y macros» es un `Switch` de fila entera. `capturas/12-guia-serie1-marcada.jpg` |
| 11 | Guía: cuenta del descanso | **NUEVO** (P3) | En 720×1280 el tiempo del descanso se parte en dos líneas: «0:2» y «9» debajo. `capturas/13-guia-descanso-partido.jpg` |
| 12 | Guía: etiquetas con coma inicial | **NUEVO** (P3) | Los botones tienen `content-desc` «, Marcar el día como cumplido» y «, Quitar el ejemplo», con «, » delante. Parece un prefijo vacío unido con coma. TalkBack casi no lo nota, pero está mal formado. |

## Nota de método
- Mientras corre la cuenta del descanso en la Guía, `uiautomator dump` falla con «could not get idle state» y deja el volcado anterior.
  - Al principio eso hizo parecer que la serie marcada seguía en `checked=false`.
  - Repetido tras pulsar «Saltar», el estado es correcto (fila 10). No es un fallo de la app.
- Sin TalkBack instalado, «seleccionado», «marcado» y «activado/desactivado» se deducen de `selected`, `checked` y del rol `Switch`, que es lo que lee TalkBack en Android 10. No se oyó la voz.

## Cierre
- Drive se volvió a activar.
- El recordatorio de Desayuno, el día lunes, «Consejo del día» y la serie de Plancha quedaron como estaban.
- El emulador se apagó con `adb -s emulator-5554 emu kill`.
