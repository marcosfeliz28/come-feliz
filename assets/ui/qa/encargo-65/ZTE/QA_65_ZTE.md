# QA encargo 65 — ZTE Z2473 (Android 15, 720×1600) — candidata 25

- APK `qa-c25.apk`, SHA-256 comprobado `0afaf484…f073b`. Instalado con `adb install -r` (Success, datos conservados). Solo se usó `com.marcosfeliz.comefeliz.qa`.
- Valores originales del teléfono: `font_scale` 1.0, `animator_duration_scale` 0.5, TalkBack apagado (`enabled_accessibility_services` null, `accessibility_enabled` 0). No se cambió ninguno: tema, letra y «Reducir movimiento» se probaron con los ajustes propios de la app.
- Estado final: app en Claro, letra Normal, Reducir movimiento «Sistema» (`aj_restaurado.jpg`); teléfono con los mismos valores del principio; app QA en primer plano.
- Ninguna pantalla salió negra (no hay FLAG_SECURE en las que se capturaron).

## Resumen

| Punto | Resultado |
|---|---|
| 1. Mapa del cuerpo | **PASA con fallos**: las 21 zonas se iluminan y abren su lista; hay 2 fallos visuales (oscuro y Muy grande) y 1 posible desfase leve |
| 3. Visor de fotos + TalkBack | **NO SE PUDO**: la QA no tiene fotos de progreso ni trae imagen de prueba |
| 6. Crear alimento | **PASA** |
| 7. Bienvenida («Ahora no» conserva la hora) | **NO SE PUDO**: no se puede volver a abrir sin borrar datos |
| 8. Anuncios / ADSERVICES | **PASA**: la QA no muestra anuncios por diseño y no tiene permisos ADSERVICES |

## Hallazgos (de más grave a menos)

1. **Mapa en oscuro: casi no se ven las líneas guía (FALLA visual).** El recuadro del muñeco tiene un fondo claro fijo (`#F7F2EC` en `Sw15BodyMap.tsx`). En oscuro, las líneas y los puntos usan `c.text`, que es claro, y se pierden sobre ese fondo, así que no se ve a qué músculo apunta cada nombre. Ver `mapa_oscuro_frente.jpg` y `zoom_oscuro_nombre_1..4.jpg`. La figura y el resalte verde están bien.
2. **Mapa con letra Muy grande: los nombres largos se quedan diminutos (FALLA de legibilidad).** «Deltoide lateral», «Deltoide posterior», «Aductores (zona interna)» y «Abductores (zona lateral)» se encogen por `adjustsFontSizeToFit`. Los dos últimos quedan muy por debajo del resto, ya con letra Normal (`m02_espalda_inicio.jpg`) y más aún junto a los demás en Muy grande (`mapa_claro_muygrande_espalda.jpg`). El margen de las etiquetas depende solo del `fontScale` del teléfono, no del ajuste de letra de la app.
3. **Deltoide posterior: posible desfase leve.** El brillo cae sobre la escápula (zona del infraespinoso), un poco hacia dentro de la parte de atrás del deltoides (`zoom_claro_nombre_3.jpg`, `zoom_claro_3.jpg`). Las otras 20 zonas coinciden con su músculo.
4. **Siete zonas tienen 0 ejercicios** (Cuello, Deltoide frontal, Antebrazo, Tibial anterior, Trapecio, Zona lumbar y Aductores). Al tocarlas se iluminan y abren su lista con «0 ejercicios directos — Todavía no hay ejercicios verificados…» (`m01_cuello_tras_tocar_nombre.jpg`, `logs/zoom_claro_nombre_listas.txt`). No salen en «Zonas musculares». Si se abren por enlace (`?zone=cuello`), no se seleccionan, porque `sw15Region` solo acepta zonas con ejercicios (`zoom_claro_1.jpg`: Cuello, Deltoide frontal y Antebrazo salen sin brillo). Es menor y parece intencionado.
5. **Al editar el alimento, las calorías salen como «2.5» (con punto) en español**, aunque se escribieron como «2,5» (`ali_09_editar_eliminar.jpg`). Es menor.
6. **Navegación no reproducida:** en el primer intento de Crear alimento abierto por enlace, después de escribir «2,5» y mandar la tecla ESC por adb, la app quedó en «Recordatorios», y Atrás no la sacaba de ahí (`ali_00a/00b_recordatorios_inesperado.jpg`). No se guardó nada y no se tocó ningún interruptor. No se repitió en otros dos intentos (ESC sin cambios y con cambios: `ali_12`, `ali_13`). Queda anotado sin conclusión.
7. Con la pantalla desplazada, el contenido pasa por debajo de la barra de estado («Filtrar por disciplina» bajo la hora, `mapa_oscuro_frente.jpg`). Es cosmético.

## 1. Mapa del cuerpo — PASA con fallos (hallazgos 1–4)

Abierto con `comefeliz-qa:///workout-map` (Entrenar → mapa).

- **Humanoide limpio:** es una figura anatómica sin manchas de color por zona (`m00_inicio.jpg`, `m02_espalda_inicio.jpg`). El único color fijo es el fondo claro del recuadro (hallazgo 1).
- **Presionar sobre el cuerpo:** se mantuvo pulsado con `input swipe x y x y 1500` y se capturó durante la pulsación. Cada zona se ilumina mientras se presiona; al soltar queda seleccionada, la pantalla baja a «Ejercicios directos · zona» y, al volver arriba, sigue iluminada con el nombre subrayado. Ver `mapa_claro_cuerpo_01..03.jpg` (frente) y `mapa_claro_cuerpo_esp_01..03.jpg` (espalda), con las columnas «pulsando | soltar | arriba».
- **Tocar el nombre:** pasa lo mismo (`mapa_claro_nombre_02..03.jpg` y `mapa_claro_nombre_rep_01.jpg`; las 3 primeras filas de `mapa_claro_nombre_01.jpg` no valen porque la pantalla estaba desplazada y se repitieron en `_rep_`). En las 21 zonas, la lista que se abre es la de la zona tocada (`logs/zoom_claro_nombre_listas.txt`). Las ampliaciones de la figura con cada zona tocada por su nombre están en `zoom_claro_nombre_1..4.jpg`.
- **Sin destellos:** se tomaron capturas en ráfaga en el propio teléfono, una cada ~215 ms (3 intentos desfasados 0/70/140 ms), midiendo píxeles verdes y brillo. El brillo de la figura no varía (±0,3) y el cambio es un fundido de unos 180 ms que se asienta antes de 430 ms, sin parpadeo ni figura en blanco. Medido en claro (`destello_claro_cuerpo.jpg`, `destello_claro_nombre.jpg`) y en oscuro (`destello_oscuro_cuerpo.jpg`), con datos en `logs/destello_*_destellos.txt`. Límite: no se pueden ver parpadeos de menos de ~200 ms (no hay ffmpeg para sacar fotogramas de un vídeo).
- **Oscuro:** el brillo coincide en las 21 zonas (`zoom_oscuro_nombre_1..4.jpg`), pero las líneas guía casi no se ven (hallazgo 1).
- **Muy grande (ajuste de la app):** el brillo coincide en las 21 zonas y abre su lista (`zoom_claro_muygrande_1..4.jpg`, `logs/zoom_claro_muygrande_listas.txt`), pero hay etiquetas diminutas (hallazgo 2).
- **Reducir movimiento (app «Activado») con Muy grande:** el cambio de zona es instantáneo, sin fundido ni fotogramas intermedios, tanto al presionar el cuerpo como al tocar el nombre (`destello_reducido_cuerpo.jpg`, `destello_reducido_nombre.jpg`, `aj_reducir_activado.jpg`).

| # | Zona | Lado | Brillo / músculo | Lista |
|---|---|---|---|---|
| 1 | Cuello | Frente | OK | 0 ejercicios |
| 2 | Deltoide frontal | Frente | OK | 0 |
| 3 | Pectoral | Frente | OK | 5 |
| 4 | Bíceps | Frente | OK | 5 |
| 5 | Antebrazo | Frente | OK | 0 |
| 6 | Oblicuos | Frente | OK | 4 |
| 7 | Abdomen | Frente | OK | 4 |
| 8 | Cuádriceps | Frente | OK | 5 |
| 9 | Tibial anterior | Frente | OK | 0 |
| 10 | Sóleo | Frente | OK (la app avisa de que es zona orientativa) | 4 |
| 11 | Trapecio | Espalda | OK | 0 |
| 12 | Deltoide lateral | Espalda | OK | 5 |
| 13 | Deltoide posterior | Espalda | **Desfase leve posible** (escápula) | 4 |
| 14 | Tríceps | Espalda | OK | 5 |
| 15 | Dorsal ancho | Espalda | OK | 4 |
| 16 | Zona lumbar | Espalda | OK | 0 |
| 17 | Glúteos | Espalda | OK | 5 |
| 18 | Abductores (zona lateral) | Espalda | OK | 5 |
| 19 | Aductores (zona interna) | Espalda | OK | 0 |
| 20 | Isquiotibiales | Espalda | OK | 5 |
| 21 | Pantorrillas | Espalda | OK | 6 |

## 3. Visor de fotos de progreso con TalkBack — NO SE PUDO

- «Fotos de progreso» dice «Todavía no tienes fotos de progreso» (`fotos_progreso_vacio.jpg`, `logs/ui_fotos.xml`). La app no trae ninguna imagen de prueba (revisado `assets/`), la cámara está bloqueada en la QA y elegir «De la galería» habría expuesto fotos personales. Por eso no se abrió el visor.
- TalkBack está instalado, pero no se activó porque no había visor que revisar. El ajuste de accesibilidad no se tocó (sigue `null` / `0`).
- Solo revisión de código: `progress-photos.tsx:115` pone la lista en `importantForAccessibility="no-hide-descendants"` y `accessibilityElementsHidden` mientras el visor está abierto. El visor (`ProgressPhotoViewer.tsx`) tiene `accessibilityViewIsModal` e `importantForAccessibility="yes"`. No se ha comprobado en el teléfono.

## 6. Crear alimento — PASA

- Abierto en frío con `am force-stop` + `comefeliz-qa:///custom-food` (sin pantalla a la que volver) (`ali_01_abierto_por_enlace.jpg`).
- Nombre «QA prueba 65» y calorías «2,5»: aparece el aviso bajo el campo, «se verá como 3 kcal» (`ali_05_aviso_redondeo.jpg`). Al tocar «Guardar» se pide confirmar con «Las calorías se muestran redondeadas» y los botones Revisar / Guardar igual (`ali_06_confirmar_redondeo.jpg`).
- Con «Guardar igual», la pantalla se cierra y avisa «Alimento guardado — «QA prueba 65» está en Mis alimentos» (`ali_07_tras_guardar.jpg`). Después abre Mis alimentos con «QA prueba 65, 100 g · 3 kcal» (`ali_08_mis_alimentos.jpg`).
- Borrado: la app lo permite y era el alimento de prueba, el único de «Míos». Pidió confirmar «¿Eliminar este alimento?» y la lista quedó vacía (`ali_09`, `ali_10`, `ali_11`).
- Extra: Atrás con cambios pregunta «¿Salir sin guardar?» y «Salir» lleva a Inicio (`ali_14`, `ali_15`).

## 7. Bienvenida — NO SE PUDO

- `comefeliz-qa:///onboarding` redirige a Inicio porque ya hay perfil (`bienv_01_enlace_onboarding.jpg`). En el código, `onboarding.tsx:144` hace `if (existingProfile) return <Redirect …/>`.
- Las únicas otras entradas son la de sin perfil (`(tabs)/_layout.tsx:18`, `index.tsx:55`) y `settings.tsx:229`, que llega después de «Borrar todos mis datos», algo prohibido en este encargo. No hay otra forma sin borrar datos.
- Código revisado: «Ahora no» llama a `finishWithoutReminders()`, que guarda las horas cambiadas sin encender nada. Horas actuales en Ajustes › Recordatorios, como referencia: Desayuno 08:00, Almuerzo 13:00, Cena 19:00 (`ali_00a_recordatorios_inesperado.jpg`).

## 8. Anuncios — PASA (la QA no los muestra por diseño)

- Código: `src/lib/ads.ts`, con `adsAllowedInThisApp()`, devuelve false para `com.marcosfeliz.comefeliz.qa`. El plugin de AdMob está en `QA_UNSAFE_PLUGINS` (`app.config.ts`).
- `logcat -d | grep -iE "Ads|admob"`: 34 líneas (`logs/logcat_ads_todos.txt`). De la app QA (pid 4683) solo hay 4 avisos `ViewManagerPropertyUpdater` del SDK enlazado (`io.invertase.googlemobileads…`), sin inicio, peticiones ni carga de anuncios (`logs/logcat_ads_app_qa.txt`). El resto son de otros procesos (gms, launcher, binder).
- `dumpsys package com.marcosfeliz.comefeliz.qa | grep -i ADSERVICES` solo da `android.ext.adservices`, que es la biblioteca compartida y no un permiso. No aparecen TOPICS, ATTRIBUTION ni AD_ID (`logs/dumpsys_package_qa.txt`).
- No verificado: que los anuncios carguen en la app de producción, porque ese paquete no se tocó.

## Archivos
- `capturas/`: 61 JPG de ≤540 px de ancho. Las hojas de varias zonas están en `mapa_*`, `zoom_*` y `destello_*`.
- `logs/`: volcados `ui_*.xml`, listas por zona `*_listas.txt`, medidas de destellos `*_destellos.txt`, logcat y dumpsys.
- `tools/`: scripts usados (`zonas.py`, `zoomtap.py`, `zoom.py`, `flash2.py`, `tapdesc.py`, `cap.sh`, `ui.sh`).
