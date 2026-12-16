# Encargo a ChatGPT (Dot) · Tres revisiones que Marcos pasó a ChatGPT · 16-dic-2026

Por orden de Marcos. Mismas reglas de siempre: no publicar, no desplegar, no tocar Cloudflare ni el servidor (ya desplegado, no lo redespliegues), no gastar créditos (el 18-dic llegan 3.000: solo cotizar), no cambiar la app salvo parches escritos en tu informe. Evidencia con SHA-256; PASA/FALLA/NO PROBADO. Claude revisa leyendo, sin Fable.
Entrega: `docs/revisiones-dot/2026-12-16-REVISION-B.md` en `chatgpt/visual`. Avisa a Marcos con el commit y el SHA-256.

## 1. Revisión final del texto de los servicios (web comefeliz.app)
Tu candidato: `docs/revisiones-dot/qa-c54/source/index.html` (chatgpt/visual). Marcos pidió: «los planes incluyen protocolo de suplementación, rutina personalizada y dieta personalizada». Revísalo tú mismo como auditor, en español e inglés, y déjalo listo para publicar:
- Veracidad y coherencia con la app y las páginas legales (`/support`, `/privacy`, `/terms`): no prometer nada que la app o el servicio no haga; no resultados, no «garantizado», no promesas médicas.
- Marcos «Coach de fitness y de transformación», nunca médico ni nutricionista; «plan de alimentación», no tratamiento; «protocolo de suplementación» sin nombrar suplementos, dosis ni beneficios.
- Sin precios ni teléfonos nuevos (el WhatsApp ya publicado es el confirmado por Marcos). Colores solo de la lámina; botones ≥48 px; contraste AA.
- Prueba en 320, 390 y 1440 px, ES y EN, con y sin JS. Diferencias frente a la web publicada (WC8.1) en una lista. Calcula SHA-256 del HTML final.
- Aprovecha para arreglar lo que falló en tus pruebas de la web: el botón de WhatsApp en el ZTE (investiga la causa: ¿WhatsApp no instalado?, ¿el enlace wa.me?, ¿el navegador?; si es el enlace, corrígelo con la forma robusta) y el foco visible de los botones 3D.
No publiques: Claude la lee y la manda a la sesión de obra.

## 2. El curl de bíceps con la foto mal hecha
Marcos dijo que una foto de un curl de bíceps está mal y te pidió que lo resuelvas tú. Revisa las miniaturas y fotos de inicio/fin de todos los curls de la app (martillo, con barra, concentrado, alterno, etc.; ids reales en `src/data/own-exercises.json` y `assets/own-exercises/thumbs/` de `claude/correcciones-c51`) y:
- Identifica cuál tiene un error visible (postura, agarre, equipo, anatomía, cara distinta, objeto raro) con capturas y el id exacto. Si dudas entre dos, dilo.
- Propón el arreglo: qué foto reemplazar y cómo (regenerar con créditos después del 18-dic o usar otra existente), con costo estimado. No generes nada.

## 3. Los 5 videos provisionales (en la rutina muestran fotos)
Ids: `cf-sw15-step-ups`, `extension-de-cadera-en-maquina`, `press-cerrado-con-barra`, `toques-de-talon`, `cf-sw15-banded-lateral-walk`. Hoy están «con reserva» (3D violeta o encuadre cortado, `MEDIA_PROVISIONAL` en `src/data/higgsfieldSelection.ts`); en la ficha del ejercicio sí se ven, en la rutina salen las fotos (`src/components/OwnExerciseMedia.tsx` ~línea 38).
Marcos delegó la decisión: dame una recomendación por video, mirando los clips de `assets/exercises/higgsfield-selection/videos/`:
- Mostrar en la rutina / mantener fotos hasta rehacer / rehacer cuanto antes.
- Motivo concreto (qué defecto tiene: violeta 3D, cabeza cortada, repetición poco clara) con captura.
- Costo estimado de rehacer cada uno el 18-dic (a un intento), sin gastar.
Si recomiendas mostrarlo, di el cambio exacto (qué entrada quitar de `MEDIA_PROVISIONAL`) y qué prueba lo cubre. Claude decide y lo integra.
