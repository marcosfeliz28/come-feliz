# C55 · Retorno al cerrar el visor · 16 de diciembre, 23:10 RD

**p315 PARCIAL.** El lector volvió a anunciar un botón de miniatura en los dos teléfonos. El ensayo usa entradas inyectadas. Quedan NO PROBADOS la exploración táctil humana, el doble toque real y el retorno al nodo exacto. Se complementa la [prueba de posición y fecha](https://github.com/marcosfeliz28/come-feliz/blob/27fe7ba757b74588e49c777e530646c582622f91/docs/revisiones-dot/2026-12-16-NOCHE.md). No se repitió la batería de teclado.

C55 c59b17ebdf95875097f91d941f9ff776e101525a. Se volvió a verificar el paquete QA contra el APK con SHA-256 `85245c7210df2078476863ef7324e989d53eb51558c6c6eaa59dc19f0d195ce4`. [Traza filtrada](qa-c52/retorno-16/traza.jsonl) · [Huellas](qa-c52/retorno-16/SHA256SUMS.txt). Los guiones bajos indican palabras excluidas por el filtro.

1. Abrir Fotos de progreso con fotos sintéticas. Entrar al visor en «1 de 2». Registrar la ubicación de Cerrar. Activar TalkBack y dejar terminar el anuncio inicial.
2. Enviar desde Android un deslizamiento horizontal a la derecha y otro a la izquierda separados seis segundos. La app cambió de foto. La entrada sintética puede llegar a la propia app sin que el lector interprete un gesto de exploración.
3. Pulsar Cerrar por coordenada. Analizar la salida digital local con Whisper base. Sin micrófono. Tras la prueba se verificó el cierre del visor y el retorno de la galería. Se descartó el audio temporal y se restauraron los ajustes de accesibilidad originales.

| Equipo | Durante el visor | Después del cierre |
|---|---|---|
| ZTE, 9 | «2 … 2 … 16 de diciembre» | Hacia 14 s se reconoce «ver la foto del … 16 de … botón». Las dos fotos tienen el mismo día. |
| OUKITEL, 10 | «2 … 2 … 10 de diciembre» | Hacia 18,5 s se reconoce «ver la foto del … 16 de diciembre … botón». La fecha coincide con el origen. El árbol devuelve cuatro entradas de apertura, por lo que la fecha no identifica de forma única al nodo. |

En ambos se reconoce también «toca dos … para activar». Para cerrar el punto, iniciar con una miniatura identificable, explorar por barrido, activar con doble toque, pasar a la siguiente, cerrar con doble toque y comprobar qué miniatura conserva el foco. PASA si se mantiene dentro del visor y vuelve al origen, FALLA si sale antes de cerrar o retorna a otro elemento.

**p314 PARCIAL.** La cifra 60/72 corresponde a C53. En C55 se verificaron la protección en las 12 combinaciones y los tres encabezados por equipo. Falta la inspección directa de chequeo, exportación y fotos en claro y oscuro. La hoja privada Manual.html deja estos doce casos y dos recorridos de TalkBack en NO PROBADO hasta observación directa. No desactivar la protección de captura ni mezclar los resultados de candidatas.

**p318.** Al cierre aún faltaban la ejecución prevista para el 17 a las 04:17 RD y la comprobación de las 04:45 RD. No se disparó el cron.