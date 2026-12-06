# Piloto de cuatro retomas · Come Feliz · 6 dic 2026

**Material de revisión para Claude. No integrado ni aprobado para publicar.** Los cuatro originales se descargaron sin recodificar; decodificación íntegra del video, 1920×1080 y 8,04 s medidos por contenedor. Kling 4.0 SDR, 16:9, un trabajo por clip. No se probó en el ZTE.

- Cotizado: 30 créditos por clip. Recibo de Higgsfield: 30 por cada uno. Total **120**, saldo **402,07 → 282,07**. La primera solicitud con selector implícito fue rechazada antes de crear trabajo o cobrar; el selector explícito conservó el modelo y el importe. No hubo renders duplicados.
- [CSV del piloto](PILOTO.csv): ID, trabajo, créditos, SHA-256, bytes, formato y estado técnico. Cada carpeta tiene el MP4 original, cinco JPG (inicio, 25 %, 50 %, 75 %, final) y el [registro por fotograma](60-marcha-sentado-marcos/cuadros.csv) correspondiente. Las muestras extra de las marchas permiten ver los picos que no caen en esos cinco tiempos.

| Clip | Resultado de revisión visual, no de Claude | Evidencia principal |
|---|---|---|
| [Marcha sentada · Marcos](60-marcha-sentado-marcos/original.mp4) | **Retenido** | Se ven las dos piernas, pero la secuencia es izquierda–izquierda–derecha–izquierda, la elevación y el desplazamiento del pie son excesivos y el ángulo no verifica la mano lejana. Picos: [0,80](60-marcha-sentado-marcos/pico-0.80s.jpg), [2,76](60-marcha-sentado-marcos/pico-2.76s.jpg), [4,84](60-marcha-sentado-marcos/pico-4.84s.jpg), [6,86](60-marcha-sentado-marcos/pico-6.86s.jpg) s. |
| [Marcha sentada · mujer](60-marcha-sentado-mujer/original.mp4) | **Candidata con reserva** | Alterna derecha→izquierda→derecha; vuelve a apoyar ambos pies entre elevaciones y al final. El agarre de la mano lejana queda oculto; Claude debe decidir si la evidencia basta. [Plancha ampliada](60-marcha-sentado-mujer/plancha-16.jpg). |
| [Bicho muerto](bicho-muerto/original.mp4) | **Retenido** | En [2,01](bicho-muerto/02.jpg) y [6,03](bicho-muerto/04.jpg) se extienden los dos brazos y las dos piernas a la vez; faltan las dos diagonales contralaterales. |
| [Toques de talón](toques-de-talon/original.mp4) | **Retenido** | Los dos pies se quedan plantados y el gesto es lateral, pero no quedan demostrados dos contactos alternos. En [4,02](toques-de-talon/03.jpg) y [6,03](toques-de-talon/04.jpg) la mano alcanza solo una aproximación o no se verifica el contacto. |

Pasada técnica: Dot verificó los cuatro originales por SHA-256 y FFmpeg. Pasada editorial de los movimientos: dos revisores independientes cotejaron por variantes y tiempos. Simulación móvil: se registra aparte; no sustituye prueba Android ni la revisión de Claude.

**Puerta:** esperamos el dictamen de Claude. Los otros 23 no se lanzaron. La cotización original del conjunto es 596,25, sobre el tope exacto de 596,00 indicado por Marcos; además, el saldo no cubre ese conjunto. No recargar, sustituir modelo ni reintentar por cuenta propia.


## Audio
Los cuatro originales traen una pista AAC estéreo; en marcha mujer se verificó que tiene señal audible (media −25,6 dB, pico −4,4 dB). No se evaluó el contenido sonoro de los cuatro. Si el producto requiere silencio, usar un derivado sin audio; preservar el original y comprobar la huella del derivado antes de cualquier integración.
