# Revisión de la entrega 4.1 de ChatGPT (commit 21f0f6e1) · instrucciones 2 a 5

**Veredicto: no aceptado todavía.** La 5 se cumple; la 2, la 3 y la 4 quedan parciales por tres cosas: «gratis» sin confirmar, un bloque vacío a 1440 y cinco colores que no son de la lámina A.

Rendericé los seis SVG con Chromium e IBM Plex Sans cargada (los SVG no incrustan la fuente, así que las medidas valen con ella) y miré las seis láminas. No edité el repo.

### 1) Instrucciones 2 a 5

| Instr. | Estado | Evidencia |
|---|---|---|
| **2 · Destino de la conversión** | Parcial | La tabla «botón, texto, qué ocurre» existe en el README. Portada → «Ver planes» → «Consultar por correo» son 2 toques. Los cinco `mailto:` decodificados van a soporte@comefeliz.app con asunto «Consulta sobre [plan]» y el plan en el cuerpo. No hay WhatsApp, precios ni compra. Falla «ningún texto promete más de lo que ocurre»: la portada dice «Rutinas gratis» e «Información de suplementos gratis», y que la app sea gratis sigue pendiente de Marcos (`PLANO-MAESTRO.md`, línea 182). |
| **3 · Portada y Planes** | Parcial | Están las seis maquetas. Ningún texto sale de los márgenes (16, 20 y 84 px) ni del lienzo, así que no hay desplazamiento horizontal. El texto mínimo es 14 px. «Ver planes» queda en la primera pantalla: y 282–334 a 320×568, 305–357 a 390×844 y 586–638 a 1440. Sin fotos, precios ni tiendas. Falla en las zonas vacías a 1440 (detalle en el error 2). |
| **4 · Pantalla protagonista** | Parcial | Los valores de `do-mangu` coinciden con `foods-latam.ts` de la rama de la app: 1 taza = 230 g; 1 × 2,3 = 2,3 g; 27 × 2,3 = 62,1 g; 5,2 × 2,3 = 11,96 → 12,0 g. La capa lleva 4 datos (porción y tres macros; el nombre no lo cuento). Es opaca, y aparecen «Vista ilustrativa» y «Valores aprox. · do-mangu». El marco es neutro y es la versión plana. Falla en colores: el marco y las líneas no son de la lámina A, y el interior del diario está casi vacío. |
| **5 · Descriptor y primera pantalla** | Cumplido | «App de nutrición y entrenamiento con coach opcional.» contiene los cuatro términos y hace también de apoyo. A 390×844 el titular acaba en y≈293, el botón en 357 y «La app está en pruebas.» en ≈389. A 320×568 el estado acaba en ≈366. |

**Comprobaciones adicionales**
- **Correo:** los enlaces están especificados en el README; los SVG son estáticos, sin `<a>` ni nombre accesible. Vale para una maqueta, pero no está demostrado en las láminas.
- **Cargo de Marcos:** «Coach de fitness y de transformación» no aparece en ningún archivo. No es evaluable aquí; corresponde a la instrucción 9.
- **Promesas y verbos de resultado:** ninguno.
- **Prestaciones de planes:** no se inventan; los cinco llevan «[Qué incluye · pendiente de Marcos]» y tienen el mismo tamaño, botón y peso.
- **Valores nutricionales:** ninguno inventado.

**Contrastes calculados (WCAG 2.x)**

| Par | Contraste | Juicio |
|---|---|---|
| Crema `#F7F5F1` sobre fondo `#10201B` / superficie `#192C25` | 15,50 / 13,50 | Bien |
| Secundario `#B8CCC3` sobre fondo / superficie | 10,01 / 8,73 | Bien, pero el color no es el de la lámina |
| Texto `#10201B` sobre botón brasa `#E2734F` | 5,46 | Bien |
| «‹ Portada» en brasa sobre fondo | 5,46 | Bien |
| Tinta `#10201B` sobre crema | 15,50 | Bien, pero la lámina fija `#183E33` (10,86) |
| «Ver planes →» en terracota `#B74426` sobre crema | 4,99 | Bien |
| Marcas de macros sobre crema: proteína / carbohidratos / grasa | 5,86 / 4,12 / 3,50 | Bien como marca gráfica (≥ 3:1) |
| Líneas y marco `#385047` sobre fondo / superficie | 1,93 / 1,68 | No llega a 3:1 |
| Superficie sobre fondo | 1,15 | Necesita el borde de la lámina |
| Líneas `#A5B2AB` sobre crema | 2,02 | No llega a 3:1 |

La brasa solo aparece en elementos pulsables y en ninguna gráfica. Los colores de macros sobre crema son los del modo claro de la app.

### 2) Errores concretos

1. **`03-portada-320/390/1440.svg`, bloque «En la app».** «Rutinas gratis» e «Información de suplementos gratis» afirman una gratuidad sin confirmar. Además, «Diario» no lleva la palabra, lo que sugiere que es de pago.
   - Corrección: quitar «gratis» de los dos títulos y poner una sola etiqueta sobre el bloque, «Incluido en la app», marcada como pendiente de Marcos.
   - Aceptación: cero apariciones de «gratis» o «gratuito» sin la marca «confirmado por Marcos»; los tres elementos llevan el mismo tratamiento.
2. **`03-planes-1440.svg`, columna izquierda bajo el correo.** Queda vacío x 0–560, y 471–848: 560 × 377 px, el 38,9 % del ancho desde el borde (476 px contando solo dentro del margen, en el límite de 480). El README midió solo el hueco entre columnas.
   - Corrección: estrechar la columna izquierda o empezar la lista más a la izquierda, sin contenido inventado.
   - Aceptación: ningún rectángulo sin texto ni forma de 480 px de ancho o más y 200 px de alto o más, medido desde el borde del lienzo.
3. **`03-portada-1440.svg`, franja crema.** Entre las tres columnas (acaban en y≈946) y el enlace «Ver planes →» (y≈1071) hay 125 px vacíos a todo el ancho, y el enlace queda suelto. No incumple la regla anterior por altura.
   - Corrección: subir el enlace junto al bloque.
   - Aceptación: 48 px como máximo entre el último texto y el enlace.
4. **Los seis SVG, colores fuera de la lámina A.**
   - `#B8CCC3` → `#BACCC1` (texto secundario).
   - `#385047` → `#63776A` en líneas y marco del dispositivo (3,52 sobre fondo; 3,06 sobre superficie).
   - `#A5B2AB` (líneas sobre crema) → un color del tema claro de la app con 3:1 o más, por ejemplo `#7A8B83`.
   - `#091510` (sombra de la capa) → declararla en la lámina A o quitarla.
   - Texto sobre crema `#10201B` → `#183E33`.
   - Aceptación: todos los hex de los SVG figuran en la lámina A con su función; el marco y los bordes dan 3:1 o más.
5. **`03-portada-*.svg`, interior del dispositivo.** Solo hay «Diario» y «Desayuno». A 1440 aparece además «Diario de alimentación» (y 689), que no está en móvil y parece un elemento de interfaz inventado.
   - Corrección: quitar ese rótulo, o ponerlo igual en los tres anchos como pie fuera del marco.
   - Aceptación: mismo contenido del dispositivo a 320, 390 y 1440.
6. **`03-planes-*.svg`, línea de ayuda.** A 320 y 390 dice «El botón abre tu correo con el plan escrito.»; a 1440, «Al pulsar, se abrirá tu correo con el nombre del plan.»
   - Corrección: un solo texto.
   - Aceptación: texto idéntico en los tres anchos.
7. **`README.md`, sección 3.** La frase «los huecos entre columnas son menores de 480 px» no mide lo que pide el criterio.
   - Corrección: sustituirla por la medida del mayor rectángulo vacío de cada lámina de 1440.

### 3) Lista final para ChatGPT (para pegar)

> Revisión de la entrega 4.1 (commit 21f0f6e1). La instrucción 5 queda aceptada. Las instrucciones 2, 3 y 4 quedan aceptadas a falta de estas correcciones. No cambies nada más: titular, descriptor, orden, tamaños, valores de do-mangu, textos de los botones y correos se quedan igual. Entrega los mismos seis SVG y el README como 4.2.
>
> 1. **Portada (320, 390 y 1440), bloque «En la app».** Quita la palabra «gratis» de «Rutinas gratis» y de «Información de suplementos gratis»: que la app sea gratuita no está confirmado por Marcos. Deja los tres títulos como «Diario», «Rutinas» e «Información de suplementos». Añade sobre el bloque una sola etiqueta: «Incluido en la app · [pendiente de confirmar por Marcos]». Aceptación: no aparece «gratis» ni «gratuito» en ninguna lámina; los tres elementos tienen el mismo tratamiento.
> 2. **Planes 1440, columna izquierda.** Debajo de «soporte@comefeliz.app» queda un bloque vacío de 560 × 377 px (x 0–560, y 471–848), el 38,9 % del ancho. Recompón sin añadir contenido nuevo: estrecha la columna izquierda o empieza la lista más a la izquierda. Aceptación: ningún rectángulo sin texto ni forma de 480 px de ancho o más y 200 px de alto o más, medido desde el borde del lienzo. Escribe en el README la medida del mayor rectángulo vacío de cada lámina de 1440.
> 3. **Portada 1440, franja crema.** El enlace «Ver planes →» está en y=1087, 125 px por debajo de las tres columnas. Súbelo. Aceptación: 48 px como máximo entre el último texto del bloque y el enlace, y el lienzo termina 48 px después.
> 4. **Colores, en los seis SVG.** Usa solo los de la lámina A:
>    - `#B8CCC3` → `#BACCC1`.
>    - `#385047` (líneas y marco del dispositivo) → `#63776A`.
>    - Texto sobre crema `#10201B` → `#183E33`. El texto de los botones brasa sigue en `#10201B`.
>    - Líneas sobre crema `#A5B2AB` → `#7A8B83`.
>    - Sombra `#091510`: quítala o declárala en la lámina A con su función.
>    - Aceptación: lista en el README de todos los hex usados, cada uno con su función y su contraste; bordes y marco con 3:1 o más; texto con 4,5:1 o más.
> 5. **Portada, interior del dispositivo.** Quita «Diario de alimentación» de la lámina de 1440 (y=689), o ponlo igual en las tres. Aceptación: el dispositivo muestra lo mismo a 320, 390 y 1440.
> 6. **Planes, línea de ayuda.** Usa un solo texto en los tres anchos: «El botón abre tu correo con el plan escrito.» Si no cabe en una línea a 320, pártelo en dos. Aceptación: texto idéntico en las tres láminas, 14 px como mínimo y dentro de los márgenes.
> 7. **README.** Corrige la frase de los «huecos entre columnas» según el punto 2. Añade que los enlaces de correo y los nombres accesibles están especificados en la tabla y no en los SVG, que son estáticos.
> 8. **Recordatorio, sin cambio ahora.** Cuando aparezca el cargo de Marcos (instrucción 9) debe ser literal: «Coach de fitness y de transformación».
