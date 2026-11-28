# Entrenar V2: procedencia del atlas y prueba privada de acabado

**Dictamen: REVISAR.** Esta auditoría no modifica ni aprueba `assets/atlas/atlas.html` o Entrenar V2. La lista de ejercicios compartida con Marcos continúa como pieza separada y pendiente de visto bueno.

## Fuente y compatibilidad

| Pieza | Resultado comprobado |
| --- | --- |
| Atlas instalado | `assets/atlas/atlas.html`, 5.875.588 B, SHA-256 `f965ad2cf992dbbee3fa6fde162e7a17b7cde8bb7798ec20e3c7a4cfd27ad4c8`, blob Git `1238600581d72ae03afb1441706c1e4cececb6f1` |
| Manifiesto embebido | 37 mallas; declara GLB fuente SHA-256 `78d324c2648659daa30e6f9eb345d4cdecdd78ed5fa9274651589fa5f397735d`; binario decodificado 8.540.124 B, SHA-256 `7d3c3c8a427fd32cfd1d544acb5b786ac50a899b6da38ea63743849a3cacee7e` |
| Fuente publicada | `MervinR07/open-anatomy-3d`, commit `c050aa7b1bc56ceed668199b01ea017341928d7b`, `packages/open-anatomy-3d/models/anatomy-male.glb`: 7.614.076 B, SHA-256 `25248bef02f0ca43eedbd25231f8b6f9681865a57016f9d5e352d407407336c7` |
| Compatibilidad geométrica | Los 37 nombres de malla y sus recuentos de vértices/índices coinciden. En `chest_muscles_l` (2.700/5.820), `back_muscles_l` (39.679/81.612) y `quadriceps_l` (2.939/7.386), las posiciones INT16 y **todos** los índices, en el mismo orden, coinciden con cero diferencias tras la transformación declarada. Las otras 34 mallas y materiales no se cotejaron byte a byte. |
| Fuente editable local | El ZIP `Come-Feliz-Candidata-Diseno-Atlas-Rutina.zip` contiene atribución y HTML con el mismo hash de binario, pero no GLB/BLEND/OBJ/FBX. No aparece otro archivo fuente de esos formatos en los ZIP de Come Feliz revisados, `assets/` o el historial Git local. |
| Otro GLB local | `Downloads/ComeFeliz-H3-Import/come-feliz-male-rigged.glb`, SHA-256 `8853963b5ca36aad15996f8c844624d7ce98877856528efca81d372a56394728`, tiene un rig de 24 huesos y animación. No corresponde al hash fuente declarado y no tiene licencia/README contiguos. **Excluido** de esta prueba. |

La geometría publicada y la instalada muestran una correspondencia fuerte, pero el SHA del GLB publicado no coincide con `sourceGLBsha256` del manifiesto. No se pudo reconstruir la cadena exacta de exportación. La prueba de acabado usó **solo el atlas instalado**, de modo que la malla empleada fue exactamente la de V2; no se importó ni sustituyó un modelo.

Los 13 identificadores del atlas instalado son `deltoids`, `pectorals`, `biceps`, `triceps`, `forearms`, `abs`, `obliques`, `lats`, `lowerBack`, `glutes`, `quads`, `hamstrings` y `calves`. La selección divide `upper_arm_muscles` en bíceps/tríceps por Z, `abdominal_muscles` en abdomen/oblicuos por X, y `back_muscles` en dorsales/lumbares por Y y X; los demás corresponden a grupos directos. No se modificó este mapeo ni se verificó su selección en teléfono.

El [README oficial](https://github.com/MervinR07/open-anatomy-3d/blob/main/README.md) documenta `anatomy-male.glb` y Meshopt. [LICENSE-MODELS](https://github.com/MervinR07/open-anatomy-3d/blob/main/LICENSE-MODELS.md) y [ATTRIBUTION](https://github.com/MervinR07/open-anatomy-3d/blob/main/ATTRIBUTION.md) indican CC BY 4.0 para el modelo derivado de BodyParts3D © DBCLS, con atribución, enlace e indicación de cambios. La atribución del ZIP local menciona además un aviso antiguo CC BY-SA 2.1 JP de OBJ de 2013; esta auditoría no resuelve jurídicamente esa diferencia. Antes de distribuir un derivado nuevo hay que conservar la atribución completa y confirmar el archivo fuente concreto.

## Una prueba privada de luz y material

`private-finish-test.py` es una reproducción local aislada: copia el atlas a una ruta temporal, sustituye **once constantes del shader** de luz, brillo y fibra, y comprueba que el JSON de geometría y su SHA quedan idénticos. Abre la copia con Chrome/WebGL en 390 px, tema oscuro, espalda, @2x. No altera selección, topología, nombres, short geométrico, V1, V2 ni el atlas instalado. Coste externo: 0.

**Resultado visual: RECHAZADA como propuesta editorial.** El acabado reduce el brillo pero mantiene cabeza elipsoidal sin rasgos, manos y pies filiformes, fibras repetitivas y short de volumen simple. La luz no corrige estos límites de malla y material. La captura privada se inspeccionó y se retiró; no se entrega a Marcos ni a Claude como diseño. No se hizo segundo intento, vista clara ni prueba de app/teléfono. Para alcanzar la calidad aprobada de vaso, comida y atleta, hace falta una fuente 3D editable con procedencia verificable y revisión de malla, textiles y materiales, conservando los 13 IDs y el contrato de selección.

**Pases:** (1) hashes/manifiesto y comparador de tres mallas: PASS de correspondencia parcial; (2) inventario independiente de fuentes y licencias: fuente exacta no encontrada; (3) inspección visual de la única captura privada: REVISAR acabado. Ninguno equivale a aprobación de Marcos, integración, prueba nativa o aval médico.
