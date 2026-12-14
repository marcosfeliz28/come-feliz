# Web marcosfeliz.com · Control (lo actualiza Claude)

| Pieza | Quién | Estado | Evidencia |
|---|---|---|---|
| Plano maestro «CORALINA» | Fable (asesor) + Claude | hecho | `PLANO-MAESTRO.md` |
| W1 Textos | ChatGPT | asignado | — |
| W2 WhatsApp | ChatGPT | asignado | — |
| W3 Guion de rodaje | ChatGPT | asignado | — |
| W4 Maqueta móvil | ChatGPT | asignado | — |
| G1 Especificación técnica | Gemini | asignado (Marcos pega el texto) | — |
| G2 Revisión de maqueta | Gemini | espera W1/W4 | — |
| N1 Tokens y tipografía | Nemotron | asignado | — |
| N2–N11 Componentes | Nemotron | espera dictamen de N1 | — |
| Integración y auditoría | Sesión «Web marcosfeliz.com» | abierta | — |
| Decisiones (precios, números, «Solo dieta», casos, rodaje, dominio) | Marcos | pendiente | §Decisiones del plano |

## Obra (sesión «Web marcosfeliz.com», 14-dic-2026, rama `claude/web-marcosfeliz`)
**Listo:** esqueleto en `web-marcosfeliz/` (`tokens.css` con tablas §2–§5, `index.html`, `estilos.css`, `sitio.js`), capturas e `INFORME-OBRA.md`. Estados: hero tipográfico, método sin rodaje, casos vacío, planes «Precio por WhatsApp», FAQ oculta, CTA, formulario, menú y footer. Pruebas a 360/390/1440, claro/oscuro y movimiento reducido: sin desbordes, 0 áreas < 48 px, 2 `backdrop-filter`, 0 hex/curvas fuera de tokens, 0 palabras vetadas.
**Espera de ChatGPT:** W1 textos (sustituyen los `data-clave` provisionales), W2 mensajes WhatsApp, W3 guion, W4 maqueta. Rama `chatgpt/visual` aún sin `docs/web-marcosfeliz/chatgpt/`.
**Espera de Nemotron:** rama `nemotron/web-marcosfeliz` no existe. N1 (tokens/muestra) ya cubierto por mi `tokens.css`; puede revisarlo o pasar a N2+ sobre el esqueleto.
**Espera de Gemini:** G1 especificación de la secuencia (para N11) y G2 revisión.
**Espera de Marcos:** precios, números de WhatsApp, nombre de «Solo dieta», casos con consentimiento, rodaje, dominio.
