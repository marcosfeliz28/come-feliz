# QA 52 · Agente C: emulador grande (1440×3120, Android 14) · candidata-19

**Equipo:** AVD `qa52_C` (API 34 google_apis x86_64, 1440×3120, 560 dpi, 3 GB de RAM), `emulator-5558`, `-gpu swiftshader_indirect -no-window`.
**APK:** `qa-c19.apk` (`com.marcosfeliz.comefeliz.qa`). **Maestro:** `--device emulator-5558`. El puerto por defecto del driver no chocó, así que no hizo falta el 7102.
**Datos:** solo inventados. Perfil «Prueba», hombre, nacido en 1992, 5 pies 9 pulg., 170 lb, actividad suave y meta de mantener el peso. Sin recordatorios.
**Tema:** se cambió con `adb shell cmd uimode night yes/no`, con «Apariencia» en «Sistema» (el valor por defecto de la app).

## Preparación
- La imagen arranca en inglés y la app sale en inglés, así que los flujos (que buscan textos en español) no pueden pasar. Puse el sistema en `es-US` (`setprop persist.sys.locale es-US` con adb root y reinicio del framework). Después borré los datos de la app (`pm clear`) y la abrí de nuevo.
- Con swiftshader y varios emuladores a la vez salió dos veces el aviso «IU del sistema no responde». Lo cerré con «Esperar», oculté esos avisos (`hide_error_dialogs 1`) y apagué las animaciones del sistema.
- La bienvenida (pasos 1 a 5) se completó a mano por adb. Sale al tocar «Registrar comida» sin perfil.
- Antes del flujo 8 hice `adb push` de `respaldo-sintetico-maestro.json` a `/sdcard/Download/`.
- El flujo 9 se corrió desde una copia sin «:» en el `name` (`flujos-usados/9-lo-comi-sin-dos-puntos.yaml`).

## Resultados (flujos originales de `.maestro/`)

| Flujo | Claro | Oscuro | Causa del fallo | ¿App o flujo? |
|---|---|---|---|---|
| 1 Inicio → Tu día → Hoy | PASA | PASA | | |
| 2 Registrar → buscar arroz → ficha | PASA | PASA | | |
| 3 Ficha de ejercicio | PASA | PASA | | |
| 4 Anotar serie (sin guardar) | PASA | PASA | | |
| 5 Inicio → Ajustes | PASA | **FALLA** | En oscuro, Ajustes muestra a propósito otro subtítulo: «Tu experiencia, bajo tu control.» (`editorial.settingsSubtitle`, `settings.tsx` l. 362-373). El flujo exige «Tu experiencia, a tu medida.», que solo existe en claro. | **Flujo** |
| 6 Diagnóstico → PDF de prueba | PASA | PASA | | |
| 7 Registrar con letra «Muy grande» | **FALLA** | **FALLA** | (a) `scrollUntilVisible "Tamaño de la letra"` agota los 20 s por defecto: Ajustes es muy larga y en este emulador lento no llega. (b) Con 120 s sí llega, pero tras tocar «Muy grande» la app **se queda en Ajustes** (la letra crece en el sitio) y el flujo espera «¿Qué quieres hacer?». Es lo mismo que en el teléfono real. | **Flujo** (timeout y espera desfasada). Hay además un **error de texto en la app**: `textSizeHint` dice «Al cambiarlo, la app vuelve a la pantalla de inicio.», pero ya no vuelve (`setTextSize` en `store/app.ts` l. 296 solo guarda y aplica). |
| 8 Restaurar respaldo y deshacer | **FALLA** | **FALLA** | `scrollUntilVisible "Restaurar respaldo del dispositivo"` agota los 20 s. La captura muestra que el desplazamiento avanza, pero no llega a tiempo (va por «Apariencia»). | **Flujo** (timeout corto para una pantalla tan larga). |
| 9 Reto de ejemplo: Lo comí y deshacer | PASA | PASA | En claro pasó **desde cero**, incluida la parte de requisitos: el perfil es de hombre, así que no sale la pregunta de embarazo. En oscuro reutilizó el reto ya creado. | |

**Total: 7 de 9 pasan en claro y 6 de 9 en oscuro. Ningún fallo es de funcionamiento de la app.**

### Pruebas de diagnóstico (copias en `flujos-usados/`)
| Variante | Claro | Oscuro | Qué demuestra |
|---|---|---|---|
| 8 con `timeout: 120000` en los dos `scrollUntilVisible` | PASA | PASA | Restaurar, «Datos restaurados.», «Batida sintética Maestro» en Mis alimentos, «Deshacer la restauración» y «Volviste a tus datos de antes.»: todo funciona. Solo falla el tiempo de espera del flujo. |
| 7 con `timeout: 120000`, sin más cambios | FALLA | | Llega y toca «Muy grande», pero no aparece «¿Qué quieres hacer?»: la app ya no vuelve a Inicio. |
| 7 con `timeout: 120000` + `launchApp stopApp` tras «Muy grande» | PASA | PASA | Con «Muy grande» se busca arroz, se abre la ficha y se llega a «Agregar a Almuerzo» desplazando. El `onFlowComplete` deja la letra en «Normal». |

**Arreglos propuestos para los flujos** (sin tocar el repositorio):
- Flujo 5: aceptar los dos subtítulos («Tu experiencia, (a tu medida|bajo tu control)\\.») o buscar solo «Modo oscuro».
- Flujos 7 y 8: `timeout: 120000` en cada `scrollUntilVisible` de Ajustes.
- Flujo 7: cambiar la espera de «¿Qué quieres hacer?» por `launchApp: stopApp: true`.
- Además, quitar del hint de la app la frase «la app vuelve a la pantalla de inicio», o volver a ese comportamiento.

## Error de la app encontrado: botón «Deshacer» casi invisible (claro y oscuro)
En la guía del reto, después de «Lo comí», el botón **«Deshacer»** de la comida se ve como desactivado: el texto apenas contrasta con el fondo. En claro el texto es blanco sobre beige; en oscuro es verde muy oscuro sobre verde oscuro.
- Según uiautomator, 10 s después de anotar el botón está **activo**: `enabled="true"`, `clickable="true"`, con el accessibilityLabel «Deshacer: Desayuno». Maestro lo toca bien. Así que no es un estado «ocupado» momentáneo.
- **Causa en el código:** en `GButton` (`src/components/Galaxy.tsx` l. 233-234), la variante `secondary` usa el fondo `galaxy.raised` y el color de texto `galaxy.onButton`. Ese color está pensado para el botón coral principal, no para un fondo `raised`.
- **Alcance:** hay 8 usos de `GButton variant="secondary"`, en `app/guide.tsx`, `app/exercise.tsx`, `app/exercises.tsx` y `components/PlansWelcome.tsx`. Todos podrían tener el mismo problema; en este emulador solo vi el de la guía.
- Capturas: `pantalla-grande/deshacer-claro-recorte.jpg`, `pantalla-grande/deshacer-oscuro-recorte.jpg` y `pantalla-grande/deshacer-oscuro-completa.jpg`.

## Lo visto en pantalla grande (1440×3120, 560 dpi ≈ 411×891 dp)
- **Imágenes nítidas, sin pixelado.** Revisé recortes 1:1 del logo CF de la bienvenida, el vaso de Agua, la foto de Movimiento, el arroz de la ficha y la foto de Ajustes en oscuro (`pantalla-grande/*.jpg`).
- **Nada estirado ni con márgenes raros:** el ancho en dp es el de un teléfono normal, así que el diseño se ve igual que en el teléfono. Las tarjetas, chips, segmentados y la barra inferior están bien alineados en los dos temas.
- La foto del vaso en la tarjeta Agua llega al borde derecho de la tarjeta, sin margen. Parece hecho a propósito (sangrado de la foto), no un error.
- «Muy grande» (flujo 7) también se ve bien: el texto se ajusta en varias líneas, nada se corta y «Agregar a Almuerzo» se alcanza desplazando.
- En la bienvenida, con el teclado numérico abierto, el teclado tapa «Siguiente». Es normal en Android, pero en esta pantalla un toque a la altura del botón cayó en una tecla y metió un «9» extra en el peso (1709 lb). La validación lo detectó («entre 67 y 661»). Es un detalle menor.
- Ajustes es una pantalla **muy larga**. En un equipo lento, Maestro necesita más de 20 s para bajar hasta «Tamaño de la letra» o «Datos». Desde el punto de vista de la app no es un fallo, pero explica los timeouts.

## Archivos
`C:\Users\marco\cf-noche\e52\out\assets\ui\qa\encargo-52\emulador-c\` (≈2,4 MB):
- `logs/<tema>-<flujo>.txt`: salida de Maestro de cada corrida (claro, oscuro, claro_diag, oscuro_diag y oscuro_diag2).
- `capturas/`: 34 JPG de 540×1170, con las `takeScreenshot` de los flujos y las capturas de fallo (`FALLO-…`).
- `pantalla-grande/`: recortes 1:1 y capturas completas de ejemplo.
- `flujos-usados/`: copias de diagnóstico (7, 8, 90-deshacer) y el 9 sin «:».

El emulador `emulator-5558` quedó apagado (`emu kill`). No toqué el teléfono ni los otros emuladores. No hice commit ni push.
