# Come Feliz Web · Contraauditoría de la Fase 1 (propuesta 4.0)

Autor: Fable, asesor de dirección de arte de Come Feliz. Fecha: 14-dic-2026.
Destinatarios: Marcos Feliz (propietario) y ChatGPT (quien diseña).

## 0. Cómo leer este documento

**Mi papel.** Audito la propuesta 4.0 de ChatGPT y las recomendaciones de Gemini. No diseño la página. Las «ediciones concretas» (apartado E) son instrucciones que ChatGPT puede ejecutar, y las entregas 7 a 12 dan criterios, restricciones y una recomendación, no una dirección de arte terminada.

**Conflicto de interés que debo declarar.** La web que Marcos llamó «sencilla, seca y genérica» sale de mi plano anterior («Sobremesa», `docs/web-comefeliz/PLANO-MAESTRO.md`). Esa crítica me toca a mí. En el apartado 0.2 digo qué parte considero justa. Cuando defiendo algo de ese plano frente a la 4.0, lo señalo para que ChatGPT y Marcos lo discutan con más dureza.

**Etiquetas de certeza.**
- **[HECHO]**: lo comprobé hoy en el repositorio o lo calculé.
- **[CRITERIO]**: juicio profesional mío; es discutible.
- **[HIPÓTESIS]**: suposición razonable sin comprobar.
- **[PENDIENTE]**: prueba que nadie ha hecho todavía.

### 0.1 Qué revisé y qué no

| Material | Qué hice |
|---|---|
| `PLANO-MAESTRO.md` | Leído entero |
| `web/index.html` (rama `origin/claude/web-comefeliz`) | Leído entero |
| `web/estilos.css` y `web/app.js` | Leídos por búsqueda y por tramos, no línea a línea |
| `web/en/index.html` | Solo titulares y conmutador de idioma |
| `web/datos/planes.json` | Leído el inicio (interruptores y planes) |
| Capturas de Playwright | Vi tres: portada a 1440, página completa a 1440 y a 390, las dos últimas reducidas |
| `pruebas/qa.js` y `ESTADO.md` | Leídos por búsqueda; no volví a ejecutar las pruebas |
| `src/theme/index.ts` de la app | Leídos los colores claro y oscuro y las fuentes |
| Logo «C con tenedor + F» (`assets/brand-c/`) | Vi el favicon de 192 px y la versión monocroma de 1024 px. No pude contar con seguridad los dientes del tenedor |
| `assets/store/icon-512.png` | Visto: es otro ícono (una naranja con cara sonriente), anterior al logo aprobado |
| `docs/capturas-marcos-2026-12-08/` (13 imágenes) | Leí su `LEEME.md` y abrí una. Son fotos de un teléfono sostenido en la mano, no capturas limpias |
| Vista previa privada (artefacto) | No la abrí |
| MacroFactor, Ladder, Linear, Channel Studio y las otras referencias | No las consulté hoy; lo que digo de ellas es criterio |
| Propuestas de ChatGPT y dictamen de Gemini | Solo conozco el resumen del encargo; no vi sus documentos ni sus imágenes |

No existe ninguna web 4.0 construida. Todo lo que digo de la 4.0 es sobre su descripción escrita.

### 0.2 Qué parte de la crítica de Marcos es justa

**Justa, y es fallo de mi plano o de su obra:**
1. **La portada está vacía.** [HECHO] En el código, el contenedor de imagen del hero no lleva nada (`hero__medio` sin foto) y en la captura a 1440 la mitad derecha es un rectángulo verde liso. Mi plano pedía una foto real de un plato y decía que el estado sin foto «debe verse terminado». No lo consigue.
2. **El teléfono no enseña la app.** [HECHO] Las cuatro pantallas del teléfono son el logo sobre verde con una palabra («Comida», «Ejercicio»…). Mi plano hacía depender la pieza protagonista de capturas reales y no preví qué se vería mientras no llegaran. «Celular sencillo» es exacto.
3. **Los planes son cinco filas casi iguales.** [HECHO] Cada plan muestra nombre, «Consultar precio» y el botón «Escríbenos». El archivo de datos tiene `incluye: null` en todos. Sin saber qué incluye cada uno, cualquier diseño acabará en tarjetas parecidas.
4. **La sección de áreas es muy larga para lo que dice.** [CRITERIO, a partir de la captura de página completa a 1440] Cuatro pasos con una cifra y una línea cada uno ocupan cerca de un tercio del recorrido. La captura de una sección fijada exagera los huecos, así que hablo de longitud y no de un defecto de maqueta.
5. **El tono es calmado de más.** [CRITERIO] Un serif fino en peso 400 sobre verde oscuro transmite «revista tranquila». Para una marca que vende entrenamiento y acompañamiento le falta energía.

**No es justa, o apunta al sitio equivocado:**
- «Verde pino y blanca» describe la paleta de la aplicación y los colores del logo. [HECHO] El tema de la app usa bosque `#183E33`, crema `#F7F5F1` y terracota `#B74426`; el logo es una C terracota con tenedor y una F verde con bisel dorado. La web no eligió esos colores por gusto: copió los de la marca.
- Las capturas que existen no sirven para la web. [HECHO] Las 13 imágenes de Marcos son fotos del teléfono en la mano, hechas para revisar la app. Su `LEEME.md` registra además que la app todavía tiene diferencias entre el modo claro y el oscuro. El teléfono vacío de la web es, por tanto, falta de material limpio, y mi fallo fue no prever una alternativa.
- La sequedad viene sobre todo de la falta de material (fotos, capturas, contenido de los planes, precios), no del color ni de la letra. [CRITERIO] Esta es la tesis central de mi auditoría: **si la 4.0 cambia la paleta y la tipografía pero sigue sin capturas reales, sin fotos y sin saber qué incluye cada plan, el resultado será la misma página seca en negro.**

### 0.3 Contrastes verificados

Calculados hoy con la fórmula de luminancia relativa de WCAG 2.x. [HECHO]

**Los cuatro que declara ChatGPT son correctos:**

| Par | ChatGPT | Mi cálculo |
|---|---|---|
| Marfil `#F5F4F0` sobre obsidiana `#0E1110` | 17,25 | 17,25 |
| Marfil sobre grafito `#202624` | 13,99 | 13,99 |
| Obsidiana sobre chinola `#EFB64D` | 10,37 | 10,37 |
| Marfil sobre hoja `#2F584A` | 7,29 | 7,29 |

**Los que ChatGPT no calculó y condicionan su paleta:**

| Par | Contraste | Consecuencia |
|---|---|---|
| Hoja sobre obsidiana | 2,36 | No llega a 3:1: una etiqueta, un borde o un icono verde hoja no se distingue sobre el fondo principal |
| Hoja sobre grafito | 1,92 | Peor todavía |
| Grafito sobre obsidiana | 1,23 | Las dos superficies oscuras casi no se diferencian; hace falta borde o sombra |
| Chinola sobre marfil | 1,66 | La chinola no sirve como texto, icono ni borde en las zonas claras (30 % de la paleta) |
| Chinola sobre hoja | 4,38 | Texto chinola sobre verde hoja no llega a 4,5:1 |
| Chinola sobre grafito | 8,41 | Válido |
| Chinola frente al color de grasa de la app en oscuro `#E3C25B` | 1,06 | Son prácticamente el mismo color |
| Brasa `#E2734F` frente a carbohidratos en oscuro `#F0A07A` | 1,47 | El acento que yo recomiendo tiene el mismo problema con otro macro |
| Terracota `#B74426` frente a carbohidratos en claro `#C0582F` | 1,21 | Ídem, y esto ya ocurre hoy dentro de la app |

**Paleta de la app en modo oscuro (para la alternativa que recomiendo):**

| Par | Contraste |
|---|---|
| Crema `#F7F5F1` sobre noche `#10201B` | 15,50 |
| Crema sobre superficie `#192C25` | 13,50 |
| Texto secundario `#BACCC1` sobre noche / superficie | 10,04 / 8,75 |
| Superficie `#192C25` sobre noche | 1,15 (necesita borde) |
| Borde `#63776A` sobre noche / superficie | 3,52 / 3,06 |
| Noche sobre brasa `#E2734F` (texto de botón) | 5,46 |
| Brasa sobre superficie `#192C25` | 4,76 |
| Terracota `#B74426` sobre noche | 3,11 (solo como relleno de componente, nunca texto) |
| Crema sobre terracota (botón en claro) | 4,99 |
| Menta `#A9D6C1` sobre noche / superficie | 10,51 / 9,15 |
| Proteína `#92D3B0`, carbohidratos `#F0A07A`, grasa `#E3C25B`, agua `#8CB4D0` sobre noche | 9,78 / 8,05 / 9,75 / 7,68 |
| Bosque `#183E33` y musgo `#4F5F57` sobre crema | 10,86 / 6,21 |
| Brasa sobre crema | 2,84 (prohibida como texto en claro) |

---

## PARTE I · Los 50 puntos

Cada punto sigue el formato pedido: A identificación (en el título), B decisión evaluada, C diagnóstico, D problema o riesgo, E edición concreta (instrucción para ChatGPT), F justificación, G prioridad, H cómo comprobarlo, I a quién corrijo.

### IDENTIDAD Y POSICIONAMIENTO

### 01 · Definición inmediata del producto
- **A.** Punto 01. Definición inmediata del producto.
- **B.** La 4.0 presenta el producto con el lema «Tu comida. Tu entrenamiento. Tus números.» y un teléfono 3D. No hay una frase que diga qué es.
- **C.** [CRITERIO] El lema enumera temas pero no nombra la categoría («aplicación») ni el acompañamiento con coach, que es lo que se vende. Con el nombre «Come Feliz» y sin descriptor, un visitante nuevo puede pensar en un restaurante o en recetas, justo lo que el encargo quiere evitar.
- **D.** Riesgo de que la portada sea bonita y no se entienda. El nombre de la marca empuja hacia «comida»; todo lo demás tiene que compensarlo.
- **E.** ChatGPT debe escribir un descriptor fijo de una línea que acompañe siempre al logo o al titular, con tres datos: es una app, cubre comida y entrenamiento, y ofrece planes opcionales con coach. Ejemplo de referencia, a mejorar: «App de nutrición y entrenamiento, con planes opcionales con coach».
- **F.** Una marca desconocida necesita decir su categoría antes que su promesa.
- **G.** Bloqueante.
- **H.** Prueba de cinco segundos con cinco personas que no conozcan la marca: al menos cuatro deben decir «una app» y mencionar comida y ejercicio. [PENDIENTE]
- **I.** Corrijo a ambos: ni ChatGPT ni Gemini exigieron un descriptor de categoría.

### 02 · Diferenciación internacional
- **A.** Punto 02. Diferenciación internacional.
- **B.** La 4.0 se apoya en MacroFactor, Ladder y Channel Studio, con fondo oscuro, acento cálido y un teléfono.
- **C.** [CRITERIO] Fondo casi negro, sans geométrica, un acento y un teléfono flotante es hoy el aspecto habitual de las apps de fitness y de las empresas tecnológicas. Lo que Come Feliz tiene y los demás no es concreto: [HECHO] una base de 188 alimentos latinos y dominicanos, cuatro áreas en una sola app y un coach con nombre.
- **D.** La 4.0 cambia un genérico (plantilla clara con tarjetas) por otro (tecnológica oscura). Diferenciarse por estilo contra marcas con mucho más presupuesto es perder.
- **E.** ChatGPT debe redactar una frase de diferenciación y demostrar que la portada la enseña con contenido, no con adjetivos: el diario con comida que un dominicano reconoce, medida en porciones reales. La pieza protagonista debe mostrar esa comida dentro de la interfaz.
- **F.** La diferencia defendible está en el contenido. El estilo se copia en una tarde.
- **G.** Bloqueante.
- **H.** Tapar el logo de la maqueta de portada: debe seguir sin poder confundirse con MacroFactor ni con Ladder. [PENDIENTE]
- **I.** Corrijo a ambos. Gemini pidió «diferenciación comercial» pero recomendó la estética que la borra.

### 03 · Calidad y originalidad del eslogan
- **A.** Punto 03. Calidad y originalidad del eslogan.
- **B.** «Tu comida. Tu entrenamiento. Tus números.» (4.0), que sustituye a «Tu progreso, a tu manera».
- **C.** [CRITERIO] Gemini acertó al descartar «Tu progreso, a tu manera». El nuevo es una tríada «Tu X. Tu Y. Tus Z.», una fórmula muy gastada. Mi propio cierre «Tu plato, tu plan, tu ritmo» cae en lo mismo y también debe salir. «Tus números» suena frío y no menciona al coach. [HECHO] La web actual usa «Come lo tuyo. Cuenta lo que importa.», que juega con el nombre de la marca, alude a la comida propia y no promete resultados.
- **D.** Una tríada no se recuerda ni se asocia a Come Feliz.
- **E.** ChatGPT debe presentar tres candidatos en español e inglés y medirlos con cuatro criterios: se asocia al nombre, se entiende sin contexto, no promete resultados físicos, funciona en los dos idiomas. Debe incluir «Come lo tuyo. Cuenta lo que importa.» como candidato de control y justificar por escrito si lo supera.
- **F.** Un lema bueno solo puede pertenecer a esa marca. «Come lo tuyo» solo lo puede decir Come Feliz.
- **G.** Importante.
- **H.** Sustituir el nombre de la marca por el de un competidor: si el lema sigue funcionando igual, es genérico.
- **I.** Corrijo a ChatGPT. Coincido con Gemini en el diagnóstico del lema anterior. Aporto el candidato de control.

### 04 · Identidad dominicana sin clichés
- **A.** Punto 04. Identidad dominicana sin clichés.
- **B.** La 4.0 expresa el origen con un color llamado «chinola» y con ejemplos de alimentos.
- **C.** [CRITERIO] Un amarillo anaranjado no comunica República Dominicana a nadie que no lea el nombre del color en la guía. Es correcto evitar banderas, palmeras y tambora. Lo dominicano está en el contenido: [HECHO] la base de la app incluye «Mangú» y «Habichuelas rojas guisadas», entre otros.
- **D.** Si el origen solo vive en el nombre de un color, la marca queda sin origen visible. Si se exagera, queda folclórica y deja de ser internacional.
- **E.** ChatGPT debe definir tres lugares exactos donde aparece lo dominicano y limitarlo a ellos: los alimentos del diario en la pieza protagonista, el vocabulario (habichuelas, guineo, chinola) y la línea de origen del pie («Hecho en República Dominicana»). Fuera de esos tres, nada.
- **F.** El origen convence cuando se nota en lo que el producto sabe hacer.
- **G.** Importante.
- **H.** Lista de comprobación: ningún símbolo nacional ni paisaje; al menos tres alimentos dominicanos visibles en la portada, con datos tomados de la base de la app.
- **I.** Corrijo a ambos: Gemini pidió «un acento dominicano cálido» y ChatGPT lo redujo a un color.

### 05 · Adaptación de marca al inglés
- **A.** Punto 05. Adaptación de marca al inglés.
- **B.** La 4.0 prevé español e inglés y traduce el lema. No dice nada del nombre.
- **C.** [CRITERIO] Nadie lo ha señalado: en inglés, «Come» se lee como el verbo *to come*. «Come Feliz» parece una invitación a «venir». El juego de palabras del nombre se pierde y con él los lemas que lo usan.
- **D.** En el mercado angloparlante el nombre no describe nada, así que el descriptor es todavía más necesario que en español.
- **E.** ChatGPT debe: (1) mantener el nombre sin traducir; (2) fijar un descriptor en inglés que acompañe siempre al logo; (3) decidir si se explica el significado una sola vez («Come Feliz means “eat happy” in Spanish») y dónde; (4) escribir el lema inglés como texto propio, no como traducción literal.
- **F.** Las marcas con nombre en otro idioma funcionan cuando lo sostienen con un descriptor constante.
- **G.** Importante.
- **H.** Prueba de cinco segundos con dos o tres angloparlantes: deben entender que es una app de nutrición y entrenamiento. [PENDIENTE]
- **I.** Idea nueva. Ninguno de los dos trató el problema del nombre.

### COMUNICACIÓN DEL PRODUCTO

### 06 · Explicación de macronutrientes
- **A.** Punto 06. Explicación de macronutrientes.
- **B.** La 4.0 representa los macros con barras segmentadas (recomendación de Gemini) integradas en la firma Ritmo CF.
- **C.** [CRITERIO] Las barras segmentadas son más claras que los anillos; en eso Gemini acierta. Falta la explicación para quien no sabe qué es un macro, y el público de una app «sencilla» incluye a esa persona.
- **D.** Si la web da por sabido el término, pierde al principiante. Si lo explica con cifras inventadas, incumple el encargo.
- **E.** ChatGPT debe añadir una frase de explicación en lenguaje llano y exigir que cualquier barra de la web salga de un alimento real de la base de la app, con su porción y sus gramos. Debe indicar el identificador del alimento usado para que se pueda verificar.
- **F.** Un dato real enseña el producto; un dato decorativo lo falsea.
- **G.** Importante.
- **H.** Cada cifra de la maqueta debe poder rastrearse a una entrada de `src/data/foods-latam.ts`.
- **I.** Preciso a Gemini (la forma es buena, falta la fuente del dato) y corrijo a ChatGPT.

### 07 · Representación del diario nutricional
- **A.** Punto 07. Representación del diario nutricional.
- **B.** La 4.0 muestra «una pantalla representativa de Come Feliz» en el teléfono.
- **C.** [CRITERIO] «Representativa» abre la puerta a una interfaz dibujada que no coincide con la app. [HECHO] Las 13 imágenes de `docs/capturas-marcos-2026-12-08/` son fotos del teléfono en la mano y no sirven como material; la app sigue en QA y su `LEEME.md` anota diferencias de diseño entre el modo claro y el oscuro. Hoy no existe una captura limpia y estable de la app.
- **D.** Una pantalla inventada es una representación ilustrativa que habría que rotular, y si difiere de la app real genera desconfianza al descargarla. Además, [HECHO] la app usa verde bosque, crema y terracota (en oscuro, verde casi negro con acentos melocotón y titulares con serif, como se ve en la foto que abrí): dentro de un teléfono obsidiana con acentos chinola, la pantalla real y la web parecerán de marcas distintas.
- **E.** ChatGPT debe decidir y declarar una sola fuente para la pantalla: captura real de una versión de QA (preferible) o reconstrucción fiel, rotulada «Vista ilustrativa de la app». Debe comprobar la convivencia de esa pantalla con la paleta propuesta en una misma lámina.
- **F.** La honestidad que pide el encargo empieza por la imagen principal.
- **G.** Bloqueante.
- **H.** Comparar la pantalla de la maqueta con una captura real de la app: mismos colores, mismas fuentes y mismos elementos, o rótulo visible de ilustración.
- **I.** Corrijo a ambos; ninguno advirtió el choque entre la paleta nueva y la interfaz real.

### 08 · Diferencia entre modo sencillo y avanzado
- **A.** Punto 08. Diferencia entre modo sencillo y avanzado.
- **B.** La 4.0 menciona las dos modalidades sin definir cómo se muestran.
- **C.** [HECHO] En el archivo de datos de la web, el interruptor `macros_avanzada` está en `false`. El encargo pide no anunciar funciones sin verificar ni asumir que son gratuitas.
- **D.** Presentar «avanzado» como disponible o gratuito sería una promesa sin respaldo.
- **E.** ChatGPT debe diseñar el bloque con dos estados: uno en el que solo se describe la modalidad sencilla, y otro con las dos lado a lado para cuando Marcos confirme la avanzada y su condición (gratis o de pago). La comparación debe mostrarse con la misma comida en las dos vistas, no con dos listas de adjetivos.
- **F.** Enseñar la misma comida vista de dos maneras explica la diferencia sin texto.
- **G.** Importante.
- **H.** En la maqueta «de lanzamiento» no aparece la palabra «avanzado» salvo que Marcos lo confirme por escrito.
- **I.** Corrijo a ChatGPT. Gemini no lo trató.

### 09 · Comunicación del entrenamiento
- **A.** Punto 09. Comunicación del entrenamiento.
- **B.** La 4.0 prevé fotografía deportiva futura y «elementos deportivos»; hoy no hay material.
- **C.** [HECHO] Los videos de la biblioteca están generados con IA y Marcos autorizó mostrarlos solo dentro de la pantalla del teléfono, nunca como reales ni como clientes. La biblioteca tiene más de 160 ejercicios. [CRITERIO] Hasta que haya fotos, el entrenamiento solo puede comunicarse con la interfaz: una rutina, sus series y una marca personal.
- **D.** Riesgo de rellenar con fotos de banco de gimnasio o con personas generadas, que el encargo prohíbe.
- **E.** ChatGPT debe definir la versión «sin fotos» del bloque de entrenamiento: la pantalla de una rutina con series registradas dentro del teléfono y, como mucho, un clip de la biblioteca dentro de esa pantalla con el rótulo «Demostración generada por computadora». Nada fuera del marco del teléfono.
- **F.** El registro de series es lo propio de la app; una foto de alguien entrenando la tiene cualquiera.
- **G.** Importante.
- **H.** Ninguna imagen de persona fuera de la pantalla del teléfono mientras no haya rodaje autorizado; el rótulo del clip es legible a 390 px.
- **I.** Corrijo a ChatGPT: la 4.0 no contempla la autorización limitada de los videos.

### 10 · Biblioteca educativa de suplementos
- **A.** Punto 10. Biblioteca educativa de suplementos.
- **B.** La 4.0 la incluye como capacidad, sin tratamiento propio. El verde hoja la marcaría como recurso gratuito.
- **C.** [HECHO] La biblioteca tiene 512 fichas. [CRITERIO] Es el área con más riesgo: cualquier imagen de botes, cápsulas o estanterías la convierte en tienda.
- **D.** Parecer una farmacia o recomendar consumo.
- **E.** ChatGPT debe fijar un tratamiento solo tipográfico y de ficha: nombre, qué es, nivel de evidencia, aviso de seguridad y fuente. Sin fotos de producto, sin marcas, sin dosis en la web. La frase «Información educativa. No recomendamos consumir suplementos.» debe ir visible junto al bloque, no en el pie.
- **F.** Presentarla como biblioteca de consulta la aleja de la venta.
- **G.** Importante.
- **H.** Buscar en la maqueta: cero imágenes de producto, cero verbos de recomendación («toma», «mejora», «aumenta»), aviso presente.
- **I.** Corrijo a ChatGPT. Gemini no lo trató.

### SERVICIOS Y CONVERSIÓN

### 11 · Prioridad comercial de Planes
- **A.** Punto 11. Prioridad comercial de Planes.
- **B.** La 4.0 pone «Ver planes» como botón principal en chinola y da prioridad a la vista `#planes`.
- **C.** [CRITERIO] La prioridad está bien declarada, pero no tiene destino. El encargo prohíbe precios, compras, WhatsApp, chat y formularios simulados. Entonces, ¿qué hace una persona interesada al llegar a Planes? La 4.0 no lo dice.
- **D.** El botón principal de toda la web lleva a un callejón sin salida. Es el mayor fallo de conversión de la propuesta.
- **E.** ChatGPT debe definir la acción final de cada plan en el prototipo, eligiendo una que sea real: (a) abrir un correo ya redactado, como hace la web actual; (b) apuntarse a una lista de interés con consentimiento, si Marcos aprueba una herramienta real para guardarla; (c) ninguna acción, con el texto «Contratación disponible próximamente». Debe escribir el texto exacto del botón para la opción elegida.
- **F.** Una prioridad comercial sin siguiente paso no es comercial.
- **G.** Bloqueante.
- **H.** Recorrido en la maqueta: desde la portada hasta la acción final de un plan en tres toques o menos, y la acción hace exactamente lo que dice su texto.
- **I.** Corrijo a ambos. Es un hueco que ninguno identificó.

### 12 · Rutinas gratis frente a Solo rutina
- **A.** Punto 12. Rutinas gratis frente a Solo rutina.
- **B.** La 4.0 las separa por color: verde hoja para lo gratuito y chinola para lo comercial, con etiquetas.
- **C.** [HECHO] El verde hoja sobre obsidiana da 2,36:1 y sobre grafito 1,92:1; no se ve. [CRITERIO] Aunque se viera, el problema es de nombre: «rutinas gratis» y «Solo rutina» suenan a lo mismo.
- **D.** El visitante no entiende por qué pagaría por algo que ya es gratis.
- **E.** ChatGPT debe resolverlo con palabras y posición: una frase comparativa fija («Rutinas de la biblioteca: las eliges tú. Solo rutina: la prepara un coach para ti.») y los dos conceptos en bloques separados de la página (uno en «La app», otro en «Planes»). El texto de «Solo rutina» queda sujeto a que Marcos confirme qué incluye.
- **F.** La diferencia real es quién hace la rutina. Eso se dice con una frase.
- **G.** Bloqueante (depende del dato de Marcos).
- **H.** Cinco personas leen los dos bloques y explican la diferencia con sus palabras; al menos cuatro aciertan. [PENDIENTE]
- **I.** Corrijo a ChatGPT (el color no resuelve) y completo a Gemini, que señaló el problema sin solución.

### 13 · Presentación del Plan con coach
- **A.** Punto 13. Presentación del Plan con coach.
- **B.** La 4.0 lo lista como el primero de cinco servicios, sin trato distinto.
- **C.** [HECHO] En la web actual es la tarjeta destacada, con selector de 4, 8 y 12 semanas, y el coach aparece con nombre y cargo. [CRITERIO] Lo que vende un plan con coach es la persona. La 4.0 no menciona a Marcos en ninguna parte.
- **D.** Un servicio de acompañamiento sin la cara ni el nombre de quien acompaña parece un producto automático.
- **E.** ChatGPT debe dar al Plan con coach un formato propio y más grande que el resto, con el nombre y el cargo exacto «Marcos Feliz, Coach de fitness y de transformación», la aclaración de que no es médico ni nutricionista y un espacio para retrato real que, mientras no exista, se resuelve solo con tipografía. Prohibido avatar, silueta o retrato generado.
- **F.** La confianza en un coach se construye con identidad verificable.
- **G.** Importante.
- **H.** El cargo aparece literal; no aparecen las palabras «nutricionista», «médico» ni «garantizado» referidas a él; no hay retratos que no sean reales.
- **I.** Corrijo a ambos: ninguno puso al coach en la dirección de arte.

### 14 · Presentación del Plan glúteos
- **A.** Punto 14. Presentación del Plan glúteos.
- **B.** La 4.0 lo incluye en la lista, sin dirección visual específica.
- **C.** [CRITERIO] Es el plan con más riesgo de imagen: invita a fotos de cuerpos recortados y a promesas de cambio físico, ambas prohibidas.
- **D.** Cosificación, promesa implícita de resultado y aspecto de página de gimnasio genérica.
- **E.** ChatGPT debe fijar reglas de imagen para este plan: sin fotos de cuerpo recortado ni de espaldas, sin «antes y después», sin verbos de resultado («levanta», «aumenta», «tonifica»). Se presenta por su enfoque de entrenamiento (grupo muscular, tipo de ejercicios) con interfaz o tipografía. Lo que incluye es dato de Marcos.
- **F.** Describir el método en lugar del cuerpo mantiene la marca adulta e internacional.
- **G.** Importante.
- **H.** Revisión de la maqueta contra la lista de prohibiciones anterior: cero incumplimientos.
- **I.** Idea nueva; ninguno lo trató.

### 15 · Guía de alimentación no clínica
- **A.** Punto 15. Guía de alimentación no clínica.
- **B.** La 4.0 la nombra «Guía de alimentación general no clínica».
- **C.** [HECHO] La web actual ya lleva el aviso: «No es un plan dietético clínico ni sustituye a un profesional de la salud. No está pensado para embarazo, enfermedades ni trastornos alimentarios». [CRITERIO] El nombre de la 4.0 es correcto pero largo para una tarjeta.
- **D.** Que el aviso se relegue al pie o a letra pequeña, o que el diseño lo trate como un estorbo.
- **E.** ChatGPT debe usar el nombre corto «Guía de alimentación» con el subtítulo «Orientación general, no clínica» y colocar el aviso completo dentro del bloque del plan, a tamaño de texto normal. No se pueden usar las palabras «dieta», «tratamiento» ni «nutricionista».
- **F.** El aviso protege a los usuarios y a Marcos; bien tratado, da seriedad.
- **G.** Bloqueante.
- **H.** El aviso es legible a 320 px sin abrir nada y su contraste es de 4,5:1 o más.
- **I.** Preciso a ChatGPT. Recuerdo que Marcos debería consultar la normativa local sobre este servicio; yo no la he verificado.

### 16 · Presentación del Reto de 21 días
- **A.** Punto 16. Presentación del Reto de 21 días.
- **B.** La 4.0 le da una vista propia, `#reto`, y prevé representar sus etapas con Ritmo CF.
- **C.** [HECHO] El reto dura 21 días. [CRITERIO] Darle vista propia es coherente si es el producto de entrada (corto y de poco compromiso), pero la 4.0 no lo justifica y deja al Plan con coach, que es el principal, sin vista. Además, tres segmentos no representan 21 días sin inventar «tres etapas» que nadie ha confirmado.
- **D.** Incoherencia en la jerarquía y riesgo de inventar la estructura del reto.
- **E.** ChatGPT debe: (1) declarar por escrito cuál es el producto de entrada y cuál el principal, y ordenar la navegación en consecuencia; (2) representar el reto como 21 unidades (tres semanas de siete días), que es un hecho, sin nombrar etapas ni contenidos hasta que Marcos los entregue; (3) evitar toda cifra de resultado.
- **F.** Veintiún días dibujados como veintiún días es verdadero, se entiende solo y no sale de una plantilla.
- **G.** Importante.
- **H.** En la maqueta se cuentan exactamente 21 unidades; no hay nombres de etapas ni promesas.
- **I.** Corrijo a ChatGPT.

### 17 · Transición de recursos gratuitos a planes
- **A.** Punto 17. Transición de recursos gratuitos a planes.
- **B.** La 4.0 dice que explicará la diferencia entre usar las herramientas por cuenta propia y contratar acompañamiento. Gemini pidió una separación más clara.
- **C.** [CRITERIO] Falta el puente. La web actual tampoco lo tiene: salta de «áreas» a «método» sin decir por qué alguien querría un coach.
- **D.** Dos mitades de página que no se hablan: una app gratis y una lista de servicios.
- **E.** ChatGPT debe diseñar un bloque de transición con una sola idea: «La app te da las herramientas. Un coach te da el plan y el seguimiento.» En dos columnas, «Por tu cuenta» y «Con coach», solo con hechos confirmados. El bloque termina en el botón «Ver planes».
- **F.** La venta de acompañamiento nace del límite honesto de la herramienta gratuita.
- **G.** Importante.
- **H.** Ninguna fila de la comparación afirma algo que Marcos no haya confirmado; el bloque está justo antes de Planes.
- **I.** Completo a Gemini y corrijo a ChatGPT.

### 18 · Comunicación de disponibilidad
- **A.** Punto 18. Comunicación de disponibilidad.
- **B.** La 4.0 añade un «botón de aviso de disponibilidad» en la portada, junto a «Ver planes».
- **C.** [HECHO] La app no está en tiendas. La web actual ya tiene «Avísame», que abre el formulario, y este abre el correo del visitante con el mensaje redactado (`mailto:`). **Dictamen sobre el formulario actual: no es un envío simulado.** No guarda nada, no finge haber enviado, el botón dice «Preparar mensaje» y el texto avisa «Se abrirá tu correo». [PENDIENTE] Según `ESTADO.md`, falta probarlo en teléfonos reales, y en equipos sin aplicación de correo configurada el `mailto:` puede no hacer nada.
- **D.** Si el botón nuevo dice «Avísame» y no existe una lista real que avise, eso sí sería una promesa simulada. Además, [HECHO] el formulario actual tiene un campo llamado «WhatsApp o correo» y rutas a WhatsApp apagadas en el código, que chocan con la regla «sin WhatsApp».
- **E.** ChatGPT debe: (1) escribir el estado de disponibilidad con palabras exactas («La app está en pruebas. Todavía no está en App Store ni en Google Play.»); (2) nombrar el botón según lo que hace de verdad: si abre un correo, «Escríbenos para avisarte»; «Avísame» solo si Marcos aprueba una lista real con consentimiento; (3) pedir que se retire «WhatsApp» de la etiqueta del campo.
- **F.** El texto de un botón es una promesa. Debe coincidir con el mecanismo.
- **G.** Bloqueante.
- **H.** Para cada botón de la maqueta se anota qué ocurre al pulsarlo; ninguno promete más de lo que ocurre. Prueba del correo en un iPhone y un Android reales. [PENDIENTE]
- **I.** Corrijo a ChatGPT (el botón no tiene mecanismo definido). Gemini no lo trató.

### ARQUITECTURA WEB

### 19 · Orden y función de los bloques
- **A.** Punto 19. Orden y función de los bloques.
- **B.** La 4.0 propone una portada breve y cuatro vistas interiores (`#planes`, `#app`, `#reto`, `#preguntas`).
- **C.** [CRITERIO] Separar en vistas esconde detrás de un clic lo que hoy se recorre con el pulgar. Con una marca desconocida, sin precios y sin compra, cada clic adicional pierde visitantes. Y una portada «breve» con contenido escaso repite el problema de sequedad.
- **D.** Una portada vistosa que no explica, y cuatro vistas con poco contenido cada una, porque faltan los datos de los planes.
- **E.** ChatGPT debe justificar la división en vistas con el contenido real disponible, vista por vista. Recomiendo que proponga como alternativa una página única con este orden: portada, qué es (las cuatro áreas), por tu cuenta o con coach, planes, reto, disponibilidad, preguntas, pie. Si mantiene las vistas, la portada debe contener un resumen de cada una.
- **F.** La arquitectura se decide por la cantidad de contenido verdadero. Hoy hay poco.
- **G.** Importante.
- **H.** Inventario: cada vista propuesta tiene al menos tres bloques con contenido confirmado. Si no los tiene, se fusiona.
- **I.** Corrijo a ChatGPT. Gemini no cuestionó la arquitectura.

### 20 · Diferencia entre La app y Planes
- **A.** Punto 20. Diferencia entre La app y Planes.
- **B.** La 4.0 las separa en dos vistas. El color distinguiría lo gratuito de lo comercial.
- **C.** [HECHO] En la web actual, el ancla `#app` es solo la banda de descarga; la explicación de la app está en «Áreas». [CRITERIO] La separación en dos conceptos es buena y debe conservarse, con una definición de una línea para cada uno.
- **D.** Que «La app» se lea como «descargar» y no como «qué hace», o que los planes parezcan funciones de la app que ya se pueden comprar dentro. [HECHO] La compra en la app está apagada.
- **E.** ChatGPT debe escribir las dos definiciones y usarlas como subtítulo fijo: «La app: herramientas para registrar comida y entrenamiento» y «Planes: acompañamiento opcional de un coach». Debe añadir la nota «La contratación dentro de la app no está disponible todavía».
- **F.** Dos frases fijas evitan la confusión más cara del proyecto.
- **G.** Importante.
- **H.** Las dos definiciones aparecen literales en portada, menú y cabecera de cada sección.
- **I.** Preciso a ChatGPT.

### 21 · Navegación y retorno entre vistas
- **A.** Punto 21. Navegación y retorno entre vistas.
- **B.** La 4.0 prevé navegación lateral en computadora para las vistas interiores y superior persistente en celular.
- **C.** [CRITERIO] Una barra lateral para cuatro enlaces es un patrón de panel de control o de documentación. Ocupa unos 200 px, compite con la composición asimétrica que la misma propuesta pide y hace que una web comercial parezca un programa. Tener un patrón en computadora y otro en celular duplica el diseño y las pruebas. [HECHO] La web actual usa una barra superior. Según `ESTADO.md`, que no volví a comprobar, se oculta al bajar y su contenido funciona sin JavaScript. Si las «vistas» se resuelven mostrando y ocultando secciones con `#`, ese funcionamiento sin JavaScript y los enlaces compartibles se complican.
- **D.** Aspecto de aplicación interna, pérdida de ancho y más riesgo técnico.
- **E.** ChatGPT debe eliminar la navegación lateral y proponer una sola barra superior para todos los anchos, con el logo como regreso a la portada, indicación de la sección actual y «Ver planes» siempre visible. Si mantiene vistas separadas, debe pedir direcciones reales (`/planes`, `/en/plans`) en lugar de fragmentos con `#`.
- **F.** Un solo patrón de navegación se aprende una vez y se prueba una vez.
- **G.** Importante.
- **H.** Desde cualquier punto: regreso a portada en un toque, cambio de sección en dos o menos, y la dirección copiada abre la misma sección.
- **I.** Corrijo a ChatGPT. Gemini no lo cuestionó.

### 22 · Estrategia de preguntas frecuentes
- **A.** Punto 22. Estrategia de preguntas frecuentes.
- **B.** La 4.0 da a las preguntas una vista propia, `#preguntas`.
- **C.** [HECHO] La web actual tiene cinco preguntas y oculta las que dependen de datos sin confirmar (qué incluye cada plan, cómo se paga, si la app es gratis). [CRITERIO] Esas tres son precisamente las que hará todo visitante.
- **D.** Unas preguntas frecuentes sin las preguntas más frecuentes transmiten evasión.
- **E.** ChatGPT debe entregar la lista de preguntas ordenada por lo que decide una compra y, para las que no tienen respuesta, redactar la versión honesta («Los precios se publicarán cuando abramos la contratación»), a aprobar por Marcos. Debe añadir «¿Dónde descargo la app?» con el estado real. Las dos o tres preguntas sobre planes deben repetirse junto a Planes.
- **F.** Decir «todavía no» da más confianza que el silencio.
- **G.** Importante.
- **H.** Las preguntas sobre precio, pago, gratuidad y descarga están presentes con respuesta verdadera aprobada por Marcos.
- **I.** Corrijo a ChatGPT y me corrijo a mí: mi plano prefirió ocultarlas.

### 23 · Cambio de idioma y conservación de contexto
- **A.** Punto 23. Cambio de idioma y conservación de contexto.
- **B.** La 4.0 pone el cambio de idioma en la cabecera. No dice cómo conserva la posición.
- **C.** [HECHO] En la web actual el conmutador está solo en el pie y enlaza a `/en/` o a `/`, sin conservar la sección: quien cambia de idioma en Planes vuelve al inicio. Los identificadores de sección son los mismos en los dos idiomas (por ejemplo `#planes`), lo que facilita arreglarlo.
- **D.** Perder al visitante angloparlante justo cuando estaba leyendo los planes.
- **E.** ChatGPT debe especificar: conmutador en la cabecera, visible en celular sin abrir el menú, con las etiquetas «ES» y «EN» (sin banderas); al cambiar se conserva la sección y, si había un plan elegido, también. Debe indicar el estado activo con algo más que el color.
- **F.** Cambiar de idioma no debe hacer perder el sitio al visitante.
- **G.** Importante.
- **H.** Prueba: en Planes, cambiar a inglés deja la pantalla en Plans. Repetir en cada sección.
- **I.** Preciso a ChatGPT con un defecto real de la web existente.

### 24 · Diseño y utilidad del pie de página
- **A.** Punto 24. Diseño y utilidad del pie de página.
- **B.** La 4.0 lo menciona sin definirlo.
- **C.** [HECHO] El pie actual tiene tres columnas (producto, ayuda, legal), los correos de soporte y privacidad, los enlaces legales, el idioma y el aviso «Come Feliz no ofrece consejo médico ni nutricional clínico. Los resultados son individuales. Para mayores de 18.» [CRITERIO] Está bien resuelto y debe conservarse.
- **D.** Que el rediseño lo simplifique y se pierdan los avisos o los enlaces que exigen las tiendas (privacidad y borrado de cuenta).
- **E.** ChatGPT debe conservar ese contenido completo y añadir dos líneas: el origen («Hecho en República Dominicana») y el estado de la app. Debe indicar que los enlaces legales apunten a páginas que existan.
- **F.** El pie es donde un visitante desconfiado comprueba si hay alguien detrás.
- **G.** De acabado.
- **H.** Lista de comprobación: privacidad, términos, borrar cuenta, soporte, aviso no médico, mayores de 18, idioma; todos los enlaces responden.
- **I.** Preciso a ChatGPT; conservo lo existente.

### DIRECCIÓN ARTÍSTICA

### 25 · Coherencia de referencias visuales
- **A.** Punto 25. Coherencia de referencias visuales.
- **B.** La 4.0 reduce las referencias a tres: MacroFactor, Ladder y Channel Studio. Gemini había propuesto MacroFactor, Ladder y Linear.
- **C.** [CRITERIO] Reducir de siete a tres fue un acierto de Gemini. Pero las dos primeras son competidoras directas: usarlas como referencia lleva a parecerse a ellas. Linear, que Gemini sugirió, es el origen del estilo oscuro que hoy repite medio sector; ChatGPT hizo bien en no adoptarla. Falta la referencia más importante: la propia app y el logo de Come Feliz.
- **D.** Una web construida mirando a la competencia y de espaldas al producto que presenta.
- **E.** ChatGPT debe reorganizar las referencias: (1) referencia principal, la app y el logo de Come Feliz; (2) MacroFactor y Ladder pasan a «competencia de la que diferenciarse», con una lista de tres cosas que no se imitarán de cada una; (3) una sola referencia de composición ajena al sector. De cada una, una frase con lo que se toma y otra con lo que no.
- **F.** A la competencia conviene estudiarla para diferenciarse de ella.
- **G.** Importante.
- **H.** El documento de referencias incluye la app propia y, para cada referencia externa, «qué tomo» y «qué no tomo».
- **I.** Corrijo a ambos.

### 26 · Composición asimétrica
- **A.** Punto 26. Composición asimétrica.
- **B.** La 4.0 adopta la composición asimétrica recomendada por Gemini.
- **C.** [HECHO] La web actual ya es asimétrica sobre el papel: texto a la izquierda e imagen a la derecha. Como la imagen no existe, queda media pantalla vacía. [CRITERIO] La asimetría solo funciona si los dos lados tienen peso. Además es incompatible con una barra lateral fija (punto 21).
- **D.** Repetir el hueco actual con otro color.
- **E.** ChatGPT debe entregar la retícula con columnas concretas para 390 y 1440 y demostrar el equilibrio de la portada con el material que existe hoy, no con el futuro. Debe decir qué ocupa el lado «pesado» en la versión de lanzamiento.
- **F.** Una composición se juzga por lo que hay en ella el día que se publica.
- **G.** Importante.
- **H.** En la maqueta de lanzamiento a 1440, ninguna zona de más de un tercio del ancho queda sin contenido ni intención.
- **I.** Preciso a Gemini (pidió asimetría sin condiciones) y a ChatGPT.

### 27 · Proporciones de la paleta cromática
- **A.** Punto 27. Proporciones de la paleta cromática.
- **B.** Obsidiana 45 %, marfil piedra 30 %, grafito 15 %, chinola 7 %, hoja 3 %.
- **C.** [HECHO] Los cuatro contrastes declarados son correctos. [HECHO] Grafito sobre obsidiana da 1,23:1: las dos superficies que suman el 60 % apenas se distinguen. [HECHO] Ninguno de los cinco colores coincide con los de la app (bosque `#183E33`, crema `#F7F5F1`, terracota `#B74426`; en oscuro, noche `#10201B`) ni con el terracota y el verde del logo. En justicia: la chinola puede defenderse como eco del bisel dorado del logo, aunque ese dorado es un acabado y no un color de la marca. [CRITERIO] Un 7 % de chinola es mucho para un color reservado a la acción: obliga a usarlo también en decoración. Un 3 % de verde hoja sobre fondos oscuros es invisible.
- **D.** El problema de fondo es anterior a los porcentajes: la 4.0 crea una segunda marca. Quien pase de la web a la app verá otros colores y otras letras.
- **E.** ChatGPT debe: (1) resolver primero con Marcos si la paleta nueva se aplicará también a la app y al logo, y con qué coste; (2) presentar dos láminas en igualdad de condiciones, con el logo real colocado encima y una captura real de la app al lado: A, continuidad (oscuros derivados del verde de la app, crema, acción en la familia terracota); B, la 4.0; (3) en la opción que se elija, definir un borde o un tercer tono que separe las superficies oscuras con 3:1 o más.
- **F.** La paleta de una web que presenta una app empieza en la app.
- **G.** Bloqueante.
- **H.** El logo y una captura real conviven con la paleta sin parecer de otra marca, a juicio de Marcos y de tres personas ajenas. Tabla de contrastes completa, incluidos los pares entre superficies. [PENDIENTE]
- **I.** Corrijo a ambos. Gemini recomendó «grafito y obsidiana» sin mirar la marca existente; ChatGPT lo aceptó.

### 28 · Uso comercial del color chinola
- **A.** Punto 28. Uso comercial del color chinola.
- **B.** La chinola `#EFB64D` identifica la acción comercial principal.
- **C.** [HECHO] Como botón sobre oscuro es excelente: texto obsidiana sobre chinola da 10,37:1. [HECHO] Sobre marfil da 1,66:1, así que en el 30 % claro de la página no puede ser texto, borde ni icono. [HECHO] En la app, la grasa se pinta en dorado (`#E3C25B` en oscuro, `#A87B0C` en claro) y la advertencia en `#FFC078`; la chinola frente al dorado de la grasa da 1,06:1, es decir, el mismo color. [HECHO] El botón principal de la app es terracota, y en oscuro melocotón.
- **D.** En una página que enseña barras de macronutrientes, el color de «comprar» y el de «grasa» serían idénticos. Y el botón principal de la web tendría un color distinto al de la app. En justicia, y con números: la brasa que yo recomiendo da 1,47:1 frente a los carbohidratos de la app en oscuro, y el terracota 1,21:1 frente a los carbohidratos en claro. Cualquier acento cálido choca con un macro. Este argumento, por tanto, no decide entre chinola y terracota; solo obliga a la regla del apartado E. Lo que sí las separa es la continuidad con la app y el logo.
- **E.** ChatGPT debe fijar una regla que valga para el acento que se elija: el color de acción no aparece nunca dentro de una gráfica, y el macro de tono parecido se distingue por posición, etiqueta y forma. Si se mantiene la chinola, debe definir su equivalente oscuro para las zonas claras y calcular su contraste. Debe reducir su presencia a lo que ocupen los botones, sin cuota del 7 %.
- **F.** Si un color significa «actúa», solo puede aparecer donde se actúa.
- **G.** Bloqueante.
- **H.** En cualquier pantalla de la maqueta, todo lo pintado con el color de acción se puede pulsar; ninguna barra de datos lo usa.
- **I.** Corrijo a ChatGPT. Gemini pidió «un acento cálido» sin comprobar los colores de datos de la app.

### 29 · Uso del verde y accesibilidad sin color
- **A.** Punto 29. Uso del verde y accesibilidad sin color.
- **B.** El verde hoja `#2F584A` identifica los recursos gratuitos, junto con etiquetas explícitas.
- **C.** [HECHO] Hoja sobre obsidiana 2,36:1, sobre grafito 1,92:1, y chinola sobre hoja 4,38:1. Solo funciona como fondo de texto marfil (7,29:1). [HECHO] En la app el verde es el color de la marca y el de la proteína. [CRITERIO] ChatGPT hizo bien en añadir etiquetas explícitas; es lo único de este punto que funciona.
- **D.** Un código «verde igual a gratis» que no se ve, que choca con «verde igual a proteína» y que degrada el verde de la marca a un 3 %.
- **E.** ChatGPT debe retirar el significado «verde igual a gratis» y distinguir gratuito de contratable con tres señales que no dependan del color: etiqueta de texto («Incluido en la app» o «Con coach»), forma (contorno frente a relleno) y ubicación (sección La app o sección Planes).
- **F.** WCAG pide no transmitir información solo con color; aquí además el color no alcanza contraste.
- **G.** Bloqueante.
- **H.** La maqueta en escala de grises sigue dejando claro qué es gratuito y qué se contrata.
- **I.** Corrijo a ChatGPT.

### 30 · Idoneidad de Space Grotesk
- **A.** Punto 30. Idoneidad de Space Grotesk.
- **B.** Space Grotesk 700 y 600 para titulares; Inter para todo lo demás. Sustituyen a Source Serif 4 e IBM Plex Sans, que Gemini llamó «académica y corporativa».
- **C.** [HECHO] La app usa IBM Plex Sans para texto y Source Serif 4 para titulares; la web actual también, en 112 640 bytes en total. [CRITERIO] Space Grotesk fue distintiva hacia 2020; desde entonces la han adoptado tantos proyectos de criptomonedas, de inteligencia artificial y plantillas que hoy comunica «empresa tecnológica cualquiera». Inter es la letra más usada en interfaces web: elegirla es renunciar a tener voz propia en el 90 % del texto. [HIPÓTESIS] Space Grotesk solo ofrece pesos de 300 a 700 sin cursiva; conviene verificar en el archivo de la fuente sus cifras tabulares y sus acentos. En cuanto a Gemini: el serif era precisamente lo que separaba a Come Feliz de MacroFactor, Ladder y Linear, que usan sans. Sí acepto que, en peso 400 y sobre verde, quedó sin fuerza.
- **D.** La pareja más genérica posible, y además distinta a la de la app.
- **E.** ChatGPT debe presentar una lámina comparativa con el mismo titular, el mismo párrafo y la misma fila de datos en 390 y 1440 para tres candidatos: (A) las fuentes de la app usadas con más carácter (serif en peso 600 y tamaño óptico alto, o Plex Sans 600 en titulares); (B) Space Grotesk con IBM Plex Sans; (C) la 4.0 tal cual. Inter solo se acepta si demuestra una ventaja concreta sobre Plex Sans. La decisión debe decir si la app cambiará también.
- **F.** La tipografía es el elemento de marca que más se ve; no debe ser distinta en la web y en la app sin un motivo declarado.
- **G.** Bloqueante.
- **H.** Lámina entregada con los tres candidatos; peso total de fuentes de la opción elegida por debajo de 150 KB; cifras tabulares y caracteres á é í ó ú ü ñ ¿ ¡ comprobados en el archivo.
- **I.** Corrijo a ambos: a Gemini por el diagnóstico («académica») y a ChatGPT por la solución.

### 31 · Escala y jerarquía tipográfica
- **A.** Punto 31. Escala y jerarquía tipográfica.
- **B.** Titulares de hasta 112 px en escritorio «con adaptación fluida»; pesos 700, 600, 500 y 400. No hay escala para celular.
- **C.** [HECHO] La web actual define una escala completa de nueve estilos, de 44 a 104 px en el titular principal. [CRITERIO] Un tamaño máximo suelto no es una escala. Con Space Grotesk 700 a 112 px, un titular de tres frases como el lema propuesto ocupa la pantalla entera y deja sin sitio a la pieza 3D. El español necesita en torno a un 20 % más de ancho que el inglés.
- **D.** Titulares que se parten mal a 320 px y jerarquía indefinida entre título, subtítulo y dato.
- **E.** ChatGPT debe entregar la tabla completa de estilos (titular de portada, título de sección, subtítulo, entradilla, cuerpo, nota, etiqueta, cifra, botón) con tamaño mínimo y máximo, interlineado y espaciado entre letras, y comprobarla con el titular más largo en español a 320, 390 y 1440.
- **F.** Una jerarquía son las relaciones entre todos los tamaños.
- **G.** Importante.
- **H.** El titular de portada más largo cabe en un máximo de tres líneas a 320 px sin cortar palabras; el cuerpo no baja de 16 px.
- **I.** Corrijo a ChatGPT.

### 32 · Representación de datos y unidades
- **A.** Punto 32. Representación de datos y unidades.
- **B.** Cifras tabulares en Inter 600–700 (recomendación de Gemini) y barras segmentadas.
- **C.** [CRITERIO] Las cifras tabulares son una buena recomendación. Falta lo demás: unidades, separadores y formato por idioma. [HECHO] Los colores de macronutrientes de la app en oscuro superan 7:1 sobre el fondo noche (proteína 9,78, carbohidratos 8,05, grasa 9,75, agua 7,68).
- **D.** Cifras sin unidad («2,000») o con formatos mezclados entre español e inglés. Y colores de datos inventados para la web, distintos de los de la app.
- **E.** ChatGPT debe escribir una norma de datos de media página: unidad siempre visible (kcal, g, ml, kg, días, semanas), separador de miles y decimales por idioma, redondeo, y uso de los colores de macronutrientes de la app sin crear otros. Cada cifra de la web debe tener una fuente rastreable; si es un ejemplo, lleva el rótulo «Ejemplo».
- **F.** En una marca que dice «cuenta lo que importa», un dato mal escrito desacredita todo lo demás.
- **G.** Importante.
- **H.** Revisión de todas las cifras de la maqueta: unidad presente, formato correcto en cada idioma, fuente anotada.
- **I.** Completo a Gemini y corrijo a ChatGPT.

### 33 · Sistema de iconografía propio
- **A.** Punto 33. Sistema de iconografía propio.
- **B.** La 4.0 no define iconografía; el encargo la pide.
- **C.** [CRITERIO] Es una omisión de los dos. Sin norma, cada bloque acabará con iconos de una biblioteca gratuita, que es una de las causas del aspecto de plantilla.
- **D.** Iconos genéricos de mancuerna, manzana y píldora, que además acercan la marca a «gimnasio» y «farmacia».
- **E.** ChatGPT debe definir un conjunto pequeño (máximo 12) con reglas de construcción: grosor de trazo, terminaciones, retícula y tamaño mínimo, derivadas de la geometría del logo (ver punto 34). Debe listar los iconos necesarios y prohibir los que no lo son. Todo icono con significado lleva texto al lado.
- **F.** Doce iconos propios bien hechos aportan más que cien prestados.
- **G.** Importante.
- **H.** Lámina con los iconos a 24 y 48 px sobre claro y oscuro; todos comparten grosor y terminación; ninguno comunica algo sin su etiqueta.
- **I.** Idea nueva sobre una omisión de ambos.

### IDENTIDAD Y PRODUCCIÓN VISUAL

### 34 · Geometría del concepto Ritmo CF
- **A.** Punto 34. Geometría del concepto Ritmo CF.
- **B.** Tres segmentos con extremos redondeados, cortes diagonales, separaciones y proporciones variables.
- **C.** [CRITERIO] Es una buena intuición con una forma sin origen. Barras redondeadas en segmentos son el recurso de progreso más común en aplicaciones. «Extremos redondeados» y «cortes diagonales» se contradicen si no hay un dibujo que diga dónde va cada uno. Y la propuesta no explica por qué son tres. [HECHO] El logo de Come Feliz termina en un tenedor con dientes paralelos de puntas redondeadas. [HIPÓTESIS] Son tres o cuatro; en los archivos que vi no pude contarlos con seguridad.
- **D.** Una firma que no es reconocible y que no nace de la marca.
- **E.** ChatGPT debe derivar la firma del logo: los dientes del tenedor, contados en el archivo maestro, con su grosor, su separación y sus longitudes relativas tomados del dibujo real. Debe entregar un plano con medidas en unidades relativas, versión mínima a 16 px y zona de respeto. Si descarta esta derivación, debe justificar el origen de la forma alternativa.
- **F.** Una firma visual se reconoce cuando repite algo que la marca ya posee.
- **G.** Importante.
- **H.** Superponer la firma al logo: las proporciones coinciden. A 16 px sigue distinguiéndose de un icono de menú y de un indicador de cobertura.
- **I.** Corrijo a ChatGPT con una idea nueva.

### 35 · Originalidad frente a otras aplicaciones
- **A.** Punto 35. Originalidad frente a otras aplicaciones.
- **B.** La 4.0 confía la originalidad a Ritmo CF y al teléfono de titanio.
- **C.** [CRITERIO] Gemini criticó con razón los anillos por comunes, pero su sustituto, las barras segmentadas, es igual de común. El teléfono de titanio sobre fondo oscuro es la imagen de portada más repetida del sector.
- **D.** Que la 4.0 sea correcta e intercambiable.
- **E.** ChatGPT debe hacer una prueba de sustitución y entregar el resultado: poner el logo de un competidor sobre la maqueta de portada y anotar qué elementos delatarían que no es suya. Si son menos de tres, la dirección no es original todavía. Los tres candidatos naturales son la comida reconocible dentro de la interfaz, la firma derivada del tenedor y la voz del texto.
- **F.** La originalidad se puede comprobar con una prueba así, sin depender de opiniones.
- **G.** Importante.
- **H.** Resultado de la prueba de sustitución por escrito, con al menos tres elementos propios.
- **I.** Corrijo a ambos.

### 36 · Diferencia entre decoración y datos
- **A.** Punto 36. Diferencia entre decoración y datos.
- **B.** La 4.0 reconoce el riesgo: «la decoración nunca debe confundirse con datos reales». No dice cómo.
- **C.** [CRITERIO] La advertencia es correcta y es de lo mejor de la propuesta. Sin regla, no se cumplirá: una forma que unas veces mide gramos y otras adorna un divisor acabará leyéndose siempre como dato o nunca.
- **D.** Un divisor decorativo de tres tramos junto a una barra de macros hace creer que los dos informan.
- **E.** ChatGPT debe escribir la regla y aplicarla: la versión decorativa usa siempre las proporciones fijas del logo, un solo color neutro y nunca lleva números; la versión de datos lleva siempre etiqueta, cifra y unidad, usa los colores de macronutrientes y sus proporciones salen del dato. No pueden aparecer las dos en el mismo bloque.
- **F.** Una misma forma puede tener dos usos si cada uso tiene señales que el otro nunca lleva.
- **G.** Importante.
- **H.** En la maqueta, toda forma segmentada sin cifra tiene las proporciones fijas y es neutra; toda forma con color de macro lleva cifra y unidad.
- **I.** Preciso a ChatGPT: buena advertencia, falta la norma.

### 37 · Riesgo de saturación de la firma visual
- **A.** Punto 37. Riesgo de saturación de la firma visual.
- **B.** Ritmo CF se usaría en macros, series, etapas del reto, progreso, decoración, transiciones y divisores.
- **C.** [CRITERIO] Son siete usos. Un motivo que está en todas partes deja de ser una firma.
- **D.** Saturación, y pérdida del valor del motivo como dato.
- **E.** ChatGPT debe limitar la firma a tres apariciones por pantalla como máximo y a tres funciones: una gráfica de datos, un indicador de sección o de carga, y un cierre de página. Debe retirarla de divisores y transiciones.
- **F.** La escasez es lo que hace reconocible un motivo.
- **G.** De acabado.
- **H.** Contar apariciones en cada pantalla de la maqueta: tres o menos.
- **I.** Corrijo a ChatGPT.

### 38 · Calidad y originalidad del objeto 3D
- **A.** Punto 38. Calidad y originalidad del objeto 3D.
- **B.** Un teléfono 3D de titanio grafito mate, protagonista único.
- **C.** [CRITERIO] Limitarlo a una sola pieza fue un acierto de Gemini que ChatGPT recogió bien. Pero un teléfono de titanio no diferencia a nadie: lo usa cualquier app. Su valor depende por completo de lo que muestre la pantalla. [HECHO] El teléfono de la web actual es un rectángulo de CSS con el logo dentro; ahí Marcos tiene toda la razón. La app no está publicada, así que el objeto protagonista sería el envoltorio de algo que aún no se puede descargar. El encargo prohíbe generar imágenes con costo en esta fase, y un modelo 3D de calidad lo tiene.
- **D.** Invertir el presupuesto visual en el marco y no en el contenido. Y un teléfono de aspecto reconocible de una marca concreta plantea dudas de uso de diseño ajeno.
- **E.** ChatGPT debe redefinir el protagonista como «la pantalla y lo que cuenta», con el dispositivo como soporte neutro y sin rasgos de un fabricante. Debe responder por escrito: qué se ve en la pantalla, de dónde sale, qué se ve si no hay render (versión plana aceptable) y cuánto cuesta producirlo. La versión plana tiene que funcionar por sí sola.
- **F.** Lo memorable de una app es la app.
- **G.** Importante.
- **H.** La portada se entiende igual con el dispositivo dibujado en plano que con el render; el dispositivo no reproduce un modelo comercial identificable.
- **I.** Conservo de Gemini la pieza única; corrijo a ChatGPT en dónde poner el esfuerzo.

### 39 · Contenido de la interfaz elevada
- **A.** Punto 39. Contenido de la interfaz elevada.
- **B.** «Una sola capa elevada de interfaz» sobre el teléfono, con Ritmo CF integrado. No se define su contenido.
- **C.** [CRITERIO] Una sola capa es la restricción correcta (Gemini). Falta decidir qué contiene, y es la decisión más importante de toda la portada porque será lo primero que se lea.
- **D.** Que se llene con una tarjeta genérica de calorías con cifras inventadas.
- **E.** ChatGPT debe especificar el contenido exacto de esa capa con datos reales de la base de la app: recomiendo una fila del diario con un alimento dominicano reconocible, su porción y sus macronutrientes, con el identificador de la entrada usada (por ejemplo, `do-mangu`). Máximo cuatro datos y texto de 14 px o más a 390 px. Debe indicar si es captura real o vista ilustrativa.
- **F.** Esa capa es la demostración del producto en un golpe de vista.
- **G.** Bloqueante.
- **H.** Cada cifra de la capa coincide con la base de datos de la app; se lee a 390 px sin ampliar.
- **I.** Completo a ambos.

### 40 · Materiales, iluminación y sombras
- **A.** Punto 40. Materiales, iluminación y sombras.
- **B.** Titanio grafito mate, luz lateral de estudio, sombras de contacto, reflejos controlados, profundidad ambiental.
- **C.** [CRITERIO] Es una descripción profesional y coherente. Su problema es de contexto: un objeto grafito sobre fondo obsidiana tiene muy poco contraste de silueta. [HECHO] Grafito sobre obsidiana da 1,23:1.
- **D.** Que el objeto protagonista se pierda en el fondo y la portada vuelva a verse plana, sobre todo en pantallas de gama media con poco brillo.
- **E.** ChatGPT debe añadir a la especificación: luz de contorno que separe la silueta del fondo, contraste mínimo de 3:1 entre el borde iluminado del dispositivo y el fondo, y una prueba de la imagen con el brillo de pantalla al 30 %. Debe fijar la dirección de la luz una sola vez para toda la web.
- **F.** En escenas oscuras la silueta depende de la luz de contorno.
- **G.** De acabado.
- **H.** Medición del contraste de borde en la imagen final; vista de la portada con brillo reducido. [PENDIENTE]
- **I.** Preciso a ChatGPT.

### 41 · Transparencias y legibilidad
- **A.** Punto 41. Transparencias y legibilidad.
- **B.** La 4.0 pide evitar el exceso de transparencias. Declara: «colores sólidos; falta probar la implementación».
- **C.** [HECHO] Los contrastes declarados solo valen para colores sólidos. La web actual usa una barra translúcida con desenfoque y la vuelve sólida sobre video y sobre la pieza fijada. [CRITERIO] Una capa elevada semitransparente sobre un render con reflejos tendrá un contraste variable que nadie puede garantizar con una cifra.
- **D.** Texto ilegible sobre zonas claras del render, y coste de rendimiento del desenfoque en Android de gama media.
- **E.** ChatGPT debe establecer que todo texto va sobre fondo opaco, o sobre un velo cuyo contraste se calcule en el peor caso (sobre blanco y sobre el color más claro de la imagen). La capa elevada de la portada debe ser opaca. Desenfoque de fondo solo en la barra de navegación, con versión sólida de reserva.
- **F.** El contraste solo se puede calcular, y por tanto garantizar, sobre fondos opacos.
- **G.** Importante.
- **H.** Para cada texto sobre imagen, contraste en el peor caso de 4,5:1 o más, con el cálculo anotado.
- **I.** Preciso a ChatGPT, que ya lo señaló como pendiente.

### 42 · Dirección fotográfica y alternativas
- **A.** Punto 42. Dirección fotográfica y alternativas.
- **B.** Fotografía futura: adultos reales autorizados, diversidad, estilo deportivo cinematográfico, luz de estudio.
- **C.** [CRITERIO] La descripción es correcta y honesta al decir que no existe. Tiene dos huecos: no define qué se ve hasta que haya rodaje, y «deportiva cinematográfica con luz de estudio» es el estilo de cualquier marca de gimnasio. Tampoco incluye la comida, que es la mitad del producto.
- **D.** Lanzar sin fotos y quedar otra vez seco, o tapar el hueco con imágenes de banco o generadas, que están prohibidas.
- **E.** ChatGPT debe entregar dos juegos: (1) «lanzamiento sin fotos», resuelto con interfaz real, tipografía y la firma; (2) «con rodaje», con una lista mínima de tomas en orden de prioridad. Recomiendo que la primera toma sea un plato dominicano real junto al teléfono con el diario, y la segunda un retrato real de Marcos. Debe añadir condiciones: cesión de imagen firmada, sin retoque corporal, sin antes y después.
- **F.** Un sistema visual tiene que funcionar el día uno con lo que hay.
- **G.** Importante.
- **H.** La maqueta de lanzamiento no contiene ninguna fotografía de persona y aun así cumple la prueba de los tres segundos del punto 43.
- **I.** Corrijo a ChatGPT. Mi plano anterior cometió el mismo error de depender de fotos que no existían.

### EXPERIENCIA Y CALIDAD TÉCNICA

### 43 · Comprensión del producto en tres segundos
- **A.** Punto 43. Comprensión del producto en tres segundos.
- **B.** Portada 4.0: lema en tres frases, teléfono 3D, «Ver planes» y aviso de disponibilidad.
- **C.** [HECHO] La portada actual tiene titular, una línea que explica («Registra calorías y macros con comida dominicana. Lleva tu diario y tus rutinas.») y un botón, pero no menciona al coach y no muestra nada. [CRITERIO] La 4.0 muestra algo (mejor) pero su lema explica menos que la línea actual.
- **D.** Que en tres segundos el visitante vea un teléfono bonito y no sepa qué ofrece la marca ni que la app aún no está disponible.
- **E.** ChatGPT debe ordenar la primera pantalla con cuatro elementos y nada más: descriptor de categoría, titular, imagen de la app con comida real y botón principal. El estado («en pruebas») debe ser visible sin desplazarse. Debe verificar que a 390 × 844 caben el titular, la línea de apoyo y el botón sin desplazarse.
- **F.** En la primera pantalla, la claridad pesa más que el impacto.
- **G.** Bloqueante.
- **H.** Prueba de tres segundos con cinco personas: qué es, para quién y qué puedo hacer ahora. Cuatro de cinco aciertan las dos primeras. [PENDIENTE]
- **I.** Corrijo a ChatGPT.

### 44 · Adaptación a 320 y 390 píxeles
- **A.** Punto 44. Adaptación a 320 y 390 píxeles.
- **B.** La 4.0 habla de «adaptación fluida a celulares» y de un render estático ligero. No da medidas.
- **C.** [HECHO] Las pruebas de la web actual cubren 360, 390, 768, 1120 y 1440 px; a 320 no se ha probado nada. [CRITERIO] La 4.0 está pensada desde el escritorio: titulares de 112 px, barra lateral, escena 3D. El público de una app dominicana entrará sobre todo desde un celular Android.
- **D.** Una dirección que luce a 1440 y se rompe en el dispositivo real del cliente.
- **E.** ChatGPT debe diseñar primero a 390 y comprobar a 320, y entregar la portada y Planes en esos dos anchos antes que en escritorio. Debe indicar el tamaño del titular, el recorte de la imagen protagonista y el orden de los elementos en cada ancho.
- **F.** El ancho más estrecho es donde se ve si la jerarquía es real.
- **G.** Bloqueante.
- **H.** Maquetas a 320 y 390 sin desplazamiento horizontal, sin texto por debajo de 14 px y con el botón principal visible en la primera pantalla.
- **I.** Corrijo a ChatGPT y completo las pruebas existentes.

### 45 · Áreas táctiles mínimas de 48 píxeles
- **A.** Punto 45. Áreas táctiles mínimas de 48 píxeles.
- **B.** La 4.0 no lo menciona; el encargo lo exige.
- **C.** [HECHO] Según `ESTADO.md`, la web actual pasó la prueba a 360 px con cero elementos por debajo de 48 × 48, con el menú abierto y cerrado. No repetí la prueba. [CRITERIO] Está bien resuelto hoy y es fácil de perder en un rediseño con conmutador de idioma, selector de duración y navegación compacta.
- **D.** Conmutador ES/EN y pestañas de navegación demasiado pequeños o demasiado juntos.
- **E.** ChatGPT debe dibujar en las maquetas la zona táctil de cada control (48 × 48 como mínimo y 8 px de separación), en especial el conmutador de idioma, el selector de semanas, las preguntas y los enlaces del pie.
- **F.** Cuesta poco cumplirlo y se nota mucho cuando falla.
- **G.** Importante.
- **H.** Capa de anotación sobre la maqueta a 320 con todas las zonas táctiles; ninguna por debajo de 48 × 48 ni solapada.
- **I.** Conservo lo existente y lo exijo a ChatGPT.

### 46 · Navegación por teclado y foco visible
- **A.** Punto 46. Navegación por teclado y foco visible.
- **B.** La 4.0 no define el foco.
- **C.** [HECHO] La web actual tiene enlace «Saltar al contenido» y un anillo de foco de 2 px; las pruebas comprueban que el contorno existe. [CRITERIO] En la paleta 4.0 hay un problema concreto: el foco necesita un color que contraste 3:1 con el fondo y con el propio control. La chinola sirve sobre oscuro (10,37:1) pero no sobre marfil (1,66:1) ni como anillo de un botón chinola.
- **D.** Foco invisible en las zonas claras o sobre el botón principal.
- **E.** ChatGPT debe definir el estilo de foco para cada fondo de la paleta que se elija, con su contraste calculado, y el orden de tabulación de la cabecera: saltar al contenido, logo, secciones, idioma, botón principal. Si hubiera menú a pantalla completa, el foco queda dentro mientras esté abierto.
- **F.** El foco es un estado más del sistema visual y se diseña con él.
- **G.** Importante.
- **H.** Lámina de estados (reposo, sobre, foco, pulsado, desactivado) para botón, enlace y campo en cada fondo, con el contraste del anillo de 3:1 o más.
- **I.** Corrijo a ChatGPT (omisión).

### 47 · Accesibilidad de gráficas y contenido 3D
- **A.** Punto 47. Accesibilidad de gráficas y contenido 3D.
- **B.** La 4.0 no lo trata.
- **C.** [HECHO] En la web actual, el teléfono está marcado como decorativo y el contenido vive en texto al lado. [CRITERIO] Es el planteamiento correcto y debe mantenerse: la pieza 3D y las gráficas no pueden ser la única vía de ninguna información.
- **D.** Datos que solo existen dentro de una imagen o un lienzo, inaccesibles para lectores de pantalla y para quien no carga imágenes.
- **E.** ChatGPT debe escribir, para la pieza protagonista y para cada gráfica, su equivalente en texto: una frase que diga lo mismo («Mangú, 1 taza: X kcal; proteína X g…», con los valores reales). Debe decidir qué es decorativo y qué informativo. Las gráficas de macronutrientes se distinguen también por etiqueta y orden.
- **F.** Si la información está también en texto, la imagen puede fallar sin que se pierda nada.
- **G.** Importante.
- **H.** Leyendo solo el texto de la maqueta, sin imágenes, se obtiene la misma información.
- **I.** Conservo lo existente; corrijo a ambos por omisión.

### 48 · Movimiento reducido y animaciones
- **A.** Punto 48. Movimiento reducido y animaciones.
- **B.** «Movimiento sutil de perspectiva», microinteracciones, transiciones entre secciones y movimiento reducido por accesibilidad.
- **C.** [HECHO] En `app.js`, la pieza fijada solo se activa sin movimiento reducido y sin ahorro de datos. La regla de animar solo transformación y opacidad está en el plano; no comprobé que el código la cumpla en todos los casos. [CRITERIO] «Sutil» y «cuidadas» no se pueden verificar. Las transiciones entre vistas son el tipo de efecto «sin función clara» que el propio encargo rechaza.
- **D.** Movimiento que retrasa la lectura, marea o consume batería, y que nadie puede aceptar o rechazar porque no tiene medida.
- **E.** ChatGPT debe entregar una tabla de movimiento con un máximo de cuatro comportamientos, cada uno con su función, duración y curva, y su versión con movimiento reducido. La perspectiva del dispositivo debe limitarse (por ejemplo, a 6 grados), no depender del giroscopio y no ser necesaria para entender nada. Sin transiciones de página completas.
- **F.** Una animación se justifica por lo que ayuda a entender.
- **G.** Importante.
- **H.** Cada animación de la tabla tiene una función escrita; con movimiento reducido activado, la página es estática y completa.
- **I.** Corrijo a ChatGPT; conservo las reglas existentes.

### 49 · Rendimiento en Android y conexiones lentas
- **A.** Punto 49. Rendimiento en Android y conexiones lentas.
- **B.** En celulares, render estático sin WebGL obligatorio. No hay presupuesto de peso.
- **C.** [HECHO] La web actual pesa poco: 22 KB de HTML, 25 KB de estilos, 18 KB de código y 113 KB de fuentes. Según `ESTADO.md`, funciona sin JavaScript; no lo volví a probar. [CRITERIO] Gemini acertó al advertir del riesgo móvil y ChatGPT al quitar WebGL en celulares. Falta lo esencial: cifras. Un render fotorrealista con fondo oscuro y degradados suaves es difícil de comprimir sin bandas visibles.
- **D.** Que la imagen protagonista pese más que el resto de la página junta y retrase la primera vista en una red 3G o 4G lenta.
- **E.** ChatGPT debe fijar el presupuesto antes de producir: imagen protagonista en celular de 120 KB como máximo, página inicial por debajo de 1,2 MB, fuentes por debajo de 150 KB, elemento principal visible en menos de 2,5 s con 4G lento y desplazamiento de diseño por debajo de 0,05. Recomiendo descartar WebGL también en escritorio en esta etapa: un render fijo con un leve desplazamiento da el mismo efecto.
- **F.** El rendimiento se decide en la dirección de arte, al elegir qué imagen será la protagonista.
- **G.** Bloqueante.
- **H.** Medición en un Android de gama media real con red limitada. [PENDIENTE] Hasta entonces, la dirección declara los pesos objetivo y la versión de reserva.
- **I.** Coincido con Gemini en el riesgo; corrijo a ambos por no cuantificarlo.

### 50 · Criterios finales de calidad internacional
- **A.** Punto 50. Criterios finales de calidad internacional.
- **B.** El encargo fija como referencia una calidad de US$3,000 a US$5,000 en diseño. La 4.0 no define cómo se medirá.
- **C.** [CRITERIO] Esa calidad no la da el estilo. La da la coherencia del sistema: que cada decisión tenga una razón, que todos los estados estén diseñados (incluido el de «todavía no hay datos») y que el contenido sea verdadero. La 4.0 describe un estilo y no un sistema.
- **D.** Aprobar por gusto ante una imagen atractiva y descubrir los huecos al construir.
- **E.** ChatGPT debe cerrar la Fase 1 con un documento de sistema que incluya: paleta con funciones y contrastes, tipografía con escala completa, firma con plano, iconos, norma de datos, tabla de movimiento, estados de cada componente, juego «de lanzamiento» y juego «con datos confirmados», y la lista de datos que faltan de Marcos. Debe incluir una tabla de trazabilidad de cada cifra y cada afirmación.
- **F.** Lo que distingue a una agencia es que entrega un sistema completo y comprobable.
- **G.** Importante.
- **H.** Lista de aceptación de la sección «Instrucciones para ChatGPT» de este documento, cumplida punto por punto.
- **I.** Idea nueva que ordena lo anterior.

---

## PARTE II · Las 15 entregas finales

### Entrega 1 · Dictamen ejecutivo independiente

La propuesta 4.0 acierta en el método y falla en la identidad.

**Acierta** al reducir las referencias, limitar el 3D a una sola pieza, declarar una jerarquía comercial, advertir que la decoración no debe confundirse con datos, renunciar a WebGL en celulares y mantener todas las restricciones de honestidad.

**Falla** en cuatro cosas:

1. **Diagnostica mal la causa de la sequedad.** La web anterior se ve seca sobre todo porque no enseña nada: la portada no tiene imagen, el teléfono muestra el logo en lugar de la app y los planes no dicen qué incluyen [HECHO, leído en el código y visto en capturas]. La 4.0 responde cambiando la paleta y la letra. Sin capturas reales, sin fotos y sin el contenido de los planes, dará el mismo resultado en negro.
2. **Crea una segunda marca.** Obsidiana, chinola, Space Grotesk e Inter no coinciden con nada de la aplicación ni del logo [HECHO]. Nadie ha decidido si la app cambiará también.
3. **Sustituye un genérico por otro.** Fondo casi negro, sans geométrica, acento cálido y teléfono de titanio es el uniforme actual del sector [CRITERIO].
4. **Deja la conversión sin destino.** «Ver planes» es el botón principal, pero con las restricciones del prototipo ningún plan tiene un siguiente paso definido.

Además, el código «verde igual a gratis» no funciona con los números en la mano: no alcanza 3:1 sobre los fondos oscuros. La chinola coincide con el color de la grasa en la app; mi alternativa en terracota tiene el mismo roce con los carbohidratos, así que eso se resuelve con una regla de uso y no eligiendo color.

Mi recomendación: no aprobar la 4.0 como está, y encargar a ChatGPT una versión 4.1 que cumpla las instrucciones del final de este documento. No hace falta empezar de cero.

### Entrega 2 · Las cinco decisiones más urgentes

1. **Un solo sistema de marca.** Marcos decide si la web hereda los colores y las fuentes de la app y del logo (lo que recomiendo, con más intensidad) o si la app y el logo cambiarán a la nueva dirección. Sin esta decisión no se puede aprobar ninguna paleta ni tipografía.
2. **Qué hace el visitante interesado en un plan.** Definir la acción final real de «Ver planes» y del aviso de disponibilidad: correo redactado, lista de interés con consentimiento o texto de «próximamente».
3. **Qué incluye cada plan.** Dato de Marcos. Sin él, los cinco servicios seguirán siendo tarjetas iguales con cualquier diseño.
4. **Qué muestra la pantalla protagonista.** Captura real de la app en QA o vista ilustrativa rotulada, con comida dominicana y cifras de la base de datos.
5. **Diseñar primero la versión de lanzamiento.** La que no tiene fotos, precios ni tiendas tiene que verse terminada a 390 px. Es la que se va a publicar.

### Entrega 3 · Principales errores de ChatGPT

1. Tratar un problema de contenido como un problema de estilo.
2. Proponer paleta y tipografía sin compararlas con la app y el logo existentes.
3. Calcular solo los contrastes favorables. Omitió hoja sobre obsidiana (2,36), hoja sobre grafito (1,92), grafito sobre obsidiana (1,23) y chinola sobre marfil (1,66).
4. Asignar a la chinola el significado «acción» sin comprobar los colores de datos de la app ni fijar una regla que impida confundirlos (la chinola y la grasa dan 1,06:1).
5. Dar al verde el significado «gratis» con un 3 % de presencia y sin contraste, cuando en la app el verde es la marca y la proteína.
6. Elegir Inter y Space Grotesk, la pareja más repetida, para una marca que pide personalidad.
7. Describir la firma Ritmo CF sin origen en el logo, sin plano y con siete usos.
8. Proponer navegación lateral y vistas con `#` sin justificarlas con contenido.
9. No definir el destino de la conversión ni el mecanismo del aviso de disponibilidad.
10. No diseñar la versión sin fotografías, que es la única que puede existir hoy.
11. Un lema en forma de tríada, que explica menos que la línea actual y omite al coach.
12. Aceptar casi todo el dictamen de Gemini sin contrastarlo con el producto.

### Entrega 4 · Principales errores de Gemini

1. Auditar el estilo sin mirar la marca existente: recomendó «grafito y obsidiana» y «tipografía tecnológica» para una app que ya tiene paleta, fuentes y logo.
2. Llamar «académica y corporativa» a la pareja tipográfica que distinguía a la marca del sector. El problema estaba en cómo se usaba el serif.
3. Recomendar como referencias a dos competidoras directas y a Linear. Eso empuja hacia el aspecto común que el propietario rechaza.
4. Criticar los anillos por comunes y proponer barras segmentadas, que lo son igual.
5. Advertir del rendimiento móvil sin dar un solo número.
6. Pedir «un acento dominicano cálido» y dejar la identidad dominicana reducida a un tono.
7. Pedir «diferenciación comercial» sin señalar que no existe un siguiente paso para comprar.
8. No comprobar ningún contraste.

Aciertos de Gemini que mantengo: reducir referencias, una sola pieza 3D, una sola capa elevada, cifras tabulares, jerarquía comercial y la separación entre gratuito y acompañamiento.

### Entrega 5 · Decisiones que conservaría

**De la 4.0:**
- Tres referencias como máximo.
- Una única pieza protagonista y una única capa de interfaz elevada.
- «Ver planes» como acción principal.
- La regla «la decoración no se confunde con datos».
- Sin WebGL obligatorio en celulares.
- Cifras tabulares.
- Etiquetas de texto explícitas para lo gratuito.
- Todas las restricciones comerciales y de honestidad.
- La idea de una firma visual propia (cambiando su forma y su origen).
- Más contraste y más dramatismo que en la web anterior. Marcos tiene razón en pedirlo.

**De la web existente** [HECHO, leído en el código]:
- El titular «Come lo tuyo. Cuenta lo que importa.»
- El archivo único de datos con interruptores, que impide publicar precios, teléfonos o casos sin confirmar.
- El funcionamiento sin JavaScript y el peso reducido.
- El aviso de la Guía de alimentación y el pie legal.
- El cargo exacto de Marcos.
- El estado vacío honesto de «Historias».
- Las zonas táctiles de 48 px y el foco visible.

### Entrega 6 · Decisiones que eliminaría

**De la 4.0:**
- La navegación lateral en escritorio.
- Las vistas resueltas con `#` si ocultan contenido.
- El código «verde igual a gratis».
- La cuota del 7 % de chinola.
- Inter.
- Space Grotesk a 112 px como única propuesta de titular.
- El teléfono de titanio como idea central.
- Los siete usos de Ritmo CF y sus «cortes diagonales».
- El lema en tríada.
- Las transiciones entre secciones.
- El botón «avisar disponibilidad» sin mecanismo.
- MacroFactor y Ladder como modelos a seguir.

**De la web existente (mi plano):**
- La portada sin imagen.
- El teléfono con el logo en lugar de la app.
- Los cinco «Consultar precio» seguidos.
- La sección de áreas de cuatro pantallas de alto con tan poco contenido.
- El cierre «Tu plato, tu plan, tu ritmo».
- La etiqueta «WhatsApp o correo» del formulario.
- El conmutador de idioma solo en el pie.
- Las preguntas frecuentes sin las preguntas de compra.

### Entrega 7 · Paleta: criterios y recomendación

No entrego una paleta cerrada: la decisión 1 de la entrega 2 va antes. Estos son los criterios que debe cumplir la que presente ChatGPT, y mi recomendación.

**Criterios obligatorios:**
1. El logo real y una captura real de la app conviven con la paleta sin parecer de otra marca.
2. Texto con contraste de 4,5:1 o más; componentes, bordes y foco con 3:1 o más; tabla completa, incluidos los pares entre superficies.
3. Un solo color de acción, que solo aparece en elementos que se pueden pulsar.
4. Ningún significado transmitido solo con color.
5. Los colores de macronutrientes son los de la app y solo aparecen en datos.
6. Seis a ocho colores de marca como máximo, cada uno con una función escrita.

**Recomendación (opción A, continuidad intensificada).** Todos los valores son de la app, salvo la brasa, que es de la web actual. Contrastes calculados hoy [HECHO]:

| Función | HEX | Origen | Contraste |
|---|---|---|---|
| Fondo oscuro principal | `#10201B` | Fondo oscuro de la app | — |
| Superficie oscura | `#192C25` | Tarjeta oscura de la app | 1,15 sobre el fondo: necesita borde |
| Borde sobre oscuro | `#63776A` | Borde editorial de la app | 3,52 sobre fondo; 3,06 sobre superficie |
| Texto principal sobre oscuro; fondo claro | `#F7F5F1` | Crema de la app | 15,50 sobre fondo; 13,50 sobre superficie |
| Texto secundario sobre oscuro | `#BACCC1` | App | 10,04 / 8,75 |
| Acción sobre oscuro (relleno con texto oscuro) | `#E2734F` | Brasa, web actual | Texto `#10201B` encima: 5,46. Sobre superficie: 4,76 |
| Acción sobre claro (relleno con texto crema) | `#B74426` | Terracota de la app y del logo | 4,99 |
| Texto sobre claro | `#183E33` | Bosque de la app | 10,86 |
| Texto secundario sobre claro | `#4F5F57` | Musgo de la app | 6,21 |
| Apoyo no comercial sobre oscuro | `#A9D6C1` | Menta de la app | 10,51 / 9,15 |
| Datos: proteína, carbohidratos, grasa, agua | `#92D3B0`, `#F0A07A`, `#E3C25B`, `#8CB4D0` | App, modo oscuro | 9,78 / 8,05 / 9,75 / 7,68 |

Con esta opción la página puede ser tan oscura y contrastada como la 4.0 (el fondo `#10201B` es casi negro) sin dejar de ser Come Feliz. Limitaciones que deben conocerse:
- La brasa no sirve como texto sobre claro (2,84) y el terracota no sirve como texto sobre oscuro (3,11).
- La brasa casi coincide con el color de los carbohidratos (1,47) y el terracota también (1,21). Es el mismo defecto que señalo en la chinola con la grasa, y se resuelve igual: el color de acción nunca entra en una gráfica.
- La app no es todavía una referencia estable: su modo claro y su modo oscuro difieren, según el registro de Marcos del 8-dic.

La ventaja real de la opción A es una sola: la continuidad con la app y con el terracota y el verde del logo.

**Si Marcos elige la opción B (obsidiana y chinola),** las condiciones son:
- Declarar que la app y el logo cambiarán, o aceptar por escrito que serán distintos.
- Añadir un borde con 3:1 entre obsidiana y grafito.
- Retirar el verde hoja como código.
- Definir un tono oscuro de la chinola para las zonas claras.
- Cambiar el color de la grasa en los datos, o no mostrar barras de macros junto a botones.
- Limitar la chinola a los botones.

**Sobre los porcentajes.** Recomiendo cambiarlos por una regla de uso: fondos y texto ocupan casi todo, el color de acción solo los botones, los colores de datos solo las gráficas.

### Entrega 8 · Pareja tipográfica: criterios y recomendación

**Criterios obligatorios:**
1. La misma familia de texto en la web y en la app, salvo decisión expresa de cambiar las dos.
2. Cifras tabulares y juego completo de caracteres en español, comprobados en el archivo de la fuente.
3. Licencia que permita recortar y alojar la fuente.
4. Peso total por debajo de 150 KB con subconjunto latino.
5. Escala completa probada a 320, 390 y 1440 con el titular más largo en español.
6. El titular debe tener carácter reconocible.

**Recomendación.** Conservar IBM Plex Sans para texto, interfaz y datos: es la fuente de la app y ya está recortada en la web con cifras tabulares [HECHO, según `PROCEDENCIA.md`]. Para los titulares, que ChatGPT compare en una misma lámina:
- **(A)** Source Serif 4 con más peso (600) y tamaño óptico alto, más grande y más apretada que hoy.
- **(B)** Space Grotesk 700 con Plex Sans.
- **(C)** Plex Sans 600 sola.

Mi preferencia es (A): es lo que separa a Come Feliz del sector y mantiene la continuidad con la app. Reconozco que su uso actual, en peso 400, quedó débil. Si Marcos prefiere un titular sin serif, (B) es aceptable con dos condiciones: que el texto siga en Plex Sans y que se decida si la app adoptará también el nuevo titular.

Inter queda descartada salvo que se demuestre una ventaja concreta sobre Plex Sans.

### Entrega 9 · Identidad visual propia: criterios y recomendación

**Criterios:**
- La firma nace de algo que la marca ya posee.
- Se reconoce a 16 px y en un solo color.
- Tiene plano con medidas.
- Tiene una versión decorativa y otra de datos, con señales que no se mezclan.
- Tiene un límite de apariciones.
- Supera la prueba de sustitución del punto 35.

**Recomendación.** Derivar la firma de los dientes del tenedor del logo: trazos paralelos de extremos redondeados con el número y las proporciones reales del dibujo maestro (no pude confirmar si son tres o cuatro). Conserva lo bueno de Ritmo CF, que son tramos que pueden leerse como barras de datos, y añade un origen propio: comer está en el tenedor y medir en las barras. Si son cuatro, la firma no coincide con los tres macronutrientes, y eso no es un problema: la versión de datos usa los tramos que pida el dato.

**Riesgo que ChatGPT debe comprobar.** A tamaño pequeño, unas barras paralelas pueden confundirse con un icono de menú o de cobertura. Si no supera esa prueba, debe proponer otra derivación del logo, como el arco de la C.

**Los otros dos pilares de la identidad** no son gráficos:
- La comida reconocible dentro de la interfaz.
- La voz del texto: directa, sin promesas, con vocabulario dominicano en los alimentos.

El nombre «Ritmo CF» puede mantenerse como nombre interno.

### Entrega 10 · Propuesta tridimensional: criterios y recomendación

**Criterios:**
- El protagonista es el contenido de la pantalla. El dispositivo es un soporte neutro sin rasgos de un fabricante.
- La pantalla es una captura real o una vista ilustrativa rotulada, con datos de la base de la app.
- Una sola capa elevada, opaca, con cuatro datos como máximo.
- La portada funciona igual con el dispositivo dibujado en plano.
- Silueta separada del fondo con 3:1 en el borde iluminado.
- Imagen de 120 KB como máximo en celular.
- Sin WebGL en esta etapa.
- Movimiento de perspectiva limitado y prescindible.
- Texto equivalente para lectores de pantalla.

**Recomendación.** Una escena de un solo objeto: el dispositivo con el diario del día y, elevada, una fila del diario con un alimento dominicano y sus macronutrientes representados con la firma en versión de datos. Así la pieza enseña el producto, el origen y la firma al mismo tiempo.

Primero la versión plana, que no cuesta nada y sirve para el lanzamiento. El render 3D sería una mejora posterior, cuando Marcos autorice el gasto.

**Qué no hacer:** titanio como concepto, reflejos que crucen la pantalla, comida flotante, varios dispositivos, y pantallas inventadas sin rótulo.

### Entrega 11 · Identidad verbal: recomendación

**Voz.** Frases cortas, de tú, sin promesas ni superlativos. Alimentos con su nombre dominicano, y neutro donde haga falta para que se entienda fuera del país.

**Titular.** Recomiendo conservar «Come lo tuyo. Cuenta lo que importa.» (en inglés, «Eat your way. Count what matters.») como candidato principal, porque juega con el nombre y nadie más puede usarlo. Tiene dos debilidades. No menciona el entrenamiento ni al coach, y eso lo corrige el descriptor. Y el juego con el nombre solo existe en español: en inglés, «Eat your way» es correcto pero ya no es exclusivo de la marca (punto 05). ChatGPT debe buscar para el inglés un titular que se sostenga solo.

**Descriptor fijo.** Uno junto al logo, que nombre la categoría y el acompañamiento. ChatGPT debe pulirlo a partir de: «App de nutrición y entrenamiento, con planes opcionales con coach» / «Nutrition and training app, with optional coaching plans».

**Lema de la 4.0.** «Tu comida. Tu entrenamiento. Tus números.» puede sobrevivir como línea de apoyo o como rótulo de las tres áreas, no como lema.

**Vocabulario prohibido.** Garantizado, quema, detox, cura, transforma tu cuerpo, pierde X en Y, dieta, tratamiento, nutricionista (referido a Marcos), «clientes reales» sobre material generado.

**Vocabulario fijo.**
- «Coach de fitness y de transformación».
- «Orientación general, no clínica».
- «Los resultados son individuales».
- «En pruebas. Todavía no está en las tiendas».
- «Vista ilustrativa» y «Ejemplo», donde correspondan.

**Nombre en inglés.** No se traduce; se acompaña siempre del descriptor.

### Entrega 12 · Versión consolidada de la Fase 1 (sustituye a la 4.0 como encargo)

Este texto es autónomo. Es el marco que ChatGPT debe desarrollar en una versión 4.1. No es un diseño terminado.

**1. Qué es.** Come Feliz es una aplicación de nutrición y entrenamiento, de origen dominicano, con planes opcionales con coach. La web la presenta y dirige hacia los planes. No es restaurante, tienda, farmacia ni recetario.

**2. Hechos que la dirección debe respetar.**
- Cuatro áreas: Comida, Ejercicio, Suplementos, y Retos y servicios con coach.
- 188 alimentos latinos y dominicanos, más de 160 ejercicios y 512 fichas de suplementos.
- Reto de 21 días.
- Marcos Feliz es Coach de fitness y de transformación; no es médico ni nutricionista.
- La app está en pruebas y no está en tiendas.
- El chat y la compra dentro de la app están apagados.
- Los videos de ejercicios son generados y solo pueden verse dentro de la pantalla del teléfono, rotulados.
- No hay precios, ni WhatsApp, ni testimonios, ni fotos de clientes, ni promesas de resultados.

**3. Idea rectora.** La web convence enseñando el producto con contenido verdadero: comida que el visitante reconoce, medida con claridad, y un coach con nombre. El estilo está al servicio de eso.

**4. Sistema de marca.** Uno solo para la web y la app.
- Decisión previa de Marcos: continuidad con la app (recomendada) o cambio de ambas.
- En continuidad: fondos oscuros derivados del verde de la app, crema, acción en la familia terracota, colores de datos de la app. Más contraste y más superficie oscura que en la web anterior.

**5. Color.**
- Un color de acción, solo en lo que se puede pulsar.
- Gratuito y contratable se distinguen con etiqueta, forma y ubicación.
- Tabla de contrastes completa.
- Sin cuotas porcentuales.

**6. Tipografía.**
- Texto, interfaz y datos en IBM Plex Sans con cifras tabulares.
- Titular elegido en una lámina comparativa de tres candidatos.
- Escala completa de nueve estilos, probada a 320, 390 y 1440.

**7. Firma visual.**
- Derivada del logo (propuesta: los dientes del tenedor, contados en el archivo maestro), con plano.
- Versión decorativa de proporciones fijas y versión de datos con etiqueta y unidad.
- Tres apariciones por pantalla como máximo.

**8. Pieza protagonista.**
- Una sola: el dispositivo neutro con el diario real y una capa elevada opaca con un alimento dominicano y sus macronutrientes verdaderos.
- Versión plana obligatoria; render opcional y posterior.
- Sin WebGL.

**9. Fotografía.**
- Juego de lanzamiento sin personas.
- Juego con rodaje según una lista priorizada (primero plato real con el diario, después retrato real de Marcos).
- Nada generado ni de banco.

**10. Arquitectura.**
- Página única, o direcciones reales por sección.
- Una barra superior para todos los anchos, con logo, secciones, idioma y «Ver planes». Sin barra lateral.
- Orden: portada; qué es y sus cuatro áreas; por tu cuenta o con coach; planes; reto de 21 días; disponibilidad; preguntas; pie.
- El idioma se cambia en la cabecera y conserva la sección.

**11. Conversión.**
- Acción principal «Ver planes».
- Cada plan termina en una acción real, definida y nombrada según lo que hace.
- Estado de la app dicho con palabras exactas.
- El aviso de disponibilidad solo existe si hay un mecanismo real.

**12. Servicios.**
- Plan con coach destacado y con el coach identificado.
- Plan glúteos descrito por su método, sin imágenes de cuerpos.
- «Solo rutina» diferenciado de las rutinas gratuitas con una frase.
- Guía de alimentación con su aviso no clínico dentro del bloque.
- Reto dibujado como 21 días.
- Lo que incluye cada servicio lo entrega Marcos; sin ese dato no se redacta.

**13. Voz.** Titular «Come lo tuyo. Cuenta lo que importa.» o uno que lo supere con los cuatro criterios del punto 03; descriptor fijo; vocabulario prohibido y fijo de la entrega 11; inglés escrito como texto propio.

**14. Calidad.**
- Diseño primero a 390 y comprobado a 320.
- Zonas táctiles de 48 px.
- Foco definido para cada fondo.
- Equivalente en texto de toda gráfica.
- Tabla de movimiento con cuatro comportamientos como máximo y su versión reducida.
- Presupuesto: imagen principal de 120 KB como máximo, página inicial por debajo de 1,2 MB, fuentes por debajo de 150 KB.
- Trazabilidad de cada cifra.

**15. Entregables de la Fase 1.** Documento de sistema; láminas comparativas de paleta y de tipografía; plano de la firma; maquetas de portada y de planes a 320, 390 y 1440 en estado de lanzamiento; lista de datos pendientes de Marcos. Sin código y sin imágenes de pago.

### Entrega 13 · Evaluación de la dirección conceptual actual (4.0)

| Criterio | Nota | Motivo |
|---|---|---|
| Claridad del posicionamiento | 5 | Buena jerarquía declarada; falta descriptor y diferenciación |
| Coherencia con la marca existente | 2 | Ningún color ni fuente coincide con la app o el logo |
| Originalidad | 4 | Estética común del sector; firma sin origen |
| Rigor de accesibilidad | 5 | Cuatro contrastes correctos; omite los que fallan |
| Estrategia de conversión | 3 | Prioridad sin destino ni mecanismo |
| Viabilidad con el material actual | 4 | Depende de un render y de fotos que no existen |
| Honestidad y cumplimiento de restricciones | 8 | Lo mejor de la propuesta |
| Disciplina (una pieza, pocas referencias) | 7 | Mejora clara respecto a la versión original |
| Preparación para celular y rendimiento | 5 | Buena intención, sin cifras |
| Identidad verbal | 5 | Lema genérico; tono correcto |

**Nota global: 5 sobre 10.** Es una propuesta ordenada y prudente que todavía no es de Come Feliz.

No pongo nota a la web existente porque es mía y no sería una nota creíble. En términos cualitativos: es más fiel a la marca y está más probada en lo técnico, y es más pobre en impacto y en material. Ninguna de las dos alcanza lo que pide el propietario.

### Entrega 14 · Qué falta para un estándar de agencia de US$5,000 o más

1. **Material propio.** Capturas reales cuidadas, un rodaje pequeño (plato, manos, retrato del coach) y, más adelante, un render. Es la carencia mayor y no se arregla con dirección de arte.
2. **Contenido de los servicios.** Qué incluye cada plan, cómo es el método y qué se puede decir del reto.
3. **Un sistema, y no solo una estética.** Componentes con todos sus estados, incluido el de «sin datos», y reglas escritas.
4. **Una idea propia y demostrable.** Que pase la prueba de quitar el logo.
5. **Coherencia entre web, app y tiendas.** [HECHO] Hoy el ícono de `assets/store/icon-512.png` es todavía una naranja sonriente, distinto del logo «C con tenedor + F» que usa la app; y el modo claro y el oscuro de la app no coinciden entre sí.
6. **Pruebas con personas y en dispositivos.** Comprensión en tres segundos, lectura en un Android de gama media, correo en teléfonos reales. Hoy todo esto está pendiente.
7. **Redacción profesional en los dos idiomas,** con el inglés escrito y no traducido.
8. **Acabado.** Iconos propios, norma de datos, estados de foco, movimiento medido.
9. **Un mecanismo real de captación:** lista de interés con consentimiento o canal de contacto probado.

### Entrega 15 · Dictamen final

**RECHAZADA.**

La propuesta 4.0 no debe pasar a la Fase 2 en su forma actual. De los 50 puntos, 15 son bloqueantes, y entre ellos están la paleta, la tipografía, el código de color y la conversión, que son el núcleo de una Fase 1.

No es un rechazo del trabajo entero: el método, la disciplina y las restricciones se conservan (entrega 5). Una versión 4.1 que cumpla las instrucciones siguientes puede aprobarse sin volver a empezar.

Este rechazo tampoco reivindica la web anterior. Esa web no alcanza el nivel que Marcos pide, y sus fallos de portada, teléfono y planes son reales.

---

## INSTRUCCIONES PARA CHATGPT (Fase 1)

Ordenadas por prioridad. Cada una lleva su criterio de aceptación para verificar la entrega. Las cinco primeras condicionan todas las demás.

**Material que hay que adjuntar a ChatGPT** (no ve el repositorio; lo preparan Marcos o Claude):
- El logo aprobado «C con tenedor + F» en su archivo maestro.
- Los colores claro y oscuro y las fuentes de la app (`src/theme/index.ts`).
- Dos o tres capturas limpias de la versión de QA (diario, rutina, ficha de suplemento), hechas como captura de pantalla y no como foto. Hoy no existen.
- Las entradas de `src/data/foods-latam.ts` de los alimentos que se vayan a mostrar, con su identificador, porción y macronutrientes.
- Este documento, con la tabla de contrastes del apartado 0.3.
- Las capturas de la web actual a 390 y 1440.

**Antes de empezar, Marcos debe responder:**
- (a) ¿La web sigue los colores y fuentes de la app, o cambiarán la app y el logo?
- (b) ¿Qué incluye cada uno de los cinco servicios?
- (c) ¿Qué acción real tendrá un plan: correo, lista de interés o «próximamente»?
- (d) ¿Autoriza usar capturas de la versión de QA?
- (e) ¿Cuál es el producto de entrada: el Reto de 21 días u otro?

1. **Sistema de marca único.** Presenta dos láminas equivalentes: A, continuidad con la app, y B, la 4.0. Cada una con el logo real encima y una captura real de la app al lado.
   - *Aceptación:* las dos láminas existen con los mismos contenidos; cada una trae su tabla completa de contrastes, incluidos los pares entre superficies; hay una recomendación razonada y la decisión de Marcos por escrito.

2. **Destino de la conversión.** Define qué ocurre al pulsar cada botón de la web.
   - *Aceptación:* tabla «botón, texto, qué ocurre»; ningún texto promete más de lo que ocurre; no aparecen WhatsApp, precios ni compra; de la portada a la acción final de un plan hay tres toques o menos.

3. **Versión de lanzamiento primero.** Diseña la portada y Planes sin fotos de personas, sin precios y sin tiendas, a 390 px, y compruébalas a 320.
   - *Aceptación:* maquetas a 320, 390 y 1440; sin desplazamiento horizontal; ningún texto por debajo de 14 px; botón principal visible en la primera pantalla; a 1440, ninguna zona de más de un tercio del ancho queda vacía.

4. **Pantalla protagonista verdadera.** Define la pieza única: dispositivo neutro, diario real y una capa elevada opaca con un alimento dominicano de la base de la app.
   - *Aceptación:* cada cifra lleva el identificador de la entrada de `src/data/foods-latam.ts`; máximo cuatro datos en la capa; rótulo «Vista ilustrativa» si no es captura real; existe la versión plana y la portada se entiende con ella; el dispositivo no reproduce un modelo comercial.

5. **Descriptor y primera pantalla.** Escribe el descriptor fijo de categoría y ordena la primera pantalla con cuatro elementos.
   - *Aceptación:* el descriptor contiene «app», comida o nutrición, entrenamiento y coach opcional; a 390 × 844 caben titular, apoyo y botón sin desplazarse; el estado «en pruebas» es visible sin desplazarse.

6. **Color de acción y códigos sin color.** Un solo color de acción; retira «verde igual a gratis».
   - *Aceptación:* en la maqueta, todo elemento con el color de acción se puede pulsar y ninguna gráfica lo usa; en escala de grises se distingue lo gratuito de lo contratable; los colores de macronutrientes son los de la app.

7. **Tipografía.** Lámina comparativa de tres candidatos de titular con Plex Sans en el texto, y escala completa.
   - *Aceptación:* mismo titular, párrafo y fila de datos a 390 y 1440 para los tres; tabla de nueve estilos con mínimo, máximo, interlineado y espaciado; el titular más largo en español cabe en tres líneas a 320; peso total de fuentes por debajo de 150 KB; cifras tabulares y caracteres del español verificados en el archivo.

8. **Firma visual.** Deriva la firma del logo y entrega su plano.
   - *Aceptación:* plano con medidas relativas; superposición con el logo que demuestra el origen; versión a 16 px que no se confunde con menú ni cobertura; regla escrita de decoración frente a datos; tres apariciones por pantalla como máximo.

9. **Servicios.** Formato propio para el Plan con coach; reglas de imagen del Plan glúteos; frase que separa las rutinas gratuitas de «Solo rutina»; aviso de la Guía de alimentación dentro del bloque; reto como 21 unidades.
   - *Aceptación:* cargo literal de Marcos; cero imágenes de cuerpos; cero verbos de resultado; aviso legible a 320; se cuentan 21 unidades; ninguna prestación redactada sin dato de Marcos, con los huecos marcados como tales.

10. **Arquitectura y navegación.** Justifica página única o direcciones reales; una sola barra superior; idioma en la cabecera.
    - *Aceptación:* no hay barra lateral; cada sección tiene tres bloques de contenido confirmado o se fusiona; al cambiar de idioma se conserva la sección; regreso a portada en un toque.

11. **Identidad verbal.** Tres candidatos de titular medidos con los cuatro criterios, con el titular actual como control; inglés como texto propio.
    - *Aceptación:* tabla de evaluación; cero términos de la lista prohibida; ningún candidato funciona igual con el nombre de un competidor.

12. **Preguntas frecuentes.** Lista ordenada por decisión de compra, con respuestas honestas a precio, pago, gratuidad y descarga.
    - *Aceptación:* las cuatro preguntas están presentes; cada respuesta está marcada «confirmada por Marcos» o «propuesta, pendiente».

13. **Norma de datos e iconos.** Media página de norma de datos y un conjunto de 12 iconos como máximo.
    - *Aceptación:* todas las cifras de la maqueta llevan unidad y formato por idioma; iconos a 24 y 48 px sobre claro y oscuro, con el mismo grosor y con etiqueta.

14. **Accesibilidad.** Zonas táctiles, foco y equivalentes en texto.
    - *Aceptación:* capa de zonas táctiles a 320 sin ninguna por debajo de 48 × 48; lámina de estados con anillo de foco de 3:1 en cada fondo; leyendo solo el texto se obtiene la misma información que con las imágenes.

15. **Movimiento y rendimiento.** Tabla de movimiento y presupuesto de peso.
    - *Aceptación:* cuatro comportamientos como máximo, cada uno con función, duración, curva y versión reducida; sin transiciones de página; sin WebGL; imagen principal de 120 KB como máximo en celular; página inicial por debajo de 1,2 MB.

16. **Fotografía.** Juego de lanzamiento sin personas y lista de rodaje priorizada.
    - *Aceptación:* cero fotos de banco, generadas o de clientes; lista de tomas con orden y condiciones de cesión de imagen.

17. **Referencias.** Reorganízalas con la app propia como referencia principal.
    - *Aceptación:* para cada referencia externa, una frase de «qué tomo» y otra de «qué no tomo».

18. **Prueba de sustitución y trazabilidad.** Cierra la entrega con la prueba del logo de un competidor y la tabla de fuentes de cada cifra y afirmación.
    - *Aceptación:* al menos tres elementos propios identificados; ninguna cifra ni afirmación sin fuente.

**Lo que ChatGPT no debe hacer en esta fase:** generar código, generar imágenes o videos con costo, inventar prestaciones, precios, testimonios o valores nutricionales, ni dar por hecha una decisión que corresponde a Marcos.

**Pruebas que quedan pendientes y que no puede resolver ningún documento:** comprensión en tres segundos con personas reales; lectura y rendimiento en un Android de gama media; apertura del correo en iPhone y Android reales; verificación legal de la Guía de alimentación; uso de insignias de las tiendas.

---

## DECISIONES DE MARCOS (14-dic-2026, después de la contraauditoría)

- **(a) Sistema de marca.** Marcos delegó la decisión en Claude, que sigue la recomendación de Fable: **lámina A, continuidad con la app.** La web usa los colores y las fuentes de la app en una versión más oscura y contrastada (fondo `#10201B`, superficie `#192C25`, crema `#F7F5F1`, brasa `#E2734F` sobre oscuro y terracota `#B74426` sobre claro, colores de macros de la app). El texto va en IBM Plex Sans y el titular se elige en la lámina comparativa de la instrucción 7. **La lámina B (obsidiana/chinola) ya no se pide.** La instrucción 1 queda así: una sola lámina A, completa, con su tabla de contrastes.
- **(b) Servicios.** La web muestra **los cinco servicios**. El contenido de cada uno sigue pendiente de Marcos: se queda con huecos marcados y no se inventa.
- **(c) Acción de un plan.** **Correo**, desde ahora: el botón abre un correo a soporte@comefeliz.app con el plan ya escrito. No se usa WhatsApp, lista de interesados ni compra.
- **(d) Capturas de QA.** **Autorizadas.** Las toma Claude PC en una sesión aparte, como captura de pantalla y no como foto, con datos de prueba sin datos personales.
- **(e) Producto de entrada.** **Todos los servicios al mismo nivel.** No hay un producto que haga de puerta de entrada.
- **(f) Pauta visual del prototipo (14-dic, confirmada por Marcos en el chat).** Cancha verde con luz caribeña, teléfono en perspectiva, salmón al horno. Se aceptan imágenes generadas **sin personas**, rotuladas «Vista ilustrativa». Esto sustituye al «nada generado» de la contraauditoría y al alimento dominicano de la instrucción 4, solo para el prototipo privado.
- **(g) Qué es gratis (Marcos, 14-dic).** Son gratis la biblioteca de suplementos, el diario, los macros básicos, las rutinas básicas (ver los ejercicios y crear rutinas) y los videos de ejecución. En una versión futura, o con la compra única de la app, será de pago «ver mis rutinas»; falta confirmar si se refiere a las rutinas del coach. Ya se puede retirar la marca «[pendiente]» de lo gratuito.
- **(h) Contenido del Reto de 21 días (Marcos, 14-dic).** Al pagarlo, en la app se habilitan el área de dieta, un protocolo de suplementación y una rutina básica de ejercicio, preparados por el equipo de Come Feliz. El reto va al mismo nivel que los demás servicios: no lleva entrada propia en el menú. Sobre el protocolo de suplementación: la web lo menciona como parte del servicio y no nombra suplementos, dosis ni beneficios.
- **(i) Teléfono (Marcos, 14-dic): «déjalo».** El iPhone en perspectiva se queda como está y no se recorta. El punto 5 de la revisión del prototipo queda anulado. Queda anotado el riesgo de marca si la web llega a publicarse.

### Decisiones de Marcos (15-dic, tras la revisión 3)
- (j) Anotar series y marcas de cada entrenamiento es **gratis**. La web puede decirlo dentro de lo gratis. («Ver mis rutinas» de pago queda para una versión futura, sin mencionar en la web.)
- (k) El servicio antes llamado «Solo dieta» se llama **«Guía de alimentación»** (confirmado).
- (l) Una sola web (15-dic, decide Claude por delegación de Marcos): el prototipo privado de Dot, aceptado por Fable en la revisión 4, es la base oficial. La portada vieja (`chatgpt/visual` 4e1c3636, `publicacion/index.html`) queda abandonada. La sesión de obra solo publica con un «publica» de Marcos y el archivo exacto aceptado por Fable (SHA-256 indicado).
- (m) Cambio de (f), 15-dic: Marcos ordena publicar la web; las imágenes generadas sin personas con rótulo «Vista ilustrativa» pasan del prototipo privado a la web pública. No se reutilizan en anuncios ni redes sin rótulo.
- (n) Video 360° del ejercicio: Marcos lo quiere hecho con el plugin (Higgsfield). Se genera desde el 18-dic, cuando lleguen los créditos; persona generada solo dentro del teléfono, con rótulo «Vista ilustrativa». Lo prepara Claude (coordinador).
