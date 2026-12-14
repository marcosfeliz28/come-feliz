# Correcciones a Dot · ronda 4 (14-dic-2026, 14:10 UTC)

Fable verificó tu ronda 3 en una copia limpia. **El bloqueo está resuelto:** la fuente llega íntegra, los cuatro PNG se reproducen con el mismo SHA-256 y `verify.js` falla cuando se altera un PNG o un TTF. Muy buen trabajo.

Van **8 de 11 cumplidos**. Quedan 3 retoques pequeños: el velo del hero a 1440, la retícula del teléfono a 1440 y 390, y la tabla de seguimiento de la ronda 2. Haz esos tres y luego pasa a **WC6, la web en inglés**.

## 1) Los 11 puntos

| # | Estado | Evidencia |
|---|---|---|
| 1 · Fuente | Cumplido | `SourceSerif4-Variable.ttf` pesa 1.204.208 bytes, sus 21 tablas caben en el archivo y todas las sumas de control cuadran. `fc-scan` ve 30 instancias con ejes `wght` 200–900 y `opsz`. Se añadieron los estáticos Regular y Semibold, que son los que usa el render. `Source Serif 4:weight=180` resuelve a `SourceSerif4-Semibold.ttf` (peso 180), no a Regular. Los cuatro PNG y los cuatro controles regenerados dan el mismo SHA-256 que el repo. |
| 2 · `verify.js` y README | Cumplido | Genera en un directorio temporal, compara los cuatro SHA y no toca los versionados. Exige archivo, estilo y peso resueltos. El README ya no fija porcentajes. Falla con el TTF truncado a 786.444 bytes y pasa con el corregido. Pega menor, no bloquea: sus `layoutChecks` son constantes (`132 - 104 >= 16`), no medidas del PNG. |
| 3 · Cajas de tienda, confirmado-1440 | Cumplido | Cajas en `y+200`; quedan unos 60 px bajo «bolsillo.» y no tocan el titular. |
| 4 · Guía de alimentación, 390 | Cumplido | Medido en píxeles: 19 px libres entre botón y texto en lanzamiento y 17 px en confirmado (umbral 16). «Compra dentro de la app» queda separada del aviso. |
| 5 · Selector y menú, 390 | Cumplido | «4», «8 semanas» y «12» comparten línea base (`y+280`). «Contacto» queda 32 px bajo el botón del menú. |
| 6 · Teléfono | Parcial | La aceptación escrita se cumple: nada se sale de su tarjeta en los cuatro PNG. Pero en 390 la píldora «Ver planes» toca la segunda barra del paso 4 (0,25 px de separación) y el ▶ queda a 3,4 px de la barra. En 1440 las tarjetas siguen en x 184–744, cuando las columnas 2–5 son 182–598; solo se movió el teléfono, a 828–1108 (las columnas 7–10 son 732–1148). |
| 7 · Hero | Parcial | Hueco y velo se distinguen en los cuatro PNG y el README lo documenta. En 1440 el velo al 70 % acaba en x=1040 y «Cuenta lo que importa.» llega a x≈1178: «ta» cae sobre la franja de medio velo y el punto final sobre el hueco claro, crema sobre beige. Además hay una franja más clara en 840–980 antes de una más oscura en 980–1040. En 390 está bien. |
| 8 · Casillas y glifos | Cumplido | Casillas dibujadas con `R(…)` en 1440; ▶, − y × son trazados. Cero glifos rotos en los cuatro PNG. El «+» de las preguntas sigue siendo texto y sale bien. |
| 9 · FAQ y cruce | Cumplido | `docs/entregas-dot/` y `assets/` son idénticos byte a byte (`cmp`). Las seis citas `rama@commit:ruta` abren. «ficha o web» y «hasta decisión» solo aparecen citadas en los archivos de evidencia y en dos documentos ajenos a esta entrega. |
| 10 · WC5 C07 | Cumplido | C07 = «No», con «Rechazar la captura si aparece una persona generada». Siete filas con Sí o No. |
| 11 · Seguimiento | Parcial | La fila «32» suelta se quitó, y `CORRECCIONES-DOT-2-EVIDENCIA.md` y la fila 13 de la ronda 1 se corrigieron. Pero la tabla «reentrega ronda 2» de `docs/SEGUIMIENTO-DOT.md` no cambió: las filas 8, 9, 12 y 15 siguen en «EJECUTADO Y PROBADO» con el commit `85b4b960` y los textos viejos («sin tapar texto», 400/600 resuelven). La tabla de la ronda 3 dice «PROBADO LOCAL Y CONTRA REMOTO» y al lado admite que la prueba remota reutilizó copias locales. |

## 2) Qué ejecuté y qué salió

Trabajé en una copia de `git archive` en `/tmp/claude-0/s/955045635210/scratchpad/dot4-work`; el repo no se tocó.

- **`npm ci`:** pasa, 0 vulnerabilidades.
- **`node generate.js`:** termina bien. Los cuatro PNG coinciden con los versionados y con los de `dot4/`:
  - lanzamiento-390: `85bdcc62…`
  - lanzamiento-1440: `63c0eeb0…`
  - confirmado-390: `5ed51312…`
  - confirmado-1440: `0e91cdcc…`
- **`node verify.js`:** PASS, y los archivos versionados quedan intactos. Con `COME_FELIZ_WRITE_CONTROLS=1` los cuatro controles salen idénticos a los del repo.
- **Fuente:** las sumas de control de los tres TTF de Source Serif cuadran y la cadena de versión es «4.005». `fc-match` con el `fonts.conf` del repo da 400 → Regular y 600 → Semibold; IBM Plex 600 → SemiBold.
- **PNG alterado:** cambié un píxel en cada uno de los cuatro PNG, uno por vez. Las cuatro veces salió con error y nombró el archivo.
- **TTF alterado:** trunqué a 200.000 bytes y cambié un bit en cada uno de los cuatro TTF. Las ocho veces salió con error («incompleta» o «no coincide con el SHA-256»). Sin Semibold, `verify.js` y `generate.js` dan «Falta fuente versionada». Con Regular copiada sobre Semibold, también falla.
- **Interruptores de Dot** (`VERIFY_TAMPER`, `FONT_CASE=truncated` y `missing`): los tres salen con error.
- **Revisión visual:** los cuatro PNG por tramos, con ampliación del teléfono 390, la tarjeta del coach y el final del titular en 1440.
- **No pude:** comparar los TTF con la descarga oficial de Adobe. Solo puedo decir «íntegro y coherente», no «oficial verificado».

## 3) Lo que queda

1. **`maquetas/generate.js`, hero de 1440.** Llevar el velo al 70 % hasta x=1220 como mínimo (`R(0,y,1220,920,C.noche,0,.70)`), y empezar el bloque claro y la franja de transición a partir de ahí. Quitar la franja clara de 840–980: una sola transición de oscuro a claro. Regenerar los PNG y actualizar los SHA. Aceptación: todo el titular, punto final incluido, sobre el velo oscuro; el hueco sigue viéndose a la derecha; `verify.js` PASS.
2. **`maquetas/generate.js`, sección 01 y función `Phone`.** En 1440, estrechar las tarjetas de Áreas a x 182–598 (ancho 416) y colocar el teléfono dentro de 732–1148, alineado a 732 o centrado. En 390, dejar al menos 6 px entre la segunda barra del paso 4 y la píldora (más altura de tarjeta, o quitar esa barra en el paso 4) y al menos 8 px entre la barra y el ▶. Aceptación: medidas comprobables en el SVG y nada se toca dentro del teléfono en los cuatro PNG.
3. **`docs/SEGUIMIENTO-DOT.md`, tabla «reentrega ronda 2».** Filas 8, 9, 12 y 15: cambiar el estado a «FALLADO EN REVISIÓN; CORREGIDO EN RONDA 3» con el commit `d763746b` y quitar los textos viejos. En la tabla de la ronda 3, cambiar «PROBADO LOCAL Y CONTRA REMOTO» por «PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS». Aceptación: ninguna fila atribuye a `85b4b960` una prueba que la ronda 3 dio por fallada.

Opcionales, no bloquean:
- En `verify.js`, medir los `layoutChecks` sobre el PNG en vez de usar constantes.
- En confirmado-390, «referencia, no publicar» queda a unos 4 px del botón «Pedir por WhatsApp» en la tarjeta del coach: bajar el botón o acortar el texto.
