# Reentrega de ronda 2 · evidencia de 19 puntos

Fecha: 2026-12-14. Fuente: `docs/web-comefeliz/CORRECCIONES-DOT-2.md` blob `02efa735e029b75116ff21a942de99ae7d814453`, plano blob `8f32adf06a10fefb5b492c007f9d09239604adc3` y confirmación directa de Marcos. Esta entrega no publica, integra, envía ni gasta.

## Ejecutado y comprobado

| # | Estado | Evidencia concreta |
|---:|---|---|
| 1 | EJECUTADO Y PROBADO | WC1: `21 días`/`21 days` y `Reto de 21 días`/`21-day challenge`; cuatro PNG muestran 21 días; JSON: `reto.duracion = 21 días`; cero `28`. |
| 2 | EJECUTADO Y PROBADO | WC4 usa «clip de la biblioteca (generado con IA, autorizado por Marcos)», solo dentro del teléfono; R09 imprescindible = Sí; cero bloqueos o decisión pendiente. |
| 3 | CORREGIDO Y PROBADO EN RONDA 3 | WC5 C05 = Sí y C07 = No con rechazo explícito si aparece una persona generada; las siete filas usan Sí/No. |
| 4 | EJECUTADO Y PROBADO | WC1 añade columna Estado. `PLANS.FOOD.BODY` y `.NOTICE` están marcados «propuesto, pendiente de Marcos» sin anteponer esa nota al texto publicable; el literal coincide con los PNG. |
| 5 | EJECUTADO Y PROBADO | `AREA.EXERCISE.METRIC` queda en `160+ ejercicios`/`160+ exercises`; el hueco vive en `AREA.EXERCISE.VIDEOS.GAP`. |
| 6 | CORREGIDO Y PROBADO EN RONDA 3 | Las copias de `assets/` y `docs/entregas-dot/` son idénticas y dicen «ficha o en `/support`»; cero «ficha o web». |
| 7 | CORREGIDO Y PROBADO EN RONDA 3 | Las dos copias del cruce son idénticas: 21 días y seis referencias `rama@commit:ruta`; cero «hasta decisión». |
| 8 | CORREGIDO Y PROBADO EN RONDA 3 | Roman variable oficial Adobe: 1.204.208 bytes, SHA-256 `14d360ee…`, blob Git `83a2dd1f…`; render 400/600 resuelve binarios estáticos oficiales. IBM Plex también coincide con manifiesto. |
| 9 | CORREGIDO Y PROBADO EN RONDA 3 | `verify.js` genera en temporal sin sobrescribir, compara cuatro SHA y valida peso/estilo. Falla con PNG cambiado, Source Serif ausente o truncada. |
| 10 | EJECUTADO Y PROBADO | Velo generado con opacidad 0,70 y barra con radio 28; visibles en los cuatro PNG. |
| 11 | CORREGIDO Y PROBADO EN RONDA 3 | Hueco y velo se distinguen: tercio superior en 390 y bloque derecho en 1440; README lo anota. **Foto no ejecutada:** no existe fuente autorizada. |
| 12 | CORREGIDO Y PROBADO EN RONDA 3 | Teléfono de cuatro pasos visible; ▶ no pisa barras, CTA queda dentro del paso 4 y escritorio separa 84 px las columnas de texto y teléfono. |
| 13 | EJECUTADO Y PROBADO | Tarjeta noche del Plan con coach con selector, precio/consulta y botón; otros cuatro planes en carta; body, notice y compra junto a alimentación en ambos anchos. |
| 14 | EJECUTADO Y PROBADO | Precios semanales visibles en 390/1440, marca ≥14 px, rótulo «material real pendiente» y JSON con 4/8/12 semanas. |
| 15 | CORREGIDO Y PROBADO EN RONDA 3 | Inspección 4/4 por zonas: badges, alimentación, selector, menú y formulario corregidos; pruebas geométricas dan 28 px en alimentación, 28 px en menú y 84 px entre columnas. |
| 16 | EJECUTADO Y PROBADO | Bento con anchos/altos distintos; zona de menú 48×48; ícono CF visible en Descarga, móvil y escritorio. |
| 17 | CORREGIDO Y PROBADO EN RONDA 3 | Formulario 1440 dibuja casillas con rectángulos. ▶, − y × se dibujan como trazados; cero glifos rotos. Los 174 literales siguen cubiertos. |
| 18 | EJECUTADO Y PROBADO | Píldora activa = crema sobre noche. Terracota relleno se limita a Ver planes, Escríbenos, Pedir por WhatsApp y Preparar mensaje. |
| 19 | CORREGIDO EN RONDA 3; SHA SE REGISTRA DESPUÉS | Se eliminan afirmaciones históricas falsas y la fila 32 suelta. El SHA principal de ronda 3 se añadirá una sola vez después del commit. |

## No ejecutado o no probado

- Foto autorizada del hero: **NO EJECUTADA**, porque no se entregó una fuente legítima. El hueco no pretende ser una foto.
- Capturas de producción WC5, rutas reales, AAB/IPA, tiendas y enlaces públicos: **NO PROBADOS**; permanecen como inventario o huecos de verificación.
- WhatsApp, compras, chat, insignias y precios publicados: **NO ACTIVADOS**. WC3 sigue siendo borrador de referencia.

## Pruebas reproducibles

- `npm ci`: PASS en copia limpia.
- `node verify.js`: PASS sin ImageMagick y sin sobrescribir PNG versionados.
- Resolución: Source Serif 4 400 = Regular y 600 = SemiBold; IBM Plex Sans 400/500/600 = Regular/Medium/SemiBold.
- Pruebas negativas: PNG cambiado, Source Serif ausente y Source Serif truncada salen con error.
- PNG versionado = PNG regenerado: PASS 4/4 local; se repite desde remoto tras entregar.
- Inspección visual: PASS 4/4 con el límite de la foto indicado arriba.

## SHA-256

- `lanzamiento-390.png`: `85bdcc62d95f2957c97e4e617919b2a429af4211a02d0b835854d142554ed50c`
- `lanzamiento-1440.png`: `63c0eeb01046a2523f3305f6e5935a4c2552c80a76c53aea8299a246641f8e35`
- `confirmado-390.png`: `5ed5131274c75e7abacc30c426b788fc554664de3e8384b36ca9e84ae78a44f4`
- `confirmado-1440.png`: `0e91cdcc6ea020c9c40bd4d29cf17d1ba0fa9a74cf59215d441e9ca32c723e63`
- `hero-titular-serif-A.png`: `87dac9f70656556e20094b33dd1b7ef886b6d5430b408111b57902f2eed57e13`
- `hero-titular-serif-B.png`: `1b0dd081f3c803690b0f34376e51c8d4fb8959259de628e9d9b41551a63c7cab`
- `hero-cuerpo-plex-A.png`: `2b007b76ff96ba3c65745375a5b6dbabaa96630fc7ea1adf48af4fd0b5a8c964`
- `hero-cuerpo-plex-B.png`: `6ae6a3b0184be8593daeb59e4d5ec9fccbe2dd92111ba5ba8c16f3391a20dcc4`
