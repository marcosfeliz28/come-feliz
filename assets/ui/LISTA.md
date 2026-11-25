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


## H1 · Paquete correctivo para integración

| Archivo | Uso | Estado |
|---|---|---|
| `h1/icon.png` | Ícono iOS 1,024 × 1,024, opaco y a sangre | Listo para conectar |
| `h1/android-foreground.png`, `android-background.png`, `android-monochrome.png` | Capas Android 1,024 × 1,024; símbolo dentro del 66% central | Listas para conectar |
| `h1/splash-icon.png` | Símbolo transparente 1,024 × 1,024, sin texto | Listo; fondo claro/oscuro documentado |
| `h1/notification.png`, `h1/favicon.png` | Notificación blanca 96² y favicon 48² | Listos para conectar |
| `h1/tabs/*.svg` | Hoy, Progreso, Registrar, Coach y Ajustes; activo/inactivo, viewBox 24, sin texto | Diez vectores separados |
| `h1/criterios-h1-integracion.md` | Rutas, geometría y recomendación de fondos | Entregado |

Este paquete en `e8f7109b` sustituye para integración a los exploratorios `h1/tabbar.svg` y `h1/splash.svg`. Falta prueba visual de Claude en iOS y Android.

## H4/B2 · Recorridos con los videos existentes

| Archivo | Uso | Estado |
|---|---|---|
| `h4/recorridos-video.html` | Zona → ejercicio y rutina → ejercicio con reproductor | Muestra editable |
| `h4/criterios-video-h4.md` | Portada, dos variantes, carga por demanda y estado sin video | Contrato de integración |

La muestra referencia IDs y nombres ES/EN del catálogo. No contiene, copia ni regenera los 122 MP4 existentes.

## H5 · Progreso y seguimiento

| Archivo | Uso | Estado |
|---|---|---|
| `h5/progreso-seguimiento.html` | Peso, medidas, check-in, fotos privadas y recordatorios | Muestra editable |
| `h5/criterios-h5.md` | Casos listo, vacío, carga y error | Entregado |

Lote `30f81e07`; sin datos reales ni integración.

## H6 · Servicios, retos y chat

| Archivo | Uso | Estado |
|---|---|---|
| `h6/servicios-chat.html` | Servicios del coach, plan/formulario, reto, WhatsApp y chat | Muestra editable |
| `h6/criterios-h6.md` | Estados listo, vacío, carga y error; voz hasta 110 s | Entregado |

Lote `c57be58b`; sin mensajes ni datos reales.

## H7 · Suplementos y categorías

| Archivo | Uso | Estado |
|---|---|---|
| `h7/suplementos-categorias.html` | Categorías y primera muestra usando fotos ya registradas | Muestra editable |
| `h7/inventario-h7.md` | Medición de 512 entradas y cobertura fotográfica | Inventario medido |

Lote `a2e2ff97`: 13 archivos de catálogo, 9 categorías y 80 fotos individuales registradas. No se generó el catálogo completo; quedan hasta 432 imágenes por cotejar antes de producir.
