# Conciliación de diseños 55–75

Fecha de corte: 30 de noviembre de 2026.  
Base Git revisada: `chatgpt/visual` en `3ad43217b33794b2e596f5c3ae3622a5e4e40fd3`.

## Alcance y estados

Esta matriz concilia la tabla C original con la instrucción posterior de Marca en movimiento y la selección de la identidad C. No integra ni publica archivos.

- **G**: existe el archivo exacto solicitado, no solo uno parecido.
- **A**: Marcos aprobó esos bytes o la identidad indicada. La aprobación del logo no aprueba automáticamente todas sus composiciones.
- **I**: esos bytes están conectados en la app.
- **P**: existe prueba en app o teléfono. Un `PASS` de archivo no cuenta como prueba nativa.
- **Pendiente exacto**: falta la pieza descrita en la tabla 55–75, aunque exista un recurso relacionado.

## Matriz exacta

| ID | Descripción de la pieza exacta | G | A | I | P | Ruta, SHA-256 y evidencia comprobada | Duplicado, reemplazo y pendiente exacto |
| ---: | --- | :---: | :---: | :---: | :---: | --- | --- |
| 55 | Icono principal de la app | Sí | Logo C sí; composición de plataforma no separada | No | Archivo PASS; app/teléfono no | `assets/ui/marca-v3/plataforma-C/ios-icon-1024.png` · `A74F9DBB3ED3236DE5B1E7C87D65AEC2BC9D922EB77DA090DEB0311ABFF0B0FB`. Fuente C: `produccion-C/C-cf-tenedor-1024.png` · `92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021`. | **Reemplazado por logo C.** El archivo actual `assets/icon.png` sigue siendo otro byte (`2F9EFBC237117488AF54A868A5BD6F9974E2E148F2656F1AAA4D496D20BDD634`); falta conexión y prueba de tienda/dispositivo. |
| 56 | Android adaptive: foreground, background y monochrome | Sí | Logo C sí; derivados no aprobados por separado | No | Archivo PASS; máscaras/dispositivo no | `android-foreground-1024.png` · `BEB0A906A9E07EC4ECB832BC94029D5B541E6C5FA244C43311A374C8C9D6AC90`; `android-background-1024.png` · `1825573FB72D3C266AFCE289A6A870C7F61D241C71C45A0B3F5B486D5F56D042`; `android-monochrome-1024.png` · `418B5A494699C058E9265ED45DA9CA5A04CECC41D4A5151C9B597BB07E14E7F7`. | **Reemplazado por logo C.** Los tres archivos actuales de `assets/android-icon-*` tienen otros hashes. Faltan máscaras circle/squircle/rounded/teardrop, themed icon y Android real. |
| 57 | Splash con símbolo solo, fuente transparente y pruebas claro/oscuro | Sí | Logo C sí; aplicaciones no separadas | No | Archivo PASS; app/teléfono no | `splash-symbol-transparent-1024.png` · `D3D3350323A51F39339F8D2C0BB4D8493FD44EC6FA93C11FB7ECE8B9823DC223`; claro · `6A9451533763D2068EF27A532612935ABD8A6D55941CE4E6A5062554C321942C`; oscuro · `003EFFD71A58C0318B7112D89403450A55954E2842456589BCD46E17CE0AE9BB`. | **Reemplazado por logo C.** El `assets/splash-icon.png` vigente tiene hash `123BEC76EFBF006ED2E77B33151A7355C54F2D405E366698F559816B2BC68BF6`; falta integrar fondo por tema y comprobar flash, recorte y movimiento reducido. |
| 58 | Icono de tienda, exportación de la identidad elegida | Parcial | Logo C y derivado 512 sí; uso Store no separado | No | Archivo PASS; tienda/dispositivo no | `assets/ui/marca-v3/produccion-C/C-cf-tenedor-512.png` · `AE3A9E16DE7B2452288E6C72D69294039782691CA1E85B183985C12D5A93B003`. | **Reemplazado por logo C.** Existe el derivado 512 transparente, pero falta definir/verificar el compuesto opaco exigido por la plataforma y probarlo en la ficha de tienda. |
| 59 | Feature graphic 1024×500 con identidad C y zona libre para texto | No | No | No | No | No se encontró archivo exacto ni hash. `APLICACIONES-C-ENTRADA.md` solo contiene una especificación candidata, no el raster final. | **Pendiente exacto.** Debe usar logo C; no reconstruirlo desde una lámina ni sustituirlo con una captura. |
| 60 | Arma tu plato: plato dividido y tres alimentos reales | No | No para la pieza nueva | No para la pieza nueva | No para la pieza nueva | En la rama de implementación existe el recurso anterior `assets/icons/registrar/registrar-arma-tu-plato.png` · `1C59F3BA9071C391DD8D0203349B7D6BBF4EFE52766EA6568DFE1B413D9D486B`, integrado en `a377826a`; sus derivados anteriores son `4AB9C01DFA0CC82BB4288E87C943A3F7B2F2E9242C5FA7A19406AE557C34F860` y `43CA19A10D4084889BAD73D2BD0A97825E7B391C89C38DAB8DEE574617924B71`. | **Duplicado funcional, no visual exacto.** El recurso anterior no acredita la nueva fotografía real solicitada. Pendiente reemplazo; no duplicar la ruta o la acción. |
| 61 | Copiar un día: dos hojas de calendario superpuestas | No | No para la pieza nueva | No para la pieza nueva | No para la pieza nueva | Duplicado anterior en rama de implementación: `registrar-copiar-dia.svg` · `DA3265E66F47729C6DBE2B9976AFDFC86EB4C38EEF84CFA0B25B4504629EE167`, integrado en `a377826a`. | **Duplicado funcional plano.** Pendiente objeto real exacto; conservar destino y texto existentes. |
| 62 | Crear alimento: frasco de vidrio con etiqueta vacía y lápiz | No | No para la pieza nueva | No para la pieza nueva | No para la pieza nueva | Duplicado anterior: `registrar-crear-alimento.svg` · `616FCB658EC1A41A0EB04EE5B5FA37FA54D8A3F609D5B38F1545142E48699F99`, integrado en `a377826a`. | **Duplicado funcional plano.** Pendiente fotografía/objeto exacto, sin marca ni texto incrustado. |
| 63 | Crear receta: olla pequeña y cuchara de madera | No | No para la pieza nueva | No para la pieza nueva | No para la pieza nueva | Duplicado anterior: `registrar-crear-receta.svg` · `27BBDAB3E9819AD9B681EE9BA73C0E216FA2B35A05A64C0E1D5BF561460E13C4`, integrado en `a377826a`. | **Duplicado funcional plano.** Pendiente objeto real exacto. |
| 64 | Buscar: lupa de latón con mango de madera | No | No para la pieza nueva | No para la pieza nueva | No para la pieza nueva | Duplicado anterior: `registrar-buscar.svg` · `88658A46074641CA98AD575DA6F0ABF2F1A32096CDF1B3EC370445C76E206FA6`, integrado en `a377826a`. | **Duplicado funcional plano.** Pendiente objeto real exacto. |
| 65 | Mapa muscular frontal, hombre completo sobre transparente | No | No | No | No | Recurso funcional relacionado: `assets/atlas/atlas.html` · `F965AD2CF992DBBEE3FA6FDE162E7A17B7CDE8BB7798EC20E3C7A4CFD27AD4C8`. | **No es equivalente.** El atlas existente no es la foto transparente solicitada. Pendiente exacto; no reemplazar el atlas animable ni presentar una imagen 2D como 3D. |
| 66 | Mapa muscular posterior, hombre completo sobre transparente | No | No | No | No | Mismo atlas funcional relacionado: `assets/atlas/atlas.html` · `F965AD2CF992DBBEE3FA6FDE162E7A17B7CDE8BB7798EC20E3C7A4CFD27AD4C8`. | **No es equivalente.** Pendiente vista posterior exacta y correspondencia anatómica; mantener atlas/vídeos existentes. |
| 67 | Rama verde decorativa, vista cenital, fondo transparente | No | No | No | No | No se encontró archivo exacto ni hash. | **Pendiente exacto.** No confundir con hojas o follajes de otros lotes aprobados para otros destinos. |
| 68 | Sin resultados: lupa sobre plato vacío | No | No | No | No | Relacionados, no equivalentes: `higgsfield-objetos-2026-11-29/plato-vacio-336.webp` · `A96B0DB5C3BAD0E8A7BB38101D77EEA9057ACFB361E96F9398202F374772BCD9`; `higgsfield-tanda3-2026-11-29/lupa-plato-336.webp` · `2FE99DDEBB57B4DD8DD606D2C07CDDB271EE25924194118FBEB11681A1F5B15E`. | **Dos duplicados parciales no forman la pieza.** El segundo contiene comida. Pendiente una composición exacta; no ensamblar silenciosamente. |
| 69 | Búsqueda vacía: cajón de madera abierto y vacío | No | No | No | No | No se encontró archivo exacto ni hash. | **Pendiente exacto.** |
| 70 | Bajar peso: báscula y cinta métrica | No | No | No | No | Relacionados separados: `higgsfield-tanda3-2026-11-29/bascula-336.webp` · `4E08F61364ED4D236222D4E9829E98FF35AC9D0DD1C464E5CB5A710907A64CB7`; `higgsfield-objetos-2026-11-29/medidas-168.webp` · `63AA6B56E68FC8BCEE56EB2BBC5D8DC26DF8D22A7D082E138D60ED016690ABE2`. | **Duplicados parciales.** Pendiente objeto combinado exacto; no inferir aprobación por separado. |
| 71 | Mantener peso: balanza de latón equilibrada | No | No | No | No | No se encontró archivo exacto ni hash. | **Pendiente exacto.** |
| 72 | Subir peso/músculo: mancuerna pesada y batido | No | No | No | No | Relacionado no equivalente: `higgsfield-tanda3-2026-11-29/cuaderno-mancuerna-336.webp` · `E29B6A61075C629F5A49CB15BFF6EC7D4CF194B1C0A723D4F8E5FFF542CDAEAD`; su ficha lo marca `SIN COLOCAR`. | **No es el mismo concepto.** Pendiente mancuerna + batido exactos. |
| 73 | Modo simple: cuaderno cerrado y una hoja | No | No | No | No | Hay cuadernos de otros destinos, pero ninguno coincide con la composición exacta comprobada. | **Pendiente exacto.** No reutilizar `cuaderno-marcador` o `dos-cuadernos` por parecido. |
| 74 | Modo avanzado: cuaderno abierto, cinta y cronómetro | No | No | No | No | Relacionado parcial: `higgsfield-objetos-2026-11-29/medidas-vacio-336.webp` · `8A6E5C711FBBE93D28CFC78FE3C5C612124F310A98F4A097596BA65C4F874FCD`; carece de la composición exacta. | **Pendiente exacto.** No sirve como sustituto automático. |
| 75 | Plan PDF: carpeta de cuero, papeles y clip | No | No | No | No | Relacionado no equivalente: `higgsfield-tanda3-2026-11-29/tabla-plan-336.webp` · `35CF03A5E086721F6313CFF1C5C31A991D7D11FC6E298DED0E94AE51C90E93D9`. | **No es carpeta PDF.** Pendiente exacto; no confundir con la fila Planes ya instalada. |

## Resultado consolidado

- **Identidad C:** el máster exacto y sus derivados de producción están aprobados. Los destinos 55–58 ya tienen archivos C utilizables o parciales, pero ninguno está conectado o probado de forma nativa. El 59 sigue sin raster final.
- **Piezas 60–75:** no se encontró ningún archivo nuevo que cumpla exactamente su descripción. Los objetos antiguos o instalados que aparecen en la tabla son solo duplicados funcionales o conceptuales.
- **Riesgo de duplicación:** 60–64 ya tienen acciones e iconos anteriores en la rama de implementación; 65–66 ya tienen un atlas funcional; 68, 70 y 72–75 tienen objetos relacionados en otros lotes. Ninguno debe instalarse dos veces ni declararse equivalente por nombre.
- **Prueba:** la ficha `PLATFORM-C-SPEC.md` acredita dimensiones, alfa, zona segura y revisión visual de archivo. Siguen pendientes integración, máscaras nativas, temas del sistema, dispositivo y tienda.

## Fuentes y límites

- `LISTA-C-Y-REPARTO.md` · SHA-256 `94BB7D081E1AD8DA8C009904033E89D19EC12BE4CD0540839FAA7580DBAA1442`.
- `MARCA-EN-MOVIMIENTO.md` · SHA-256 `1EB46996A3A6533B8B1F234239F851EEF7C0D2EA39D86030FF43FC58EC5FACC5`.
- `assets/ui/marca-v3/produccion-C/MANIFIESTO.md` y `assets/ui/marca-v3/plataforma-C/PLATFORM-C-SPEC.md`.
- Integración anterior de Registrar: commit `a377826a`; se cita solo como duplicado funcional y no como cumplimiento de 60–64.
- Manifiestos relacionados: `assets/ui/higgsfield-objetos-2026-11-29/FICHA.md` y `assets/ui/higgsfield-tanda3-2026-11-29/FICHA.md`.
- No se abrió ni alteró `src`; no se generaron imágenes; no se realizó integración, prueba nativa ni publicación.
