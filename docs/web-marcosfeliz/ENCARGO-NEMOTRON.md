# Web marcosfeliz.com · Encargos para Nemotron — código por componente

Rama nueva `nemotron/web-marcosfeliz`, carpeta `web-marcosfeliz/` en la raíz (HTML, CSS y JS sin framework, sin dependencias de red salvo Google Fonts). Un componente por encargo; NO toques nada fuera de `web-marcosfeliz/`. No empieces el siguiente hasta el dictamen de Claude.
Plantilla de cada encargo (todo lo necesario viene dentro, no confíes en la memoria): tokens (§2), curvas (§5), tipografía (§3), retícula (§4), texto final de la sección (de W1 de ChatGPT), y esta lista de comprobación:
- Solo los 8 tokens de color y las 4 curvas; ningún hex ni curva fuera de las tablas.
- Áreas táctiles ≥ 48×48px con 8px de separación; contraste ≥ 4,5:1 texto y ≥ 3:1 interfaz en ambos modos.
- Exactamente 2 componentes con `backdrop-filter` en todo el sitio (barra y selector); 0 WebGL.
- `prefers-reduced-motion` respetado; solo se animan `transform` y `opacity`.
- Sin desplazamiento horizontal a 360px; navegable por teclado con foco visible en latón.
- 0 coincidencias de palabras vetadas; sin datos de muestra en casos.
- Informe `web-marcosfeliz/INFORME-<componente>.md` con capturas a 390px y 1440px y la salida cruda de cada comprobación (Lighthouse móvil cuando haya página completa: rendimiento ≥ 90, accesibilidad ≥ 95; LCP ≤ 2,5 s; CLS ≤ 0,05).
Orden: **N1 tokens y tipografía** (`tokens.css` + página `muestra.html` con paleta, escala y curvas) → N2 barra flotante → N3 hero → N4 método (estado sin rodaje primero) → N5 casos (estado vacío) → N6 planes con selector → N7 FAQ → N8 formulario/WhatsApp → N9 menú móvil → N10 footer → N11 secuencia «Una repetición» (cuando haya fotogramas).
