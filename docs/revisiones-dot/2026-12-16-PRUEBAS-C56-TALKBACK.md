# Anexo C56 · TalkBack en el visor de C55 · 16-dic-2026

**NO PROBADO el anuncio y la navegación propia de TalkBack en ambos teléfonos.** La señal del micrófono no permitió reconocer con fiabilidad posición y fecha. No se atribuye un fallo a la aplicación. Se conserva el [dictamen de teclado](2026-12-16-PRUEBAS-C56.md).

Candidata c59b17ebdf95875097f91d941f9ff776e101525a, APK QA verificada en ambos equipos con SHA-256 `85245c7210df2078476863ef7324e989d53eb51558c6c6eaa59dc19f0d195ce4`. Fotos ficticias. Sin reinstalar.

| Observación | ZTE Z2473 (9) | OUKITEL C57 S (10) |
|---|---|---|
| Servicio TalkBack activo al inicio de las dos sesiones | PASA | PASA |
| Toques ADB en Siguiente y Anterior, lectura visual del índice 2 de 2 y vuelta a 1 de 2 | PASA 2/2 | PASA 2/2 |
| Voz, número y fecha correctos en ambos cambios | NO PROBADO | NO PROBADO |
| Doble toque, recorrido del foco accesible y retorno a la miniatura | NO PROBADO | NO PROBADO |
| Restauración de servicios y niveles de volumen | PASA | PASA |

Los deslizamientos inyectados dejaron el índice en 1 de 2 hacia la derecha y lo cambiaron a 2 de 2 hacia la izquierda. Eso acredita la respuesta de la pantalla. No permite distinguir la exploración táctil de TalkBack de la manipulación directa del visor. Tampoco se pudo validar el foco hablado al cerrar.

Se usó el micrófono Realtek por intervalos de hasta seis segundos y reconocimiento local sin guardar audio. La lectura del volumen de accesibilidad siguió en 1/15 en ZTE y 7/15 en OUKITEL durante los intentos. Se descartaron las transcripciones sin fiabilidad. [Traza](qa-c52/ronda-5-talkback/traza.jsonl) y [SHA-256](qa-c52/ronda-5-talkback/SHA256SUMS.txt). Los eventos mic indican acción, amplitud RMS y pico normalizados. Los dos valores de restaurado corresponden a accesibilidad y volumen.

Para cerrar, en cada teléfono con TalkBack activo, abrir la miniatura de 1 de 2 con doble toque, deslizar en ambos sentidos y comprobar que el foco permanece en el visor. Activar Siguiente y Anterior con doble toque. Oír «Foto 2 de 2» y «Foto 1 de 2» con sus fechas correctas. Activar Cerrar y confirmar que vuelve a anunciar la miniatura de origen. Anotar por equipo el texto oído y cualquier salida del foco. Restaurar los ajustes.
