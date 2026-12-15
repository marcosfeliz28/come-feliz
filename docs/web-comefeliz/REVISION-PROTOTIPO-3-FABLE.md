# Revisión 3 del prototipo privado (Fable, 15-dic)

## 1) Dictamen

**DEVUELTO, con una lista corta.** La entrega cumple 11 de los 17 puntos, deja 4 a medias, incumple 1 y deja 1 sin poder evaluarse. Todo lo que falta es texto, un color y una maqueta; no hay que rehacer nada.

La devuelvo por una regla fija: bajo la etiqueta «Gratis» sigue figurando el registro de series y marcas, que Marcos no ha confirmado como gratuito y que pedí quitar en el punto 4.

**Qué revisé.** `prototipo-privado/index.html` (529 603 bytes, 251 líneas) y `README.md`, del ZIP con SHA-256 `11f843b1…2b6`. No hay carpeta `publicacion/` en esta entrega. No modifiqué los archivos ni los copié al repo.

**Cómo.** Lectura completa del HTML con las imágenes y fuentes en `data:` recortadas, extracción y revisión visual de las dos imágenes, y Chromium a 320×568, 390×844 y 1440×900, en ES y EN, más los tres anchos sin JavaScript.

**Qué no probé.** Teléfono real, apertura del borrador en un gestor de correo, lector de pantalla, ni la cobertura de glifos de las fuentes recortadas (`·`, `’`, `−`): el entorno no pudo descomprimir los WOFF2.

Los números de línea son los de `index.html`.

## 2) Los 17 puntos

| # | Punto | Estado | Evidencia |
|---|---|---|---|
| 1 | Video de la sentadilla | CUMPLE | No hay `<video>`, `<iframe>` ni `cloudfront`. Cero peticiones de red en las nueve cargas. Las dos imágenes incrustadas (tríptico de pesa, bote y libreta, 1350×900; teléfono con salmón, 748×935) no muestran personas. |
| 2 | Menú y reto (h) | CUMPLE | L190: el menú tiene Planes, La app y Preguntas. No hay sección `#reto`; las 21 casillas están en la fila del reto (L228). Queda un `id="reto"` en esa fila (L225) que nadie enlaza. |
| 3 | Texto del reto (h) | PARCIAL | L225 no usa la frase pedida: dice «Al pagarlo, se habilitan en la app…» / «Payment unlocks…». Además, justo antes dice «Consulta por correo qué incluye el reto», y la frase siguiente ya lo cuenta. No nombra suplementos, dosis ni beneficios. Los otros cuatro marcadores «pendiente» siguen, como se pidió. |
| 4 | Gratis (g) | NO CUMPLE | L208, tarjeta Rutinas con etiqueta «Gratis»: «Anota las series y las marcas de hoy para compararlas con las de tu próxima sesión.» / «Log your sets and personal records to compare them next time.» Es la frase que pedí quitar, reescrita. L231 repite la idea («registrar tus entrenamientos por tu cuenta») y menciona «rutinas propias guardadas», que es «ver mis rutinas» con otras palabras. La lista de lo gratuito en la primera respuesta sí es correcta. |
| 5 | Salmón | CUMPLE, por retirada | La cifra de kcal no se corrigió a 309: se quitó. L198–201 muestran 33,2 g, 0 g y 18,6 g, que salen de `b-salmon` (22,1 y 12,4 por 100 g × 1,5; `src/data/foods-latam.ts` L1051). Rótulo en L202: «Vista ilustrativa · Valores aprox. · b-salmon» y su versión inglesa, literales. |
| 6 | Desayuno dominicano | CUMPLE, por retirada | El ejemplo ya no existe. Las únicas cifras de la página son las del salmón y los 21 días. |
| 7 | Plan con coach | CUMPLE | L213: «Marcos Feliz, Coach de fitness y de transformación. No es médico ni nutricionista.» y su versión inglesa. Sin retrato. |
| 8 | Primera pantalla | CUMPLE | Descriptor en L194 («App de nutrición y entrenamiento con coach opcional.»). A 320×568 el botón «Ver planes» acaba en y=344 (EN: 386) y «App en pruebas» en y=330. A 390×844, en 356 y 341. |
| 9 | Tamaño de texto | CUMPLE | Ningún texto visible por debajo de 14 px en los tres anchos, ES y EN, con y sin JS. El mínimo es 14 px (`.875rem`). |
| 10 | Correos | CUMPLE | Diez `mailto` a soporte@comefeliz.app (L216–228), cinco por idioma, con el nombre del plan en asunto y cuerpo. Solo se ven los del idioma activo. |
| 11 | Colores | PARCIAL | Queda un verde fuera de lámina: `#234938` en el degradado de la portada (L123). El resto está cubierto: `#BACCC1`, `#63776A` y `#7A8B83` los pedí yo en la revisión 1 y son valores del tema de la app; `#2e6a4f`, `#c0582f` y `#a87b0c` son los colores de macros de la app, que (a) admite. La tabla del README no lista `#234938`, los tres de macros ni el par crema sobre terracota (4,99:1). Los siete contrastes que sí da el README son correctos. |
| 12 | Hueco a 1440 | PARCIAL | El hueco de Rutinas desapareció. Hay otro en Preguntas: bajo el título queda una columna vacía de 608×371 px con el acordeón cerrado (L230; el `h2` ocupa 608×535 y su texto acaba a los 164 px). Crece hasta unos 945 px de alto con las respuestas abiertas. |
| 13 | Fuentes | CUMPLE | Tres WOFF2 de IBM Plex Sans (400, 700 e itálica 700 real) incrustados en L97–99: 22 590 + 22 833 + 24 705 = 70 128 bytes. Las tres cargan; `font-synthesis:none` en el titular. |
| 14 | Accesibilidad | CUMPLE | Botón de idioma con texto visible «EN · English» / «ES · Español» (L191), que le da el nombre accesible. Ningún enlace, botón o `summary` visible mide menos de 48×48 px en ninguna de las nueve cargas. Los enlaces del pie de la portada pública no se pueden comprobar (ver 16). |
| 15 | Sin JS | CUMPLE | Sin JS no se muestran Menú ni idioma (L115, L164, L183) y la navegación queda visible como fila de enlaces. Ya no existen «Avísame», −/+ ni «Copiar correo». Los `mailto` y el acordeón funcionan sin JS. |
| 16 | `publicacion/index.html` | NO EVALUABLE | El ZIP no trae esa carpeta. El prototipo sí lleva `noindex,nofollow` (L2). |
| 17 | `README.md` | PARCIAL | Ya no cita Optimum ni `sources.json`. «No requiere conexión» y «diez destinos mailto» ahora son ciertos. Declara las imágenes como generadas y sin personas. El commit que enlaza (`b89b0a74…`) existe en el repo. Falta describir `publicacion/` como preparación sin publicar, y la tabla de colores está incompleta (ver 11). |

## 3) Reglas fijas

| Regla | Estado | Evidencia |
|---|---|---|
| Sin precios, teléfonos ni testimonios | Cumple | Ninguna cifra de dinero, número de teléfono ni cita. La pregunta de precio remite al correo. |
| Sin «garantizado» ni promesas | Cumple | Ningún término de la lista prohibida ni verbo de resultado. |
| Cargo de Marcos | Cumple | L213. |
| Sin personas generadas | Cumple | Ninguna persona en las dos imágenes; no hay video. |
| Rótulo «Vista ilustrativa» | Cumple | En las cuatro imágenes (L202, L208 dos veces, L212). |
| Sin fechas inventadas | Cumple | Ninguna fecha. |
| Nada de marcosfeliz.com | Cumple | Cero apariciones. |
| Reto de 21 días | Cumple | Nombre y 21 casillas. |
| Acción = correo a soporte | Cumple | Punto 10. |
| Cinco servicios al mismo nivel | Cumple | Cinco filas con la misma estructura y el mismo botón. |
| Reto sin menú y sin suplementos nombrados | Cumple | Punto 2 y L225. |
| Gratis = lista de (g) | **No cumple** | Punto 4. |
| Paleta | Parcial | Punto 11. |
| IBM Plex Sans | Cumple | Todo el texto visible la declara; alternativa Arial. |
| Contraste AA | Cumple | Texto: mínimo 4,99:1 (crema sobre terracota). Bordes: mínimo 3,06:1. |
| Zonas táctiles de 48 px | Cumple | Punto 14. |
| Sin recursos externos | Cumple | Cero peticiones. La única URL del archivo es la de la licencia OFL, dentro de un comentario (L7). |
| Desplazamiento horizontal | Cumple | `scrollWidth` igual al ancho en las nueve cargas. |
| Menú e idioma | Cumple | El menú abre al primer toque y Escape lo cierra. Al cambiar de idioma se conserva la sección, con ratón y con teclado. |

## 4) Errores nuevos y correcciones

Todos en `prototipo-privado/index.html`, salvo el 7.

**1. Registro de series bajo «Gratis» (L208).**
- Fragmento: «En las rutinas básicas puedes ver ejercicios, crear rutinas y ver videos de ejecución gratis. Anota las series y las marcas de hoy para compararlas con las de tu próxima sesión.»
- Corrección ES: «En las rutinas básicas puedes ver los ejercicios, crear rutinas y ver los videos de ejecución gratis.»
- Corrección EN: «Basic workouts let you browse exercises, create routines and watch exercise demonstration videos for free.»
- Aceptación: en la tarjeta Rutinas no aparecen «series», «marcas», «sets» ni «records».

**2. Respuesta «¿Qué puedo usar gratis?» (L231).**
- Fragmento: «Aún no se ha confirmado el acceso futuro a las rutinas propias guardadas.» / «Future access to saved custom routines has not been confirmed.»
- Corrección: borrar esa frase en ES y EN. El resto de la respuesta se queda.
- Aceptación: la respuesta acaba en «Los planes y el acompañamiento son aparte.» / «Plans and coaching are separate.»

**3. Respuesta «¿Necesito un coach?» (L231).**
- Fragmento: «Puedes llevar tu diario y registrar tus entrenamientos por tu cuenta.» / «You can log meals and track workouts on your own.»
- Corrección ES: «Puedes llevar tu diario y crear tus rutinas por tu cuenta.»
- Corrección EN: «You can keep your food diary and create your routines on your own.»
- Aceptación: fuera de la lista de (g), ninguna frase de la página da algo por gratuito o por disponible sin coach.

**4. Texto del reto (L225).**
- Fragmento 1: «Tres semanas. Consulta por correo qué incluye el reto y cuándo empieza.» / «Three weeks. Ask by email about the start date and what’s included.»
- Corrección: «Tres semanas. Consulta por correo cuándo empieza.» / «Three weeks. Ask by email about the start date.»
- Fragmento 2: «Al pagarlo, se habilitan en la app el área de dieta…» / «Payment unlocks the diet area…»
- Corrección ES: «Incluye en la app el área de dieta, un protocolo de suplementación y una rutina básica de ejercicio, preparados por el equipo de Come Feliz.»
- Corrección EN: «Includes the diet area, a supplementation protocol and a basic workout routine in the app, prepared by the Come Feliz team.»
- Aceptación: la fila no contiene «pagar», «pago», «payment» ni «unlock», y no remite al correo para saber qué incluye.

**5. Verde fuera de lámina (L123).**
- Fragmento: `radial-gradient(ellipse at 72% 62%,#234938,transparent 56%)`
- Corrección: `radial-gradient(ellipse at 72% 62%,#192C25,transparent 56%)` (o `var(--pine)`).
- Aceptación: los únicos hex del CSS son los seis de la lámina, `#BACCC1`, `#63776A`, `#7A8B83` y los tres de macros.

**6. Hueco bajo «Preguntas frecuentes» a 1440 (L230).**
- Fragmento: `<section id="preguntas" class="paper"><div class="wrap grid" style="margin-top:0">`
- Corrección: a partir de 1001 px, columnas `minmax(0,32%) minmax(0,1fr)` con `column-gap:5%`, como en Planes (L186), y el `h2` con `align-self:start;position:sticky;top:6rem`.
- Aceptación: a 1440×900, con el acordeón cerrado y con todas las respuestas abiertas, ningún rectángulo vacío de 480×200 px o más.

**7. `README.md`.**
- Tabla «Lámina A · Funciones y contraste»: añadir las filas `#F7F5F1` sobre `#B74426` (botón en crema, 4,99:1) y los tres colores de macros como barras decorativas (`#2E6A4F`, `#C0582F`, `#A87B0C`).
- Sección «Cuatro decisiones confirmadas»: quitar «El acceso futuro a rutinas propias guardadas sigue sin confirmar» y cambiar «Al pagarlo se habilitan» por «Incluye».
- Añadir una línea que diga si existe `publicacion/` y que es preparación sin publicar, o que esta entrega no la incluye.
- Aceptación: cada hex del CSS figura en la tabla con su función; el README no afirma nada que la página ya no diga.

**Observaciones que no bloquean**

- L225: quitar el `id="reto"` que no enlaza nadie.
- L198: el `h3` «Salmón al horno» va antes de cualquier `h2`. Cambiarlo por un `p` con el mismo estilo deja el orden de títulos limpio.
- En 320 y 390, al cambiar de idioma dentro de Planes la fila que se estaba leyendo se desplaza hasta 116 px, porque los textos ingleses son más largos. La sección se conserva.
- «Guía de alimentación» sigue siendo el nombre propuesto en el plano; no encontré la confirmación de Marcos.

## 5) Lo que tiene que decidir Marcos

1. **Registro de series y marcas.** ¿Es gratis o será lo de pago? Hasta que lo diga, la web no debe mencionarlo.
2. **«Guía de alimentación».** Confirmar el nombre en lugar de «Solo dieta».
3. **Portada pública.** Esta entrega no la trae. Siguen abiertas las decisiones 3 a 6 de la revisión 2.
