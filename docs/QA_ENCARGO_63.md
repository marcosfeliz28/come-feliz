# QA encargo 63: candidata-24 (fotos de Dot y 50 fichas nuevas)

- Bundle `candidata-24-5d05eb1b.bundle`: SHA-256 621351af…d52e, coincide con el LEEME. HEAD 5d05eb1b, sobre la c23 (6c51f042). 186 archivos, +5540/−66.
- APK QA: 269 571 797 bytes, SHA-256 f9646c31fe1e62c6394cff2b511e14c98be66ee30f3bfcad15243658516d3bda, ABIs arm64-v8a, armeabi-v7a y x86_64. BUILD SUCCESSFUL (20 min 28 s).

## Emulador (x86_64): `assets/ui/qa/encargo-63/E/`

Los 53 detalles (50 nuevos + 3 reemplazados) en ES y EN y la biblioteca completa (142 ejercicios).

1. Visual: 13 ejercicios con fotos horizontales (1280×853 o 1280×720) se ven pequeñas y con hueco en la tarjeta 4:5; entre ellos `flexiones-rodillas-apoyadas` (16:9), `prensa-pantorrillas-acostado` y `cf-sw15-concentration-curl`.
2. Contenido: «Respiración» muestra el mismo texto genérico («Todavía no hay una pauta…») en los 53.
3. Por confirmar: `extension-de-cadera-en-maquina` muestra una tercera tarjeta grande de video (SELECTION_VIDEO_IDS). ¿Es intencional?
4. Menor: `press-plano-mancuernas` tiene la cabeza muy cerca del borde superior en la foto de inicio. La biblioteca muestra miniaturas vacías un momento al abrir.
5. Avisos del propio LEEME: miniatura de `flexiones-rodillas-apoyadas` corta las piernas; `sentadilla-hack-smith` foto mala conocida; `dominada-frontal-supina` el agarre parece prono.
- Pasa: los 53 cargan con fotos de inicio/final, pasos, consejos y botones; sin «Algo salió mal», sin «No disponible», sin texto cortado ni sin traducir.

## ZTE (arm64): `assets/ui/qa/encargo-63/ZTE/`

1. NUEVO: `extension-de-cadera-en-maquina`: además de la 3ª tarjeta de video, la persona del video (gris y negro) no es la de las fotos nuevas (top verde). Parece que quedó el video viejo.
2. Confirmado: «Respiración» genérica; fotos horizontales pequeñas en la tarjeta (incluida `flexiones-rodillas-apoyadas`).
3. `dominada-frontal-supina`: foto y texto son de agarre prono («palmas hacia delante»); solo el id dice «supina».
4. Descartado en ZTE: cabeza de `press-plano-mancuernas` (se ve completa) y miniaturas vacías al abrir la biblioteca.
- Pasa: biblioteca entera (142), sin cabezas cortadas; 13 detalles ES y 5 EN; humo de Hoy, registrar comida, «arroz», Rutinas, Reto y Ajustes. Sin errores de ReactNativeJS ni AndroidRuntime en logcat.

## Encargo 64.3 y 64.4 (ZTE, candidata-24)

- «Compartir» ×5 (2 en frío, 3 en caliente) más 5 pulsaciones del botón: nunca salió «Algo salió mal». Sigue la barra vieja «Come Feliz».
- Visor de fotos con TalkBack activo: el árbol de accesibilidad solo tiene los 6 elementos del visor (fecha, «1 de 1», Cerrar, foto, Anterior, Siguiente); no expone la lista de debajo ni la barra de arriba. PASA. No se pudo grabar el recorrido de TalkBack: la pantalla bloquea capturas y TalkBack no acepta gestos por adb; si se quiere el recorrido de voz, hay que hacerlo a mano.
