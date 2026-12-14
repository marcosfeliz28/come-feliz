# Reentrega ronda 3 · evidencia de 11 puntos

Fecha: 2026-12-14. Fuente: `docs/web-comefeliz/CORRECCIONES-DOT-3.md` blob `0d2f827a03b6431177a203be4bc60054ee992de0`. Alcance: borradores; nada publicado, integrado, enviado ni comprado.

| # | Estado | Evidencia |
|---:|---|---|
| 1 | EJECUTADO Y PROBADO | Roman variable oficial Adobe 4.005R íntegro: 1.204.208 bytes, SHA-256 `14d360ee…`, blob Git `83a2dd1f…`; límites SFNT válidos. El render resuelve los TTF estáticos oficiales 400/600 (`964a2bf8…`/`151e9a9d…`) para evitar selección óptica no determinista. |
| 2 | EJECUTADO Y PROBADO | `verify.js` genera en temporal, no escribe los PNG versionados, compara los cuatro SHA y exige familia, estilo y peso. Sin ImageMagick. |
| 3 | EJECUTADO Y PROBADO | Badges de confirmado-1440 bajan de `y+130` a `y+200`; inspección visual: no tocan «bolsillo.». |
| 4 | EJECUTADO Y PROBADO | En 390 el body de alimentación empieza 28 px después del botón; compra queda más de 24 px bajo el aviso. |
| 5 | EJECUTADO Y PROBADO | Selector móvil usa línea base 280 en 4/8/12; Contacto deja 28 px efectivos bajo el botón. |
| 6 | EJECUTADO Y PROBADO | Teléfono recalcula cuatro tarjetas: ▶ separado de barras, CTA dentro del paso 4; escritorio deja 84 px entre tarjetas y teléfono. |
| 7 | EJECUTADO Y PROBADO | Hero: hueco claro visible en tercio superior móvil y lado derecho escritorio; velo bajo texto. Contraste de zonas: 182,45 y 146,74. README documenta el hueco. |
| 8 | EJECUTADO Y PROBADO | Casillas 1440 son rectángulos; ▶, − y × son trazados. El verificador exige cero glifos de interfaz en el código. |
| 9 | EJECUTADO Y PROBADO | FAQ y cruce de `docs/entregas-dot/` quedan byte a byte iguales a sus copias vigentes en `assets/`; cero «ficha o web» y «hasta decisión». |
| 10 | EJECUTADO Y PROBADO | WC5 C07 = No y ordena rechazar la captura si aparece una persona generada; 7/7 filas usan Sí/No. |
| 11 | EJECUTADO Y PROBADO | Matrices corrigen las afirmaciones falsas; seguimiento elimina la fila 32 suelta y registra el SHA principal en un único commit posterior. |

## Pruebas ejecutadas antes del envío

- `npm run generate && node verify.js`: PASS.
- Prueba negativa PNG cambiado: exit 1, identifica `lanzamiento-390.png`.
- Prueba negativa fuente ausente: exit 1, «Falta fuente versionada».
- Prueba negativa fuente truncada a 786.444 bytes: exit 1, esperaba 1.204.208.
- Resolución independiente: Source Serif 4 400 = `SourceSerif4-Regular.ttf`, 600 = `SourceSerif4-Semibold.ttf`; IBM Plex Sans 400/500/600 = Regular/Medium/SemiBold.
- Control por familia sobre recortes de `lanzamiento-390.png`: titular serif 12,343 %, cuerpo sans 14,518 %, controles cruzados 0 %; A/B guardados en `maquetas/controles/`.

## Inspección visual real

- `lanzamiento-390.png`: hero/hueco, teléfono, método, planes, descarga, FAQ, formulario, menú y footer; sin solapes observados.
- `lanzamiento-1440.png`: hero sobre velo, columnas de Áreas, teléfono, bento, planes, descarga, FAQ, formulario y footer; sin solapes observados.
- `confirmado-390.png`: banda de borrador, teléfono, caso, precios, alimentación, badges, casillas, menú y footer; sin solapes observados.
- `confirmado-1440.png`: banda, hero, teléfono, caso, precios, badges bajados, casillas dibujadas y footer; sin solapes observados.

## SHA-256 locales previos al envío

- Source Serif 4 Roman variable: `14d360ee1b76655da9276628b229e11671bc1f5d1083636144db6677d452cf55`
- Source Serif 4 Regular: `e5a4ee6a3d87bb9024796be390c6771e2a0eb1883dae25effaf57ca01668e24b`
- Source Serif 4 Semibold: `36db62940cb5728b12b1802476dc7fcf4c6c519a7bdd476ba23a4e555fc4655f`
- `lanzamiento-390.png`: `85bdcc62d95f2957c97e4e617919b2a429af4211a02d0b835854d142554ed50c`
- `lanzamiento-1440.png`: `63c0eeb01046a2523f3305f6e5935a4c2552c80a76c53aea8299a246641f8e35`
- `confirmado-390.png`: `5ed5131274c75e7abacc30c426b788fc554664de3e8384b36ca9e84ae78a44f4`
- `confirmado-1440.png`: `0e91cdcc6ea020c9c40bd4d29cf17d1ba0fa9a74cf59215d441e9ca32c723e63`

La aceptación final se completa solo después de descargar de nuevo estos archivos desde el remoto, comprobar el blob íntegro de la fuente y repetir `npm ci`, generación, verificación y pruebas negativas.
