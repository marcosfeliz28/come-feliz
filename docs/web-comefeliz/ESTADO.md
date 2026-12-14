# Web comefeliz.app · Control (lo actualiza Claude)

| Pieza | Quién | Estado | Evidencia |
|---|---|---|---|
| Plano maestro «Sobremesa» | Fable + Claude | hecho | `PLANO-MAESTRO.md` |
| Esqueleto de lanzamiento `web/` (todas las secciones del §7, sin JS funciona) | Sesión de obra | **hecho** 14-dic | `web/index.html`, `web/estilos.css`, `web/app.js` (4,8 KB gzip) |
| Archivo de datos con interruptores | Sesión de obra | **hecho** 14-dic | `web/datos/planes.json` + `web/datos/LEEME.md` |
| Fuentes recortadas (Source Serif 4 + IBM Plex Sans, latín) | Sesión de obra | **hecho**: 96,6 KB en total (objetivo 150) | `web/fuentes/` |
| Pruebas Playwright 360 / 390 / 1440 px | Sesión de obra | **pasan** 14-dic | ver abajo |
| WC1 textos | ChatGPT | aceptado con observaciones | `DICTAMENES.md` |
| WC5 lista de capturas | ChatGPT | aceptado | `DICTAMENES.md` |
| WC2–WC4 maquetas y guion | ChatGPT | sin entregar | — |
| N1 tokens y tipografía | Nemotron | sin entregar (la rama `nemotron/web-comefeliz` no existe aún) | `DICTAMENES.md` |
| N2–N14 componentes | Nemotron | espera N1 | — |
| G1 especificación | Gemini (Marcos pega) | asignado | `PARA-PEGAR-EN-GEMINI.md` |
| Decisiones de Marcos | Marcos | pendiente | lista abajo |
| Publicación en comefeliz.app | Claude | **NO autorizada** | requiere orden de Marcos |

## Qué hay hecho (rama `claude/web-comefeliz`)
- Secciones: barra flotante, menú móvil, hero, 01 Cuatro áreas (teléfono fijado), 02 Método (bento + coaches tipográficos), 03 Historias (estado vacío), 04 Planes (tarjeta destacada con selector 4/8/12 + carta), 05 La app, 06 Preguntas (5 de 8), CTA final, formulario, footer.
- Estado de lanzamiento por defecto: «Consultar precio», botones «Escríbenos» al formulario, formulario que abre un correo a soporte@comefeliz.app, sin insignias, sin casos, sin retratos, preguntas 1–3 ocultas.
- Sin JavaScript: todo se lee y se usa (menú con `:target`, selector y FAQ nativos, formulario por `mailto:`); la pieza del teléfono pasa a cuatro fichas apiladas. Con movimiento reducido o ahorro de datos, igual.
- Cero dependencias nuevas. Precios de referencia solo en `planes.json`, marcados como no confirmados. El número de WhatsApp no está escrito en ningún sitio.

## Pruebas (Playwright, Chromium, 14-dic)
Combinaciones: 360, 390 y 1440 px × con JS / con JS y movimiento reducido / sin JS.
- Desplazamiento horizontal: 0 px en las 9.
- Contraste: 137–148 textos medidos por combinación contra su fondo real; 0 por debajo de 4,5:1 (3:1 en texto grande).
- Foco: 41–44 elementos recorridos con Tab; todos con anillo de 2 px.
- Zonas táctiles: todas ≥ 44 px salvo el enlace «política de privacidad» dentro del texto de la casilla (20–23 px de alto; la casilla y su fila sí miden 48).
- Errores de consola: 0.
- Pendiente de medir: LCP/CLS en 4G y 60 fps en un Android de gama media (lo pide el plano; no hay dispositivo aquí).

## Qué falta
1. **Marcos:** precios, WhatsApp de coaching, línea de retos, qué incluye cada plan, método (plazos y canal), rol de Génesis, nombre de «Guía de alimentación», respuestas de FAQ 1–3, lema de tienda, foto real del plato del hero, retratos.
2. **Capturas reales** C01–C07 (WC5). Mientras, el teléfono enseña el logo y el nombre del área.
3. Versión en inglés (`/en/`): textos ya en WC1; falta montarla. El conmutador muestra EN como «próximamente».
4. Comparativa de planes y fichas de casos: maquetadas solo en datos; se pintan cuando haya contenido confirmado.
5. Integrar N1 de Nemotron cuando llegue y dictaminar WC2–WC4.
6. La carpeta antigua `web/landing/` sigue en el repositorio sin tocar; decidir si se retira.

Anterior: `docs/web-marcosfeliz/` DESCARTADO.
