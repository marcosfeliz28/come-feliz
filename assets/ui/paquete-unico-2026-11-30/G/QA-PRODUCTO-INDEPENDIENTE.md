# QA de producto independiente — G

Fecha: 2026-11-30  
Alcance: reapertura de los siete PNG finales actuales, HTML, CSS, especificación, scripts y manifiesto del bloque G. Incluye los nuevos finales G1 de 320 × 700 @2x.  
Nivel de prueba: **archivo estático y código local**; no acredita integración, app, teléfono, accesibilidad nativa ni tienda.

## Dictamen ejecutivo

- **G1 claro/oscuro a 390 @2x: PASS de archivo.**
- **G1 claro/oscuro a 320 @2x: PASS de archivo.** El hallazgo anterior de recorte queda resuelto por reflujo real; no se hereda el antiguo REVISAR.
- **G2 máster y derivados: PASS de archivo.**
- **Integridad: PASS.** SHA256-G.txt coincide con los diez archivos que enumera.

Los PASS de este informe no autorizan integración o publicación.

## G1 — Tu día, de un vistazo

| Archivo | Dimensiones / modo | SHA-256 actual | Dictamen | Evidencia |
| --- | --- | --- | --- | --- |
| G1-tu-dia-light-390@2x.png | 780 × 1688, RGB | 4765f74d1d0d03643e3937df6d05307d5b390a6f3b79a4416fcdf6fcb5af9cfe | **PASS archivo** | Tema claro completo; foto, selector, chip ilustrativo, cifras, anillo, tres macros, CTA y barra sin cortes ni colisiones. |
| G1-tu-dia-dark-390@2x.png | 780 × 1688, RGB | 5574bbf6ce9533db6d97e6acb2364721d695c0ef31b050488d353f5822560b4a | **PASS archivo** | Paridad de contenido; contraste visual suficiente en texto, métricas, barras y acción. La superficie oscura no confunde tarjetas ni navegación. |
| G1-tu-dia-light-320@2x.png | 640 × 1400, RGB | 67dde9710b1b51fe314bbea706d497dcdffa1823f4a63050c17f2bc671c95bbb | **PASS archivo** | Reflujo real a 320 × 700 CSS px. Chip, anillo, metas, kcal, macros, barras, CTA y cinco destinos permanecen dentro del lienzo. |
| G1-tu-dia-dark-320@2x.png | 640 × 1400, RGB | 50f0ce16c216216230e49ed2a2c04e4aeea9b4fd4f03216fddcc09f63668d93e | **PASS archivo** | Mismo reflujo y contenido en oscuro, sin recorte lateral. Cifras y etiquetas conservan jerarquía y lectura. |

### Navegación

La navegación visible y el HTML conservan exactamente este orden:

1. Macros
2. Ejercicios
3. Registrar
4. Planes
5. Coach

Macros aparece activo y Registrar mantiene la posición central. A 320 px, Ejercicios refluye en dos líneas mediante una oportunidad de salto; el quiebre permanece dentro de su columna y no invade Macros ni Registrar. Las otras etiquetas permanecen completas.

### Reflujo, lectura y contraste

- El HTML activa .compact320 con size=320; no recorta un lienzo fijo de 390 px.
- A 320 px, la tarjeta pasa a x 10, ancho 300 y alto 472; la barra usa cinco columnas fluidas.
- El chip DATOS ILUSTRATIVOS, las cifras 1,120 kcal, 2,000 kcal, 880 kcal y los valores de macros permanecen completos.
- Texto funcional, unidades y etiquetas se especifican en 16 px o más.
- Perfil, selector, detalle y pestañas conservan objetivos declarados de 48 px o más; este QA no mide interacción real.
- Claro: texto bosque y secundario gris-verde se distinguen del fondo crema y la tarjeta.
- Oscuro: texto crema, secundario claro y acentos salmón/verde/dorado se distinguen de tarjeta y fondo bosque.
- prefers-reduced-motion: reduce elimina animaciones y transiciones en CSS.
- No se observaron rótulos solapados, cifras truncadas ni barras cortadas en ninguno de los cuatro finales.

### Datos ilustrativos y contenido

- Los cuatro finales muestran el distintivo DATOS ILUSTRATIVOS.
- Las kcal, meta, restante y macros se presentan como ejemplo editorial, no como registros reales del usuario.
- El HTML usa aria-label para el resumen del anillo, el bloque de macronutrientes, perfil y navegación.
- Este informe solo verifica que las etiquetas existen en el código; no prueba lector de pantalla ni árbol accesible de una app nativa.

### Archivos editables

| Archivo | SHA-256 actual | Dictamen |
| --- | --- | --- |
| G1-tu-dia-final.html | 32a2f9aff57aafab24192cc1a3e263b3c506a38673cd2cfbcc456a6e30fac417 | **PASS código local** |
| G1-tu-dia-final.css | 251d3bd17fb58196b72196b37f67b4924eb010f6369787b8ad8c946b9b75fed2 | **PASS código local** |
| render-g1.ps1 | d48f8a501663588c78847ef9f199a365752d997a89cd7a3343c0f3d6bc1aee00 | **PASS artefacto reproducible declarado** |
| SPEC-G.md | f314dc182fb6c82033ee6bc4f85b1ce2005ae34b37796b2abee3cdaf74299818 | **PASS coherencia con finales** |

G1 sigue siendo HTML/CSS/SVG editable; los PNG son referencias y no deben convertir la interfaz completa en una imagen.

## G2 — Plato dominicano

| Archivo | Dimensiones / modo | SHA-256 actual | Dictamen | Evidencia |
| --- | --- | --- | --- | --- |
| G2-plato-dominicano-master.png | 1536 × 1024, RGB | 1c68c6e111804500ff6973993513deb6ebd883a2a417b80a86df454b0744cd55 | **PASS archivo** | Fotografía cenital limpia; pollo asado, arroz blanco, habichuelas rojas guisadas y aguacate reconocibles. Texturas naturales en pollo, granos, piel de habichuela, aguacate, cerámica y mesa. |
| G2-plato-dominicano-1200x800.png | 1200 × 800, RGB | 4854229e2391db76ee183516aa4f004a03217d17501798b2021225fe3d8dea4c | **PASS archivo** | Derivado 3:2 conserva plato y cuatro componentes, con contexto material suficiente y sin cortar alimento relevante. |
| G2-plato-dominicano-800x800.png | 800 × 800, RGB | 5b74a2c147913baac4f317acd50a1fb29790da6c95e8de56f1c7d7c8684b029e | **PASS archivo** | Recorte cuadrado conserva íntegros pollo, arroz, habichuelas y aguacate; mantiene detalle útil para héroe móvil. |

La comida se percibe como fotografía real y dominicana, no como dibujo o render de juguete. No aparecen texto, manos, envases, marcas comerciales, logos, afirmaciones de salud o marcas de agua.

derive-g2.py: SHA-256 9b8dbc7d43e1a002da24a1d1793bb3042a2ff5ddde78a83168c2d97ebd83a884.

## Integridad

- SHA256-G.txt: SHA-256 e5466030f48263fc2a51699c99e63babe59d43324793b103cd25835dcf60619d.
- El manifiesto coincide con los cuatro PNG G1, los tres archivos editables/reproducibles enumerados y los tres PNG G2.
- Los siete PNG abren correctamente como RGB de 24 bits.
- Este pase no modificó imágenes ni src; solo reemplaza el informe independiente con los hashes vigentes.

## Límites honestos

- No se abrió la app ni se probó en teléfono, navegador integrado, PWA o tienda.
- No se validaron gestos, interacción, navegación real, teclado, lector de pantalla o escalado de texto del sistema.
- El contraste se revisó visualmente sobre los archivos; no se ejecutó una auditoría WCAG instrumentada.
- G2 se valida como fotografía y recorte; no acredita compresión o carga posterior dentro de la app.
- El PASS estático no implica integración ni publicación.
