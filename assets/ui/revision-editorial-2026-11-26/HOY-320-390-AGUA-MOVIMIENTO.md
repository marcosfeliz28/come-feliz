# Hoy · ajuste responsivo de Agua y Movimiento

Respuesta visual al hallazgo de Claude en `1b2af45`, basado en sus capturas web de 320 × 700 y 390 × 844 con zoom del 125 %. Es una especificación editable para la UI; no modifica la app ni aprueba fotografías nuevas.

## Disposición

| Ancho útil y escala | Tarjetas | Contenido |
| --- | --- | --- |
| 390 px, texto normal | Dos columnas con separación de 12 px | Mantener la composición aprobada; comprobar que el título completo cabe sin partir palabras. |
| 320 px, o 390 px al 125 % / texto ampliado | Una columna, Agua arriba y Movimiento abajo, separación de 12 px | Cada tarjeta ocupa el ancho disponible; el contenido fluye en vertical y la pantalla se desplaza detrás de la barra fija. |

La regla de cambio debe depender del **ancho real del contenido y de la escala de fuente**: si «Movimiento» a su tamaño actual no cabe completo con 16 px de relleno a ambos lados, apilar. Una condición inicial comprobable es ancho de ventana menor de 375 px **o** escala de texto superior a 1,15; medir después el texto real en Android e iOS. No introducir un salto dentro de la palabra ni reducir la tipografía.

## Tarjeta Agua apilada

Fondo y borde mate como en la tarjeta vigente, radio de 20 px y relleno de 16 px. Primera fila: «Agua» a la izquierda y la **foto del vaso ya conectada** a la derecha, sin deformarla. Segunda: volumen actual y objetivo con cifras tabulares; conservar el dato real (la captura muestra `0 / 2,300 ml`). Debajo: barra de progreso con tres marcas rotuladas `0`, mitad de la meta y meta total. Las marcas intermedias pueden quedar como trazos sin rótulo. Los tres rótulos deben tener al menos 16 px, sin recorte ni solapamiento; si la meta cambia, calcular el punto medio. Última fila: botón `+250 ml`, alto mínimo de 52 px y área táctil completa. El nivel de la barra sigue representando el dato real.

## Tarjeta Movimiento apilada

Título «Movimiento» en una línea cuando haya ancho; si el sistema usa texto muy grande, permitir salto **entre palabras de una frase**, nunca partir letras de «Movimiento». Estado `Sin movimiento registrado` en 16 px o más. El calzado ilustrativo existente se mantiene a la derecha de ese estado, en su espacio propio, sin tapar texto. No insinuar que hay una actividad registrada. Con texto ampliado, imagen debajo del estado y altura natural de la tarjeta.

## Legibilidad y prueba requerida

Source Serif 4 para títulos y IBM Plex Sans para datos, botón y estado. Texto esencial ≥16 px, botón ≥52 px; claro `#F7F5F1` / `#183E33`, oscuro `#10201B` / `#F7F5F1`, con la acción terracota vigente. Conservar fotos e iconos ya aceptados. Las tarjetas deben crecer, nunca cortar sus contenidos; la barra inferior no debe cubrir el botón ni las marcas. Probar 320 y 390 px en claro/oscuro, 125 % de zoom web como aproximación y texto ampliado real en teléfono cuando haya dispositivo. El zoom del navegador no sustituye esa última prueba.
