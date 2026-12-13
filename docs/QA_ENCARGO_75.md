# QA encargo 75 — candidata 37 (68e8a644) en ZTE y OUKITEL
APK qa-c37.apk (SHA-256 b4c3aa56…), paquete com.marcosfeliz.comefeliz.qa. Bundle 37 verificado: SHA-256 d50154ee…, árbol 21765570…; bundle 36: SHA-256 787edbce…. Detalle en `docs/QA_ENCARGO_75.csv`; evidencia en `assets/ui/qa/qa-encargo-75/{zte,oukitel}/`.

| Punto | Resultado |
|---|---|
| 1 «Isquiotibiales» (mapa, Espalda) | **PASA** en ZTE (1,3, 2,0, «Muy grande») y OUKITEL (1,0, 1,3, 2,0, «Muy grande»): una sola línea, no se parte. |
| 2 Cabecera «Últimos 7 / 7 anteriores» (ZTE) | **PASA** a 1,3 y 2,0: no se parte ninguna palabra, solo salta de línea en espacios; «Diferencia» queda pequeña (~14 px) pero legible. |
| 3 Miniatura Elevación lateral con mancuernas | **PASA**: fondo gris claro liso, coincide con la pared gris de las fotos Inicio/Final. La que marcó el QA 74 era esa. |
| 4 Suplementos en frío (L1-15) | **FALLA**: sigue en ~9,1–10,1 s (c35: 9,5–10,6 s). Perfil solo lectura: el hilo JS (`mqt_v_js`) está al 85–98 % de CPU durante toda la espera → ejecución JS síncrona (montaje o datos de la pantalla). UI no bloqueada (p99 de fotograma 25 ms, jank 0,3–0,6 %, sin «Skipped frames»), sin GC relevante, sin red visible, PSS 228 MB. El build release no emite `ReactNativeJS`: ubicar la función exige un build con perfilado (Hermes). |
| 5a «Diferencia» en OUKITEL | **NO PROBADO**: solo hay una sesión guardada; no se crearon datos. |
| 5b Versión EN | **PASA** (ambos): fichas #5 «Decline dumbbell press», #6 «Incline dumbbell press» (en OUKITEL solo se revisó la de mancuernas), #48 «Barbell wrist extension» y miniatura «Dumbbell lateral raise», en inglés completo. En #48 las imágenes Start y End se ven casi idénticas (OUKITEL). `cmd locale set-app-locales` no cambia el idioma de esta app (la app guarda el suyo): se usó Ajustes → Preferencias → Idioma y se devolvió a Español. |
| 6 «Gestionar mis datos» | **NO PROBADO como se pedía**: esa pantalla NO muestra cifras de series ni de comidas (solo respaldo, restaurar, exportar y borrar; se miró sin pulsar nada). Como proxy de solo lectura: ZTE — Mis récords 0 series, Tu constancia 0 de 7 días, antes y después; OUKITEL — Mis récords 4 series en 1 día, antes y después. Sin cambios, pero el proxy cubre solo la semana actual. |

Incidencias: en el ZTE un toque al restaurar la letra volvió a caer en «Gestionar mis datos» (el diseño cambia con «Muy grande»); fueron solo toques y swipes, sin botones ni diálogos. En el OUKITEL había una pantalla de tutorial de TalkBack en primer plano al empezar, con el servicio apagado.
Restaurado en ambos: font_scale 1,0, letra Normal, TalkBack apagado, idioma Español. Tema: ZTE Claro, OUKITEL Sistema.
