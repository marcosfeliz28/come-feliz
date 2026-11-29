# Revisión de peso · 29 nov 2026

Rama `wt4/peso` (desde `claude/expo-calorie-counter-app-8ltevm`, a74a471). Medición con `npx expo export --platform web --clear`. Es el export web, no el APK/IPA: sirve para comparar, no como tamaño final de tienda.

## 1. Mediciones

| Build | JS principal | JS total (entry + index + worker) | `assets/` exportados | Archivos | Imágenes (png/jpg/webp) | Videos mp4 |
|---|---|---|---|---|---|---|
| Tienda (`NODE_ENV=production`, RepDB sustituido por `metro.store-stubs.js`) | 6,6 MB | 6,76 MB | 74,2 MB | 774 | 50,2 MB (748) | 0 |
| Vista previa (`EXPO_PUBLIC_PLANS_PREVIEW=1`) | 7,9 MB | 8,06 MB | 123,8 MB | 1995 | 70,1 MB (1917) | 29,6 MB (122) |

Total del export: tienda 81,0 MB; vista previa 131,9 MB. La tienda se ahorra 49,8 MB frente a la vista previa (videos, láminas RepDB, 1,3 MB de JS).

Otros pesos fijos en ambos builds: `generic-foods.db` 11,0 MB, atlas HTML 5,9 MB, fuentes 6,5 MB, wasm 0,6 MB.

Dato clave: las 748 imágenes de tienda son sobre todo `assets/food-photos/webp` (fotos de comida, ~37 MB en origen). Cada una pesa 300-390 KB como máximo.

`assets/ui/qa/**` (193 MB en disco) **no entra en ningún bundle**: ninguna ruta `assets/ui/qa` aparece en el export, y en `src/` solo se menciona en comentarios. No se tocó. Del resto de `assets/ui`, solo `assets/ui/fotos/*.webp` se empaqueta.

## 2. Los 40 activos más pesados (imágenes y videos)

En vista previa los 40 primeros son videos de `assets/come-feliz/exercises/videos/`; ninguno llega a la tienda (columna «Tienda»: no). Se empaquetan 122 videos, 29,6 MB.

| # | KB | Ruta | Tienda |
|---|---|---|---|
| 1 | 932 | come-feliz/exercises/videos/09-caminata-mujer.mp4 | no |
| 2 | 925 | .../03-zancada-mujer.mp4 | no |
| 3 | 913 | .../15-caminata-lateral-banda-mujer.mp4 | no |
| 4 | 899 | .../09-caminata-marcos.mp4 | no |
| 5 | 795 | .../02-puente-gluteos-marcos.mp4 | no |
| 6 | 775 | .../08-saltos-tijera-marcos.mp4 | no |
| 7 | 752 | .../03-zancada-marcos.mp4 | no |
| 8 | 751 | .../10-hip-thrust-marcos.mp4 | no |
| 9 | 724 | .../04-flexiones-mujer.mp4 | no |
| 10 | 712 | .../06-superman-marcos.mp4 | no |
| 11 | 696 | .../05-flexiones-rodillas-marcos.mp4 | no |
| 12 | 691 | .../12-patada-cuadrupedia-marcos.mp4 | no |
| 13 | 690 | .../05-flexiones-rodillas-mujer.mp4 | no |
| 14 | 689 | .../06-superman-mujer.mp4 | no |
| 15 | 655 | .../10-hip-thrust-mujer.mp4 | no |
| 16 | 647 | .../02-puente-gluteos-mujer.mp4 | no |
| 17 | 639 | .../19-peso-muerto-rumano-marcos.mp4 | no |
| 18 | 635 | .../46-plancha-lateral-rodillas-marcos.mp4 | no |
| 19 | 629 | .../04-flexiones-marcos.mp4 | no |
| 20 | 628 | .../01-sentadilla-marcos.mp4 | no |
| 21 | 603 | .../46-plancha-lateral-rodillas-mujer.mp4 | no |
| 22 | 590 | .../01-sentadilla-mujer.mp4 | no |
| 23 | 569 | .../08-saltos-tijera-mujer.mp4 | no |
| 24 | 551 | .../19-peso-muerto-rumano-mujer.mp4 | no |
| 25 | 545 | .../18-zancada-atras-marcos.mp4 | no |
| 26 | 544 | .../12-patada-cuadrupedia-mujer.mp4 | no |
| 27 | 488 | .../35-apertura-inversa-banco-mujer.mp4 | no |
| 28 | 488 | .../18-zancada-atras-mujer.mp4 | no |
| 29 | 458 | .../07-plancha-mujer.mp4 | no |
| 30 | 454 | .../36-curl-biceps-sentado-marcos.mp4 | no |
| 31 | 454 | .../22-sentadilla-goblet-marcos.mp4 | no |
| 32 | 445 | .../25-press-pecho-mancuernas-mujer.mp4 | no |
| 33 | 444 | .../25-press-pecho-mancuernas-marcos.mp4 | no |
| 34 | 436 | .../35-apertura-inversa-banco-marcos.mp4 | no |
| 35 | 436 | .../41-flexiones-pared-marcos.mp4 | no |
| 36 | 430 | .../15-caminata-lateral-banda-marcos.mp4 | no |
| 37 | 424 | .../28-remo-unilateral-banco-marcos.mp4 | no |
| 38 | 419 | .../36-curl-biceps-sentado-mujer.mp4 | no |
| 39 | 419 | .../37-elevacion-lateral-mujer.mp4 | no |
| 40 | 418 | .../07-plancha-marcos.mp4 | no |

Imágenes más pesadas que sí van en la tienda (todas `assets/food-photos/webp/`, fotos de comida aceptadas): do-casabe 393 KB, do-pescado-frito 340, dr-refresco-cola 337, carne 333, do-arroz-con-leche 311, b-carne-molida-80-20 310, la-pozole 309, do-majarete 306, do-mondongo 303, do-asopao-pollo 302, tostones 302, la-gallo-pinto 300.

Otros pesos grandes (no imagen): `generic-foods.db` 10,8 MB, atlas HTML 5,7 MB, MaterialCommunityIcons.ttf 1,3 MB, SourceSerif4-Variable.ttf 1,2 MB, wa-sqlite.wasm 0,6 MB.

## 3. Duplicados y sin uso

**Duplicados dentro del bundle** (mismo SHA-256, rutas distintas), solo vista previa: 32 grupos, 488 KB desperdiciados. Son las láminas RepDB de `assets/exercises/` (p. ej. `bench-press-peak` = `paused-bench-press-peak` = `spoto-press-peak`; `standing-calf-raise-*` = `machine-calf-raise-*`). En la tienda: 6 grupos, 25 KB.
No se tocaron: deduplicar exige cambiar los `require` en `exerciseImages.ts` (código) o retocar las láminas (diseño).

**Duplicados en el repositorio** (SHA-256): 532 grupos, unos 122 MB, casi todos en `assets/ui/` (aprobados, candidatas, tipo-nav-v2, sesion-2, historial de QA). Es arte aprobado o evidencia de QA con hash registrado, y no se empaqueta; no se tocó. También `assets/splash-icon.png`, `android-icon-foreground.png`, `android-icon-background.png`, `android-icon-monochrome.png` y `ui/h1/*`: referencias de `app.config.ts` e idénticas al arte aprobado.

**Sin uso (fuera de `assets/ui`, no empaquetado):** 298 archivos, 46,1 MB. De ellos:
- `assets/fonts/Inter-{Regular,Medium,SemiBold,Bold}.ttf` (1,34 MB): ninguna referencia en `src/`, `app.config.ts`, plugins, scripts ni pruebas; la tipografía vigente es IBM Plex Sans, Source Serif 4 y DM Serif. **Eliminados**, junto con `assets/fonts/OFL.txt`, que solo cubría Inter. Siguen en el historial de git.
- 70 videos `come-feliz/exercises/videos/*.mp4` (36,7 MB) y 62 posters `.jpg` (1,6 MB), ejercicios 11, 13, 14, 16, 17, 20, 21, 23, 24, 26, 29, 30, 32-34, 38-45, 47, 50-61 sin referencia en `src/`. Son contenido aprobado (posters protegidos, videos de Marcos): **no se tocaron**; ver propuestas.
- `assets/zones/{arms,back,chest,core,glutes,legs}.webp` (180 KB): `ZoneCards.tsx` usa solo las `@384`. Son los maestros de las miniaturas y la sala los cita; se dejan.
- `assets/store/feature-graphic.png` y `icon-512.png`: gráficos de Google Play (referenciados en `docs/PUBLICAR.md`), no se empaquetan; se dejan.
- Los íconos `assets/icon.png`, `splash-icon*.png`, `android-icon-*.png`: los usa `app.config.ts` (nativo).

## 4. Qué se cambió

- Eliminados `assets/fonts/Inter-Bold.ttf`, `Inter-Medium.ttf`, `Inter-Regular.ttf`, `Inter-SemiBold.ttf` y `assets/fonts/OFL.txt`: **−1,34 MB en el repositorio, 0 B en el bundle** (no estaban empaquetados).
- Optimización PNG sin pérdida: no aplicada. `oxipng` y `zopflipng` no están instalados, y los únicos PNG fuera de `assets/ui` son íconos de app, gráficos de tienda e íconos de «registrar» (arte aprobado o idéntico al aprobado), que no se reescriben.
- Sin cambios en `assets/ui/**`, `assets/icons/registrar`, `own-exercises/thumbs`, posters, `food-photos` ni código.

## 5. Propuestas que necesitan a ChatGPT o a Marcos (no hechas)

1. **Fotos de comida** (`food-photos/webp`, 37 MB, 748 en el bundle de tienda): una exportación webp más ligera (calidad ~70-75, máximo 800 px) podría ahorrar unos 15-20 MB del bundle. Requiere aprobación visual de Marcos; son bytes aprobados.
2. **Videos de ejercicios** (122 mp4 empaquetados, 29,6 MB en vista previa; 70 más, 36,7 MB, sin referencia): decidir si los 70 sin referencia se integran, se archivan fuera del repo (Git LFS o almacenamiento) o se borran; y si los 122 se reexportan con menor tasa de bits (los más pesados rondan 0,9 MB). Decisión de Marcos y del estudio.
3. **`generic-foods.db` (10,8 MB) y atlas HTML (5,7 MB)**: revisar si se pueden podar columnas o servir bajo demanda. Decisión de producto.
4. **Láminas RepDB duplicadas** (488 KB en vista previa): un cambio de código apunta varias entradas a un mismo archivo; hay que comprobar que el dibujo sea realmente el mismo ejercicio.
5. **Copias aprobadas** en `assets/ui` (122 MB repetidos): mover candidatas ya aprobadas fuera de la rama o a LFS; afecta a la trazabilidad por hash, así que decide Marcos o ChatGPT.
6. **Íconos nativos** (4 PNG de ~1 MB, idénticos entre sí): confirmar si pueden reexportarse más ligeros o si basta con optimización sin pérdida cuando haya `oxipng`.
