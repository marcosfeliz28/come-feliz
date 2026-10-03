# Come Feliz: hoja de ruta (2 de octubre de 2026)

> **Actualizada con la resolución de la doble auditoría** (ChatGPT y Gemini, consolidada por el
> dueño). Cambios: se añade una **fase 0 de estabilización**; «gasto real» pasa a llamarse **gasto
> estimado**; el gasto estimado, el ajuste semanal y la fecha estimada pasan a la **fase 7**; la
> accesibilidad (29) empieza en la **fase 6**; GLP-1 y glucosa (32 y 33) quedan en **pendiente
> clínico**; el respaldo en la nube sigue en la **fase 9**. Estado de cada punto de la auditoría:
> `docs/RESOLUCION_AUDITORIA.md`.

## Instrucciones para quien audita (ChatGPT, Gemini u otra persona)

Eres auditor de producto para una app móvil de conteo de calorías y macros. Revisa esta hoja de ruta
**antes** de que se programe. Responde en español, con una lista numerada, y para cada punto indica:
**qué cambiarías, por qué y qué tan importante es (alta, media o baja)**. No reescribas la hoja entera.

Revisa en concreto:

1. ¿Falta alguna función importante que tengan las apps líderes y que encaje con un público dominicano
   y latino que quiere algo **sencillo**?
2. ¿Sobra algo, o algo es demasiado complejo para el valor que da?
3. ¿Está bien repartido cada punto entre el modo **Sencillo** y el **Avanzado**?
4. ¿El orden de las fases tiene sentido? ¿Algo debería ir antes?
5. Riesgos con las reglas de **App Store y Google Play**: compras dentro de la app, funciones de salud,
   textos médicos, privacidad de datos de salud.
6. Riesgos de **nutrición o salud**, sobre todo en el reparto «Alta en proteína» (punto C).
7. Riesgos de **privacidad**: qué datos saldrían del teléfono y en qué fase.

Si no estás seguro de algo (precios, reglas actuales de las tiendas), dilo en vez de suponerlo.

---

## A. Qué es la app hoy (ya hecho y probado)

- **Público:** República Dominicana y Latinoamérica, uso mundial. Creada por el coach Marcos Feliz.
  Español e inglés.
- **Sin cuenta obligatoria:** el diario, el peso y el perfil se quedan en el teléfono. Iniciar sesión
  con Apple o Google es opcional y hoy solo sirve para recuperar las compras.
- **Anotar comida:**
  - Búsqueda en 187 alimentos propios (90 platos dominicanos y latinos), más 13.552 alimentos del USDA,
    sin internet.
  - Escáner de código de barras (Open Food Facts; se preparó una base propia de 2,1 millones de
    productos).
  - Voz con el dictado del teclado, interpretada en el teléfono y sin IA. Entiende diminutivos como
    «yuquita».
  - Foto con IA (Claude), que gasta créditos.
  - Recetas, alimentos propios, favoritos y recientes.
- **Hoy:** anillo de calorías y macros, agua, racha de días anotando, tarjeta para compartir en
  Stories.
- **Progreso:**
  - Calorías por día, macros promedio, días en la meta y agua promedio.
  - Gráfica de peso.
  - 30 y 90 días con plan de pago.
- **Planes de pago único** (compras de Apple y Google, con RevenueCat):
  - Básico (US$4.99), Plus (US$9.99, 150 fotos con IA) y Coach (US$19.99, 150 fotos y WhatsApp con
    el coach).
  - Paquete de 100 fotos (US$3.99).
  - Meses de Coach: 30 días y 60 fotos, con códigos oficiales de Apple y Google.
  - Anuncios en el plan gratis.
- **Servidor:** Cloudflare Workers + D1 para la IA, los créditos y las cuentas. Todavía no está
  desplegado.

## B. La idea: una app, dos modos

- **Modo Sencillo:** lo de hoy, más mejoras que no complican.
- **Modo Avanzado:** todo lo anterior y además herramientas para quien quiere más detalle.
- Se elige en la bienvenida y se cambia en Ajustes.
- El **modo** decide qué se ve y el **plan** decide qué se paga. Por eso no se llama «Básico»: ese es
  el nombre de un plan de pago.

## C. Fórmula de metas (decisión del dueño, ya programada)

- **Calorías:** Mifflin-St Jeor × factor de actividad (1,2 a 1,9), menos o más 7.700 kcal por kg y
  semana según el objetivo. Mínimo: 1.500 kcal en hombres y 1.200 en mujeres.
- **Reparto por defecto «Alta en proteína»:** proteína al 50 % de las calorías (rango del dueño:
  45–55 %), carbohidratos al 23 % (rango 20–26 %) y grasa el resto (cerca del 27 %).
  - Tope de 3 g de proteína por kg de peso; lo que sobra va primero a carbohidratos, hasta el 26 %, y el
    resto a grasa (`goalsForCalories` en `src/lib/nutrition.ts`).
  - Lleva un aviso: es más de lo que recomiendan las guías oficiales; quien tenga enfermedad renal,
    esté embarazada o tome medicamentos para la diabetes o la presión debe consultar a su médico.
- **Opción «Equilibrado»:** proteína 1,6 g/kg (como máximo el 35 % de las calorías), grasa al 27 % y
  carbohidratos el resto.
- **Referencia:** las Guías Alimentarias de EE. UU. 2025–2030 (pirámide invertida de enero de 2026)
  recomiendan 1,2–1,6 g de proteína por kg.

## D. Las 40 mejoras

Formato: número. nombre (modo, fase) — qué hace. *Qué app lo tiene.* (★ = hacer primero)

### Modo Sencillo (lo ve todo el mundo)

1. ★ **Peso tendencia** (fase 6, **hecho**) — línea suavizada que reduce el ruido del día a día (no distingue
   agua de grasa) y dice si vas subiendo o bajando. *MacroFactor*
4. ★ **Fecha estimada de la meta** (fase 7, **hecho** en la revisión semanal, modo Avanzado) — un intervalo («entre noviembre y diciembre») con los kg
   por semana reales, solo con datos suficientes. *MacroFactor, Lose It!*
6. **Resumen semanal** (fase 6, **hecho**) — promedios, días cumplidos y logros. *MacroFactor*
7. ★ **Retos de 30 días** (fase 8) — «Adelgaza» y «Aumenta», con tareas diarias y guía alimenticia; se
   venden con compras de Apple y Google. *Lose It!*
8. ★ **Menú según las calorías y lista de compras** (fase 8) — armado con plantillas del coach y
   comida dominicana. *MyFitnessPal, Lifesum, Fitia*
9. **Recetas dominicanas «fit»** (fase 8) — del coach, se anotan con un toque. *Yazio, Fitia*
12. ★ **Plan personalizado desde la central del coach** (fase 9) — el cliente llena un cuestionario y
    el coach le envía su dieta desde un panel web. Necesita iniciar sesión.
13. ★ **Copiar una comida de otro día** (fase 6, **hecho**), con deshacer. *MacroFactor*
14. **Comidas guardadas** (fase 6, **hecho**) — «mi desayuno de siempre» se anota completo de una vez.
    *MyFitnessPal*
15. **Widget en la pantalla del teléfono** (fase 10) — calorías que quedan y agua. *Yazio, Lifesum*
21. ★ **Plato Come Feliz** (fase 7, **hecho** en Tu plato) — cada comida dibujada como la pirámide nueva: proteína y
    vegetales primero, víveres y granos en pequeño. *Pirámide 2026, Lifesum*
22. ★ **¿Qué como ahora?** (fase 7; **adelantada y hecha** en el primer lote del diseño nuevo) — sugiere platos dominicanos que encajan con lo que queda del día,
    sin IA y sin internet. *Fitia (con IA)*
23. **Nota del día** (fase 7; **descartada por el dueño**: la sustituye Tu constancia) — de 0 a 100 según la
    calidad del día, no solo las calorías.
    *Lifesum (Life Score)*
24. **Semáforo de alimentos** (fase 7, **hecho**: verde, amarillo, naranja y rojo con palabras, según la
    pirámide de 2026 y las vitaminas y minerales por caloría; solo con datos. Versión 2 del 3 de octubre de
    2026: criterio **experimental**, sin validar, con la regla y el motivo en pantalla; ver AUDITORIA.md) — *Noom*
25. **Consejo del coach del día** (fase 7, **hecho**: 200 mensajes de reserva, revisados por el coach
    el 3 de octubre de 2026, y mensajes en tiempo real desde su panel, para todos o solo sus clientes, también como
    notificación; la parte del servidor queda apagada hasta desplegarlo) — mensaje corto diario. *Noom (lecciones)*
26. **Insignias y logros** (fase 7; **hecha la primera parte** en «Tu constancia»: rachas, días completos
    y agua; nada premia comer más o menos). *Lose It!*
27. **Recordatorios inteligentes** (fase 7, **hecho**) — solo si no se ha anotado una comida a su hora;
    los de agua paran al llegar a la meta.
    *MyFitnessPal, Lose It!*
28. **Foto ahora, anotar después** (fase 7, **hecho**) — fotos privadas en el teléfono, fuera de los
    respaldos. *MyFitnessPal*
29. **Letra grande y accesibilidad** (desde la fase 6; **hechas la primera y la segunda parte**: letra
    grande y 320 de ancho revisados en todas las pantallas, y nombres para lectores de pantalla
    comprobados con pruebas automáticas) — para personas mayores o con poca vista. Falta probarlo con
    TalkBack y VoiceOver en teléfonos.
30. **Comida rápida y restaurantes dominicanos** (fase 8) — pica pollo, chimi, yaroa, cadenas locales.
    *Fitia*

### Modo Avanzado (además de lo anterior)

2. ★ **Gasto estimado** (fase 7, **hecho** en modo Avanzado; el resumen en Sencillo, pendiente) — con lo comido y el peso, estima el gasto. Resumen opcional en
   Sencillo. *MacroFactor*
3. ★ **Revisión semanal** (fase 7, **hecho**: máximo 150 kcal por semana, nunca propone bajar si se come
   muy poco) — propone ajustar metas con explicación; se acepta, se pausa o se
   deshace. Nunca cambia sola una meta del coach o una manual. *Carbon, MacroFactor*
5. **Medidas y fotos de progreso** (fase 6, **hecho**) — cintura, cadera, brazo; fotos privadas en el teléfono.
   *Cronometer, Lose It!*
10. **Semana flexible** (fase 7; **descartada por el dueño** el 2 de octubre) — comer más un día y compensar otros. *Carbon*
11. **Ayuno intermitente** (fase 7, **hecho**) — cronómetro 14:10, 16:8, 18:6 u horas a elegir, con aviso de
    salud. *Yazio, Cronometer, Fitia*
16. **Apple Salud y Health Connect** (fase 10) — pasos, peso y ejercicio. *Lose It!, Cronometer*
17. **Ejercicio que suma calorías** (fase 10), opcional. *MyFitnessPal, Lose It!*
18. **Metas de día de entreno y de descanso** (fase 7). *MacroFactor, Carbon*
19. **Proteína por comida** (fase 7, **hecho**) — cada persona la reparte; la app sugiere. *MyFitnessPal*
20. **Retos en grupo** (fase 10) — amigos o clientes compiten por rachas. *Lose It!*
31. **Micronutrientes** (fase 7; **hecha la primera parte**: fibra, azúcares totales y sodio, sin
    metas) — falta azúcar añadida, vitaminas y minerales. *Cronometer*
32. **Acompañamiento GLP-1** (pendiente clínico) — Ozempic o Mounjaro: registro y recordatorio, sin
    ajustar dosis. *MyFitnessPal (2026)*
33. **Glucosa y diabetes** (pendiente clínico) — registro de glucosa junto a los carbohidratos, sin
    recomendar tratamiento. *MyNetDiary*
34. **Describir la comida a la IA** (fase 10) — gasta créditos. *MacroFactor, Fitia*
35. **Asistente del coach con IA** (fase 10) — «¿qué ceno si me quedan 400 calorías?».
    *MyFitnessPal (AI Coach 2026)*
36. **Sueño, energía y estrés** (fase 10). *Lose It!, Cronometer*
37. **Informe en PDF para el médico** (fase 9). *Cronometer, MyNetDiary*
38. **Comparar semanas y meses** (fase 6, **hecho**). *MacroFactor*
39. **Importar recetas de un enlace** (fase 10). *MyFitnessPal*
40. **Perfiles de familia** (fase 9) — varias personas en el mismo teléfono.

## E. Fases

| Fase | Contenido | Necesita |
|---|---|---|
| 0 | Estabilización: inventario real, créditos y compras, respaldos y migraciones, fórmula y flujos de privacidad (`docs/RESOLUCION_AUDITORIA.md`) | Pruebas en sandbox de tiendas cuando haya cuentas |
| 6 | Interruptor de modo; mejoras 1, 5, 6, 13, 14, 29 y 38; porciones caseras; registrar si cada día está completo (sin ajustes automáticos todavía); bocetos del diseño nuevo | Nada externo |
| 7 | Diseño nuevo; mejoras 2, 3 y 4 (tras validar con datos); 10, 11, 18, 19, 21–28 y 31 | Consejos del coach; criterios de nota y semáforo |
| 8 | Retos y guías para vender; mejoras 7, 8, 9 y 30 | Menús del coach revisados por un profesional, precios, productos en las tiendas |
| 9 | Central del coach, respaldo en la nube, informe PDF y familia; mejoras 12, 37 y 40 | Cloudflare, diseño de seguridad y privacidad antes del panel |
| 10 | Conexiones e IA; mejoras 15–17, 20, 34–36 y 39 | Compilación nativa nueva |
| Pendiente clínico | Mejoras 32 y 33 | Definir alcance con un profesional y por país |

**Fase 6: hecha** (1 de octubre de 2026, commits `7dace72`, `b53194c`, `3d12e29`, `16266f4` y
`da3cef5`; detalle en `docs/AUDITORIA.md`, «Hoja de ruta: fase 6»). Falta probarla en teléfonos con
una compilación nueva (V9). Los bocetos de la fase 7 están en un Artifact privado del dueño.

**Diseño nuevo, primer lote: hecho** (Hoy y «¿Qué como ahora?»; detalle en `docs/AUDITORIA.md`).

**Fase 7, lo que no esperaba decisiones: hecho** (2 de octubre de 2026): Tu plato, Tu constancia,
el diseño nuevo en el resto de la app y las mejoras 26 (primera parte), 27, 28 y 31 (primera parte),
más una revisión general de textos, letra grande y lectores de pantalla. Detalle en
`docs/AUDITORIA.md`, «Diseño nuevo: resto de pantallas». Después, con la decisión del dueño, se hicieron
el ayuno y la proteína por comida (tanda E), la revisión semanal con gasto estimado (tanda F), el
semáforo (tanda G y versión 2) y los mensajes y consejos del coach (tanda H). La semana flexible y la
nota del día las descartó el dueño (Tu constancia sustituye a la nota).

Las fases 6 y 7 funcionan en el teléfono, sin servidor ni cuentas nuevas. Una fase propuesta no
autoriza a programar todo lo que contiene: cada fase se confirma con el dueño.

## F. Decisiones ya tomadas por el dueño (no hace falta reabrirlas, pero sí señalar riesgos)

- Se mantiene el catálogo de pago actual; no hay suscripción PRO.
- Iniciar sesión es opcional; el diario no necesita cuenta.
- Proteína por defecto al 45–55 % de las calorías (punto C).
- Los retos y los planes se cobran con las compras de Apple y Google. Según la regla 3.1.3(d), solo los
  servicios en tiempo real de una persona a otra pueden cobrarse por fuera.
