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


## H2/H3 · Diario y captura sin fotografía pendiente

| Archivo | Uso | Estado |
|---|---|---|
| `h2-h3/diario-captura.html` | Diario, porción, escáner y voz | Muestra editable |
| `h2-h3/criterios-diario-captura.md` | Estados listo, vacío, carga, error y permiso | Entregado |
| `h2-h3/matriz-fotos-h3.md` | Cotejo exacto de fotos | 153 solicitadas; 93 registradas; 60 faltantes |

No usa la foto editorial pendiente ni el arte de agua rechazado. El lote pequeño de H3 propone ocho IDs, pero no se generaron imágenes.

## H7 · Iconos y lote individual

| Archivo | Uso | Estado |
|---|---|---|
| `h7/icons/*.svg` | Nueve categorías, viewBox 64, sin texto | Entregados |
| `h7/lote-individuales.md` | Cotejo 512/80 y ocho candidatos ausentes | Especificado; no generado |

Los candidatos iniciales duplicados se descartaron antes de generar. La lista final contiene solo IDs ausentes de `SUPPLEMENT_PHOTOS`.

## H8 · Ajustes, perfil y permisos

| Archivo | Uso | Estado |
|---|---|---|
| `h8/ajustes-permisos.html` | Ajustes, perfil, privacidad, diagnóstico y permisos | Muestra editable |
| `h8/criterios-h8.md` | Contrato de estados e integración | Entregado |

Cotejado con las rutas reales de Claude. No existe `permissions.tsx`; los permisos se presentan como estados de las funciones y de Ajustes.

## H9 · Tienda

| Archivo | Uso | Estado |
|---|---|---|
| `h9/checklist-tienda.md` | Requisitos previos a capturas y publicación | Checklist solamente |

No se crearon capturas ni materiales de tienda.


## H3 · Fotos editoriales · Tanda 01

| IDs | Archivos | Estado |
|---|---|---|
| `fr-guineo-maduro`, `fr-lechosa`, `fr-pina`, `fr-china`, `b-auyama`, `b-remolacha` | 6 WebP 384² en `food-photos/thumbs/` y 6 WebP 1024² en `food-photos/webp/` | Entregados; no registrados en app |
| `ui/h3/fotos-tanda-01.md` | Jobs, coste, pesos y QA por ID | Entregado |

Lote Higgsfield de seis solicitudes únicas: 4.5 créditos preestimados y confirmados por la herramienta; 6/6 jobs completados. Sin reintentos, duplicados ni producción H7 adicional.


## H5/H6 · Vistas reutilizables adicionales

| Archivo | Uso | Estado |
|---|---|---|
| `h5/metas-graficas.html`, `h5/criterios-metas-graficas.md` | Metas, rangos 7/30/90, gráfica, tabla accesible y estados | Entregados |
| `h6/recorrido-plan.html`, `h6/criterios-recorrido-plan.md` | Elegibilidad → formulario → revisión → entrega; estados del plan | Entregados |

Complementan las láminas H5/H6 anteriores; no las duplican y no usan generación de imagen.

## H7 · Piloto individual 01

| ID | Archivos | Estado |
|---|---|---|
| `spirulina` | `supplements/thumbs/spirulina.webp` 384²; `supplements/webp/spirulina.webp` 1024² | Aprobada para conectar |
| `valerian` | Job documentado en `ui/h7/piloto-individual-01.md` | Rechazada por ambigüedad botánica; sin activo |

Dos generaciones máximas, 1.5 créditos exactos preestimados. No se disparó el resto del inventario ni se editó el registro de aplicación.


## H4 · Control reutilizable de selección

| Archivo | Uso | Estado |
|---|---|---|
| `h4/control-seleccion.html` | Estados libre, pulsada, seleccionada, sin coincidencias y respaldo 2D | Lámina editable en HTML/SVG |
| `h4/criterios-control-seleccion.md` | Contrato de interacción y 13 IDs activos | Entregado |

No afirma ni sustituye un modelo 3D. Cotejado con `src/lib/muscles.ts`.

## H3 · Fotos editoriales · Tanda 02

| IDs | Archivos | Estado |
|---|---|---|
| `b-sardinas`, `b-salmon`, `b-arroz-integral`, `b-pasta`, `b-papa-hervida`, `b-pure-papa` | 6 WebP 384² en `food-photos/thumbs/` y 6 WebP 1024² en `food-photos/webp/` | Entregados; no registrados en app |
| `ui/h3/fotos-tanda-02.md` | Cotejo, jobs, coste, pesos, hashes y QA | Entregado |

Lote Higgsfield de seis solicitudes únicas: 4.5 créditos confirmados en preflight, 6/6 completadas, sin reintentos. Los 12 destinos estaban ausentes en ambas ramas antes de generar.


## H3 · Fotos editoriales · Tanda 03 y consolidado

| IDs | Archivos | Estado |
|---|---|---|
| `b-whey`, `b-granola`, `b-corn-flakes` | 3 WebP 384² en `food-photos/thumbs/` y 3 WebP 1024² en `food-photos/webp/` | Entregados; no registrados en app |
| `b-salchicha`, `b-pan-integral`, `b-pan-blanco` | Jobs documentados en `ui/h3/fotos-tanda-03.md` | Rechazados; sin activos |
| `ui/h3/matriz-consolidada-18.md` | Estado entregado/registrado/probado de las tres tandas | 15 entregados; 0 registrados; 0 probados por Claude |

Seis solicitudes únicas, 0.9 créditos exactos estimados y 6/6 completadas; sin reintentos. Tres salidas se descartaron por desviarse de la cantidad o soporte exigidos por la matriz.


## H4 · Cotejo atlas 360°, accesibilidad y catálogo

| Archivo | Uso | Estado |
|---|---|---|
| `h4/matriz-atlas-catalogo.md` | Tabla humana de 13 IDs, rutas, movimiento de prueba, medios y huecos | Mapeado; no probado en app |
| `h4/matriz-atlas-catalogo.json` | Evidencia estructurada con commit, hash del atlas y resultados | 13 mapeados; 12 con movimiento; 1 vacío |

Auditoría sin créditos sobre la rama de Claude `788485aa`. Reutiliza el atlas existente de 5,875,588 bytes; no añade cuerpo, geometría, vistas aisladas ni código.


## Correctivo de integración · 2026-11-25

| Entrega | Resultado | Estado |
|---|---|---|
| `h1/icon.png` + `h1/icon-master.svg` | PNG RGB 1024² a sangre, sin alfa/tRNS | Revisado en archivo y visual; teléfono pendiente |
| `h1/tabs/*.svg` | Cinco pestañas diferenciadas; activo/inactivo por grosor 2.6/1.6, Hoy casa, Registrar central | Revisado a 32 px; teléfono pendiente |
| `h2-h3/`, `h4/`, `h5/`, `h6/`, `h8/` | Mínimo 16 px, claro/oscuro, movimiento reducido | Revisión de fuente; render HTML y teléfono pendientes |
| `h7/icons/*.svg` | Nueve categorías verificadas a 32 px sobre bosque | Revisión visual; 44 px y teléfono pendientes |
| `QA-INTEGRACION-MOVIL.md` | Evidencia por archivo y criterio editorial vigente | Entregado |


## H1 claro + inventario reutilizable H2–H8

| Archivo | Uso | Estado |
|---|---|---|
| `h1/splash-symbol-cream.svg` | Símbolo transparente legible sobre fondo crema | Fuente revisada; integración y teléfono pendientes |
| `h1/splash-symbol-cream.md` | Contraste WCAG y contrato de exportación | Entregado |
| `INVENTARIO-REUTILIZABLE-H2-H8.md` | SVG/WebP reales, usos seguros y carencias | Entregado |

La variante oscura existente permanece intacta. No se modificó configuración de la app, no se rasterizó interfaz y no se usaron créditos.


## H1 · Estados activos por forma

| Archivos | Cambio | Estado |
|---|---|---|
| `h1/tabs/{hoy,progreso,coach,ajustes}-active.svg` | Silueta rellena; inactivos permanecen como contorno | Fuente revisada; render y teléfono pendientes |

H4 actualizado contra el mapa de Claude: 26/61 movimientos conectados, 25/64 ejercicios propios con video y 39 sin video. No se duplicó su tabla ni se generaron clips.


## Piezas SVG H2–H8 + piloto de bajo costo

| Entrega | Contenido | Estado |
|---|---|---|
| `PIEZAS-SVG-H2-H8.md` y carpetas `h2-h3/vectors`, `h5/vectors`, `h6/vectors`, `h8/vectors` | 15 vectores escalables; medidor, acciones, gráficas, servicios, chat y ajustes | Revisados visualmente sobre bosque; integración pendiente |
| `h4/piloto-video-bajo-costo-01.md` | Puente con mancuerna, 3.042 s, sin audio | Muestra Higgsfield 3.75 créditos; coach/teléfono pendientes |
| `h3/reemplazo-b-whey.md` | WebP 1024 y 384 | Muestra Higgsfield 0.75 créditos; conexión pendiente |

No se generó el resto del lote. El costo mínimo medido para animar 38 videos adicionales supera el saldo si cada uno conserva fotograma propio; se requiere aprobar el piloto y reusar/3D antes de escalar.
