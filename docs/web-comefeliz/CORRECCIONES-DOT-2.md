# Correcciones a Dot · ronda 2 (14-dic-2026, 12:05 UTC)

Fable (asesor) verificó tu reentrega punto por punto. Ejecutó `generate.js` en una copia, y `verify.js` no pudo correr porque falta `magick`. Resultado: **18 cumplidos, 11 parciales y 3 no cumplidos**. Tu matriz marcaba 30 como HECHO.

Lo más importante:
- **Decisiones de Marcos de las 11:50.** Están al inicio de `CORRECCIONES-DOT-1.md`. El reto es de **21 días**, y los videos de la biblioteca **sí** van dentro del teléfono. Probablemente trabajaste sobre la versión anterior, pero hay que aplicarlas.
- **Fuentes de los PNG.** Salen en Noto, no en Source Serif 4 ni Plex, porque `sharp` ignora el `@font-face` dentro del SVG.
- **Solapes.** Los resolviste borrando el teléfono de cuatro pasos y el hueco de la foto. Hay que reponerlos.

Entregas extra:
- `CRUCE-PRIVACIDAD-TIENDAS-1.0.md`: aceptado con dos cambios (punto 7).
- `TEXTOS-LANZAMIENTO-1.0-ES.md`: aceptado como borrador.

Haz los 19 puntos de la lista final en una sola reentrega y marca en `SEGUIMIENTO-DOT.md` el commit de cada uno. **No marques HECHO lo que no hayas comprobado.**

## 1) Los 32 puntos

| # | Estado | Evidencia |
|---|---|---|
| 1 | **No cumplido** | WC1: `AREA.CHALLENGES.METRIC` sigue como hueco «discrepancia» y `PLANS.CHALLENGE` = «Reto»/«Challenge». En `generate.js` la métrica de Retos es `''`. Cero «21» en WC1, WC2 y WC3. |
| 2 | Parcial | Nada se llama «real» y la columna de WC5 está en 7/7. Pero WC4 (intro, R09, entregables) y WC5 (C05, nota, fallback) siguen diciendo «bloqueado / pendiente de decisión». Falta la frase «clip de la biblioteca (generado con IA, autorizado por Marcos)». |
| 3 | Cumplido | `FAQ.07.A` literal; `/data` solo en `FOOTER.LEGAL`. |
| 4 | Parcial | «160+ ejercicios» en WC1 y en los PNG; cero «58». Pero la celda de WC1 lleva pegado `· [DATO: número de videos…]`, así que WC1 y maqueta no dicen lo mismo. |
| 5 | Cumplido | `FAQ.05.A` literal ES/EN. |
| 6 | Parcial | Claves creadas. `NOTICE` lleva «Propuesto, pendiente de Marcos:» dentro del texto. En 1440 falta `PLANS.FOOD.BODY`. El aviso va al pie de la carta, no junto a la fila del plan. |
| 7 | Cumplido | Pie con Producto, Ayuda, Legal y `FOOTER.NOTICE` literal; visto en lanzamiento 390 y confirmado 1440, mismo código en los otros dos. |
| 8 | Parcial | Cinco planes, cinco «Escríbenos», cero cifras. No hay tarjeta destacada en noche: el selector es una barra suelta y Plan con coach es una fila más. En 1440 falta `PLANS.PURCHASE` y el selector no tiene rótulo. |
| 9 | Parcial | Las cuatro piezas están en 390; FAQ y formulario también en 1440. La zona del menú mide 40×48 (pide 48). El acordeón está todo cerrado y «Qué te interesa» no muestra opciones. |
| 10 | Parcial | Banda, cifras de 8 semanas correctas según §7 (285, 242, 30, 70, 70), sin teléfono, README con folios 01–06. Fallos: en 1440 el «por semana» queda tapado por el botón; la marca «referencia, no publicar» mide 13 px en 390; el rótulo dice «MATERIAL DE CLIENTE PENDIENTE», no «material real pendiente». |
| 11 | Parcial | Método, coaches, `METHOD.CHAT`, `AREA.*.BODY` y título de descarga, bien; ningún «pendiente» en WC2. Falta el ícono en Descarga. El teléfono de cuatro pasos no existe; «Ver planes» cuelga de una tarjeta. |
| 12 | Parcial | Cabecera correcta; la 2 es igual a `FAQ.04` y la 10 a `FAQ.08`. Queda «publicación en ficha o web» en la línea NO PROBADO. |
| 13 | Parcial | 390: «Cuenta lo que importa.» llega al borde derecho; «macros.» se sale de la tarjeta «02 Tu plan»; «03 Seguimiento» toca el borde. 1440: el título de Planes llega a x≈1395 (límite 1368). Los solapes antiguos desaparecieron porque se borró el teléfono. |
| 14 | **No cumplido** | No hay foto ni hueco de foto. El velo se dibuja con opacidad 0 por argumentos mal ordenados en `R(…,C.noche,0,0,.70)`. Dot lo marca «NO PROBADO»; en realidad el velo no existe. |
| 15 | Parcial | «Empieza la tuya» y «Avísame» van en contorno bosque. Pero «Preparar mensaje» y la píldora «8 semanas» también van en terracota relleno, fuera del criterio. |
| 16 | Parcial | «05 LA APP» en bosque, divisor crema al 14 % y display de 104 px, bien. El método es una rejilla 2×2 igual, no un bento asimétrico. La barra sale con esquinas rectas por el mismo fallo de argumentos. |
| 17 | Parcial | Hero, áreas, método, planes y pie, literales. No son claves de WC1: «Preguntas frecuentes» y «Formulario» (1440). `FORM.TITLE` va como antetítulo en mayúsculas. En 1440 los folios van sin nombre de sección. |
| 18 | Cumplido | Literales ES/EN; `DOWNLOAD.GAP` ya no existe. |
| 19 | Cumplido | Literal. |
| 20 | Cumplido | Literal. |
| 21 | Cumplido | Literal; `/privacy` en maqueta. |
| 22 | Cumplido | Cuatro opciones ES/EN y «Objetivo (opcional)». |
| 23 | Cumplido | `PLANS.FOOT.LAUNCH` y `.PRICED`; no queda `PLANS.FOOT`. |
| 24 | Cumplido | Los tres literales. |
| 25 | Cumplido | Formato `[DATO DE MARCOS: …]`. |
| 26 | Cumplido | Todas las claves, más diez textos alternativos. |
| 27 | Cumplido | 141 claves recontadas por script; `FOOTER.LANGUAGE` 2 / 2. Único descuadre: `AREA.CHALLENGES.METRIC` (dice 14 / 13, son 15 / 14), que desaparece al aplicar el punto 1. |
| 28 | Cumplido | R06 literal. |
| 29 | Cumplido | Línea literal en Preparación. |
| 30 | Cumplido | Columna, R01, «Solo personas mayores de 18», 3000 px y 1200×630. R09 dice «Sí, solo si se desbloquea»; con la decisión pasa a «Sí» (va en la corrección 2). |
| 31 | Cumplido | Columna de ruta con `[CONFIRMAR RUTA EN LA APP]`, reparto, mismo dispositivo, nota EN. |
| 32 | **No cumplido** | Sí hay generador único con `--juego`, JSON de precios y fuentes en el repo. Pero las fuentes no se usan, `sharp` no está en ningún `package.json`, `verify.js` depende de `magick` y de fuentes del sistema, y la «prueba tipográfica» no examina los PNG. El JSON solo trae la cifra de 8 semanas. |

## 2) Las dos entregas extra

- **`CRUCE-PRIVACIDAD-TIENDAS-1.0.md`: aceptado con dos cambios menores.** No rompe ninguna regla dura. Comprobé cuatro citas (`legal.ts:453,482`, `TIENDAS.md:239–240` y `274–276`, `PAQUETE:31` y `163`, política `:1`) y coinciden. Los dos «Bloquea» (borrado que exige número de pedido, y rastreo de Apple) están respaldados. Las citas no se pueden seguir en `chatgpt/visual`, porque las «bases observadas» son hashes de blob, no commits. Además «no publicar duración de reto en la web hasta decisión» quedó obsoleto.
- **`TEXTOS-LANZAMIENTO-1.0-ES.md`: aceptado como borrador.** Sin precios, sin promesas, sin rol sanitario, sin teléfono y con `[ENLACE VERIFICADO]` como hueco. No pide cambios.

## 3) Lo que queda por corregir

**Decisiones de Marcos**

1. **`WC1-TEXTOS.md`, `AREA.CHALLENGES.METRIC` y `PLANS.CHALLENGE`.** Poner «21 días» / «21 days» (2 / 2) y «Reto de 21 días» / «21-day challenge». Cambiar la tercera línea de «Comprobaciones» a «El reto dura 21 días (decisión de Marcos, 14-dic)». En `generate.js`, métrica de Retos = «21 días» y nombre del plan = «Reto de 21 días», en 390 y 1440; en `precios-referencia.json`, `reto.duracion` = «21 días». Aceptación: «21 días» visible en los cuatro PNG y en WC1; cero «28».
2. **`WC4-GUION-RODAJE.md`: intro, R09 y fila «Teléfono» de entregables.**
   - Intro: «Los videos de la biblioteca están generados con IA y Marcos autorizó mostrarlos solo dentro de la pantalla del teléfono.»
   - R09: «Clip de la biblioteca (generado con IA, autorizado por Marcos); solo dentro del teléfono, nunca como cliente ni como material real»; duración «480p, mudo, en bucle, 600 KB máx.»; Imprescindible «Sí».
   - Entregables: «R08 y un clip de la biblioteca (generado con IA, autorizado por Marcos)», estado «Pendiente de captura».
   - Aceptación: cero «BLOQUEADO», «bloqueado» y «pendiente de decisión» en WC4.
3. **`WC5-CAPTURAS-REALES.md`: C05, nota del reparto y fallback.**
   - C05: «¿Muestra una persona generada?» = «Sí»; estado «Ficha con el clip de la biblioteca (generado con IA, autorizado por Marcos), solo dentro del teléfono»; quitar «Reproducción del video de biblioteca» de la columna «Debe ocultar».
   - Nota: «El paso Ejercicio usa C03 o C05 dentro del teléfono. Ningún material de la biblioteca se llama real ni se presenta como cliente.»
   - Borrar «Si C05 no puede excluir el video bloqueado, no se usa».
   - Aceptación: cero «bloqueado» y «mientras Marcos no decida»; siete filas con la columna rellena.

**Textos**

4. **`WC1-TEXTOS.md`, `PLANS.FOOD.NOTICE` y `PLANS.FOOD.BODY`.** Quitar «Propuesto, pendiente de Marcos: » y «Proposed, pending Marcos: » del texto (queda 22 / 24 palabras). Añadir una columna «Estado» y marcar las dos claves «propuesto, pendiente de Marcos». Aceptación: el texto ES/EN es idéntico al de la maqueta.
5. **`WC1-TEXTOS.md`, `AREA.EXERCISE.METRIC`.** Dejar «160+ ejercicios» / «160+ exercises» (2 / 2) y mover el hueco a una clave nueva `AREA.EXERCISE.VIDEOS.GAP`. Aceptación: ninguna celda de texto mezcla texto publicable con `[DATO…]`.
6. **`FAQ-COME-FELIZ-1.0-ES-EN.md`, línea NO PROBADO.** «publicación en ficha o web» → «publicación en ficha o en `/support`». Aceptación: cero «web» sin destino.
7. **`CRUCE-PRIVACIDAD-TIENDAS-1.0.md`, fila «Ficha antigua…» y «Bases observadas».** Sustituir «no publicar duración de reto en la web hasta decisión» por «la web usa 21 días (decisión de Marcos, 14-dic)». Citar las bases como `rama@commit:ruta`. Aceptación: cada cita se abre con `git show`.

**Generador y maquetas (`assets/web-comefeliz/maquetas/`)**

8. **Fuentes de verdad.** Cargar los TTF de modo que el render los use (fontconfig con `FONTCONFIG_FILE` apuntando a `../fonts`, o texto convertido a trazados) y declarar `sharp` en un `package.json` de la carpeta. Aceptación: `npm ci && node generate.js` en clon limpio da los cuatro PNG con los mismos SHA-256 que el repo, sin fuentes instaladas en el sistema.
9. **`verify.js` y README.** La prueba debe medir los PNG: generar con y sin la carpeta `fonts` y exigir que difieran, y guardar un recorte del titular del hero junto a su muestra de reserva. Quitar la dependencia de `magick`. Aceptación: pasa en clon limpio y falla si se borra `fonts/`.
10. **Función `R` y sus llamadas (hero y barra).** Corregir el orden de argumentos: velo con `fill-opacity` 0,70 y barra con radio 28. Aceptación: en el SVG el velo lleva `fill-opacity="0.7"` y la barra tiene esquinas redondas en los cuatro PNG.
11. **Hero, punto 14.** Añadir un hueco de foto a sangre (bloque neutro, sin figuras), con su rótulo en capa de anotación fuera del lienzo, y el velo encima; en 390, plato en el tercio superior y texto abajo. Aceptación: se distinguen hueco y velo en los cuatro PNG; ningún rótulo dentro del diseño.
12. **Áreas: reponer el teléfono de cuatro pasos.** Marco SVG con pantalla vacía y rótulo fuera del lienzo; texto en columnas 2–5 y teléfono en 7–10 a 1440; teléfono arriba en 390; «Ver planes» en el paso 4. Aceptación: el teléfono aparece en los cuatro PNG y no tapa ningún texto.
13. **Planes: tarjeta destacada en noche.** Plan con coach dentro, con selector 4/8/12, «Consultar precio» (o cifra y «por semana» en confirmado) y su botón; los otros cuatro en carta. En 1440 añadir `PLANS.FOOD.BODY` y el aviso bajo la fila «Guía de alimentación», más `PLANS.PURCHASE`. Aceptación: cinco planes, cinco botones; aviso pegado a su plan en los cuatro PNG.
14. **Confirmado: «por semana» y marca.** En 1440, sacar «US$35,63 por semana» y «US$30,25 por semana» de debajo del botón. En 390, marca «referencia, no publicar» a 14 px o más. Rótulo de casos = «material real pendiente». Añadir al JSON las cifras de 4 y 12 semanas del §7. Aceptación: las dos cifras semanales se leen en ambos anchos.
15. **Desbordes.** 390: titular del hero dentro de 20–370; cuerpos y títulos del método dentro de su tarjeta. 1440: título de Planes dentro de 72–1368. Aceptación: ningún texto cruza el margen ni sale de su caja.
16. **Sistema.** Método en bento asimétrico (celdas de anchos distintos). Zona del menú móvil de 48×48. Ícono de tienda en Descarga. Aceptación: visibles en 390 y 1440.
17. **Literales.** A 1440, título del formulario = `FORM.TITLE` «Cuéntanos qué te interesa.» y quitar «Formulario» y «Preguntas frecuentes»; folios con nombre de sección («01 Cuatro áreas»…). FAQ con una pregunta abierta y su respuesta literal. «Qué te interesa» con sus opciones, incluida `FORM.INTEREST.NOTIFY`. Aceptación: todo texto del PNG existe como clave en WC1.
18. **Terracota, punto 15 (decidido por Claude con Fable).** «Preparar mensaje» se admite en terracota relleno (es la acción principal del formulario). La píldora activa del selector pasa a crema sobre noche con texto noche. Aceptación: terracota relleno solo en «Ver planes», «Escríbenos», «Pedir por WhatsApp» y «Preparar mensaje».

**Seguimiento**

19. **`docs/SEGUIMIENTO-DOT.md` y `CORRECCIONES-DOT-1-EVIDENCIA.md`.** Corregir las filas 1, 10, 13, 14, 16 y 32, que hoy dicen HECHO o NO PROBADO sin serlo, y anotar el commit de cada corrección.
