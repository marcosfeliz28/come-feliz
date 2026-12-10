# QA 58 — Teléfono OUKITEL C57 S (candidata-23)

Fecha: 2026-12-10. Teléfono `C57S00000040568` (OUKITEL C57 S, Android 14 / SDK 34, armeabi-v7a, 576×1280, densidad 240, RAM 1,9 GB; igual que en QA_58_TELEFONO.md de la 22).
App `com.marcosfeliz.comefeliz.qa`, versionName 1.0.0, versionCode 1, targetSdk 36, `lastUpdateTime=2026-12-10 13:03:50` (instalada con `install -r` desde `cand23-assets/qa-c23.apk`, rama `wt/cand23`).

Etiquetas frente a la 22: **ARREGLADO**, **SIGUE**, **NUEVO**.

## 1. Lo grave
1. **Memoria que crece sin parar — SIGUE.** Abriendo pantallas por enlace sin cerrar la app (la galería), TOTAL PSS cada 5 min (kB):
   14:47 157 517 · 14:53 294 276 · 14:58 378 336 · 15:03 428 208 · 15:08 486 997 · 15:13 492 021 · 15:18 516 941 · 15:23 562 771 · 15:28 570 015 · 15:33 587 136 · 15:38 623 312 · 15:43 680 690 · 15:48 751 467 · 15:53 748 942 · 15:59 719 195 · 16:04 734 260 · 16:09 **812 241**.
   De 157 MB a 812 MB en 82 min (~260 pantallas), en un teléfono de 1,9 GB. Tras forzar el cierre vuelve a ~280 MB (`mem.txt`, tras cada semilla del monkey). Misma pendiente que en la 22 (149 → 937 MB en 2,5 h). Efecto visible: con la memoria alta, las pantallas por enlace tardan tanto que en «Muy grande» varias capturas salieron con la pantalla anterior (ver QA_57_c23).
2. **Arranque en frío lento — SIGUE.** 10 medidas (`am start -W`, TotalTime ms): 9246, 9215, 9231, 9190, 9207, 9193, 9241, 9203, 9182, 9215 → **media 9 212 ms** (22: 9 332 ms).
3. **Cierres y ANR: ninguno — igual.** Monkey 3 semillas × 5000 eventos (`--throttle 200 --pct-syskeys 0 -s 1..3`, wifi y datos apagados): las 3 dicen `Events injected: 5000 // Monkey finished` (238 s, 247 s, 247 s). Búfer `crash` vacío y ninguna línea FATAL/ANR en logcat. Memoria tras cada semilla: 299 / 264 / 282 MB.
4. **Permisos — SIGUE igual que la 22** (`aapt dump permissions`, idéntico): INTERNET, VIBRATE, WAKE_LOCK, MODIFY_AUDIO_SETTINGS, RECEIVE_BOOT_COMPLETED, POST_NOTIFICATIONS, USE_BIOMETRIC, USE_FINGERPRINT, **ACCESS_ADSERVICES_AD_ID / ATTRIBUTION / TOPICS**, c2dm RECEIVE, FOREGROUND_SERVICE, BIND_GET_INSTALL_REFERRER_SERVICE y permisos de insignias. Sin CAMERA ni RECORD_AUDIO. `dumpsys package`: solo POST_NOTIFICATIONS es de tiempo de ejecución (concedido en B-0); `allowBackup=false` (`flags=[ HAS_CODE ALLOW_CLEAR_USER_DATA ]`). Sigue para revisar: los ACCESS_ADSERVICES_* en la QA.
5. **Texto que no cuadra en la QA — SIGUE:** Ajustes dice «en Android, tu diario va en la copia de Google si el teléfono tiene bloqueo de pantalla», pero la QA tiene `allowBackup=false` a propósito.

## 2. Búsqueda «arroz» — igual
3 medidas de teclear a ver «Arroz blanco»: 5,5 s / 3,5 s / 3,4 s; cada volcado de pantalla tarda 2,9 s, así que la búsqueda real es ≤1 s salvo la primera (~2,5 s). (22: 3,3 / 3,1 / 3,0 s.)

## 3. Entradas raras
Pantallas abiertas por enlace, app cerrada antes de cada prueba. Detalle en `logs/r_cf_c23.txt`, `logs/r_pmm_c23.txt`, `logs/r_inp2.txt`.

| Pantalla | Campo | Entradas | Resultado c23 | vs c22 |
|---|---|---|---|---|
| Crear alimento | Nombre | vacío, espacios | RECHAZA «Obligatorio» | igual |
| Crear alimento | Nombre | `-5`, `<script>alert(1)</script>`, `' OR 1=1 --`, 500 caracteres (se corta a 200) | ACEPTA y lo guarda; en Mis alimentos sale como texto, sin ejecutarse | igual |
| Crear alimento | Calorías | vacío, -5, 99999, `<script>` | RECHAZA «Revisa este valor» | igual |
| Crear alimento | Calorías | `2,5` sin macros | ACEPTA sin aviso y lo guarda como **3 kcal** («1 taza · 3 kcal») | igual (en la 22, con macros, avisaba «no cuadran») |
| Peso | Registrar peso | vacío, 500 car., -5, 0, 99999, 2,5, `<script>`, `' OR 1=1 --` | RECHAZA «Escribe un peso entre 30 y 300 kg.» | igual |
| Metas | Calorías | las mismas 8 | RECHAZA «Entre 800 y 8,000» | igual |
| Medidas | Cintura | las mismas 8 | RECHAZA «Revisa este valor» (vacío: no guarda, sin mensaje) | igual |

La app no se cerró en ninguna prueba. No repetí emojis/árabe/chino en la búsqueda (en la 22 pasaron; el script se cortó antes de esa parte).

**«Guardar» en Crear alimento abierto por enlace — SIGUE:** guarda (los 5 alimentos aparecen en Mis alimentos) pero la pantalla no se cierra ni avisa; se queda en «Crear alimento» con los datos puestos, así que parece que no hizo nada.

## 4. Otras notas
- APK: 259 204 635 bytes (247,2 MiB) (22: 260 174 345).
- Barra vieja «Come Feliz»: ver QA_57_c23 (arreglada en Metas, Reto, Ejercicios y Escanear; sigue en Compartir, Mis alimentos, Versión completa, Llave; nueva barra al revés en Suplementos).
- No repetí: Maestro, `adb backup`, enlaces inventados ni claves del bundle (no estaban en la lista de este encargo).

## 5. Estado del teléfono al terminar
Tema claro, letra 1.0 (y «Normal» en la app), español, hora y zona automáticas, giro automático apagado (antes de empezar estaba encendido), wifi y datos encendidos, la QA en primer plano. Perfil sintético: Hombre, 1990, 170 cm, 72 kg, Media, Bajar de peso, Recomendado. Datos de prueba: arroz/pollo/huevo, 5 alimentos raros, «QA solo calorias», «QA rutina», 1 foto de progreso sintética, reto de ejemplo desde hoy.
