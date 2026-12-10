# QA 61 · Maestro · candidata-23

**Resultado:** 9 de 9 pasan en la ronda 1. No hubo fallos, así que no se repitió ningún flujo.

**Equipo:** AVD `qa52_F`, `emulator-5560` (arrancado sin ventana, GPU por software). Apagado al final con `adb -s emulator-5560 emu kill`. No se tocó `emulator-5562` ni los teléfonos físicos.
**APK:** `qa-c23.apk` (`com.marcosfeliz.comefeliz.qa`, versionName 1.0.0).
**Maestro:** `C:\Users\marco\Herramientas-open-source\maestro-dl\maestro\bin\maestro`, `--device emulator-5560`.
**Flujos:** `C:\Users\marco\cf-noche\cand23\.maestro\` (sin editar).

## Preparación
- Sistema en `es-US` (ya estaba). Animaciones a 0 tras cada arranque.
- Respaldo sintético copiado a `/sdcard/Download/respaldo-sintetico-maestro.json` (flujo 8).
- Onboarding completado con **datos sintéticos de prueba**: Hombre, año 1990, 170 cm, 72 kg, grasa corporal por defecto (25 %), actividad Media, objetivo Bajar de peso, ritmo Recomendado, reparto de macros y modo de uso por defecto, sin recordatorios. Así la app tiene perfil y los flujos 1 a 9 tienen datos.
- Letra «Normal» antes de empezar; tras el flujo 7 se corrió `e55\MAESTRO\prep\letra-normal.yaml` (rc=0).
- Flujo 9: el reto de ejemplo no existía (estado limpio), así que no hizo falta quitarlo.

## Resultados

| Flujo | ronda 1 | ronda 2 | nota |
|---|---|---|---|
| 1 Inicio → Tu día → Hoy | PASA (40 s) | no hizo falta | Sin fallo |
| 2 Registrar → buscar → ficha | PASA (38 s) | no hizo falta | Sin fallo |
| 3 Ficha de ejercicio | PASA (33 s) | no hizo falta | Sin fallo |
| 4 Anotar serie | PASA (42 s) | no hizo falta | Sin fallo |
| 5 Ajustes | PASA (45 s) | no hizo falta | Sin fallo |
| 6 Diagnóstico → PDF | PASA (41 s) | no hizo falta | Sin fallo |
| 7 Letra «Muy grande» | PASA (129 s) | no hizo falta | Sin fallo; letra-normal rc=0 |
| 8 Restaurar respaldo y deshacer | PASA (88 s) | no hizo falta | Sin fallo |
| 9 Reto de ejemplo: Lo comí y deshacer | PASA (92 s) | no hizo falta | Sin fallo |

Resultado: **9 de 9 pasan en la ronda 1.**

## Comparación con c22 (e59)
c22 también pasó 9 de 9 en ronda 1, con tiempos parecidos. Esta ronda se hizo con un perfil sintético creado en el onboarding (no con el perfil de c22), así que no es idéntica.

## Incidencia (no afecta al resultado final)
Antes de la ronda buena hice un `pm clear` de la app por error. Eso dejó la app en modo invitado/onboarding y la primera ronda salió inválida (todo falló en el primer paso). Los logs de ese intento están en `C:\Users\marco\cf-noche\e61\MAESTRO\ronda1-invalida-estado-borrado\` y no cuentan como resultado. El resultado válido es la ronda 1 de `C:\Users\marco\cf-noche\e61\MAESTRO\ronda1\`.

## Logs
- Resultado válido: `C:\Users\marco\cf-noche\e61\MAESTRO\ronda1\` (`flujo-N.txt`, `debug-N\`, `resumen.txt`, `letra-normal-tras-7.txt`).
- Runner: `C:\Users\marco\cf-noche\e61\MAESTRO\correr61.sh`.
- Onboarding: `C:\Users\marco\cf-noche\e61\MAESTRO\scratch\ui61.sh` (ayudante de taps).
