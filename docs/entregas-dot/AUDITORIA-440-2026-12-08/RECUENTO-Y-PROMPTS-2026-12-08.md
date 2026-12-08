# Auditoría 440 · Recuento y prompts de continuación

**Come Feliz, candidata-18 (`65185ba7`). Corte del 8 de diciembre de 2026.** 220 criterios por modelo; 440 evaluaciones previstas, no 440 hallazgos nuevos. Claude y Fable validan evidencia y duplicados antes de armar otro lote.

## En qué punto vamos

| Modelo | Recuperado | Qué sigue |
|---|---:|---|
| [Gemini, conversación única](https://gemini.google.com/u/1/app/3fee374819db5a9d) | **180/220**, B01–B18 verificados en GitHub | B19 (181–190) solicitado. Luego B20 (191–200), B21 (CF-01–CF-20) y cierre. No mandar «sigue» si está generando. |
| [DeepSeek, estado de las siete conversaciones](https://github.com/marcosfeliz28/come-feliz/blob/5b1186a64e25f890e9d9bf23891ed1ffcd5a7c50/docs/entregas-dot/AUDITORIA-440-2026-12-08/DEEPSEEK-ESTADO.md) | **0/220** | La interfaz mostró «Send failed. Try again later.» en las siete; antes pidió CAPTCHA. No es una contestación del modelo ni prueba de un problema de los adjuntos. La causa exacta no está confirmada. **Seguimiento posterior:** con sesión iniciada, el enlace D1 redirigió a inicio; la solicitud anterior no apareció y no había botón de reintento. No reenviamos nada; no se comprobó esa misma redirección en D2–D7. |

[Respuestas íntegras de Gemini al corte (B01–B18)](https://github.com/marcosfeliz28/come-feliz/tree/c9e4a68ebee6512320a36dde809eea213e191e6b/docs/entregas-dot/AUDITORIA-440-2026-12-08/) · [Anexo de fuentes oficiales B16](https://github.com/marcosfeliz28/come-feliz/blob/6ce0e0c1a7914403d7255530b0fe230b47b3c23f/docs/entregas-dot/AUDITORIA-440-2026-12-08/DOT-ANEXO-FUENTES-B16.md).

**No tomar como defectos confirmados:** en B01, cotejar la indicación de restricción de la gráfica de peso con el código (el peso quedó gratis); B17 trata ATT como pendiente aunque DM-08 A ya se decidió. B16 no verificó sus fuentes externas; el anexo separado no reescribe lo que dijo Gemini. Arranque, batería, costos y comportamiento de tienda requieren pruebas reales, no cifras inferidas.

## Gemini: prompt listo para pegar, solo si se detiene

> Continúa la Auditoría 440 de Come Feliz, candidata-18, en esta misma conversación. No repitas ningún bloque que ya tenga «FIN BLOQUE N». Dime primero cuál fue el último completo. Devuelve **solo el bloque siguiente** en el CSV de 10 columnas acordado: id; bloque; estado; prioridad; evidencia; hallazgo; solución; esfuerzo; confianza; id_previo. Cita archivo:línea si puedes leerlo, y si un adjunto se recortó di qué falta y marca NO VERIFICABLE. No inventes cifras ni conviertas coincidencias de las 400 anteriores en hallazgos nuevos. Termina con «FIN BLOQUE N». Al completar B21, entrega el dictamen, las prioridades y la cobertura real, separando lo que no se pudo confirmar.

Mantener la conversación única. Si Gemini menciona competencia sin consultar fuentes, usar el anexo público después de cerrar B21, como complemento separado. Si pide código, adjuntar solo el extracto filtrado del área que le falta.

## DeepSeek: recupera primero **un solo grupo**

1. Abre [D1](https://chat.deepseek.com/a/chat/s/e8ceab29-da0c-4e4f-94d4-e47712b78df8) en la cuenta donde se abrió. Si aparece «Reintentar» en el mensaje fallido confirmado y el servicio no pide esperar, usa ese control **una vez** y no vuelvas a pegar el mismo encargo. Si no existe control, el enlace vuelve a inicio o vuelve a fallar, detente y conserva la hora y el error; no abras siete chats nuevos ni atribuyas el error al código.
2. Si la conversación acepta texto pero no queda claro qué adjuntos leyó, usa el diagnóstico de abajo **en ese mismo grupo**. Solo cuando D1 responda, continúa un grupo a la vez. Si un grupo pierde contexto y hace falta adjuntar de nuevo, usa el prompt D# y únicamente sus archivos filtrados.
3. Extrae el ZIP antes de subir archivos. Añade `CONTEXTO-Y-DECISION-440.md` a cada grupo y pega el texto del `DEEPSEEK-D#.txt` que corresponda. No subas todo el repositorio, credenciales, información de clientes ni los siete grupos de golpe. `TODO-EN-UNO.md` es para Gemini; no para DeepSeek.

> **DeepSeek, diagnóstico del mismo grupo:** ¿Puedes leer el texto de la solicitud anterior y los archivos adjuntos que realmente aparecen disponibles? Responde primero con «SOLICITUD VISIBLE: SÍ/NO» y el nombre de cada archivo leído. Si falta algo o se cortó, escribe el nombre exacto, indica qué sección pudiste leer y detente; no inventes un informe. Si tienes material suficiente y no diste respuesta antes, evalúa solo los IDs de este grupo usando el CSV de 10 columnas. Inspección estática y defensiva: cita archivo:línea, señala lo no verificable y explica mitigaciones sin ejecutar ni reproducir vulnerabilidades. Si ya respondiste parte, continúa desde el primer ID faltante.

| Grupo existente | Criterios | Archivos de código del ZIP (extensión .md) |
|---|---:|---|
| [D1](https://chat.deepseek.com/a/chat/s/e8ceab29-da0c-4e4f-94d4-e47712b78df8) | 40 | 10-config-build-seguridad; 11-backup-privacidad-borrado |
| [D2](https://chat.deepseek.com/a/chat/s/73d92049-80eb-4250-8f53-a9d42e763263) | 40 | 08-servidor-a; 08-servidor-b |
| [D3](https://chat.deepseek.com/a/chat/s/9bcabc43-dcdb-41e1-b0a1-5d5e47834c49) | 23 | 06-cobro-compras; 05-planes-retos-a; 05-planes-retos-b |
| [D4](https://chat.deepseek.com/a/chat/s/87ad258b-8ea6-4aa6-ae24-c82d5dfc6e37) | 38 | 01-hoy-diario-a; 01-hoy-diario-b; 01-hoy-diario-c; 02-macros-a |
| [D5](https://chat.deepseek.com/a/chat/s/e458d303-1d95-4344-9d58-1bd2b250a7d8) | 36 | 02-macros-b; 03-rutina-a; 03-rutina-b; 04-suplementos |
| [D6](https://chat.deepseek.com/a/chat/s/ef0e90c5-1016-405f-b5cc-9d80e5324402) | 23 | 07-chat-cifrado-y-notificaciones; 09-central |
| [D7](https://chat.deepseek.com/a/chat/s/042f3f07-2cbd-4422-bc3a-1631d0449fc9) | 20 | 13-resto-app-a; 13-resto-app-b; 12-i18n-es |

## Entrega y control

- Guardar cada respuesta defensiva íntegra en `GEMINI-B01…B21.md` y `DEEPSEEK-D1…D7.md`. Mantener cualquier recuperación o aclaración como archivo aparte; no editar el texto original del modelo.
- Verificar **IDs distintos**, no solo líneas: Gemini 001–200 + CF-01–20 y DeepSeek 220 entre los siete grupos. Separar «NO VERIFICABLE» de un fallo del producto. «Enviado» o «chat creado» no significa que el proveedor aceptó o contestó.
- Al cierre, avisar a Claude con el índice, el commit auditado, los faltantes y la evidencia que requiera validación. No presentar un corte parcial como definitivo.
