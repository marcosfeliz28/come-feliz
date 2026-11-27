# Pectorales · cuatro pantallas editoriales para revisión

Fuente editable: `ejercicio-pectoral-editorial.html`. Entrega para Marcos: ocho PNG a 390 × 844, cada vista en claro y oscuro: `renders/ejercicio-pectoral-{zone,detail,player,routine}-{light,dark}-390.png`. Hay ocho controles equivalentes a 320 × 700 con sufijo `-320.png`. Todos son **candidatos**, no pantallas aprobadas ni integradas.

| Pantalla | Claro | Oscuro |
| --- | --- | --- |
| Zona y lista | [Ver imagen](renders/ejercicio-pectoral-zone-light-390.png) | [Ver imagen](renders/ejercicio-pectoral-zone-dark-390.png) |
| Ficha del ejercicio | [Ver imagen](renders/ejercicio-pectoral-detail-light-390.png) | [Ver imagen](renders/ejercicio-pectoral-detail-dark-390.png) |
| Reproductor | [Ver imagen](renders/ejercicio-pectoral-player-light-390.png) | [Ver imagen](renders/ejercicio-pectoral-player-dark-390.png) |
| Rutina a ejercicio | [Ver imagen](renders/ejercicio-pectoral-routine-light-390.png) | [Ver imagen](renders/ejercicio-pectoral-routine-dark-390.png) |

| Vista | Contenido y ruta propuesta |
| --- | --- |
| `zone` | Pectorales → lista de ocho ejercicios; se ven los tres primeros y un CTA para abrir todos. |
| `detail` | Ficha de `flexion-en-el-piso`: nivel intermedio, sin equipo, 3 × 8–12 y los tres pasos exactos del catálogo propio. |
| `player` | Selector de las variantes existentes `marcos` y `mujer`, carga por demanda. La foto de portada se rotula expresamente **foto editorial**: el fotograma del MP4 es de otra sesión y no debe presentarse como la misma persona. |
| `routine` | Ruta de rutina de ejemplo → `flexion-en-el-piso` → ficha → video `flexiones`. «Día de pecho / 1 de 4» es dato ilustrativo, no una sesión real del usuario. |

Reutilicé sin alteración `aprobados/18-flexion-hero.png` (blob Git `cba314964a4b137c2d38d2ff821fc445018d5843`) y `aprobados/19-pectoral-frontal.png` (`682527a217c55b29fb065583d422c9e505b8127a`). El mapeo de medios ya existe: `04-flexiones-marcos.mp4` (`0a7d6475581d180b2c924fc210db5451f078da44`) y `04-flexiones-mujer.mp4` (`fdd6431fd96dcd7ddc0e42556a54e213dd2d2a94`). No copié ni regeneré videos. La foto editorial y el poster real de MP4 tienen atletas y ropa diferentes; el cambio al video debe ser explícito si Claude adopta este diseño.

## Comprobaciones y límites

- Cotejé `src/data/own-exercises.json`, `src/data/exerciseMediaBundled.ts` y la traducción ES de la rama de Claude. Pectorales devuelve ocho ejercicios; `flexion-en-el-piso` coincide con pasos y series; Flexión inclinada y Press de pecho en el piso figuran como principiantes. La interfaz actual llama **Marcos / Mujer** a las dos variantes. Quité un número de zona que no era ID del atlas.
- Rendericé las 16 capturas desde el HTML en Chrome. En 320 reajusté la ficha para mostrar el tercer paso completo, eliminé una fila de reproductor que quedaba debajo del CTA y simplifiqué la rutina para que la foto conserve el cuerpo completo. En 390 la ruta de rutina conserva más contexto. El texto funcional usa 16 px o más y los CTA principales 52 px; la foto/medallón provienen de originales aprobados.
- El prototipo no reproduce MP4 ni realiza navegación real. Falta evaluación de Marcos, integración de Claude, reproducción de ambas variantes, accesibilidad, ES/EN, movimiento reducido y teléfono. La inspección visual de PNG no prueba técnica del video. Coste de esta tanda: **0 créditos**.

Auditor independiente de menor coste: PASS **visual de archivo** para los 16 PNG finales, uno por uno, con 320 × 700 y 390 × 844 correctos. Confirmó que el tercer paso no queda bajo el CTA, que la portada del reproductor se declara ilustrativa, que la rutina no corta contenido, que el medallón no tapa al atleta y que los controles principales miden 52 px. Su pase no incluyó reproducción, navegación real ni prueba en teléfono.

No reemplazar `assets/ui/h4/recorridos-video.html` en código por este archivo: es una referencia visual nueva para corregir las etiquetas de variante y elevar el acabado editorial. Mantener el atlas 3D real y los 122 MP4 de catálogo.
