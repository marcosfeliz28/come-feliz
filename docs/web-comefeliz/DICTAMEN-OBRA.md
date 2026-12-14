# Dictamen a la sesión de obra · entrega a46b2a6d (14-dic-2026)

Revisado por Fable (asesor) sobre el borrador de Claude. Fable abrió la página con Playwright a 360, 390 y 1440 px. Comprobó que no hay desplazamiento horizontal, que los contrastes coinciden con el §2 y que las fuentes pesan 110 KiB en total (96,6 KB sin la cursiva). Esa pasada no sustituye tu tarea C. **Estado: corregir.** Haz los puntos en orden: primero 0, luego de A a E. Deja todo en una sola reentrega en `claude/web-comefeliz` y marca cada número en `docs/web-comefeliz/ESTADO.md`.

Decisiones de Marcos (14-dic, 11:50):
- El reto es de **21 días**.
- Los videos de la biblioteca (generados con IA) **sí** van dentro del teléfono, nunca como «reales» ni como clientes.
- `/data` es «Datos de alimentos».

Sobre `noindex` (punto 16): **ponlo** mientras la publicación no esté autorizada.

## Lista de correcciones

### A. Bloqueantes

**0. Poner la rama al día.** Rama `claude/web-comefeliz`.
- Cambio: fusionar `origin/claude/expo-calorie-counter-app-8ltevm` antes de tocar nada.
- Aceptación: `docs/web-comefeliz/CORRECCIONES-DOT-1.md` existe en la rama y `PLANO-MAESTRO.md` trae la nota «Correcciones 14-dic 11:40».

**1. Reto de 21 días.**
- `web/index.html:116`: `<p class="cifra">21 <span>días</span></p>`.
- `:199-205`: `data-plan="reto21"`, `id="plan-reto21"`, «Reto de 21 días», «Secado o aumento · 21 días», `href="?plan=reto21#formulario"`.
- `:304`: `<option value="reto21">Reto de 21 días</option>`.
- `web/datos/planes.json:50-54`: `"id": "reto21"`, «Reto de 21 días» / «21-day challenge», `"dias": 21`.
- `web/app.js:109`: borrar la línea; la línea del plan sale de `plan.linea`.
- `web/datos/LEEME.md:9`: «Reto de 21 días».
- Aceptación: `grep -rn "28" web/index.html web/app.js web/datos` no devuelve nada, y el botón del Reto sigue yendo al formulario, nunca al WhatsApp de coaching.

**2. Cifra de ejercicios.** `web/index.html:100`.
- Cambio: `<p class="cifra">160+ <span>ejercicios</span></p>`.
- Aceptación: no aparecen «58», «videos» ni «~» en la página.

**3. Precios fuera del archivo público.** `web/datos/planes.json:32-34, 43-45, 54, 61, 73`, `web/app.js:181` y `LEEME.md`.
- Cambio: renombrar `precio_referencia` a `precio` con valor `null` en los nueve tramos. `app.js` pinta cifra solo si `precio_confirmado === true` y `precio` es número. Quitar del `_leeme` la frase de los precios de referencia. Mover `LEEME.md` a `docs/web-comefeliz/`.
- Aceptación: `grep -nE "150|285|330|128|242|280|: ?(30|70)\b" web/datos/planes.json` no devuelve nada. Con `precio_confirmado: true` y precios en `null` se sigue leyendo «Consultar precio».

**4. Formulario sin JavaScript.** `web/index.html:287` y `web/app.js` (bloque del formulario).
- Cambio: quitar `novalidate` del HTML y ponerlo desde `app.js` (`form.noValidate = true`). Añadir bajo `[data-ruta]` un enlace visible `mailto:soporte@comefeliz.app` como alternativa.
- Aceptación: con JavaScript apagado, pulsar «Preparar mensaje» sin marcar «Soy mayor de 18» no envía. Probar el envío sin JavaScript en Chrome de Android y Safari de iOS y anotar el resultado.

**5. `/data` y `/privacy`.**
- `web/index.html:266`, respuesta literal: «Puedes borrar tu cuenta en /delete-account. En /privacy explicamos qué datos usa la app y cómo se tratan.», con los dos enlaces.
- `:347`: «Tus datos» → «Datos de alimentos».
- Aceptación: `/data` aparece una sola vez en la página, en la columna Legal del pie.

**6. Pie de planes.** `web/index.html:235` y `web/app.js` (`aplicar`).
- Cambio: texto por defecto «Los resultados son individuales. Para mayores de 18.». Con precio confirmado y pintado, JavaScript lo cambia a «Precios en USD. Los resultados son individuales. Para mayores de 18.».
- Aceptación: en lanzamiento, «USD» no aparece en la página.

**7. `DICTAMENES.md`.** `docs/web-comefeliz/DICTAMENES.md`.
- Cambio: encabezar con «CORRECCIONES-DOT-1.md (11:40) y las decisiones de Marcos de las 11:50 reemplazan estos dictámenes». WC1 pasa a «corregir» y WC5 a «aceptado con cambios». Tachar las observaciones 1, 4 y 6. WC2, WC3 y WC4 pasan a «entregados en `chatgpt/visual`, en corrección».
- Aceptación: ninguna frase del archivo contradice CORRECCIONES-DOT-1; no quedan «58 videos» ni «sin entregar».

### B. Textos: claves de WC1 corregidas, literales

**8. FAQ.** `web/index.html:264-265`.
- `:265`: pregunta «¿Prometen resultados?»; respuesta «No. Los resultados son individuales y dependen de múltiples factores.».
- `:264`: «Marcos Feliz es Coach de fitness y de transformación. No es médico ni nutricionista. Come Feliz no ofrece consejo médico ni nutricional clínico.».
- Aceptación: no quedan «garantía» ni «atención clínica».

**9. Lema.** `web/index.html:7, 62` y banda de descarga (`:245-251`).
- Cambio: `:62` y la meta descripción dicen «Registra calorías y macros con comida dominicana. Lleva tu diario y tus rutinas.». Añadir esa misma línea en la banda de descarga, entre el título y el estado.
- Aceptación: el texto es idéntico en los tres sitios; la meta descripción no añade «Planes con coach».

**10. Resto de claves.**
- `:117`: «Retos y planes con coach.».
- `:129`: «Un plan que se adapta <em>a ti</em>.».
- `:285`: «Se abrirá tu correo con el mensaje listo para enviar a soporte@comefeliz.app.».
- `:220`: dos párrafos. Primero «1 mes · Orientación general de calorías y macros con comida dominicana.». Después, en párrafo propio, «No es un plan dietético clínico ni sustituye a un profesional de la salud. No está pensado para embarazo, enfermedades ni trastornos alimentarios.». Igualar `planes.json:69-70`.
- `web/app.js:192`: «Hola, me interesa {plan} ({duración}).», sin artículo y sin paréntesis cuando no hay duración.
- Aceptación: cada texto coincide carácter a carácter con CORRECCIONES 6, 19, 20, 24 y 26.

### C. Comportamiento y maqueta

**11. Ruta de motivos que no son planes.** `web/app.js:107-112`.
- Cambio: un id que no esté en `planes[]` devuelve `null`, y el envío va por correo.
- Aceptación: con WhatsApp de coaching simulado como confirmado, «Avísame» y «Otra consulta» abren `mailto:`.

**12. Pieza fijada en móvil.** `web/estilos.css:239-248`.
- Cambio: el bloque fijo cubre desde el borde superior (`top: 0`, con relleno para la barra) y deja 16 px o más bajo el teléfono.
- Aceptación: a 360 y 390, en cualquier punto del recorrido, no se ve texto de los pasos por encima del teléfono y nada lo toca.

**13. Barra sobre el hero.** `web/app.js:15-29`.
- Cambio: el estado `sobre-noche` debe ser correcto en la primera pintura. Recalcular en `load`, al cargar las fuentes y en `resize`, o marcarlo en el HTML, ya que el hero es noche.
- Aceptación: captura a 360, 390 y 1440 recién cargada, sin scroll, con la barra en noche y texto crema.

**14. Etiquetas de macros.** `web/estilos.css:229-231, 254-255`.
- Cambio: separación entre barras suficiente para la etiqueta (32 px o más), o etiqueta al lado.
- Aceptación: a 1440 se leen «Proteína», «Carbohidratos» y «Grasa» completas.

**15. Zonas táctiles.** `web/estilos.css`.
- `.barra__logo`: `min-width: 48px`.
- `.casilla label`: ocupa los 48 px de alto de la fila (`display: flex; align-items: center; min-height: 48px`).
- `.pie__columnas a`: `min-width: 48px`.
- `.faq .enlace`: relleno vertical hasta 48 px, o constar como excepción de enlace en línea.
- Aceptación: una medición con Playwright a 360 no lista ningún `a`, `button`, `summary`, `select` ni etiqueta de casilla o chip por debajo de 48×48, incluido el menú abierto.

### D. Meta

**16. Etiquetas.** `web/index.html:6-9`.
- Cambio: añadir `link rel="canonical"` a `https://comefeliz.app/`, `og:title`, `og:description`, `og:type`, `og:url`, `og:locale` `es_DO`, `og:site_name` y `twitter:card`.
- `og:image`: solo una tarjeta tipográfica de 1200×630 con logo y titular sobre noche. Ninguna foto hasta que Marcos entregue la del plato.
- Recomendación mía, la decides tú: `meta robots noindex` mientras la publicación no esté autorizada.
- Aceptación: las etiquetas existen y sus textos son los del punto 9; no hay imagen de persona ni de plato generada.

### E. Menores

**17. Interlineado y tracking del §3.** `web/estilos.css:112-117`.
- Cambio: hacerlos fluidos hasta display 0,98 / −0,025 em, título 1,04 / −0,02 em, subtítulo 1,15 y entradilla 1,45.
- Aceptación: medidos a 1440 dan esos valores.

**18. Fuentes.** `web/fuentes/`.
- Cambio: medir el subconjunto latino de la cursiva de Source Serif 4. Si el total queda en 150 KB o menos, cargarla y devolver la cursiva a `em`; si no, anotar la cifra. Añadir un `PROCEDENCIA.md` con versión de origen, orden de subconjunto y nota sobre el nombre reservado «Source» que figura dentro del archivo.
- Aceptación: el peso total consta por escrito con su orden de medición.

**19. Pie.** `web/estilos.css:371` y `web/index.html:349`.
- Cambio: «COME FELIZ» llena el ancho de la envoltura a 1440. «EN» deja de depender de `title`: texto visible «EN (próximamente)» o se quita hasta que exista.
- Aceptación: a 1440 el rótulo va de margen a margen, con tolerancia del 5 %.

**20. Clip de Ejercicio.** Ya está autorizado; no es obligatorio en esta entrega.
- Cuando se añada: solo dentro de `.telefono__pantalla[data-pantalla="ejercicio"]`, mudo, en bucle, de 600 KB como máximo, cargado al llegar al paso, y con póster fijo si hay movimiento reducido o ahorro de datos. Ningún texto lo llama «real» ni lo presenta como cliente.

**21. Tarea C (Playwright), sigue pendiente de obra.** Dejar guion y capturas en el repo, tras los puntos 0 a 16.
- Anchos 360, 390, 768, 1120 y 1440, con y sin JavaScript, y con movimiento reducido.
- Aceptación:
  - `scrollWidth` igual a `clientWidth` en todos.
  - Cero errores de consola.
  - Mediciones de los puntos 12 a 15 en verde.
  - Peso inicial anotado frente a los 250 KB.
  - Una búsqueda de «28», «58», «USD», «$» y cualquier teléfono sobre `document.body.innerText` devuelve vacío.
