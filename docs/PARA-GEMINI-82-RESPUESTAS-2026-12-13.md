# Texto para pegar en Gemini · completar las 82 respuestas que faltan (13-dic-2026)

**Quién lo pega:** Marcos. **Qué hace Gemini:** ocupa el lugar de DeepSeek en la auditoría 440, solo en las respuestas que faltan: D4 (segunda mitad), D5, D6, D7 y CF-06, CF-07, CF-08.
**Regla para Claude:** lo que responda Gemini es una **opinión**, no un hecho. Cada afirmación se comprueba contra el código antes de aceptarla (mismo método que `docs/DECISION-CORTE-AUDITORIA-440-2026-12-08.md`). Hasta hoy ambos modelos declaraban 0 errores confirmados.

## Texto (copiar desde aquí)

Eres un auditor técnico independiente de la app Come Feliz (Expo/React Native + servidor Cloudflare Worker). Te falta completar 82 respuestas de una auditoría de 440 puntos que otro modelo no terminó: el bloque D4 (de la mitad en adelante), D5, D6, D7 y CF-06, CF-07, CF-08.

Abre el repositorio https://github.com/marcosfeliz28/come-feliz, rama `chatgpt/entrega-total`, carpeta `docs/entregas-dot/AUDITORIA-440-2026-12-08/`. Ahí están las preguntas y lo que ya se respondió (`DEEPSEEK-D4-PARCIAL.md`, `DEEPSEEK-D4-ESTADO.md`, `DEEPSEEK-ESTADO.md`, `CORTE-RECOPILACION-150-GEMINI-DEEPSEEK.md`). Usa el mismo formato de respuesta que `DEEPSEEK-D1.md`.

Reglas:
1. Responde SOLO los puntos que faltan. No repitas los ya contestados.
2. Para cada punto da: ID, veredicto (OK / RIESGO / FALLO / NO SE VE EN LO QUE ME DIERON), prioridad (P0–P3) y la ruta y línea del código que lo prueba.
3. Si no puedes ver el código que lo demostraría, di «no se ve» y NO lo conviertas en fallo. No inventes rutas ni líneas.
4. No marques como fallo cosas que dependan de compras reales, del teléfono, de las tiendas o de Time Travel: márcalas «control pendiente».
5. No des consejos médicos ni nutricionales. Marcos es coach, no médico.
6. Entrega el resultado en un solo archivo Markdown, tabla por bloque, listo para guardarse como `GEMINI-D4-D7-CF.md`.

## Qué hace Marcos con la respuesta
Pegarla a Claude (o guardarla en `docs/entregas-dot/AUDITORIA-440-2026-12-08/` si Dot puede subirla). Claude la contrasta con el código y solo anota lo que cambie.
