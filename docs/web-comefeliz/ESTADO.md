# Web comefeliz.app · Control (lo actualiza Claude)

| Pieza | Quién | Estado | Evidencia |
|---|---|---|---|
| Plano maestro «Sobremesa» | Fable + Claude | hecho, con correcciones de las 11:40 | `PLANO-MAESTRO.md` |
| Esqueleto de lanzamiento `web/` | Sesión de obra | **reentregado** con los 22 puntos de `DICTAMEN-OBRA.md` (20/22 verificados por Fable) y los puntos 2–5 de `DICTAMEN-OBRA-2.md` | rama `claude/web-comefeliz` |
| Archivo de datos con interruptores | Sesión de obra | hecho; precios en `null` | `web/datos/planes.json`, guía en `LEEME.md` |
| Fuentes (CF Serif redonda y cursiva, CF Sans) | Sesión de obra | hecho: 112 640 B (objetivo 150 KB) | `web/fuentes/PROCEDENCIA.md` |
| Tarea C (Playwright) | Sesión de obra | **pasa**, ver abajo | `pruebas/qa.js`, `pruebas/informe.json`, `pruebas/capturas/` |
| WC1 textos | ChatGPT | corregir | `CORRECCIONES-DOT-1.md`, `DICTAMENES.md` |
| WC6 versión en inglés | ChatGPT + obra | **integrada con los 9 retoques** (`574e6010`, 14-dic) | `web/en/index.html`, `pruebas/ronda3-en.js`, `pruebas/informe-en.json` |
| WC5 lista de capturas | ChatGPT | aceptado con cambios | ídem |
| WC2–WC4 | ChatGPT | entregados, en corrección | ídem |
| N1 tokens y tipografía | Nemotron | no ha llegado (sin rama) | `DICTAMENES.md` |
| Decisiones de Marcos | Marcos | pendientes las de abajo | — |
| Publicación en comefeliz.app | Claude | **NO autorizada**; la página lleva `noindex` | requiere orden de Marcos |

## Dictamen de obra (14-dic): estado de cada punto
| N.º | Punto | Estado | Cómo se comprobó |
|---|---|---|---|
| 0 | Rama al día | hecho | fusión de `origin/claude/expo-calorie-counter-app-8ltevm`; `CORRECCIONES-DOT-1.md` existe y el plano trae «Correcciones 14-dic 11:40» |
| 1 | Reto de 21 días | hecho | `grep -rn "28" web/index.html web/app.js web/datos` vacío; con WhatsApp de coaching simulado el Reto no va a wa.me (su línea es `retos`, sin número) |
| 2 | 160+ ejercicios | hecho | sin «58», «videos» ni «~» en la página |
| 3 | Precios fuera del archivo público | hecho | `precio: null` en los 9 tramos; `grep -nE "150\|285\|…"` vacío; `LEEME.md` movido a `docs/web-comefeliz/` |
| 4 | Formulario sin JS | hecho en Chromium | sin JS y sin marcar «Soy mayor de 18» el formulario no es válido y no navega; enlace `mailto:` visible bajo la ruta. **Pendiente:** probar en Chrome de Android y Safari de iOS reales (no hay dispositivo en la sesión) |
| 5 | `/data` y `/privacy` | hecho | FAQ 7 literal; «Datos de alimentos» en el pie; `/data` aparece una vez |
| 6 | Pie de planes | hecho | en lanzamiento no aparece «USD» (búsqueda sobre `innerText`); con precio pintado, JS pone «Precios en USD…» |
| 7 | `DICTAMENES.md` | hecho | encabezado de reemplazo; WC1 corregir, WC5 aceptado con cambios, WC2–4 en corrección; sin «58 videos» ni «sin entregar» |
| 8 | FAQ | hecho | «¿Prometen resultados?» y la respuesta de Marcos, literales |
| 9 | Lema | hecho | idéntico en hero, meta descripción y descarga (también en `og:description`) |
| 10 | Resto de claves | hecho | textos literales de CORRECCIONES 6, 19, 20, 24 y 26; aviso de la Guía en párrafo propio e igual en `planes.json` |
| 11 | Motivos que no son planes | hecho | con WhatsApp simulado: «Avísame» y «Otra consulta» → correo; «Plan con coach» → wa.me (control) |
| 12 | Pieza fijada en móvil | hecho | 360/390/768: 0 textos sobre el teléfono en 44 muestras; hueco mínimo bajo el teléfono 24 px |
| 13 | Barra sobre el hero | hecho | recién cargada, sin scroll: `sobre-noche` en los 15 casos (también sin JS: va en el HTML) |
| 14 | Etiquetas de macros | hecho | a 1120 y 1440 se leen «Proteína», «Carbohidratos» y «Grasa» completas, sin tocar la barra siguiente |
| 15 | Zonas táctiles | hecho | a 360, con menú cerrado y abierto: 0 elementos por debajo de 48×48 (enlaces en línea con relleno vertical) |
| 16 | Meta | hecho | `canonical`, Open Graph, `twitter:card`, `noindex, nofollow`; `og:image` tipográfica 1200×630 (`web/img/og-1200x630.png`, generada con `web/herramientas/og.js`), sin personas ni platos |
| 17 | Interlineado y tracking | hecho | a 1440: display 0,98 / −0,025; título 1,04 / −0,02; subtítulo 1,15; entradilla 1,45 |
| 18 | Fuentes | hecho | cursiva fija (400, opsz 60) de 16 060 B; total 112 640 B; `PROCEDENCIA.md` con origen, orden y nombre reservado (familias renombradas a CF Serif / CF Sans) |
| 19 | Pie | hecho | «COME FELIZ» ocupa el 98,4 % del ancho a 1440 (y a 360–1120); «EN (próximamente)» visible |
| 20 | Clip de Ejercicio | no hecho (opcional) | queda para cuando se elija el clip; reglas anotadas en el dictamen |
| 21 | Tarea C | hecho | ver abajo |

## Dictamen de obra, ronda 2 (`DICTAMEN-OBRA-2.md`)
| N.º | Punto | Estado | Cómo se comprobó |
|---|---|---|---|
| 1 | Formulario sin JS en teléfonos reales | **pendiente: lo hace Marcos o Claude PC** | rellenar la tabla de abajo |
| 2 | Teléfono un paso por detrás en móvil | hecho | `rootMargin` según ancho (`-72% 0px -28% 0px` por debajo de 1120). `pruebas/ronda2.js`: 0 fallos bajando y subiendo a 360×640 (10 muestras), 390×844 (14), 768×1024 (24), 1120×800 (104) y 1440×900 (120) |
| 3 | La duración se arrastraba a otro motivo | hecho | entrando por `?plan=coach&duracion=12`: «Otra consulta», «Avísame» y «Plan glúteos» dejan la duración vacía; al volver a «Plan con coach» recupera las 12 semanas |
| 4 | Pie «Precios en USD» no se recalculaba | hecho | función `piePlanes()` llamada desde `aplicar()` y al final de `pintarPlan()`. Con solo coach de 8 semanas con precio ficticio: 8 → pie con USD; 4 → «Los resultados son individuales. Para mayores de 18.»; vuelta a 8 → USD |
| 5 | Rama al día | hecho | fusión de `origin/claude/expo-calorie-counter-app-8ltevm` (conflicto en la sala resuelto conservando los dos mensajes) |

### Punto 1 · prueba en teléfonos reales (para Marcos o Claude PC)
Pasos: abrir la página con JavaScript desactivado → bajar al formulario → rellenar nombre, contacto, «Qué te interesa» y privacidad **sin** marcar «Soy mayor de 18» → pulsar «Preparar mensaje» (debe quedarse y avisar) → marcar la edad y pulsar otra vez (debe abrir el correo). Si el correo no se abre, vale el enlace `mailto:` visible bajo el título del formulario.

| Navegador | Modelo y versión del sistema | Versión del navegador | Sin la edad: ¿se queda y avisa? | Con todo marcado: ¿abre el correo? | Fecha y quién |
|---|---|---|---|---|---|
| Chrome de Android | | | | | |
| Safari de iOS | | | | | |

**Comprobación aparte, sin teléfono físico (no sustituye la tabla de arriba).** Dot, 14-dic, sin JavaScript, 390×844, `/` y `/en/`, sin cliente de correo real ni envío:

| Motor | Versión | Sin la edad: se queda, avisa y enfoca la casilla | Con todo marcado: intento `mailto:` | Enlace `mailto:` alternativo |
|---|---|---|---|---|
| Firefox (Gecko) | 153 | sí (`/` y `/en/`) | sí | sí |
| WebKit (WPE) | 26.5 | sí (`/` y `/en/`) | sí | sí |

12 de 12. Observación de Dot: WebKit serializaba el valor «sí» como «sÃ­» en el cuerpo del correo. Corregido en la obra: los `value` del formulario quedan en ASCII (`mayor_de_18=si`, `objetivo=no-lo-se`), sin cambiar las etiquetas visibles, en `/` y `/en/`.

## Dictamen de obra 3 (`DICTAMEN-OBRA-3.md`): inglés
| Punto | Estado | Cómo se comprobó |
|---|---|---|
| Rama al día | hecho | fusión de `origin/claude/expo-calorie-counter-app-8ltevm` (sala: se conservan los dos mensajes) |
| Ruta de datos válida desde `/en/` | hecho | `app.js` pide `datos/planes.json` relativo a su propio archivo: desde `/en/` pide `/datos/planes.json` |
| Cadenas según `lang` | hecho | diccionario `T.es` / `T.en` en `app.js`: precio, botones, pie, por semana, mensaje del botón y del formulario, asunto, errores, casos, ruta, FAQ 1–3 e insignias. Plan, método, rol y FAQ salen del campo del idioma de la página, nunca del otro |
| `Intl` según idioma | hecho | `es-DO` / `en-US` («$100» en inglés) |
| Objetivo del formulario | hecho | el mensaje usa la etiqueta visible del chip («Goal: Cut.»), no el `value` |
| «Cut or bulk» | hecho | `planes.json` → `reto21.detalle.en` |
| Cabecera a 390 | hecho | `white-space: nowrap` en botón y nombre: «View plans» y «Come Feliz» en una línea a 390 y 400 (y «Ver planes» en español) |
| Sin español en `/en/` | hecho | con datos reales, sin datos (404) y con datos simulados, con los errores del formulario a la vista y la FAQ abierta: ninguna de «Consultar», «Escríbenos», «Los resultados», «Completa», «Confirma» |
| Mensaje en inglés | hecho | botón: «Hi, I’m interested in Coaching plan (8 weeks).»; formulario: «Hi, I’m Test. / I’m interested in Coaching plan. / Goal: Cut. / Contact: … / I confirm that I’m 18 or older.» |
| Selector ES / EN | hecho | pie de `/`: «ES · EN» con enlace a `/en/`; `hreflang` en las dos páginas |
| Prueba completa en inglés | hecho | `QA_RUTA=en/ node pruebas/qa.js` → `pruebas/informe-en.json`: 17 de 17 en verde (desbordamiento 0, contraste, foco, zonas táctiles, teléfono fijado, macros, pie 98,4 %, búsqueda de «28», «58», «USD», «$» y teléfonos vacía, formulario sin JS y rutas). Español repetido: 17 de 17. Peso inicial 186,5 KB (es) y 186,3 KB (en) con JS |
| Textos finales de WC6 (`CORRECCIONES-DOT-5`, 9 retoques) | hecho | entrega de Dot `574e6010` copiada a `web/en/index.html`: misma estructura (clases, `id`, `data-*`, `name`, `for`, `value`, `href`, `src`); cambian «Your plate…», «Start yours», «Cut or bulk · 21 days», FAQ 7, `og:image:alt` y «I have read…». `TEXTOS-EN.md` coincide con `T.en` de `app.js` (0 «Ages 18», 0 «Available on Google Play»). `ronda3-en.js` y `QA_RUTA=en/ qa.js` repetidos |

## Dictamen de obra 4 (`DICTAMEN-OBRA-4.md`)
| N.º | Punto | Estado | Cómo se comprobó |
|---|---|---|---|
| 1 | Regresión: `var t` tapaba la traducción `t()` | hecho | `var tp` en `aplicar()`; además `aplicar()` corre fuera de la promesa (un fallo ya no lo traga el `.catch`) y el `t` del revelado pasa a `tit`. `pruebas/ronda3-en.js`, en `/` y `/en/` con WhatsApp, caso con nombre y FAQ confirmada simulados: `[data-ruta]` «Si el plan tiene WhatsApp confirmado…» / «If WhatsApp is available for this plan…», casos visibles, alt «Retrato de Ana Prueba» / «Portrait of Ana Prueba», título «Historias reales, con permiso.» / «Real stories, shared with permission.», 6 `details`, 0 errores. Contra el código viejo la misma prueba falla («t is not a function») |
| 2 | «Qué falta» n.º 4 | hecho | ahora dice «Integrar los 9 retoques de `CORRECCIONES-DOT-5`» |
| 3 | Error que se borraba al perder el foco | hecho | se borra en `input`. Tras enviar vacío, escribir en contacto y pulsar «Secado» deja el chip marcado al primer clic, en `/` y `/en/`; con el `change` viejo, no |

## Tarea C · resultado (14-dic, Chromium)
Anchos 360, 390, 768, 1120 y 1440 × con JS / con JS y movimiento reducido / sin JS (15 casos). Guion: `docs/web-comefeliz/pruebas/qa.js`; informe: `pruebas/informe.json`; capturas: `pruebas/capturas/`.
- `scrollWidth` − `clientWidth` = 0 en los 15.
- Errores de consola: 0.
- Contraste: 0 textos por debajo de 4,5:1 (3:1 en texto grande).
- Foco visible: 42–45 elementos recorridos con Tab, todos con anillo de 2 px.
- Peso inicial: 182 696 B con JS (164 460 B sin JS), frente a 250 KB.
- Búsqueda de «28», «58», «USD», «$» y teléfonos en `innerText`: vacía.
- Puntos 12–15: en verde (tabla de arriba).

## Qué falta
1. **Marcos:** precios, WhatsApp de coaching y de retos, qué incluye cada plan, método (plazos y canal), rol de Génesis, nombre final de «Guía de alimentación», respuestas de FAQ 1–3, foto real del plato del hero, retratos.
2. Capturas reales C01–C07 (WC5) y, si se quiere, el clip de Ejercicio (punto 20).
3. Probar el formulario sin JS en Android e iOS reales; medir LCP/CLS en 4G y fps en un Android de gama media.
4. ~~Integrar los 9 retoques de `CORRECCIONES-DOT-5`.~~ Hecho (`574e6010`). Dot hará además una comprobación del formulario sin JS en WebKit/Firefox, aparte de la prueba física.
5. Integrar N1 de Nemotron cuando llegue.
6. Decidir si se retira la carpeta antigua `web/landing/`.
7. Quitar `noindex` solo con orden de publicar.
