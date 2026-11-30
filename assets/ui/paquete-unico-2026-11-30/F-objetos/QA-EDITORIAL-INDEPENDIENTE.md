# QA editorial independiente — F objetos finales

Fecha: 2026-11-30  
Alcance: IDs 60–64 y 67–75; 14 másteres PNG RGBA 1024 × 1024, 28 derivados WebP 168/336 y la lámina `QA-claro-oscuro-F-completo.png`.  
Dictamen: **PASS — 14/14 familias** como candidatos editoriales de archivo.

## Comprobaciones independientes

- Abrí los catorce másteres y los veintiocho derivados actuales; todos decodifican, conservan alfa y miden lo declarado.
- Los másteres tienen margen transparente real en los cuatro lados: el mínimo observado es 55 px y no hay objetos cortados.
- Los derivados conservan margen: mínimo 7 px en 168 y 16 px en 336. No hay recortes de utensilios, hojas, tapas, cintas, platos ni sombras esenciales.
- Revisé cada objeto sobre crema `#F3E9D7` y bosque `#10201B`. La lámina final muestra además reducción directa de cada máster a 56 px; las catorce siluetas siguen identificables.
- Los materiales se leen como físicos: cerámica moteada, acero, latón, madera, cuero/tela, papel, vidrio y follaje natural. No observé plástico brillante de juguete, dibujo plano ni anatomía sintética.
- No hay texto incrustado, marcas, logotipos, dosis, sellos ni afirmaciones de salud en ninguno de los objetos.
- Las familias próximas son distinguibles a 56 px: 64 es una lupa aislada; 68 añade plato vacío; 69 usa un cajón abierto. 70/71/72 separan bajar, mantener y ganar por báscula+cinta, balanza y mancuerna+batido. 73/74 separan modo sencillo y avanzado por libreta cerrada frente a libreta abierta con cinta/reloj.

## Resultado por familia

| ID | Pieza | Dictamen | Evidencia editorial y técnica |
|---:|---|---|---|
| 60 | Plato | PASS | Cerámica, acero y textil creíbles; cubiertos completos; silueta clara en ambos temas y a 56 px. |
| 61 | Copiar día | PASS | Calendario físico sin texto; herrajes y esquina terracota legibles; no se confunde con cuadernos 62/63. |
| 62 | Crear alimento | PASS | Libreta verde y lápiz metálico con volumen y textura; lectura inmediata a 56 px. |
| 63 | Crear receta | PASS | Recetario crema con relieve de plato/hoja; motivo legible sin texto ni claim. |
| 64 | Buscar | PASS | Lupa realista con vidrio, metal y mango bosque; contorno completo y contraste suficiente en oscuro. |
| 67 | Rama real | PASS | Follaje fotográfico, venación y tallo naturales; sin halo visible al componer; conserva lectura en bosque y a 56 px. |
| 68 | Sin resultados | PASS | Plato cerámico vacío + lupa de latón; significado y silueta distintos de 64/69; vidrio y borde limpios. |
| 69 | Búsqueda vacía | PASS | Cajón abierto inequívocamente vacío; madera, pintura bosque y tirador de latón creíbles; profundidad legible a 56 px. |
| 70 | Perder peso | PASS | Báscula y cinta métrica físicamente coherentes; no hay números o promesas incrustadas. |
| 71 | Mantener peso | PASS | Balanza nivelada, latón mate y base bosque; concepto distinto de 70/72 y legible en oscuro. |
| 72 | Ganar músculo | PASS | Mancuerna, vaso y posavasos se leen como objetos reales; no contiene marca ni afirmación nutricional. |
| 73 | Modo sencillo | PASS | Libreta cerrada y hoja natural; composición mínima pero materialmente rica y distinta de 74. |
| 74 | Modo avanzado | PASS | Libreta abierta, cinta y reloj forman una composición compleja sin perderse a 56 px. |
| 75 | Plan PDF | PASS | Portafolio/cuaderno físico con páginas y clip; sin usar texto “PDF” dentro del activo; lectura estable en ambos temas. |

## Huellas SHA-256 de los bytes auditados

Orden por fila: máster PNG 1024 / WebP 168 / WebP 336.

| ID | SHA-256 máster | SHA-256 168 | SHA-256 336 |
|---:|---|---|---|
| 60 | `3095a7d0cd51f04f2180c5c06d1e03a114c3e02c1fc2563bab9c330c301741df` | `933bbda990e26f801ee5822c4ba1610db9461bee8ff8f9a24699409994b17b36` | `55c29e9443d6696c83606faac151ed8698ac7b0cbf37b31d805d1fe8dd4c85e5` |
| 61 | `21b54eb902985e3b9b09e69ad8de587c8963340eb8103c42a78f8988b62e5be4` | `07bd638c105bb99cc5d9da0269c8901a5c70bb04c9d31870fd442a0d11ab4b6b` | `54b6b62df7d096af9ccb25d0f87b459c712f20361c88e0811f84d59a3ceea2a8` |
| 62 | `75c74eab35c41055802729e01c768b69eca82deccfd55c6891c2d2a3c47bc56a` | `64cf55b57f4195d8e87c3dd66b7faf8b3c9f8709a4329d8650496842ac068eb9` | `4c53013319bb6c671ddad6ae6eeac95805de559289840f375262cfd1dd0ccdf9` |
| 63 | `ddf2989dc46f2326fc25530e4d8cfc54a84daa81bd2a882aec9c064fdb3dc804` | `8cfdb26a5f16929967a155aafd0ae3ac07136e6a5359702076967e4dc5b70b4c` | `3d3833a5cc1af0e1d1df9820de2961555d5f4c60eb241b01e292d9aea0fa15a1` |
| 64 | `67ebaba2f8e5ba8abfe9b15d21f9004246b943505d16a3d8ed234ab369cb8b27` | `5aae53bf953630c1ccc8747245b70548d5ed517645936079c02e2dc9083987e9` | `44941e8e3d7820952cd964b2599460ba5b1169aad3df0b957f84bbeca77a361f` |
| 67 | `25de72528678ad46a3611bb64f2b442bd976798ae7ea42714c74a5782b857229` | `54aa400c5a81478c9a181089329b5173b297931779a74aa206005af5cd925abd` | `02a2cee25665e9ca9729f158e4cae484d33a08d28c47c03fc8907d066dcfbdc6` |
| 68 | `676124660526a07b9faac04178f9e297f5acd8e4043078977c7784eec91a5d04` | `4fcd29b66b4d82342baae6b4f6a5f2e788e458cfe3ec0edc9a7851d664e52cea` | `fbdae1d3ef66c64bd702be9fb3303ce5b747db8dda8c6da78f277640a3207fa8` |
| 69 | `0b2e0187da3c5621407fed3ff8f73830de23743d137dfac665a4210bdee24cfe` | `006f3b82a4b09518652802125794914134d2a27aeb3856a67ffe98310a62b447` | `f51cebf038208e708ba30eb16967dbccc703fa8af1ae82d47407cd06e185e63e` |
| 70 | `875aa34dd2438b5bf692d7a91c4b5a4a6b9f049c8c4c2da31ffdc231371a847f` | `c9a4d937ee07e1b6f378ad581bca0fb03fab9ad2dc3336b75817890499208e32` | `f5ca35c785afd9b8d9abb5328ea2115550c22d8d8fea33288d984f7772a5c319` |
| 71 | `1eb9055fa3f145851427beb145193a455319b9150f81d1947eb6d9f921a3dcb9` | `331a37718961539158972a43eda16d2b786911c89b7a469108f964d817e56364` | `6eb46bd38af9218fa26209512bd269fb07668db1ac54cb23e58b9e3fa4201222` |
| 72 | `45114cd8d73fce7c98377efd1243eddad9daf8e1e2454d0590131e459b3a6647` | `e30c50f669d31102fe640f778b15a1851b277964d8f9794dcc75a7a37af7c96a` | `8803df08ded0c8d768edbf138dbaee088d32484d965ac7f40c6c4290ba18e839` |
| 73 | `53d732835b3d2fd1a9de7770336d9196408c38c58909cad0582898e82d39d3e5` | `4114625552154f152d984431988afbd6443f4b511d8fd71638e968e80213362b` | `8777fc8867328c4cada16584d2e7afb3cceb90727da3cb0ce8c35b4e6bb4080f` |
| 74 | `17b6a9e4e126a8d9d9a66c1e5ab4cc9754d5a8c432fa1e268be0274ea964a189` | `f2676b10a0006c9bdcf33a16aec7975b4d09f825dd655bdbfb2f483d70df9b60` | `c5a6deadc2621881e73b18019a2612946752b8c4feea6500e44fb6ed69f98cf8` |
| 75 | `ab197a10241b2d4d7070180633d5cd7ff2bc99a421ec65de25589d7ece02d1a6` | `ad63fc6019459af791942c4c439d0effabf9fc3076b7711804978899bc28572b` | `c524994b9bea9ecd692f13531882240aa55990cb5475e18e42d18408e74a5188` |

Lámina auditada: `3918f20ce7fa6c3b982b1bf490a09447dd3fc15a0b2cb43ad4b303b3586818ff`.

## Límites del dictamen

Este PASS acredita los archivos y su revisión visual estática sobre crema/bosque, incluida lectura equivalente a 56 px. No acredita integración, ejecución en la app, teléfono, accesibilidad nativa, publicación ni coste de generación.
