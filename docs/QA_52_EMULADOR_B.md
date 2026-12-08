# QA 52 · Agente B: emulador pequeño (720×1280, 2 GB, Android 10) · candidata-19

## Equipo
- AVD `qa52_B`: `system-images;android-29;google_apis;x86_64`, pantalla 720×1280, densidad 320, `hw.ramSize=2048`, 4 núcleos.
  Arrancado con `-port 5556 -no-snapshot -no-audio -no-boot-anim -gpu swiftshader_indirect -no-window` (serial `emulator-5556`).
  El teléfono físico no se tocó: todos los comandos llevan `-s emulator-5556` / `--device emulator-5556`.
- APK `qa-c19.apk` (com.marcosfeliz.comefeliz.qa). El emulador venía en inglés y la app salía en inglés: se puso el
  sistema en `es-ES` (`setprop persist.sys.locale es-ES` + reinicio de zygote, solo en el emulador) para que los flujos encuentren los textos.
- Bienvenida completada con datos inventados: nombre «Prueba», hombre, 1992, 178 cm, 80 kg, actividad media, metas por defecto, «Ahora no» en recordatorios.
- Maestro 2.13.0. No hizo falta puerto propio: no hubo choque con otros agentes (Maestro 2.13 no tiene opción de puerto en `test`).
- Flujos copiados a `e52/B/flows/`; en el 9 se cambió `name` a «9 Reto de ejemplo - Lo comi y deshacer» (sin «:»).
- Tema: la app está en «Apariencia: Sistema», así que el tema se cambió con `cmd uimode night no/yes` (comprobado en las capturas: fondo verde oscuro en oscuro).

## Resultado de los 9 flujos (sin tocar)

| Flujo | Claro | Oscuro | Causa del fallo |
|---|---|---|---|
| 1 Inicio → Tu día → Hoy | PASA | PASA | |
| 2 Registrar → buscar arroz → ficha | PASA | PASA | |
| 3 Ficha sentadilla al aire | PASA | PASA | |
| 4 Ficha → Registrar → Anotar serie | PASA | PASA | |
| 5 Inicio → Ajustes | FALLA | FALLA | **Flujo.** En 720×1280 la tarjeta «Ajustes» de Inicio queda bajo la barra de pestañas (fuera de la primera vista) y el flujo toca sin desplazar. Además, en oscuro el subtítulo es «Tu experiencia, bajo tu control.» (`settingsSubtitle`) y el flujo espera el de claro «Tu experiencia, a tu medida.» (`settingsSubtitleLight`): el flujo solo vale en tema claro. |
| 6 Diagnóstico → Abrir PDF de prueba | PASA | PASA | El emulador (Google APIs) sí abre el PDF en el visor de Drive. |
| 7 Registrar con letra Muy grande | FALLA | FALLA | **Flujo**, dos causas en cadena: (a) `scrollUntilVisible «Tamaño de la letra»` se queda sin tiempo (20 s = 8 desplazamientos cortos de Maestro; Ajustes es muy larga en 720×1280 y el emulador sin GPU tarda ~2,7 s por paso); (b) con 60 s pasa eso, pero luego espera volver a «¿Qué quieres hacer?» y la app ya no vuelve a Inicio (igual que en el ZTE). |
| 8 Restaurar respaldo y deshacer | FALLA | FALLA | **Flujo**: misma causa que 7a, `scrollUntilVisible «Restaurar respaldo del dispositivo»` agota los 20 s a mitad de Ajustes (captura: se para en «Tamaño de la letra»). Es la misma falla que tenía el ZTE. |
| 9 Reto de ejemplo: Lo comí y deshacer | PASA | PASA | En claro corrió **con la parte de requisitos** (no había reto) y pasó entera; en oscuro reutilizó el reto. En el emulador la parte de requisitos no falla, a diferencia del ZTE. |

Resumen: 6 de 9 pasan en los dos temas; los 3 fallos (5, 7, 8) son del flujo, no de la app.

## Comprobación con flujos corregidos (`flujos-parche/`, no tocan `.maestro/` de la candidata)

| Flujo corregido | Cambio | Claro | Oscuro |
|---|---|---|---|
| 5 | `scrollUntilVisible: Ajustes` antes del toque | PASA | FALLA (subtítulo distinto en oscuro, ver arriba) |
| 7 | `timeout: 60000` en los `scrollUntilVisible` | FALLA en «¿Qué quieres hacer?» (la app no vuelve a Inicio) | FALLA igual |
| 7b | además, `launchApp` tras elegir «Muy grande» | FALLA en `assertVisible «Arroz blanco hervido»` | FALLA igual |
| 8 | `timeout: 60000` en los `scrollUntilVisible` | **PASA** (restaura, ve «Batida sintética Maestro», deshace y desaparece) | **PASA** |

Arreglos que propongo para `.maestro/` (los decide el coordinador):
- 5: desplazar hasta «Ajustes» y aceptar los dos subtítulos (`"Tu experiencia, (a tu medida|bajo tu control)\\."`).
- 7 y 8: `timeout: 60000` (o `speed` mayor) en los `scrollUntilVisible` de Ajustes; en 7, no esperar la vuelta a Inicio (abrir Inicio con `launchApp`) y corregir el texto de ayuda de Ajustes que aún dice que vuelve al inicio.
- 7b: con letra Muy grande en 720×1280, tras buscar «arroz» la primera vista solo muestra cabecera, comidas y los botones Escanear / Foto IA / Voz; los resultados quedan debajo y hay que desplazar. El flujo debe usar `scrollUntilVisible` para el resultado. **Para la app (P3, UX)**: en pantalla pequeña con letra grande, el usuario no ve ningún resultado tras buscar sin desplazar; valdría la pena subir los resultados o plegar los tres botones grandes al buscar.

## Otras observaciones (720×1280, letra normal)
- Barra inferior: de 6 pestañas solo se ven Macros, Ejercicios, Registrar, Planes y Más; «Coach» queda tapada por «Más» y solo se alcanza desplazando la barra en horizontal (`EdTabBar`, `scrollDirect`). No es un fallo de los flujos; es para revisar si es lo esperado. Captura `inicio-barra-sin-coach.png`.
- Bienvenida: con el teclado abierto en «Sobre ti», la pantalla no se desplaza para dejar a la vista el campo con foco (año de nacimiento queda tapado por el teclado). Hubo que cerrar el teclado y desplazar a mano. P3.

## Archivos
`e52/out/assets/ui/qa/encargo-52/emulador-b/`: `maestro/{claro,oscuro,parche-claro,parche-oscuro}/` (registro de cada flujo y `resumen.txt`), `fallos/` (captura de Maestro en el paso que falló), `flujos-parche/`, `run9.sh`/`run9b.sh` (lanzadores), `claro-6-visor.png`, `oscuro-1-hoy.png`, `inicio-barra-sin-coach.png`.

## Fallo de la app visto después, en la prueba K (P2)
El flujo 6 pasa porque abre el PDF una sola vez tras `stopApp`. En este Android 10, después de volver del visor con Atrás, un segundo toque en «Abrir PDF de prueba (QA)» siempre da «El visor del PDF anterior sigue abierto…» hasta matar la app. Detalle y causa probable en `QA_52_MEMORIA_EMULADOR.md`.
