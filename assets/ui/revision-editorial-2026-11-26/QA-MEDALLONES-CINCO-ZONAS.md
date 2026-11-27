# QA visual de cinco zonas integradas — 390 × 844

Fuente: capturas web claro/oscuro de Claude en `assets/ui/qa/zonas-2026-11-26/`, commit de integración `f82c28d`. Esta revisión se hizo sobre los PNG compartidos por Git, no en teléfono. La clasificación de ejercicios de Abdomen corresponde a Claude.

## Posición propuesta del medallón

Medidas en píxeles de diseño a 390 px de ancho. Mantener un diámetro entre 92 y 106 px a 320–390 px de ancho, borde crema de 2 px, sin sombra que oscurezca el atleta. `top` se mide desde la parte superior de la foto, no desde la pantalla.

| Zona | Lado y distancia | `top` | Diámetro | Motivo |
| --- | --- | ---: | ---: | --- |
| Glúteos | izquierda, 18 px | 8 px | 106 px | Deja al menos 20 px sobre el cabello; el medallón actual lo tapa. |
| Isquiotibiales | derecha, 18 px | 8 px | 100 px | Sale de la zona de mancuernas y pies; el actual de unos 150 px ocupa demasiado primer plano. |
| Pantorrillas | derecha, 18 px | 8 px | 106 px | Conserva la zona libre superior derecha y despeja la barra del equipo. |
| Dorsales | derecha, 18 px | 17 px | 106 px | La colocación actual deja visible cabeza, hombros y espalda; conservarla. |
| Abdomen | izquierda, 18 px | 8 px | 106 px | La esquina superior izquierda está libre; el actual a la derecha tapa cabeza y hombro. |

En pantallas de 320 px, limitar a 92 px y conservar 16 px de margen lateral. Repetir capturas claro/oscuro a 320 y 390 px y verificar que el borde nunca toque cara, manos, mancuernas ni el aparato. Para Glúteos, la luz superior izquierda queda parcialmente cubierta, pero el cuerpo completo permanece visible. Esta propuesta es un ajuste de posición en código; no requiere otra foto.

## Comparación de activos

Se decodificaron los quince WebP instalados de las cinco zonas desde la rama de Claude y se compararon contra sus PNG aprobados redimensionados a la misma resolución con Lanczos. PSNR RGB: **38,6–43,9 dB**; todos mantienen dimensiones 1280 × 853, 1024 × 683 o 512 × 512 según su función. En las capturas a 390 px no se observó pérdida material de detalle de comida, piel, tela o fibras anatómicas atribuible a WebP. No se propone volver a empaquetar los PNG: los solapes de medallón son el defecto visible que sí requiere corrección.

Verificado: integridad visual de las diez capturas web, fuente de cada uno de los quince WebP, dimensiones y comparación de píxeles. Sin verificar: teléfono, texto ampliado del sistema, lector de pantalla y exactitud anatómica clínica. No se cambió código ni se generaron videos.
