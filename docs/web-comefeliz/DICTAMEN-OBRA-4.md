# Dictamen a la sesión de obra · ronda 4 (dictamen 2 + inglés), 14-dic-2026

Fable reprodujo todas tus pruebas byte a byte y añadió las suyas: 4 estados de datos × 2 idiomas, 5 anchos con y sin JS, y la sincronía del teléfono con la rueda. **El dictamen 2 y casi todo el 3 quedan cumplidos.**

Queda **un cambio obligatorio**: una regresión en `app.js:274`. La variable `t` tapa la función de traducción y, con datos encendidos, ni la nota de ruta ni los casos se pintan. Tus pruebas no la detectan. Con ese arreglo verificado, queda **ACEPTADO**.

## 1) Tabla

**A · Dictamen 2 (`3698fd73`)**

| Punto | Estado | Evidencia |
|---|---|---|
| 2 · Teléfono sincronizado | Cumplido | Con rueda real en pasos de 24 px, bajando y subiendo, más 8 saltos bruscos: 0 fallos a 360×640 (18 muestras), 390×844 (27), 768×1024 (35) y 1120×800 (179). En `/en/`, 0 fallos a 360 y 390. Comprobé `data-activo` y la pantalla visible. |
| 3 · Duración | Cumplido | Capturé el `mailto:` real entrando por `?plan=coach&duracion=12`: «Plan con coach (12 semanas)»; al pasar a «Otra consulta» o «Plan glúteos» sale sin paréntesis; al volver a coach recupera las 12 semanas. Igual en inglés. |
| 4 · Pie «Precios en USD» | Cumplido | Con precio solo en coach de 8 semanas: pie con USD; a 4 semanas vuelve a «Los resultados son individuales. Para mayores de 18.»; de vuelta a 8, USD otra vez. En inglés igual. |
| 1 · Fila en `ESTADO.md` | Cumplido | `ESTADO.md:46` la marca pendiente para Marcos o Claude PC; en `:53-60` están los pasos y la tabla vacía para Chrome de Android y Safari de iOS. |

**B · Dictamen 3 (`a5c7ef60`, `3b33d771`)**

| Punto | Estado | Evidencia |
|---|---|---|
| Sin español en `/en/` | Cumplido | Ninguna de las 5 cadenas en `innerText` con datos reales, con 404, con `true` + `null` y con todo simulado, con errores del formulario a la vista y FAQ abierta. Con `app.js` parcheado y casos, FAQ 1–3, método, rol, tiendas y herramientas pintados, tampoco. |
| Mensaje en inglés, con Cut/Bulk | Cumplido | «Hi, I’m Ana. / I’m interested in Coaching plan. / Goal: Cut. / Contact: … / I confirm that I’m 18 or older.» Los cuatro chips dan Cut, Bulk, Glutes y Not sure; en español, Secado, Aumento, Glúteos y No lo sé. Asunto «Come Feliz: Coaching plan». |
| Intl según idioma | Cumplido | `/en/`: «$100» y «$12.50 per week». `/`: «US$100» y «US$12.50 por semana». |
| «Cut or bulk» en `planes.json` | Cumplido | `reto21.detalle.en`. La página sigue pintando «Cutting or muscle gain · 21 days» (`en/index.html:219`), que es el retoque 3 de Dot. |
| Cabecera a 390 | Cumplido | «View plans» y «Come Feliz» en 1 línea; logo 29–163, botón 175–309, menú 321–369, dentro de la píldora 12–378 y sin solaparse. A 360 el nombre se oculta. |
| El español no se rompe | **Parcial** | En lanzamiento, todo bien. Se rompe al encender datos; ver la regresión abajo. |
| Rutas desde `/en/` | Cumplido | 200 en favicon, 3 fuentes, `estilos.css`, 2 logos, `app.js` y `/datos/planes.json`. La página pide `/datos/planes.json`, no `/en/datos/…`. 0 respuestas 4xx. |
| `true` + `null` | Cumplido | «Ask for pricing» en los 5 planes, sin «USD» ni «$». |
| «Notify me» y «Other inquiry» | Cumplido | Con las dos líneas de WhatsApp simuladas van a `mailto:soporte@comefeliz.app`; coach va a `wa.me` de coaching y el reto a su propio número. También entrando por `?motivo=avisame`. |
| Sin desbordamiento | Cumplido | 0 en 360, 390, 768, 1120 y 1440, en `/` y `/en/`. Con JS quité el `overflow-x: clip` y abrí FAQ y errores: 0 elementos fuera. Con JavaScript apagado de verdad, página y `#menu`: 0 elementos fuera (ahí con el `clip` puesto). |
| noindex y hreflang | Cumplido | `noindex, nofollow`, `canonical` a `/en/`, `hreflang` es y en en las dos páginas, selector ES · EN en ambos pies. |

**La regresión.** `web/app.js:274` declara `var t = i.tienda_publicada…` dentro de `aplicar()`, y eso tapa la función de traducción `t()` nueva.
- Las líneas 300 (`t('retrato', …)`) y 323 (`t('ruta', …)`) lanzan un `TypeError` que el `.catch` vacío de la 330 se traga; la consola queda limpia.
- Con WhatsApp de coaching encendido, `[data-ruta]` no cambia y sigue diciendo que se abrirá el correo, aunque el botón ya lleva a WhatsApp.
- Con un caso con nombre, no se pinta ningún caso ni las FAQ 1–3 confirmadas.
- Pasa en `/` y en `/en/`. Con el `app.js` de `3698fd73` las mismas pruebas funcionan.
- Probé el arreglo (renombrar la variable): todo se pinta bien en los dos idiomas, 0 errores y 0 desbordamiento a 360, 390 y 1440.

**Textos EN.**
- `web/en/index.html` es idéntico byte a byte a la entrega de Dot `dbb61290`: no lleva ninguno de los retoques de HTML (1, 2, 3, 7, 8) ni texto nuevo.
- `T.en` en `app.js` ya lleva los retoques 4, 5 y 6: pie «For adults 18 and older», «Order on WhatsApp», los tres errores y «Get it on Google Play».
- El resto de `T.en` coincide con `TEXTOS-EN.md` de Dot, salvo `porSemana` («ˍper week», adaptación de «{price} per week»).

## 3) Lo que queda para la obra

1. **Obligatorio · `web/app.js:274` y `:277`.** Renombrar la variable local: `var t = i.tienda_publicada || {}` → `var tp = …`, y `t[k] === true` → `tp[k] === true`.
   - Aceptación, en `/` y `/en/`, sin errores:
     - Con WhatsApp de coaching simulado, `[data-ruta]` dice «Si el plan tiene WhatsApp confirmado…» / «If WhatsApp is available for this plan…».
     - Con un caso simulado con `nombre` y una FAQ confirmada, `[data-casos]` es visible, el `alt` es «Retrato de X» / «Portrait of X», el título pasa a «Historias reales, con permiso.» / «Real stories, shared with permission.» y hay 6 `details`.
   - Añadir ese caso y la lectura de `[data-ruta]` a `pruebas/ronda3-en.js`, en los dos idiomas.

2. **Menor · `docs/web-comefeliz/ESTADO.md:91`.** «Qué falta» n.º 4 sigue diciendo «Versión en inglés (`/en/`)». Cambiarlo a «Integrar los 9 retoques de `CORRECCIONES-DOT-5`».
   - Aceptación: la lista no contradice la fila WC6.

3. **Opcional, ya estaba antes · `web/app.js:214`.** Tras un envío fallido, al escribir en «WhatsApp o correo» y pulsar un chip de objetivo, el error se borra al perder el foco, la página sube 30 px y el clic se pierde. Ocurre también con el `app.js` de `3698fd73`; lo vi con ratón, en táctil no lo probé.
   - Cambio: borrar el error en `input` en vez de en `change`.
   - Aceptación: tras enviar vacío, escribir en contacto y pulsar «Secado» / «Cut» deja el chip marcado al primer clic.

**Observaciones sin acción de la obra**
- Sin JS, el formulario inglés envía los valores en español (`objetivo=secado`, `mayor_de_18=sí`). Viene así del HTML de Dot.
- El enlace «ES» del pie inglés no lleva `hreflang` ni `lang`; el «EN» del español sí.
- La prueba en teléfonos reales (A1) sigue pendiente de Marcos o Claude PC.

Con el punto 1 hecho y verificado queda ACEPTADO.

---
**Cierre (14-dic, 15:45 UTC): ACEPTADO.** Claude repitió sobre `f5e6d5c5` la prueba de la regresión que escribió Fable (`t2.js`): 5 estados × 2 idiomas, todos correctos. Con WhatsApp encendido la nota de ruta cambia; los casos con nombre se pintan con «Retrato de X» / «Portrait of X»; la FAQ confirmada sale (6 `details`). Quedan solo los 9 retoques de texto EN de Dot y la prueba en teléfonos reales.

**Integración de WC6 (ab4bae8f), 14-dic 16:15 UTC: ACEPTADA.** `web/en/index.html` es igual a la entrega de Dot `574e6010`, salvo dos `value` de formulario que pasan a ASCII (`no-lo-se`, `si`). El cambio es el mismo en la página española y `app.js` usa la etiqueta visible, no el `value`. El informe EN de Playwright no muestra desbordes, fallos de contraste ni errores de consola.
