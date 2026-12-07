# Cobertura de medios Come Feliz con generaciones existentes en Higgsfield

Fecha del inventario: 2026-12-07. Solo lectura (sin generar nada, sin gastar créditos). Workspace único: privado (plan ultra).

## Alcance escaneado

- Historial completo de imágenes: 1245 generaciones (paginado hasta next_cursor=null, 2026-09-13 a 2026-12-07).
- Historial completo de videos: 328 generaciones (hasta next_cursor=null, 2026-10-04 a 2026-12-06).
- Total 1573 generaciones únicas (todas status completed). Candidatas de fitness/ejercicio (filtro por texto del prompt, sin comida, cuentos infantiles, UI, héroes de marca): 953.
- Con ejercicio identificado dentro de los 92 de la matriz: 472 (confianza alta 212, media 255, baja 5). Las demás 953-472 son ejercicios fuera de los 92 (p. ej. bird dog, crunch, postura del niño, encogimiento de hombros, etc.) o no identificables.
- Solo se leyeron prompts y metadatos; no se descargó ningún archivo ni se miraron miniaturas, salvo una imagen de par aprobado local para fijar el estilo de referencia. La asignación de ejercicio y de personaje es por texto del prompt, NO por inspección visual: verificar visualmente antes de usar.

## Estilo de referencia

Pares aprobados (fotos/candidatos): mujer morena con coleta, camiseta y short negros, tenis negros, gimnasio oscuro con rack, foto 3504x2336 (3:2, 4K). En Higgsfield coincide con el lote del 6-7 dic: gpt_image_2_6, 3504x2336 (118 imágenes) y videos magi_2/kling4_0/seedance_2_5 de 1080p. Familias usadas en este informe:

- A: estilo aprobado (4K 3:2 gimnasio oscuro, 5-7 dic) y videos 1080p de 5-7 dic. Hay que verificar que el personaje sea la misma mujer; muchos prompts de este lote no indican género porque usan la imagen de referencia.
- B: fotos de hombre, tanque verde y short carbón, estudio beige (3 dic).
- C: hombre en set azul marino (30 nov, incluye videos seedance 2.0 y fotos "Same photo, same man").
- E: atleta de piel morena, top carbón, short verde, gimnasio gris (5 dic).
- D: 3D/CGI violeta-grafito, "Marcos" 3D (4 oct): estilo distinto al aprobado, no reutilizar para fotos.
- F: otros/mixtos.

## Totales (92 ejercicios)

| Resultado de fotos | Ejercicios |
|---|---|
| Foto de estilo aprobado con inicio y final (o par en una imagen) en generaciones existentes | 26 |
| Foto de estilo aprobado, solo una fase | 12 |
| Fotos de otro personaje fotográfico (hombre B/C/E), par completo | 38 |
| Fotos fotográficas de otro personaje, una fase | 1 |
| Solo 3D violeta u otros estilos | 11 |
| Ninguna generación existente | 4 |

| Resultado de video | Ejercicios |
|---|---|
| Video del lote aprobado (5-7 dic, 1080p) | 12 |
| Video de personaje fotográfico B/C/E | 17 |
| Solo video 3D/otro | 13 |
| Sin video | 50 |

Ejercicios que ya tienen par aprobado en la matriz: 31. Sin par aprobado: 61.

### Ejercicios que aún necesitan generación nueva de fotos (sin foto de estilo aprobado ni fotográfica reutilizable)

`remo-en-maquina-con-apoyo`, `sentadilla-con-barra`, `caminata-con-mancuernas`, `paso-lateral-en-semisentadilla`, `glute_bridge`, `curl-con-mancuernas`, `elevacion-de-rodillas-en-estacion`, `elevacion-lateral-con-mancuernas`, `empuje-de-cadera-con-barra`, `flexion-inclinada`, `press-de-hombros-con-mancuernas`, `press-de-pecho-en-el-piso`, `sentadilla-goblet`, `remo-inclinado-con-mancuernas`, `peso-muerto-rumano-con-mancuernas`

### Ejercicios sin par aprobado y sin foto A completa (candidatos a generar)

`bicho-muerto`, `curl-femoral-sentado`, `extension-de-triceps-en-maquina`, `pantorrilla-en-maquina-de-pie`, `patada-de-gluteo-en-cuatro`, `peso-muerto-rumano-en-smith`, `plancha-lateral-corta`, `toques-de-talon`, `abdominal-en-maquina`, `estiramiento-de-pantorrilla-en-pared`, `pantorrilla-en-maquina-sentado`, `rodar-barra-desde-rodillas`, `rotacion-de-torso-en-maquina`, `glute_bridge`, `lunge`, `plank`, `pushup`, `superman`, `walk`, `abduccion-en-maquina`, `apertura-en-maquina`, `apertura-posterior-con-mancuernas`, `apertura-posterior-en-maquina`, `curl-con-barra`, `curl-con-mancuernas`, `curl-en-maquina`, `curl-martillo`, `dominada-asistida`, `elevacion-de-rodillas-en-estacion`, `elevacion-de-talones-de-pie`, `elevacion-lateral-con-mancuernas`, `empuje-de-cadera-con-barra`, `estiramiento-de-cadera-arrodillado`, `extension-de-rodilla`, `extension-de-triceps-con-mancuerna`, `flexion-inclinada`, `jalon-al-pecho-en-maquina`, `levantamiento-en-w`, `prensa-de-piernas`, `press-de-hombros-con-mancuernas`, `press-de-hombros-en-maquina`, `press-de-pecho-en-el-piso`, `press-de-pecho-en-maquina`, `puente-con-mancuerna`, `remo-a-una-mano`, `remo-con-barra`, `remo-en-maquina-con-apoyo`, `remo-en-maquina-de-aire`, `sentadilla-con-barra`, `sentadilla-goblet`, `zancada-hacia-atras`, `press-cerrado-con-barra`, `press-plano-con-barra`, `caminata-con-mancuernas`, `estiramiento-de-pecho-en-marco`, `jumping_jack`, `levantarse-del-piso-sin-salto`, `paso-lateral-en-semisentadilla`, `press-vertical-con-barra`, `remo-inclinado-con-mancuernas`

## Detalle por ejercicio

Leyenda: ids abreviados a 8 caracteres (id completo en INVENTARIO-HIGGSFIELD.csv). Solo se listan matches de confianza alta o media. Foto: A = estilo aprobado, P = otro personaje fotográfico, 3D/F = 3D u otro. Resultado foto: A-completo / A-parcial / P-completo / P-parcial / solo-3D / nada.

| id | Ejercicio | Par aprobado | Foto | Video | Imágenes A | Imágenes P (B/C/E) | Imágenes 3D/otro | Videos | Estado video actual |
|---|---|---|---|---|---|---|---|---|---|
| `bicho-muerto` | Bicho muerto | no | P-completo | A | - | 151dac32, 88516094 | 9298274d | 4b2d2e9c, 7c45450f | retained |
| `curl-femoral-sentado` | Curl femoral sentado | no | P-completo | P | - | 8762d794, f27394d5 | 4e85ce24, e55c1ee4, e91f2116 | 6a4dac4e | retained |
| `extension-de-triceps-en-maquina` | Extensión de tríceps en máquina | no | P-completo | nada | - | 3e413255, 62ed308e | 8fb89900, eb071416 | - | retained |
| `pantorrilla-en-maquina-de-pie` | Pantorrilla en máquina de pie | no | A-parcial | nada | 02ccc237 | - | d88c643c | - | retained |
| `patada-de-gluteo-en-cuatro` | Patada de glúteo en cuatro apoyos | no | A-parcial | nada | 7b6c7315 | 7a6a91d9, ae5285b4 | - | - | retained |
| `peso-muerto-rumano-en-smith` | Peso muerto rumano en máquina guiada | no | P-completo | nada | - | fe91a847 | 87d7a175 | - | retained |
| `plancha-lateral-corta` | Plancha lateral con rodillas apoyadas | no | P-completo | D/F | - | 43411c1a | 2168ebff, 5818b8fe, 70b2501f, 90eae020, a3951bf7, bd952ecb, c77e1dc8, c991ab6b, e2a9cc7d, ed23909f, f4266471 | 3dab08c3, 972c6d6e, c2418c34 | retained |
| `toques-de-talon` | Toques de talón | no | P-completo | A | - | 1bdad3c1 | - | 0bdea321 | retained |
| `abdominal-en-maquina` | Abdominal en máquina | no | P-completo | D/F | - | b15d0ab8, dbd97308 | 4ce72c01 | 1610d92f | retained |
| `estiramiento-de-pantorrilla-en-pared` | Estiramiento de pantorrilla en pared | no | P-completo | D/F | - | 225c53fc | 0cb042cd, 2ffa625a, 841ed8e0, e7b912c9 | 6a3b26f8, d082899e, d4962200, d753ab54 | retained |
| `extension-de-cadera-en-maquina` | Extensión de cadera en máquina | no | A-completo | nada | d7f1abde | - | d7793960 | - | retained |
| `pantorrilla-en-maquina-sentado` | Pantorrilla en máquina sentado | no | P-completo | P | - | 6d556cf1, 96610e1d, d5875aca | 689dd863, 6f226094, be6de438 | 02ad6210 | retained |
| `rodar-barra-desde-rodillas` | Rodar barra desde las rodillas | no | P-completo | nada | - | 48a041e1, d207ff04 | 4d09c417, 6e23b695 | - | retained |
| `rotacion-de-torso-en-maquina` | Rotación de torso en máquina | no | P-completo | nada | - | 68e4d463, af0db404 | 88b792df, e8adb70b | - | retained |
| `cf-sw15-step-ups` | Subida a banco sin carga | sí | A-completo | D/F | 6dab0f69, 7757ed34 | - | 0afa15f2, 0b9a4488, 246ccc60, 9df7fffd | 0862800e, 1f9383a7, 357bac94, b9b967a8, dfcc1220, f7d95ad5 | none |
| `glute_bridge` | Puente de glúteos | no | solo-3D/otro | P | - | - | 272f86a5, 29579902, d0f3128a | 111eb926, 5a8bf3f1, 63ae34ef, 94499edd, a65eeb46 | sin-defecto-en-muestras |
| `lunge` | Zancada | no | A-parcial | D/F | 33049222 | 62e79439, 87cba3db, d75ff963, d7cc0823 | 774f6662, 87322474, 9141288f, 917703af, 937756f0, 9afe90cc, a2a8d73d, bba95721, c4cddce4 | 0122d14f, 0b67a6c7, 396ade79, 3b90b68e, 558d462e, 58551e44, 6ae814ac, 8c8074a4, a912e038, b2ecbba3, b3c3fe6d, ce8527b8, d53e011a, fad063a6 | sin-defecto-en-muestras |
| `plank` | Plancha | no | A-parcial | A | 0cd883e5 | 15b356f2, 6a0b03ad, 8e7e6c00, 94462356, d76693b4, e64ca181 | 172ebf48, abf7a28b | 163d441e, 1e940617, 2bd9dcee, 7e97147c, 8d25752e, 96e787ea, a06273fa, a6b2166a, b548e3b2, ca016498, d23f9ded, d565e72d, d92b39e6 | sin-defecto-en-muestras |
| `pushup` | Flexiones | no | P-completo | nada | - | 4c898b8f, 786c0ae2, 840f88bc, ca05afbf, d4ff2c6c, e14a64e3 | - | - | sin-defecto-en-muestras |
| `superman` | Superman | no | P-completo | D/F | - | 2f7228e0, 78544b93 | 4a3f8982, ed102b74 | 1faa6831, 373ce318, a0ae36da, c4644544 | sin-defecto-en-muestras |
| `walk` | Caminata | no | A-parcial | D/F | 7dd6ddb0 | 0a3bac4a, 8b2e9775 | - | d0ed9dec, db32313e | sin-defecto-en-muestras |
| `abduccion-en-maquina` | Abducción de cadera en máquina | no | P-completo | nada | - | 9e94a2c0 | 5ac32602, 989ff312 | - | prelim-pass |
| `apertura-en-maquina` | Apertura de pecho en máquina | no | P-completo | P | - | 870a5848 | 34118fa0, d2b8d448 | 7d5f0641 | sin-defecto-en-muestras |
| `apertura-posterior-con-mancuernas` | Apertura posterior con mancuernas | no | P-completo | nada | - | 7c08dd93 | 582f10dc, b735deca | - | sin-defecto-en-muestras |
| `apertura-posterior-en-maquina` | Apertura posterior en máquina | no | P-completo | nada | - | 3728600e | c78ef66f | - | sin-defecto-en-muestras |
| `curl-con-barra` | Curl de bíceps con barra | no | P-completo | nada | - | f1ce5293 | 10f079ac | - | sin-defecto-en-muestras |
| `curl-con-mancuernas` | Curl de bíceps con mancuernas | no | solo-3D/otro | A | - | - | 07376b26, 17474944, 2684e31d | 46b6214a | sin-defecto-en-muestras |
| `curl-en-maquina` | Curl de bíceps en máquina | no | P-completo | nada | - | 5b3405dc, ec760a6f | - | - | prelim-pass |
| `curl-martillo` | Curl martillo | no | P-completo | D/F | - | d5a25818 | 1d73a482, 381724eb, 5a417007, 725fc5b6, a7bf0a51, d23868c2 | 804c1ad5, 9dc01f0d | sin-defecto-en-muestras |
| `dominada-asistida` | Dominada asistida en máquina | no | P-completo | P | - | 22420eaa, 8d8fc238 | 48d20956 | 12c83565 | prelim-pass |
| `elevacion-de-rodillas-en-estacion` | Elevación de rodillas en estación | no | solo-3D/otro | nada | - | - | 706a6f30 | - | sin-defecto-en-muestras |
| `elevacion-de-talones-de-pie` | Elevación de talones de pie | no | A-parcial | P | b71d1b3e | 4b19d011, 6cfeb361 | 2c0d1202, b3e621b8 | e5cc8b19 | sin-defecto-en-muestras |
| `elevacion-lateral-con-mancuernas` | Elevación lateral con mancuernas | no | solo-3D/otro | D/F | - | - | 1d521c31, 9c818d91, a635d6ef, d5172019 | 6f641b95, d2278e23 | sin-defecto-en-muestras |
| `empuje-de-cadera-con-barra` | Empuje de cadera con barra | no | solo-3D/otro | A | - | - | 8904d929 | 13213356, 1e0c42af, 8b772650, c8c0d66a, e5bd2bcc | sin-defecto-en-muestras |
| `estiramiento-de-cadera-arrodillado` | Estiramiento de cadera arrodillado | no | P-completo | P | - | 7556d71f | 8e8b9c75, af85590e | 7d331baf | prelim-pass |
| `extension-de-rodilla` | Extensión de rodilla en máquina | no | P-completo | P | - | 26cfa797, 51bd1961 | 3d552615, 4d5d34a9, 5a238479, 61a71488, 8561e896, da8b2a75 | 572d8778, 6302c737, 81aed157 | prelim-pass |
| `extension-de-triceps-con-mancuerna` | Extensión de tríceps con mancuerna | no | P-completo | nada | - | 4c6e69d3, fb49e773 | - | - | sin-defecto-en-muestras |
| `flexion-inclinada` | Flexión inclinada | no | solo-3D/otro | nada | - | - | 8d695fed | - | sin-defecto-en-muestras |
| `jalon-al-pecho-en-maquina` | Jalón al pecho en máquina | no | P-completo | P | - | 31469b6b | 5061f7aa, 5b7b10d9 | 0a127821 | sin-defecto-en-muestras |
| `levantamiento-en-w` | Levantamiento de brazos en W | no | P-completo | P | - | 99e92eba | 41b3b0a8, 6bde792a | 3e9152f5 | prelim-pass |
| `prensa-de-piernas` | Prensa de piernas | no | P-completo | P | - | 8ee8c098, b89a2d29 | 94fd9b94, f83b0919 | 62d13120, e34ff7d9 | sin-defecto-en-muestras |
| `press-de-hombros-con-mancuernas` | Press de hombros con mancuernas | no | solo-3D/otro | nada | - | - | 030af4cc, db01f6ac | - | prelim-pass |
| `press-de-hombros-en-maquina` | Press de hombros en máquina | no | P-completo | nada | - | 121eb084, 4d18627d, 7e6e7fe5 | bc2456f9 | - | prelim-pass |
| `press-de-pecho-en-el-piso` | Press de pecho en el piso | no | solo-3D/otro | A | - | - | 5ce513bd | a1aa7d6a, a7e3ba10, f03af048 | sin-defecto-en-muestras |
| `press-de-pecho-en-maquina` | Press de pecho en máquina | no | P-completo | P | - | ca4e8a30, f78fea71 | 30fc341e, 7babd0d3 | 354793b3 | prelim-pass |
| `puente-con-mancuerna` | Puente con mancuerna | no | P-completo | D/F | - | e951b2c8 | 5d3fc061, 8746a2dc, d797cf4c | 45c119b9 | sin-defecto-en-muestras |
| `remo-a-una-mano` | Remo a una mano con mancuerna | no | P-completo | nada | - | 5283c1bb | - | - | sin-defecto-en-muestras |
| `remo-con-barra` | Remo con barra | no | A-parcial | P | 75b04855 | 7b0d0867, a8370dea | 4eef00df, 74bb9334, 8b30cd6f, af6ef36b | 6e7c7c6f | sin-defecto-en-muestras |
| `remo-en-maquina-con-apoyo` | Remo en máquina con apoyo | no | nada | P | - | - | - | aa987537 | prelim-pass |
| `remo-en-maquina-de-aire` | Remo en máquina de aire | no | P-completo | P | - | 56ac8800, 7dcf7d6f, c18a3925, e41068ab | 47aa2792, b0787dae | 51842ba0 | sin-defecto-en-muestras |
| `sentadilla-con-barra` | Sentadilla con barra | no | nada | nada | - | - | - | - | sin-defecto-en-muestras |
| `sentadilla-goblet` | Sentadilla goblet | no | solo-3D/otro | D/F | - | - | 8fdc6852, d212e5f4, db34284c, ed80fc80 | 3331d64a, 65c4dd04 | sin-defecto-en-muestras |
| `zancada-hacia-atras` | Zancada hacia atrás | no | P-completo | nada | - | e7c3fccc | - | - | sin-defecto-en-muestras |
| `press-cerrado-con-barra` | Press cerrado con barra | no | P-completo | P | - | ca72d94c, d7233944, fe0b3fa5 | 32c6a9a3, 935bc3b3, eec14eaa, f314e036 | 2b7b092d, dd4678da, eb798b26 | none |
| `press-plano-con-barra` | Press plano con barra | no | P-completo | A | - | 0d4bdadd | 00860ea5, 45f1704a, 5675ef08, c2e4bbed | 3cadd1cc, 5a6c2a26, 7cc57b04 | none |
| `caminata-con-mancuernas` | Caminata con mancuernas | no | nada | A | - | - | - | 69a6e9f1, 90e564f5 | retained |
| `estiramiento-de-pecho-en-marco` | Estiramiento de pecho en un marco | no | P-completo | A | - | 920c6e41, 984386d6 | 67bb523c, cdaced64 | 5a011479, 859a65cd, bdebb6d7 | retained |
| `jumping_jack` | Saltos de tijera | no | A-parcial | A | 679b68d3, 6d7da0f6, 83c3f6d9, ad01fd42 | a94c4437 | 40bbc9e5, d354e328, e125a266 | 123ba070, 444ec5f9, 7c2d5898 | retained |
| `levantarse-del-piso-sin-salto` | Levantarse del piso sin salto | no | P-completo | nada | - | 34207892 | - | - | retained |
| `paso-lateral-en-semisentadilla` | Paso lateral en semisentadilla | no | nada | D/F | - | - | - | 474a3780 | retained |
| `press-vertical-con-barra` | Press vertical con barra | no | P-completo | nada | - | 810c9dee | dacb0fb0 | - | retained |
| `remo-inclinado-con-mancuernas` | Remo inclinado con mancuernas | no | solo-3D/otro | P | - | - | a65bc0d5 | 2139aace | retained |
| `cf-sw15-band-pull-apart` | Apertura horizontal con banda | sí | A-completo | nada | 20066fe0, e996e403 | - | - | - | none |
| `cf-sw15-banded-fire-hydrant` | Elevación lateral de rodilla en cuadrupedia con banda | sí | A-completo | D/F | 35dd6266, f7bf480e | - | - | 1e4bc0e4, c5f02994 | none |
| `cf-sw15-banded-lateral-walk` | Pasos laterales con minibanda por encima de las rodillas | sí | A-completo | nada | e369ae26, f2bbffa2 | - | - | - | none |
| `cf-sw15-banded-standing-curl` | Curl femoral de pie a una pierna con minibanda | sí | A-completo | nada | 297771cf, fca24e79, fe7d2aa5 | - | - | - | none |
| `cf-sw15-banded-standing-hip-abduction` | Abducción de cadera de pie con minibanda | sí | A-completo | nada | 360bddd5, 3c604a95, 53f30181 | - | a9ed2f61 | - | none |
| `cf-sw15-barbell-rear-delt-row` | Remo inclinado con barra y codos abiertos | sí | A-completo | nada | 8ec965e5, 9f0b4d1a | - | - | - | none |
| `cf-sw15-bench-dips` | Fondos con manos en banco | sí | A-completo | nada | 25830d80, 43642aac, 693da07e | - | - | - | none |
| `cf-sw15-cable-curl` | Curl de bíceps en polea baja | sí | A-parcial | nada | 5b5d9f5b | - | d3f1d7a0 | - | none |
| `cf-sw15-cable-lateral-raise` | Elevación lateral a una mano en polea | sí | A-completo | nada | a5b23652, f4f3f29e | - | - | - | none |
| `cf-sw15-cable-pallof-press` | Press Pallof en polea | sí | A-parcial | nada | 576fda0f | - | - | - | none |
| `cf-sw15-cable-tricep-kickback` | Extensión de tríceps hacia atrás en polea | sí | A-completo | nada | 627e69bc, cac84222 | - | - | - | none |
| `cf-sw15-chest-supported-db-row` | Remo con dos mancuernas y pecho apoyado | sí | A-completo | nada | 6b358440, 72059a7a | - | - | - | none |
| `cf-sw15-concentration-curl` | Curl de concentración con mancuerna | sí | A-completo | nada | 36fdf393 | - | - | - | none |
| `cf-sw15-dumbbell-calf-raise` | Elevación de talones de pie con mancuernas | sí | A-completo | nada | 2a87e680, 92d9276c | - | - | - | none |
| `cf-sw15-front-squat` | Sentadilla frontal con barra | sí | A-completo | nada | 940bc01f, fbdb4eac | - | 062f6181, 19973783, f16e4773, fd1ce75c | - | none |
| `cf-sw15-hack-squat` | Sentadilla en máquina hack | sí | A-parcial | nada | 3c3e7b2a, ea574432 | - | - | - | none |
| `cf-sw15-leg-curl` | Curl femoral tumbado boca abajo en máquina | sí | A-completo | nada | 0cdc73f7, 38d832eb, 402c5d0d, 71986a5d, 7cad1c6c, b1678151 | - | - | - | none |
| `cf-sw15-machine-calf-raise` | Elevación de talones en máquina de pie | sí | A-completo | nada | 0b54cc72, 13fea812, 3bf319c1, b480aabb | - | - | - | none |
| `cf-sw15-one-arm-lat-pulldown` | Jalón unilateral en polea alta | sí | A-completo | nada | 4f580448, 512ab079, 77b2f150 | - | - | - | none |
| `cf-sw15-plate-loaded-lateral-raise` | Elevación lateral en máquina de discos | sí | A-completo | nada | 28bb5abb, 49acd011, a98a1dbc | - | - | - | none |
| `cf-sw15-reverse-nordic-curl` | Nórdico inverso | sí | A-completo | nada | 4a25b8ef, 6e428200, ad1fc84c | - | - | - | none |
| `cf-sw15-seated-dumbbell-lateral-raise` | Elevación lateral sentado con mancuernas | sí | A-completo | nada | 4a50ecbc, 64932d63, bd3bf1bd, eaf905d7 | - | - | - | none |
| `cf-sw15-seated-single-leg-dumbbell-calf-raise` | Elevación de talón sentado a una pierna con mancuerna | sí | A-completo | nada | 390675fc, 6b724498 | - | - | - | none |
| `cf-sw15-side-lying-hip-abduction` | Abducción de cadera acostado de lado | sí | A-parcial | nada | 7dba45b6, e58908f3 | - | - | - | none |
| `cf-sw15-side-lying-lateral-raise` | Elevación lateral con mancuerna acostado de lado | sí | A-completo | nada | 16a45e00, 6e2b3911 | - | - | - | none |
| `cf-sw15-single-leg-calf-raise` | Elevación de talón de pie a una pierna | sí | A-completo | nada | 36cec83e, 4379c307 | - | - | - | none |
| `cf-sw15-smith-machine-calf-raise` | Elevación de talones de pie en máquina Smith | sí | A-completo | nada | 2146ab1b, 7be0719b, fe1df069 | - | - | - | none |
| `peso-muerto-con-barra` | Peso muerto con barra | sí | P-parcial | nada | - | 0647ce67 | 126d86e1, 171de3a1, a74c1395 | - | sin-defecto-en-muestras |
| `peso-muerto-rumano-con-mancuernas` | Peso muerto rumano con mancuernas | sí | solo-3D/otro | A | - | - | c9ddf338 | 4e26244e, 5dc54f5e | sin-defecto-en-muestras |
| `squat` | Sentadilla | sí | A-completo | A | 07db4ab7, 0b4dc417, 10c82890, 29ec7e16, 331ba5e3, 445b69c7, 55f41349, 6008501f, 943f2d1f, 951e593e, a963a919, e83c6863 | 1987075b, 1cc2677c, 35178d7b, 54aea840, 6b0e83be, 6c26e378 | 50508e8b, 65723d71, 7402f4cf, 7d7ecf8d, 7ee3632e, 85795e93, a6b913c3, ad0f5f25, bc1fd744, c26a61bd, c6f219c3, f64b3d33 | 02110805, 0bde90fd, 1cc393e2, 2b9eb8da, 2d8fbab6, 395b1732, 3c738d38, 3ca4cd9b, 400f69e2, 416a867a, 432d1021, 439f2059, 4a959076, 4ba6a229, 5756498d, 575acb63, 5ec067ae, 8253d464, 9081a62a, aad85113, b4619f50, bfbbef41, db94a5ed, e27b2a35, e59ebb1e, f0466657 | sin-defecto-en-muestras |

## Notas y límites

- Todo el matching es por texto de prompt; hay mezcla de variantes (p. ej. sentadilla con barra frente a sentadilla frontal, curl con barra frente a mancuernas, versiones de máquina frente a sin peso): revisar visualmente.
- Los pares en una sola imagen (2 paneles, "diptych") cuentan como par completo pero requieren recorte; fase `otro` en el CSV.
- Las "Imágenes P" son de hombre en tanque verde o piel morena, no de la mujer de negro de los pares aprobados: mezclarlas rompería la consistencia de personaje.
- Los videos A del 5-7 dic usan 1080p; kling4_0 son 8 s, magi_2 6-10 s, seedance_2_5 6-8 s. Duración y resolución están en la columna notes del CSV.
- No se accedió a proyectos/carpetas (list_projects/list_project_assets) porque el historial completo ya cubre todas las generaciones, y esas herramientas no devuelven prompts ni URLs.
- Las URLs rawUrl son de CloudFront; se asume que siguen vigentes (no se verificó descarga).
