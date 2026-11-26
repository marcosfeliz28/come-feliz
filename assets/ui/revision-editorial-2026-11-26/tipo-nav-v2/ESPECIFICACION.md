# Come Feliz · tipografía y navegación editorial v2

**Actualización:** Marcos aprobó visualmente Dorsales corregido, Progreso, Coach y navegación el 26 de noviembre. Copias y hashes exactos en `../aprobados/APROBACION-TIPO-NAV-V2.md`. Las otras zonas del lote de 40 siguen pendientes; la app y el teléfono no se han probado.
**Estado al preparar la muestra:** candidata de revisión de Marcos. 26 de noviembre de 2026. Esta propuesta mejora las seis pantallas de zona del lote de 40, añade una revisión de Dorsales y refina la barra real de cinco pestañas. No cambia las imágenes anatómicas originales ni las sustituye por recortes de capturas. Se crearon dos fotos nuevas de corrección, Oblicuos con rodillas apoyadas y Dorsales de espaldas, sin sobrescribir los originales rechazados. La pantalla de zona es una ruta de pila en la app; por eso las nuevas vistas de zona no dibujan una barra inferior ficticia. La barra se revisa por separado en `renders/navegacion-light.png` y `renders/navegacion-dark.png`.

## Tipografía a 390 × 844

| Uso | Familia | Peso | Tamaño | Interlineado | Ajuste |
|---|---|---:|---:|---:|---:|
| Marca | Source Serif 4 | 700 | 19 px | 19 px | +0.035 em |
| Título de pantalla | Source Serif 4 | 650 | 39 px | 40.6 px | −0.038 em |
| Título de zona | Source Serif 4 | 650 | 32 px | 33 px | −0.035 em |
| Título de sección | Source Serif 4 | 650 | 21 px | 23 px | −0.02 em |
| Cifra tabular | IBM Plex Sans | 650 | 29 px | 29 px | −0.03 em |
| Texto, subtítulo, estado | IBM Plex Sans | 440–550 | 16 px | 20–23 px | −0.01 a 0 em |
| Botón primario | IBM Plex Sans | 650 | 17 px | 17 px | −0.015 em |
| Etiqueta de pestaña | IBM Plex Sans | 560 | 16 px | 16 px | −0.025 em |
| Rótulo accesorio | IBM Plex Sans | 650 | 16 px | 19 px | +0.02 a +0.06 em |

Todo texto visible usa al menos 16 px. Los números usan cifras tabulares. Fuente exacta y licencias OFL incluidas en `assets/fonts/` (los mismos binarios que Claude ya instaló). El texto y los controles se implementan en código; los PNG son vistas de revisión.

## Color, forma y navegación

| Elemento | Claro | Oscuro |
|---|---|---|
| Fondo | `#F7F5F1` | `#10201B` |
| Tarjeta | `#FFFCF7` | `#192C25` |
| Texto principal | `#183E33` | `#F7F5F1` |
| Texto secundario | `#52675C` | `#C9D8CE` |
| Acción | `#B74426` | `#FFB39F` |
| Borde | `#D7CCBD` | `#63776A` |

- Barra: 91 px de alto en la vista, cinco zonas de ancho igual. Cada acción final debe medir al menos 48 × 48 px. Botón Registrar: círculo de 40 px dentro de una zona táctil mayor; la implementación actual conserva su tratamiento central elevado.
- Iconos: `iconos/` contiene SVG 24 × 24 separados, activos a 2.3 px e inactivos a 1.8 px, `currentColor`, sin texto. Hoy es calendario; Progreso, barras con trayectoria; Coach, conversación con persona; Ajustes, engranaje; Registrar, suma. El estado cambia por grosor y color.
- Tarjetas: radio 19 px, borde de 1 px y sombra neutra suave solo en la lámina de navegación. Medallón anatómico circular de 106 px. Botón primario de 52 px.
- Los textos `Atrás`, `Entrenar`, `Elige una zona` y nombres de los ejercicios son referencias a las rutas y al catálogo que Claude debe conservar. Antebrazos dice «Ver relacionados». Lumbares mantiene «Sin ejercicios específicos verificados».

## Correcciones fotográficas independientes

| Archivo | Motivo | Tamaño | SHA-256 | Blob Git |
|---|---|---:|---|---|
| `oblicuos-hero-corto.png` | Plancha corta con ambas rodillas apoyadas; rostro despejado para el medallón | 1536 × 1024 | `7adc668b52606135d1d2201dd9ed56fa69d10efd7c61f920f28d4e9c6bf45cdc` | `6961451c346972bca08bb34fd12cd0eb9bb2d286` |
| `dorsales-hero-espalda.png` | Vista posterior que respeta el aprobado 16 y sustituye la pose deformada que Marcos rechazó | 1536 × 1024 | `2a5e58a123a721b52990fd4ab4914bb5897b162bf3ffb53b92243d4abd85a5e4` | `7ba962447352b550df7484387f44944ba2d6ee12` |

Prompt de Oblicuos: editar la foto del lote 40 preservando mujer, estudio, ropa y luz, con plancha lateral corta físicamente creíble, ambas rodillas flexionadas y apoyadas, cadera elevada, rostro libre a la izquierda y espacio superior derecho para el medallón. Prompt de Dorsales: nueva foto suelta basada en la composición del diseño aprobado 16, mujer adulta caribeña de espaldas en tres cuartos, brazos relajados, manos normales, cuerpo completo, estudio mate y espacio a la derecha; sin interfaz ni mancuernas. Herramienta: Imagen de ChatGPT. Los originales 17 y 34 no se sobrescribieron.

## Pruebas y límites

`preview.html` se renderizó localmente en Chrome sin red a 390 × 844 con escala 2: dieciséis PNG de 780 × 1688 (`renders/`), siete zonas claro/oscuro y navegación claro/oscuro. Se revisó la carga de fuentes, fotos y anatomías, la lectura de los títulos y el estado vacío. El supervisor detectó y mandó corregir la pose extendida de Oblicuos, el medallón que tapaba su rostro y los rótulos menores de 16 px. Marcos detectó deformidad en la foto original suelta de Dorsales; la nueva foto reproduce la vista de espaldas del diseño aprobado sin mancuernas ni manos deformadas. Ambas correcciones son candidatas. Falta aprobación de Marcos, validación en la app y prueba en teléfono. El recorte central del héroe vertical de Lumbares muestra la zona lumbar con detalle; antes de integrar hay que comprobar ese recorte en el contenedor real. No se generaron videos ni se gastaron créditos de Higgsfield; las dos fotos nuevas se hicieron con Imagen de ChatGPT.

La revisión final del supervisor pasó las dieciséis capturas, los diez SVG y las dos fotos corregidas tras esos ajustes. Es una revisión visual interna de archivos, no una aprobación de Marcos ni una prueba de la aplicación.

## Progreso y Coach completos

`pantallas-v2.html` extiende el sistema a dos pantallas reales, en claro y oscuro. Las cuatro capturas a 390 x 844 @2 están en `renders/`. Progreso conserva los datos **de ejemplo** 78.4 kg, 80.0 kg y −1.6 kg; gráfica SVG con cinco puntos y cinco fechas, y meta editable. Coach conserva Planes, Retos y Mensajes; «Foto de Marcos pendiente» es un estado honesto de maqueta, no contenido final. La identidad de la consulta es ficticia. La barra mantiene calendario, Progreso, Registrar central, Coach y Ajustes. Texto visible de 16 px o más; Source Serif 4 para títulos e IBM Plex Sans para datos y controles.

| Foto independiente | Tamaño | SHA-256 | Blob Git |
|---|---:|---|---|
| `progreso-hero-rd.png` | 1536 x 1024 | `f16513a6ddb003cca0b7960aeea925274b8b39454ff1f00b0d415b8a66638b62` | `6c3b344197086e98d05121d96ad8cd1fa60a9a86` |
| `coach-hero-consulta.png` | 1536 x 1024 | `0d13f1c177fd241b7b96b15661e55a2013d1d077de85d1ee06b62dc7083e0586` | `da1e1aa6aa8393aff3b22d1b1a3caa3d8fabdbe5` |

Generadas con Imagen de ChatGPT como fotos sueltas, sin texto ni interfaz. Prompt de Progreso: corredor adulto dominicano tonificado de forma natural en el Malecón de Santo Domingo, estudio editorial médico y deportivo, materiales, piel y luz verosímiles, sin anatomía deformada. Prompt de Coach: consulta ilustrativa entre coach dominicano ficticio y mujer adulta con tableta, estudio sobrio, manos naturales, sin suplantar a Marcos. El supervisor pasó revisión visual de las cuatro capturas y dos fotos; se corrigió la escala de fechas y el recorte del corredor antes de entrega. Falta prueba en la app, con texto ampliado y en teléfono.
