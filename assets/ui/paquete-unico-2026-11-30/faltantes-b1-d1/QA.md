# QA trazable — B1 / D1

Fecha: 2026-11-30. Alcance: archivo estático. No acredita integración, app, teléfono, accesibilidad interactiva ni publicación.

## Pase A — autor técnico

Responsable: ChatGPT, sesión de diseño Come Feliz.

- **B1 máster · PASS.** `B1-logo-C-transparente-exacto-1024.png`, SHA-256 `92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021`, coincide byte por byte con la fuente aprobada. RGBA 1024 × 1024; alfa 0–255; caja visible `(110, 99, 876, 936)`. No hubo regeneración, recolor ni cambio de geometría.
- **B1 comparación · REVISAR uso oscuro a 48 px.** SHA-256 `184D085C36414F286409AF48CB1B061F88A751953973245D7C4D831440D647F3`. En crema la lectura es clara. Sobre `#10201B`, la silueta se conserva por el latón, pero la F verde requiere validación en la app a tamaño real antes de usarse como cierre oscuro.
- **D1 · PASS candidato estático.** Las cuatro salidas mantienen la fotografía completa y el texto fuera del raster. Cabeza, manos, piernas, calzado y apoyos permanecen visibles.

## Pase B — editorial independiente

Responsable: agente `/root/servicios_relieve_editorial`.

- **B1 máster · PASS:** material, alfa, forma y fidelidad al original.
- **B1 oscuro 48 px · REVISAR:** relleno de la F ≈1.43:1 contra `#10201B`; el borde de latón ≈5.96:1 mantiene el contorno, pero no constituye todavía un cierre robusto de uso pequeño oscuro.
- **D1 claro/oscuro, 704 × 568 y 292 × 200 · PASS:** misma región fotográfica entre temas, anatomía y apoyos completos, acabado editorial coherente y espacio lateral sin invasión.
- **D1 comparación · PASS:** representa fielmente los cuatro candidatos.

## Pase C — producto independiente

Responsable: agente `/root/servicios_relieve_producto`.

- **B1 · PASS de archivo/candidato:** máster byte-idéntico, transparente y reconocible a 48 px sobre ambos fondos; se registra como cautela que la F verde depende más del borde dorado en oscuro.
- **D1 · PASS de archivo/candidato:** dimensiones exactas, RGB, sin texto horneado, cuerpo y apoyos completos y espacio lateral disponible.
- **Manifiesto y sumas · PASS:** `SHA256SUMS.txt` coincide íntegramente con los archivos.

## Dictamen consolidado

| Familia | Estado | Evidencia |
| --- | --- | --- |
| B1 máster transparente | PASS | Byte-idéntico al aprobado; alfa real; SHA exacto. |
| B1 sobre crema | PASS | Lectura completa, incluida muestra de 48 px. |
| B1 sobre bosque a 48 px | REVISAR | Dos revisores reconocen la silueta; el editorial exige validar la F en la app real. No se altera el máster sin aprobación. |
| D1 704 × 568, ambos temas | PASS candidato | Fotografía completa, sin cortes anatómicos ni texto. |
| D1 292 × 200, ambos temas | PASS candidato | Postura y apoyos presentes; contexto aún reconocible. |

La aprobación de Marcos, la integración de Claude y la prueba nativa siguen siendo estados separados.
