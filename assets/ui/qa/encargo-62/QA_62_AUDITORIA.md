# QA 62: auditoría de la evidencia de Dot (pasos 1-3)

Fecha de la auditoría: 2026-12-10. Solo archivos locales y git. No se usó adb, ni teléfono, ni emulador.

Carpeta auditada: `C:\Users\marco\ComeFeliz-QA-58-doble-20261209\EXTREMAS-1000-20261209` (14 archivos, 950 KB, sin capturas de pantalla).
Copia en el repo: `assets/ui/qa/encargo-62/EXTREMAS-1000-20261209/` (idéntica; comprobada con `cmp`). Las líneas citadas abajo son del original.

## Paso 1: datos personales

- Búsqueda: `@`, `gmail`, `account`, `cuenta`, `phone`, `imei`, `serial`, `+1` con 10 dígitos, y nombres de cuenta en logcat, dumpsys, meminfo y activity.
- Correos reales: 0. Teléfonos `+1…`: 0. Nombres o identificadores de cuenta de usuario en los logs de ejecución: 0.
- Las coincidencias de `@` son nombres de imagen (`registrar-voz@2x.png`, `C22-jest-verbose.log:8592`), no correos.
- Las coincidencias de `account` y `phone` están en nombres de tests y código de `C22-jest-verbose.log` (por ejemplo, `account.test.ts`). No son datos de cuenta.
- Líneas quitadas en la copia: **0**. No había ninguna línea con correo o cuenta real.
- Números de serie `C57S00000040568` y `LZ0A56CODE3003563`: se dejan, como se pidió.
- Aviso: `C22-jest-verbose.log` tiene 143 líneas con la ruta `C:\Users\marco\...`. Es el nombre de usuario de Windows, no correo ni cuenta, así que no se tocó. Conviene decidir antes de publicar el repo.

## Respuestas directas (paso 3)

- **ANR**, línea exacta (`C57_S-logcat-filtered.txt:42`):
  `12-09 09:42:46.020 911 1024 I WindowManager: ANR in Window{c87b2c3 u0 com.marcosfeliz.comefeliz.qa/com.marcosfeliz.comefeliz.qa.MainActivity}, ... Reason:Input dispatching timed out (Application does not have a focused window)`
- **Proceso**: el ANR es de la app QA (`com.marcosfeliz.comefeliz.qa`, ventana MainActivity). Lo registra el sistema (pid 911, WindowManager). No hay traza de hilos, así que no se sabe si la app se bloqueó o solo perdió el foco.
- **Eventos inyectados**: OUKITEL `Events injected: 500` (`C57_S-monkey-500.log:750`); ZTE `Events injected: 500` (`Z2473-monkey-500.log:751`).
- **CRASH**: ninguno en los 6 logs (`FATAL EXCEPTION`, `am_crash`, `AndroidRuntime`, `CRASH:` = 0).
- **Arranque en frío, teléfono de cada CSV**:
  - `C57_S-cold-start-10.csv` es del OUKITEL C57 S. Cruce: el ciclo 10 vale 9441 ms en el CSV (línea 11) y el logcat registra `Displayed ... +9s441ms` (`C57_S-cold-start-logcat.txt:41`), misma corrida.
  - `Z2473-cold-start-10.csv` es del ZTE Z2473, solo por el nombre del archivo. No hay ninguna línea `Displayed` en `Z2473-cold-start-logcat.txt`, así que no hay cruce.
- **Estadísticas del OUKITEL**: 9 mediciones válidas (`TotalTime`), no 10. Mín 9 398 ms, media 9 579,33 ms (86 214 / 9), máx 9 866 ms.
- **Estadísticas del ZTE** (medido con C21, ver nota): 10 válidas, mín 2 886 ms, media 2 920,6 ms, máx 3 033 ms.

## COINCIDE

1. SHA-256 de `qa-c22.apk` = `34b751403403563fb2d2f5c837b4194837006a44ae6ddcf1711586b2e0c73a86`. Comprobado con `certutil -hashfile` sobre `C:\Users\marco\cf-noche\cand22-assets\qa-c22.apk`. Dot dice lo mismo.
2. Tamaño de `qa-c22.apk` = **260 174 345 bytes** (`wc -c`). Dot dice lo mismo.
3. Semilla OUKITEL `120901`: `C57_S-monkey-500.log:101` y `:106`.
4. Semilla ZTE `120902`: `Z2473-monkey-500.log:101` y `:106`.
5. 500 eventos inyectados en cada equipo: `C57_S-monkey-500.log:750`, `Z2473-monkey-500.log:751`.
6. OUKITEL: 1 tecla descartada (`C57_S-monkey-500.log:752`, `keys=1`). ZTE: 0 (`Z2473-monkey-500.log:753`, `keys=0`).
7. Un ANR, en el OUKITEL y no en el ZTE: `C57_S-logcat-filtered.txt:42` (único `ANR in`; en `Z2473-logcat-filtered.txt` hay 0).
8. Sin ANR en los arranques en frío del OUKITEL: `C57_S-cold-start-logcat.txt` no contiene `ANR`.
9. `Status: ok` en 10/10 ciclos de ambos CSV: `C57_S-cold-start-10.csv:2-11`, `Z2473-cold-start-10.csv:2-11`.
10. OUKITEL mínimo 9 398 ms: `C57_S-cold-start-10.csv:8`. Máximo 9 866 ms: `:3`. Media 9 579 ms: calculada con los 9 valores válidos (9 579,33 ms).
11. Dot registró el SHA del APK instalado en el ZTE tras la actualización: `ZTE-C22-RETEST-20261209\RESULTADO-ZTE-C22-RETEST.md:13-14`. El archivo `ZTE-C22-RETEST-20261209\installed-base.apk` tiene SHA `34b751…73a86` y 260 174 345 bytes. Es el hash del archivo extraído, no del teléfono en vivo.

## NO COINCIDE

1. **"Arranque en frío 10/10" con medición completa**: solo 9/10 tienen `TotalTime`. El ciclo 5 del OUKITEL tiene `"Status: ok",,"WaitTime: 6425"` sin `TotalTime` (`C57_S-cold-start-10.csv:6`). El `Status: ok` sí es 10/10, pero la medición del ciclo 5 no existe. Dot lo admite en `RESULTADO-1000-PRUEBAS.md` (Paso 4), pero el resumen dice 10/10.
2. **"C22 es la última candidata disponible"** (`RESULTADO-1000-PRUEBAS.md:43`, columna «¿Última disponible?»): era cierto el 9 de diciembre, pero ya no. Existe `C:\Users\marco\cf-noche\cand23-assets\qa-c23.apk` (259 204 635 bytes, SHA `aaa7e147dbf149710650c8b6eebc351cd84cd9be63a6b8b747e303ba4e374c88`), creado el 10 de diciembre a las 09:32.

## SIN EVIDENCIA

1. **SHA y tamaño del APK instalado en el OUKITEL** (`34b751…`, `RESULTADO-1000-PRUEBAS.md:43`). No hay extracción del OUKITEL en la carpeta EXTREMAS. `34b751` aparece solo en `RESULTADO-1000-PRUEBAS.md`. La extracción de `ZTE-C22-RETEST` es del ZTE, no del OUKITEL.
2. **Que el ZTE tenía C21 instalado el 9 de diciembre a las 09:42** (hash `49df8dc7…ca85`, `RESULTADO-1000-PRUEBAS.md:43`). El archivo `C:\Users\marco\cf-noche\cand21-assets\qa-c21.apk` sí tiene ese SHA y 239 767 567 bytes, pero no hay extracción del ZTE a esa hora. `RESULTADO-ZTE-C22-RETEST.md` dice que el ZTE se actualizó de C21 a C22 a las 11:13:57, lo que apunta a C21, pero no lo prueba con un hash.
3. **Teléfono de `Z2473-cold-start-10.csv`**: solo por el nombre del archivo. No hay cruce con el logcat (0 líneas `Displayed`).
4. **Causa del ANR**: no hay traza de hilos (`DALVIK THREADS`, `Cmd line`, `at com.`) en `C57_S-logcat-filtered.txt`. No se puede afirmar que la app se bloqueara; el motivo registrado es de foco de ventana.

## Estado

Pasos 1-3 auditados. Paso 4 (C57 S con candidata-23) pendiente.
