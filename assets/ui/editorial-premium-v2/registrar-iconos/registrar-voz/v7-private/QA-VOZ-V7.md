# Voz V7 — ensayo 3D privado, 2026-11-28

**Dictamen: REVISAR.** No sustituye V4 ni V6b; no está aprobado para Registrar ni para extender los otros diez iconos. Un solo ensayo local desde la fuente Blender V6b, sin créditos externos.

## Procedencia y artefactos

- Biblioteca: `Voz V6b - Prueba 3D Come Feliz.zip`, ID `libfile_fde3_f-48724c554ff88191b3781d4713cdb4b2_00021c7591648191a2873caeaff1ea36`; ZIP SHA-256 `db13c232017cabf02f1096ac8937830a915f9a7b8c95229f646b9d93de80b64a`.
- Fuente V6b extraída `voz-v6b.blend`: SHA-256 `3181ab94b4a2490a3f26a0d0b2288d31ddba7924c22d9940529ed575244006bf`. Maestro V6b SHA-256 `5f1e922a19322c1346515eb179fb753ec8992696cec14d08437aa5c9849ea61e`.
- Blender 4.3.2 portable; archivo ZIP oficial cotejado con su `.sha256`: `933a62a770c941e316535f893629ff106ddd2aa5a956f0081ec557439073d4f6`.
- `render-v7-from-v6b.py` modifica solo el ensayo: rejilla regular, base más estrecha y baja, esmalte y luces neutras, encuadre. `voz-v7.blend` conserva la escena editable; `voz-v7.png` es el render RGBA 1024 × 1024. V4/V6b originales no se modificaron.
- Maestro V7 SHA-256 `e0aa6e9df0d0b72431e2d5dd8abd816cea460deb91d04ae89c46b2cecf21fc89`; exportes 48 `58e9a8bc23edd3a321833971131c975fbc3687759d5dd4d3cd53caf12d035061` y 56 `af4160720941ce627f63fba749415035f491323ddfff551467ca3a2027f5cdf2`.

## Medición y revisión

`qa-v7.py` exportó 48/56/112/168 y `qa-v4-v6b-v7-48-56.png` (SHA-256 `e16d0544007debb8b94b5d036ccb88965778ff73a4c74ef1930ef7d0e2e9f69e`), comparando sobre crema `#FBECE3` y oscuro `#3B231A`. En el maestro, los cuatro bordes tienen alfa 0; bbox con alfa ≥128: `(199,16)–(825,1004)`. Ancho útil calculado: 34,23 px a 56; 29,34 px a 48. La exportación real marca aproximadamente 34/56 y 30/48. La figura roza arriba y abajo con alfa tenue, sin corte opaco.

| Pase | Resultado | Hallazgo |
| --- | --- | --- |
| Autor, maestro y lámina a 48/56 | REVISAR | La rejilla ya no ondula y el cuerpo se reconoce, pero a 48 se funde; el pie y el aro dominan. |
| Auditor editorial independiente, mismos archivos/SHA | REVISAR | Varillas aún gruesas, verde salvia/azulado y poco relieve entre cápsula y yugo en oscuro; V4 se lee antes. |
| Auditor de producto independiente, mismos archivos/SHA | REVISAR | Alfa y ancho mínimo pasan; microdetalle y separación tonal fallan en uso móvil, y los extremos quedan muy ajustados. |

**Próxima corrección concreta:** adelgazar visualmente los filamentos de la rejilla en el exporte de 48, reducir el aro y disco, oscurecer el esmalte hacia bosque bajo la iluminación final y separar yugo/cápsula sobre fondo oscuro. Mantener ≥34 px útiles a 56 con margen vertical más cómodo. Cualquier cambio sería un candidato nuevo con los tres pases repetidos sobre su hash; V7 no se presenta como listo.

Alcance real: render y examen de archivos locales. No se comprobó en la ruta Registrar, lector de pantalla, app ni teléfono; no hubo instalación, integración o publicación.
