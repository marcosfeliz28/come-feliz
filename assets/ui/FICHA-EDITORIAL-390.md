# Come Feliz · ficha de implementación editorial (390 × 844)

Estado: especificación propuesta para construir las cinco referencias oscuras ya entregadas (Hoy, Registrar, Progreso, Coach, Ajustes). Estas cifras son decisiones de diseño para una ventana lógica de 390 × 844 pt/dp; **no son medidas extraídas de los PNG**. Ajustar a área segura, tamaño de fuente del sistema y contenido real. Las imágenes siguen siendo referencias; texto, controles, gráficas y medidor se construyen en código/SVG.

Referencias: `assets/ui/revision-editorial-2026-11-26/01-hoy-oscuro.png` a `05-ajustes-oscuro.png`. Dirección: `assets/ui/PROMPT_EDITORIAL_MAESTRO.md`. Fuentes: Source Serif 4 e IBM Plex Sans variables, con licencia OFL incluida por Claude en la rama de integración.

## Retícula y espacios

- Ancho lógico 390; márgenes horizontales 20; columna útil 350. Respetar safe area; no codificar una altura fija para la barra de estado.
- Escala base de espacios: 4, 8, 12, 16, 20, 24, 32 y 40. Entre grupos de pantalla: 32; entre título y contenido: 20–24; entre tarjetas: 12–16.
- Relleno de tarjeta: 20 (compacta: 16). Separación interna de texto: 8–12. Separación entre icono y texto: 12.
- Tarjeta estándar: radio 20, borde 1. Foto editorial: radio 24 con recorte coherente y foco completo. Campo/control: radio 14. Botón principal: radio 16. Chips: radio 12.
- Barra inferior: cinco destinos reales Hoy, Progreso, Registrar, Coach y Ajustes. Objetivo táctil mínimo 48 × 48; botón Registrar central mínimo 52 × 52. Reservar área segura inferior. No colocar texto ni fotos detrás de la barra.
- Ancho de botones: al menos 52 de alto; 100% de la columna cuando sea acción primaria. Elementos repetidos con altura de fila mínima 56.

## Tipografía propuesta

Tamaños en pt/dp a escala de fuente 1×; interlineado explícito para que React Native no dependa de valores por defecto. Mantener crecimiento accesible sin recortar contenido.

| Uso | Familia | Peso | Tamaño | Interlineado | Nota |
|---|---|---:|---:|---:|---|
| Titular de pantalla | Source Serif 4 | 600 | 42 | 46 | Máximo dos líneas; reducir a 38/43 solo a 320 de ancho |
| Encabezado de sección | Source Serif 4 | 600 | 28 | 33 | Separación superior 32 |
| Título de tarjeta | Source Serif 4 | 600 | 22 | 27 | Evitar competir con el dato |
| Dato principal | IBM Plex Sans | 600 | 36 | 42 | Cifras tabulares |
| Dato secundario | IBM Plex Sans | 600 | 24 | 30 | Cifras tabulares |
| Texto de cuerpo | IBM Plex Sans | 400 | 16 | 24 | Longitud flexible |
| Etiqueta funcional y campo | IBM Plex Sans | 500 | 16 | 22 | No bajar de 16 |
| Botón y navegación | IBM Plex Sans | 600/500 | 16 | 22 | Primario 600; pestañas 500 |
| Nota secundaria visible | IBM Plex Sans | 400 | 16 | 22 | Preferir opacidad moderada y contraste AA |

Activar números tabulares (`tnum`) en progreso, agua, macros y unidades. Evitar mayúsculas sostenidas en texto largo; respetar acentos. La fotografía nunca contiene texto funcional.

## Color y superficie oscura

- Fondo `#10201B`; tarjeta `#192C25`; texto principal `#F7F5F1`; acento frío `#A9D6C1`.
- Acción `#FFB39F` con texto/icono `#10201B`. Contornos finos verde claro o crema con contraste suficiente; sombras cortas y neutras, no brillo plástico.
- Claro pendiente de revisión por pieza: punto de partida `#F7F5F1` fondo, `#183E33` texto, `#B74426` acción. No considerar aprobadas las variantes claras por esta ficha.
- Verificar contrastes AA en el componente real; los colores de los PNG generados no fijan valores de implementación.

## Aplicación a las cinco pantallas

- **Hoy:** titular 42/46; número de agua 24/30; unidades y `750 / 2,000 ml` en 16/22. El nivel del vaso corresponde a 37.5% y su escala/vector permanece editable. No convertir la foto y el medidor en una sola imagen.
- **Registrar:** cabecera 42/46; acción primaria 52 de alto; filas de alimentos/comidas mínimo 56. Mantener estados vacío, búsqueda y error como controles de la app.
- **Progreso:** titular 42/46; cifra de peso u objetivo 36/42; eje y leyenda de gráfica legibles a 16/22. Los datos `Ejemplo` no se guardan como datos del usuario.
- **Coach:** titular 42/46; tarjetas 20 de radio; servicios y acciones 16/22. `Foto del coach pendiente` sigue siendo placeholder; no usar la cara generada como retrato de Marcos.
- **Ajustes:** título 42/46; grupos separados 32; filas mínimo 56 y switch mínimo 48 de área pulsable; estados de permisos, diagnóstico y reducción de movimiento con texto 16/22.

## Validación pendiente de Claude

Comparar cada pantalla en simulador y teléfono a 390 de ancho y a 320, con fuente del sistema ampliada, claro/oscuro y reducción de movimiento. Comprobar cortes de título, contraste real, área pulsable, barra inferior y datos ilustrativos. Esta ficha no acredita pruebas en app ni aprobación de nuevas pantallas (incluida la muestra de cuádriceps).
