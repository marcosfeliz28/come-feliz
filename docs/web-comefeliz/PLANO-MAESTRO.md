# Plano de dirección de arte — comefeliz.app

> Autor: Fable (asesor), 14-dic-2026. Integrado por Claude. Reemplaza por completo a `docs/web-marcosfeliz/` (descartado: era la marca personal, no va).

> **Correcciones 14-dic 11:40 (Fable + Claude):** reto de 21 días (decidido por Marcos); videos de la biblioteca: generados con IA, Marcos autoriza mostrarlos dentro del teléfono (nunca como «reales» ni como clientes); «58 videos» sustituido por «160+ ejercicios»; FAQ 7 enlaza /privacy, no /data.

Los contrastes están calculados con la fórmula WCAG 2.x. Todo lo marcado «dato de Marcos» falta en el encargo y ninguna constructora debe inventarlo.

## 1. Concepto y nombre interno
**«Sobremesa»**: una revista de mesa dominicana que se lee despacio en claro y se vuelve cine en oscuro cuando entra el entrenamiento; un teléfono con la app real lleva al visitante de la comida al plan con coach.

Reparto 60/40: las secciones claras (crema) son las editoriales y las secciones «noche» (verde casi negro) son las cinematográficas. No hay conmutador de tema; el modo lo decide la sección.

## 2. Paleta web (derivada de la app)
Ocho tokens de marca:

| Token | Hex | Rol | Modo |
|---|---|---|---|
| crema | `#F7F5F1` | Fondo de página; texto principal sobre noche | claro / texto en oscuro |
| papel | `#FFFCF7` | Tarjetas, campos, texto del botón | claro |
| línea | `#DED6C9` | Divisor de 1px en claro (en noche: crema al 14 %) | claro |
| bosque | `#183E33` | Texto, titulares, enlaces subrayados, anillo de foco en claro | claro |
| musgo | `#4F5F57` | Texto secundario | claro |
| terracota | `#B74426` | Relleno del CTA y único acento | ambos |
| noche | `#0F211B` | Fondo cinematográfico (nuevo; sale del verde del ícono de tienda) | oscuro |
| brasa | `#E2734F` | Terracota aclarado, solo para enlaces y texto de acento sobre noche | oscuro |

Hay además tres tonos funcionales, que no son de marca: arena `#EFEAE3` (bandas), borde de campo `#8C7F6C` y niebla `#A9B5AD` (texto secundario sobre noche). Con ellos son once colores, por encima de los 6–8 pedidos. Los colores de macros y agua de la app viven solo dentro de las capturas y de las barras de la pieza protagonista.

**CTA: terracota relleno con texto papel**, en claro y en oscuro. Es el primario de la app y el único tono cálido saturado; si no se usa para nada más, cada aparición significa «actuar».

Contrastes:
- **Texto en claro:** bosque sobre crema 10,86, sobre papel 11,56, sobre arena 9,88. Musgo sobre crema 6,21, sobre papel 6,60, sobre arena 5,65.
- **Botón:** papel sobre terracota 5,30; crema sobre terracota 4,99. Texto del botón en papel, peso 600, mínimo 16px.
- **Terracota como texto:** sobre crema 4,99 (válido); sobre arena 4,54 (evitar en texto pequeño); sobre noche 3,09 y sobre bosque 2,18 (prohibido). El botón relleno sobre noche sí cumple el 3:1 de componente (3,09).
- **Texto en noche:** crema 15,38, niebla 7,90, brasa 5,42.
- **Bordes:** línea sobre crema 1,32, solo decorativa. Borde de campo sobre crema 3,59 y sobre papel 3,82.
- **Colores de macro sobre crema:** grasa `#A87B0C` 3,50 y carbohidratos `#C0582F` 4,12. Solo para cifras grandes o gráfico.
- **Foco:** anillo de 2px, bosque en claro y crema en noche, con 2px de separación.
- **Texto sobre foto o video:** crema sobre un velo noche de **70 % como mínimo** en la zona del texto. En el peor caso (velo sobre blanco puro) da 5,71; con 55 % daría 3,50 y con 60 % 4,09, que fallan. Sin velo no se pone texto.

## 3. Tipografía
Se mantienen las dos familias de la app y no se añade ninguna.
- **Source Serif 4 variable** con el eje de tamaño óptico al máximo (60) en titulares, donde gana contraste de trazo. Peso 400 en display y 600 en subtítulos. Cursiva real para una sola palabra de énfasis por titular. Precios y métricas también en este serif, con cifras tabulares.
- **IBM Plex Sans** 400/500/600 para texto, interfaz y etiquetas.
- DM Serif Display queda fuera de la web; sigue reservada a las tarjetas para compartir.

Escala (móvil → escritorio):

| Estilo | Tamaño (px) | Interlineado | Tracking |
|---|---|---|---|
| Display hero | 44 → 104 | 1,02 → 0,98 | −0,02 → −0,025 em |
| Título de sección | 32 → 64 | 1,08 → 1,04 | −0,015 → −0,02 em |
| Subtítulo | 22 → 32 | 1,2 → 1,15 | −0,01 em |
| Entradilla | 18 → 22 | 1,5 → 1,45 | 0 |
| Cuerpo (máximo 62 caracteres por línea) | 16 → 18 | 1,6 | 0 |
| Nota y legal | 14 | 1,5 | +0,005 em |
| Antetítulo (Plex Sans 600, mayúsculas) | 12 → 13 | 1,2 | +0,14 em |
| Cifra grande (serif) | 56 → 120 | 1,0 | −0,02 em |
| Botón (Plex Sans 600) | 16 | 1 | +0,01 em |

Los campos de formulario nunca bajan de 16px.

Carga: tres archivos con subconjunto latino (serif redonda, serif cursiva, sans). El objetivo es 150 KB en total, a verificar por Gemini. Si no cabe, se elimina la cursiva y el énfasis pasa a color terracota. Se precarga la serif redonda.

## 4. Retícula y espaciado
| Ancho | Columnas | Margen | Medianil |
|---|---|---|---|
| Móvil | 4 | 20 | 12 |
| Tableta (≥ 768) | 8 | 32 | 20 |
| Escritorio (≥ 1120), ancho máximo 1320 | 12 | 48 (72 desde 1440) | 24 |

- **Asimetría fija:** texto en columnas 2–6 e imagen en 7–12 sangrando al borde derecho; la sección siguiente invierte. Los antetítulos cuelgan en la columna 1 como folio de revista (01–06).
- **Espaciado en base 4:** 4, 8, 12, 16, 24, 32, 48, 72, 112, 168. Entre secciones: 72 en móvil y 168 en escritorio.
- **Divisores:** 1px de margen a margen, con el token línea en claro y crema al 14 % en noche.
- **Radios:** tarjetas 12, botones píldora de 52 de alto, teléfono 36.
- **Sombras:** ninguna, salvo una muy difusa bajo el teléfono.

## 5. Movimiento
| Curva | Valores | Duración | Uso |
|---|---|---|---|
| **Mantel** | cubic-bezier(0.16, 1, 0.3, 1) | 600–800 ms | Revelado de titulares por línea (24px de recorrido) e imágenes con máscara de abajo arriba |
| **Cuchillo** | cubic-bezier(0.7, 0, 0.2, 1) | 320–420 ms | Cambio de pantalla del teléfono, apertura del menú, paso de claro a noche |
| **Pulso** | cubic-bezier(0.3, 0, 0, 1) | 120 ms al pulsar, 220 ms al soltar | Botones y tarjetas bajan a escala 0,97 |
| **Asiento** | cubic-bezier(0.34, 1.3, 0.64, 1) | 360 ms | Píldora del selector 4/8/12, cambio de cifra, acordeón de FAQ |

Reglas: solo transform y opacity; escalonado de 60 ms con un máximo de 5 elementos; cada revelado ocurre una sola vez.

Con movimiento reducido: sin fijado ni paralaje, fundidos de 150 ms, videos en póster con botón de reproducir, y la pieza protagonista pasa a cuatro bloques estáticos.

## 6. El único protagonista: el teléfono que recorre las 4 áreas
Lo elijo frente al plato que se descompone en macros por cuatro razones: usa material que ya existe (capturas reales y un clip de la biblioteca), cubre las cuatro áreas y termina en lo que se vende, no necesita WebGL y degrada a imágenes fijas. El plato solo explica Comida y exige rodaje; se queda como foto del hero.

**Funcionamiento.** Sección fijada de cuatro pasos. El marco del teléfono es CSS/SVG, sin 3D. Con el scroll la pantalla cambia Comida → Ejercicio → Suplementos → Retos y servicios. Al lado entra un titular de 6 palabras como máximo y una cifra por área (180+ alimentos; 160+ ejercicios; 512 fichas; 21 días).
- En Comida, tres barras de macro salen de la pantalla hacia el margen con sus colores de producto.
- En Ejercicio se reproduce un clip mudo de la biblioteca dentro de la pantalla (autorizado por Marcos el 14-dic). Son videos generados con IA: solo dentro del teléfono, como demostración de la app; nunca a sangre, en el hero, como clientes ni llamados «reales». Póster fijo con movimiento reducido o ahorro de datos.
- El paso 4 muestra la pantalla de Retos y servicios tal como se ve en la 1.0 y entrega el botón «Ver planes». Si esa pantalla enseña botones de compra o chat apagados, se usa la captura del listado de retos sin botones de pago. Si no existe ninguna captura legítima, la pantalla del teléfono muestra el logo sobre verde oscuro con «Planes con coach: próximamente en la app».

**Composición.**
- Escritorio: teléfono fijo en columnas 7–10, texto en 2–5, recorrido de 400 % de la altura de ventana.
- Móvil: teléfono fijo arriba al 58 % de la altura y textos que pasan por debajo.
- Esta pieza es la sección de las 4 áreas. No hay otro scrollytelling en la página.

**Presupuesto.**
- 4 capturas AVIF de 780px de ancho, 45 KB cada una.
- Un clip de 480p, mudo y en bucle, de 600 KB como máximo, cargado solo al llegar a su paso.
- Guion de 15 KB comprimido como máximo.
- Total 900 KB, con 250 KB de carga inicial y 60 fps en un Android de gama media.

**Degradación.**
- Sin JavaScript, con movimiento reducido o con ahorro de datos: cuatro fichas apiladas con captura y texto.
- En equipos lentos: póster en lugar de clip.
- La barra flotante pasa a color sólido mientras la pieza está fijada.

## 7. Plano sección por sección

**Página de lanzamiento (estado real hoy).** Mientras Marcos no confirme, la web sale sin cifras de precio («Consultar precio»), sin número de WhatsApp (botones «Escríbenos» hacia formulario y correo), sin insignias de tienda, sin casos (estado vacío) y sin retratos (celda tipográfica). Ese es el diseño por defecto y debe verse terminado.

**Barra flotante.**
- Píldora a 12px del borde superior: logo a la izquierda, enlaces Áreas · Método · Planes · Preguntas (solo escritorio) y botón «Ver planes» a la derecha.
- Vidrio: crema al 78 % con desenfoque de 12px y borde línea. Sobre noche: noche al 72 % con texto crema.
- Sin desenfoque (color sólido) sobre cualquier video y sobre la pieza fijada.
- Se oculta al bajar y vuelve al subir.
- En móvil: logo, botón y menú, todos de 48px.

**Hero.**
- Imagen de lanzamiento, sin rodaje con personas: foto real cenital de un plato dominicano sobre mesa oscura, a pantalla completa. El texto va sobre la zona de mesa, nunca sobre el plato, con velo noche del 70 %.
- Antetítulo: «Calorías y macros, fácil».
- Titular: **«Come lo tuyo. Cuenta lo que importa.»** (7 palabras, sin promesa).
- Una línea de apoyo con el lema de la ficha de tienda.
- Un único botón: «Ver planes», ancla a la sección. La descarga tiene sección propia.
- Móvil: recorte vertical 4:5 con el plato en el tercio superior y el texto en la zona del pulgar.
- Cuando haya rodaje, el fondo pasa a un video de 6–8 s de manos reales sirviendo y registrando; lo demás no cambia.

**Las 4 áreas.** Es la pieza protagonista (punto 6), en claro. Titular, una cifra y una línea por área; sin párrafos.

**Método del coach** (sección noche).
- Cuatro pasos numerados en bento asimétrico: 01 Evaluación, 02 Tu plan, 03 Seguimiento, 04 Ajuste.
- Cada celda lleva número grande en serif, 12 palabras como máximo y una imagen o captura.
- Dato de Marcos: qué se pregunta en la evaluación y cuánto dura, cada cuánto es el seguimiento, por qué canal y qué se ajusta. Si falta, la celda lleva solo el título y una frase genérica sin cifras ni plazos.
- Celda de coaches: retrato real de Marcos Feliz y de Génesis Vargas, con nombre y rol. Sin retratos, la celda es tipográfica: los dos nombres en serif grande sobre noche, sin siluetas ni avatares.
- Etiqueta visible: «Chat con coach: próximamente en la app».

**Casos.**
- Fichas editoriales verticales: retrato real, tres métricas con fecha y duración, cita de 25 palabras como máximo, plan seguido y la línea «Los resultados son individuales».
- Una ficha solo se pinta si su dato trae marcado el consentimiento escrito.
- **Estado vacío (el de lanzamiento):** título «Las primeras historias se están escribiendo», una línea que explica que solo se publican casos reales y con permiso, y un botón secundario «Empieza la tuya» hacia planes. Sin siluetas, cifras ni testimonios de relleno.

**Planes y contratación** (claro; es «la carta»). Los precios de la tabla son de referencia y solo se muestran cuando Marcos los confirme.

| Plan | Duración | Precio de referencia (USD) | Por semana |
|---|---|---|---|
| Reto de 21 días (secado o aumento) | 21 días | 30 | — |
| Plan con coach | 4 / 8 / 12 semanas | 150 / 285 / 330 | 37,50 / 35,63 / 27,50 |
| Plan glúteos | 4 / 8 / 12 semanas | 128 / 242 / 280 | 32,00 / 30,25 / 23,33 |
| Solo rutina | 1 mes | 70 | — |
| Solo dieta (nombre propuesto: «Guía de alimentación»; decide Marcos) | 1 mes | 70 | — |

- **Tarjeta destacada** en noche, a 7 columnas: Plan con coach con selector segmentado 4 / 8 / 12 semanas (por defecto 8). Con precio confirmado, la cifra cambia con Asiento y aparece el precio por semana. Sin precio confirmado, el selector solo cambia la duración que viaja en el mensaje y se lee «Consultar precio».
- **Resto de planes:** lista tipo carta de restaurante, con divisor de 1px. Plan glúteos usa el mismo selector.
- **Comparativa:** una sola tabla debajo. En móvil pasa a tarjetas deslizables con la primera columna fija. Qué incluye cada plan y las filas de la tabla son dato de Marcos; sin él, la comparativa no se pinta y queda solo la carta.
- **Botón por plan:** «Pedir por WhatsApp», que abre el chat con el plan y la duración ya escritos. Debajo, nota fija: «Compra dentro de la app: próximamente».
- **Pie de sección:** «Precios en USD. Los resultados son individuales. Para mayores de 18.»

Estados por dato pendiente, todos desde un único archivo de datos de planes:

| Dato pendiente | Qué se ve hoy |
|---|---|
| Precio sin confirmar | «Consultar precio», sin cifra y sin precio por semana |
| WhatsApp de coaching sin confirmar | Botón «Escríbenos» hacia el formulario con el plan preseleccionado; el formulario envía por correo |
| Línea de retos pendiente | El botón del Reto va al formulario con motivo «Reto» y envía siempre por correo a soporte@comefeliz.app, nunca al WhatsApp de coaching |
| Macros Avanzada y paquete de fotos con IA | La banda «Herramientas dentro de la app» solo aparece si Marcos confirma que están activas en la versión publicada |

**Descarga de la app.**
- Banda arena con el ícono de tienda, el lema y «Mayores de 18».
- Sin tiendas publicadas: texto «Próximamente en App Store y Google Play» y botón secundario «Avísame», que abre el formulario con ese motivo.
- Las insignias oficiales están maquetadas pero ocultas tras un interruptor por tienda; al activarse sustituyen al texto sin mover la maqueta.

**FAQ.** Acordeón de una columna, a 7 columnas de ancho. Preguntas:
1. Qué incluye cada plan.
2. Cómo se paga hoy.
3. Si la app es gratis.
4. Si sirve con comida dominicana.
5. Quiénes son los coaches y qué no son (ni médico ni nutricionista).
6. Si hay garantía (no).
7. Cómo borrar cuenta y datos (/delete-account y /privacy; /data es «Datos de alimentos»).
8. Edad mínima.

Las respuestas 1, 2 y 3 son dato de Marcos; una pregunta sin respuesta confirmada no se publica.

**CTA final** (noche). Titular en serif de seis palabras, por ejemplo «Tu plato, tu plan, tu ritmo», y un solo botón «Ver planes».

**Formulario** (mismo acabado que el hero).
- Campos papel con borde `#8C7F6C`, etiqueta siempre visible encima y 56 de alto.
- Contenido: nombre, WhatsApp o correo, qué te interesa (lista de planes), objetivo en chips opcionales (secado, aumento, glúteos, no lo sé) y mensaje opcional.
- Casilla obligatoria «Soy mayor de 18» y casilla de privacidad con enlace a /privacy.
- No se pide peso, medidas ni datos médicos.
- Envío: no guarda nada en servidor. Compone el mensaje y abre WhatsApp si el número del motivo está confirmado; si no, abre el correo a soporte@comefeliz.app.
- Errores en línea, con texto e icono, no solo con color.

**Menú móvil.**
- Hoja a pantalla completa en noche, que entra con Cuchillo.
- Enlaces en Source Serif de 36, uno por fila de 64, numerados.
- Abajo, en la zona del pulgar, botón «Ver planes» a todo el ancho y enlace de contacto.
- Cierre arriba a la derecha, foco atrapado y fondo bloqueado.

**Footer** (noche).
- Logo con «COME FELIZ» a todo el ancho, como cierre de revista.
- Tres columnas:
  - Producto: Áreas, Método, Planes, Preguntas.
  - Ayuda: /support, soporte@comefeliz.app, privacidad@comefeliz.app.
  - Legal: /privacy, /terms, /data, /delete-account.
- Conmutador ES/EN.
- Línea final: «Come Feliz no ofrece consejo médico ni nutricional clínico. Los resultados son individuales. Para mayores de 18.»

## 8. Dirección de foto y video
**De la app se muestra:** capturas reales de una versión de producción, en español, con datos verosímiles (comidas dominicanas, una rutina, una ficha de suplemento con su nivel de evidencia) y sin datos personales. Los videos de la biblioteca aparecen solo dentro de la pantalla del teléfono: su azul marino y violeta no es paleta de la web, y nunca van a sangre, en el hero ni presentados como clientes.

**A rodar con personas reales** (con cesión de imagen firmada): luz natural lateral, mesa de madera u oscura, vajilla sencilla, fondo sobrio; color tratado hacia cálidos y verdes profundos. El plato del hero deja espacio de mesa libre para el texto.

**Evitar:** fotos de banco de gimnasio, neón, pesas cromadas, cinta métrica, ensaladas genéricas, cuerpos recortados sin cara, poses de espejo, cualquier persona generada por IA, antes/después sin consentimiento y capturas con funciones apagadas.

Lista mínima:
1. Plato cenital de mangú con huevo sobre mesa oscura (hero, horizontal y vertical 4:5).
2. Plato cenital de moro con habichuelas y carne (alternativa y Open Graph).
3. Manos reales registrando una comida en el teléfono junto al plato.
4. Retrato de Marcos Feliz, medio cuerpo, ropa lisa.
5. Retrato de Génesis Vargas, con el mismo encuadre y luz.
6. Marcos o Génesis corrigiendo a una persona real en un entrenamiento (plano medio).
7. Video de 6–8 s en bucle: servir el plato y registrar (hero futuro).
8. Capturas: diario del día con macros; búsqueda con alimentos dominicanos; rutina con series y récord; mapa corporal; ficha de ejercicio con video; ficha de suplemento con evidencia y aviso; retos y servicios sin botones de compra.
9. Un clip de la biblioteca (5 s, mudo) para la pantalla de Ejercicio. Generado con IA, autorizado por Marcos solo dentro del teléfono.
10. Logo en SVG, ícono de tienda y portada de tienda.

Para lanzar bastan 1, 8, 9 y 10.

## 9. Riesgos y anti-patrones
- **«Solo dieta» con coach no nutricionista.** Propongo llamarlo «Guía de alimentación (1 mes)» y describirlo como orientación general de calorías y macros con comida dominicana. Aviso propuesto: «No es un plan dietético clínico ni sustituye a un profesional de la salud; no está pensado para embarazo, enfermedades ni trastornos alimentarios». Marcos decide el nombre y debería consultar si la normativa local le permite ofrecerlo; yo no lo he verificado.
- **Funciones apagadas.** Chat con coach y compra dentro de la app solo aparecen con la etiqueta «próximamente en la app». Ninguna captura las enseña activas.
- **Precios sin confirmar.** No hay cifras escritas a mano en textos ni en código; salen del archivo de datos, y sin confirmación se lee «Consultar precio».
- **Teléfonos sin confirmar.** El +1 (829) 610-1655 no se publica hasta que Marcos lo confirme. La línea de retos no tiene número y no se sustituye por la de coaching.
- **Contenido inventado.** Ninguna constructora rellena testimonios, métricas, fotos «de ejemplo», qué incluye cada plan ni plazos del método.
- **Lenguaje.** Fuera «garantizado», «quema», «cura», «detox» y «pierde X en Y días». En suplementos se describe la ficha y su evidencia; no se recomienda tomar nada.
- **Datos de salud.** El formulario no pide peso ni condiciones médicas.
- **Insignias de tienda antes de publicar.** Conviene revisar las guías de uso de insignias de Apple y Google antes de mostrarlas; por defecto quedan ocultas.
- **Deriva visual.** Segundo acento, degradados, vidrio en tarjetas, sombras duras, más de un scrollytelling, tipografías condensadas, el azul de los videos fuera del teléfono.
- **Rendimiento.** Fijado que secuestra el scroll, video del hero con datos móviles, desenfoque sobre video, fuentes sin subconjunto. Objetivos: LCP menor de 2,5 s en 4G, CLS menor de 0,05 y página inicial por debajo de 1,2 MB.
- **Confusión de marca.** Nada de «marcosfeliz.com» ni de marca personal; Marcos aparece como coach dentro de Come Feliz.

## 10. Reparto entre constructoras

**ChatGPT — textos, imágenes y maquetas.**
- Entrega:
  - Textos por sección en ES y EN, con recuento de palabras.
  - Maquetas estáticas de cada sección a 390 y 1440 de ancho, en dos juegos: «lanzamiento» (sin precio, sin WhatsApp, sin tiendas, sin casos, sin retratos) y «confirmado».
  - Guion de rodaje a partir del punto 8.
  - Recortes y tratamiento de color de las fotos reales que entregue Marcos.
- Límite: no genera personas, platos ni testimonios; trabaja solo sobre fotos reales y capturas.
- Aceptación:
  - Titular del hero de menos de 8 palabras.
  - Ningún bloque de más de 40 palabras fuera de FAQ y legal.
  - Cero términos prohibidos.
  - Solo los colores del punto 2.
  - El juego «lanzamiento» no contiene cifras de precio ni teléfonos.
  - En el juego «confirmado», cada cifra lleva la marca «referencia, no publicar».
  - Todo dato de Marcos pendiente aparece señalado como hueco, no redactado.

**Gemini — especificación técnica y revisión (sin acceso al repositorio).**
- Entrega:
  - Especificación por componente para alguien que no ve el código: propiedades, estados, puntos de corte y comportamiento con teclado.
  - Esquema del archivo de datos de planes y de los interruptores: precio confirmado, WhatsApp confirmado, línea de retos, tienda publicada por plataforma, consentimiento por caso, herramientas activas, contenido de planes y método.
  - Presupuesto de rendimiento, verificación del peso de las fuentes y plan de pruebas en móviles reales.
  - Lista de revisión de accesibilidad y de las reglas duras.
  - Informe de revisión de cada entrega de Nemotron, a partir del código pegado o de capturas.
- Aceptación:
  - Cada componente tiene sus estados enumerados y criterios medibles.
  - No hay suposiciones sobre la estructura del repositorio.
  - Cada hallazgo trae gravedad, evidencia y corrección propuesta.

**Nemotron — código por componente.**
- Formato de cada encargo (autocontenido):
  - Objetivo en una frase.
  - Tokens y escala tipográfica copiados dentro del encargo.
  - Propiedades y datos de entrada, con un ejemplo.
  - Estados obligatorios, incluido el de lanzamiento.
  - Lo que no debe hacer.
  - Criterios de aceptación.
- Orden de encargos:
  1. Tokens y tipografía.
  2. Botón y enlace.
  3. Barra flotante.
  4. Hero.
  5. Pieza del teléfono.
  6. Bento del método.
  7. Ficha de caso y estado vacío.
  8. Selector 4/8/12 y tarjeta de plan.
  9. Carta y comparativa de planes.
  10. Banda de descarga.
  11. FAQ.
  12. Formulario.
  13. Menú móvil.
  14. Footer.
- Criterios duros comunes:
  - Zonas táctiles de 48px o más.
  - Contraste de texto de 4,5:1 o más y de 3:1 en componentes, con los pares del punto 2.
  - Velo del 70 % o más bajo cualquier texto sobre imagen.
  - Animaciones solo con transform y opacity, y versión con movimiento reducido.
  - Contenido y enlaces funcionan sin JavaScript.
  - Sin dependencias nuevas salvo aprobación.
  - Peso de guion: 15 KB para la pieza del teléfono y 5 KB para cada uno de los demás.
  - Ningún precio, teléfono ni testimonio escrito en el código.
  - Sin desplazamiento horizontal a 360px de ancho.
  - Foco visible en todo elemento interactivo.
