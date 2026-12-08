# QA 52 · Agente D: tableta Android 13 con letra Muy grande · candidata-19

**Fecha:** 08/12/2026 · **APK:** `qa-c19.apk` (com.marcosfeliz.comefeliz.qa) · **Dispositivo:** emulador `emulator-5560`, AVD `qa52_D`
(perfil pixel_tablet, Android 13 API 33 google_apis x86_64, 1600×2560 en vertical, densidad 320 → sw800dp, 3 GB de RAM, GPU swiftshader).
**Letra del sistema:** `font_scale 2.0` («Muy grande»). **Datos:** solo inventados (perfil «Ficticio», hombre, 1988, 178 cm, 80 kg, actividad media, bajar de peso).
No se publicó ni se envió nada. Teléfono físico y otros emuladores sin tocar.

## Preparación (notas)
- La imagen arranca en inglés y `persist.sys.locale es-US` + reinicio no cambió el idioma del sistema. Se usó el idioma por app de Android 13:
  `cmd locale set-app-locales com.marcosfeliz.comefeliz.qa --locales es-US`. La app quedó en español (Ajustes › Idioma = «Del teléfono»).
- El emulador, lento por los otros 4 emuladores, mostró varias veces «System UI isn't responding». Se ocultaron los diálogos con `settings put global hide_error_dialogs 1`.
- Bienvenida completa en 5 pasos (Sobre ti, actividad, objetivo, plan diario de 2,130 kcal y recordatorios con «Ahora no»). Sin errores.
- **Letra:** la app limita el aumento del sistema (`typography.tsx`): ×1.5 en el texto normal, ×1.25 en títulos y ×2 en la barra inferior. Con 2.0 se nota sobre todo en la barra inferior; el resto del texto crece menos que en el sistema. Los `Alert` nativos sí usan ×2 completo (captura 08) y caben.
- **Tema:** el oscuro se puso con `cmd uimode night yes` y la app en Apariencia «Sistema». El claro, con `night no`.
- Flujos copiados a `e52/D/flows/` sin los «:» del `name` (el 9 daba InvalidPathException). Respaldo sintético subido a `/sdcard/Download/` con `adb push`.

## Resultados de los 9 flujos (pasada completa con `maestro test flows/`)

| Flujo | Claro | Oscuro | Causa / comentario |
|---|---|---|---|
| 1 Inicio › Tu día › Hoy | PASA | PASA | |
| 2 Registrar › buscar arroz › ficha | PASA | PASA | |
| 3 Ficha de ejercicio | PASA | PASA | |
| 4 Anotar serie (sin guardar) | PASA | PASA | |
| 5 Inicio › Ajustes | PASA | FALLA (flujo) | En oscuro, Ajustes tiene otro encabezado («Tu experiencia, bajo tu control.», con secciones Perfil / Privacidad y datos / Accesibilidad). El flujo busca el texto del claro, «Tu experiencia, a tu medida.» (`settings.tsx` líneas 364–373). Es a propósito: el flujo solo sirve en claro. |
| 6 Diagnóstico › PDF | **FALLA (app, intermitente)** | PASA | En la pasada en claro, al abrir la app justo después del flujo 5 salió la pantalla de error de arranque «Algo salió mal / Reintentar» (`_layout.tsx`, `load()` rechazó; captura 03). Volví a correr el flujo 6 solo y luego 5+6 dos veces seguidas: pasó las 3 veces. Tampoco salió en 6 arranques en frío a mano. Pasó 1 vez de unos 25 arranques. El logcat ya no guardaba el `console.error('Startup failed')`. |
| 7 Registrar con letra Muy grande | FALLA (flujo) | FALLA (flujo) | Igual que en el teléfono: tras tocar «Muy grande» la app se queda en Ajustes y ya no vuelve a Inicio. El texto de Ajustes todavía dice «Al cambiarlo, la app vuelve a la pantalla de inicio». Eso es una **incoherencia de texto en la app**. Además, `onFlowComplete` no llega a «Tamaño de la letra» (scrollUntilVisible con centerElement agota los 20 s). La letra de la app se queda en «Muy grande» y contamina el flujo 8. La variante **7b** (reabre la app tras elegir Muy grande) **PASA** la parte principal en claro y en oscuro: con Muy grande se llega a «Agregar a Almuerzo» desplazando (captura 06). |
| 8 Restaurar respaldo y deshacer | FALLA (flujo) | FALLA (flujo) | Igual que en el teléfono: `scrollUntilVisible` con `centerElement` no da por visible «Restaurar respaldo del dispositivo» aunque está en pantalla (captura 04; Maestro sí lo ve en `hierarchy`, con los límites correctos). Sin `centerElement` y con timeout de 40 s (variante **8b**) el flujo entero **PASA en claro**: restaura, aparece la «Batida sintética Maestro» y al deshacer desaparece. En oscuro, 8b restauró bien, pero el desplazamiento rápido de Maestro se pasó de largo de «Deshacer la restauración». Lo deshice a mano y la batida ya no está. La app está bien; falla el flujo en un dispositivo lento. |
| 9 Reto de ejemplo: Lo comí | PASA | PASA | En claro pasó **desde cero, incluida la parte de requisitos** (en el teléfono esa parte fallaba). En oscuro reutilizó el reto ya creado. |

**Resumen:** 6/9 en claro y 6/9 en oscuro con los flujos tal cual. Con las variantes 7b y 8b, más el 5 solo en claro, todo lo que prueban los flujos funciona en la app. La excepción es el error de arranque intermitente del flujo 6.
Variantes en `registros/flujos-ajustados/`.

## Hallazgos de tableta y letra grande
1. **(P2) Error de arranque intermitente «Algo salió mal».** Salió una vez al relanzar la app con `stopApp` justo después de navegar por Ajustes; con «Reintentar» se recupera. Merece que lo revisen. Conviene registrar la causa de `load()` en un sitio que se pueda leer en la QA, porque el logcat la pierde.
2. **(P3) La orientación está fija en vertical** (`app.config.ts: orientation 'portrait'`). Con `user_rotation 1`, y también forzando la pantalla a 2560×1600 con `wm size`, Android 13 gira la pantalla para mantener la app en vertical (captura 09). Por eso no se pudo probar en horizontal. Ojo: desde Android 16, en pantallas sw ≥ 600dp el sistema ignora el bloqueo de orientación, así que en tabletas con Android 16 la app se verá en horizontal sin haberse probado.
3. **(P3) Columnas demasiado anchas.** En tableta casi todo ocupa el ancho entero, unos 750dp: los campos de la bienvenida (captura 01), las tarjetas de Hoy y el formulario de anotar serie. Las líneas de texto de Ajustes y de la explicación del plan diario pasan de 100 caracteres. Se lee, pero no tiene ancho máximo. Ningún botón se sale ni se corta.
4. **(P3) Incoherencia de texto en Ajustes.** «Al cambiarlo, la app vuelve a la pantalla de inicio», pero la app se queda en Ajustes (claro y oscuro).
5. **(P3) El diálogo «Deshacer la restauración» reutiliza el texto de restaurar**: «…se reemplazará por el del respaldo… Antes de restaurar guardamos…». Además dice «**1 pesos**» (debería ser «1 peso»). Con letra ×2 el diálogo ocupa casi toda la altura, pero cabe (captura 08).
6. **(P4) Botón «Deshacer» tenue** en la tarjeta del reto justo después de «Lo comí»: gris sobre gris (captura 10). Funciona; revisar el contraste o si es un estado de carga.
7. **Sin textos cortados ni encimados** en las pantallas recorridas: Inicio, bienvenida, Hoy, Registrar, ficha del alimento, ficha de ejercicio, Ajustes y reto. Tampoco en la barra inferior con ×2, aunque «Macros» y «Más» quedan pegados a los bordes.
8. **Ajustes en oscuro tiene otra estructura que en claro** (otro encabezado y otras secciones). Parece intencionado, pero obliga a que los flujos que pasan por Ajustes distingan el tema.

## Capturas (reducidas, en `assets/ui/qa/encargo-52/emulador-d/capturas/`)
01 bienvenida paso 1 (claro) · 02 plan diario (claro) · 03 «Algo salió mal» en el flujo 6 (claro) · 04 flujo 8: «Restaurar…» visible y Maestro falla ·
06 ficha del alimento con letra de la app Muy grande (claro) · 07 Ajustes en oscuro (flujo 5) · 08 diálogo de deshacer con letra ×2 (oscuro) ·
09 pantalla horizontal forzada, la app sigue en vertical (oscuro) · 10 reto «Lo comí» con «Deshacer» tenue (claro) · 11 anotar serie con teclado (oscuro).

## Registros
`assets/ui/qa/encargo-52/emulador-d/registros/`: `run-claro` y `run-oscuro` (consola + junit de la pasada completa), `rerun-claro` (6, 7, 8, 7b y 8b sueltos),
`run-oscuro/f7b.log` y `f8b.log`, `rep56` (5+6 ×2) y `flujos-ajustados/` (7b, 8b).

## Estado final del emulador
Letra de la app en «Normal», restauración deshecha, reto de ejemplo creado (sin desayuno anotado) y tema claro. Emulador apagado con `adb -s emulator-5560 emu kill`.
