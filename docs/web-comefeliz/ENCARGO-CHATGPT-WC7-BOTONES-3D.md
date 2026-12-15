# Encargo a ChatGPT (Dot) · WC7 · Botones en 3D para la web de Come Feliz

Pedido de Marcos (15-dic-2026): «quiero botones en 3D». Autorizó pasarlo a ChatGPT. Es solo diseño; **no se publica nada** (sigue vigente la orden de Marcos de no publicar ni tocar el DNS hasta que él apruebe; ver `ESTADO-PUBLICACION.md`).

## Qué hacer
Dar a los botones de la web un aspecto en relieve (3D): luz arriba, borde inferior más oscuro que simula grosor, sombra suave debajo, y al pulsar el botón «se hunde». Es un cambio de estilo: **el texto, las anclas y los `mailto:` no cambian**.

**Base:** el prototipo privado aceptado (`prototipo-privado/index.html`, revisión 4, README de esa carpeta). Entrega una copia nueva con el cambio; no toques la anterior.

**Botones que cambian** (lista de la revisión 4): «Ver planes» (inicio y pie), los cuatro «Consultar por correo» de los servicios, el del Reto de 21 días, el menú (☰ / Cerrar) y el botón de idioma (EN · English / ES · Español). El botón «App en pruebas» es una etiqueta, no un botón: no se toca.

## Reglas
- Solo los colores que ya están en la lámina A del README: acción **brasa** `#E2734F` con texto `#10201B` (5,46:1), crema `#F7F5F1`, verde `#10201B`/`#192C25`. El relieve se hace con sombras y degradados de **esos mismos tonos** (más claro arriba, más oscuro abajo). Si necesitas un tono nuevo, declárlo en la lámina con su contraste, como pide el README.
- Solo CSS. Sin imágenes nuevas, sin JavaScript nuevo, sin librerías, sin peticiones externas. El archivo sigue siendo autónomo.
- Animación solo con `transform` y `opacity`; con `prefers-reduced-motion` el botón cambia de estado sin moverse.
- Contraste del texto ≥ 4,5:1 en cada estado (normal, foco, pulsado); borde del botón ≥ 3:1 contra el fondo.
- Zona pulsable ≥ 48×48 px; el relieve no la reduce ni mueve el texto a otro lugar al pulsar más de 2 px.
- Foco visible de 3 px (el actual) en todos los botones, sin que lo tape la sombra.
- Sin desbordamiento horizontal a 320, 390 y 1440 px, en español e inglés, y con JavaScript apagado (los botones siguen siendo enlaces con su aspecto 3D).
- No cambies la copia ni las decisiones ya confirmadas: sin precios, sin teléfonos, Marcos como «Coach de fitness y de transformación».

## Aceptación (la comprueba la sesión de obra)
1. `diff` contra el prototipo: solo CSS (y, si hace falta, clases). Mismo texto, mismos enlaces.
2. Pares de contraste de los botones medidos en pantalla en cada estado y anotados en la lámina.
3. Playwright a 320/390/768/1440 px, ES/EN, con y sin JS y con movimiento reducido: 0 desbordamiento, 0 botones por debajo de 48 px, foco visible.
4. Dos o tres capturas de los botones (normal, foco, pulsado) en cada ancho.

## Fuera de este encargo: el video 360°
Marcos también pidió «ese video que dé un 360 mientras hace el ejercicio». **No lo hagas todavía.** Es un video nuevo de una persona haciendo el ejercicio, lo que choca con la regla de no mostrar personas generadas por IA (Fable bloqueó la portada `4e1c3636` por exactamente esto) y cuesta créditos de generación. Queda esperando la decisión de Marcos: si acepta una persona generada en ese caso, o si prefiere otra forma de mostrar el ejercicio (por ejemplo una ilustración de objetos o un maniquí sin rostro girando). Cuando decida, saldrá un encargo aparte, con presupuesto.
