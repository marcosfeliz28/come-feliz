# QA de producto independiente — D–E

Fecha: 2026-11-30  
Alcance: reapertura e inspección de los diez PNG finales actuales después de las correcciones de D1 y D2. Se revisaron dimensiones, recortes, lectura, texto, coherencia editorial y contenido visible.  
Nivel de prueba: **archivo estático**; no acredita app, teléfono, accesibilidad del sistema, PWA ni tienda.

## Dictamen

**PASS visual de archivo: 10/10 PNG.** La corrección del titular de D2 a 320 px resuelve el hallazgo previo. Las tipografías y la marca de D1 conservan lectura suficiente en las vistas de 320 y 390 @2x, y el texto secundario claro tiene contraste perceptiblemente mayor.

**REVISAR integridad del paquete:** `SHA256SUMS-D-E.txt` todavía contiene hashes de una versión anterior para nueve de los diez PNG. Debe regenerarse antes del traspaso técnico. Este hallazgo no cambia el PASS visual de los archivos, pero impide usar ese manifiesto como comprobación de bytes finales.

## Resultado por archivo

| Archivo | Dimensiones / modo | SHA-256 actual | Dictamen | Evidencia |
| --- | --- | --- | --- | --- |
| `D1-bienvenida-390x844@2x.png` | 780 × 1688, RGB | `266f79be0ff555607b79b3d390e260fde17a3451a951b6c7efea23f843b05e22` | **PASS archivo** | Tema claro completo. Logo y nombre legibles; foto, titular, cuerpo, dos opciones, radios vacíos, CTA y ayuda sin cortes. Texto físico mínimo normalizado a 32 px en el archivo @2x. |
| `D1-bienvenida-dark-390x844@2x.png` | 780 × 1688, RGB | `2d8291cb2a5bc992b7e775654ab58d35ef8e1d5bacd2e442e19479a182fcfe25` | **PASS archivo** | Paridad de estructura y contenido; contraste y jerarquía correctos; CTA terracota completo; el fondo oscuro no oculta marca ni controles. |
| `D1-bienvenida-light-preview-320x700.png` | 320 × 700, RGB | `3d6b338a3f28bf7bd2f0ae9b04f5af6e1e9e5e2407a3052c0601919b3ad8d50d` | **PASS archivo** | Reflujo real, no reducción indiscriminada. Logo, titular, dos tarjetas, CTA y ayuda completos. El texto secundario gris se distingue sobre crema. |
| `D1-bienvenida-dark-preview-320x700.png` | 320 × 700, RGB | `4dba82c9ad5fb23266a4b070ac285fa732dc3dcb4e3d6d630e6c9c0fbeba2fd2` | **PASS archivo** | Misma estructura a 320; logo, miniaturas, textos, radios, CTA y ayuda legibles, sin colisiones ni cortes. |
| `D2-escena-bienvenida-1290x2796.png` | 1290 × 2796, RGB | `11a9e6720ae9a3d5e80bedb24c0f5f9848cae4b9d6508cb8ff2e12c02a384e5d` | **PASS archivo** | Sujeto completo, manos y apoyos visibles; marca, titular y subtítulo dentro del lienzo; gradación inferior uniforme. |
| `D2-escena-bienvenida-crop-780x1688.png` | 780 × 1688, RGB | `b06e2efac982b9aef06dacb831bd3b7d911fad1de74a91680458b52838c55b88` | **PASS archivo** | Recorte vertical coherente; conserva sujeto, marca, titular y subtítulo con aire suficiente. |
| `D2-escena-bienvenida-preview-320x700.png` | 320 × 700, RGB | `13220166c53b4bec06178265fc36e65ff6d98184134b0e2084e9553237f5bc99` | **PASS archivo** | Titular reducido a 40 px; `en movimiento.` queda completo y dentro de la zona segura lateral. Sujeto, marca y subtítulo permanecen legibles. Resuelve el REVISAR anterior. |
| `E1-feature-graphic-1024x500.png` | 1024 × 500, RGB | `ba7741ceb8db4d6db1df2ba542eba416a706e44b1d1cb2000ec8ac604038ac6e` | **PASS archivo** | Marca, titular, subtítulo, CTA y plato completos; jerarquía clara y fotografía natural; sin promesa clínica ni marca de terceros. |
| `E2-tienda-frame-1080x1920.png` | 1080 × 1920, RGB | `74032bd9e6435eedb6e78aea85d71a61f3dd6e68e2deb1323d1be2854bd3cfc5` | **PASS candidato** | Tema oscuro completo; marco, pantalla Progreso y barra visibles. Datos rotulados como `Datos de ejemplo`, `Ejemplo` o `Aún no hay registros reales`. |
| `E2-tienda-frame-1320x2868.png` | 1320 × 2868, RGB | `34f15f9d46f220de241f5e298fb4028e06079b87dfe27165274eac7596ffbc56` | **PASS candidato** | Tema claro completo; pantalla Hoy, agua, movimiento, comida, balance y navegación visibles. Los datos ilustrativos están marcados como ejemplo. |

## Dimensiones, recortes y lectura

- D1 mantiene exactamente 780 × 1688 para 390 @2x y 320 × 700 para los previews.
- D2 mantiene 1290 × 2796, 780 × 1688 y 320 × 700.
- E1 mantiene 1024 × 500.
- E2 mantiene 1080 × 1920 y 1320 × 2868.
- Los diez archivos abren como RGB y no contienen canal alfa inesperado.
- No se observan cabezas, manos, pies, platos, botones, tarjetas, marcos físicos o textos cortados.
- En D1, la normalización visual de texto a 32 px dentro del @2x equivale a 16 px de salida. Las vistas de 320 no presentan texto ilegible ni solapamientos.
- En D1 claro, el texto secundario gris es más oscuro y se separa mejor del fondo crema.
- En D2 preview, la nueva composición conserva margen derecho suficiente; no se reproduce el fallo previo del titular pegado al borde.

## Texto y contenido

- D1 conserva `Come bien. Entrena mejor.`, `¿Qué quieres hacer?`, ambas opciones y la ayuda, con acentos correctos.
- D2 conserva `Tu bienestar, en movimiento.` y `Nutrición · entrenamiento · constancia` completos.
- E1 usa `Nutrición real. Progreso que se ve.` como frase editorial general; no promete un resultado clínico o cuantificado.
- E2 oscuro identifica datos de ejemplo y ausencia de registros reales.
- E2 claro identifica `Ejemplo` en comida y balance.
- No se observan logos comerciales de terceros, marcas de agua ni afirmaciones médicas.
- `E2-TITULARES-ES.txt` contiene propuestas de texto; este QA no las convierte en textos aprobados o publicados.

## Coherencia editorial y procedencia cotejada

Las diez piezas mantienen la dirección editorial de Come Feliz: crema, bosque y terracota; serif editorial más sans de apoyo; fotografía realista; materiales sobrios; jerarquía clara. La comida, el agua y las escenas de actividad no se perciben como ilustración o juguete.

| Fuente declarada | SHA-256 verificado |
| --- | --- |
| Logo C | `92ce380be74b0dfd07f9cfecf9d29a6f968a276f6e53f068e931dddd05afb021` |
| Caminata aprobada | `79d97d5d62ba69b27dce7cd7e1293eccd8badd5c36193bd7364126ef389cc852` |
| Plato dominicano aprobado | `a9e7f9464d6ee08ab002b25a5dbf18c25ec0071602a49af6052bf4529cf9b6ba` |
| Carrera aprobada | `6f8c09e49c0f6a7f72a3c545e21f68695fc8b51b9ace020008dc6f6735169dc5` |
| Hoy claro aprobado | `16ec38ab8a64ce0f0ab0082e1455031e3bf25af44ba5066602634cb76787dee0` |
| Progreso oscuro aprobado | `802758066678cf31818d6a764a069a0dbcb3d176919eff32b93e63f348d9593c` |
| Referencia Claude A | `a9c0397ec00b78544259be23c5d374756718b63e05e88cdb60edfb223cf18e1c` |
| Referencia Claude B | `c96d07393e9d995091db45ea5b8d2ad02c163d73356cb4f205a4f86b86d419b2` |

Las referencias A/B se encuentran en `C:\Users\marco\come-feliz-chatgpt\docs\ref-disenos`, no dentro de este paquete.

## Reproducibilidad e integridad

- `render_de.py`: SHA-256 actual `c7c9e126a8b4bc67e30cef245a4a80d86c15037648b89f5a61b40c6c84c88b6a`.
- `SHA256SUMS-D-E.txt`: SHA-256 actual `694d19e838d451543a2416c387c9040553ff8d460ab7a793baf2c941f3559aa4`.
- El manifiesto de checksums **no coincide** con los bytes finales de nueve PNG: conserva hashes anteriores a las últimas correcciones. Solo `E2-tienda-frame-1080x1920.png` coincide. Debe regenerarse antes de entregar el paquete como verificable.
- Este informe registra los hashes correctos de los diez PNG actuales y no modifica ninguna imagen.

## Límites de la prueba

- No se ejecutó la app ni se probó interacción, navegación, accesibilidad, texto ampliado, safe areas del dispositivo, recorte real de plataforma o requisitos vigentes de App Store/Play.
- Los PNG de D1 y E2 son composiciones/candidatos; no deben sustituir UI editable en código.
- El PASS de archivo no autoriza integración, publicación ni uso en tienda.
- E2 necesita validación contra los requisitos actuales de cada tienda antes de publicarse.
