# Come Feliz · Aceptación en móvil
Corte inicial: `ee17c2cb`. «Integrado» significa conectado en código; «probado» requiere evidencia en la compilación del commit. Chrome no sustituye iOS o Android.

| Bloque | Pasos para aprobar | Estado inicial |
| --- | --- | --- |
| H1 · Arranque y pestañas | Inicio en frío en claro y oscuro; observar icono, splash, transición y tipografía. Recorrer Hoy, Progreso, Coach y Ajustes en escala de grises y lector de pantalla: identificar la tab seleccionada por forma y etiqueta. Registrar se conserva como acción central; comprobar que abre y devuelve el foco. PNG principal RGB 1024² sin alfa ni tRNS. | Conectado; corrección de icono y pestañas en curso. |
| H2/H3 · Hoy, macros, fotos y agua | 390 × 844 y texto ampliado: ninguna etiqueta esencial truncada; probar claro/oscuro y movimiento reducido. Fotografías en lista (384) y ficha (1024) deben corresponder al ID. No usar arte de agua rechazado. | Seis fotos registradas, nueve entregadas por registrar. Rediseño de pantallas sin integrar. |
| H4/B2 · Mapa, ejercicios, rutinas y videos | Girar libremente el cuerpo 3D no selecciona; tocar selecciona una zona y abre el catálogo filtrado. Repetir desde espalda, respaldo accesible y los 13 IDs de la matriz; Lumbares muestra estado vacío. Abrir la misma ficha desde el mapa y una rutina, reproducir el clip exacto y sus variantes autorizadas, validar poster/orden de carga y respaldo sin conexión. Probar build tienda y preview por separado. | Mapeado; reproducción en ambos recorridos pendiente. |
| H5 · Progreso | Ver estado vacío y con datos ficticios, fechas, unidades, gráficas y estado sin conexión. | Muestra, sin integración confirmada. |
| H6 · Servicios y chat | Comprobar jerarquía, texto grande, formulario y estados del chat con datos de ejemplo, sin activar cobros ni enviar información real. | Muestra, sin integración confirmada. |
| H7 · Suplementos | Confirmar categoría/ficha a 32 y 44 px en ambos temas; espirulina en lista y ficha. No incluir imágenes rechazadas. | Categorías y espirulina conectadas; móvil pendiente. |
| H8 · Ajustes | Contraste, foco, texto ampliado y etiquetas en permisos y privacidad; probar simulación sin cambiar permisos reales. | Muestra, sin integración confirmada. |
| H9 · Tienda | Capturas desde la compilación revisada, sin publicar. | Pendiente de H1–H8. |

Dirección: editorial fotorrealista, luz controlada, materiales mates y profundidad creíble. Atlas 3D con fibras naturales y short deportivo. Nada de geometría de juguete, acabados plásticos, caricatura o sombras decorativas exageradas. La estética no sustituye legibilidad, controles táctiles de 44 px o estado accesible.

Arranque: unificar a bosque `#183E33` en claro y bosque profundo `#10201B` en oscuro sin cambiar el símbolo. La parte crema `#F7F5F1` contrasta 10.86:1 y 15.50:1 respectivamente. En oscuro, `#2F4339` sobre `#192C25` da 1.39:1: solo decorativo. Para contornos funcionales y foco, `#82998D` alcanza 4.00:1 incluso sobre `#233A31`.

Evidencia por bloque: commit de la app, dispositivo/OS o simulador identificado, ruta, tema, pasos y resultado observado, captura/video de una cuenta ficticia y fallo reproducible si aplica. No atribuir a toda la app una prueba hecha en un solo bloque.

## Auditoría de archivos · 2026-11-25 05:42 AST

Criterio de estado: **archivo** = fuente inspeccionada o metadatos medidos; **visual** = raster/render observado; **teléfono** = ejecución física o simulador identificable. Nada se marca como aprobado en app sin la tercera columna.

| Área / archivos | Archivo | Visual | Teléfono | Evidencia y resultado |
| --- | --- | --- | --- | --- |
| H1 · `h1/icon.png`, `h1/icon-master.svg` | Sí | Sí, 1024² | No | PNG TrueColor RGB, 8-bit, color type 2, sin alfa ni tRNS; fondo bosque a sangre. |
| H1 · `h1/tabs/*.svg` | Sí | Sí, render 32 px | No | Hoy usa casa y ya no duplica Registrar. Activo 2.6 px / inactivo 1.6 px; la selección no depende solo del color. Registrar sigue siendo acción central. |
| H1 · `h1/criterios-h1-integracion.md`, `estilo/tokens*.json` | Sí | No aplica | No | Splash bosque: `#183E33` claro / `#10201B` oscuro. Crema queda diferida. Tokens alineados con Inter, `surfaceAlt #233A31` y borde funcional `#82998D`. |
| H2/H3 · `h2-h3/diario-captura.html`, `muestras/h2-h3-macros-comida.html` | Sí | No: render HTML local bloqueado | No | Fuente mínima medida 16 px; claro/oscuro y movimiento reducido presentes. La muestra ya no enlaza ni nombra el arte de agua rechazado; usa `fr-pina.webp`. |
| H4 · `h4/control-seleccion.html`, `h4/recorridos-video.html` | Sí | No: render HTML local bloqueado | No | 16 px, ambos temas y movimiento reducido. Se eliminó la silueta genérica tipo videojuego del reproductor; la portada queda ligada al MP4 existente, sin sustituir el atlas ni afirmar un 3D nuevo. |
| H5 · `h5/metas-graficas.html`, `h5/progreso-seguimiento.html` | Sí | No: render HTML local bloqueado | No | 16 px; claro/oscuro; movimiento reducido. |
| H6 · `h6/recorrido-plan.html`, `h6/servicios-chat.html` | Sí | No: render HTML local bloqueado | No | 16 px; claro/oscuro; movimiento reducido; datos de ejemplo. |
| H7 · `h7/icons/*.svg` | Sí | Sí, nueve iconos a 32 px | No | Los nueve se reconocen sobre bosque, mantienen UI plana/mate y no dependen de texto o marca. Falta comprobar 44 px, claro/oscuro reales y táctil. |
| H8 · `h8/ajustes-permisos.html` | Sí | No: render HTML local bloqueado | No | 16 px; claro/oscuro; movimiento reducido; sin cambiar permisos reales. |

El navegador de auditoría rechazó `file://` y también la carga de `localhost`; no se convirtió esa limitación en una aprobación visual. La revisión visual real se limitó a los rasteres H1/H7 abiertos localmente. No hay dispositivo ni simulador disponible en esta sesión.

Estándar editorial aplicado: nada infantil, caricaturesco, brillante como plástico o con sombras exageradas. El control H4 es una representación de estados, no una aprobación de anatomía. El atlas final debe conservar fibras naturales, short deportivo, luz de estudio y profundidad creíble; 3D solo donde ayuda a seleccionar, UI plana y nítida.

## Revisión local posterior — agua y H7

- `hoja-de-estilo-h03-agua.html` se sirvió por localhost y se observó en Edge: el WebP final carga completo, claro y oscuro conservan lectura y el control «Sin movimiento» cambia a estado activo.
- En movimiento reducido, `+ 250 ml` cambió el dato observado de `750 / 2,000 ml` a `1,000 / 2,000 ml` sin depender de animación. Se mantiene la escala exterior y el medidor SVG editable.
- La muestra ya no carga las escenas A/B rechazadas; ambas referencias visibles apuntan al WebP final y solo se muestra la opción elegida.
- Se corrigieron los textos auxiliares y la escala a 16 px mínimo. No es prueba en teléfono.
- H7: 44 SVG pasan parseo XML; la muestra corrige 81 individuales y etiquetas de 16 px. Se observó en Edge en claro y oscuro: nueve categorías completas, iconos legibles y tarjetas sin recorte. Los 180 WebP pasan formato/dimensiones; no fue probada en teléfono.
