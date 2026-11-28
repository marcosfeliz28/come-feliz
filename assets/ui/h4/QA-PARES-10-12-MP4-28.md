# H4/B2 · reproducción local de dos pares no repetidos · 28 nov 2026

**Alcance.** En `chatgpt/visual` `97b774a` y Claude `3047d18`, el inventario `docs/videos-ejercicios/inventario-122.json` tiene 122 MP4 para 61 movimientos y dos personajes. Los cuatro informes previos `QA-*.md` de esta carpeta nombraban 19 MP4 únicos: pares completos `01–09` y solo Marcos de `28`. Quedaban 103 sin informe de reproducción local; este pase toma los pares `10` y `12`, ausentes de esos informes. Tras este pase, quedan 99 sin este tipo de prueba: 49 pares completos (`11`, `13–27`, `29–61`) y `28-remo-unilateral-banco-mujer.mp4`. Esa cuenta **no** significa que los 23 revisados estén aprobados por técnica o instalados. El inventario marca los cuatro de este lote `coach_approved=false` y `user_reviewed=false`.

Se releyeron las guías vivas antes de cada archivo; se verificaron SHA-256 del inventario y blobs idénticos en las dos ramas. Copias temporales se sirvieron solo por `127.0.0.1`. Chrome local reprodujo cada MP4 completo a velocidad normal hasta `ended`, sin `MediaError`; se capturaron 24 imágenes durante la reproducción de cada uno y se inspeccionaron 20 repartidas por todo el ciclo. Resolución fuente 1280×720, sin audio según inventario. Una primera tanda basada en `seeked` mostró cuadros aún no actualizados por el decodificador; se descartó para el juicio visual. Una comprobación separada a 4× registró 55–56 cuadros descartados por Chrome headless; esa métrica no acredita ni invalida la fluidez a 1×. El dictamen usa exclusivamente la captura durante reproducción a 1×. No se inspeccionaron los 144–146 cuadros uno por uno ni se probó la app o el teléfono.

Lectura de guías repetida para 4/4 archivos, mismo SHA-256 en cada pase:

| Guía | SHA-256 |
| --- | --- |
| `assets/AGENTS.md` | `b5528cca2e36b4e004752c5a4665c6b9abd0a91458569897f5dfabfdb00406e3` |
| `assets/ui/PROMPT_EDITORIAL_MAESTRO.md` | `c358f09f31067112df9093ad9132f8e30033f04538be0b4d33b107ea2967666a` |
| `assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md` | `f49e0ed8f34392449c7c4f9eba13aa482003d4d8489a69552d1e267e728e0456` |
| `assets/ui/COME-FELIZ-IMAGE-AUDIT.md` | `5fa85dd3a706d97685b9899e52c647a6c670c61965d11debb2972454796c9702` |
| `.agents/skills/come-feliz-editorial/SKILL.md` | `7b6b94e93618bb39418f50075d05e41ec3722463bedd81669ae7e7b57e985cab` |
| `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/PROMPT-POR-PIEZA.md` | `fb083c44a01e53e93c7216ec7d5b116c1abae45277eb4d98e7c83ca1433b6195` |

| Archivo exacto · blob Git · SHA-256 | Lectura local y observación | Dictamen |
| --- | --- | --- |
| `10-hip-thrust-marcos.mp4` · `0ee29e86a593c6b7095df008c6f5859c56d93723` · `c1b3820fa0b5bc75c413712b205f730111cace9ea189af8d33df3e924394ca17` | 769 390 B; 6,000 s. Cadera baja → extensión cerca de 2,8–3,3 s → regreso; pies y banco permanecen apoyados, mancuerna sobre la cadera. | **REVISAR para la ficha conectada.** El medio es hip thrust **con mancuerna**; `empuje-de-cadera-con-barra` pide barra acolchada. |
| `10-hip-thrust-mujer.mp4` · `9b15cae520657f4c4d4a84cfe9a51ff85c332b34` · `3528b7ca8cae33c8235b8a8a0fd1845c4c9ea815426d1699c8e6a123a80306cc` | 670 376 B; 6,083 s. Misma elevación y descenso; cabeza, calzado, banco y peso permanecen en el cuadro. | **REVISAR para la ficha conectada:** también usa mancuerna, no barra. |
| `12-patada-cuadrupedia-marcos.mp4` · `74c92374f955530199df108adcd9f769094d9cd3` · `5010f8f47be57b041ceb8e5463f2f8f42010b18c58cb0008a5b9f3cafc16449a` | 707 641 B; 6,042 s. Inicio sobre manos/rodillas → rodilla doblada se eleva ~1,5–3,5 s → vuelve; apoyos y calzado visibles. | **PASS visual muestreado** del movimiento identificado; revisión técnica del coach pendiente. |
| `12-patada-cuadrupedia-mujer.mp4` · `c60a9d881c72796713ead7a356deaee620da234e` · `9c929a7a731a178562c91e231537b7b54a55c71bcaec2c298cafbab4f98d5483` | 557 293 B; 6,042 s. Eleva y baja una pierna con rodilla flexionada ~2,2–4,7 s; manos y rodilla de apoyo visibles. | **PASS visual muestreado** del movimiento identificado; revisión técnica del coach pendiente. |

## Cotejo con el catálogo real

En Claude `3047d18`, `src/lib/exerciseVideos.ts` enlaza `hip-thrust` con `empuje-de-cadera-con-barra` y `patada-cuadrupedia` con `patada-de-gluteo-en-cuatro`; ese archivo y los MP4 no cambiaron desde `43ebd32`. El mapa `docs/MAPA_VIDEOS_EJERCICIOS.md` ya reconoce que `10` usa mancuerna donde la entrada propia usa barra; la ficha y sus pasos siguen diciendo «barra acolchada» / «padded bar». Es una diferencia de implemento que la persona ve mientras sigue instrucciones. **No presentar `10` como demostración exacta de barra**: Claude debe resolver el contrato de la ficha con el propietario antes de conservar ese enlace; mientras tanto no sustituir un MP4 por otro movimiento parecido. La elevación de `12` coincide con el paso de levantar un muslo con rodilla doblada; el clip muestra una sola pierna y el paso escrito indica cambiar de lado al terminar. No atribuir al video una alternancia que no se ve. La vista lateral no permite verificar toda rotación de pelvis.

## Tres pases sobre los bytes citados

- **Autor técnico · ChatGPT:** PASS de identidad/hash y reproducción local 1× para 4/4. Inspección de las cinco fases y 20 muestras por archivo. Para uso en la ficha `empuje-de-cadera-con-barra`, `10` queda REVISAR por equipo distinto; `12` queda PASS visual muestreado, con técnica pendiente.
- **Editorial independiente:** abrió los cuatro MP4 y las cuatro láminas temporales de 20 cuadros por clip; confirmó metadatos y observó una captura durante reproducción del `10` masculino. Informó PASS visual en la muestra de 4/4, sin deformación evidente a esa escala. La continuidad visual directa de cada clip quedó **NO VERIFICADA** por ese revisor; su PASS no cubre todos los cuadros.
- **Producto independiente:** cotejó los cuatro SHA y blobs con el inventario y abrió las cuatro láminas. `10` REVISAR en ambas variantes por barra/mancuerna; `12` PASS para elevación y regreso muestreados, sin alternancia demostrada. No hizo prueba nativa ni clínica.

El gasto de créditos de generación en esta pasada fue **0**. Los registros de reproducción y las copias de cuadros son temporales; los MP4 originales no se modificaron. Falta validación del coach, reproducción por ruta en iOS/Android, selección de variante, encuadre a 320/390 y continuidad óptica cuadro a cuadro. Ningún PASS de este documento equivale a aprobación de Marcos, integración o prueba de dispositivo.
