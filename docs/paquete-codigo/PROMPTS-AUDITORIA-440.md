# Prompts para la auditoría 440: Gemini y DeepSeek

Material que reciben: los paquetes de esta carpeta (candidata-18), `INDICE.md`, `AUDITORIA-440-CONTEXTO.md`, el protocolo de ChatGPT de 200 puntos más el bloque CF-01…CF-20, y `docs/DECISION-FINAL-PROPUESTAS-2026-12-08.md`.

---

## A) GEMINI: una sola conversación larga

**Carga:**
- importa el repositorio desde GitHub, o
- adjunta `TODO-EN-UNO.md`, `AUDITORIA-440-CONTEXTO.md` y `DECISION-FINAL-PROPUESTAS-2026-12-08.md`, y pega el protocolo de ChatGPT.

**Mensaje 1** (después de pegar el protocolo):
```
Antes de evaluar, lee AUDITORIA-440-CONTEXTO.md y DECISION-FINAL-PROPUESTAS-2026-12-08.md. Son obligatorios.

Ajustes al protocolo, que prevalecen sobre él:
1. Evalúas los 200 puntos + CF-01…CF-20 sobre el código de la candidata-18 (commit 65185ba7). Cita siempre archivo:línea de los paquetes.
2. Formato por punto (fila CSV, sin columnas vacías inventadas):
   id;bloque;estado;prioridad(P0–P4);evidencia(archivo:línea o "sin evidencia");hallazgo;solución;esfuerzo(S/M/L);confianza(alta/media/baja);id_previo(si coincide con DECISION-FINAL)
   Estados: CORRECTO, YA EXISTE, PARCIAL, ERROR CONFIRMADO, RIESGO, MEJORA, INNECESARIO, NO IMPLEMENTADO, NO VERIFICABLE, NO APLICA.
3. Lo que solo se mide en un teléfono o en producción (arranque, batería, usuarios simultáneos, costos reales) se marca NO VERIFICABLE, con la prueba que lo mediría. No inventes cifras.
4. No repitas como nuevo algo que ya está en DECISION-FINAL: cita su ID.
5. Tu foco: experiencia de usuario, diseño, competencia (al menos 10 competidores, con fuentes y fecha), IA, monetización e innovación. Cubre igual los 220 puntos.
6. Entrega en partes: un mensaje por bloque (Bloque 1 = puntos 1–10 … Bloque 20 = 191–200, Bloque 21 = CF-01…CF-20). Al final de cada parte escribe «FIN BLOQUE N». Yo respondo «sigue».
7. Después del bloque 21 entrega: los P0 y P1, las 20 recomendaciones de mayor impacto, las 20 de menor costo, las decisiones que necesitan al propietario, los hallazgos extra fuera de la matriz y el dictamen. Puntuación por categoría solo para lo verificado.

Empieza con el Bloque 1.
```
**Después de cada bloque:** escribe `sigue` hasta terminar.

---

## B) DEEPSEEK: una conversación por grupo de paquetes

DeepSeek no lee todo el código de una vez. Haz **7 conversaciones**. En cada una adjunta los paquetes indicados más `AUDITORIA-440-CONTEXTO.md`, y pega el mensaje de abajo cambiando la línea «TU PARTE».

| Conversación | Paquetes a adjuntar | Bloques del protocolo |
|---|---|---|
| D1 | `10-config-build-seguridad.md`, `11-backup-privacidad-borrado.md` | 1, 3, 17, 19 |
| D2 | `08-servidor-a.md`, `08-servidor-b.md` | 4, 5, 10, 11 |
| D3 | `06-cobro-compras.md`, `05-planes-retos-a.md`, `05-planes-retos-b.md` | 14, 15, CF-15, CF-16, CF-18 |
| D4 | `01-hoy-diario-a.md`, `01-hoy-diario-b.md`, `01-hoy-diario-c.md`, `02-macros-a.md` | 2, 6, 9, CF-01…CF-08 |
| D5 | `02-macros-b.md`, `03-rutina-a.md`, `03-rutina-b.md`, `04-suplementos.md` | 7, 8, 13, CF-09…CF-14 |
| D6 | `07-chat-cifrado-y-notificaciones.md`, `09-central.md` | 12, 18, CF-17, CF-19, CF-20 |
| D7 | `13-resto-app-a.md`, `13-resto-app-b.md`, `12-i18n-es.md` | 16, 20, más el resumen de los bloques no cubiertos |

**Mensaje para cada conversación** (pega antes el protocolo de ChatGPT):
```
Lee primero AUDITORIA-440-CONTEXTO.md (obligatorio). Auditas SOLO el código adjunto de la candidata-18 (commit 65185ba7).

TU PARTE: <bloques de la tabla, por ejemplo "Bloques 4, 5, 10 y 11">.

Ajustes al protocolo, que prevalecen sobre él:
1. Evalúa cada punto de TU PARTE. Si el código necesario no está en lo adjunto, escribe NO VERIFICABLE y di qué paquete haría falta. No supongas.
2. Formato por punto (fila CSV):
   id;bloque;estado;prioridad(P0–P4);evidencia(archivo:línea);hallazgo;solución;esfuerzo(S/M/L);confianza;id_previo
   Para cada ERROR CONFIRMADO añade debajo: corrección propuesta (código breve) y prueba que lo verifica.
3. Tu foco es técnico: errores ocultos, condiciones de carrera, pérdida silenciosa de datos, cálculos incorrectos, seguridad, rendimiento, costo. Sin cifras inventadas.
4. Respeta las decisiones fijas del contexto. Si crees que una es un riesgo, dilo como RIESGO, sin cambiarla.
5. Al final: hallazgos extra fuera de la matriz (solo con evidencia) y tus 10 P0/P1 más importantes de esta parte.
6. Si no cabe en una respuesta, termina con «CONTINÚA» y sigue cuando yo escriba «sigue».
```

---

## C) Entrega
Pega cada respuesta completa a ChatGPT. Él las sube a `docs/entregas-dot/AUDITORIA-440-2026-12-08/` en `chatgpt/entrega-total`, un archivo por conversación (`GEMINI-B01…B21.md`, `DEEPSEEK-D1…D7.md`), sin resumir.

Después, Claude verifica cada hallazgo contra el código, elimina los duplicados con las 400 anteriores y propone el lote de trabajo. Fable lo revisa antes de empezar.
