# Revisión 4 del prototipo privado (Fable, 15-dic)

## 1) Dictamen

**ACEPTADO CON OBSERVACIONES.** Las siete correcciones de la revisión 3 están aplicadas y los once puntos que cumplían siguen cumpliendo. No encontré errores que bloqueen. Quedan ocho observaciones menores (sección 5) y un punto que esta entrega no permite evaluar: la portada pública (`publicacion/`), que no viene en el ZIP.

La aceptación vale para el prototipo privado. No es un permiso de publicación.

**Qué revisé.** `prototipo-privado/index.html` (529 404 bytes, 252 líneas, SHA-256 `f37e5e77…4842`) y `README.md` (4 875 bytes, SHA-256 `373d457d…3c46`), de la entrega R3 de Dot. El SHA-256 del ZIP (`cfda5a10…16b2`) es un dato del encargo: no lo recalculé. No modifiqué los archivos ni los copié al repo.

**Diferencia con la versión anterior.** Comparé los dos HTML con las imágenes y las fuentes recortadas. Las cinco cargas `data:` (tres fuentes y dos imágenes) son idénticas byte a byte. El resto de la diferencia son siete cambios, todos pedidos en la revisión 3: L123, L186, L208, L225 (dos frases) y L231 (dos frases). No cambió nada más.

**Cómo.** Chromium con Playwright a 320×568, 390×844 y 1440×900, en ES y EN, más los tres anchos sin JavaScript: nueve cargas. Añadí cargas de control a 801, 1000, 1001, 1024 y 1280 px para la regla nueva de L186. Toda petición que no fuera `file:` se bloqueó y se registró. Los números de línea son los de `index.html`, salvo donde digo README.

**Decisiones nuevas aplicadas al criterio.** (j) anotar series y marcas es gratis: la página ya no lo menciona y eso es válido; no pido que vuelva. (k) «Guía de alimentación» es el nombre confirmado: L222 lo usa y «Solo dieta» no aparece. Los cinco nombres de servicio coinciden con la tabla de planes de `PLANO-MAESTRO.md` (L153–157), con ese cambio de nombre. Lo que el plano dice de WhatsApp y de precios de referencia quedó sustituido por las decisiones (c) y (e) y la página no lo usa.

## 2) Las siete correcciones

| # | Corrección | Estado | Evidencia |
|---|---|---|---|
| 1 | Registro de series bajo «Gratis» (L208) | APLICADA | Texto literal pedido en ES y EN. La tarjeta Rutinas no contiene «series», «marcas», «sets» ni «records». Con (j) la mención habría sido válida igual. |
| 2 | Respuesta «¿Qué puedo usar gratis?» (L231) | APLICADA | La respuesta acaba en «Los planes y el acompañamiento son aparte.» / «Plans and coaching are separate.» |
| 3 | Respuesta «¿Necesito un coach?» (L231) | APLICADA | «Puedes llevar tu diario y crear tus rutinas por tu cuenta.» / «You can keep your food diary and create your routines on your own.» |
| 4 | Texto del reto (L225) | APLICADA | «Tres semanas. Consulta por correo cuándo empieza.» e «Incluye en la app el área de dieta…», con sus versiones inglesas literales. La fila no contiene «pagar», «pago», «payment» ni «unlock». |
| 5 | Verde fuera de lámina (L123) | APLICADA | El degradado usa `#192C25`. `#234938` ya no existe. Hex del CSS: los seis de la lámina, `#BACCC1`, `#63776A`, `#7A8B83`, los tres de macros y tres negros con transparencia para sombras (observación 5). |
| 6 | Hueco bajo «Preguntas frecuentes» a 1440 (L186) | APLICADA | Columnas `minmax(0,32%) minmax(0,1fr)` con `column-gap:5%`; el `h2` va con `align-self:start;position:sticky;top:6rem`. A 1440×900 el título ocupa 403 px y el acordeón 794 px. El mayor rectángulo vacío mide 466×371 px con el acordeón cerrado, por debajo del límite de 480 px de ancho. Esos 466 px son la columna del título (403) más la separación (63); pasa por 14 px. Medido como en la revisión 3, solo la columna, son 403 px frente a los 608 de antes. Con las siete respuestas abiertas el título acompaña el desplazamiento a 96 px del borde, 29 px por debajo de la cabecera (67 px), y a la derecha de las respuestas quedan 333 px. Igual en EN y sin JS. A 1001, 1024 y 1280 px el título cabe en dos líneas sin partir ninguna palabra, en ES y EN. |
| 7 | `README.md` | APLICADA | Tabla con la fila crema sobre terracota y las tres barras de macros (README L33–36). Ya no dice «acceso futuro a rutinas propias guardadas» ni «Al pagarlo se habilitan». README L7: «Esta entrega privada no incluye la carpeta `publicacion/`. No se ha publicado la web.» |

## 3) Los 17 puntos

| # | Punto | Antes | Ahora | Evidencia |
|---|---|---|---|---|
| 1 | Video de la sentadilla | Cumple | CUMPLE | Sin `<video>`, `<iframe>` ni `cloudfront`. Cero peticiones externas en las nueve cargas. Las dos imágenes son las mismas de la revisión 3 (mismo hash): sin personas. |
| 2 | Menú y reto (h) | Cumple | CUMPLE | L190: Planes, La app, Preguntas. Las 21 casillas están en la fila del reto (L228). Sigue el `id="reto"` sin enlace (L225). |
| 3 | Texto del reto (h) | Parcial | CUMPLE | Corrección 4. No nombra suplementos, dosis ni beneficios. |
| 4 | Gratis (g) | No cumple | CUMPLE | Correcciones 1 a 3. Lo gratuito coincide con (g) en L206, L208, L220 y L231. |
| 5 | Salmón | Cumple | CUMPLE | 33,2 g, 0 g y 18,6 g (EN con punto decimal). `b-salmon` en el commit enlazado: 22,1 y 12,4 por 100 g, porción de 150 g. Rótulo L202 sin cambios. |
| 6 | Desayuno dominicano | Cumple | CUMPLE | No existe. |
| 7 | Plan con coach | Cumple | CUMPLE | L213: «Marcos Feliz, Coach de fitness y de transformación. No es médico ni nutricionista.» Sin retrato. |
| 8 | Primera pantalla | Cumple | CUMPLE | Borde inferior de «Ver planes»: 344 px a 320×568 (EN 386), 356 a 390×844, 789 a 1440×900 (EN 837). Sin JS: 402 y 413. «App en pruebas» queda siempre dentro de la primera pantalla. |
| 9 | Tamaño de texto | Cumple | CUMPLE | Mínimo 14 px en las nueve cargas, también con todas las respuestas abiertas. |
| 10 | Correos | Cumple | CUMPLE | Diez `mailto` a soporte@comefeliz.app, cinco visibles por idioma, con el plan en asunto, cuerpo y `aria-label`. «Guía de alimentación» / «Nutrition guide» en el suyo. |
| 11 | Colores | Parcial | CUMPLE | Corrección 5. Pares de texto medidos en pantalla: 15,50, 13,50, 10,86, 10,04 y 5,46:1. |
| 12 | Hueco a 1440 | Parcial | CUMPLE | Corrección 6. |
| 13 | Fuentes | Cumple | CUMPLE | Tres WOFF2 que suman 70 124 bytes (22 588 + 22 832 + 24 704). El README tiene razón; mi cifra de 70 128 en la revisión 3 estaba mal por 4 bytes. Las tres cargan. Esta vez sí comprobé los glifos (sección 6): ninguno cae a la fuente alternativa. |
| 14 | Accesibilidad | Cumple | CUMPLE | Ningún enlace, botón o `summary` visible mide menos de 48×48 px en las nueve cargas, con el menú abierto y con las respuestas abiertas. Foco: contorno sólido de 3 px. |
| 15 | Sin JS | Cumple | CUMPLE | Sin JS no aparecen Menú ni idioma; la navegación queda como fila de enlaces; acordeón y `mailto` funcionan. |
| 16 | `publicacion/index.html` | No evaluable | NO EVALUABLE | La entrega no la trae y el README lo declara (L7). El prototipo lleva `noindex,nofollow` (L2). |
| 17 | `README.md` | Parcial | CUMPLE, con observación | Corrección 7. El enlace de decisiones apunta a un commit que solo contiene (a)–(e) (observación 1). |

## 4) Reglas fijas

| Regla | Estado | Evidencia |
|---|---|---|
| Sin precios, teléfonos ni testimonios | Cumple | Ninguna cifra de dinero, número de teléfono ni cita. «No hay tarifas publicadas.» |
| Sin «garantizado» ni promesas | Cumple | Cero apariciones de garantía, resultado, pérdida de peso ni verbos de resultado, en ES y EN. |
| Cargo de Marcos | Cumple | L213. Las únicas menciones de médico o nutricionista son la negación de L213 y el aviso de L231. |
| Sin personas generadas | Cumple | Imágenes sin cambios. |
| Rótulo «Vista ilustrativa» | Cumple | L202, L208 (dos) y L212. |
| Sin fechas inventadas | Cumple | Ninguna fecha ni año. |
| Nada de marcosfeliz.com | Cumple | Cero apariciones en el HTML y en el README. |
| Reto sin menú, sin suplementos nombrados | Cumple | L190 y L225. |
| Acción = correo a soporte | Cumple | Punto 10. |
| Cinco servicios al mismo nivel | Cumple | Cinco filas con la misma estructura y el mismo botón. |
| Paleta | Cumple | Corrección 5 y observación 5. |
| Contraste AA | Cumple | Texto: mínimo 5,46:1 (tinta sobre brasa). Bordes: 3,06:1 según README, sin cambios. |
| Zonas táctiles de 48 px | Cumple | Punto 14. |
| Sin recursos externos | Cumple | Cero peticiones. La única URL del HTML es la de la licencia OFL, dentro de un comentario (L7). |
| Desplazamiento horizontal | Cumple | `scrollWidth` igual al ancho en las nueve cargas y a 640 px (equivale a 1280 px con zoom del 200 %). |
| Menú e idioma | Cumple | El menú abre al primer toque, Escape lo cierra y devuelve el foco, y al elegir un enlace se cierra. El cambio de idioma conserva la sección con toque, ratón y teclado en los tres anchos. |
| Movimiento reducido | Cumple | Con `prefers-reduced-motion` el desplazamiento es instantáneo y el botón no se mueve. |

## 5) Errores nuevos y observaciones

**Errores nuevos que bloqueen: ninguno.**

Observaciones que no bloquean, con corrección y criterio de aceptación donde aplica. Ninguna nace de los cambios de esta entrega. La 1, la 2, la 3, la 5 y la 8 ya estaban en la versión anterior y la revisión 3 no las anotó. La 4, la 6 y la 7 vienen de la revisión 3 y siguen abiertas.

**1. El enlace «Decisiones de producto» apunta a un commit incompleto (README L12).**
- El commit `b89b0a74…` existe y es correcto para la ficha del salmón (README L11). Pero la versión de `CONTRAAUDITORIA-FASE1-FABLE.md` en ese commit solo contiene las decisiones (a)–(e). La página depende de (f), (g), (h), (i) y (k), que no están ahí. La revisión 3 dio este enlace por bueno porque solo comprobé que el commit existía; la omisión es mía.
- Corrección: en README L12, cambiar el commit por uno que contenga (a)–(k). Hoy sirve `ab74171ed3f025c8bf655a55f121ef4cac4d707b`, que por ahora solo está en la rama `claude/expo-calorie-counter-app-8ltevm`: si esa rama se borra sin fusionar, el enlace se rompe. Lo más seguro es enlazar un commit que ya esté en la rama principal. El enlace del salmón puede quedarse.
- Aceptación: el documento enlazado contiene todas las decisiones que la página aplica.

**2. Los enlaces a GitHub del README (L11–12).**
- El repositorio `marcosfeliz28/come-feliz` es privado. No son carga de recursos: el README no forma parte de la página y el HTML no los contiene. No exponen nada, salvo el nombre del repositorio y las rutas de dos archivos.
- `marcosfeliz28` es el usuario de GitHub, no el dominio marcosfeliz.com. La regla «nada de marcosfeliz.com» no se incumple: el dominio no aparece en el HTML ni en el README.
- Quien no tenga acceso al repositorio verá un error 404. Para Marcos y su equipo funcionan.
- No pido cambio mientras el README sea interno. Si el README sale del equipo, sustituir los dos enlaces por texto: ruta del archivo y commit, sin URL.

**3. Regla CSS sin uso y fila del README que la describe (L160, README L33).**
- `.paper .cta{background:var(--rust);color:var(--milk)}` no se aplica a nada: ningún botón está dentro de una sección crema. La fila «Texto del botón terracota en la sección crema, 4,99:1» describe un botón que no existe. Esa fila la pedí yo en la revisión 3; el error de origen es mío.
- Corrección: dejarlo como está si se prevé un botón sobre crema, o borrar la regla de L160 y la fila de README L33.
- Aceptación: cada fila de la tabla corresponde a un elemento visible, o el README dice que la fila es una reserva.

**4. `id="reto"` sin enlace (L225).** Quitar el atributo. Aceptación: ningún `id` sin destino desde un enlace, salvo `inicio`, `app`, `planes`, `preguntas`, `nav`, `menu` y `lang`.

**5. Sombras en negro con transparencia (L133 y L164).** `#0003`, `#0006` y `#0004`. No son colores de superficie ni de texto y ya estaban en la revisión 3; mi criterio de la corrección 5 no las nombró. Las acepto como auxiliares. Corrección opcional: una línea en el README que las declare como sombras. Aceptación: todo hex del CSS está en la lámina, en los auxiliares aceptados o declarado en el README.

**6. Orden de títulos (L198).** El `h3` «Salmón al horno» va antes de cualquier `h2`. Cambiarlo por un `p` con el mismo estilo. Aceptación: el primer título después del `h1` es un `h2`, y la tarjeta del salmón se ve igual en los tres anchos.

**7. Salto al cambiar de idioma en Planes.** A 320 px la fila que se lee se desplaza hasta 116 px (69 px en la cuarta fila), porque los textos ingleses son más largos. A 390 px, hasta 47 px. A 1440 px, cero. La sección se conserva. No pido corrección: es el coste de tener los dos idiomas en una sola página.

**8. Botón pegado a la imagen a 320 px (L165).** El borde inferior de «Ver planes» y el borde superior de la imagen del teléfono coinciden en y=344: separación de 0 px. No tapa nada y el botón mide 48 px. Corrección opcional: `.lead{padding:1.5rem 0 1rem}` dentro de `@media(max-width:800px)`. Aceptación: 16 px o más entre el botón y la imagen, y el botón sigue dentro de la primera pantalla a 320×568 en ES y EN. Probé la regla inyectándola en el navegador, sin tocar el archivo: deja 16 px, el botón sigue acabando en y=344 (EN 386) y no aparece desplazamiento horizontal.

## 6) Lo que probé de más y lo que no probé

**Probado esta vez y no en la revisión 3.** Cobertura de glifos: medí en el navegador cada carácter visible de la página (65 en regular, 70 en negrita y 20 en itálica, incluidos `·`, `’`, `¿`, `−` y las tildes) y ninguno se dibuja con la fuente alternativa. Es una medición de anchura en Chromium, no una lectura de la tabla de caracteres de los WOFF2.

**No probado.**
- Teléfono real, iOS ni Android. Solo Chromium de escritorio con tamaño de ventana de celular.
- Safari y Firefox.
- Anchos distintos de 320, 390, 640, 801, 1000, 1001, 1024, 1280 y 1440 px. En los de control solo medí desplazamiento horizontal, zonas táctiles y el título de Preguntas.
- `PLANO-MAESTRO.md` completo: leí la tabla de planes, la paleta y los riesgos, no las 250 líneas contra la página. El plano es anterior a las decisiones (a)–(k), que mandan sobre él.
- Apertura del borrador en un gestor de correo. Revisé los diez destinos y su texto, no el envío.
- Lector de pantalla.
- Contraste del texto del teléfono dentro de la imagen, que es parte de la ilustración.
- Rendimiento en un Android de gama media.
- Si el buzón soporte@comefeliz.app recibe correo.
- La portada pública, que no viene.

**Nota de método.** En mi primera pasada el cambio de idioma parecía perder la sección. Era un efecto de la herramienta: su clic automático desplaza la página antes de pulsar. Repetí la prueba con toque y clic por coordenadas y con teclado, y la sección se conserva. La versión anterior se comporta igual.

## 7) Lo que tiene que decidir Marcos

1. **Portada pública.** Sigue sin entregarse. Siguen abiertas las decisiones 3 a 6 de la revisión 2.
2. **Contenido de cuatro servicios.** Plan con coach, Plan glúteos, Solo rutina y Guía de alimentación siguen con «[Qué incluye · pendiente de Marcos]» (L215, L218, L221, L224). Es lo acordado; hace falta antes de cualquier lanzamiento.
3. **Series y marcas.** Con (j) la web puede decir que anotarlas es gratis. Hoy no lo dice. No lo exijo; si Marcos lo quiere en la página, es una frase en L208 y otra en L231.
