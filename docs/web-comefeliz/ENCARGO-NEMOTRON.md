# Encargo Nemotron · Web comefeliz.app (código por componente)

> **Qué cambió:** el encargo anterior (web marcosfeliz.com, W1–W4 / N1–N11) quedó cancelado. Esta es la web de la app Come Feliz en comefeliz.app. Lee primero `docs/web-comefeliz/CAMBIOS-Y-PUNTO-DE-PARTIDA.md` (2 minutos). No reutilices nada de `docs/web-marcosfeliz/`.

Fuente: `docs/web-comefeliz/PLANO-MAESTRO.md` §2–§7 y §10. No tienes memoria: todo lo que necesitas está aquí y en el plano.
Rama: `nemotron/web-comefeliz`, creada desde `origin/claude/web-comefeliz` (la sesión de obra ya tiene ahí `web/estilos.css` con los tokens, `web/fuentes/` e `index.html`). HTML + CSS + JS sin dependencias nuevas.

> **Actualizado 14-dic 12:30:** N1 se reduce a `web/muestra.html` + `web/INFORME-N1.md` (auditoría de `estilos.css`), sin crear `web/tokens.css`. Texto completo: `PARA-PEGAR-EN-NEMOTRON-N1.md`. La entrega en `nemotron/web-marcosfeliz` (4df879b2) es de la web cancelada y no se usa.

Empieza solo por N1. Los siguientes esperan mi dictamen.

**N1 — Tokens y tipografía**
- `web/tokens.css`: los 8 tokens de marca + 3 funcionales del §2 como variables CSS; escala del §3 con `clamp()` de 360 a 1440 px; espaciado base 4 del §4; radios; las 4 curvas del §5.
- `web/muestra.html`: página que enseña cada token, cada estilo tipográfico y los pares de contraste del §2 con su cifra.
- Fuentes: Source Serif 4 variable y IBM Plex Sans, subconjunto latino, `font-display: swap`, precarga de la serif redonda. Reporta el peso total.
- Aceptación: sin desplazamiento horizontal a 360 px; foco visible; `prefers-reduced-motion` respetado; ningún color fuera del §2; peso de fuentes reportado (objetivo 150 KB).

Orden posterior (§10): 2 botón/enlace · 3 barra · 4 hero · 5 teléfono · 6 método · 7 casos · 8 selector 4/8/12 · 9 carta · 10 descarga · 11 FAQ · 12 formulario · 13 menú · 14 footer.
Reglas duras: ningún precio, teléfono ni testimonio en el código (todo desde `web/datos/planes.json` con interruptores); zonas táctiles ≥ 48 px; velo ≥ 70 % bajo texto sobre imagen; solo transform/opacity.
