# QA H4 — Reworks locales sin dictamen nuevo

Fecha: 2026-12-05  
Alcance cerrado: once IDs con estado `REWORK_LOCAL_SIN_DICTAMEN_NUEVO_DOCUMENTADO`.  
Exclusiones: remo de aire y cualquier trabajo activo ajeno a esta lista.

## Método

- Se localizaron candidatos existentes en `chatgpt/visual` y `claude/expo-calorie-counter-app-8ltevm`.
- Se verificaron ruta, tamaño, blob Git y SHA-256 de los bytes elegidos.
- Se revisó lectura visual a 320 px o, para los WebP de 336/384 px, prácticamente a tamaño de uso.
- `PASS VISUAL` significa recuperable como candidato visual; no acredita técnica, app, teléfono ni aprobación de Marcos.
- `HOLD` significa que los bytes existen, pero la imagen no demuestra de forma inequívoca el movimiento.
- No se generó, editó, subió ni activó ningún medio.

## Dictamen

| ID | Candidato inspeccionado | Dimensiones | Dictamen | Motivo |
|---|---|---:|---|---|
| `apertura-posterior-con-mancuernas` | candidata editorial V2.1 | 384×384 | **PASS VISUAL** | Figura completa, mancuernas y abducción horizontal legibles; manos y articulaciones sin cortes. |
| `peso-muerto-rumano-en-smith` | póster fotográfico | 1280×720 | **PASS VISUAL PARCIAL** | Persona, barra y Smith se leen con nitidez, pero solo muestra la fase erguida. Requiere una fase de bisagra para demostrar el ejercicio. |
| `apertura-en-maquina` | póster fotográfico | 1280×720 | **PASS VISUAL** | Máquina, agarre y fase abierta reconocibles a 320 px; cuerpo completo y sin deformaciones visibles. |
| `curl-en-maquina` | póster fotográfico | 1280×720 | **PASS VISUAL** | Banco Scott, agarre y brazos extendidos se distinguen; encuadre y equipo son inequívocos. |
| `plancha-lateral-corta` | miniatura de video | 336×336 | **HOLD** | La cadera aparece apoyada/baja. No demuestra la posición elevada de una plancha lateral corta. |
| `toques-de-talon` | póster fotográfico | 1280×720 | **HOLD** | La postura inicial se reconoce, pero ninguna mano alcanza claramente un talón; el gesto lateral no se prueba a 320 px. |
| `levantamiento-en-w` | candidata editorial V2.1 | 768×432 | **PASS VISUAL** | Vista posterior, cuerpo completo y brazos en W claros; buena separación del fondo y apoyos visibles. |
| `levantarse-del-piso-sin-salto` | póster fotográfico | 1280×720 | **HOLD** | Solo muestra la fase agachada con manos al piso; no distingue levantarse sin salto de otros gestos de suelo. |
| `lunge` | miniatura fotográfica | 336×336 | **PASS VISUAL** | Zancada profunda y ambos apoyos visibles; silueta legible y sin recortes críticos. |
| `walk` | miniatura fotográfica | 336×336 | **PASS VISUAL** | Marcha lateral completa, ambos pies y braceo reconocibles a tamaño de uso. |
| `zancada-hacia-atras` | miniatura de video | 336×336 | **HOLD** | Solo muestra posición erguida neutral; no se ve el paso atrás ni la flexión de ambas piernas. |

Resumen:

- PASS visual completo: **6**
- PASS visual parcial: **1**
- HOLD: **4**
- Sin archivo: **0**
- Generaciones completas necesarias: **0**
- Imágenes/fases mínimas que realmente faltan: **5**

## Evidencia de bytes

| ID | Ruta exacta y rama | Blob Git | SHA-256 | Bytes |
|---|---|---|---|---:|
| `apertura-posterior-con-mancuernas` | `chatgpt/visual:assets/ui/editorial-premium-v1/v2.1/candidata-apertura/apertura-posterior-con-mancuernas-candidata-384.webp` | `d4ac0fa1bb27ae4d611e93fbcec4bc69ca1b1afd` | `e1205f8754440102f8c129cf0f223265071e04f458ed39ffaf90d85a00d674ad` | 15180 |
| `peso-muerto-rumano-en-smith` | `claude/expo-calorie-counter-app-8ltevm:assets/own-exercises/posters/peso-muerto-rumano-en-smith.jpg` | `586a0eb48f72adbd2ce0835aa01a82f346ad4ee5` | `954f796273f3e1cc2f6f17e9a5f1e3af48e007aae54c16d5d82ae38bb29d13ed` | 51178 |
| `apertura-en-maquina` | `claude/expo-calorie-counter-app-8ltevm:assets/own-exercises/posters/apertura-en-maquina.jpg` | `c692c6f6e98adc44b12e7dd0d2224a9a3ea1a08f` | `6830f577aa441422e3168f3bd7f4b1d9fa5a50cdd1eeba9bacb8b525d30f511f` | 51417 |
| `curl-en-maquina` | `claude/expo-calorie-counter-app-8ltevm:assets/own-exercises/posters/curl-en-maquina.jpg` | `6a087b5f4526906430f7175fcb0abc6e5d424e97` | `7ceb60e37bfe577fab40ac6ad7147a520eca786cba68f51918dbb0a9476108fe` | 57883 |
| `plancha-lateral-corta` | `claude/expo-calorie-counter-app-8ltevm:assets/own-exercises/video-thumbs/plancha-lateral-corta.webp` | `7f3e58d89965fec7b1a7f3f9a8d6893109b2f3f9` | `9773b93c290138a6d28b5ed63af565ba77034bbcda67c60794a7ca43125c74ee` | 6108 |
| `toques-de-talon` | `claude/expo-calorie-counter-app-8ltevm:assets/own-exercises/posters/toques-de-talon.jpg` | `09b0f3f9a0570fbdf150514c894ee495149a3c0e` | `663b74b3ea8dd83192ef64547677235a6d1c4f03a865f0dcbedb3e8906a7ca95` | 45503 |
| `levantamiento-en-w` | `chatgpt/visual:assets/ui/editorial-premium-v1/v2.1/media/levantamiento-en-w.webp` | `a543c147705794766c86e57ff3c1002e549e37df` | `6f795e7392e976a282a6fd0287b5bdba7321278f13388a8ead13017ea30a170d` | 50834 |
| `levantarse-del-piso-sin-salto` | `claude/expo-calorie-counter-app-8ltevm:assets/own-exercises/posters/levantarse-del-piso-sin-salto.jpg` | `b1f0a369eac5550e043963958577fbd4556835cd` | `c82292c356a5a425387fa83c18de3574e567e370c368531a166cfdf57683f53b` | 32254 |
| `lunge` | `claude/expo-calorie-counter-app-8ltevm:assets/own-exercises/video-thumbs/lunge.webp` | `e0dcc097cf0ca8c65cad92de14126a3b2b024fe4` | `121aad225c2ef1a7c30d033f02ac7cb78fc626e65c436ff26c23f13ded220aaf` | 7610 |
| `walk` | `claude/expo-calorie-counter-app-8ltevm:assets/own-exercises/video-thumbs/walk.webp` | `2ed867c0dfd8f4025019913a4c779d07dd4139a4` | `e482b748659582531e7e6e1dbd28f919c3f4bfb19a2a6c698aa5c5db5deaba7f` | 6506 |
| `zancada-hacia-atras` | `claude/expo-calorie-counter-app-8ltevm:assets/own-exercises/video-thumbs/zancada-hacia-atras.webp` | `86315c0f4fc791e6d1f6978c1573247281027a76` | `7214a682a88f988dd373d63bb5a66e5f160d92596e1dca318bf40c9e4759cc7d` | 5520 |

## Lista mínima de imágenes que requieren producción

No se necesita rehacer los once ejercicios. Para completar evidencia visual inequívoca faltan solamente estas cinco fases:

1. **`peso-muerto-rumano-en-smith` — fase de bisagra:** barra siguiendo los muslos, cadera atrás, espalda neutral y Smith completa visible. Conservar el póster erguido como fase inicial.
2. **`plancha-lateral-corta` — fase elevada correcta:** apoyo en antebrazo y rodillas, cadera separada de la esterilla, línea hombro–cadera–rodilla.
3. **`toques-de-talon` — alcance lateral:** una mano tocando o aproximándose claramente al talón del mismo lado, hombros elevados y pies visibles.
4. **`levantarse-del-piso-sin-salto` — fase final/transición inequívoca:** elevación desde la posición existente, sin salto; manos ya separadas del piso.
5. **`zancada-hacia-atras` — fase de paso atrás:** pie posterior desplazado, ambas rodillas flexionadas y apoyos completos visibles. Conservar la miniatura erguida como inicio.

## Límites

- No se evaluó reproducción en app o teléfono.
- No se revisaron videos completos; solo candidatos estáticos.
- No se afirma aprobación técnica de postura.
- Los archivos PASS no deben instalarse automáticamente: primero deben cotejarse con el ID y el estado real de integración.
- El remo de aire permanece excluido porque ya lo cubre el trabajo n.º 9.
