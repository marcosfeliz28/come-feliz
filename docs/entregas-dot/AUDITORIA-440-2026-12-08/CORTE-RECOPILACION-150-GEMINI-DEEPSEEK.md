# Auditoría 440 · corte de recopilación (8 dic. 2026)

Candidata 18 / 65185ba7. **Corte parcial, no dictamen final.** Las respuestas se preservan en sus archivos originales. El conteo es de criterios respondidos, no de errores confirmados. Claude contrasta las citas, identifica falsos positivos o duplicados frente a las 400 propuestas anteriores y solo después decide con Fable.

- **Gemini:** 15/21 bloques archivados, 150/220 IDs distintos. 49 marcados NO VERIFICABLE por Gemini; no contabilizarlos como aprobado o fallo. Quedan 70 criterios y el cierre. [Conversación de Gemini](https://gemini.google.com/u/1/app/3fee374819db5a9d).
- **DeepSeek:** 0/220. Las siete conversaciones se comprobaron y mostraron «Send failed. Try again later.»; no hubo respuesta para archivar. [Registro de las siete conversaciones](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/DEEPSEEK-ESTADO.md). No se sustituyó con contenido de otro modelo.
- **Advertencia de revisión:** Gemini B01 señaló restricciones en la gráfica de peso. El paquete de código para `src/app/(tabs)/progress.tsx:58–61` describe peso gratis y bloqueo solo en comida; esa observación no debe contarse como regresión sin comprobar las ramas de renderizado. Las prioridades de las tablas son propuestas del modelo, no decisiones verificadas.

## Respuestas de Gemini
- [GEMINI-B01.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B01.md)
- [GEMINI-B02.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B02.md)
- [GEMINI-B03.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B03.md)
- [GEMINI-B04.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B04.md)
- [GEMINI-B05.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B05.md)
- [GEMINI-B06.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B06.md)
- [GEMINI-B07.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B07.md)
- [GEMINI-B08.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B08.md)
- [GEMINI-B09.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B09.md)
- [GEMINI-B10.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B10.md)
- [GEMINI-B11.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B11.md)
- [GEMINI-B12.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B12.md)
- [GEMINI-B13.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B13.md)
- [GEMINI-B14.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B14.md)
- [GEMINI-B15.md](https://github.com/marcosfeliz28/come-feliz/blob/536a563603bdc0937b33018947b0e9889d6d5849/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B15.md)
- [GEMINI-B16.md](https://github.com/marcosfeliz28/come-feliz/blob/824ae7f9b1e8d2dcf69a1312a3eb349fda1c99cb/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-B16.md)

**Actualización:** el bloque 16 agrega 10 IDs (151–160). Gemini totaliza **160/220**. El modelo no verificó las fuentes externas de competencia; sus marcas NO VERIFICABLE se conservan. Quedan 60 criterios en cinco bloques y el cierre.
