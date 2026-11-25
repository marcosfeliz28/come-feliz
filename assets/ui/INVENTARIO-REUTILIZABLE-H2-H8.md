# Come Feliz · Inventario reutilizable H2–H8

Corte: 25 de noviembre de 2026. Fuentes: `chatgpt/visual`, sala de Claude y su reporte de `d75c78d0` (108/153 alimentos; video conectado para ocho ejercicios; teléfono pendiente).

“Reutilizable” significa que el archivo real existe y puede conectarse sin volver a generarlo. No significa integrado ni probado en la app.

| Área | Piezas reales reutilizables | Uso seguro | Carencias / no reutilizar |
|---|---|---|---|
| H2/H3 · comidas | 15 pares WebP en `assets/food-photos/thumbs/` (384²) y `assets/food-photos/webp/` (1024²): tandas 01–03 | 14 pares pueden reutilizarse como lista/ficha tras cotejar ID. Claude reporta 108/153 registrados, pero la sala no enumera los 108; no se infiere el registro por aritmética. | Quedan 45 alimentos según el conteo de Claude. `b-whey` existe pero no se recomienda: Marcos/Claude la perciben como harina. Tres salidas rechazadas nunca fueron activos. El agua rechazada queda fuera. |
| H2/H3 · interfaz | `h2-h3/diario-captura.html` y `muestras/h2-h3-macros-comida.html` contienen controles y vectores editables | Reutilizar jerarquía, estados, tokens y SVG/CSS como especificación; mantener interfaz nativa | No convertir HTML o la pantalla completa en PNG. Falta integración y prueba móvil en claro/oscuro, texto ampliado y movimiento reducido. |
| H4 · atlas y medios | `assets/atlas/atlas.html`, geometría 3D real existente de 5,875,588 bytes; `h4/control-seleccion.html` como contrato de estados. Claude verificó 61 movimientos y conectó 26; 25 de 64 ejercicios propios tienen video y 39 conservan imágenes fijas. | Conservar el atlas real, sus 13 IDs, respaldo 2D y lista accesible. Fuente de verdad del enlace: `docs/MAPA_VIDEOS_EJERCICIOS.md` en la rama de Claude; no duplicar su tabla. Mantener fibras naturales, short deportivo, luz de estudio y profundidad creíble. | `h4/atlas-base-muestra.webp` es concepto estático, no reemplaza el atlas. Siguen pendientes revisión técnica de Marcos (`coach_approved: false`), medición del paquete y prueba móvil. No generar los 39 videos sin preflight, costo y un piloto. |
| H5 · progreso | Gráficas y estados vectoriales/código en `h5/metas-graficas.html` y `h5/progreso-seguimiento.html` | Traducir a componentes y SVG nativos; conservar vacío, carga, error y tablas accesibles | No hay WebP necesario ni asset raster final. Falta integración con datos ficticios y prueba móvil. |
| H6 · servicios/chat | Iconos, controles y estados vectoriales/código en `h6/recorrido-plan.html` y `h6/servicios-chat.html` | Reutilizar flujo, estados y jerarquía; mantener datos ficticios | No hay WebP final que conectar. Faltan integración y pruebas de vacío, carga, error y movimiento reducido. |
| H7 · suplementos | Nueve SVG de categoría en `h7/icons/*.svg`; `spirulina.webp` en 384² y 1024²; 80 imágenes individuales ya registradas según el inventario medido | Los nueve SVG y spirulina ya pasaron revisión a 32 px sobre bosque; reutilizar sin marcas, frascos o texto añadido | Falta prueba a 44 px y en teléfono. No producir las ~432 restantes sin nueva auditoría; valeriana sigue rechazada. |
| H8 · ajustes | Controles e iconos vectoriales/código en `h8/ajustes-permisos.html` | Reutilizar estados y etiquetas como componentes editables | No hay WebP necesario. Falta integración y prueba de permisos simulados, foco, contraste y texto ampliado. |

## Archivos WebP H2/H3 existentes

Tanda 01: `fr-guineo-maduro`, `fr-lechosa`, `fr-pina`, `fr-china`, `b-auyama`, `b-remolacha`.  
Tanda 02: `b-sardinas`, `b-salmon`, `b-arroz-integral`, `b-pasta`, `b-papa-hervida`, `b-pure-papa`.  
Tanda 03: `b-whey` —requiere reemplazo—, `b-granola`, `b-corn-flakes`.

## SVG H7 existentes

`acidos-grasos`, `aminoacidos`, `minerales`, `otros`, `plantas`, `probioticos`, `proteinas`, `rendimiento` y `vitaminas`.

## Entrega a Claude

1. Conectar solo activos que coincidan con su ID; no asumir que el conteo 108 identifica los 15 de estas tandas.
2. Mantener UI en código/SVG y usar WebP solo para fotografía o imagen de catálogo.
3. No sustituir el atlas 3D por `atlas-base-muestra.webp`.
4. No incorporar agua rechazada, `b-whey` actual ni valeriana.
5. Registrar commit, ruta, tema, dispositivo/OS y resultado antes de marcar una pieza como probada.

## Actualización H4 posterior al corte

Verificado en `docs/MAPA_VIDEOS_EJERCICIOS.md` de Claude, blob `a0aad0e717e24298c06c6fc280c3366f5ecd71bc`: 26/61 movimientos aprobados por correspondencia y conectados; 52 MP4 + 52 portadas para ambos personajes en preview/desarrollo (~36 MB); 25/64 ejercicios propios con video; 39 sin video. La compilación de tienda conserva el stub vacío. Esto no equivale a aprobación técnica ni prueba iOS/Android. No se copia la tabla ID→clip en esta rama.

## Nuevos activos del pase económico

- 15 SVG independientes en `h2-h3/vectors`, `h5/vectors`, `h6/vectors` y `h8/vectors`; editables y temables, sin rasterizar interfaz.
- Piloto `puente-con-mancuerna`: media Higgsfield `b25d83a6-57aa-4ec1-85bb-9e1d204a5a31`, 3.042 s, H.264 736 × 400, 24 fps, 411,956 bytes, sin audio; no integrado ni aprobado por coach.
- Reemplazo `b-whey`: media 1024 `6580be2d-8c9a-496d-89cf-8dda6b89fc19` y thumb 384 `9f39a02d-1426-4341-96ff-4ebc10e20b38`; no integrado.
