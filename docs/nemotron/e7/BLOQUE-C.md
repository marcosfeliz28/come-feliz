# Bloque C · Chequeos de calidad de la app · 10 tareas

Base `4b3d01bd`, rama `nemotron/trabajo-c51`, 21-dic-2026. Script: `docs/nemotron/scripts/e7-evidencia.mjs`. Las V1/V2/V3/V5 automáticas están en `evidencia/verificar.txt`; la salida completa, en `evidencia/v1.txt`.
**Totales del bloque: HECHA 3 · PARCIAL 1 · NO VERIFICADO 6.**

### C01 · Pulsables sin `accessibilityLabel`, uno por uno — **NO VERIFICADO**
V1–V5: NO VERIFICADO. No se hizo la revisión uno por uno que pide el encargo para no repetir los 27 falsos positivos del B2 anterior.

### C02 · Contraste de los tokens del tema (claro y oscuro) — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### C03 · Números o unidades sin formato local — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### C04 · Cada ejercicio con inicio, fin y miniatura en disco — **NO VERIFICADO**
V1–V5: NO VERIFICADO. No se escribió el script.

### C05 · Imágenes de `assets/` que ningún código usa (solo lista) — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `e7-evidencia.mjs c05` → **3412 de 6271** imágenes sin uso (sin contar `revision-*` ni `evidencias/`; `@2x` y `@3x` cuentan por su nombre base). Por carpeta: `assets/ui/qa` 1763, `ui/h5` 634, `ui/h2-h3` 252, `ui/h8` 108, `ui/g3` 80, `supplements/webp` 80, `supplements/thumbs` 80 |
| V2 | PASA | Mismo sha256 `58485f908cab` |
| V3 | PASA | Una copia con `assets/huerfana.png` sin referencia → la lista la incluye |
| V4 | PASA | La app solo empaqueta lo que se pide con `require('…ruta completa…')`: `src/data/exerciseMediaBundled.ts:7` y `src/components/supplementImages.ts:39`. No hay `require` con variables en `src` |
| V5 | PASA | 4 muestras con `git grep` por nombre sin extensión = 0 usos: `posters/13-abduccion-cuadrupedia-mujer.jpg`, `ui/h8/renders-v3/h8-v3-privacy-dark-320.png`, `ui/qa/…/chat-loading-es-light-320.png` y `supplements/webp/acai.webp` (`acai` solo aparece como id en `batch-06.json`, no como imagen) |

Corrección propia: la primera corrida daba 3440 porque contaba `@2x/@3x` como huérfanas; React Native las resuelve desde el nombre base. Quedan 3412. No se borró nada.

### C06 · Rutas sin pantalla o pantallas sin ruta — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### C07 · Claves de i18n sin usar y claves usadas que no existen — **PARCIAL**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `e7-evidencia.mjs c07` → es 3225, en 3225, 0 de un solo lado. La prueba existente `src/i18n/__tests__/i18nUsage.test.ts:131` («every translation key is used») pasa |
| V2 | PASA | Mismo sha256 `14f34ef858c5` |
| V3 | PASA | Copia sin la clave en `en` → `solo en es: 1`. Y en el repo: con una clave extra en es.ts fallan 2 pruebas (ver B15) |
| V4 | PASA | `i18nUsage.test.ts:126-135` |
| V5 | NO VERIFICADO | No se comprobó por separado la otra mitad: claves que el código usa y no existen |

### C08 · `console.log` olvidados — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `e7-evidencia.mjs c08` → **0** en `src` fuera de pruebas |
| V2 | PASA | Mismo sha256 `d98879eb481a` |
| V3 | PASA | Una copia con `console.log("x")` → `src/lib/x.ts:1` |
| V4 | PASA | Sin líneas que citar (0 resultados) |
| V5 | PASA | `git grep -n -F 'console.log(' -- src ':!*__tests__*' ':!*.test.*'` = 0 |

### C09 · Componentes de más de 600 líneas, con propuesta de división — **HECHA (propuesta)**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | 7 archivos: `components/ui.tsx` 992 (991 + fin de línea), `app/guide.tsx` 924, `app/add.tsx` 825, `app/(tabs)/settings.tsx` 774, `app/food.tsx` 674, `app/(tabs)/today.tsx` 655, `components/hoyEditorial.tsx` 617 |
| V2 | PASA | Mismo sha256 `127195221380` |
| V3 | PASA | Una copia con un `.tsx` de 700 líneas → aparece en la lista |
| V4 | PASA | Nemotron propuso la división (`evidencia/nemotron-c09.md`). Claude comprobó 5 de sus citas: `ui.tsx:742 Chip`, `:444 Field`, `:938 Avatar`, `guide.tsx:608 MealCard` y `add.tsx:818 SectionLabel` existen en esa línea |
| V5 | PASA | `wc -l` independiente: 7 archivos de más de 600 |

Propuesta: `propuestas/C09-division-componentes.md`. No cambia código. Limitación: `settings.tsx` y `today.tsx` tienen un solo componente, así que la división por secciones internas requiere leer el JSX, y eso no se hizo.

### C10 · Tamaño del paquete JS (`npx expo export`) — **NO VERIFICADO**
V1–V5: NO VERIFICADO. No se corrió el export.
