# Procedencia de las fuentes web

| Archivo | Origen | Versión | Ejes que se conservan | Peso |
|---|---|---|---|---:|
| `cf-serif-latin.woff2` | `assets/fonts/SourceSerif4-Variable.ttf` (Adobe, Source Serif 4) | 4.004 | wght 400–600, opsz 8–60 | 69 132 B |
| `cf-serif-italic-latin.woff2` | paquete npm `@fontsource-variable/source-serif-4@5.3.2`, archivo `source-serif-4-latin-opsz-italic.woff2` (GitHub de Adobe bloqueado desde la sesión) | 4.004 | estática: wght 400, opsz 60 | 16 060 B |
| `cf-sans-latin.woff2` | `assets/fonts/IBMPlexSans-Variable.ttf` (IBM Plex Sans) | la del repositorio | wght 400–600, wdth fijo en 100 | 27 448 B |
| **Total** | | | | **112 640 B (110,0 KiB)**, objetivo 150 KB |

Medido con `ls -l` sobre los tres `.woff2` el 14-dic-2026. La cursiva variable completa (wght 400–600, opsz 8–60) pesaba 72 428 B y llevaba el total a 169 KB, por encima del objetivo; como la cursiva solo se usa en la palabra de énfasis de los titulares (peso 400, tamaño óptico 60), se fijó en ese punto.

## Orden de recorte (fontTools 4.x, en un entorno aparte; no es dependencia de la web)
1. `fonttools varLib.instancer` para limitar ejes (los valores de la tabla).
2. `pyftsubset` con los Unicode `U+0000-00FF, U+0131, U+0152-0153, U+02C6, U+02DA, U+02DC, U+2013-2014, U+2018-201A, U+201C-201E, U+2022, U+2026, U+20AC, U+2122, U+2190-2193`, rasgos `kern, liga, tnum, lnum, onum` (sans: `kern, liga, tnum`), salida `woff2`.
3. Renombrado de la familia dentro del archivo (ver abajo).

## Nombre reservado
- Source Serif 4: su tabla `name` (copyright) dice «with Reserved Font Name ‘Source’».
- IBM Plex Sans: su `OFL-IBMPlexSans.txt` dice «Reserved Font Name "Plex"».

Un subconjunto es una «versión modificada» según la OFL 1.1 (cláusula 3), y una versión modificada no puede llevar el nombre reservado. Por eso los tres archivos se renombraron por dentro a **CF Serif** y **CF Sans**, y el CSS usa esos nombres. Se dejaron intactos el copyright, la marca y la licencia. Las licencias completas están en `OFL-SourceSerif4.txt` y `OFL-IBMPlexSans.txt`.
