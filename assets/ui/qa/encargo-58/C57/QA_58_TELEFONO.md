# QA 58 — Teléfono OUKITEL C57 S (candidata-22)

Fecha: 2026-12-10. App: `com.marcosfeliz.comefeliz.qa`, versionName 1.0.0, instalada el 2026-12-09 09:17:02 desde `qa-c22.apk` (candidata-22; no se reinstaló).

## 1. Identificación

```
adb devices: C57S00000040568 device product:C57_S_EEA model:C57_S device:C57_S
List of devices attached
C57S00000040568        device product:C57_S_EEA model:C57_S device:C57_S transport_id:3
LZ0A56CODE3003563      device product:P606F21 model:Z2473 device:P606F21 transport_id:1
emulator-5556          device product:sdk_gphone64_x86_64 model:sdk_gphone64_x86_64 device:emu64xa transport_id:2

[ro.build.version.release]: [14]
[ro.build.version.release_or_codename]: [14]
[ro.build.version.release_or_preview_display]: [14]
[ro.build.version.sdk]: [34]
[ro.product.brand]: [OUKITEL]
[ro.product.cpu.abi]: [armeabi-v7a]
[ro.product.cpu.abi2]: [armeabi]
[ro.product.cpu.abilist]: [armeabi-v7a,armeabi]
[ro.product.cpu.abilist32]: [armeabi-v7a,armeabi]
[ro.product.cpu.abilist64]: []
[ro.product.manufacturer]: [OUKITEL]
[ro.product.model]: [C57 S]
Physical size: 576x1280
Physical density: 240
MemTotal:        1937676 kB
```

## 2. Lo grave (con la línea exacta)

1. **Cierres y ANR: ninguno.** Monkey 10 tandas × 1000 eventos (`-s 1..10 --throttle 200`, wifi y datos apagados): las 10 dicen `Events injected: 1000 // Monkey finished`. El búfer `crash` quedó vacío en las 10. La única línea con «ANR» es del sistema, no de la app, y no la siguió ningún ANR:
   `E BLASTSyncEngine: WM sent Transaction to organized, but never received commit callback. Application ANR likely to follow.` (semillas 1 [5 veces], 3, 5, 6 y 10).
2. **Memoria que crece sin parar (posible fuga).** Con la app abierta 2,5 h recorriendo pantallas por enlaces, el TOTAL PSS subió de 149 MB a **937 MB** (teléfono de 1,9 GB) sin cerrarse. Al forzar el cierre vuelve a ~150 MB. Ver la tabla de velocidad.
3. **Arranque en frío lento: ~9,3 s** de media en este teléfono (ver velocidad).
4. **Seguridad del teléfono: sin fallos graves.**
   - `adb backup`: `allowBackup=false`. El archivo salió con 47 bytes (solo cabecera, sin datos). Lo borré.
   - `/sdcard`: no hay archivos de la app ni CSV/respaldos en texto plano.
   - FLAG_SECURE: **funciona** en Fotos de progreso, Chequeo semanal y Exportar mis datos (`screencap` devuelve 0 bytes; `dumpsys window` muestra `fl=... SECURE ...`).
   - Enlaces inventados (`admin`, `debug`, `central`, `../../data`, `%2e%2e/...`, host `evil.com`, ruta de 3000 caracteres, `food?id=<script>`, `supplement?id=no-existe`, `exercise?id=../../x`): todos van a «No disponible» o «no encontramos…»; la app nunca se cerró. Ojo: `progress-photos`, `export-data`, `checkin` y `diagnostics` se abren directo por enlace (la app no tiene bloqueo propio; cualquier app del teléfono puede abrirlas, pero no puede leer nada sin que la persona toque). `add?date=9999-99-99` abre Registrar sin quejarse.
   - Permisos (aapt): INTERNET, VIBRATE, WAKE_LOCK, MODIFY_AUDIO_SETTINGS, RECEIVE_BOOT_COMPLETED, POST_NOTIFICATIONS, USE_BIOMETRIC, USE_FINGERPRINT, **ACCESS_ADSERVICES_AD_ID / ATTRIBUTION / TOPICS**, c2dm RECEIVE, FOREGROUND_SERVICE, BIND_GET_INSTALL_REFERRER_SERVICE y permisos de insignias de lanzadores. Sin CAMERA ni RECORD_AUDIO (la QA los bloquea a propósito en `app.config.ts`). **Para revisar:** `app.config.ts` pone POST_NOTIFICATIONS y AD_ID en la lista de bloqueados de la QA, pero POST_NOTIFICATIONS sigue en el APK, y los ACCESS_ADSERVICES_* (de alguna librería de anuncios/medición) también.
   - Componentes exportados: solo MainActivity y los de librerías (ProfileInstaller, WorkManager, Amazon IAP, Firebase IID, RevocationBoundService).
   - Claves en el bundle (`index.android.bundle`, 9,9 MB): ninguna clave secreta. Solo coincidencias falsas (nombres de iconos `sk-…`, `re_…`) y un ID de AdMob que es el **ID de prueba público de Google**. No escribo valores.

## 3. Entradas raras

Emojis, árabe y chino no se pueden teclear por `adb input text`; los probé solo en la búsqueda, metiéndolos en el enlace `add?q=`. En «Crear alimento» hay que saber que, al abrirla por enlace, «Guardar» guarda pero no cierra la pantalla (no hay pantalla detrás); comprobé en «Mis alimentos» que sí se guardaron.

| Pantalla | Campo | Entrada | Resultado | Mensaje / lo que se ve | ¿Se rompe? |
|---|---|---|---|---|---|
| Crear alimento | Nombre | vacío | RECHAZA | Obligatorio | no |
| Crear alimento | Nombre | espacios | RECHAZA | Obligatorio | no |
| Crear alimento | Nombre | 500 caracteres | ACEPTA |  | no |
| Crear alimento | Nombre | -5 | ACEPTA |  | no |
| Crear alimento | Nombre | 0 | ACEPTA |  | no |
| Crear alimento | Nombre | 99999 | ACEPTA |  | no |
| Crear alimento | Nombre | 2,5 | ACEPTA |  | no |
| Crear alimento | Nombre | 2.5 | ACEPTA |  | no |
| Crear alimento | Nombre | <script> | ACEPTA |  | no |
| Crear alimento | Nombre | ' OR 1=1 -- | ACEPTA |  | no |
| Crear alimento | Calorías | vacío | RECHAZA | Revisa este valor | no |
| Crear alimento | Calorías | espacios | RECHAZA | Revisa este valor | no |
| Crear alimento | Calorías | 500 caracteres | RECHAZA | Revisa este valor | no |
| Crear alimento | Calorías | -5 | RECHAZA | Revisa este valor | no |
| Crear alimento | Calorías | 0 | RECHAZA | Con estos macros saldrían unas 109 kcal, pero escribiste 0 kcal. Revis…(+31)', 'REVISAR | no |
| Crear alimento | Calorías | 99999 | RECHAZA | Revisa este valor | no |
| Crear alimento | Calorías | 2,5 | RECHAZA | Con estos macros saldrían unas 109 kcal, pero escribiste 2.5 kcal. Rev…(+33)', 'REVISAR | no |
| Crear alimento | Calorías | 2.5 | RECHAZA | Con estos macros saldrían unas 109 kcal, pero escribiste 2.5 kcal. Rev…(+33)', 'REVISAR | no |
| Crear alimento | Calorías | <script> | RECHAZA | Revisa este valor | no |
| Crear alimento | Calorías | ' OR 1=1 -- | RECHAZA | Revisa este valor | no |
| Peso | Registrar peso | vacío | RECHAZA | Escribe un peso entre 30 y 300 kg. | no |
| Peso | Registrar peso | espacios | RECHAZA | Escribe un peso entre 30 y 300 kg. | no |
| Peso | Registrar peso | 500 caracteres | RECHAZA | Escribe un peso entre 30 y 300 kg. | no |
| Peso | Registrar peso | -5 | RECHAZA | Escribe un peso entre 30 y 300 kg. | no |
| Peso | Registrar peso | 0 | RECHAZA | Escribe un peso entre 30 y 300 kg. | no |
| Peso | Registrar peso | 99999 | RECHAZA | Escribe un peso entre 30 y 300 kg. | no |
| Peso | Registrar peso | 2,5 | RECHAZA | Escribe un peso entre 30 y 300 kg. | no |
| Peso | Registrar peso | 2.5 | RECHAZA | Escribe un peso entre 30 y 300 kg. | no |
| Peso | Registrar peso | <script> | RECHAZA | Escribe un peso entre 30 y 300 kg. | no |
| Peso | Registrar peso | ' OR 1=1 -- | RECHAZA | Escribe un peso entre 30 y 300 kg. | no |
| Metas | Calorías | vacío | RECHAZA | Entre 800 y 8,000 | no |
| Metas | Calorías | espacios | RECHAZA | Entre 800 y 8,000 | no |
| Metas | Calorías | 500 caracteres | RECHAZA | Entre 800 y 8,000 | no |
| Metas | Calorías | -5 | RECHAZA | Entre 800 y 8,000 | no |
| Metas | Calorías | 0 | RECHAZA | Entre 800 y 8,000 | no |
| Metas | Calorías | 99999 | RECHAZA | Entre 800 y 8,000 | no |
| Metas | Calorías | 2,5 | RECHAZA | Entre 800 y 8,000 | no |
| Metas | Calorías | 2.5 | RECHAZA | Entre 800 y 8,000 | no |
| Metas | Calorías | <script> | RECHAZA | Entre 800 y 8,000 | no |
| Metas | Calorías | ' OR 1=1 -- | RECHAZA | Entre 800 y 8,000 | no |
| Medidas | Cintura | vacío | RECHAZA | Es una estimación con la fórmula de la Marina de EE. UU.; puede variar…(+37) | no |
| Medidas | Cintura | espacios | RECHAZA | Es una estimación con la fórmula de la Marina de EE. UU.; puede variar…(+37) | no |
| Medidas | Cintura | 500 caracteres | RECHAZA | Es una estimación con la fórmula de la Marina de EE. UU.; puede variar…(+37)', 'Revisa este valor | no |
| Medidas | Cintura | -5 | RECHAZA | Es una estimación con la fórmula de la Marina de EE. UU.; puede variar…(+37)', 'Revisa este valor | no |
| Medidas | Cintura | 0 | RECHAZA | Es una estimación con la fórmula de la Marina de EE. UU.; puede variar…(+37)', 'Revisa este valor | no |
| Medidas | Cintura | 99999 | RECHAZA | Es una estimación con la fórmula de la Marina de EE. UU.; puede variar…(+37)', 'Revisa este valor | no |
| Medidas | Cintura | 2,5 | RECHAZA | Es una estimación con la fórmula de la Marina de EE. UU.; puede variar…(+37)', 'Revisa este valor | no |
| Medidas | Cintura | 2.5 | RECHAZA | Es una estimación con la fórmula de la Marina de EE. UU.; puede variar…(+37)', 'Revisa este valor | no |
| Medidas | Cintura | <script> | RECHAZA | Es una estimación con la fórmula de la Marina de EE. UU.; puede variar…(+37)', 'Revisa este valor | no |
| Medidas | Cintura | ' OR 1=1 -- | RECHAZA | Es una estimación con la fórmula de la Marina de EE. UU.; puede variar…(+37)', 'Revisa este valor | no |
| Buscar alimento (enlace add?q=) | Buscar | vacío | ACEPTA (busca) | campo: '' | no |
| Buscar alimento (enlace add?q=) | Buscar | espacios | ACEPTA (busca) | campo: 'Busca: mangú, arroz…' | no |
| Buscar alimento (enlace add?q=) | Buscar | 500 caracteres | ACEPTA (busca) | campo: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa…(+460)' | no |
| Buscar alimento (enlace add?q=) | Buscar | -5 | ACEPTA (busca) | campo: '-5' | no |
| Buscar alimento (enlace add?q=) | Buscar | 0 | ACEPTA (busca) | campo: '' | no |
| Buscar alimento (enlace add?q=) | Buscar | 99999 | ACEPTA (busca) | campo: '99999' | no |
| Buscar alimento (enlace add?q=) | Buscar | 2,5 | ACEPTA (busca) | campo: '2,5' | no |
| Buscar alimento (enlace add?q=) | Buscar | 2.5 | ACEPTA (busca) | campo: '2.5' | no |
| Buscar alimento (enlace add?q=) | Buscar | <script> | ACEPTA (busca) | campo: '<script>alert(1)</script>' | no |
| Buscar alimento (enlace add?q=) | Buscar | ' OR 1=1 -- | ACEPTA (busca) | campo: "' OR 1=1 --" | no |
| Buscar alimento (enlace add?q=) | Buscar | emojis | ACEPTA (busca) | campo: '🍚🍗😀' | no |
| Buscar alimento (enlace add?q=) | Buscar | árabe | ACEPTA (busca) | campo: 'أرز' | no |
| Buscar alimento (enlace add?q=) | Buscar | chino | ACEPTA (busca) | campo: '米饭' | no |

Resumen: nada cerró la app. «Crear alimento» acepta como **nombre** cualquier texto (`-5`, `0`, `<script>…`, `' OR 1=1 --`; 500 caracteres se cortan a 200) y lo muestra como texto, sin ejecutarlo. Calorías con coma y punto (`2,5`, `2.5`) se aceptan como 2,5 y solo avisa «Las calorías no cuadran». Peso, Metas y Medidas rechazan todo lo raro con mensaje.

## 4. Velocidad

| Medida | Resultado |
|---|---|
| Arranque en frío ×10 (`am start -W`, TotalTime ms) | 9971, 9234, 9236, 9256, 9396, 9250, 9202, 9272, 9287, 9220 → **media 9 332 ms** |
| Búsqueda «arroz» (de teclear a ver «Arroz blanco») | 3,3 s / 3,1 s / 3,0 s (incluye ~2 s de lectura de pantalla: la búsqueda real es ≤1 s) |
| APK | 260 174 345 bytes (248,1 MiB) |
| Memoria TOTAL PSS cada 10 min (kB) | 07:54 215 309 · 08:04 157 080 · 08:24 149 011 · 08:34 154 455 · 08:44 155 079 · 08:55 192 039 · 09:05 401 007 · 09:15 427 052 · 09:25 498 254 · 09:36 588 855 · 09:46 569 374 · 09:56 635 832 · 10:06 678 918 · 10:16 735 203 · 10:26 889 226 · 10:37 829 910 · 10:47 835 573 · 10:57 899 373 · 11:07 779 532 · 11:17 894 074 · 11:27 **937 100** · 11:37 146 116 (reinicios forzados de aquí en adelante) · 11:47 155 426 · 11:58 74 917 · 12:08 178 260 · 12:18 266 510 · 12:28 297 234 · 12:38 159 445 · 12:48 262 929 · 12:58 154 514 |

De 09:05 a 11:27 la galería abrió ~200 pantallas seguidas por enlace sin cerrar la app: la memoria subió casi 5 veces. Merece un perfil de memoria (¿pantallas que no se liberan al abrir por enlace?).

## 5. Maestro (9 flujos × 3 rondas × claro y oscuro = 54 corridas, 2026-12-09 09:49–11:03, candidata-22)

- **53 de 54 pasan.** La única falla (flujo 2, claro, ronda 1, 13 s) es de la herramienta, no de la app: `maestro.android.DeviceServerDiedException: Device server died during 'deviceInfo'`. Su reintento pasó, y las rondas 2 y 3 también.
- Tiempos: flujo 7 (letra Muy grande) ~200 s; flujo 8 ~123 s; el resto 51–80 s.
- Antes de cada corrida: sin modo avión ni persiana abierta.

## 6. Textos (ES y EN)

- Archivos `src/i18n/es.ts` y `en.ts`: 3 100 claves cada uno, ninguna falta, ninguna variable distinta, no hay frases en el idioma equivocado. 40 textos son iguales en los dos idiomas y están bien (kcal, Coach, Plus, USDA, nombres, formatos).
- En pantalla (66 pantallas en EN, letra Normal): solo salen en español los **nombres de alimentos** (por ejemplo, «Arroz blanco (con aceite) · Pan de agua · Huevos revueltos…» en Copiar comida). Es dato, no traducción.
- Textos que se quedan cargando al capturar: «Loading price…» (Compartir, EN) y «Vista previa: Cargando…» (Mensaje al coach).
- Sin palabras cortadas en los volcados de texto. Las palabras partidas con «Muy grande» hay que mirarlas en las capturas `*_muygrande_es.jpg`.
- Nota: `foodPhoto.shows` en inglés dice «tostones» y «sancocho» (nombres dominicanos, a propósito).

## 7. Galería (encargos 57 y 58)

330 capturas JPG ≤540 px (17 MB) en `galeria/`: 66 pantallas × claro/oscuro × Normal/Muy grande en ES, más claro Normal en EN. Nombre: `pantalla_tema_letra_idioma.jpg`. Se capturaron abriendo cada ruta por enlace; la de inglés se repitió cerrando la app antes de cada pantalla, porque las pantallas lentas (Suplementos) salían con la anterior. Revisé la privacidad: no hay cámara, WhatsApp, navegador, persiana ni Recientes; las fotos de personas que salen son las de los coaches que trae la app.

Videos en `videos/` (≤30 s, `screenrecord`): `1_registrar_comida.mp4`, `2_anotar_serie.mp4` y `3_ficha_suplemento.mp4`.

| Pantalla (ruta) | Claro | Oscuro | Notas |
|---|---|---|---|
| inicio (`/`) | inicio_claro_normal_es.jpg, inicio_claro_muygrande_es.jpg, inicio_claro_normal_en.jpg | inicio_oscuro_normal_es.jpg, inicio_oscuro_muygrande_es.jpg | Las de «Muy grande» muestran «No disponible»: se capturaron con una ruta mal escrita por mí (index); las de letra Normal están bien |
| hoy (`today`) | hoy_claro_normal_es.jpg, hoy_claro_muygrande_es.jpg, hoy_claro_normal_en.jpg | hoy_oscuro_normal_es.jpg, hoy_oscuro_muygrande_es.jpg |  |
| registrar (`log`) | registrar_claro_normal_es.jpg, registrar_claro_muygrande_es.jpg, registrar_claro_normal_en.jpg | registrar_oscuro_normal_es.jpg, registrar_oscuro_muygrande_es.jpg |  |
| entrenar (`training`) | entrenar_claro_normal_es.jpg, entrenar_claro_muygrande_es.jpg, entrenar_claro_normal_en.jpg | entrenar_oscuro_normal_es.jpg, entrenar_oscuro_muygrande_es.jpg |  |
| progreso (`progress`) | progreso_claro_normal_es.jpg, progreso_claro_muygrande_es.jpg, progreso_claro_normal_en.jpg | progreso_oscuro_normal_es.jpg, progreso_oscuro_muygrande_es.jpg |  |
| planes (`plans`) | planes_claro_normal_es.jpg, planes_claro_muygrande_es.jpg, planes_claro_normal_en.jpg | planes_oscuro_normal_es.jpg, planes_oscuro_muygrande_es.jpg |  |
| coach (`coach`) | coach_claro_normal_es.jpg, coach_claro_muygrande_es.jpg, coach_claro_normal_en.jpg | coach_oscuro_normal_es.jpg, coach_oscuro_muygrande_es.jpg |  |
| ajustes (`settings`) | ajustes_claro_normal_es.jpg, ajustes_claro_muygrande_es.jpg, ajustes_claro_normal_en.jpg | ajustes_oscuro_normal_es.jpg, ajustes_oscuro_muygrande_es.jpg |  |
| buscar (`add?q=arroz`) | buscar_claro_normal_es.jpg, buscar_claro_muygrande_es.jpg, buscar_claro_normal_en.jpg | buscar_oscuro_normal_es.jpg, buscar_oscuro_muygrande_es.jpg |  |
| alimento (`@food`) | alimento_claro_normal_es.jpg, alimento_claro_muygrande_es.jpg, alimento_claro_normal_en.jpg | alimento_oscuro_normal_es.jpg, alimento_oscuro_muygrande_es.jpg | Arroz blanco desde la búsqueda |
| crear-alimento (`custom-food`) | crear-alimento_claro_normal_es.jpg, crear-alimento_claro_muygrande_es.jpg, crear-alimento_claro_normal_en.jpg | crear-alimento_oscuro_normal_es.jpg, crear-alimento_oscuro_muygrande_es.jpg |  |
| mis-alimentos (`my-foods`) | mis-alimentos_claro_normal_es.jpg, mis-alimentos_claro_muygrande_es.jpg, mis-alimentos_claro_normal_en.jpg | mis-alimentos_oscuro_normal_es.jpg, mis-alimentos_oscuro_muygrande_es.jpg |  |
| comidas-guardadas (`saved-meals`) | comidas-guardadas_claro_normal_es.jpg, comidas-guardadas_claro_muygrande_es.jpg, comidas-guardadas_claro_normal_en.jpg | comidas-guardadas_oscuro_normal_es.jpg, comidas-guardadas_oscuro_muygrande_es.jpg |  |
| guardar-comida (`save-meal`) | guardar-comida_claro_normal_es.jpg, guardar-comida_claro_muygrande_es.jpg, guardar-comida_claro_normal_en.jpg | guardar-comida_oscuro_normal_es.jpg, guardar-comida_oscuro_muygrande_es.jpg |  |
| comida (`meal?meal=breakfast`) | comida_claro_normal_es.jpg, comida_claro_muygrande_es.jpg, comida_claro_normal_en.jpg | comida_oscuro_normal_es.jpg, comida_oscuro_muygrande_es.jpg |  |
| copiar-comida (`copy-meal`) | copiar-comida_claro_normal_es.jpg, copiar-comida_claro_muygrande_es.jpg, copiar-comida_claro_normal_en.jpg | copiar-comida_oscuro_normal_es.jpg, copiar-comida_oscuro_muygrande_es.jpg |  |
| receta (`recipe`) | receta_claro_normal_es.jpg, receta_claro_muygrande_es.jpg, receta_claro_normal_en.jpg | receta_oscuro_normal_es.jpg, receta_oscuro_muygrande_es.jpg |  |
| plato (`plate`) | plato_claro_normal_es.jpg, plato_claro_muygrande_es.jpg, plato_claro_normal_en.jpg | plato_oscuro_normal_es.jpg, plato_oscuro_muygrande_es.jpg |  |
| escanear (`scan`) | escanear_claro_normal_es.jpg, escanear_claro_muygrande_es.jpg, escanear_claro_normal_en.jpg | escanear_oscuro_normal_es.jpg, escanear_oscuro_muygrande_es.jpg | Pide la cámara; la QA bloquea el permiso CAMERA a propósito |
| dictar (`voice`) | dictar_claro_normal_es.jpg, dictar_claro_muygrande_es.jpg, dictar_claro_normal_en.jpg | dictar_oscuro_normal_es.jpg, dictar_oscuro_muygrande_es.jpg |  |
| foto-comida (`photo`) | foto-comida_claro_normal_es.jpg, foto-comida_claro_muygrande_es.jpg, foto-comida_claro_normal_en.jpg | foto-comida_oscuro_normal_es.jpg, foto-comida_oscuro_muygrande_es.jpg |  |
| que-comer (`what-to-eat`) | que-comer_claro_normal_es.jpg, que-comer_claro_muygrande_es.jpg, que-comer_claro_normal_en.jpg | que-comer_oscuro_normal_es.jpg, que-comer_oscuro_muygrande_es.jpg |  |
| macros (`macros`) | macros_claro_normal_es.jpg, macros_claro_muygrande_es.jpg, macros_claro_normal_en.jpg | macros_oscuro_normal_es.jpg, macros_oscuro_muygrande_es.jpg |  |
| metas (`goals`) | metas_claro_normal_es.jpg, metas_claro_muygrande_es.jpg, metas_claro_normal_en.jpg | metas_oscuro_normal_es.jpg, metas_oscuro_muygrande_es.jpg |  |
| perfil (`profile`) | perfil_claro_normal_es.jpg, perfil_claro_muygrande_es.jpg, perfil_claro_normal_en.jpg | perfil_oscuro_normal_es.jpg, perfil_oscuro_muygrande_es.jpg |  |
| peso (`weight`) | peso_claro_normal_es.jpg, peso_claro_muygrande_es.jpg, peso_claro_normal_en.jpg | peso_oscuro_normal_es.jpg, peso_oscuro_muygrande_es.jpg |  |
| medidas (`measurements`) | medidas_claro_normal_es.jpg, medidas_claro_muygrande_es.jpg, medidas_claro_normal_en.jpg | medidas_oscuro_normal_es.jpg, medidas_oscuro_muygrande_es.jpg |  |
| fotos-progreso (`progress-photos`) | — | — | FLAG_SECURE: la captura sale vacía (bien protegida) |
| chequeo (`checkin`) | — | — | FLAG_SECURE: captura vacía (bien) |
| exportar (`export-data`) | — | — | FLAG_SECURE: captura vacía (bien) |
| comparar (`compare`) | comparar_claro_normal_es.jpg, comparar_claro_muygrande_es.jpg, comparar_claro_normal_en.jpg | comparar_oscuro_normal_es.jpg, comparar_oscuro_muygrande_es.jpg |  |
| constancia (`consistency`) | constancia_claro_normal_es.jpg, constancia_claro_muygrande_es.jpg, constancia_claro_normal_en.jpg | constancia_oscuro_normal_es.jpg, constancia_oscuro_muygrande_es.jpg |  |
| mes (`month`) | mes_claro_normal_es.jpg, mes_claro_muygrande_es.jpg, mes_claro_normal_en.jpg | mes_oscuro_normal_es.jpg, mes_oscuro_muygrande_es.jpg |  |
| logros (`wins`) | logros_claro_normal_es.jpg, logros_claro_muygrande_es.jpg, logros_claro_normal_en.jpg | logros_oscuro_normal_es.jpg, logros_oscuro_muygrande_es.jpg |  |
| records (`records`) | records_claro_normal_es.jpg, records_claro_muygrande_es.jpg, records_claro_normal_en.jpg | records_oscuro_normal_es.jpg, records_oscuro_muygrande_es.jpg |  |
| comparar-records (`records-compare`) | comparar-records_claro_normal_es.jpg, comparar-records_claro_muygrande_es.jpg, comparar-records_claro_normal_en.jpg | comparar-records_oscuro_normal_es.jpg, comparar-records_oscuro_muygrande_es.jpg |  |
| habitos (`habits`) | habitos_claro_normal_es.jpg, habitos_claro_muygrande_es.jpg, habitos_claro_normal_en.jpg | habitos_oscuro_normal_es.jpg, habitos_oscuro_muygrande_es.jpg |  |
| ayuno (`fasting`) | ayuno_claro_normal_es.jpg, ayuno_claro_muygrande_es.jpg, ayuno_claro_normal_en.jpg | ayuno_oscuro_normal_es.jpg, ayuno_oscuro_muygrande_es.jpg |  |
| reparto-proteina (`protein-split`) | reparto-proteina_claro_normal_es.jpg, reparto-proteina_claro_muygrande_es.jpg, reparto-proteina_claro_normal_en.jpg | reparto-proteina_oscuro_normal_es.jpg, reparto-proteina_oscuro_muygrande_es.jpg |  |
| resumen-semanal (`weekly-review`) | resumen-semanal_claro_normal_es.jpg, resumen-semanal_claro_muygrande_es.jpg, resumen-semanal_claro_normal_en.jpg | resumen-semanal_oscuro_normal_es.jpg, resumen-semanal_oscuro_muygrande_es.jpg |  |
| ejercicios (`exercises`) | ejercicios_claro_normal_es.jpg, ejercicios_claro_muygrande_es.jpg, ejercicios_claro_normal_en.jpg | ejercicios_oscuro_normal_es.jpg, ejercicios_oscuro_muygrande_es.jpg | El enlace lleva al menú Entrenar, no a una lista propia |
| ejercicio (`exercise?id=sentadilla-al-aire`) | ejercicio_claro_normal_es.jpg, ejercicio_claro_muygrande_es.jpg, ejercicio_claro_normal_en.jpg | ejercicio_oscuro_normal_es.jpg, ejercicio_oscuro_muygrande_es.jpg |  |
| rutina-hoy (`workout`) | rutina-hoy_claro_normal_es.jpg, rutina-hoy_claro_muygrande_es.jpg, rutina-hoy_claro_normal_en.jpg | rutina-hoy_oscuro_normal_es.jpg, rutina-hoy_oscuro_muygrande_es.jpg | Lleva al menú Entrenar |
| biblioteca (`workout-library`) | biblioteca_claro_normal_es.jpg, biblioteca_claro_muygrande_es.jpg, biblioteca_claro_normal_en.jpg | biblioteca_oscuro_normal_es.jpg, biblioteca_oscuro_muygrande_es.jpg |  |
| mapa-corporal (`workout-map`) | mapa-corporal_claro_normal_es.jpg, mapa-corporal_claro_muygrande_es.jpg, mapa-corporal_claro_normal_en.jpg | mapa-corporal_oscuro_normal_es.jpg, mapa-corporal_oscuro_muygrande_es.jpg |  |
| herramientas (`workout-tools`) | herramientas_claro_normal_es.jpg, herramientas_claro_muygrande_es.jpg, herramientas_claro_normal_en.jpg | herramientas_oscuro_normal_es.jpg, herramientas_oscuro_muygrande_es.jpg | Lleva al menú Entrenar |
| agenda (`workout-agenda`) | agenda_claro_normal_es.jpg, agenda_claro_muygrande_es.jpg, agenda_claro_normal_en.jpg | agenda_oscuro_normal_es.jpg, agenda_oscuro_muygrande_es.jpg | Lleva al menú Entrenar |
| anotar-serie (`workout-exercise?id=sentadilla-al-aire`) | anotar-serie_claro_normal_es.jpg, anotar-serie_claro_muygrande_es.jpg, anotar-serie_claro_normal_en.jpg | anotar-serie_oscuro_normal_es.jpg, anotar-serie_oscuro_muygrande_es.jpg |  |
| rutinas (`routines`) | rutinas_claro_normal_es.jpg, rutinas_claro_muygrande_es.jpg, rutinas_claro_normal_en.jpg | rutinas_oscuro_normal_es.jpg, rutinas_oscuro_muygrande_es.jpg |  |
| editar-rutina (`routine-edit`) | editar-rutina_claro_normal_es.jpg, editar-rutina_claro_muygrande_es.jpg, editar-rutina_claro_normal_en.jpg | editar-rutina_oscuro_normal_es.jpg, editar-rutina_oscuro_muygrande_es.jpg |  |
| entreno-en-curso (`training-in-progress`) | entreno-en-curso_claro_normal_es.jpg, entreno-en-curso_claro_muygrande_es.jpg, entreno-en-curso_claro_normal_en.jpg | entreno-en-curso_oscuro_normal_es.jpg, entreno-en-curso_oscuro_muygrande_es.jpg | Sin rutina en curso: solo «Ir a Entrenar» |
| suplementos (`supplements`) | suplementos_claro_normal_es.jpg, suplementos_claro_muygrande_es.jpg, suplementos_claro_normal_en.jpg | suplementos_oscuro_normal_es.jpg, suplementos_oscuro_muygrande_es.jpg |  |
| suplemento (`supplement?id=creatine`) | suplemento_claro_normal_es.jpg, suplemento_claro_muygrande_es.jpg, suplemento_claro_normal_en.jpg | suplemento_oscuro_normal_es.jpg, suplemento_oscuro_muygrande_es.jpg |  |
| mis-suplementos (`my-supplements`) | mis-suplementos_claro_normal_es.jpg, mis-suplementos_claro_muygrande_es.jpg, mis-suplementos_claro_normal_en.jpg | mis-suplementos_oscuro_normal_es.jpg, mis-suplementos_oscuro_muygrande_es.jpg |  |
| recordatorios (`reminders`) | recordatorios_claro_normal_es.jpg, recordatorios_claro_muygrande_es.jpg, recordatorios_claro_normal_en.jpg | recordatorios_oscuro_normal_es.jpg, recordatorios_oscuro_muygrande_es.jpg |  |
| guia (`guide`) | guia_claro_normal_es.jpg, guia_claro_muygrande_es.jpg, guia_claro_normal_en.jpg | guia_oscuro_normal_es.jpg, guia_oscuro_muygrande_es.jpg |  |
| mi-plan (`my-plan`) | mi-plan_claro_normal_es.jpg, mi-plan_claro_muygrande_es.jpg, mi-plan_claro_normal_en.jpg | mi-plan_oscuro_normal_es.jpg, mi-plan_oscuro_muygrande_es.jpg |  |
| premium (`premium`) | premium_claro_normal_es.jpg, premium_claro_muygrande_es.jpg, premium_claro_normal_en.jpg | premium_oscuro_normal_es.jpg, premium_oscuro_muygrande_es.jpg |  |
| requisitos-plan (`plan-eligibility?product=guide_cut`) | requisitos-plan_claro_normal_es.jpg, requisitos-plan_claro_muygrande_es.jpg, requisitos-plan_claro_normal_en.jpg | requisitos-plan_oscuro_normal_es.jpg, requisitos-plan_oscuro_muygrande_es.jpg |  |
| producto-plan (`plan-product`) | producto-plan_claro_normal_es.jpg, producto-plan_claro_muygrande_es.jpg, producto-plan_claro_normal_en.jpg | producto-plan_oscuro_normal_es.jpg, producto-plan_oscuro_muygrande_es.jpg |  |
| formulario (`intake`) | formulario_claro_normal_es.jpg, formulario_claro_muygrande_es.jpg, formulario_claro_normal_en.jpg | formulario_oscuro_normal_es.jpg, formulario_oscuro_muygrande_es.jpg |  |
| cambiar-telefono (`new-phone`) | cambiar-telefono_claro_normal_es.jpg, cambiar-telefono_claro_muygrande_es.jpg, cambiar-telefono_claro_normal_en.jpg | cambiar-telefono_oscuro_normal_es.jpg, cambiar-telefono_oscuro_muygrande_es.jpg |  |
| privacidad (`privacy-info`) | privacidad_claro_normal_es.jpg, privacidad_claro_muygrande_es.jpg, privacidad_claro_normal_en.jpg | privacidad_oscuro_normal_es.jpg, privacidad_oscuro_muygrande_es.jpg |  |
| compartir (`share`) | compartir_claro_normal_es.jpg, compartir_claro_muygrande_es.jpg, compartir_claro_normal_en.jpg | compartir_oscuro_normal_es.jpg, compartir_oscuro_muygrande_es.jpg | En inglés se queda en «Loading price…» al capturar |
| diagnostico (`diagnostics`) | diagnostico_claro_normal_es.jpg, diagnostico_claro_muygrande_es.jpg, diagnostico_claro_normal_en.jpg | diagnostico_oscuro_normal_es.jpg, diagnostico_oscuro_muygrande_es.jpg |  |
| chat (`chat`) | chat_claro_normal_es.jpg, chat_claro_muygrande_es.jpg, chat_claro_normal_en.jpg | chat_oscuro_normal_es.jpg, chat_oscuro_muygrande_es.jpg | «Chat no disponible» en esta versión |
| mensaje-coach (`coach-send`) | mensaje-coach_claro_normal_es.jpg, mensaje-coach_claro_muygrande_es.jpg, mensaje-coach_claro_normal_en.jpg | mensaje-coach_oscuro_normal_es.jpg, mensaje-coach_oscuro_muygrande_es.jpg | Vista previa dice «Cargando…» al capturar |
| fotos-pendientes (`pending-photos`) | fotos-pendientes_claro_normal_es.jpg, fotos-pendientes_claro_muygrande_es.jpg, fotos-pendientes_claro_normal_en.jpg | fotos-pendientes_oscuro_normal_es.jpg, fotos-pendientes_oscuro_muygrande_es.jpg |  |
| llave (`key-check`) | llave_claro_normal_es.jpg, llave_claro_muygrande_es.jpg, llave_claro_normal_en.jpg | llave_oscuro_normal_es.jpg, llave_oscuro_muygrande_es.jpg | Pantalla casi vacía (solo la marca) |
