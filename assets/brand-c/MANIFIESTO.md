# Logo C — paquete oficial de producción

## Estado

- Pieza: monograma **CF + tenedor**, opción C de Marca V3.
- Decisión: **APROBADO POR MARCOS** el 30 de noviembre de 2026.
- Alcance de esta entrega: archivos PNG transparentes y script reproducible.
- Integración: **no realizada**.
- Publicación: **no realizada**.
- Prueba en app/teléfono: **no realizada**.
- Coste externo de esta exportación: **0**.

## Fuente exacta

- Ruta de origen: `..\C-cf-tenedor.png`
- Dimensiones: 1024 × 1024 px.
- Formato: PNG `Format32bppArgb`.
- SHA-256: `92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021`.
- `C-cf-tenedor-1024.png` es una copia byte a byte de ese máster. No se extrajo de la lámina y no se regeneró.

## Archivos

| Archivo | Dimensiones | Bytes | Caja alfa > 10 | Márgenes L/R/T/B | Píxeles alfa en borde | SHA-256 |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| `C-cf-tenedor-1024.png` | 1024 × 1024 | 1,096,320 | 766 × 837 @ 110,99 | 110/148/99/88 | 0 | `92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021` |
| `C-cf-tenedor-512.png` | 512 × 512 | 280,972 | 383 × 419 @ 55,49 | 55/74/49/44 | 0 | `AE3A9E16DE7B2452288E6C72D69294039782691CA1E85B183985C12D5A93B003` |
| `C-cf-tenedor-256.png` | 256 × 256 | 74,109 | 192 × 210 @ 27,24 | 27/37/24/22 | 0 | `09FB02BA757ECDC9A973B974C4C7D89B0314E8070599FB36CD7B7B9BACD8AD7E` |
| `C-cf-tenedor-180.png` | 180 × 180 | 38,566 | 135 × 148 @ 19,17 | 19/26/17/15 | 0 | `28C13AC974A7B1A07CC0571DD9AD634C5D5A48D99E9C17348608E87E3174FE16` |
| `C-cf-tenedor-96.png` | 96 × 96 | 12,540 | 73 × 79 @ 10,9 | 10/13/9/8 | 0 | `EA5502229EB937BE7B14EF6457891B3B27FA27008208D8AFEE974163EFE3CD68` |
| `C-cf-tenedor-48.png` | 48 × 48 | 3,963 | 37 × 40 @ 5,4 | 5/6/4/4 | 0 | `AE7C4D45AB431E0947808D98DBAC9A16B25766893006C063943D15F4D3277C28` |

## Método de exportación

- Script: `EXPORTAR-C.ps1`.
- El script exige el SHA-256 exacto del máster antes de trabajar.
- Conserva 1024 mediante copia binaria.
- Deriva 512, 256, 180, 96 y 48 directamente del máster con lienzo ARGB, `SourceCopy`, interpolación bicúbica de alta calidad, antialiasing y `TileFlipXY`.
- El derivado de 48 coincide byte a byte con el 48 auditado previamente: `AE7C4D…`.

## QA de archivo

- **PASS técnico:** todas las salidas tienen dimensiones correctas, transparencia ARGB, márgenes positivos y cero contenido alfa en el borde.
- **PASS visual:** composición del derivado de 180 px revisada sobre crema `#F7F5F1` y bosque `#10201B`; no se observó halo de mate, recorte ni pérdida de la lectura CF.
- El máster contiene gradaciones de alfa heredadas en el objeto y su sombra. Se conservaron para fidelidad; no se endureció ni reinterpretó la máscara.
- **Límite conocido:** a 48 px la CF permanece clara y las tres púas se conservan, pero el tenedor funciona como gesto secundario. La selección/aprobación de Marcos corresponde a estos bytes exactos; esto no sustituye una prueba nativa.

## Lecturas obligatorias registradas

| Documento | SHA-256 |
| --- | --- |
| `.agents/skills/come-feliz-editorial/SKILL.md` | `98BE292EADC082A34F21C9F5C9A3D38D96B3A741AA470B40E96B6D7E99DB78E2` |
| `assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md` | `AF3EA628976927736C74E20095C0F47ADEA2428511BA3BE900097B8D3F246046` |
| `assets/ui/PROMPT_EDITORIAL_MAESTRO.md` | `E20BBA5181E037396113E406DAE864D2A525909E0165BEBCD2BB1019CDC62306` |
| `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/PROMPT-POR-PIEZA.md` | `9639757A16AD0C4B8103F688AE73FD8E90B27F22D147F526A8352970A46F773A` |

## Revisiones separadas

- Autor técnico/exportación: PASS de archivo sobre los hashes de esta ficha.
- Revisión de producto previa: CF legible; tenedor secundario a 48 px.
- Aprobación del dueño: sí, opción C.
- Revisión editorial independiente sobre todo el paquete: pendiente de registro si se requiere triple chequeo formal.
- Revisión de producto independiente en app/teléfono: pendiente.

