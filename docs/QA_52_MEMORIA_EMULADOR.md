# QA 52 · Agente K: 30 minutos de vueltas en el emulador pequeño (720×1280, 2 GB, Android 10) · candidata-19

## Cómo se midió
- Mismo emulador del agente B (`qa52_B`, `emulator-5556`, API 29 x86_64, 2 GB, sin GPU: `swiftshader_indirect`), tema claro, letra normal, perfil inventado.
- Guion `mem52.sh` = `e49/mem49.sh` adaptado: serial del emulador, desplazamientos para 720×1280, y en cada vuelta
  Hoy → Mapa corporal → ficha `sentadilla-al-aire` → Suplementos → Macros → Diagnóstico «Abrir PDF de prueba (QA)» → Atrás.
- **PSS**: Android 10 no imprime «TOTAL PSS:» ni «TOTAL RSS:» en `dumpsys meminfo <paquete>`; se toma la PRIMERA línea «TOTAL:» del App Summary (es el PSS; no «TOTAL SWAP PSS»).
  **RSS**: `VmRSS` de `/proc/<pid>/status`. MemAvailable de `/proc/meminfo`. am_kill de la QA en `logcat -b events` (se limpió al empezar).
- 31 vueltas en 30 min (10:24–10:54), cada una ~55–70 s (el emulador sin GPU es más lento que el ZTE: 38 vueltas allí).

## Resultado
- **0 am_kill de la QA**, mismo PID (29793) las 31 vueltas: la app nunca se cerró ni reinició. Hubo 10 am_kill de otros procesos del sistema («empty for 1800s», limpieza normal de procesos vacíos) y 0 am_low_memory.
- PSS: mín **349 MB**, máx **389 MB**, media **367 MB**. Sin tendencia al alza: oscila entre ~350 y ~389 según la pantalla en la que se mida (vuelta 1: 372, vuelta 31: 381).
- RSS: mín 455, máx 495, media 470 MB.
- MemAvailable del sistema: 688–758 MB (media 720 MB) de 1 992 MB.
- **PDF**: el visor de Drive SÍ existe en el emulador y abre el PDF la primera vez (prueba previa de 1 min y flujo 6 de Maestro), pero en las 31 vueltas de la medición el visor no se abrió: la app responde «El visor del PDF anterior sigue abierto. Ciérralo y vuelve a intentarlo.» Por eso estas cifras **no incluyen** el paso por el visor de PDF (ver fallo abajo).

## Fallo de la app encontrado (P2): el PDF solo se abre una vez por sesión en Android 10
Reproducción limpia (app y Drive cerradas a la fuerza): Diagnóstico → «Abrir PDF de prueba (QA)» → se abre `PdfViewerActivity` de Drive (captura `k-pdf-1a-vez-visor.png`) → Atrás → vuelve a la app → mismo botón → alerta «El visor del PDF anterior sigue abierto…» (`k-pdf-2a-vez-bloqueado.png`). Tras esperar 30 s sigue igual; con Drive ya cerrado (0 `PdfViewerActivity` en la pila) sigue igual. Solo se arregla matando la app.
Causa probable (código de la candidata, solo lectura): `src/lib/libraryPdfIntent.ts` asume que con `FLAG_ACTIVITY_NEW_TASK` Android contesta RESULT_CANCELED al instante y `startActivityAsync` (expo-intent-launcher) se resuelve; en este Android 10 la promesa queda pendiente, el lanzador nativo guarda la «ranura» del resultado y el segundo intento da «activity is already started» → `LibraryPdfViewerBusyError` → `viewer_busy`. El comentario de `LibraryPdfViewerBusyError` en `src/lib/libraryPdf.ts` dice «this should not happen»: aquí pasa siempre. En el ZTE (encargo 49) se abrió 38 de 38 veces, así que depende de la versión de Android o del visor.

## Comparación con el ZTE (encargo 49, candidata-17, 30 min)

| | ZTE (e49, cand-17) | Emulador B (e52, cand-19) |
|---|---|---|
| Vueltas | 38 | 31 |
| am_kill de la QA | 0 | 0 |
| PSS mín / máx / media | 294 / 353 / 327 MB | 349 / 389 / 367 MB |
| RSS mín / máx / media | no medido | 455 / 495 / 470 MB |
| MemAvailable | 1 468–1 665 MB | 688–758 MB |
| PDF abierto en cada vuelta | sí (38/38) | no (0/31, bloqueado por el fallo de arriba) |

Lectura: el PSS del emulador es ~40 MB más alto de media (+12 %), aunque aquí no se abre el visor. No es comparable uno a uno: otra candidata (19 frente a 17), Android 10 x86_64 con render por software (swiftshader cuenta los búferes gráficos en la memoria del proceso) y otra densidad. Lo importante para un teléfono de 2 GB: la memoria se mantiene estable (sin fuga visible en 30 min), el sistema conserva ~700 MB libres y Android nunca mató la app.

## Tabla por vuelta

| Vuelta | Hora | PSS MB | RSS MB | MemAvailable MB | PDF | am_kill QA |
|---|---|---|---|---|---|---|
| 1 | 10:24:50 | 372 | 460 | 702 | sin-visor | 0 |
| 2 | 10:25:48 | 379 | 486 | 694 | sin-visor | 0 |
| 3 | 10:27:01 | 350 | 457 | 722 | sin-visor | 0 |
| 4 | 10:28:13 | 384 | 493 | 688 | sin-visor | 0 |
| 5 | 10:29:20 | 384 | 489 | 692 | sin-visor | 0 |
| 6 | 10:30:33 | 350 | 457 | 729 | sin-visor | 0 |
| 7 | 10:31:39 | 358 | 462 | 722 | sin-visor | 0 |
| 8 | 10:32:44 | 385 | 491 | 699 | sin-visor | 0 |
| 9 | 10:33:56 | 350 | 456 | 734 | sin-visor | 0 |
| 10 | 10:35:08 | 389 | 495 | 701 | sin-visor | 0 |
| 11 | 10:36:15 | 366 | 472 | 720 | sin-visor | 0 |
| 12 | 10:37:20 | 361 | 467 | 727 | sin-visor | 0 |
| 13 | 10:38:20 | 360 | 467 | 724 | sin-visor | 0 |
| 14 | 10:39:19 | 361 | 467 | 726 | sin-visor | 0 |
| 15 | 10:40:14 | 359 | 465 | 728 | sin-visor | 0 |
| 16 | 10:41:10 | 358 | 465 | 732 | sin-visor | 0 |
| 17 | 10:42:03 | 352 | 458 | 735 | sin-visor | 0 |
| 18 | 10:42:58 | 349 | 455 | 743 | sin-visor | 0 |
| 19 | 10:43:50 | 362 | 455 | 741 | sin-visor | 0 |
| 20 | 10:44:42 | 386 | 490 | 704 | sin-visor | 0 |
| 21 | 10:45:36 | 351 | 456 | 739 | sin-visor | 0 |
| 22 | 10:46:30 | 364 | 458 | 737 | sin-visor | 0 |
| 23 | 10:47:25 | 386 | 491 | 702 | sin-visor | 0 |
| 24 | 10:48:18 | 358 | 463 | 715 | sin-visor | 0 |
| 25 | 10:49:09 | 351 | 456 | 719 | sin-visor | 0 |
| 26 | 10:50:08 | 349 | 456 | 719 | sin-visor | 0 |
| 27 | 10:51:01 | 385 | 465 | 699 | sin-visor | 0 |
| 28 | 10:51:58 | 381 | 485 | 722 | sin-visor | 0 |
| 29 | 10:52:52 | 362 | 456 | 758 | sin-visor | 0 |
| 30 | 10:53:44 | 384 | 486 | 726 | sin-visor | 0 |
| 31 | 10:54:39 | 381 | 486 | 722 | sin-visor | 0 |

`sin-visor` = tras tocar el botón, la actividad visible seguía siendo la app (alerta de «visor sigue abierto»).

## Archivos
`e52/out/assets/ui/qa/encargo-52/emulador-b/`: `mem52.csv`, `mem52.sh` (guion), `h-emulador.sh`, `amkill52.txt` (am_kill del sistema durante la prueba), `k-final.png`, `k-pdf-1a-vez-visor.png`, `k-pdf-2a-vez-bloqueado.png`.
