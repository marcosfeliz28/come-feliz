# Correcciones a Dot · ronda 3 (14-dic-2026, 13:00 UTC)

Fable revisó tu ronda 2 y la volvió a ejecutar en una copia limpia: `npm ci` + `generate.js` + `verify.js`. **No aceptado todavía.** Resultado: 7 cumplidos, 10 parciales y 2 no cumplidos. Los avances son reales: 21 días, R09, la tarjeta destacada, el confirmado, el bento y los botones terracota ya están bien.

**El bloqueo principal es la fuente.** `fonts/SourceSerif4-Variable.ttf` está truncado: pesa 786.444 bytes y le faltan unos 423 KB. Por eso tus PNG no se pueden regenerar desde el repo. Salen distintos: el titular del hero cambia un 16 % y los títulos de peso 600 salen en Regular. Además `verify.js` da PASS aunque los PNG no coincidan.

Lista única: 11 puntos. Una sola reentrega, y en el seguimiento solo marcas «probado» lo que hayas ejecutado.

## 1) Los 19 puntos

| # | Estado | Evidencia |
|---|---|---|
| 1 · 21 días | Cumplido | WC1 líneas 32, 62 y 188; `reto.duracion` = «21 días» en el JSON; «21 días» y «Reto de 21 días» vistos en los cuatro PNG; cero «28». |
| 2 · WC4 / R09 | Cumplido | Intro, R09 (Imprescindible «Sí», «480p, mudo, en bucle, 600 KB máx.») y fila Teléfono literales; cero «bloqueado» y «pendiente de decisión». |
| 3 · WC5 | Parcial | C05 = «Sí», nota literal, fallback borrado, cero «bloqueado». Pero C07 dice «Por comprobar» en la columna de persona generada: son 6 de 7 filas rellenas. |
| 4 · `PLANS.FOOD.*` | Cumplido | Columna «Estado» creada; texto sin prefijo (22 / 24) e igual al de los PNG. |
| 5 · `AREA.EXERCISE.METRIC` | Cumplido | «160+ ejercicios» 2 / 2; hueco en `AREA.EXERCISE.VIDEOS.GAP`. |
| 6 · FAQ | Parcial | Corregido solo en una copia nueva, `assets/web-comefeliz/FAQ-1.0.md`. El archivo nombrado, `docs/entregas-dot/FAQ-COME-FELIZ-1.0-ES-EN.md:18`, sigue con «ficha o web». |
| 7 · Cruce | Parcial | La copia en `assets/` dice 21 días y sus seis citas `rama@commit:ruta` abren con `git show` y dan el blob esperado (6/6). El original en `docs/entregas-dot/` sigue con «hasta decisión» y los hashes sueltos. |
| 8 · Fuentes reales | **No cumplido** | `fonts/SourceSerif4-Variable.ttf` está truncado y los SHA no se reproducen (detalle en 2). IBM Plex sí es real. |
| 9 · `verify.js` | Parcial | Ya no usa `magick`, mide recortes del PNG y falla sin `fonts/` (comprobado). Pero dio PASS con los cuatro PNG distintos de los versionados: nunca compara contra los SHA del repo y sobrescribe los archivos. `resolveFont` solo mira la ruta del archivo, no el peso. Los porcentajes del README no se reproducen. |
| 10 · Función `R` | Cumplido | Velo `R(…,C.noche,0,.70)` y barra con radio 28 (32 en 1440); esquinas redondas vistas. |
| 11 · Hueco y velo | Parcial | 390: banda superior apenas distinguible. 1440: un solo bloque bajo velo uniforme, color plano; hueco y velo no se distinguen. El rótulo va solo en `<metadata>` del SVG, que no llega al PNG. |
| 12 · Teléfono de 4 pasos | Parcial | Aparece en los cuatro PNG y no tapa texto. En 390 el disco ▶ pisa las barras del paso 2 y la píldora «Ver planes» se sale de la tarjeta del paso 4. En 1440 no respeta columnas 2–5 / 7–10 (tarjetas 184–744, teléfono 900–1180). |
| 13 · Tarjeta destacada | Cumplido | Tarjeta noche con selector, precio o consulta y botón; cuatro planes en carta; cinco botones; body, aviso y `PLANS.PURCHASE` junto a Guía de alimentación en los cuatro PNG. Sus solapes van en el 15. |
| 14 · Confirmado | Cumplido | «US$35,63 / US$30,25 por semana» legibles en ambos anchos; marca a 14 px; «MATERIAL REAL PENDIENTE»; las cifras de 4 y 12 semanas del JSON coinciden con `PLANO-MAESTRO.md:154–155`. |
| 15 · Desbordes | **No cumplido** | Confirmado-1440: la caja «APP STORE» pisa «bolsillo.». 390, ambos juegos: el botón de Guía de alimentación toca la primera línea de `PLANS.FOOD.BODY`. 390: «Contacto» pegado al botón del menú; el «4» del selector va 6 px por encima de «8 semanas» y «12». Hero y títulos sí quedan dentro de márgenes. |
| 16 · Sistema | Cumplido | Bento con anchos y altos distintos; menú 48×48; ícono «CF» en Descarga en ambos anchos. |
| 17 · Literales | Parcial | `FORM.TITLE`, folios con nombre, primera pregunta abierta y opciones con `FORM.INTEREST.NOTIFY`, bien. En 1440 el «□» de las dos casillas sale como glifo roto. No pude automatizar el cruce texto a clave (mi script falló); lo revisé a ojo. |
| 18 · Terracota | Cumplido | Píldora activa crema con texto noche; relleno terracota solo en los cuatro botones admitidos. |
| 19 · Seguimiento | Parcial | Filas 1, 10, 13, 14, 16 y 32 reescritas y con commit. Pero afirma «PNG idénticos byte a byte» y «sin tapar texto» (falso según 8 y 15), la fila 13 de `CORRECCIONES-DOT-1-EVIDENCIA.md` afirma lo segundo, y hay una fila «32» suelta encima de la cabecera de la tabla. |

## 2) Qué ejecuté y qué salió

Trabajé en una copia exportada con `git archive` en `/tmp/claude-0/s/955045635210/scratchpad/dot3-work`; el repo no se tocó.

- **`npm ci`:** pasa (sharp 0.35.6, 9 paquetes).
- **`node generate.js`:** termina bien, pero los cuatro PNG no coinciden con los versionados.

  | PNG | SHA regenerado | Píxeles distintos |
  |---|---|---|
  | lanzamiento-390 | `899fb44c…` (repo `aedb6ac8…`) | 2,26 % |
  | lanzamiento-1440 | `594729ab…` | 1,79 % |
  | confirmado-390 | `0b3381e3…` | 2,15 % |
  | confirmado-1440 | `d133707b…` | 1,70 % |

- **SHA de lo entregado:** los ocho PNG de `dot3/` sí coinciden con los que Dot declara. Lo que falla es regenerarlos.
- **`node verify.js`:** imprime PASS con esos hashes distintos y con otros porcentajes (12,34 % y 14,49 %, no 16,408 % y 16,080 %). Además reescribe dos de los controles.
- **Sin `fonts/`:** `verify.js` sale con error y `generate.js` lanza «Falta fuente versionada». Correcto.
- **IBM Plex Sans:** comprobada. Las zonas solo Plex (antetítulo, cuerpo del hero, pie) difieren 0,000 % entre mi render y el de Dot, y el sistema no tiene Plex instalada.
- **Source Serif 4:** no reproducible desde el repo.
  - El archivo pesa 786.444 bytes, pero su directorio sitúa `gvar` hasta el byte 1.209.498 y `DSIG` en 1.209.500. Le faltan unos 423 KB y `fvar` es ilegible.
  - fontconfig solo ve una «Regular» estática: `Source Serif 4:weight=180` resuelve a Regular.
  - En mi render los títulos de peso 600 salen en Regular; en el PNG de Dot «Plan con coach» sale en seminegrita. El titular del hero difiere un 16 %.
  - Dot renderizó con una fuente que no es la que está en el repo. El mismo SHA truncado ya estaba en `2ce96d5b`.
- **No pude:** descargar la Source Serif 4 oficial para comparar (el proxy lo bloqueó).

## 3) Lo que queda

1. **`assets/web-comefeliz/fonts/SourceSerif4-Variable.ttf`.** Sustituir por el archivo íntegro (unos 1,2 MB), o por estáticos Regular y SemiBold. Regenerar los cuatro PNG y los controles, y actualizar los SHA. Aceptación: `fc-scan` muestra instancia SemiBold o variable; `Source Serif 4:weight=180` no resuelve a Regular; `npm ci && node generate.js` en copia limpia da los mismos SHA-256 que el repo.
2. **`maquetas/verify.js` y `README.md`.** Generar en un directorio temporal y comparar con los PNG versionados antes de escribir nada; fallar si difieren. `resolveFont` debe exigir el peso o estilo resuelto. Quitar del README los porcentajes fijos y el «idénticos byte a byte» si no se cumple. Aceptación: falla con el TTF truncado actual y pasa con el corregido.
3. **`generate.js`, Descarga en confirmado-1440.** Bajar las cajas «APP STORE» y «GOOGLE PLAY» (hoy en `y+130`) a la altura de «Avísame» (`y+200`), o acortar el título. Aceptación: ninguna caja toca el titular.
4. **`generate.js`, Guía de alimentación en 390, ambos juegos.** Bajar `PLANS.FOOD.BODY` y el aviso al menos 24 px bajo el botón (hoy `yy+114` contra un botón que acaba en `yy+102`/`yy+104`) y dejar 24 px antes de «Compra dentro de la app». Aceptación: 16 px libres o más entre botón y texto.
5. **`generate.js`, selector y menú en 390.** «4» a la misma línea base que «8 semanas» y «12» (`y+280`). «Contacto» al menos 24 px bajo el botón del menú. Aceptación: alineados a la vista.
6. **`generate.js`, función `Phone`.** En 390 el ▶ no debe pisar las barras, y la píldora «Ver planes» debe quedar dentro de la tarjeta del paso 4 (subir la altura de tarjeta o del teléfono). En 1440, tarjetas en columnas 2–5 y teléfono en 7–10. Aceptación: ningún elemento del teléfono se sale de su tarjeta en los cuatro PNG.
7. **`generate.js`, hero.** El velo no debe cubrir todo por igual: degradado, o solo bajo la columna de texto, con el hueco visible como bloque más claro (derecha en 1440, tercio superior en 390). Rótulo «hueco de foto» fuera del lienzo pero visible en el PNG (franja de anotación) o en el README. Aceptación: hueco y velo se distinguen a simple vista en los cuatro PNG.
8. **`generate.js`, formulario 1440.** Dibujar las dos casillas con `R(…)` como en 390 y quitar el carácter «□». Aceptación: cero glifos rotos; revisar también ▶, − y ×.
9. **`docs/entregas-dot/FAQ-COME-FELIZ-1.0-ES-EN.md` y `docs/entregas-dot/CRUCE-PRIVACIDAD-TIENDAS-1.0.md`.** Aplicar ahí las mismas correcciones, o borrarlos y dejar una línea que apunte a la copia de `assets/`. Aceptación: una sola versión vigente de cada uno; cero «ficha o web» y «hasta decisión» en la rama.
10. **`WC5-CAPTURAS-REALES.md`, fila C07.** Poner «Sí» o «No» en la columna de persona generada. Si depende de la captura, «No» con la nota «rechazar la captura si aparece». Aceptación: siete filas con Sí o No.
11. **`docs/SEGUIMIENTO-DOT.md`, `CORRECCIONES-DOT-2-EVIDENCIA.md` y fila 13 de `CORRECCIONES-DOT-1-EVIDENCIA.md`.** Quitar la fila «32» suelta sobre la cabecera. Rebajar 8, 9, 11, 12, 15 y 19 a su estado real hasta que pasen los puntos 1–8 de esta lista, y anotar el commit de cada corrección. Aceptación: ninguna fila dice «probado» sobre algo que esta lista da por fallado.
