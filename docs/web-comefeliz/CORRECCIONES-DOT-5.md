# Correcciones a Dot · ronda 5 y WC6 (14-dic-2026, 14:45 UTC)

Revisión de Fable en copia limpia. **Ronda 4: ACEPTADA.** Las maquetas se reproducen con el mismo SHA y los tres retoques están hechos: el ciclo de maquetas queda cerrado.

**WC6 (web en inglés):** la estructura es idéntica a la española, la cabecera es correcta (`lang`, `noindex`, `hreflang`) y no hay ningún problema con las reglas duras. Quedan **9 retoques de texto**. La sesión de obra se encarga de adaptar `app.js` para el inglés; tú no tienes que tocarlo.

## 3) Lista final para Dot

**Ronda 4: ACEPTADO.** Los cuatro PNG, `generate.js`, `verify.js` y `docs/SEGUIMIENTO-DOT.md` quedan cerrados.

**WC6, `index.html`: estructura, cabecera, rutas, selector de idioma y reglas duras ACEPTADO.** Quedan estos textos:

1. **`WC6-EN/index.html`, CTA final (`#final-titulo`), y su fila en `TEXTOS-EN.md`.** Cambiar a `Your plate, your plan, your <em>pace</em>.` y poner la clave `FINAL.TITLE`. Aceptación: coincide con WC1 «Your plate, your plan, your pace».
2. **`WC6-EN/index.html`, botón de Historias, y fila `CASES.EMPTY.CTA`.** Volver a `Start yours` (decidido por Claude con Fable: WC1 manda). Aceptación: WC1 y WC6 dicen lo mismo para esa clave.
3. **`WC6-EN/index.html`, nota del reto (`data-plan="reto21"`), y su fila.** Cambiar `Cutting or muscle gain · 21 days` por `Cut or bulk · 21 days`. Aceptación: mismas palabras que `FORM.GOAL.CUT` y `FORM.GOAL.GAIN`.
4. **`TEXTOS-EN.md`, sección JS, dos filas del pie de planes.** Poner `Prices in {currency}. Results vary by person. For adults 18 and older.` y `Results vary by person. For adults 18 and older.`, con claves `PLANS.FOOT.PRICED` y `PLANS.FOOT.LAUNCH`. Aceptación: cero «Ages 18 and up» en el archivo.
5. **`TEXTOS-EN.md`, sección JS, filas con clave en WC1.** Usar la clave y el texto de WC1:
   - `PLANS.CTA.WHATSAPP`: `Order on WhatsApp`
   - `FORM.ERROR.REQUIRED`: `Complete this field to continue.`
   - `FORM.ERROR.AGE`: `Confirm that you are 18 or older.`
   - `FORM.ERROR.CONTACT`: `Enter a valid WhatsApp number or email.`
   - `MSG.TEMPLATE`: `Hi, I’m interested in {plan} ({duration}).` (solo cambia la clave)
   
   Aceptación: ninguna fila `JS / NUEVA` duplica una clave de WC1 con otro texto. Si prefieres otra redacción, cámbiala también en WC1 y dilo.
6. **`TEXTOS-EN.md`, sección JS, insignia de Google.** Cambiar `Available on Google Play` por `Get it on Google Play`. `Download on the App Store` se queda. Aceptación: texto oficial de ambas insignias.
7. **`WC6-EN/index.html`, `<meta property="og:image:alt">`, y su fila.** Cambiar a `Come Feliz logo and the Spanish headline “Come lo tuyo. Cuenta lo que importa.” on a deep green background`. Aceptación: el alt describe la imagen que hay; se cambiará cuando exista una OG en inglés.
8. **`WC6-EN/index.html`, FAQ «How do I delete my account and data?», y sus filas.** Mismos nodos, otro texto: `You can delete your account at` + enlace `/delete-account` + `. Our privacy policy at` + enlace `/privacy` + ` explains what data the app uses and how it is handled.` Aceptación: se lee «…at /delete-account. Our privacy policy at /privacy explains what data the app uses and how it is handled.» y el `diff` de estructura sigue limpio.
9. **`TEXTOS-EN.md`, columna Clave.** Aceptación: ninguna fila `NUEVA` cuyo par ES/EN exista en WC1, y ninguna clave repetida en una celda.
   - Poner la clave de WC1 donde existe: `AREAS.SECTION`, `AREA.*.METRIC`, `AREA.FALLBACK`, `METHOD.SECTION`, `METHOD.TITLE`, `METHOD.01–04.TITLE`, `METHOD.COACHES`, `CASES.SECTION`, `CASES.EMPTY.TITLE`, `PLANS.SECTION`, `PLANS.FOOD.BODY`, `DOWNLOAD.SECTION`, `DOWNLOAD.STATUS`, `DOWNLOAD.AGE`, `FAQ.SECTION`, `FAQ.07.A`, `FORM.GOAL`, `FORM.MESSAGE`, `FORM.PRIVACY`, `HERO.TITLE.LINE2`, `FOOTER.*.LABEL`.
   - Corregir «MENU.CONTACT, MENU.CONTACT».
   - Unificar con WC1 `FORM.PRIVACY` (`I have read and accept the` + `privacy policy`), para que no conviva «I am» con «I’ve».
   - Dejar `NUEVA` solo en lo que de verdad no está: título de página, «Skip to content», «Duration», «4 wk / 8 wk / 12 wk», «Choose an option», «Other inquiry», «In-app tools», «Advanced Macros», «AI photo pack», «Frequently asked questions», macros, «If it doesn’t open…», aria «Main» y «Come Feliz, home», enlaces del pie.
