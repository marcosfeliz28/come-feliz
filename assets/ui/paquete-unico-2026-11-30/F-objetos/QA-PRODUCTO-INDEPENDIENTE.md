# QA de producto independiente — F objetos

Fecha: 2026-11-30  
Alcance: IDs 60–64 y 67–75; catorce másteres PNG, veintiocho derivados WebP y la lámina conjunta de control claro/oscuro.  
Nivel de prueba: **archivo estático**; no acredita integración, app, teléfono, accesibilidad nativa ni publicación.

## Dictamen ejecutivo

- **14/14 másteres: PASS de archivo.**
- **28/28 derivados 168/336: PASS técnico de archivo.**
- **Lectura equivalente a 56 px en crema y bosque: PASS visual.**
- **IDs 67–69: PASS; están completos y diferenciados.**
- **Integridad: PASS; SHA256SUMS-F.txt coincide con todos los archivos que enumera.**

Ningún PASS de este informe autoriza integración o publicación.

## Resultado por pieza

| ID | Pieza | SHA-256 máster PNG | SHA-256 WebP 168 | SHA-256 WebP 336 | Dictamen y evidencia |
| ---: | --- | --- | --- | --- | --- |
| 60 | Plato | 3095a7d0cd51f04f2180c5c06d1e03a114c3e02c1fc2563bab9c330c301741df | 933bbda990e26f801ee5822c4ba1610db9461bee8ff8f9a24699409994b17b36 | 55c29e9443d6696c83606faac151ed8698ac7b0cbf37b31d805d1fe8dd4c85e5 | **PASS.** Plato, tenedor, cuchillo y servilleta legibles; semántica de comida. |
| 61 | Copiar día | 21b54eb902985e3b9b09e69ad8de587c8963340eb8103c42a78f8988b62e5be4 | 07bd638c105bb99cc5d9da0269c8901a5c70bb04c9d31870fd442a0d11ab4b6b | 54b6b62df7d096af9ccb25d0f87b459c712f20361c88e0811f84d59a3ceea2a8 | **PASS.** Calendario físico reconocible y distinto de cuaderno/receta. |
| 62 | Crear alimento | 75c74eab35c41055802729e01c768b69eca82deccfd55c6891c2d2a3c47bc56a | 64cf55b57f4195d8e87c3dd66b7faf8b3c9f8709a4329d8650496842ac068eb9 | 4c53013319bb6c671ddad6ae6eeac95805de559289840f375262cfd1dd0ccdf9 | **PASS.** Libreta verde y lápiz comunican creación/registro. |
| 63 | Crear receta | ddf2989dc46f2326fc25530e4d8cfc54a84daa81bd2a882aec9c064fdb3dc804 | 8cfdb26a5f16929967a155aafd0ae3ac07136e6a5359702076967e4dc5b70b4c | 3d3833a5cc1af0e1d1df9820de2961555d5f4c60eb241b01e292d9aea0fa15a1 | **PASS.** Recetario físico crema con relieve de plato/hoja; no depende de texto. |
| 64 | Buscar | 67ebaba2f8e5ba8abfe9b15d21f9004246b943505d16a3d8ed234ab369cb8b27 | 5aae53bf953630c1ccc8747245b70548d5ed517645936079c02e2dc9083987e9 | 44941e8e3d7820952cd964b2599460ba5b1169aad3df0b957f84bbeca77a361f | **PASS.** Lupa aislada inequívoca y legible a 56 px. |
| 67 | Rama real | 25de72528678ad46a3611bb64f2b442bd976798ae7ea42714c74a5782b857229 | 54aa400c5a81478c9a181089329b5173b297931779a74aa206005af5cd925abd | 02a2cee25665e9ca9729f158e4cae484d33a08d28c47c03fc8907d066dcfbdc6 | **PASS.** Rama completa, tallo y ocho hojas visibles; fotografía natural, sin corte. |
| 68 | Sin resultados | 676124660526a07b9faac04178f9e297f5acd8e4043078977c7784eec91a5d04 | 4fcd29b66b4d82342baae6b4f6a5f2e788e458cfe3ec0edc9a7851d664e52cea | fbdae1d3ef66c64bd702be9fb3303ce5b747db8dda8c6da78f277640a3207fa8 | **PASS.** Plato vacío y lupa completos; el contexto vacío lo diferencia de Buscar. |
| 69 | Búsqueda vacía | 0b2e0187da3c5621407fed3ff8f73830de23743d137dfac665a4210bdee24cfe | 006f3b82a4b09518652802125794914134d2a27aeb3856a67ffe98310a62b447 | f51cebf038208e708ba30eb16967dbccc703fa8af1ae82d47407cd06e185e63e | **PASS.** Cajón abierto y vacío completo; significado de ausencia y semántica propia. |
| 70 | Perder peso | 875aa34dd2438b5bf692d7a91c4b5a4a6b9f049c8c4c2da31ffdc231371a847f | c9a4d937ee07e1b6f378ad581bca0fb03fab9ad2dc3336b75817890499208e32 | f5ca35c785afd9b8d9abb5328ea2115550c22d8d8fea33288d984f7772a5c319 | **PASS.** Báscula y cinta métrica legibles sin cifra o promesa. |
| 71 | Mantener peso | 1eb9055fa3f145851427beb145193a455319b9150f81d1947eb6d9f921a3dcb9 | 331a37718961539158972a43eda16d2b786911c89b7a469108f964d817e56364 | 6eb46bd38af9218fa26209512bd269fb07668db1ac54cb23e58b9e3fa4201222 | **PASS.** Balanza nivelada comunica estabilidad y se distingue de la báscula del ID 70. |
| 72 | Ganar músculo | 45114cd8d73fce7c98377efd1243eddad9daf8e1e2454d0590131e459b3a6647 | e30c50f669d31102fe640f778b15a1851b277964d8f9794dcc75a7a37af7c96a | 8803df08ded0c8d768edbf138dbaee088d32484d965ac7f40c6c4290ba18e839 | **PASS.** Mancuerna y batido reconocibles; no hay marca, dosis ni afirmación. |
| 73 | Modo sencillo | 53d732835b3d2fd1a9de7770336d9196408c38c58909cad0582898e82d39d3e5 | 4114625552154f152d984431988afbd6443f4b511d8fd71638e968e80213362b | 8777fc8867328c4cada16584d2e7afb3cceb90727da3cb0ce8c35b4e6bb4080f | **PASS.** Cuaderno cerrado con hoja; composición simple y reconocible. |
| 74 | Modo avanzado | 17b6a9e4e126a8d9d9a66c1e5ab4cc9754d5a8c432fa1e268be0274ea964a189 | f2676b10a0006c9bdcf33a16aec7975b4d09f825dd655bdbfb2f483d70df9b60 | c5a6deadc2621881e73b18019a2612946752b8c4feea6500e44fb6ed69f98cf8 | **PASS.** Cuaderno abierto, cinta y reloj aportan mayor complejidad que el ID 73. |
| 75 | Plan PDF | ab197a10241b2d4d7070180633d5cd7ff2bc99a421ec65de25589d7ece02d1a6 | ad63fc6019459af791942c4c439d0effabf9fc3076b7711804978899bc28572b | c524994b9bea9ecd692f13531882240aa55990cb5475e18e42d18408e74a5188 | **PASS.** Carpeta/documento físico completo, sin texto diminuto o logotipo. |

## Dimensiones, alfa y márgenes

- Los catorce másteres son exactamente 1024 × 1024, PNG RGBA de 32 bits.
- Todos contienen alfa real con rango 0–255; las esquinas y el fondo son transparentes.
- El margen transparente mínimo observado es 55 px. No hay objetos pegados al lienzo.
- Rangos de margen por pieza: 60 (55–56), 61 (55–60), 62 (55), 63 (55–56), 64 (55–59), 67 (62–66), 68 (62–75), 69 (62–72), 70 (55–62), 71 (55–57), 72 (55–57), 73 (55–56), 74 (55–79), 75 (55–65).
- Los catorce WebP “168” son 168 × 168 y los catorce WebP “336” son 336 × 336.
- Los veintiocho WebP usan contenedor VP8X con bandera de alfa activa.
- No se observan objetos cortados ni sombras/base truncadas.

## Lectura a tamaño móvil y temas

La lámina QA-claro-oscuro-F-completo.png mide 2048 × 1680, RGB, SHA-256 3918f20ce7fa6c3b982b1bf490a09447dd3fc15a0b2cb43ad4b303b3586818ff.

- Presenta los catorce objetos en tamaño grande y en lectura equivalente a 56 px.
- Sobre crema, los objetos bosque, terracota, latón, madera y cerámica mantienen borde y volumen.
- Sobre bosque, los objetos claros y metálicos conservan silueta; los elementos verdes se separan mediante material, luz y borde.
- A 56 px se preserva el significado principal de cada objeto. Los detalles finos se simplifican, pero no son necesarios para identificar la acción/estado.
- 64 y 68 comparten lupa, pero 64 es búsqueda aislada y 68 incorpora un plato vacío; 69 usa un cajón vacío. Las tres funciones no se confunden en la lámina.
- 73 y 74 se distinguen por libro cerrado/simple frente a libro abierto con instrumentos.

## Texto, marcas y afirmaciones

- Ningún objeto contiene texto funcional, dosis, cifras clínicas, marcas comerciales o logos de terceros.
- No aparecen marcas de agua, envases identificables ni claims de salud.
- Los títulos de la lámina son rótulos de QA externos a los activos; no forman parte de los másteres o derivados.

## Integridad y límites

- SHA256SUMS-F.txt: SHA-256 c5682867a43c0e20c1ae61d5be64f1ed8154c865570d584b8e41aa3afa7c84d7.
- El manifiesto coincide con todos los archivos que enumera.
- Este pase no modificó ninguna imagen ni src; solo crea este informe independiente.
- No se probaron los objetos dentro de la app, en teléfono, con escalado del sistema, animación, interacción o compresión posterior.
- El PASS de archivo no autoriza integración ni publicación.
