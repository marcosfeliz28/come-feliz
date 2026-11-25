# Inventario visual · Parte H

H0 es para aprobación. La tabla registra la muestra y sus referencias, no archivos nuevos de producción.

| Archivo | Pantalla / uso | Tamaño | Peso |
| --- | --- | --- | --- |
| `assets/ui/estilo/hoja-de-estilo.html` | Muestra de botón, tarjeta, ícono, objeto y movimiento | Fluido: 320/390/768 px y escritorio verificados | Menos de 12 KB |
| `assets/ui/estilo/tokens.json` | Referencia visual para todas las áreas | No aplica | Menos de 3 KB |
| `assets/ui/estilo/criterios-h0.md` | Dirección, contraste, reglas y aplicación por área | No aplica | Menos de 6 KB |

Las fuentes ya existen bajo `assets/fonts/`. H1–H9, B1/B2 y G1–G3 no se modifican en esta entrega de aprobación.

## H-0.2 · Revisión editorial

| Archivo | Uso | Medidas | Peso |
|---|---|---|---|
| `estilo/hoja-de-estilo-h02.html` | Muestra responsive y movimiento de Hoy | 320–1260 px probados | ~6 KB |
| `estilo/arte-editorial-h02.webp` | Referencia editorial de comida, agua y ejercicio | 640 × 800 | 84,946 bytes |
| `estilo/criterios-h02.md`, `estilo/tokens-h02.json` | Reglas y valores visuales | N/A | <4 KB juntos |

## H-0.3 · Ajustes de precisión

| Archivo | Uso | Medidas | Peso |
|---|---|---|---|
| `estilo/hoja-de-estilo-h03.html` | Muestra, medidor de agua y controles | 320–1260 px probados | ~8 KB |
| `estilo/arte-editorial-h03.webp` | Retoque de arte editorial | 640 × 800 | 77,914 bytes |
| `estilo/criterios-h03.md` | Criterios de la revisión | N/A | <2 KB |


## H-0.3 · Comparativa del agua

| Archivo | Uso | Medidas | Peso |
|---|---|---|---|
| `estilo/hoja-de-estilo-h03-agua.html` | Comparador A/B; temas claro/oscuro y modo sin movimiento | Responsive por CSS; render visual pendiente | 9,263 bytes |
| `estilo/arte-editorial-h03-agua-a.png` | Muestra Higgsfield A · cristal óptico | 896 × 1,120 | ~1.28 MiB |
| `estilo/arte-editorial-h03-agua-b.png` | Muestra Higgsfield B · cristal facetado | 896 × 1,120 | ~1.33 MiB |
| `estilo/criterios-h03-agua.md` | Comparación y recomendación | N/A | 1,336 bytes |

No sustituye H-0.3 hasta que Marcos apruebe una alternativa. No se avanzó a H-1.


## H1 · Base de la app · muestra

| Archivo | Uso | Estado |
|---|---|---|
| `h1/icon-master.svg` | Ícono principal editable | Muestra |
| `h1/icon-foreground.svg`, `icon-background.svg` | Capas adaptativas | Muestra |
| `h1/icon-monochrome.svg`, `favicon.svg`, `notification.svg` | Monocromo, web y notificación | Muestra |
| `h1/splash.svg` | Arranque fijo y grupos para Reanimated | Muestra |
| `h1/tabbar.svg` | Cinco pestañas, activo/inactivo | Muestra |
| `h1/criterios-h1.md` | Integración, movimiento y temas | Entregado para revisión |
| `estilo/capturas/h1-base-preview.webp` | Lámina de revisión | 1,200 × 760 |

## H2/H3 · Macros y comida · primera muestra

| Archivo | Uso | Estado |
|---|---|---|
| `muestras/h2-h3-macros-comida.html` | Calorías, macros separados, agua, comida y pestañas | Muestra editable |
| `muestras/criterios-h2-h3.md` | Alcance y datos ilustrativos | Entregado para revisión |

Nada de este bloque está integrado ni verificado en la app. Claude debe devolver ruta, versión, prueba y resultado antes de cambiar el estado.


## H4 · Atlas y cuerpo · muestra base

| Archivo | Uso | Estado |
|---|---|---|
| `h4/atlas-base-muestra.webp` | Concepto frente/espalda para validar luz y fibras | Muestra; no GLB |
| `h4/atlas-inventario.md` | Matriz de 13 zonas y QA pendiente | Inventario abierto |

La muestra es más musculada y masculina de lo ideal para una figura neutral; no se multiplica todavía por zona. Falta modelo 3D, giro, toque, mapa 2D, ES/EN, consulta y QA.
