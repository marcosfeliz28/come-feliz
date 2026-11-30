# Come Feliz - favicon C de 192 px

## Estado

- Identidad vigente: **C (CF + tenedor)**, confirmada por Marcos.
- Pieza: `favicon-192.png`.
- Uso: favicon/PWA de alta resolución.
- Integración, navegador y teléfono: no probados en esta entrega.
- Coste externo: 0.

## Fuente y transformación

- Máster exacto: `../produccion-C/C-cf-tenedor-1024.png`.
- SHA-256 del máster: `92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021`.
- Transformación: escala proporcional directa 1024 -> 192 px, lienzo RGBA transparente, bicúbica de alta calidad, antialiasing y `TileFlipXY`.
- No se extrajo de una lámina, no se regeneró el símbolo y no se reexportaron los otros derivados.
- Script reproducible: `export-favicon-192.ps1`.

## Resultado

- Dimensiones: 192 x 192 px.
- Formato: `Format32bppArgb`.
- Peso: 43,240 bytes.
- Caja alfa > 10: 145 x 158 px en x=20, y=18.
- Márgenes L/R/T/B: 20/27/18/16 px.
- Píxeles alfa > 10 en el borde: 0.
- SHA-256: `671B7F990615FE38788FEBC6706D2F3FB5848BC70B07D93BC4876038875B51AD`.

## QA de archivo

- Autor técnico: PASS; fuente, dimensiones, transparencia, margen, borde y hash verificados.
- Revisión visual: CF y las tres puntas del tenedor se conservan; no hay recorte ni halo evidente.
- El problema de contraste de la F en el splash oscuro no se corrige aquí: cualquier variante sigue siendo comparación y no reemplaza los bytes C aprobados.
- Revisión editorial independiente: PASS de archivo sobre SHA `671B7F99…`; materiales, geometría, tres puntas, halo y recorte verificados.
- Revisión de producto independiente: PASS de archivo sobre el mismo SHA; formato, alfa, caja, márgenes, borde y alcance cotejados.
- Pendiente: integración y evidencia en navegador/PWA/teléfono.

## Lecturas obligatorias registradas

| Documento | SHA-256 |
| --- | --- |
| `.agents/skills/come-feliz-editorial/SKILL.md` | `98BE292EADC082A34F21C9F5C9A3D38D96B3A741AA470B40E96B6D7E99DB78E2` |
| `assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md` | `5C21798DC052F89669F3A4FAB39002289594E010D2BA18517F4F19BFF91CFA18` |
| `assets/ui/PROMPT_EDITORIAL_MAESTRO.md` | `DA69221B57276ED424413FD45FC1EEA9D069063820EFB3B0F0FA317A5F5493CD` |
| `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/PROMPT-POR-PIEZA.md` | `9639757A16AD0C4B8103F688AE73FD8E90B27F22D147F526A8352970A46F773A` |
