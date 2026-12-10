# Resultado de pruebas extremas y verificación de versión

Fecha: 2026-12-09 (UTC)  
Aplicación sometida a interacción física: `com.marcosfeliz.comefeliz.qa`  
Fuente automatizada examinada: candidata C22, commit `d20f741efe4f32e908a5d4657266e3d2d341f760`  
Carácter del trabajo: diagnóstico y documentación; no se modificó la aplicación ni se ejecutaron pruebas de explotación.

## Problemas primero

1. **ANR durante estrés en OUKITEL C57 S / C22.** Android registró a las `09:42:46.020` un `Input dispatching timed out` porque la actividad no tenía una ventana enfocada. La ventana seguía sin dibujarse durante el arranque. La aplicación se recuperó y terminó visible; el ANR no volvió a aparecer en diez arranques en frío separados. No se debe cerrar como resuelto: es reproducible al menos una vez bajo presión de entrada durante el arranque.
2. **Arranque lento en OUKITEL C57 S / C22.** Nueve mediciones completas dieron mínimo `9.398 s`, promedio `9.579 s` y máximo `9.866 s`. El décimo ciclo devolvió `Status: ok` y `WaitTime: 6.425 s`, pero Android omitió `TotalTime`; se conserva como dato incompleto y no se usa en el promedio.
3. **La suite C22 no está completamente verde.** Resultado: `6` suites fallidas, `405` aprobadas; `14` pruebas fallidas, `4.500` aprobadas y `2` omitidas, sobre `4.516` pruebas totales. El proceso terminó con código `1`.
4. **Dos fallos de UI requieren triaje funcional.** La prueba de Progreso no encontró `Tu promedio de calorías`; la prueba de Agenda no encontró el control `button:Pierna`. Pueden ser regresiones del producto o expectativas desactualizadas, pero hoy constituyen puertas de calidad fallidas.
5. **Doce fallos son sensibles al entorno Windows/Node 24.** Diez fallos de enlaces/derechos/fec​ha intentan importar rutas absolutas `C:` como URL ESM y reciben `ERR_UNSUPPORTED_ESM_URL_SCHEME`; otro fallo compara rutas separadas por `/` y recibe rutas Windows con `\`. Estos fallos muestran que las pruebas/herramientas no son portables al entorno de QA actual; no prueban por sí solos un defecto de ejecución en Android.
6. **El ZTE Z2473 no tiene la última candidata disponible.** Su APK instalado coincide exactamente con C21; la última candidata disponible encontrada es C22. Se respetó la instrucción de probar los teléfonos tal como estaban y no se reinstaló nada.
7. **Trazabilidad de versión deficiente.** C21 y C22 declaran `versionName 1.0.0` y `versionCode 1`; por eso el sistema no permite distinguir candidatas por metadatos. La identificación confiable tuvo que hacerse mediante SHA-256 del APK instalado.
8. **Comparación directa de rendimiento entre teléfonos no válida.** El OUKITEL ejecuta C22 y el ZTE C21; cualquier diferencia mezcla dispositivo y versión. Los datos se informan individualmente, no como una clasificación entre equipos.

## Qué significa “NO VERIFICABLE”

`NO VERIFICABLE` no significa aprobado ni defectuoso. Significa que la evidencia disponible no permite demostrar responsablemente ninguna de las dos cosas.

Se usa únicamente cuando falta una condición imprescindible, por ejemplo:

- no hay iPhone/IPA para comprobar iOS;
- no hay acceso a App Store Connect, Google Play Console o RevenueCat para confirmar declaraciones o productos reales;
- no se dispone de una compilación concreta en el dispositivo que debe probarse;
- no se ejecutó todavía una revisión visual completa, a tamaño original y en anchos objetivo;
- una prueba automatizada se rompe por el entorno antes de llegar a comprobar la conducta que pretendía medir.

La salida correcta es indicar exactamente qué falta y qué prueba convertiría el punto en `OK` o `PROBLEMA`. Inventar un resultado para reducir el número de no verificables sería una falsificación de QA.

## Alcance exacto

La expresión “1.000 pruebas extremas” en esta ejecución significa **1.000 eventos físicos automatizados y controlados de interacción**, 500 en cada teléfono. No significa 1.000 funciones diferentes. Además, se ejecutó la suite automatizada C22 completa, que contiene 4.516 pruebas registradas y varias campañas internas aleatorias de 1.000 o 5.000 casos.

No se tocaron la aplicación normal, cuentas, compras reales, consolas de tiendas ni servicios externos. Monkey quedó limitado al paquete QA, sin cambio de aplicación ni teclas del sistema.

## Paso 1 — Identificación de dispositivos y APK instalados

| Dispositivo | Android | Paquete | Metadatos declarados | Hash del APK instalado | Candidata identificada | ¿Última disponible? |
|---|---:|---|---|---|---|---|
| OUKITEL C57 S (`C57S00000040568`) | 14 / SDK 34 | `com.marcosfeliz.comefeliz.qa` | `1.0.0` / código `1` | `34b751403403563fb2d2f5c837b4194837006a44ae6ddcf1711586b2e0c73a86` | C22 | **Sí** |
| ZTE Z2473 (`LZ0A56CODE3003563`) | 15 / SDK 35 | `com.marcosfeliz.comefeliz.qa` | `1.0.0` / código `1` | `49df8dc7c4518a599a18ffe8706a727247ce6fe7e031e87a2594d30e55eeca85` | C21 | **No** |

APK candidatas cotejadas:

- C22: `C:\Users\marco\cf-noche\cand22-assets\qa-c22.apk`, 260.174.345 bytes, SHA-256 `34b751403403563fb2d2f5c837b4194837006a44ae6ddcf1711586b2e0c73a86`.
- C21: `C:\Users\marco\cf-noche\cand21-assets\qa-c21.apk`, 239.767.567 bytes, SHA-256 `49df8dc7c4518a599a18ffe8706a727247ce6fe7e031e87a2594d30e55eeca85`.

Conclusión limitada: C22 es la candidata local más reciente encontrada y es la que está en el OUKITEL. Esto no demuestra que sea la versión publicada más reciente en una tienda; para eso haría falta verificar la consola y el artefacto firmado de publicación.

## Paso 2 — Preparación y aislamiento

- Se seleccionó únicamente `com.marcosfeliz.comefeliz.qa`.
- Se desactivaron en Monkey `syskeys`, `appswitch`, `anyevent` y `flip`.
- Se permitieron toques, gestos, navegación, navegación mayor, pellizco y trackball.
- Se usó una pausa de `80 ms` entre eventos.
- Se limpiaron los búferes de log antes de la campaña y se recogieron actividad, memoria y errores al terminar.
- No se borraron datos ni se reinstaló ninguna APK.

Configuración de cada campaña:

```text
-p com.marcosfeliz.comefeliz.qa
-c android.intent.category.LAUNCHER
--ignore-crashes --ignore-timeouts --ignore-security-exceptions
--monitor-native-crashes
--pct-touch 45 --pct-motion 20 --pct-nav 15 --pct-majornav 5
--pct-pinchzoom 10 --pct-trackball 5
--pct-syskeys 0 --pct-appswitch 0 --pct-anyevent 0 --pct-flip 0
--throttle 80 -v -v 500
```

Semillas reproducibles: `120901` en OUKITEL y `120902` en ZTE.

## Paso 3 — Resultado de 1.000 interacciones extremas

| Dispositivo | Eventos solicitados/inyectados | Eventos descartados | Crash nativo/Java observado | ANR observado | Estado final |
|---|---:|---:|---|---|---|
| OUKITEL C57 S / C22 | 500 / 500 | 1 tecla; 0 punteros, trackballs, flips o rotaciones | No | **Sí, 1** | App recuperada, visible y `topResumed` |
| ZTE Z2473 / C21 | 500 / 500 | 0 | No | No | App visible y `topResumed` |

Evidencia del ANR:

```text
12-09 09:42:46.020 WindowManager: ANR in Window{...MainActivity}
Reason: Input dispatching timed out (Application does not have a focused window)
```

Interpretación: el proceso no se cerró, pero una interfaz que deja de responder durante el arranque es un problema real de experiencia y estabilidad. El uso de `--ignore-timeouts` permitió continuar la campaña y observar recuperación; no convierte el ANR en aprobado.

## Paso 4 — Diez arranques en frío por dispositivo

Cada ciclo hizo `force-stop` y `am start -W`, conservando `Status`, `TotalTime` y `WaitTime`.

| Dispositivo/versión | Ciclos con `Status: ok` | TotalTime válidos | Mínimo | Promedio | Máximo | ANR/crash en esta fase |
|---|---:|---:|---:|---:|---:|---|
| OUKITEL C57 S / C22 | 10/10 | 9/10 | 9.398 s | 9.579 s | 9.866 s | No |
| ZTE Z2473 / C21 | 10/10 | 10/10 | 2.886 s | 2.921 s | 3.033 s | No |

El ciclo incompleto del OUKITEL devolvió `WaitTime 6.425 s` pero no `TotalTime`; no se sustituyó ni se estimó el dato faltante.

## Paso 5 — Memoria después del estrés

| Dispositivo/versión | Total PSS | Total RSS | Swap PSS |
|---|---:|---:|---:|
| OUKITEL C57 S / C22 | 183.275 KiB | 219.208 KiB | 47.026 KiB |
| ZTE Z2473 / C21 | 307.570 KiB | 415.012 KiB | 415 KiB |

Son instantáneas posteriores a la campaña, no una prueba de fuga. Para demostrar una fuga haría falta repetir ciclos idénticos, muestrear una serie temporal y usar la misma versión en ambos equipos.

## Paso 6 — Suite automatizada completa de C22

Comando:

```text
npm test -- --runInBand --verbose
```

Entorno: Windows, Node `v24.21.0`, npm `12.2.0`. Duración Jest: `477.39 s`.

Resultado exacto:

| Métrica | Resultado |
|---|---:|
| Suites aprobadas | 405 |
| Suites fallidas | 6 |
| Suites totales | 411 |
| Pruebas aprobadas | 4.500 |
| Pruebas fallidas | 14 |
| Pruebas omitidas | 2 |
| Pruebas totales | 4.516 |
| Código final | 1 |

### Detalle de los 14 fallos

| Suite | Fallos | Resultado y lectura responsable |
|---|---:|---|
| `edProgressThemes.test.tsx` | 1 | No aparece `Tu promedio de calorías`. Requiere decidir si se perdió contenido o cambió el contrato visual. |
| `trainingSubScreensBothThemes.test.tsx` | 1 | Agenda no expone `button:Pierna`. Requiere triaje entre regresión y fixture/expectativa obsoleta. |
| `supplementLinks.test.ts` | 6 | El subproceso ESM rechaza la ruta Windows `C:`. La herramienta no llega a ejecutar su comportamiento esperado. |
| `supplementPhotoRights.test.ts` | 4 | El subproceso devuelve código 1 al importar ruta `C:`; la puerta de derechos queda **no verificada en este entorno**, no aprobada. |
| `supplementCheckedAt.test.tsx` | 1 | Mismo bloqueo de importación ESM en Windows; no demuestra actualización correcta de fechas. |
| `androidFontWeights.test.ts` | 1 | La expectativa separa solo por `/`; recibe rutas con `\android\...`. Defecto de portabilidad de prueba. |

También aparecieron avisos no fatales de `act(...)`, contexto de notificaciones Expo y algunos `console.warn`. No se cuentan como pruebas fallidas, pero deben limpiarse porque pueden ocultar advertencias nuevas.

### Campañas internas extremas observadas entre las aprobadas

- 1.000 búsquedas de alimentos con consultas extrañas, FTS activado/desactivado y ES/EN.
- 1.000 días aleatorios.
- 1.000 recetas aleatorias.
- 1.000 sesiones aleatorias de hábitos.
- 1.000 borradores aleatorios de plato.
- 5.000 perfiles aleatorios.
- 1.000 copias válidas con ida y vuelta y 1.000 copias corruptas rechazadas.
- Límites de hasta 1.000 series de un ejercicio en un día.

Estas campañas pertenecen a la suite y no se suman artificialmente a las 4.516 pruebas registradas por Jest.

## Corrección de una conclusión anterior: macros

La evidencia ejecutada de C22 confirma el reparto alto en proteína `40 % proteína / 25 % carbohidratos / 35 % grasa`. Pasaron tanto la lógica como la prueba específica `proteinSplit40.test.tsx`. Por tanto, una conclusión previa basada en evidencia antigua que señalaba otro reparto no describe C22 y debe reemplazarse.

## Seguridad: qué se comprobó y qué no

Se aprobaron pruebas automatizadas relativas a URL HTTPS segura, pantalla segura, validación de respaldos, rechazo de respaldos corruptos, migraciones, consentimiento UMP antes de ATT, anuncios G-rated y ausencia de anuncios en QA. Esto es evidencia útil de código, no una auditoría ofensiva ni una certificación.

No se ejecutaron exploits, bypasses, ataques contra servicios, extracción de secretos, compras reales ni escaneos externos. Siguen necesitando evidencia independiente la configuración efectiva de producción, las consolas, certificados/firma, tráfico de red real y la conducta iOS.

## Imágenes y calidad visual

Esta campaña de estrés no equivale a una auditoría editorial de todas las imágenes. Monkey verifica resistencia a entradas; no determina nitidez, encuadre, derechos, coherencia de marca ni legibilidad de cada activo en 320/390 px y tableta. La suite sí aprobó comprobaciones automatizadas de dibujos de ejercicios de 512 px, asignaciones y algunos límites de diseño, pero la revisión visual completa sigue **NO VERIFICABLE con esta campaña** hasta inspeccionar cada activo/captura a tamaño original y en los anchos objetivo. Además, la puerta automatizada de derechos de fotografías quedó bloqueada por el problema ESM de Windows descrito arriba.

## Evidencias conservadas

Directorio: `C:\Users\marco\ComeFeliz-QA-58-doble-20261209\EXTREMAS-1000-20261209`

- `C57_S-monkey-500.log` y `Z2473-monkey-500.log`: comandos, semillas y 500 eventos por equipo.
- `C57_S-logcat-filtered.txt` y `Z2473-logcat-filtered.txt`: errores y ANR de la campaña.
- `C57_S-activity-after.txt` y `Z2473-activity-after.txt`: actividad visible al finalizar.
- `C57_S-meminfo-after.txt` y `Z2473-meminfo-after.txt`: memoria posterior.
- `C57_S-cold-start-10.csv` y `Z2473-cold-start-10.csv`: mediciones de arranque.
- `C57_S-cold-start-logcat.txt` y `Z2473-cold-start-logcat.txt`: logcat de arranques.
- `C22-jest-verbose.log`: salida completa, SHA-256 `6c3bda10acb10525875db3a824e9436987e0537571d292088c0f22f9d4fa6270`.

## Estado final

La candidata C22 soportó 500 eventos físicos en el OUKITEL y aprobó 4.500 pruebas automatizadas, pero **no está lista para considerarse totalmente aprobada**: existe un ANR observado, el arranque del OUKITEL ronda 9,6 segundos, hay 14 pruebas fallidas y el segundo teléfono sigue en C21. La prioridad es corregir o clasificar los dos fallos de UI, hacer portables las pruebas ESM/rutas en Windows, repetir la suite hasta cero fallos y repetir la campaña física con C22 también en el ZTE.
