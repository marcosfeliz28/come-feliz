# Reentrega de ronda 2 · evidencia de 19 puntos

Fecha: 2026-12-14. Fuente: `docs/web-comefeliz/CORRECCIONES-DOT-2.md` blob `02efa735e029b75116ff21a942de99ae7d814453`, plano blob `8f32adf06a10fefb5b492c007f9d09239604adc3` y confirmación directa de Marcos. Esta entrega no publica, integra, envía ni gasta.

## Ejecutado y comprobado

| # | Estado | Evidencia concreta |
|---:|---|---|
| 1 | EJECUTADO Y PROBADO | WC1: `21 días`/`21 days` y `Reto de 21 días`/`21-day challenge`; cuatro PNG muestran 21 días; JSON: `reto.duracion = 21 días`; cero `28`. |
| 2 | EJECUTADO Y PROBADO | WC4 usa «clip de la biblioteca (generado con IA, autorizado por Marcos)», solo dentro del teléfono; R09 imprescindible = Sí; cero bloqueos o decisión pendiente. |
| 3 | EJECUTADO Y PROBADO | WC5 C05 = Sí y contiene el clip solo dentro del teléfono; nota C03/C05; cero «bloqueado» y cero «mientras Marcos no decida». |
| 4 | EJECUTADO Y PROBADO | WC1 añade columna Estado. `PLANS.FOOD.BODY` y `.NOTICE` están marcados «propuesto, pendiente de Marcos» sin anteponer esa nota al texto publicable; el literal coincide con los PNG. |
| 5 | EJECUTADO Y PROBADO | `AREA.EXERCISE.METRIC` queda en `160+ ejercicios`/`160+ exercises`; el hueco vive en `AREA.EXERCISE.VIDEOS.GAP`. |
| 6 | EJECUTADO Y PROBADO | FAQ 1.0 dice «publicación en ficha o en `/support`»; cero «web» sin destino en esa nota. |
| 7 | EJECUTADO Y PROBADO | Cruce actualizado a 21 días y seis referencias `rama@commit:ruta`; cada commit se abrió y devolvió el blob exacto citado. |
| 8 | EJECUTADO Y PROBADO | `package.json`/`package-lock.json` fijan Sharp 0.35.6; `fonts.conf` registra los TTF del repo. Procesos nuevos resuelven Source Serif 4 400/600 e IBM Plex Sans 400/500/600 al TTF versionado correspondiente. |
| 9 | EJECUTADO Y PROBADO | `verify.js` no usa ImageMagick. Cambia una familia por vez, compara píxeles decodificados de recortes del PNG real y guarda A/B; el recorte no objetivo queda idéntico. Falla por separado si falta cualquiera de los TTF. |
| 10 | EJECUTADO Y PROBADO | Velo generado con opacidad 0,70 y barra con radio 28; visibles en los cuatro PNG. |
| 11 | EJECUTADO EN EL ALCANCE AUTORIZADO | Hueco neutro de foto a sangre y velo visibles; anotación solo en `<metadata>`. **Foto no ejecutada:** no existe fuente autorizada y no se inventó ni sustituyó. |
| 12 | EJECUTADO Y PROBADO | Teléfono de cuatro pasos visible en los cuatro PNG; clip representado solo en la segunda pantalla; «Ver planes» dentro del paso 4; sin tapar texto. |
| 13 | EJECUTADO Y PROBADO | Tarjeta noche del Plan con coach con selector, precio/consulta y botón; otros cuatro planes en carta; body, notice y compra junto a alimentación en ambos anchos. |
| 14 | EJECUTADO Y PROBADO | Precios semanales visibles en 390/1440, marca ≥14 px, rótulo «material real pendiente» y JSON con 4/8/12 semanas. |
| 15 | EJECUTADO Y PROBADO | Inspección visual final 4/4: hero 390 dentro de 20–370; cuerpos/títulos dentro de tarjetas; títulos 1440 dentro de 72–1368. No se retiró ningún elemento para esconder un solape. |
| 16 | EJECUTADO Y PROBADO | Bento con anchos/altos distintos; zona de menú 48×48; ícono CF visible en Descarga, móvil y escritorio. |
| 17 | EJECUTADO Y PROBADO | Formulario usa `FORM.TITLE`; no quedan «Formulario» ni «Preguntas frecuentes»; folios llevan nombre; FAQ primera abierta; intereses incluyen aviso. WC1 suma 174 claves verificadas e incluye rótulos, líneas partidas, menú, badges y footer visibles. |
| 18 | EJECUTADO Y PROBADO | Píldora activa = crema sobre noche. Terracota relleno se limita a Ver planes, Escríbenos, Pedir por WhatsApp y Preparar mensaje. |
| 19 | EJECUTADO; SHA SE REGISTRA DESPUÉS | Matriz de ronda 1 corrige 1, 10, 13, 14, 16 y 32. Seguimiento separa ejecución y límites. El SHA principal se añade en un único commit posterior para evitar auto-referencia. |

## No ejecutado o no probado

- Foto autorizada del hero: **NO EJECUTADA**, porque no se entregó una fuente legítima. El hueco no pretende ser una foto.
- Capturas de producción WC5, rutas reales, AAB/IPA, tiendas y enlaces públicos: **NO PROBADOS**; permanecen como inventario o huecos de verificación.
- WhatsApp, compras, chat, insignias y precios publicados: **NO ACTIVADOS**. WC3 sigue siendo borrador de referencia.

## Pruebas reproducibles

- `npm ci`: PASS en copia limpia.
- `node verify.js`: PASS sin ImageMagick.
- Diferencia A/B del PNG real: 16,408 % en el titular al sustituir Source Serif 4 y 16,080 % en el cuerpo al sustituir IBM Plex Sans; controles cruzados = 0 %.
- Resolución en procesos nuevos: Source Serif 4 400/600 → `fonts/SourceSerif4-Variable.ttf`; IBM Plex Sans 400/500/600 → `fonts/IBMPlexSans-Variable.ttf`.
- Prueba negativa: retirar Source Serif 4 falla; retirar IBM Plex Sans falla.
- PNG versionado = PNG de copia limpia: PASS 4/4 por comparación byte a byte.
- Inspección visual: PASS 4/4 con el límite de la foto indicado arriba.

## SHA-256

- `lanzamiento-390.png`: `aedb6ac86309f55d63f6ee517150e14c0115f0499960977e379f824c6c7623a1`
- `lanzamiento-1440.png`: `e91a86da89f0e594aaf6e7d9cc08547dc0f5e427cf0b0399177ce1b0a002d7a8`
- `confirmado-390.png`: `cfe6d9ece667a5f5bdc97a31ec05053799152be496572ab7db0fdc504222bb42`
- `confirmado-1440.png`: `1f5504bc742812c8fd4da4c71f2a46103765361da6b48d2f6b567000d8b8cde0`
- `hero-titular-serif-A.png`: `3787af9281008812bf8483a207d33a344f2e49638a9f86605ad8100b20f2c2e9`
- `hero-titular-serif-B.png`: `1b0dd081f3c803690b0f34376e51c8d4fb8959259de628e9d9b41551a63c7cab`
- `hero-cuerpo-plex-A.png`: `2b007b76ff96ba3c65745375a5b6dbabaa96630fc7ea1adf48af4fd0b5a8c964`
- `hero-cuerpo-plex-B.png`: `cb1f2c23ac344cd18321ac10747fcdc56ffef0a353c84e70c0e389f3082da7e9`
