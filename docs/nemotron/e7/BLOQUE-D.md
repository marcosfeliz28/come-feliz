# Bloque D · Contenido y textos · 10 tareas

Base `4b3d01bd`, rama `nemotron/trabajo-c51`, 21-dic-2026.
**Totales del bloque: HECHA 2 · PARCIAL 0 · NO VERIFICADO 8.**

### D01 · Frases prohibidas en la app, la Central, el servidor y la web — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `e7-evidencia.mjs d01` → **153** apariciones en código (`evidencia/v1.txt`). `e7-evidencia.mjs d01json` → **1473** en las fichas JSON (`evidencia/d01json.txt`) |
| V2 | PASA | Mismo sha256 `84bca9de20e2` |
| V3 | PASA | Una copia con `'Resultados garantizados'` → detectada |
| V4 | PASA | Nemotron clasificó 135 de las 153 líneas (se cortó; `evidencia/nemotron-d01.md`): 69 técnicas, 59 negaciones, 7 legales, **0 de riesgo**. Claude leyó todas las que ve el usuario (i18n, web, PDF del plan, suplementos, Central) y confirma: todas niegan o advierten. Ejemplos: `src/i18n/es.ts:632` «no sustituye la orientación de un médico o nutricionista», `:3374` «No es atención médica», `web/landing/index.html:196` «no sustituye el consejo, el diagnóstico ni el tratamiento». «garantizado/cure/guaranteed» solo aparecen en los filtros que los **prohíben** (`src/lib/supplements.ts:279`, `coach-app/src/clientCare.ts:195-197`) y en comentarios que enuncian la regla (`src/lib/planPdf.ts:8`, `src/lib/guideTips.ts:10`). `server/src/lib/redLines.ts:15` («tratamiento») es la lista que detecta temas de salud en los mensajes, no un texto mostrado |
| V5 | PASA | Al principio `git grep` dio **1626** frente a 153: la diferencia eran los JSON, que el script no miraba. Se añadió `d01json`: 153 + 1473 = **1626**. En los JSON no aparece ni «garantizado» ni «cura»; «médico» (1285) es casi siempre «consulta con tu médico» y «tratamiento/treatment» (23) es «no sustituye el tratamiento» |

Resultado: no hay usos prohibidos.

### D02 · Marcos como «Coach de fitness y de transformación» — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `e7-evidencia.mjs d02` → 22 descripciones; la app, el PDF, los términos y el asistente usan la forma aprobada (`src/i18n/es.ts:1417`, `src/lib/planPdf.ts:70`, `server/src/pages/legal.ts:94`, `server/src/lib/assistant.ts:23`) |
| V2 | PASA | Mismo sha256 `46b4c9eff57b` |
| V3 | PASA | Una copia con `'Coach personal de nutrición'` → detectada |
| V4 | FALLA (hallazgo) | `web/landing/index.html:113` «Marcos es coach.» y `:167` «Marcos Feliz es coach.»; `web/landing/en/index.html:113` y `:167` «Marcos is a coach.» / «Marcos Feliz is a coach.» |
| V5 | PASA | `git grep -i -E "(es|is a|soy) coach[.,]|coach personal|personal trainer|entrenador personal"` encontró las 2 líneas `:167`, que el patrón del script no veía. No hay «entrenador personal» ni «personal trainer» |

Propuesta: `propuestas/D02-web-descripcion-marcos.diff`, con las 4 líneas (`git apply --check` sin errores). No se aplicó: toca la web pública.

### D03 · Textos en inglés que quedaron en español y al revés — **NO VERIFICADO**
V1–V5: NO VERIFICADO. Existe `src/i18n/__tests__/untranslated.test.ts`, que pasa en la línea base y cubre parte de esto; no se revisó su alcance.

### D04 · Faltas de ortografía en `src/i18n/es.ts` — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### D05 · Textos demasiado largos para 320 px — **NO VERIFICADO**
V1–V5: NO VERIFICADO (requiere renderizar).

### D06 · Nombres de ejercicios iguales en catálogo, mapa, rutinas y fotos — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### D07 · Nombres de suplementos iguales en biblioteca, protocolo y plan de 21 días — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### D08 · Fuentes de suplementos con fecha de revisión — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### D09 · Privacidad y términos frente al código — **NO VERIFICADO**
V1–V5: NO VERIFICADO. Punto de partida: los plazos reales están en `server/src/lib/usage.ts:80-102` (`RETENTION`: uso 45 días, peticiones IA 2, llamadas IA 90, webhooks 30, tokens push 60, mensajes del coach 30…). No se compararon con `server/src/pages/legal.ts`.

### D10 · Aviso de orientación de coach en cada pantalla de dieta, macros y plan — **NO VERIFICADO**
V1–V5: NO VERIFICADO.
