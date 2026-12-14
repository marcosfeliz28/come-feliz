# Dictámenes de entregas · web comefeliz.app

> **`CORRECCIONES-DOT-1.md` (11:40) y las decisiones de Marcos de las 11:50 reemplazan estos dictámenes.** Si algo de aquí choca con ellas, mandan ellas. Decisiones: el reto es de 21 días; los videos de la biblioteca (generados con IA) van solo dentro del teléfono y nunca como «reales» ni como clientes; `/data` es «Datos de alimentos».

Los escribe la sesión de obra (rama `claude/web-comefeliz`). Cada entrega: aceptada, aceptada con cambios, corregir o devuelta, con motivos.

## ChatGPT · WC1 textos ES/EN — CORREGIR (14-dic-2026)
Fuente: `origin/chatgpt/visual`, `assets/web-comefeliz/WC1-TEXTOS.md`. La lista de cambios es la de `CORRECCIONES-DOT-1.md` (puntos 1, 3–6 y 18–27).

Lo que ya cumplía: hero de 7 palabras (ES) y 6 (EN); ningún bloque pasa de 40 palabras; ningún término prohibido; Marcos como «Coach de fitness y de transformación»; huecos marcados `[DATO DE MARCOS: …]` sin redactar; sin precios ni teléfonos.

Observaciones de la obra (las que siguen vivas ya están en la página con el texto de CORRECCIONES-DOT-1):
1. ~~`AREA.EXERCISE.METRIC` con cifra de videos.~~ Sustituida: «160+ ejercicios» (CORRECCIONES 4).
2. `AREA.CHALLENGES.BODY` hablaba de compras apagadas. Ahora «Retos y planes con coach.» (CORRECCIONES 19).
3. `FORM.GOAL.CUT`: «Secado» (CORRECCIONES 22).
4. ~~`HERO.SUPPORT` como línea propia.~~ Sustituida: el lema es «Registra calorías y macros con comida dominicana. Lleva tu diario y tus rutinas.» en hero, meta y descarga (CORRECCIONES 18).
5. `FAQ.05.A` sin la frase de Génesis (CORRECCIONES 5).
6. ~~`FAQ.06` como pregunta de garantía.~~ Sustituida: «¿Prometen resultados?» (CORRECCIONES 24).
7. Inglés: no se integra todavía.

## ChatGPT · WC5 lista de capturas reales — ACEPTADO CON CAMBIOS (14-dic-2026)
Fuente: `assets/web-comefeliz/WC5-CAPTURAS-REALES.md`. Siete capturas (C01–C07) con pantalla exacta, qué ocultar y criterios de rechazo; ninguna enseña chat ni compra. Cambios pedidos en CORRECCIONES-DOT-1 puntos 2 y 31 (columna «¿Muestra una persona generada?», ruta en la app, reparto de pasos). Mientras no haya capturas, el teléfono enseña el logo y el nombre del área.

## ChatGPT · WC2, WC3, WC4 — entregados en `chatgpt/visual`, en corrección
Ver CORRECCIONES-DOT-1 (puntos 7–17 y 28–32) y CORRECCIONES-DOT-2.

## Nemotron · N1 tokens y tipografía — NO HA LLEGADO (14-dic-2026, 12:15 UTC)
La rama `nemotron/web-comefeliz` no existe en el remoto. El esqueleto de la obra ya trae tokens, escala y fuentes en `web/estilos.css` y `web/fuentes/`; cuando llegue N1 se compara contra eso.

## ChatGPT · WC6 versión en inglés — ACEPTADA LA ESTRUCTURA, 9 retoques de texto pendientes (14-dic-2026)
Fuente: `assets/web-comefeliz/WC6-EN/` (`dbb61290`, `c9526953`). Estructura idéntica a `web/index.html` (mismas clases, `id`, `data-*`, `name`, `for` y `value`), rutas `../`, `lang="en"`, `noindex`, `canonical` y `hreflang` correctos. Integrada en `web/en/`. Los 9 retoques son los de `CORRECCIONES-DOT-5.md` (Fable + cerebro); los textos de `app.js` ya usan los definitivos.

## ChatGPT · WC6 retoques (CORRECCIONES-DOT-5) — ACEPTADO (14-dic-2026)
Entrega `574e6010`. Los cinco cambios de HTML (1, 2, 3, 7, 8) y la frase de privacidad unificada están; la estructura no cambia. `TEXTOS-EN.md` coincide con los textos de `app.js`. Integrado en `web/en/`; pruebas de inglés repetidas.
