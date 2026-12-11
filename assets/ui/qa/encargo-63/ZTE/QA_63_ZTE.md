# QA encargo 63: ZTE Z2473 (Android 15, arm64, 720×1600), candidata 24 (5d05eb1b)

**Resultado: PASA en arm64.** No hay bloqueos, «Algo salió mal» ni cabezas cortadas. Se confirman en el teléfono 3 hallazgos de contenido del emulador. Uno se descarta: en press-plano-mancuernas no se corta la cabeza.

## Instalación
- `install -r` de `qa-c24.apk` (SHA-256 f9646c31…3bda, ya verificado): Success. `dumpsys package`: versionName 1.0.0, versionCode 1, lastUpdateTime 2026-12-10 21:52:50.
- No salió la bienvenida porque el perfil ya existía. No se creó otro.

## Biblioteca de ejercicios
- Muestra «142 ejercicios». Se recorrió entera en 24 capturas (`capturas/01_biblioteca_00…23.jpg`). Las 142 fichas «Abrir ficha de …» se vieron en la lista (`logs/biblioteca_nombres_vistos.txt`).
- **Miniaturas: todas cargan y ninguna tiene la cabeza cortada** a este tamaño de pantalla.
- **«Miniaturas vacías al abrir la biblioteca» (emulador): NO se reproduce en el ZTE.** Se probó con el enlace en frío (force-stop): `am start -W` tarda 8,1 s y la pantalla sigue en blanco unos 2 s más. Cuando aparece la lista, las miniaturas ya están (`01b_biblioteca_frio_t1/t4`). Al entrar en caliente también estaban (`01_biblioteca_00`).

## Fichas (ES): 10 nuevos y 3 reemplazados
Capturas `02_es_NN_<id>_a/b/c.jpg` y texto en `logs/det_es.txt`. En las 13 fichas: sin «Algo salió mal», sin textos sin traducir, sin texto cortado, y con las fotos de Inicio y Final visibles.

| id | Resultado en el ZTE |
|---|---|
| flexiones-rodillas-apoyadas | **CONFIRMADO:** la foto 16:9 se ve pequeña y con fondo vacío en la tarjeta. Se ve entera, sin cortes. |
| sentadilla-hack-smith | Bien. Fotos completas, con la cabeza. |
| dominada-frontal-supina | Bien en pantalla. El id dice «supina», pero la foto y el paso 1 («palmas hacia delante») son agarre prono. Nombre y texto coinciden entre sí; solo el id engaña. |
| press-plano-mancuernas | **DESCARTADO:** ampliando la foto de Inicio, la cabeza se ve completa. En la de Final, las mancuernas quedan pegadas al borde de arriba, sin cortarse. |
| curl-predicador-inverso-barra | **CONFIRMADO:** foto horizontal pequeña en la tarjeta 4:5. |
| elevacion-gluteo-isquiotibial-disco | **CONFIRMADO:** foto horizontal pequeña. |
| prensa-pantorrillas-acostado | **CONFIRMADO:** foto horizontal pequeña. |
| press-arnold | Bien. |
| duck-hack-maquina | Bien. |
| fondos-paralelas-no-asistidos | Bien. |
| cf-sw15-cable-curl (reemplazado) | Bien. |
| cf-sw15-concentration-curl (reemplazado) | **CONFIRMADO:** foto horizontal pequeña. |
| extension-de-cadera-en-maquina (reemplazado) | **CONFIRMADO:** hay una 3ª tarjeta grande con video y «Ver la demostración». **Nuevo:** la mujer del video (ropa gris/negra) no es la de las fotos nuevas (top verde). Parece que el video viejo se quedó junto a fotos nuevas. |

- **Respiración genérica: CONFIRMADO en las 13.** Dice «Todavía no hay una pauta específica para este ejercicio.» En EN: «There is no exercise-specific breathing cue yet.»
- 13 fotos horizontales pequeñas: se vieron 5 en el ZTE y las 5 coinciden con el emulador. Es diseño o contenido, no depende del teléfono.

## Fichas (EN), luego vuelta a ES
Se revisaron en inglés flexiones-rodillas-apoyadas, press-plano-mancuernas, dominada-frontal-supina, cf-sw15-concentration-curl y extension-de-cadera-en-maquina (`02_en_*`, `logs/det_en.txt`). Todo sale en inglés («Knee push-ups», «Flat dumbbell press», «Front pull-up», «Dumbbell concentration curl», Tips/Breathing), sin acentos españoles sueltos ni errores. Después se volvió a poner Español.

## Prueba rápida (`capturas/05_humo_*`, `logs/humo.txt`)
Todas pasan y ninguna muestra «Algo salió mal»:
- Hoy
- Registrar comida
- Búsqueda «arroz»: salen Arroz blanco (con aceite), Arroz blanco hervido, Arroz con pollo y Arroz con leche
- Mis rutinas (vacía)
- Retos y planes, y la ficha «Reto de 28 días»
- Ajustes y Preferencias

## Estado final
- Tema **Claro**. Al empezar estaba en «Sistema», que con el teléfono en modo claro también se veía claro.
- Letra Normal y font_scale 1.0.
- Idioma **Español**. Al empezar estaba en «Del teléfono».
- La QA queda en primer plano.

## Revisión de código (hecha antes, sin el teléfono)
- APK `qa-c24.apk`: SHA-256 f9646c31…3bda, coincide.
- Diff 6c51f042..5d05eb1b: 165 archivos añadidos y 21 modificados. Hay 53 tríos de fotos en `assets/exercises/dot-2026-12/` (inicio, final y miniatura de 256×256).
- 3 reemplazos: `cf-sw15-cable-curl`, `cf-sw15-concentration-curl` y `extension-de-cadera-en-maquina`.
- 50 nuevos con ficha ES/EN en `src/data/own-exercises-extra.json`. La lista está en `logs/fichas_nuevas.txt`.
- Notas del LEEME: `flexiones-rodillas-apoyadas` es 16:9 y su miniatura cuadrada pierde las piernas (la hoja muestra la foto entera). En `sentadilla-hack-smith`, la foto mala ya estaba reconocida. En `dominada-frontal-supina`, el agarre parece prono.
