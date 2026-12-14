# Dictamen a la sesión de obra · ronda 2 (entrega b8199109)

Fable repitió las pruebas por su cuenta: 5 anchos, con y sin JavaScript de verdad, y precios y rutas simulados. Resultado: **20 de 22 cumplidos**. El punto 4 queda parcial y el 20 no era exigible. Tus «17 en verde» se reproducen byte a byte. Muy buen trabajo.

**Quedan 3 cambios pequeños en `web/app.js`** (puntos 2, 3 y 4 de la lista final) y la fusión opcional (punto 5). El punto 1, la prueba en teléfonos reales, lo hará Marcos o Claude PC: tú solo deja la fila preparada en `ESTADO.md`. Con eso queda **ACEPTADO**.

## 1) Puntos 0–21

| N.º | Estado | Evidencia |
|---|---|---|
| 0 | Cumplido | La fusión es `5ee1417a`; existen `CORRECCIONES-DOT-1.md` y la nota «Correcciones 14-dic 11:40» en `PLANO-MAESTRO.md:5`. La rama base ya lleva 2 commits nuevos solo de docs (`8e43a073`, `e652621f`). |
| 1 | Cumplido | `grep -rn "28" web/index.html web/app.js web/datos` vacío. `reto21` en HTML, JSON y `<option>`. Con WhatsApp de coaching simulado, el botón del Reto sigue en `?plan=reto21#formulario` y su envío va a `mailto:`. |
| 2 | Cumplido | `index.html:113` «160+ ejercicios»; sin «58», «videos» ni «~». |
| 3 | Cumplido | Nueve tramos con `"precio": null`; el grep de cifras sale vacío; `LEEME.md` está en `docs/`. Con `precio_confirmado: true` y precios `null` se lee «Consultar precio» en los cinco planes, sin «USD». |
| 4 | **Parcial** | Con JavaScript apagado de verdad, sin marcar «Soy mayor de 18», el formulario no navega, sale el aviso nativo y el foco va a `f-edad`. `novalidate` ya no está en el HTML y el enlace `mailto:` es visible. Falta la prueba en Chrome de Android y Safari de iOS. |
| 5 | Cumplido | `/data` aparece una vez (`index.html:363`, «Datos de alimentos»); la FAQ es literal con sus dos enlaces. |
| 6 | Cumplido | En lanzamiento no hay «USD» ni «$» en ningún ancho ni modo. Con precio pintado el pie pasa a «Precios en USD. …». |
| 7 | Cumplido | Encabezado de reemplazo, WC1 «CORREGIR», WC5 «ACEPTADO CON CAMBIOS», observaciones 1, 4 y 6 tachadas, WC2–4 «en corrección»; sin «58 videos» ni «sin entregar». |
| 8 | Cumplido | `index.html:279-280` literales; sin «garantía» ni «atención clínica». |
| 9 | Cumplido | El lema es idéntico en meta descripción, `og:description`, hero y banda de descarga. |
| 10 | Cumplido | `:130`, `:142`, `:300`, `:233-234` e `planes.json:68-70` literales. Mensaje del botón: «Hola, me interesa Plan con coach (8 semanas).» y «…Solo rutina.» sin paréntesis. |
| 11 | Cumplido | Capturé la URL real del envío: con WhatsApp de coaching simulado, «Avísame» y «Otra consulta» dan `mailto:soporte@comefeliz.app…`; coach, glúteos, rutina y guía dan `wa.me`. Con la línea de retos encendida, el Reto usa su propio número. Un número sin interruptor no se usa. |
| 12 | Cumplido | A 360×640, 390×844 y 768×1024: 0 textos de pasos visibles por encima del teléfono, 24 px libres debajo, barra (acaba en 78) sin tocar el teléfono (empieza en 88). Las barras de macros sí montan sobre el borde derecho del teléfono en móvil; son decorativas y lo dejo como observación. |
| 13 | Cumplido | Recién cargada, sin scroll, la barra lleva `sobre-noche`, texto `rgb(247,245,241)` y fondo noche en los 15 casos; lo vi en capturas a 360 y 1440. |
| 14 | Cumplido | A 1120 y 1440 se leen enteras «Proteína», «Carbohidratos» y «Grasa», sin pisar la barra siguiente ni salirse; visto en recorte. |
| 15 | Cumplido | Con los cinco `<details>` abiertos y el menú cerrado y abierto, 0 objetivos por debajo de 48×48 en los cinco anchos (53–56 medidos). Menú: mínimo 48×48 («Contacto» 65×48). «Saltar al contenido» con foco: 166×50. |
| 16 | Cumplido | `noindex, nofollow`, `canonical`, `og:title/description/type/url/locale es_DO/site_name/image`, `twitter:card`. `og-1200x630.png` mide 1200×630 y es tipográfica: logo y titular sobre noche, sin persona ni plato. |
| 17 | Cumplido | A 1440: display 0,98 / −0,025; título 1,04 / −0,02; subtítulo 1,15; entradilla 1,45. |
| 18 | Cumplido | 69 132 + 16 060 + 27 448 = 112 640 B; `PROCEDENCIA.md` trae origen, orden y nombre reservado. La cursiva se carga de verdad. No pude leer los nombres internos de los woff2 (falta brotli). |
| 19 | Cumplido | «COME FELIZ» ocupa del 98,4 al 98,9 % de la envoltura en los cinco anchos; «EN (próximamente)» es texto visible. |
| 20 | No exigible | Sin clip; correcto para esta entrega. |
| 21 | Cumplido | Guion, informe y capturas en `docs/web-comefeliz/pruebas/`. Su `qa.js` reproduce su `informe.json` byte a byte y mis mediciones coinciden. |

## 2) Qué ejecuté y qué salió

- **Su `qa.js`** sobre la copia: 17 líneas, idénticas a su informe. Los «17 en verde» son reales, pero su «sin JS» solo quita los `<script>` y no abre los `<details>`.
- **Mi matriz** (`mi-qa.js`): 360×640, 390×844, 768×1024, 1120×800 y 1440×900, con JS, con movimiento reducido y con JavaScript apagado de verdad.
  - Desborde: 0 en los 15 casos, también quitando el `overflow-x: clip` del `body`; ningún elemento se sale del ancho.
  - Consola y red: 0 errores, 0 avisos, 0 respuestas 4xx.
  - Peso inicial: 182 773 B con JS y 172 167 B sin JS (sin comprimir). Con el favicon (4 140 B) son unos 186,9 KB, bajo los 250 KB.
  - Búsqueda de «28», «58», «USD», «$», teléfonos y `wa.me`: vacía en `innerText`, con FAQ abierta y con menú abierto. En `textContent` solo salta un falso positivo («18.» + espacios + «05»). Ningún `href` lleva teléfono.
- **Precios** (`mi-rutas.js`, interceptando `planes.json`):
  - `true` + `null`: «Consultar precio».
  - `true` + número: «US$150 | US$18.75 por semana» y pie con USD.
  - `false` + número, `"true"` como cadena, o precio como cadena: «Consultar precio».
  - `planes.json` con 404: estado de lanzamiento, sin errores.
- **Formulario**: con JS y vacío salen cinco errores y el foco va a Nombre. «Avísame» lleva a `?motivo=avisame#formulario` con la opción preseleccionada.
- **Sincronía del teléfono** (`sinc.js`): aquí salió el fallo 2 de la lista.

Guiones, registros y capturas están en `/tmp/claude-0/s/955045635210/scratchpad/` (`guiones/`, `capturas/`, `mi-qa.log`, `mi-qa-nojs.log`, `mi-rutas.log`).

## 3) Lo que queda

1. **Punto 4, prueba en teléfonos reales.** La hace Marcos o quien tenga los dispositivos; se anota en `docs/web-comefeliz/ESTADO.md`, fila 4.
   - Cambio: en Chrome de Android y Safari de iOS, con JavaScript desactivado, pulsar «Preparar mensaje» sin marcar la edad y luego con todo marcado; anotar si se abre el correo.
   - Aceptación: los dos resultados constan con modelo y versión. Si alguno no abre el correo, el enlace `mailto:` de `index.html:301` queda como vía declarada.

2. **El teléfono va un paso por detrás en móvil.** `web/app.js:85`. Fuera del dictamen, pero visible: a 390×844 el teléfono dice «Comida» mientras debajo se lee entero «Ejercicio · 160+ ejercicios» (captura `/tmp/claude-0/s/955045635210/scratchpad/capturas/390-js-fijada-a.png`). Falla en 3 de 5 muestras a 360, 7 de 8 a 390 y 9 de 9 a 768; a 1120 y 1440, 0.
   - Cambio: `{ rootMargin: '-45% 0px -45% 0px' }` → `{ rootMargin: w.matchMedia('(min-width: 1120px)').matches ? '-45% 0px -45% 0px' : '-72% 0px -28% 0px' }`.
   - Aceptación: a 360×640, 390×844 y 768×1024, bajando y subiendo, siempre que el subtítulo de un paso esté entero entre el borde inferior del bloque fijo y el 70 % del alto, `data-activo` es ese paso. Probé el parche: 0/5 a 360 y 0/8 a 390 en ambos sentidos; a 768 se me cortó la prueba por tiempo.

3. **La duración se arrastra a otro motivo.** `web/app.js:112`. Entrando por `?plan=coach&duracion=12` y cambiando a «Otra consulta», el correo dice «Me interesa Otra consulta (12 semanas).».
   - Cambio: añadir tras la línea 112 `if (interes) interes.addEventListener('change', function () { duracionCampo.value = ''; });`. No lo probé.
   - Aceptación: con esa URL, al cambiar el desplegable a cualquier otra opción el mensaje sale sin paréntesis.

4. **El pie «Precios en USD» no se recalcula.** `web/app.js:215`. Solo afecta cuando haya precios: si un tramo tiene cifra y se cambia a otro sin cifra, el pie sigue diciendo «Precios en USD» sin ningún precio a la vista.
   - Cambio: sacar esa línea a una función `piePlanes()` que ponga el texto con USD si existe `[data-con-precio="si"]` y el de lanzamiento si no; llamarla desde `aplicar()` y al final de `pintarPlan()`.
   - Aceptación: con solo coach de 8 semanas con precio, al pasar a 4 semanas el pie vuelve a «Los resultados son individuales. Para mayores de 18.».

5. **Rama al día otra vez (opcional).** Fusionar `origin/claude/expo-calorie-counter-app-8ltevm` (2 commits de docs).
   - Aceptación: `git merge-base --is-ancestor origin/claude/expo-calorie-counter-app-8ltevm origin/claude/web-comefeliz` devuelve 0.

Los puntos 2 a 4 son tres cambios pequeños en `web/app.js`; con ellos y la prueba del punto 1 anotada, queda aceptado.
