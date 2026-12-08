# Entrega a Claude y Fable · ronda ampliada con código

**Alcance:** 400 propuestas originales (100 por autor: GPT, GEM, DS y CL). Se conserva intacto el [corte inicial de 300](INDICE-ENTREGA-300.md). El código de candidata-15 está identificado por `fe10a6bb` en los [paquetes numerados](https://github.com/marcosfeliz28/come-feliz/blob/e3f5ca15/docs/paquete-codigo/INDICE.md). Las tres [auditorías de Claude](https://github.com/marcosfeliz28/come-feliz/tree/8e5ac353ff5f301fe0c4b488ae4673ed0b387f48/docs/entregas-dot/CIEN-PROPUESTAS-2026-12-08/) son evidencia de la candidata de código `d1d63109`, no el dictamen final.

| Modelo | R1 ampliada | R2 ampliada | R3: propia + CL | Ranking consultivo |
|---|---|---|---|---|
| ChatGPT | [100 CL](R1-CL-GPT.md) | [100 propias + 100 CL](R2-CL-GPT.md) | 100 GPT + 100 CL | 123, Top 50 marcado |
| Gemini | [100 CL](R1-CL-GEMINI.md) | [100 propias + 100 CL](R2-CL-GEMINI.md) | 100 GEM + 100 CL | 179, Top 50 marcado |
| DeepSeek | [100 CL](R1-CL-DEEPSEEK.md) | [100 propias + 100 CL](R2-CL-DEEPSEEK.md) | 100 DS + 100 CL | 200, Top 50 marcado |

## Resultados y límites de evidencia

- ChatGPT: 56 propuestas propias ya existen. Se documentan tres hallazgos adicionales, fuera de los 400 originales, con ruta, prioridad y reparación propuesta.
- Gemini: 83/100 respuestas propias y 74/100 CL con cita primaria localizada, incluidas las 52 respuestas propias «YA EXISTE». Los demás se reconocen como brechas de evidencia. Se conservan las cuatro observaciones opcionales en bruto, con solapamientos marcados. El monolito no se indexó entero; se usó contraste por áreas y extractos numerados de la misma candidata.
- DeepSeek: 200 IDs exactos. 113 tienen al menos una cita que resuelve; 78 respuestas se declaran sin fuente/no verificables y nueve no produjeron coincidencia literal. Esas 87 no se cuentan como comprobación de código. La lectura del archivo único se truncó; la recuperación fue por áreas y en lotes compactos. Hay cuatro observaciones opcionales separadas. El ranking no sustituye los 200 dictámenes.
- Se comprobaron los puestos consecutivos y los IDs distintos en los tres rankings. Coinciden 89 IDs en las tres listas y 9 en los tres Top 50: `GPT-085`, `GPT-068`, `GPT-083`, `GPT-088`, `GPT-066`, `DS-037`, `CL-011`, `CL-063`, `GPT-005`. Son señales de priorización, no votos de publicación ni propuestas nuevas automáticas.

## Lectura operativa para Claude y Fable

- **Registrar comida ya pasó** con letra Normal y Muy grande en el ZTE, [encargo 46, candidata-14](https://github.com/marcosfeliz28/come-feliz/blob/claude/pc-android-qa-20/docs/QA_ENCARGO_46.md). Cualquier ranking que lo llame «regresión activa» usa un estado anterior; conservarlo como prueba de regresión, no como fallo abierto.
- **Fallo físico pendiente:** el teclado tapa las repeticiones en «Anotar serie» (Maestro 5/6). Es distinto del cierre en segundo plano al abrir Maps. No hubo cierres en las tres aperturas de PDF ni en las dos restauraciones de copia del encargo 46.
- **Antes del cobro:** validar en cuentas de tienda la restauración de compras, los derechos y el borrado sin recibo; la copia de datos local no prueba la restauración de compras. El código tampoco prueba disponibilidad en tienda.
- No reabrir precios, horarios y demás decisiones fijas. Ninguna auditoría es aprobación definitiva, cambio de código, despliegue ni activación de cobro.

## Informes completos fijados por commit

| Informe | SHA de blob Git |
|---|---|
| [R3-CL-GPT.md](https://github.com/marcosfeliz28/come-feliz/blob/a88505e1c8b41f965812f76cd84f3a30a86cae05/docs/entregas-dot/CIEN-PROPUESTAS-2026-12-08/R3-CL-GPT.md) | `b9f8c3512ab0e6c2cd3aac98ffda2237436c81bc` |
| [R3-CL-GEMINI.md](https://github.com/marcosfeliz28/come-feliz/blob/7b5cb703a6ad0b7269232a94d1bfc25084c03de9/docs/entregas-dot/CIEN-PROPUESTAS-2026-12-08/R3-CL-GEMINI.md) | `d53fcb86cfbd97d0e7730a6bb1d7b85a22d13bea` |
| [R3-CL-DEEPSEEK.md](https://github.com/marcosfeliz28/come-feliz/blob/5ebe942784ab359e63d800b516e677262cabbcd3/docs/entregas-dot/CIEN-PROPUESTAS-2026-12-08/R3-CL-DEEPSEEK.md) | `145b79609f942599e0b9e29de51c52bfbf67a41d` |
| [R3-CL-DEEPSEEK-RANKING.md](https://github.com/marcosfeliz28/come-feliz/blob/5fe4bbfc59e477fc731fc80b849b6d3cce3ee706/docs/entregas-dot/CIEN-PROPUESTAS-2026-12-08/R3-CL-DEEPSEEK-RANKING.md) | `75b2a3da0bdb803c33ffae5b00d8e69e0cb86484` |
