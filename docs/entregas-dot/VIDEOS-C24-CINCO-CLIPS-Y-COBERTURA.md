# Video · candidata 24 · revisión sin créditos (10 dic.)

Base `5d05eb1b31d205d02f26760bad5ddfa9da264c2e` árbol `791a61c901beea05f3bd8b0fd5945fe65ec6b226`. En Windows se recuperaron cinco MP4 de los objetos Git, se decodificaron completos con FFmpeg y se inspeccionaron 11 cuadros por clip. Los cinco son H.264, 1280×720, 24 fps, ≈5,04 s, sin audio. **No se probó reproducción Android/iOS ni se integró.**

| ID (archivo `assets/own-exercises/videos/<id>.mp4`) | Decisión | SHA-256 |
|---|---|---|
| `curl-femoral-sentado` | Retener, 1,0–3,5 s: comprobar apoyo y relación entre rodillo y pila. | `7db502586b694691e36e5eadfde55a66267b7e42ff0f9173dd6e4ca437a59bee` |
| `pantorrilla-en-maquina-de-pie` | Retener, 1,0–3,0 s: no queda claro el apoyo. Evaluar encuadre existente antes de retomar. | `fd760de7ade5d22dae44ff3ae748b83dc2d47fd684a27d2e31a0df926f4b298a` |
| `pantorrilla-en-maquina-sentado` | Rechazado, 1,5–3,5 s: los pies pierden apoyo. | `98d2dcf141782c1ab71ff2cf526f74bcfbd7390567ed9fe1c4081894cc0adc5b` |
| `peso-muerto-rumano-en-smith` | Candidato a reutilizar: recorrido/retorno completos. No mezclar con el par fotográfico #68. | `f9f0b5b4ba579e66bb818b54aa245164ee6dc19ff43ef50280422cd4d6bf3f57` |
| `press-vertical-con-barra` | Candidato a reutilizar, aceptado sin audio por Claude; discos ajustados al borde 2,0–3,5 s, no recortar más. | `4ea1e56a277c0818118769e69fc107e23cf641f66a1bcb0ba6f0074cba8f938e` |

## Cobertura exacta de enlaces C24

De 142 fichas mostradas (138 propias + 8 retos − 4 alias absorbidos), `exerciseVideoIndex.ts` deja 50 con enlace visible, 15 con enlace retenido y **77 sin enlace** (27 previas + 50 nuevas según `own-exercises-extra.json` y `id_nuevo` del CSV). Son categorías excluyentes. Los 5 vídeos anteriores figuran en retenidos en el código. Visible no significa reproducción probada; sin enlace no significa que no existan clips en Drive o ZIP históricos. Antes de contar como producción, comprobar también encogimiento con mancuernas, flexiones con rodillas apoyadas y press plano con mancuernas, que ya tienen candidatos históricos.

| Escenario, no orden de producción | Wan · 7,50 cr/clip | Kling · 12,50 cr/clip |
|---|---:|---:|
| Piloto 5 hipotético después de reutilizar | 37,50 | 62,50 |
| 50 nuevas sin enlace, si ninguna reutiliza | 375 | 625 |
| 77 sin enlace, si ninguna reutiliza | 577,50 | 962,50 |

Tarifas históricas de `PLAN-VIDEOS-TODOS.md` para 720p, 5 s, no cotización vigente. Saldo ≈273,8 reportado (no comprobado en cuenta): hasta 36/21 respectivamente sin retomas. No sumar los 15 retenidos automáticamente: revisar por defecto y autorizar la tanda. Para cada clip: apoyos/agarres y equipo estables, recorrido completo, retorno y bucle sin saltos, sin cortes no intencionales. **Gasto cero.** 

### IDs exactos sin enlace, preexistentes (27)
- `cf-sw15-band-pull-apart`
- `cf-sw15-banded-fire-hydrant`
- `cf-sw15-banded-standing-curl`
- `cf-sw15-banded-standing-hip-abduction`
- `cf-sw15-barbell-rear-delt-row`
- `cf-sw15-bench-dips`
- `cf-sw15-cable-curl`
- `cf-sw15-cable-lateral-raise`
- `cf-sw15-cable-pallof-press`
- `cf-sw15-cable-tricep-kickback`
- `cf-sw15-chest-supported-db-row`
- `cf-sw15-concentration-curl`
- `cf-sw15-dumbbell-calf-raise`
- `cf-sw15-front-squat`
- `cf-sw15-hack-squat`
- `cf-sw15-leg-curl`
- `cf-sw15-machine-calf-raise`
- `cf-sw15-one-arm-lat-pulldown`
- `cf-sw15-plate-loaded-lateral-raise`
- `cf-sw15-reverse-nordic-curl`
- `cf-sw15-seated-dumbbell-lateral-raise`
- `cf-sw15-seated-single-leg-dumbbell-calf-raise`
- `cf-sw15-side-lying-hip-abduction`
- `cf-sw15-side-lying-lateral-raise`
- `cf-sw15-single-leg-calf-raise`
- `cf-sw15-smith-machine-calf-raise`
- `press-de-pecho-en-el-piso`

### IDs exactos sin enlace, nuevos (50)
- `buenos-dias-barra-libre`
- `buenos-dias-smith`
- `crunch-rodillas-polea`
- `curl-femoral-arrodillado-maquina-unilateral`
- `curl-inverso-barra`
- `curl-inverso-polea`
- `curl-predicador-barra`
- `curl-predicador-inverso-barra`
- `curl-predicador-inverso-polea`
- `curl-predicador-polea`
- `dominada-frontal-supina`
- `duck-hack-maquina`
- `elevacion-frontal-pie-barra-recta`
- `elevacion-frontal-unilateral-mancuerna`
- `elevacion-gluteo-isquiotibial-disco`
- `elevacion-piernas-banco-inclinado`
- `elevacion-piernas-cadera-banco-inclinado`
- `elevacion-piernas-cadera-colgado-rodillas-flexionadas`
- `elevacion-piernas-colgado`
- `elevacion-sentada-mancuerna`
- `elevacion-talones-pie-barra`
- `encogimiento-barra`
- `encogimiento-mancuernas`
- `extension-unilateral-rodilla`
- `flexion-lateral-banco-45`
- `flexion-lateral-polea`
- `flexiones-rodillas-apoyadas`
- `fondos-maquina-asistida`
- `fondos-paralelas-no-asistidos`
- `fondos-sentado-maquina`
- `prensa-pantorrillas-acostado`
- `prensa-piernas-vertical`
- `press-arnold`
- `press-hombros-barra-sentado`
- `press-inclinado-barra`
- `press-inclinado-smith`
- `press-plano-mancuernas`
- `press-plano-smith`
- `pullover-maquina`
- `pullover-transversal-barra`
- `pullover-transversal-mancuerna`
- `remo-deltoides-posterior-mancuerna-banco`
- `remo-deltoides-posterior-polea`
- `remo-inclinado-smith`
- `remo-menton-polea-baja`
- `remo-menton-smith`
- `remo-polea-alta`
- `remo-sentado-polea-baja`
- `sentadilla-hack-smith`
- `sit-up-giro-banco-inclinado`

## Cruce histórico: tres IDs con candidatos

Inventario por nombre, equipo, variante, muestras y huellas consignadas por el auditor. No equivale a reproducción continua verificada ni revisión en Android/iOS. Los seis MP4 vienen de `Come_Feliz_61_ejercicios_122_videos_ES_EN.zip`; también se cotejaron `01-inventario-completo-159.csv`, `RECONCILIACION-ID-42.csv`, `AUDITORIA-MOVIMIENTO-48.csv` y los cruces de 27 retenidos.

| ID C24 | Candidatos localizados | SHA-256 | Método de cruce | Estado |
|---|---|---|---|---|
| `flexiones-rodillas-apoyadas` | `assets/come-feliz/exercises/videos/05-flexiones-rodillas-marcos.mp4`; `assets/come-feliz/exercises/videos/05-flexiones-rodillas-mujer.mp4` | Marcos: `39d436b8d3dbace2ed430ecce22e7553c98bed5b4f0f654de572833be48885c0`; mujer: `04205e836cc98002bc8de1a1f5a3351c7072c40af917646ce89d86dd1974f087` | Alias histórico inequívoco por nombre, variante con rodillas apoyadas y archivos del ZIP 61/122; contrastado con `01-inventario-completo-159.csv`. | Candidato por revisar. Archivo localizado; solo cuatro cuadros “LEGIBLE EN MUESTRAS”. Reproducción completa no certificada. |
| `press-plano-mancuernas` | `assets/come-feliz/exercises/videos/25-press-pecho-mancuernas-marcos.mp4`; `assets/come-feliz/exercises/videos/25-press-pecho-mancuernas-mujer.mp4` | Marcos: `5398da0aed296d2e416e52836e5717bef0bf26e8b2a4417a883d8d54d9b4a4a7`; mujer: `065847d1012f5f666f5585e91e85f5fbbd3796ac56914c605ec0ce9faa11d924` | Alias histórico inequívoco por plano y equipo —“press pecho mancuernas”— en el ZIP 61/122; contrastado con el inventario 159. | Candidato por revisar. Archivo localizado; solo muestreo de cuatro cuadros, sin reproducción completa certificada. |
| `encogimiento-mancuernas` | `assets/come-feliz/exercises/videos/30-encogimiento-mancuernas-marcos.mp4`; `assets/come-feliz/exercises/videos/30-encogimiento-mancuernas-mujer.mp4` | Marcos: `85a8e8f8fe07005526295c7663142ef1dd76cc89b3e4b931d8a85c395509b2dc`; mujer: `8def5f539ea1fa93879bea7561fa141a9ea489c5cd8d94c76ee2564b318473de` | Coincidencia exacta de nombre y equipo en el ZIP 61/122; contrastada con el inventario 159. | Candidato retenido para revisión: inventario marcado `REHACER ENCUADRE`; el plano general no permite leer bien el pequeño recorrido escapular. Sin reproducción completa certificada. |

De los 77 sin enlace, 74 no aparecieron en esas colecciones accesibles. No son faltantes absolutos: el inventario histórico de Drive no estuvo accesible en esa revisión. Cinco de los 15 retenidos tienen evidencia en este informe; diez aún requieren el índice exacto de C24 y sus archivos. No deducir números de compra ni rebajar el presupuesto por candidatos sin revisar. Sin generación ni gasto.
