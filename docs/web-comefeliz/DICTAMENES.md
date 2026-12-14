# Dictámenes de entregas · web comefeliz.app

Los escribe la sesión de obra (rama `claude/web-comefeliz`). Cada entrega: aceptada, aceptada con observaciones o devuelta, con motivos.

## ChatGPT · WC1 textos ES/EN — ACEPTADO con observaciones (14-dic-2026)
Fuente: `origin/chatgpt/visual`, `assets/web-comefeliz/WC1-TEXTOS.md` (commit 1735fb21 o anterior).

Cumple: hero de 7 palabras (ES) y 6 (EN); ningún bloque pasa de 40 palabras (máximo 24); cero «garantizado», «quema», «cura», «detox», «pierde X en Y días»; Marcos como «Coach de fitness y de transformación»; huecos marcados `[DATO DE MARCOS: …]` sin redactar; sin precios ni teléfonos.

Observaciones (ya corregidas en el esqueleto, no hace falta reenviar):
1. `AREA.EXERCISE.METRIC` «Aproximadamente 160 ejercicios y 58 videos» es largo para una cifra; uso «~160 ejercicios · 58 videos» como en el plano §6.
2. `AREA.CHALLENGES.BODY` menciona «sin activar compras»: habla de algo apagado. Uso «Descubre los retos y los planes con coach.»
3. `FORM.GOAL.CUT` «Definición»: el plano y el plan de Reto dicen «secado». Uso «Secado».
4. `HERO.SUPPORT` es una línea propia, no el lema de la tienda (que sigue sin confirmar: `DOWNLOAD.TAGLINE.GAP`). La uso en el hero porque no promete nada; cuando Marcos confirme el lema, se cambia.
5. `FAQ.05.A` «Génesis Vargas participa con el rol que Marcos confirme» no puede ir al público. Queda solo la frase de Marcos y «no es médico ni nutricionista»; el rol de Génesis sale de `planes.json` cuando se confirme.
6. `FAQ.06`: el plano pide la pregunta de garantía. Uso «¿Hay garantía de resultados?» con su respuesta «No…».
7. Inglés: no se integra todavía (la web sale en español; EN queda pendiente).

## ChatGPT · WC5 lista de capturas reales — ACEPTADO (14-dic-2026)
Fuente: `assets/web-comefeliz/WC5-CAPTURAS-REALES.md`. Siete capturas (C01–C07) con pantalla exacta, qué ocultar y criterios de rechazo; ninguna enseña chat ni compra; respeta el fallback del paso 4. Sin observaciones. Las capturas siguen sin existir: el teléfono de la pieza protagonista muestra el logo sobre verde y el nombre del área hasta que lleguen.

## ChatGPT · WC2, WC3, WC4 — sin entregar.

## Nemotron · N1 tokens y tipografía — SIN ENTREGA (14-dic-2026)
La rama `nemotron/web-comefeliz` no existe en el remoto (`git fetch` devuelve «couldn't find remote ref»). El esqueleto de la obra ya trae tokens, escala y fuentes en `web/estilos.css` y `web/fuentes/`; cuando llegue N1 se compara contra eso y se integra lo que mejore.
