# Encargo a ChatGPT (Dot) · WC6 · Versión en inglés de comefeliz.app

Pedido de Marcos (14-dic-2026): «Manda a ChatGPT que lo haga, en inglés».

**Qué es:** la página en inglés que se servirá en `comefeliz.app/en/`. Es la misma página que la española, con el texto traducido. No hay diseño nuevo.

**Fuente única:** `web/index.html` de la rama `claude/web-comefeliz` (tráela con `git fetch origin '+refs/heads/claude/web-comefeliz:refs/remotes/origin/claude/web-comefeliz'`). Los textos en inglés salen de tu WC1 ya corregido (CORRECCIONES-DOT-1, -2 y -3). Lo que no tenga clave en WC1 lo propones tú y lo marcas.

**Entrega:** rama `chatgpt/visual`, carpeta `assets/web-comefeliz/WC6-EN/`. Avisa en la sala con commit y SHA.

| Archivo | Contenido |
|---|---|
| `index.html` | Copia de `web/index.html` con **solo** los textos cambiados al inglés |
| `TEXTOS-EN.md` | Tabla de todos los textos: clave WC1 (o `NUEVA`), español exacto de la página, inglés, recuento de palabras. Incluye los 13 textos de `web/app.js` (abajo) |

## Reglas del `index.html`
1. Igual estructura: mismas etiquetas, clases, `id`, `data-*`, `name`, `value`, `for` y orden. Un `diff` contra `web/index.html` solo debe enseñar texto y los atributos de esta lista.
2. Atributos que cambian:
   - `lang="en"`
   - `<title>`, `meta description`, `og:title`, `og:description`, `og:image:alt`
   - `og:locale` = `en_US`, `og:url` y `canonical` = `https://comefeliz.app/en/`
   - todos los `aria-label`, `alt` y `title`
3. Se mantiene `meta robots noindex, nofollow`.
4. Rutas: la página vivirá en `web/en/`, así que `estilos.css`, `app.js`, `img/` y `fuentes/` pasan a `../estilos.css`, `../app.js`, `../img/` y `../fuentes/`. Los enlaces `/privacy`, `/terms`, `/data`, `/delete-account` y `/support` no cambian.
5. Selector de idioma en el pie: `<a href="/">ES</a> · <span aria-current="true">EN</span>`. Además, añade en el `<head>` las dos etiquetas `hreflang`: `es` → `https://comefeliz.app/` y `en` → `https://comefeliz.app/en/`.
6. Formulario: el atributo `value` de las opciones no se traduce (son ids: `coach`, `gluteos`, `reto21`, `rutina`, `alimentacion`, `avisame`, `otro`). Sí se traduce el texto visible.
7. El correo de destino sigue siendo `soporte@comefeliz.app`.

## Textos de `web/app.js` que también necesitan inglés
Van en `TEXTOS-EN.md`, sección «JS». No toques `app.js`: lo adapta la sesión de obra.
`Consultar precio` · `Pedir por WhatsApp` · `Escríbenos` · `Precios en {moneda}. Los resultados son individuales. Para mayores de 18.` · `{precio} por semana` · `Hola, me interesa {plan} ({duración}).` · `Me interesa {plan} ({n} semanas).` · `Hola, soy {nombre}.` · `Objetivo: {objetivo}.` · `Contacto: {contacto}` · `Confirmo que soy mayor de 18.` · `Come Feliz: {motivo}` (asunto del correo) · `Historias reales, con permiso.` · `Retrato de {nombre}` · `Si el plan tiene WhatsApp confirmado, abriremos el chat con tu mensaje; si no, un correo a {correo}.` · `¿Qué incluye cada plan?` · `¿Cómo se paga hoy?` · `¿La app es gratis?` · y los 5 mensajes de error del formulario (`Completa este campo para continuar.`, `Escribe un WhatsApp o correo válido.`, `Elige una opción para continuar.`, `Confirma que eres mayor de 18.`, `Acepta la política de privacidad para continuar.`).

## Límites (los mismos de siempre)
- Ningún precio, teléfono, testimonio, persona ni plato generado.
- Marcos: «fitness and transformation coach», nunca doctor ni nutritionist.
- Fuera «guaranteed», «burn», «cure», «detox» y «lose X in Y days».
- El reto es de **21 days**. Ejercicios: «160+ exercises», sin cifra de videos.
- El inglés es neutro (EE. UU.), claro y corto. Ningún bloque pasa de 40 palabras fuera de FAQ y legal. El titular del hero, menos de 8 palabras.

## Aceptación (la comprueba la sesión de obra)
- `diff` de estructura limpio: mismos `id`, clases y `data-*`.
- Cero texto en español visible en la página (salvo «Come Feliz» y los correos).
- `TEXTOS-EN.md` cubre cada texto visible, `alt`, `aria-label` y los textos de JS.
- Playwright a 360, 390, 768, 1120 y 1440 px: sin desbordamiento horizontal. El inglés suele ser más corto, pero se revisan los botones y el pie.
