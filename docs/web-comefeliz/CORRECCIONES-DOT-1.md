# Correcciones a Dot · WC1–WC5 y FAQ (14-dic-2026, 11:40 UTC)

Revisado por Fable (asesor) sobre el borrador de Claude. **Esta lista reemplaza al dictamen de las 11:20.** Rama `chatgpt/visual`, carpeta `assets/web-comefeliz/`. Haz todo en una sola reentrega, en este orden (A → F), y en `docs/SEGUIMIENTO-DOT.md` marca cada número como hecho con su commit.

Estado: WC1, WC2, WC3 y WC4 **corregir**; WC5 **aceptado con cambios**; FAQ 1.0 **aceptada como texto, falta destino**.

**Decisiones de Marcos (14-dic, 11:50) que cambian los puntos 1, 2 y 4:**
- **Punto 1:** el reto es de **21 días**. Escribe «21 días» / «21 days» (`AREA.CHALLENGES.METRIC`, `PLANS.CHALLENGE` = «Reto de 21 días» / «21-day challenge»). Aceptación: cero «28 días»/«28-day»; «21» en WC1, WC2 y WC3.
- **Punto 2:** los videos de la biblioteca **sí pueden aparecer** dentro de la pantalla del teléfono (paso Ejercicio y C05). R09 de WC4 queda desbloqueado. Sigue prohibido llamarlos «reales», ponerlos fuera del teléfono o presentarlos como clientes: en WC4 y WC5 di «clip de la biblioteca (generado con IA, autorizado por Marcos)». La columna «¿Muestra una persona generada?» se mantiene en WC5.
- **Punto 4:** sin cambios («160+ ejercicios», sin cifra de videos).

Contexto que debes saber:
- El reto dura **21 días** en la app (no 28). Hasta que Marcos decida, no escribas ninguna de las dos cifras.
- Los videos de la biblioteca de ejercicios **están generados con IA**: nunca se llaman «reales» y quedan bloqueados hasta que Marcos decida.
- `/data` es «Datos de alimentos» (fuentes y licencias), no tratamiento de datos personales: eso es `/privacy`.
- «58 videos» no tiene respaldo: usa «160+ ejercicios».

## Lista de correcciones, por gravedad

**A. Reglas duras y datos falsos**

1. **Duración del reto.** `WC1-TEXTOS.md`, `AREA.CHALLENGES.METRIC` y `PLANS.CHALLENGE`; maquetas WC2 y WC3.
   - Cambio: quitar «28». `AREA.CHALLENGES.METRIC` = `[DATO DE MARCOS: duración del reto; la app dice 21 días y el plano 28]`. `PLANS.CHALLENGE` = «Reto» / «Challenge» hasta que se confirme.
   - Aceptación: cero apariciones de «28 días», «28-day», «21 días» o «21-day» en WC1, WC2 y WC3.
2. **Clip y fotos generados.** `WC4-GUION-RODAJE.md` R09 y tabla de entregables; `WC5-CAPTURAS-REALES.md` C05.
   - Cambio: R09 pasa a «BLOQUEADO, decisión de Marcos: los videos de la biblioteca están generados; no se describen como reales». En entregables, «un clip real» → «un clip de la biblioteca (pendiente de decisión)». En WC5, añadir una columna «¿Muestra una persona generada? sí / no / por comprobar» en las siete filas, y la nota «el paso Ejercicio usa C03 como imagen fija mientras no haya decisión».
   - Aceptación: ninguna frase llama «real» a material de la biblioteca; las siete filas tienen la columna rellena.
3. **`FAQ.07.A`.**
   - ES: «Puedes borrar tu cuenta en /delete-account. En /privacy explicamos qué datos usa la app y cómo se tratan.»
   - EN: «You can delete your account at /delete-account. /privacy explains what data the app uses and how it is handled.»
   - Aceptación: `/data` solo aparece en `FOOTER.LEGAL`.
4. **Cifra de videos.** `AREA.EXERCISE.METRIC` y maquetas.
   - ES «160+ ejercicios» / EN «160+ exercises», más `[DATO: número de videos visibles en la versión publicada]`.
   - Aceptación: «58» no aparece; maqueta y WC1 dicen lo mismo.
5. **`FAQ.05.A`.**
   - ES: «Marcos Feliz es Coach de fitness y de transformación. No es médico ni nutricionista. Come Feliz no ofrece consejo médico ni nutricional clínico.»
   - EN: «Marcos Feliz is a fitness and transformation coach. He is not a doctor or a nutritionist. Come Feliz does not provide medical or clinical nutrition advice.»
   - La frase sobre Génesis solo se añade cuando `METHOD.ROLE.GENESIS` esté relleno; sin hueco nuevo.
   - Aceptación: no queda «con el rol que Marcos confirme».
6. **Aviso de la Guía de alimentación.** Claves nuevas, marcadas «propuesto, pendiente de Marcos».
   - `PLANS.FOOD.BODY`: «Orientación general de calorías y macros con comida dominicana.» / «General calorie and macro guidance with Dominican food.»
   - `PLANS.FOOD.NOTICE`: «No es un plan dietético clínico ni sustituye a un profesional de la salud. No está pensado para embarazo, enfermedades ni trastornos alimentarios.» / «This is not a clinical diet plan and does not replace a health professional. It is not intended for pregnancy, medical conditions, or eating disorders.»
   - Aceptación: el aviso aparece junto al plan en las maquetas.
7. **Pie legal en maquetas.** WC2 y WC3, 390 y 1440.
   - Cambio: `FOOTER.NOTICE` completo y literal, más tres columnas (Producto, Ayuda, Legal) con sus enlaces.
   - Aceptación: la frase «no ofrece consejo médico ni nutricional clínico» se lee en los cuatro PNG.

**B. Secciones y estados ausentes**

8. **Planes (WC2).** Tarjeta destacada en noche del Plan con coach con selector 4/8/12 (8 por defecto), «Consultar precio» y «Escríbenos»; carta con un botón por plan; `PLANS.FOOD.NOTICE`; `PLANS.PURCHASE`; `PLANS.FOOT.LAUNCH` = «Los resultados son individuales. Para mayores de 18.» / «Results vary by person. For adults 18 and older.»
   - Aceptación: cinco planes, cinco botones, ninguna cifra de precio.
9. **Piezas que faltan (WC2 y WC3).** FAQ en acordeón con folio 06 (solo las preguntas con respuesta; las 1–3 no se pintan), formulario completo, barra móvil (logo, «Ver planes», menú; 48 px cada zona) y menú móvil abierto.
   - Aceptación: las cuatro piezas en 390; FAQ y formulario también en 1440.
10. **WC3 de verdad confirmado.** `WC3-MAQUETAS`.
    - Cambio: una cifra por plan según el selector (8 semanas por defecto) con su precio por semana, tomadas de la tabla del §7 del plano; botón `PLANS.CTA.WHATSAPP` «Pedir por WhatsApp» / «Order on WhatsApp» sin número a la vista; huecos rotulados para las dos insignias de tienda; ficha de caso y retratos como estructura con rótulo «material real pendiente», sin figuras ni siluetas; `PLANS.FOOT.PRICED` = «Precios en USD. Los resultados son individuales. Para mayores de 18.» / «Prices in USD. Results vary by person. For adults 18 and older.»
    - Marca «referencia, no publicar» a 14 px o más junto a cada cifra, y una banda fija arriba: «BORRADOR · cifras de referencia, no publicar».
    - Aceptación: ningún teléfono; toda cifra con su marca legible en 390; el README dice folios 01–06.
11. **Que se vea terminado (WC2).**
    - Método: usar `METHOD.01–04.BODY` en vez de «Detalle pendiente de Marcos»; celda de coaches con los dos nombres y el rol de Marcos, sin «Retratos reales pendientes»; etiqueta `METHOD.CHAT`.
    - Áreas: línea `AREA.*.BODY` por área y botón «Ver planes» en el paso 4.
    - Descarga: ícono, `DOWNLOAD.TAGLINE`, `DOWNLOAD.AGE`, y título a 1440.
    - Hero y teléfono: los rótulos de material pendiente van fuera del lienzo o en una capa de anotación, no como contenido.
    - Aceptación: ningún «pendiente» dentro del diseño.
12. **Destino de la FAQ 1.0.** `FAQ-COME-FELIZ-1.0-ES-EN.md`.
    - Cambio en la cabecera: «Para ficha y `/support`. No va en la sección FAQ de la portada, que usa `FAQ.01–08` de WC1.» Igualar la 2 con `FAQ.04` y la 10 con `FAQ.08`.
    - Aceptación: no queda la palabra «web» sin destino; las respuestas duplicadas dicen lo mismo.

**C. Roturas de maqueta**

13. **Solapes.** 390: «pendiente» fuera del teléfono; «Marcos Feliz · Génesis Vargas» contra el borde; primera fila de planes contra el título. 1440: título de Áreas tapado por el teléfono.
    - Aceptación: nada cruza el margen de 20 (390) ni de 72 (1440); ningún texto queda bajo otro elemento.
14. **Hero.** Foto a pantalla completa con velo noche del 70 % en la zona del texto. En 390, plato en el tercio superior y texto abajo.
15. **Botones secundarios.** «Empieza la tuya» y «Avísame»: contorno bosque de 1,5 px, texto bosque, sin relleno.
    - Aceptación: terracota relleno solo en «Ver planes», «Escríbenos» y «Pedir por WhatsApp».
16. **Detalles de sistema.** Antetítulo «05 LA APP» en bosque; divisor del pie en crema al 14 %; método en bento asimétrico; display del hero a 104 px en 1440.
17. **Textos de maqueta = claves de WC1**, literales, incluido el hero con el lema.

**D. Redacción (WC1)**

18. `HERO.SUPPORT` y `DOWNLOAD.TAGLINE` (antes `.GAP`): ES «Registra calorías y macros con comida dominicana. Lleva tu diario y tus rutinas.» / EN «Log calories and macros with Dominican foods. Track meals and workouts.»
19. `AREA.CHALLENGES.BODY`: «Retos y planes con coach.» / «Challenges and coaching plans.»
20. `FORM.ROUTING`: «Se abrirá tu correo con el mensaje listo para enviar a soporte@comefeliz.app.» / «Your email app will open with the message ready to send to soporte@comefeliz.app.»
21. `FORM.PRIVACY`: «He leído y acepto la política de privacidad.» / «I have read and accept the privacy policy.», con enlace a `/privacy`.
22. `FORM.GOAL.*`: ES Secado · Aumento · Glúteos · No lo sé. EN Cut · Bulk · Glutes · Not sure. `FORM.GOAL`: «Objetivo (opcional)» / «Goal (optional)».
23. `PLANS.FOOT` → `PLANS.FOOT.LAUNCH` y `PLANS.FOOT.PRICED` (textos en 8 y 10).
24. `METHOD.TITLE`: «Un plan que se adapta a ti.» / «A plan that adapts to you.» `AREAS.TITLE` EN: «All your progress, in one app.» `FAQ.06.Q`: «¿Prometen resultados?» / «Do you promise results?»
25. `HERO.MEDIA` y `METHOD.PORTRAITS` pasan a formato `[DATO DE MARCOS: …]`.
26. Claves nuevas:
    - `PLANS.CTA.WHATSAPP` (texto en 10).
    - `PLANS.PRICE.WEEK`: «por semana» / «per week».
    - `PLANS.DURATION.MONTH`: «1 mes» / «1 month».
    - `MSG.TEMPLATE`: «Hola, me interesa {plan} ({duración}).» / «Hi, I'm interested in {plan} ({duration}).»
    - `FORM.INTEREST.NOTIFY`: «Avísame cuando salga la app» / «Notify me when the app launches».
    - `MEDIA.PLAY`: «Reproducir video» / «Play video».
    - `META.TITLE`, `META.DESCRIPTION` y un texto alternativo por imagen.
27. Recuento de palabras sin contar «·». Aceptación: `FOOTER.LANGUAGE` = 2 / 2.

**E. Guion y capturas**

28. **WC4 R06.** «Solo se rueda con participante adulto que ceda su imagen completa, rostro incluido; sin cesión, la toma no se hace.»
29. **WC4 Preparación.** Sustituir la línea de desactivar por: «Comprobar que la compilación de producción no muestra chat ni compra activos; si los muestra, se usa el fallback de WC5. No se cambia ningún ajuste de la compilación.»
30. **WC4 añadidos.** Columna «Imprescindible para lanzar» (R01, R08, R10 y R09 si se desbloquea). En R01: mesa libre a la izquierda en horizontal y abajo en 4:5. Línea «Solo personas mayores de 18». Tamaños: foto de 3000 px de lado mayor como mínimo; R02 con recorte 1200×630.
31. **WC5 añadidos.** Columna «Ruta en la app», confirmada por quien capture. Reparto de pasos: Comida C01, Ejercicio C03, Suplementos C06, Retos C07. Mismo dispositivo y proporción en las siete. Nota sobre si la versión EN lleva capturas en inglés (decisión pendiente).

**F. Reproducibilidad**

32. **`generate.js` (WC2 y WC3).** Fuentes dentro del repo con ruta relativa, pesos 400 y 600 de Plex; un solo generador con opción `--juego lanzamiento|confirmado`; cifras leídas de un archivo de referencia aparte.
    - Aceptación: en un clon limpio, `node generate.js` produce los cuatro PNG, y el README incluye una prueba de que el texto está en Source Serif 4 y Plex (una muestra comparada con la tipografía de reserva).
