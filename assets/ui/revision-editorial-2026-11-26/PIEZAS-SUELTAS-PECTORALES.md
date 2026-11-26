# Pectorales: búsqueda de piezas independientes · 26 nov 2026

Estado: **tres piezas nuevas candidatas, pendientes de aprobación independiente**. Marcos aprobó la maqueta de Pectorales, no estas versiones sueltas. Claude conectó la vista en `b5a5b1364c5a55b63d374424784871cf53c702a3` y pide tres recursos para acercarla al diseño.

| Pieza solicitada | Resultado de búsqueda | Uso |
|---|---|---|
| Foto HD del hombre haciendo flexión | Solo aparece dentro de `aprobados/12-pectorales.png` (853 × 1844, blob `910d782f6c17e5d3a5ff1a652b215ab62192b914`). `assets/come-feliz/exercises/posters/04-flexiones-marcos.jpg` existe (42,961 B), pero es fotograma de otro sujeto/encuadre. `assets/zones/chest.webp` (30,110 B) es un press usado por Claude. | Ninguno reproduce la foto aprobada como original independiente. No instalar un recorte de la maqueta como foto final. |
| Medallón anatómico pectoral | Solo dentro del PNG compuesto; el repositorio ofrece `BodyMap` 2D esquemático, no ese medallón suelto. | Mantener respaldo 2D hasta aprobar el recurso. |
| Vista anatómica de tarjeta | Solo dentro del PNG compuesto; no se halló activo independiente con esa composición. | No recortar ni presentar una ilustración parecida como si fuera la aprobada. |

También se buscaron nombres relacionados en el árbol completo de 3,131 rutas de la rama Claude y en la Biblioteca conectada. No apareció el **PNG original exacto de Cuádriceps** ni las tres piezas separadas. En la carpeta autorizada de Drive «Come Feliz – Entregas ChatGPT» solo está el LEEME. La PC volvió a estar disponible: revisé la bóveda, Descargas, Escritorio, Documentos, Imágenes, OneDrive y los repositorios locales; ninguno contenía el PNG original exacto. Su salida en la galería de ChatGPT aún requiere recuperación. Por tanto, **Cuádriceps tiene aprobación visual, pero su archivo exacto sigue sin recuperar**.

## Plan y estado

1. Pendiente: recuperar el PNG exacto de Cuádriceps desde la galería; verificar dimensiones y hash antes de pasarlo a Claude. No regenerarlo silenciosamente.
2. Hecho: crear con Imagen de ChatGPT tres activos nuevos independientes, sin letras ni controles: foto de flexión de 1536 × 1024, vista anatómica frontal 1254² y vista anatómica de tarjeta 1254². No se usa la foto de Marcos como identidad del actor genérico.
3. Hecho: guardar originales, hashes y revisión agrupada de ocho imágenes. Pendiente: aprobación específica de Marcos antes de exportar a `aprobados/` y dar a Claude rutas para integración.
4. Claude mantiene entretanto el fotograma propio y el mapa 2D que ya reportó. La foto/ilustración nueva no reemplaza el atlas 3D, la UI editable ni las pruebas en teléfono.

No se consumieron créditos, no se alteró el PNG aprobado y no se tocó el código.

## Producción independiente para revisión · 26 nov 2026

Se crearon con Imagen de ChatGPT tres archivos nuevos, distintos de los originales incrustados en la maqueta aprobada. Son **candidatos** para revisión de Marcos, no activos aprobados ni instalados. Los primeros dos intentos anatómicos se descartaron por halos de color en bordes; no forman parte del lote.

| Pieza | Archivo candidato | Formato | Tamaño | Git blob | QA visual |
|---|---|---|---:|---|---|
| Foto de flexión | `candidatas/pectorales-sueltos/01-flexion-hero.png` | PNG 1536 × 1024 | 2,021,041 B | `cba314964a4b137c2d38d2ff821fc445018d5843` | Manos y pies visibles, alineación corporal y luz de estudio comprobadas. |
| Medallón anatómico | `candidatas/pectorales-sueltos/02-pectoral-frontal.png` | PNG 1254 × 1254 | 2,523,002 B | `682527a217c55b29fb065583d422c9e505b8127a` | Pectorales destacados, fondo crema opaco, sin halos; revisar recorte final circular. |
| Vista de tarjeta | `candidatas/pectorales-sueltos/03-pectoral-tres-cuartos.png` | PNG 1254 × 1254 | 2,827,820 B | `74a625d9c8d288802d097f6335a4f1394ba2fcda` | Perspectiva 3/4 distinta, fondo crema opaco, sin halos; revisar a escala de tarjeta. |

Verificación hecha: cabeceras y dimensiones PNG, inspección visual a tamaño completo de postura/anatomía, textura y luz, bordes y ausencia de texto. No se probaron en app ni en teléfono. La foto mantiene un actor genérico, no la identidad de Marcos. Estas piezas nuevas pueden cambiarse tras el visto bueno del grupo de 5–10; Claude debe conservar el respaldo actual mientras tanto. No se gastaron créditos de Higgsfield ni se generaron videos. Cuádriceps sigue pendiente de recuperación exacta.

La PC guarda una copia byte por byte de las cinco pantallas candidatas y estas tres piezas en `C:\Users\marco\ComeFelizDesignVault\candidates\zones-2026-11-26\`; el Pectorales aprobado está en `approved\12-pectorales.png`. Se compararon las nueve copias con Git y se añadieron al `catalogo.sqlite3` local con estado `candidate` o `approved` según corresponda. La bóveda tiene 45 registros en total. La revisión agrupada para móvil está en `REVISION-LOTE-8.md`.
