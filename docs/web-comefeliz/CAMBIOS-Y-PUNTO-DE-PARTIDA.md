# Qué cambió y por dónde va cada uno (14-dic-2026)

## Qué cambió
1. **La web de marcosfeliz.com se canceló.** Fue un error de interpretación: Marcos no quiere marca personal. Todo `docs/web-marcosfeliz/` (plano «CORALINA», encargos W1–W4, N1–N11, G1 de Gemini) queda DESCARTADO. No reutilizar textos, paleta ni tokens de ahí.
2. **La web es de la app Come Feliz, en comefeliz.app, para vender los planes.** Plano nuevo: `PLANO-MAESTRO.md`, concepto «Sobremesa», hecho por Fable.
3. **Identidad:** la de la app (crema, verde bosque, terracota; Source Serif 4 + IBM Plex Sans; logo C con tenedor + F). Se añaden solo «noche» `#0F211B` y «brasa» `#E2734F` para las secciones oscuras.
4. **Estructura:** las 4 áreas de la app (Comida, Ejercicio, Suplementos, Retos y servicios con Coach) contadas con un teléfono que cambia de pantalla al hacer scroll; luego método del coach, casos, planes (selector 4/8/12), descarga, FAQ, formulario, footer legal.
5. **Estado de lanzamiento por defecto:** sin precios, sin WhatsApp, sin insignias de tienda, sin casos, sin retratos. Todo eso se enciende desde un archivo de datos cuando Marcos confirme.
6. **Sesión de obra:** la de marcosfeliz.com se archivó (no tenía trabajo sin subir). Hay una sesión nueva «Web comefeliz.app — obra» que integra y audita en la rama `claude/web-comefeliz`.
7. Ramas: `claude/web-marcosfeliz` y `nemotron/web-marcosfeliz` ya no se vigilan; ahora se vigilan `claude/web-comefeliz` y `nemotron/web-comefeliz`.

## Punto de partida de cada uno
| Quién | Empieza por | Entrega en | Espera a |
|---|---|---|---|
| ChatGPT (Dot) | WC1 textos ES/EN (`ENCARGO-CHATGPT.md`) | `chatgpt/visual` → `assets/web-comefeliz/` | Cerrar su tarea abierta de la cola |
| Gemini | G1 nuevo (`PARA-PEGAR-EN-GEMINI.md`) | Respuesta que Marcos me pega | Nada |
| Nemotron | N1 tokens y tipografía (`ENCARGO-NEMOTRON.md`) | `nemotron/web-comefeliz` → `web/` | Nada; N2+ esperan mi dictamen |
| Sesión de obra | Esqueleto `web/` + archivo de datos `web/datos/planes.json` + auditoría de cada entrega | `claude/web-comefeliz` | — |
| Claude (cerebro) | Dictámenes, registro, decisiones con Marcos | `claude/expo-calorie-counter-app-8ltevm` | — |
| Marcos | Precios, WhatsApp del negocio, qué incluye cada plan, método, nombre de «Solo dieta», fotos reales | — | — |

Nada se publica en comefeliz.app sin orden de Marcos.
