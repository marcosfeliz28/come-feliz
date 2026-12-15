# Revisión del prototipo y de la portada pública (Fable, 15-dic)

## 1) Dictamen

**Prototipo privado (726e0b4e, 20c257b5, 2477e9dc): devuelto con correcciones.** Aplicó 3 de mis 14 puntos (desplazamiento horizontal, menú y envase de marca), pero metió una persona generada por IA y varias regresiones.

**Portada pública (4e1c3636): no publicable.** Es el mismo HTML del prototipo sin los marcadores «pendiente», con cinco enlaces en el pie y sin `noindex`. Hereda todos sus fallos. La bloquean cuatro cosas:
- **Persona generada:** el video de la sentadilla muestra a un hombre generado con IA.
- **Noindex:** no lo tiene.
- **Cargo de Marcos:** no aparece.
- **Cifras sin fuente:** el desayuno dominicano no tiene ficha y las kcal del salmón no coinciden con la app.

Abrí los dos archivos con Chromium a 320×568, 390×844 y 1440×900, en ES y EN, y a 320 sin JS. No edité el repo. No probé en teléfono real ni reproduje el video, porque bloqueé la red externa.

## 2) Evidencia

**Mis 14 correcciones**

| # | Punto | Estado | Evidencia |
|---|---|---|---|
| 1 | Desplazamiento horizontal | Aplicado | `scrollWidth` igual al ancho en 320, 390 y 1440, ES y EN, en ambos archivos. |
| 2 | Menú al primer toque | Aplicado | Un toque lo abre y Escape lo cierra, ES y EN. |
| 3 | Envase Optimum | Aplicado | Cero menciones; sin imagen, diálogo ni script. Ahora es una ficha de texto (creatina, enlace al NIH). |
| 4 | README | No aplicado | Sin tocar: sigue citando Optimum, `sources.json`, «diez mailto con cuerpo» y «no requiere conexión». |
| 5 | Recorte del iPhone | Anulado por (i) | Sin cambios, correcto. |
| 6 | Rótulo «b-salmon» | No aplicado | Sigue «Vista ilustrativa · Valores aproximados». |
| 7 | Colores de lámina A | No aplicado, peor | Brasa `#ff905d` (era `#E2734F`), crema `#f5f4f0`, más verdes fuera de lámina. |
| 8 | «Gratis» | Resuelto por (g), con exceso | Ver «Gratis y "ver mis rutinas"». |
| 9 | Hueco a 1440 | Se movió | Planes ya no tiene libreta. Ahora hay 581×235 px vacíos bajo el texto de Rutinas. |
| 10 | Reto al mismo nivel | No aplicado, contra (h) | «Reto 21d» sigue en la barra y en el panel, con sección `#reto` propia. |
| 11 | Cargo de Marcos | No aplicado | «Coach de fitness» aparece 0 veces; Marcos no figura en la portada pública. |
| 12 | Fuentes | No aplicado | Dos TTF de 218 KB (436 KB, tope 150 KB); cursiva sintética. |
| 13 | Accesibilidad | Parcial | Menú con 48 px, hecho. El botón de idioma sigue con `aria-label="English"` y texto «EN». Las `aria-label` de los planes se quitaron. |
| 14 | Sin JS | Parcial | Se llega a las cuatro secciones. Quedan muertos Menú, EN, «Avísame», −/+ y «Copiar correo»; no hay inglés. |

**Novedades y regresiones (ambos archivos)**

| Asunto | Evidencia |
|---|---|
| Persona generada | El póster incrustado y el video muestran a un hombre haciendo sentadilla. `docs/medios/INVENTARIO-HIGGSFIELD.csv` línea 454: `seedance_2_0`, 30-nov, «hombre». |
| Video externo | Se carga de `d8j0ntlcm91z4.cloudfront.net` con un identificador de usuario en la URL. La página ya no es autónoma. |
| Kcal del salmón | Muestra «300 kcal»; `b-salmon` da 206 kcal/100 g, es decir 309 para 150 g. La cifra es nueva. |
| Desayuno dominicano | 360 kcal, 16/47/12 g, sin ficha. Solo 150 g de `do-yuca-hervida` ya dan 52 g de carbohidratos. |
| Texto de menos de 14 px | De 12 a 13,6 px en los tres anchos: etiquetas, macros, «Gratis», rótulos, «Plan opcional». Antes no había ninguno. |
| Primera pantalla | A 320×568 el botón «Ver planes» acaba en y=571. A 390×844 cabe (713). |
| «App en pruebas» y descriptor | El estado solo está dentro del diálogo. El descriptor desapareció: queda «Nutrición y entrenamiento», sin «app» ni «coach». |
| Correos | Los `mailto` perdieron el cuerpo, y en inglés llevan el asunto en español. La dirección seleccionable sigue. |
| Fila del reto (prototipo) | Sigue «[Qué incluye · pendiente de Marcos]» aunque (h) ya da el contenido. |
| Foco y contraste | Anillo de 3 px en todos los controles. Texto sobre fondos sólidos de 7,9:1 o más; no medí texto sobre degradados. |

**Portada pública**

| Comprobación | Estado | Evidencia |
|---|---|---|
| Sin precios, WhatsApp ni compra | Cumple en la portada | La FAQ remite precio y pago al correo. Pero `/support`, `/privacy` y `/terms` (`server/src/pages/legal.ts`) muestran WhatsApp y hablan de compras. |
| Sin promesas | Cumple | Ningún verbo de resultado. |
| Cargo de Marcos | Falla | No aparece. |
| Reto de 21 días | Cumple el nombre | 21 casillas. Falla (h) por menú y sección propia. |
| Sin marcas | Cumple, con matiz | Ninguna marca de suplementos. El iPhone es reconocible: (i) solo cubre el prototipo privado. |
| Sin personas generadas | Falla | El video de la sentadilla. |
| Notas internas | Cumple | Cero «pendiente» o «awaiting». Quedan cuatro «Vista ilustrativa», que (f) exige en privado. Las filas de servicio quedan con solo el nombre. |
| Coherencia con el prototipo | Cumple | Solo difieren Planes (sin marcadores), el pie, la meta descripción y el cambio de idioma en `/en`, que funciona. |
| Enlaces | Cumple | `/support`, `/privacy`, `/terms`, `/delete-account` y un `/data` no pedido. Los cinco existen en `server/src/index.ts`. No llevan idioma. |
| Noindex | Falla | No hay `meta robots`; el prototipo sí tiene `noindex,nofollow`. |
| Áreas de 48 px | Falla en el pie | «Datos» 38 px, «Terms» 40 px, «Data» 31 px de ancho. El resto cumple. |
| Desplazamiento horizontal | Cumple | Ninguno. |

**Gratis y «ver mis rutinas»**

«Ver mis rutinas» de pago no aparece afirmado en ningún archivo. El riesgo es el inverso:
- La FAQ da por gratis «las rutinas con registro de series y marcas», y la tarjeta Rutinas (etiqueta «Gratis») dice «Registra tus series y compara tus marcas».
- (g) solo cubre ver ejercicios, crear rutinas y videos de ejecución. El registro podría ser justo lo que pase a ser de pago.
- La misma FAQ omite el diario y los macros básicos, que (g) sí da por gratis.

## 3) Lista para ChatGPT (para pegar)

> Revisión de `prototipo-privado/index.html` (726e0b4e, 20c257b5, 2477e9dc) y de `publicacion/index.html` (4e1c3636). Quedan bien el desplazamiento horizontal, el menú y la retirada del envase. El prototipo vuelve con correcciones y la portada pública no está lista. Aplica todo en los dos archivos salvo que se indique otra cosa. No publiques nada: no hay orden de Marcos.
>
> 1. **Video de la sentadilla (tarjeta Rutinas).** Es un video de la biblioteca de la app, generado con IA, con una persona. Marcos autorizó que esos videos se vean **solo dentro de la pantalla del teléfono**, como demostración de la app, y nunca sueltos en la página. Puedes meterlo dentro del marco del teléfono, con el rótulo «Vista ilustrativa · video de la biblioteca de la app», o quitarlo y dejar una imagen sin personas. En los dos casos, nada de cargarlo desde `cloudfront.net` ni desde ningún servidor externo: incrústalo o enlázalo desde el repo. Aceptación: ninguna persona fuera de la pantalla del teléfono; cero peticiones de red externas al cargar.
> 2. **Menú y reto, decisión (h).** Quita «Reto 21d / 21 days» de la barra y del panel. Elimina la sección `#reto` y pasa las 21 casillas a la fila del reto en Planes. Aceptación: menú con Planes, La app y Preguntas; ningún servicio con sección propia.
> 3. **Texto del reto, decisión (h).** En su fila escribe: «Incluye en la app el área de dieta, un protocolo de suplementación y una rutina básica de ejercicio, preparados por el equipo de Come Feliz.», con su versión en inglés. Sin nombrar suplementos, dosis ni beneficios. En el prototipo sustituye el marcador «pendiente» de esa fila; los otros cuatro siguen.
> 4. **Gratis, decisión (g).** Primera respuesta de la FAQ: «La biblioteca de suplementos, el diario de comida, los macros básicos, las rutinas básicas (ver los ejercicios y crear rutinas) y los videos de ejecución.» Quita «registro de series y marcas» de la FAQ y «Registra tus series y compara tus marcas con las de tu sesión anterior» de la tarjeta Rutinas, en ES y EN. No menciones «ver mis rutinas». Aceptación: nada figura como gratis fuera de esa lista.
> 5. **Salmón.** Cambia «300 kcal» por «309 kcal» (206 kcal/100 g × 1,5, ficha `b-salmon`). Rótulo: «Vista ilustrativa · Valores aprox. · b-salmon» (EN: «Illustration · Approx. values · b-salmon»).
> 6. **Desayuno dominicano.** Sus 360 kcal y 16/47/12 g no salen de ninguna ficha. Calcula el ejemplo con fichas de `src/data/foods-latam.ts` y anota en el README los identificadores, gramos y operaciones, o cambia el ejemplo por un alimento con ficha. Aceptación: cada cifra reproducible desde el repo.
> 7. **Plan con coach.** Añade «Marcos Feliz, Coach de fitness y de transformación» (EN: «Marcos Feliz, fitness and transformation coach») y «No es médico ni nutricionista.». Sin retrato.
> 8. **Primera pantalla.** Restituye el descriptor y el estado «App en pruebas» visible sin abrir el diálogo, como en 73a40d21. Aceptación: a 320×568 y 390×844 se ven sin desplazarse el titular, el botón «Ver planes» entero y «App en pruebas»; el descriptor contiene «app», nutrición, entrenamiento y coach opcional.
> 9. **Tamaño de texto.** Ningún texto por debajo de 14 px en ningún ancho ni idioma (hoy hay de 12 a 13,6 px).
> 10. **Correos.** Restituye los `mailto` de 73a40d21: asunto y cuerpo con el nombre del plan, en español e inglés según el idioma activo. Aceptación: diez destinos, cinco por idioma.
> 11. **Colores.** Solo los de la lámina A: fondo `#10201B`, superficie `#192C25`, crema `#F7F5F1`, brasa `#E2734F` sobre oscuro, terracota `#B74426` sobre claro, texto `#183E33` sobre crema. Quita `#ff905d`, `#f5f4f0` y los verdes fuera de lámina. Lista en el README cada hex con su función y contraste.
> 12. **Hueco a 1440.** Bajo el texto de la tarjeta Rutinas quedan 581×235 px vacíos. Aceptación: ningún rectángulo vacío de 480×200 px o más.
> 13. **Fuentes.** IBM Plex Sans en WOFF2 con subconjunto latino (400, 700 e itálica 700 real). Aceptación: menos de 150 KB en total.
> 14. **Accesibilidad.** Botón de idioma con `aria-label` «EN · English» y «ES · Español». Enlaces del pie de la portada pública con `min-width:48px`. Aceptación: ninguna zona pulsable de menos de 48×48 px.
> 15. **Sin JS.** Oculta los botones que no hacen nada (Menú, idioma, −/+, «Copiar correo») y convierte «Avísame cuando esté disponible» en un enlace `mailto`.
> 16. **`publicacion/index.html`.** Añade `<meta name="robots" content="noindex,nofollow">` hasta que Marcos ordene publicar. Mantén los enlaces a `/support`, `/privacy`, `/terms` y `/delete-account`, y añade el idioma activo como hacen las páginas legales del servidor.
> 17. **`README.md`.** Quita Optimum Nutrition y `sources.json`. Corrige «no requiere conexión» y «diez destinos mailto» según lo que quede. Añade que las imágenes son generadas, sin personas, por la decisión (f). Describe `publicacion/` como preparación sin publicar.

## 4) Lo que tiene que decidir Marcos

1. **Video con persona generada.** Recomiendo retirarlo de la web: choca con la regla «sin personas generadas» y con (f). Si quiere mostrar videos de ejecución, hace falta una excepción escrita.
2. **«Ver mis rutinas».** Sigue sin aclarar. En concreto: ¿registrar series y comparar marcas es gratis o es lo que será de pago? Hasta entonces la web no debería afirmarlo.
3. **Alcance de (f) e (i) en la portada pública.** Valen «solo para el prototipo privado». Si la portada se publica, falta decidir si salen las imágenes generadas con su rótulo «Vista ilustrativa» y el iPhone reconocible.
4. **Páginas legales enlazadas.** `/support`, `/privacy` y `/terms` muestran un botón de WhatsApp y hablan de compras. ¿Se acepta en las páginas legales o se ajustan antes de enlazarlas?
5. **Enlace `/data`.** ChatGPT lo añadió sin que se pidiera; la página existe. ¿Se queda?
6. **Servicios sin contenido.** En la portada pública, cuatro de los cinco servicios solo muestran el nombre. Sigue pendiente qué incluye cada uno, y la prueba del correo en teléfonos reales.
