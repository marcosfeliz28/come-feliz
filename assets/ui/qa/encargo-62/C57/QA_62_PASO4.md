# Encargo 62, paso 4: OUKITEL C57 S, candidata-23 (com.marcosfeliz.comefeliz.qa)

Fecha: 2026-12-10, 19:14–19:21. Teléfono: C57S00000040568. Android 14, armeabi-v7a, 576×1280. La app no se reinstaló, no se hizo `pm clear` y la app normal no se tocó.

## Resumen
1. **El arranque en frío tarda 9,2 s, igual que en e61 (9,21 s).** De ese tiempo, unos 2,1 s son la parte nativa y unos 7,1 s son JavaScript (el splash). La pantalla de Inicio ya está dibujada en el momento del «Displayed».
2. **Monkey: 500 de 500 eventos, sin CRASH ni ANR.**
3. **Por qué el ZTE tarda 2,9–3,2 s y este 9,2 s:** casi todo es CPU. Este teléfono es un SC9863A de gama baja con Android de 32 bits. El paquete JS ya va en bytecode Hermes, así que no se compila al arrancar. Detalle y lo que es hipótesis, abajo.

## 1. Arranque en frío ×10 (`cold.sh`, `cold.txt`, `lc_1..10.txt`)
Método: `am force-stop`, esperar 4 s, `logcat -c` y `am start -W -n .../.MainActivity`. Justo después, `uiautomator dump` en bucle hasta encontrar «¿Qué quieres hacer?» (el texto de Inicio). Los tiempos de cada fase salen de las marcas de logcat.

| # | TotalTime | WaitTime | Nativo (START → `Running "main"`) | JS / splash (`Running "main"` → `Displayed`) |
|---|---|---|---|---|
| 1 | 9228 | 9234 | 2134 | 7087 |
| 2 | 9237 | 9245 | 2137 | 7091 |
| 3 | 9205 | 9212 | 2130 | 7063 |
| 4 | 9203 | 9209 | 2114 | 7080 |
| 5 | 9227 | 9234 | 2135 | 7082 |
| 6 | 9235 | 9240 | 2129 | 7096 |
| 7 | 9198 | 9208 | 2101 | 7085 |
| 8 | 9198 | 9204 | 2090 | 7096 |
| 9 | 9224 | 9230 | 2115 | 7100 |
| 10 | 9193 | 9200 | 2109 | 7074 |
| **mín / media / máx** | **9193 / 9215 / 9237** | **9200 / 9222 / 9245** | **2090 / 2119 / 2137** | **7063 / 7085 / 7100** |

Todo en ms. LaunchState=COLD en las 10.

Cuánto es splash:
- **Nativo, ~2,1 s (23 %).** Arranque del proceso, SoLoader y carga de `libhermesvm.so` y de las demás librerías .so de RN y Expo.
- **JS, ~7,1 s (77 %).** De `ReactNativeJS: Running "main"` al primer frame. Mientras tanto se ve el splash. `libexpo-sqlite.so` se carga a los ~9,2 s, justo antes del primer frame. Es decir, la base de datos se abre al final de la ejecución del JS y no al principio.
- **Inicio dibujado = Displayed.** En las 10 corridas, el primer `uiautomator dump` hecho al volver `am start -W` ya tenía el texto de Inicio (`dumps=1`). Por tanto TotalTime ≈ tiempo hasta Inicio visible. El splash no se cierra antes con una pantalla vacía.
- Los campos `amW_ms` y `home_ms` de `cold.txt` no valen: hubo desbordamiento de enteros en el shell de 32 bits al restar nanosegundos. Uso las marcas de logcat.

## 2. Monkey (`monkey.sh`, `monkey_120901.txt`)
`monkey -p com.marcosfeliz.comefeliz.qa -s 120901 --pct-syskeys 0 --throttle 100 -v 500`
- **`Events injected: 500`**, `// Monkey finished`, `Dropped: keys=0 pointers=0 trackballs=0 flips=1 rotations=0`.
- **Ningún CRASH ni ANR**: no aparecen «CRASH» ni «NOT RESPONDING» en la salida. `logcat -b crash` está vacío (`monkey_crash.txt`, 0 líneas). En `monkey_fatal.txt` solo salen las líneas normales de AndroidRuntime del propio proceso de monkey (uid 2000), que termina con «result code 0».
- Duración: 11 s. El PID de la app (4786) sigue vivo al final y la QA queda en primer plano. PSS: 152 → 174 MB (`monkey_mem.txt`).

## 3. Diferencia con el ZTE (2,9–3,2 s)
Datos de este teléfono (`hw.txt`, `pkg.txt`, `dexopt.txt`, `hermes_magic.txt`):

| Dato | C57 S |
|---|---|
| SoC | Unisoc **SC9863A** (`ro.board.platform=sp9863a`, `ro.hardware=s9863a1h10_go_32b`) |
| CPU | 8× **Cortex-A55** (part 0xd05), 4 a 1,2 GHz y 4 a 1,6 GHz. El núcleo es ARMv8, pero el SO es **de 32 bits** (`ARMv7 Processor rev 0 (v7l)`) |
| ABI | `ro.product.cpu.abi=armeabi-v7a`, abilist `armeabi-v7a,armeabi`. `primaryCpuAbi=armeabi-v7a` |
| RAM | MemTotal **1 937 676 kB (~1,9 GB)**. Disponible al medir: ~944 MB. Swap/zram de 1,45 GB, con 1,05 GB libres |
| Android | 14, compilación «go_32b» (Android Go) |
| JS | `assets/index.android.bundle` de 9,9 MB. Empieza por `c6 1f bc 03 c1 03 19 1f`, que es la **firma del bytecode Hermes** (versión 0x62=98). **Sí, es bytecode Hermes** y no se compila JS al arrancar. El APK trae `.so` para armeabi-v7a, arm64-v8a y x86_64 (28 de cada uno), y este teléfono usa las v7a |
| Dex | `dumpsys package dexopt` → **`arm: [status=verify] [reason=install]`**: el código Java/Kotlin **no está compilado AOT**, solo verificado, así que corre interpretado y con JIT. `pm.dexopt.install=speed-profile`, pero el logcat dice `ProfileInstaller: Skipping profile installation` (el APK trae `assets/dexopt/baseline.prof`) |

Explicación:
- **Con evidencia:** el 77 % del arranque (~7,1 s) es la ejecución del JS en Hermes, y ese JS ya está precompilado. La diferencia no viene de «compilar JS». Viene de la velocidad de la CPU al ejecutar el bytecode y al montar el árbol de la primera pantalla.
- **Con evidencia:** el arranque es muy estable (±25 ms en 10 corridas) y coincide con e61 (media 9 212 ms) y con la 22 (9 332 ms). No influyen la memoria del momento ni el estado de la app: es CPU.
- **Hipótesis (no medí el ZTE, que no es mi teléfono, y no tengo sus datos de hardware):** si el ZTE es un móvil de 64 bits con núcleos grandes (A75/A76 o más), cada núcleo hace 2–3 veces más trabajo que un A55 a 1,6 GHz. Además, Hermes en armeabi-v7a (32 bits) suele ser más lento que en arm64. Las dos cosas juntas encajan con una relación de ~3× (9,2 s frente a 3 s). Para confirmarlo hacen falta `getprop ro.product.cpu.abi`, `/proc/cpuinfo` y `dumpsys package dexopt` del ZTE.
- **Indicio a favor (otro teléfono y otra compilación, no comparable del todo):** en el encargo 8 (`cf-noche/cand21/assets/ui/qa/android-tienda-2026-11-29/INFORME.md`), un Oukitel C1 de Android 15 con la misma pantalla de 576×1280 y un APK **solo arm64** arrancó en 3326, 3144 y 3149 ms. Es un gama baja de 64 bits que da lo mismo que el ZTE. Esto apunta a que el problema es la arquitectura de 32 bits / Go del C57 S y no la resolución de pantalla.
- **Hipótesis (efecto pequeño):** el dex sin AOT (`status=verify`) frena sobre todo los ~2,1 s nativos y el puente de módulos, no los 7 s de JS. Si se compilara (`speed-profile`) se ganarían quizá unos cientos de ms. No ejecuté `cmd package compile`, como pedía el encargo.
- **Hipótesis (lo que más se puede mejorar):** como el JS es la parte larga, lo que más acortaría el arranque en este teléfono es cargar menos módulos antes de la primera pantalla (`inlineRequires`/carga diferida de pantallas) y no cambiar de dispositivo ni compilación.

## Archivos (`logs/`)
`cold.sh`, `cold.txt`, `lc_1..10.txt` (logcat de cada arranque), `first_logcat.txt` (prueba inicial: TotalTime 9600, no incluida en la media), `monkey.sh`, `monkey_120901.txt`, `monkey_crash.txt`, `monkey_fatal.txt`, `monkey_mem.txt`, `hw.txt`, `pkg.txt`, `dexopt.txt`, `hermes_magic.txt`.
