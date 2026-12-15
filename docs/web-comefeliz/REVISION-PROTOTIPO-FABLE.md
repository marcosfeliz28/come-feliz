# Revisión del prototipo privado de ChatGPT (commits bee7cbd2 y 73a40d21)

## 1) Dictamen: aceptado con correcciones, solo como prototipo privado

No se devuelve: las reglas duras se cumplen y el correo está bien construido. Tres fallos impiden darlo por bueno tal cual:

- **Desplazamiento horizontal en móvil.** La página mide 389 px de ancho a 320 y 392 px a 390; lo causa la cuadrícula de 21 días del bloque del reto.
- **El menú móvil no abre al primer toque.** El primer toque sobre «Menú» lo abre y lo cierra en el mismo gesto; el segundo ya funciona.
- **El envase de Optimum Nutrition.** Es una imagen del fabricante sin permiso de reutilización, con reclamos de producto legibles, en un bloque que dice no recomendar.

La pauta (cancha verde, iPhone en perspectiva, salmón) la tomo como decisión de Marcos porque así me lo trasladó el coordinador. En el repo no consta: conviene añadirla a las DECISIONES.

Lo abrí con Chromium a 320, 390 y 1440, en ES y EN, con y sin JS, y miré las capturas. No edité el repo. No probé el correo en un teléfono real ni la existencia del buzón.

## 2) Reglas duras y decisiones

| Regla o decisión | Estado | Evidencia |
|---|---|---|
| Sin precios, WhatsApp ni compra | Cumple | No aparecen. La FAQ dice «No hay tarifas publicadas» y «Consultar no implica contratar». |
| Nada «garantizado» ni promesas | Cumple en el texto propio | Ningún verbo de resultado. El envase sí muestra «For muscle support & recovery» y «24 g protein per serving». |
| Cargo de Marcos; ni médico ni nutricionista | No evaluable | Marcos no aparece en ninguna parte. El Plan con coach no tiene nombre ni cargo (instrucción 9). |
| Sin personas generadas por IA | Cumple | Las tres imágenes son solo objetos. |
| Imágenes generadas | Excepción sin registrar | El teléfono con salmón y el tríptico (pesa, bote, libreta) parecen generados; no llevan metadatos y el README los llama «ilustraciones de concepto». La contraauditoría dice «nada generado» (líneas 944 y 1087). Quedan cubiertos por la pauta aprobada y van rotulados «Vista ilustrativa». |
| Reto de 21 días | Cumple | Nombre correcto y 21 casillas contadas. |
| No inventar prestaciones | Cumple | Los cinco servicios llevan «[Qué incluye · pendiente de Marcos]». |
| Valores nutricionales | Cumple | `b-salmon` en `foods-latam.ts`: proteína 22,1, carbohidratos 0, grasa 12,4 por 100 g; filete de 150 g. 33,15 → 33,2 g; 0 g; 18,6 g. Falta el identificador en el rótulo. |
| (a) Lámina A | Parcial | Fondo, superficie, crema, brasa y terracota correctos, con IBM Plex Sans. Fuera de lámina: `#c4d2ca`, `#31493f`, `#234938`, y texto `#10201b` sobre crema en lugar de `#183E33`. No está el logo real, solo el nombre escrito. |
| (b) Cinco servicios con huecos | Cumple | Cinco filas iguales. |
| (c) Correo | Cumple | Diez `mailto:` (cinco por idioma) a soporte@comefeliz.app, con el plan en asunto y cuerpo; la dirección también va como texto seleccionable. |
| (d) Capturas de QA | No aplica | No usa capturas reales; la pantalla del teléfono es ilustración. |
| (e) Todos al mismo nivel | Parcial | En Planes son iguales, pero el reto tiene además sección propia y entrada en el menú. |
| Instrucción 2 | Cumple | Portada → «Ver planes» → «Consultar por correo»: dos toques. |
| Instrucción 3 | Falla | Desplazamiento horizontal a 320 y 390. A 1440, bajo la libreta de Planes queda un hueco de unos 670 × 260 px. Ningún texto baja de 14 px; el botón principal está en la primera pantalla. |
| Instrucción 4 | Parcial | Capa opaca con cuatro datos y rótulo «Vista ilustrativa». No existe versión plana, el dispositivo es un iPhone reconocible y el salmón no es dominicano (cubierto por la pauta). |
| Instrucción 5 | Cumple | Descriptor literal; a 390 × 844 el botón acaba en y=356 y «App en pruebas» se ve. A 320 × 568 también. |

**Los 8 puntos de mi revisión de la 4.1.** Los seis SVG y su README no se tocaron; el commit solo añade el prototipo. Sobre el HTML:

| Punto | Estado |
|---|---|
| 1 · «Gratis» | No aplicado: dos etiquetas «Gratis», y la FAQ afirma que rutinas y suplementos son gratuitos. |
| 2 · Hueco en Planes 1440 | No aplicado (ver instrucción 3). |
| 3 · Enlace suelto en la franja crema | Ya no aplica: el bloque cambió. |
| 4 · Colores | No aplicado. |
| 5 · Interior del dispositivo | Igual en los tres anchos; ahora dice «Come Feliz / Diario / Almuerzo» dentro de la imagen. |
| 6 · Texto de ayuda único | Corregido. |
| 7 · README | No aplicado. |
| 8 · Cargo literal | Sigue sin aparecer. |

**Riesgos que pediste**
- **Optimum Nutrition.** `assets/supplements/category/sources.json` dice `reuse_rights_clearance.status: "pending"` y «Do not publish, advertise, print or distribute until the relevant license/permission is cleared». Ese archivo no está en la rama de ChatGPT, aunque su README lo enlaza. La imagen incrustada es idéntica a `proteinas-1024.webp` (mismo hash).
- **iPhone (no bloquea).** Se reconoce por la isla de la cámara, el marco de titanio con sus botones y el puerto con rejillas; el README lo llama «iPhone». Riesgo bajo en privado y real si se publica, porque Apple restringe el uso de la imagen de sus productos. La alternativa más barata no necesita imagen nueva: recortar la imagen por CSS para que no se vean la isla ni el borde inferior, o tapar la isla.
- **Peso.** El archivo pesa 1,09 MB, bajo el límite de 1,2 MB. La imagen principal pesa 84 KB, bajo los 120 KB. Las fuentes son dos TTF completos de 218 KB, 436 KB frente al tope de 150 KB. La cursiva del titular es sintética, porque no hay archivo de itálica.
- **Accesibilidad.**
  - Foco visible de 3 px en todos los controles.
  - Zonas de 48 px o más, salvo «Plans» (42 px) y «FAQ» (30 px) en el menú de escritorio en inglés.
  - Contrastes de texto de 4,99 o más.
  - Las casillas del reto dan 1,51 contra su fondo.
  - Las etiquetas accesibles en inglés («Email about…») no contienen el texto visible («Ask by email»).
- **Sin JS.** No hay inglés, ni menú en móvil, ni ampliación del envase. El resto se lee y los correos funcionan.
- **Idioma.** El cambio conserva la sección.

## 3) Lista para ChatGPT (para pegar)

> Revisión del prototipo privado (`prototipo-privado/index.html` y su `README.md`). Queda aceptado como prototipo privado a falta de estas correcciones. No cambies titular, descriptor, valores del salmón, textos de botones, correos ni el orden. Entrega el mismo archivo corregido.
>
> 1. **`index.html`, sección `#reto`, cuadrícula `.days`.** A 320 y 390 px la página se desplaza en horizontal: mide 389 y 392 px. Usa `grid-template-columns:repeat(7,minmax(0,1fr))` y `min-width:0` en los hijos de `.grid`. Aceptación: `document.documentElement.scrollWidth` igual al ancho de la ventana a 320, 390 y 1440, en ES y EN.
> 2. **`index.html`, script del menú, función `toggle`.** `menu.textContent=…` borra los `<span>` del botón; el clic llega al documento con un destino ya eliminado y el menú se cierra al instante. No reescribas el contenido del botón: cambia solo `aria-expanded` y muestra «Menú/Cerrar» con CSS o con spans fijos. Aceptación: un solo toque sobre la palabra «Menú» lo abre; otro toque, Escape o un toque fuera lo cierran; funciona en ES y EN.
> 3. **`index.html`, bloque «Biblioteca de suplementos».** Quita la imagen de Optimum Nutrition, el botón «Ampliar envase», el `<dialog id="product">` y su script. El permiso de reutilización está pendiente y el envase muestra reclamos de producto. Sustitúyela por el bote sin marca que ya está en el panel central del tríptico: `<div class="photo">` con `background-position:50% center` y rótulo «Vista ilustrativa». Aceptación: no aparece ninguna marca comercial, logotipo ni reclamo de producto en el archivo; no queda ningún base64 de esa imagen.
> 4. **`README.md`.** Quita las referencias a Optimum Nutrition y a `sources.json`. Cambia «iPhone en perspectiva» por «teléfono en perspectiva». Añade que las imágenes son generadas, sin personas, y que su uso es una excepción aprobada por Marcos. Aceptación: no aparecen «Optimum», «Gold Standard» ni «iPhone».
> 5. **`index.html`, imagen del teléfono (`.device img`).** Sin generar otra imagen, recorta o enmascara por CSS para que no se vean la isla de la cámara ni el borde inferior con el puerto. Aceptación: a 320, 390 y 1440 no se ve ninguno de los dos, y el salmón y la capa de datos siguen completos.
> 6. **`index.html`, rótulo bajo el teléfono.** Añade el identificador: «Vista ilustrativa · Valores aprox. · b-salmon» (EN: «Illustration · Approx. values · b-salmon»). Aceptación: una sola línea a 320, de 14 px o más.
> 7. **`index.html`, colores.** Usa solo los de la lámina A:
>    - `#c4d2ca` → `#BACCC1`.
>    - Texto sobre crema `#10201b` → `#183E33`; el texto de los botones brasa sigue en `#10201b`.
>    - Casillas del reto `#31493f` → superficie `#192C25` con borde `#63776A` de 1 px.
>    - Líneas `--edge` y `#10201b44` → `#63776A` sobre oscuro y `#7A8B83` sobre crema.
>    - Aceptación: lista en el README de todos los hex con su función y contraste; texto con 4,5:1 o más, bordes con 3:1 o más.
> 8. **`index.html`, «Gratis».** Deja las dos etiquetas y la primera respuesta de la FAQ marcadas «[pendiente de confirmar por Marcos]» hasta que él confirme. Aceptación: ninguna afirmación de gratuidad sin esa marca.
> 9. **`index.html`, sección `#planes` a 1440.** Bajo la imagen de la libreta queda un hueco de unos 670 × 260 px. Haz que la columna izquierda sea `position:sticky` o reduce la imagen y céntrala en vertical, sin contenido nuevo. Aceptación: ningún rectángulo vacío de 480 × 200 px o más, medido desde el borde.
> 10. **`index.html`, reto.** Los cinco servicios van al mismo nivel. Quita «Reto de 21 días» del menú y deja las 21 casillas dentro de su fila en Planes, o explica en el README por qué mantiene sección propia y espera la decisión de Marcos. Aceptación: ningún servicio tiene entrada de menú propia si los demás no la tienen.
> 11. **`index.html`, fila «Plan con coach».** Añade «Marcos Feliz, Coach de fitness y de transformación» (EN: «Marcos Feliz, fitness and transformation coach») y «No es médico ni nutricionista.», marcados «[pendiente de confirmar por Marcos]». Sin retrato. Aceptación: el cargo aparece literal.
> 12. **`index.html`, fuentes.** Recorta IBM Plex Sans al subconjunto latino en WOFF2 (400, 700 y la itálica 700 real del titular). Aceptación: menos de 150 KB entre todas; el titular en cursiva usa un archivo de itálica; se ven bien á é í ó ú ñ ¿ ¡ y las cifras tabulares.
> 13. **`index.html`, accesibilidad.**
>     - Las `aria-label` en inglés deben empezar por el texto visible: «Ask by email about Coaching plan», y así las cinco.
>     - El botón de idioma: `aria-label` «EN · English» y «ES · Español».
>     - Enlaces del menú con `min-width:48px`.
>     - Aceptación: ninguna zona pulsable de menos de 48 × 48 px en ningún ancho ni idioma.
> 14. **`index.html`, sin JS.** Con JS desactivado, muestra el menú desplegado en móvil y oculta el botón «Menú» y el de idioma. Aceptación: sin JS se llega a las cuatro secciones a 320 px y no hay botones muertos.

## 4) Lo que tiene que decidir Marcos

1. **Dejar la pauta por escrito** en las DECISIONES: cancha verde, teléfono en perspectiva, salmón e imágenes generadas sin personas. Hoy contradice el «nada generado» de la contraauditoría y la instrucción 4, que pedía un alimento dominicano.
2. **Envase de marca.** Recomiendo retirarlo y usar el bote sin marca. Si lo quiere mantener, hace falta permiso escrito del fabricante antes de cualquier difusión.
3. **«Gratis».** ¿Son gratuitas las rutinas y la biblioteca de suplementos? ¿Y el diario? La FAQ ya lo afirma de las dos primeras.
4. **El reto.** ¿Mantiene sección y entrada de menú propias, pese a «todos al mismo nivel»?
5. **El teléfono.** Si la web se publica, ¿se recorta el iPhone como propongo o se asume el riesgo?
6. **Pendiente de siempre.** Qué incluye cada servicio, y probar el correo en un iPhone y un Android reales con el buzón soporte@comefeliz.app activo.
