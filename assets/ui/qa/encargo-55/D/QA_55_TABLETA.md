# QA 55 · Agente D: tableta Android 13 · candidata-21

**Fecha:** 08/12/2026 · **APK:** `qa-c21.apk` (com.marcosfeliz.comefeliz.qa, instalada con `install -r` sobre los datos de la QA 52)
**Dispositivo:** emulador `emulator-5558`, AVD `qa52_D` (1600×2560 en vertical, densidad 320 → factor 2, sw800dp).
**Letra del sistema:** `font_scale 2.0` («Muy grande»), igual que en la QA 52. Letra de la app en «Normal». Tema claro.
**Datos:** solo los inventados de antes (perfil «Ficticio»). No se envió, compró ni publicó nada. No se tocó el teléfono físico ni otros emuladores. Sin commits.

## 1. Columna centrada de 750 dp: ARREGLADO (salvo Mapa corporal)
Límite: 750 dp × 320/160 = **1500 px**. En la tableta, eso deja 50 px a cada lado más el relleno de 20 dp (40 px) de la propia columna,
así que el texto debería caer entre x≈90 y x≈1510. Se midió con `uiautomator dump`: el menor x1 y el mayor x2 de los nodos con texto, sin la barra de abajo.

| Pantalla | x1–x2 (px) | Ancho del texto | Centrada | ≤ 1500 px | Captura |
|---|---|---|---|---|---|
| Inicio | 90–1510 | 710 dp | sí | sí | 01 |
| Hoy (today) | 90–1518 | 714 dp | sí (±8 px) | sí | 02 |
| Registrar (add) | 80–1520 | 720 dp | sí | sí | 03 |
| Ajustes | 74–1510 | 718 dp | sí (el «Atrás» está a 74) | sí | 04 |
| Entrenar | 90–1510 | 710 dp | sí | sí | 05 |
| Biblioteca de ejercicios | 90–1510 | 710 dp | sí | sí | 06 |
| **Mapa corporal** | **40–1560** | **760 dp** | sí | **NO** | 07 |
| Macros | 80–1520 | 720 dp | sí | sí | 08 |
| Perfil | 80–1520 | 720 dp | sí | sí | 09 |
| Recordatorios | 80–1520 | 720 dp | sí | sí | 10 |
| Metas | 80–1520 | 720 dp | sí | sí | 11 |
| Progreso | 94–1506 | 706 dp | sí | sí | 12 |
| Diagnóstico | 80–1520 | 720 dp | sí | sí | 13 |
| Coach | 90–1510 | 710 dp | sí | sí | 14 |
| Planes | 90–1510 | 710 dp | sí | sí | 15 |
| Extras: Suplementos, Mis suplementos, Guía del reto, Ajustes › Preferencias | 80/90–1510/1520 | 710–720 dp | sí | sí | 16 |

- Las fotos de cabecera (Hoy, Ajustes) siguen llegando de borde a borde, y la barra de abajo también. Parece que es a propósito; el contenido sí queda en la columna.
- **NUEVO (P3): Mapa corporal no usa la columna.** `src/app/workout-map.tsx` línea 135 usa su propio `ScrollView` con
  `maxWidth: wide ? WIDE_CONTENT_MAX_WIDTH : 640`. Como `isWide` es ≥ 768 dp, una tableta de 800 dp recibe 1080 y la pantalla
  ocupa todo el ancho menos 20 dp: 760 dp, en dos columnas (figura a la izquierda y «Zonas musculares» a la derecha).
  Se ve bien y nada se corta, pero no cumple la regla de 750 dp que trae el LEEME. Para arreglarlo, usar `contentColumnMaxWidth(width, wide)`,
  como en los contenedores compartidos, o aceptar el diseño a dos columnas como excepción.
- **Horizontal: SIGUE bloqueado.** Con `accelerometer_rotation 0` + `user_rotation 1`, el escritorio de Android gira (ROTATION_90),
  pero al abrir la app vuelve a ROTATION_0. La app pide `requestedOrientation=SCREEN_ORIENTATION_PORTRAIT` (`app.config.ts: orientation 'portrait'`).
  La app no permite la horizontal, así que no se pudo medir la columna en horizontal (captura 17, que sale en vertical).
  Sigue en pie el aviso de la QA 52: desde Android 16, las tabletas con sw ≥ 600 dp ignoran ese bloqueo.

## 2. Hallazgos anteriores de la tableta (QA 52)
| # | Hallazgo | Estado | Prueba |
|---|---|---|---|
| 1 | «Algo salió mal» al arrancar (≈1 de 25) | **ARREGLADO** (no se repitió) | 25 arranques en frío (`am force-stop` + `am start -W`): **25/25 llegan a Inicio**. TotalTime entre 2.1 y 4.3 s. Además se hicieron 5 relanzamientos justo después de Ajustes, el caso en que falló en la QA 52: 5/5 bien. En el logcat hay 0 «Startup failed» y 0 `ERR_USING_RELEASED_SHARED_OBJECT`. Ojo: era intermitente, así que 0 de 30 no lo descarta del todo. |
| 2 | Orientación fija en vertical | **SIGUE** | Ver arriba. |
| 3 | Columnas sin ancho máximo | **ARREGLADO**, menos el Mapa corporal (NUEVO, arriba) | Tabla de arriba. |
| 4 | Ajustes decía «la app vuelve a la pantalla de inicio» | **ARREGLADO** | Ahora dice: «Se suma al tamaño de letra de tu teléfono. El cambio se ve al momento, sin salir de esta pantalla.» Al tocar «Muy grande», la app se queda en Preferencias (captura 25). Se dejó otra vez en «Normal». Detalle menor: al cambiar el tamaño, el contenido se reacomoda y el selector de tamaño queda fuera de la vista. Hay que desplazarse para encontrarlo otra vez. |
| 5a | El diálogo de deshacer decía «1 pesos» | **ARREGLADO** | Ahora dice: «Respaldo del 08/12/2026: 1 alimento registrado, 1 peso, 1 alimento propio y 0 recetas.» (captura 19). Se canceló sin restaurar. |
| 5b | El diálogo «Deshacer la restauración» reutiliza el texto de restaurar | **SIGUE (P3)** | El título ya es propio, pero el cuerpo sigue diciendo que todo «se reemplazará por el del respaldo». También sigue: «Antes de restaurar guardamos automáticamente una copia… «Deshacer la restauración» te devuelve a ella». Esto confunde dentro del propio deshacer: `settings.tsx` líneas 296–297 usan siempre `importConfirm` + `importSafetyCopy`. Con letra ×2, el diálogo cabe. |
| 6 | Botón «Deshacer» del reto tenue | **ARREGLADO** | Guía del reto › Desayuno › «Lo comí»: ahora pide la porción («¿Cuánto comiste?») y luego «Anotar en mi diario». Después aparecen «Anotado en tu diario» y un «Deshacer» bien legible: texto oscuro sobre beige, a 1 s y a 4 s (capturas 22, 23 y 23b). Se deshizo y volvió «Lo comí». |
| 7 | Barra de abajo con «Macros» y «Más» pegados al borde | **ARREGLADO** | Con letra ×2 solo se ven íconos, como dice el LEEME. Cada ícono tiene su nombre accesible: Macros, Ejercicios, Registrar, Planes, Coach, Más opciones. |
| 8 | Ajustes en claro con otra estructura que en oscuro | **ARREGLADO** (en claro) | El claro ya muestra «Tu experiencia, bajo tu control.» con Perfil / Privacidad y datos / Accesibilidad / Apariencia (captura 04). No se volvió a comprobar en oscuro. |

No se vieron textos cortados ni encimados en las 15 pantallas, con letra del sistema ×2.

## Capturas (`capturas/`, JPG de 800 px de ancho)
01–15: las pantallas de la tabla · 16 Mis suplementos · 17 intento horizontal (la app sigue en vertical) · 19 diálogo «Deshacer la restauración» ·
20–21 porción del reto · 22–23 y 23b «Anotado en tu diario» + «Deshacer» · 24 Preferencias · 25 Preferencias tras elegir «Muy grande».
Volcados XML y PNG originales en `raw/`. Resultados de los arranques en `raw/arranques.txt`.

## Estado final
Letra de la app en «Normal», reto sin comidas anotadas, restauración sin tocar (se canceló) y `user_rotation 0`. Emulador apagado con `adb -s emulator-5558 emu kill`.
