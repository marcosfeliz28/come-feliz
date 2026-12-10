# QA 59 · Maestro · candidata-22

**Equipo:** AVD `qa52_F` (Android 13, 720×1600), `emulator-5560`, arrancado sin ventana con GPU por software (ver «Incidencias»). **APK:** `qa-c22.apk` (`com.marcosfeliz.comefeliz.qa`).
**Maestro:** 2.13.0, `C:\Users\marco\Herramientas-open-source\maestro-dl\maestro\bin\maestro.bat`, con `--device emulator-5560`.
**Flujos:** `C:\Users\marco\cf-noche\cand22\.maestro\` (tal cual están en el repo; no se editó nada).

## Preparación
- Sistema en `es-US` (`adb root`, `setprop persist.sys.locale es-US` y reinicio del framework).
- App: Idioma = «Del teléfono» (comprobado en la pantalla Idioma, opción seleccionada). `prep/idioma.yaml` falló porque busca «More» y la app ya estaba en español (pestaña «Más»); no hizo falta.
- Animaciones a 0 y `hide_error_dialogs` = 1.
- `respaldo-sintetico-maestro.json` copiado a `/sdcard/Download/` para el flujo 8.
- Letra «Normal» antes de empezar. Tras el flujo 7 se corrió `prep/letra-normal.yaml` (rc=0) y la letra quedó en Normal para el 8 y el 9.

## Resultados

| Flujo | Ronda 1 | Ronda 2 | Paso que falla | Causa | ¿App o flujo? |
|---|---|---|---|---|---|
| 1 Inicio → Tu día → Hoy | PASA (49 s) | No hizo falta | — | Sin fallo | — |
| 2 Registrar → buscar → ficha | PASA (45 s) | No hizo falta | — | Sin fallo | — |
| 3 Ficha de ejercicio | PASA (41 s) | No hizo falta | — | Sin fallo | — |
| 4 Anotar serie | PASA (49 s) | No hizo falta | — | Sin fallo | — |
| 5 Inicio → Ajustes | PASA (50 s) | No hizo falta | — | Sin fallo (en c21 fallaba por el flujo) | — |
| 6 Diagnóstico → PDF | PASA (47 s) | No hizo falta | — | Sin fallo | — |
| 7 Registrar con letra «Muy grande» | PASA (144 s) | No hizo falta | — | Sin fallo (en c21 fallaba por el flujo) | — |
| 8 Restaurar respaldo y deshacer | PASA (97 s) | No hizo falta | — | Sin fallo | — |
| 9 Reto de ejemplo: Lo comí y deshacer | PASA (59 s) | No hizo falta | — | Sin fallo (en c21 fallaba por el «:» en el `name`) | — |

Resultado: **9 de 9 pasan en la ronda 1.** No hubo fallos, así que no se repitió ningún flujo.

## Comparación con candidata-21 (encargo 55)

| Flujo | c21 | c22 |
|---|---|---|
| 1 a 4 | PASA | PASA |
| 5 Ajustes | FALLA en R1 y R2 (el flujo no se desplazaba) | PASA |
| 6 PDF | PASA | PASA |
| 7 Letra «Muy grande» | FALLA en R1 y R2 (flujo) | PASA |
| 8 Restaurar | FALLA en R1, PASA en R2 (inestable) | PASA en R1 |
| 9 Lo comí | FALLA en R1 y R2 (ruta inválida por «:») | PASA |

Los fallos de c21 eran del flujo y están corregidos en c22. El 8 fue inestable en c21; en c22 pasó a la primera, pero una sola pasada no basta para decir que ya no es inestable.

## Carpetas de depuración (ronda 1)
Base: `C:\Users\marco\cf-noche\e59\MAESTRO\ronda1\`. Cada flujo tiene `flujo-N.txt` y `debug-N\.maestro\tests\<fecha>\`.
- 1: `debug-1\.maestro\tests\2026-12-09_115539`
- 2: `debug-2\.maestro\tests\2026-12-09_115629`
- 3: `debug-3\.maestro\tests\2026-12-09_115714`
- 4: `debug-4\.maestro\tests\2026-12-09_115755`
- 5: `debug-5\.maestro\tests\2026-12-09_115846`
- 6: `debug-6\.maestro\tests\2026-12-09_115935`
- 7: `debug-7\.maestro\tests\2026-12-09_120023`
- 8: `debug-8\.maestro\tests\2026-12-09_120349`
- 9: `debug-9\.maestro\tests\2026-12-09_120525`
- Letra a Normal tras el 7: `ronda1\letra-normal-tras-7.txt`
- Resumen: `ronda1\resumen.txt`. Script: `C:\Users\marco\cf-noche\e59\MAESTRO\correr59.sh`.

## Incidencias (no afectan al resultado)
1. **Arranque del emulador:** con `-avd qa52_F -port 5560 -no-snapshot-save -no-boot-anim` el proceso se quedaba parado en la inicialización de la GPU (log de `-verbose`) y no abría los puertos adb. Lo relancé con `-no-window -no-audio -gpu swiftshader_indirect`. Es una desviación del comando del encargo, pero arrancó a la primera.
2. **Ronda 1 descartada:** al principio dejé dos ejecutores de `correr59.sh 1` vivos a la vez, y los flujos 1 y 2 de ese intento fallaron con `DeviceServerDiedException` (driver de Maestro). Eran errores de mi lanzamiento, no de la app. Maté solo mis procesos (los de `cand22`/`e59`), borré esa carpeta y repetí la ronda limpia. Todo lo que se reporta arriba es de la ronda limpia.
3. **Emulador `qa52_E`:** otro agente lo usa en `emulator-5562`. No lo toqué.

## Cierre
Emulador `emulator-5560` apagado al final con `adb -s emulator-5560 emu kill`.
