# D02 · Descripción de Marcos en la web pública

Hallazgo verificado: `web/landing/index.html:113` y `:167` dicen «Marcos es coach.» / «Marcos Feliz es coach.», y `web/landing/en/index.html:113` y `:167` «Marcos is a coach.» / «Marcos Feliz is a coach.». En el resto del código la forma aprobada es «Coach de fitness y de transformación» (`src/i18n/es.ts:1417`, `src/lib/planPdf.ts:70`, `server/src/pages/legal.ts:94`).

Parche: `D02-web-descripcion-marcos.diff` (comprobado con `git apply --check`). No se aplicó ni se publicó. Toca la web pública: publicarlo necesita el sí de Marcos.
