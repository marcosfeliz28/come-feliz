# Paquete para el nutricionista: revisión de suplementos delicados y otros puntos

**Para:** el profesional con licencia que revisa Come Feliz (nutricionista; para los 5 suplementos delicados la revisión
idealmente la completa también un farmacéutico o médico). **De parte de:** Marcos Feliz, coach de fitness y de transformación.
**Preparado:** 29 de noviembre de 2026, copiando el texto **tal cual está hoy en la app** (carpeta `src/data/supplements/`).

> **Marcos Feliz es Coach de fitness y de transformación. No es médico ni nutricionista.** La app no da consejo
> personal, no promete resultados y en cada ficha dice «Consulta con tu médico». Su decisión sobre el texto es la que
> manda: la app no cambia nada hasta que usted responda.

**Cómo usar este documento.** Imprímalo, o responda por correo con el número de ficha y de pregunta (por ejemplo
«Ficha 2, pregunta 3: No; falta avisar de…»). Cada ficha tiene: lo que la app muestra hoy, la fuente que cita,
preguntas de Sí / No y un espacio en blanco para su decisión. Si algo no es de su especialidad, déjelo en blanco y
dígalo. **No se le pide firmar nada que no haya leído.**

Estado actual: las **512** fichas de suplementos de la app están marcadas `reviewed: false` (nadie las ha revisado).
Solo con su firma por escrito se podría pasar una ficha a `reviewed: true`. Esto lo hace Claude, solo en las fichas que usted apruebe.

Datos del revisor: Nombre ______________________  Profesión y n.º de licencia ______________________  Fecha ____________

---

## Lista rápida (una línea por ficha)

| Ficha | Suplemento | Por qué está en esta lista | Su decisión (rápida) |
|:-:|---|---|---|
| 1 | Levadura roja de arroz | riesgo serio (daño de músculo, riñón e hígado) | ☐ Mostrar  ☐ Cambiar  ☐ Ocultar |
| 2 | Yohimbe | riesgo serio (corazón, presión, convulsiones) | ☐ Mostrar  ☐ Cambiar  ☐ Ocultar |
| 3 | Kava | riesgo serio (daño del hígado) | ☐ Mostrar  ☐ Cambiar  ☐ Ocultar |
| 4 | DHEA | hormona; posible riesgo de cáncer en uso prolongado | ☐ Mostrar  ☐ Cambiar  ☐ Ocultar |
| 5 | Naranja amarga | ritmo del corazón, infartos; productos con cantidades incorrectas | ☐ Mostrar  ☐ Cambiar  ☐ Ocultar |
| 6 | Proteína de suero (whey) | la precaución de embarazo y lactancia es más débil que su fuente | ☐ OK  ☐ Cambiar  ☐ Ocultar |

**De dónde salen estas 5 + 1.** La auditoría del proyecto (`docs/AUDITORIA.md`) dice: «El lote 2 incluye suplementos de
riesgo (levadura roja de arroz, yohimbe, kava, DHEA, naranja amarga) con avisos fuertes: el dueño decide si se
muestran». `docs/REVISION_PROFESIONAL.md` (sección 2.2) los repite, y una prueba automática del código
(`src/lib/__tests__/supplements.test.ts`) exige que los textos de levadura roja y yohimbe contengan «riesgo serio».
Los 5 llevan cantidad de tipo «ninguna»: la app **no da ningún número**. La sexta ficha (whey) viene del apunte del 27 de
noviembre de 2026 en `docs/REVISION_PROFESIONAL.md` y de la auditoría `assets/ui/h2-h3/AUDITORIA-CLAUDE-LOTE-B-27.md`.

**Qué se ve en pantalla.** Cada ficha muestra, en este orden: Qué es · Para qué lo usa la gente · Qué dice la evidencia ·
Precauciones · Cantidad de referencia · Cómo se toma · Efectos secundarios · Interacciones · Cómo se vende · Fuentes.
Arriba, el aviso «Información general. Consulta con tu médico.» Las fichas con fuente solo del fabricante llevan la
etiqueta «Información del fabricante, sin revisión oficial».

<div style="page-break-after: always"></div>

## 1. Levadura roja de arroz  (`red-yeast-rice`)

### Lo que la app muestra hoy (texto exacto en español)

**Aviso arriba de la ficha:** «Información general. Consulta con tu médico.»

**Qué es:** Producto que se hace al fermentar un hongo (Monascus purpureus) sobre arroz. Algunos productos contienen monacolina K, que es idéntica a la lovastatina, un medicamento para el colesterol.

**Para qué lo usa la gente:**
- Colesterol alto

**Qué dice la evidencia:** *Evidencia limitada.* NCCIH dice que los productos con mucha monacolina K podrían bajar el colesterol, pero la cantidad varía mucho y no sale en la etiqueta. En Estados Unidos la FDA los considera medicamentos nuevos no aprobados.

**Precauciones:**
- Riesgo serio: los productos con mucha monacolina K pueden causar los mismos daños que una estatina, como daño de los músculos, los riñones y el hígado.
- Algunos productos tienen citrinina, un contaminante tóxico que daña los riñones, incluso productos que dicen no tenerla.
- No se recomienda en el embarazo ni en la lactancia.
- Puede interactuar con las mismas medicinas que las estatinas.
- Si tienes colesterol alto o tomas medicamentos, consulta con tu médico antes de usarla.

**Cantidad de referencia** (*La fuente no da una cantidad*): La fuente no establece una cantidad segura. Es un producto de riesgo: no lo tomes sin hablar con tu médico.
  Nota que acompaña (plantilla de la app; la fuente se muestra como enlace): «Según https://www.nccih.nih.gov/health/red-yeast-rice. Es información general, no una recomendación para ti: pregunta a tu médico antes de tomarlo.»

**Cómo se toma:** Se toma por vía oral. El fabricante indica tomarlo con un vaso de agua, o como te indique tu profesional de salud.

**Efectos secundarios:**
- Como las estatinas, puede causar daño de los músculos, los riñones y el hígado si tiene mucha monacolina K.
- Diarrea, náusea y dolor de estómago.

**Interacciones:**
- Puede interactuar con las mismas medicinas que las estatinas.

**Cómo se vende:** Como alimento, en medicina tradicional china, como suplemento y en otros productos.

**Fuentes que cita:**
- NCCIH: Red Yeast Rice: https://www.nccih.nih.gov/health/red-yeast-rice
- Etiqueta del fabricante: https://www.bulksupplements.com/products/organic-red-yeast-rice (etiqueta de un producto, no revisión oficial)

### Preguntas para el nutricionista (marque Sí / No o escriba corto)

| # | Pregunta | Sí | No | Respuesta corta |
|---|---|:-:|:-:|---|
| 1 | ¿Está bien que la ficha diga «Riesgo serio» y compare el riesgo con el de una estatina? | ☐ | ☐ | |
| 2 | La ficha no da cantidad (dice que la fuente no establece una cantidad segura). ¿Es lo correcto, o conviene decir algo más? | ☐ | ☐ | |
| 3 | ¿Falta avisar de forma explícita a quien ya toma una estatina o tiene enfermedad del hígado o riñón? | ☐ | ☐ | |
| 4 | ¿La advertencia de citrinina (contaminante que daña los riñones) es clara y correcta? | ☐ | ☐ | |
| 5 | ¿Falta alguna interacción? (por ejemplo, jugo de toronja u otras medicinas) | ☐ | ☐ | |
| 6 | ¿Se debe ocultar esta ficha de la app? | ☐ | ☐ | |

### Decisión del nutricionista

☐ Mostrar con el texto actual   ☐ Mostrar con cambios (anótelos abajo)   ☐ No mostrar en una app de uso general   ☐ Necesito consultar a un médico o farmacéutico

Cambios o texto que propone: ________________________________________________

________________________________________________________________________

________________________________________________________________________

**Decisión del nutricionista:** ________________________________________________

<div style="page-break-after: always"></div>

## 2. Yohimbe  (`yohimbe`)

### Lo que la app muestra hoy (texto exacto en español)

**Aviso arriba de la ficha:** «Información general. Consulta con tu médico.»

**Qué es:** Árbol siempreverde de África central y occidental. Su corteza contiene yohimbina y se ha usado tradicionalmente como afrodisíaco.

**Para qué lo usa la gente:**
- Problemas de erección
- Rendimiento deportivo
- Controlar el peso

**Qué dice la evidencia:** *Evidencia insuficiente.* NCCIH dice que no hay evidencia suficiente de que ayude en ninguna condición y que los estudios han documentado sus riesgos. Algunos países han restringido o prohibido estos productos.

**Precauciones:**
- Riesgo serio: la yohimbina se ha ligado a latidos irregulares, problemas de presión, infartos y convulsiones.
- Un estudio de un centro de envenenamientos de California halló problemas de estómago, pulso rápido, ansiedad y presión alta.
- Las etiquetas muchas veces no dicen cuánta yohimbina trae el producto, y varía mucho.
- No la uses si tomas antidepresivos IMAO o tricíclicos. Puede ser insegura en embarazo y lactancia.
- Si piensas usarla, consulta antes con tu médico.

**Cantidad de referencia** (*La fuente no da una cantidad*): La fuente no establece una cantidad segura. Es un producto de riesgo: no lo tomes sin hablar con tu médico.
  Nota que acompaña (plantilla de la app; la fuente se muestra como enlace): «Según https://www.nccih.nih.gov/health/yohimbe. Es información general, no una recomendación para ti: pregunta a tu médico antes de tomarlo.»

**Cómo se toma:** Se vende en cápsulas y en extracto líquido. Un fabricante indica mezclar el líquido con agua o jugo; sigue la etiqueta o lo que te indique tu profesional de salud. Es una planta de riesgo: consulta antes.

**Efectos secundarios:**
- Se ha ligado la yohimbina a latidos irregulares, problemas de presión, infartos y convulsiones.
- Problemas de estómago, pulso rápido, ansiedad y presión alta.

**Interacciones:**
- Medicinas que pueden interactuar con la yohimbina; consulta a tu médico antes de usarla.

**Cómo se vende:** Se vende sobre todo como suplemento dietético; la cantidad de yohimbina varía mucho y algunos productos casi no la tienen.

**Fuentes que cita:**
- NCCIH: Yohimbe: https://www.nccih.nih.gov/health/yohimbe
- Etiqueta del fabricante: https://api.ods.od.nih.gov/dsld/s3/pdf/235386.pdf (etiqueta de un producto, no revisión oficial)

### Preguntas para el nutricionista (marque Sí / No o escriba corto)

| # | Pregunta | Sí | No | Respuesta corta |
|---|---|:-:|:-:|---|
| 1 | ¿Está bien que la ficha diga «Riesgo serio» (latidos irregulares, presión, infartos, convulsiones)? | ☐ | ☐ | |
| 2 | La ficha no da cantidad. ¿Es lo correcto? | ☐ | ☐ | |
| 3 | ¿Falta avisar a personas con presión alta, problemas del corazón o ansiedad? (la ficha solo nombra IMAO y tricíclicos) | ☐ | ☐ | |
| 4 | La sección «Interacciones» solo dice «Medicinas que pueden interactuar…; consulta a tu médico». ¿Debe nombrar cuáles? | ☐ | ☐ | |
| 5 | ¿Está bien que se muestre en «Para qué lo usa la gente» el uso para problemas de erección, rendimiento y controlar el peso? | ☐ | ☐ | |
| 6 | ¿Se debe ocultar esta ficha de la app? | ☐ | ☐ | |

### Decisión del nutricionista

☐ Mostrar con el texto actual   ☐ Mostrar con cambios (anótelos abajo)   ☐ No mostrar en una app de uso general   ☐ Necesito consultar a un médico o farmacéutico

Cambios o texto que propone: ________________________________________________

________________________________________________________________________

________________________________________________________________________

**Decisión del nutricionista:** ________________________________________________

<div style="page-break-after: always"></div>

## 3. Kava  (`kava`)

### Lo que la app muestra hoy (texto exacto en español)

**Aviso arriba de la ficha:** «Información general. Consulta con tu médico.»

**Qué es:** Planta del Pacífico Sur de la familia de la pimienta. En Estados Unidos se vende como suplemento y se sirve en bares de kava.

**Para qué lo usa la gente:**
- Ansiedad
- Relajación

**Qué dice la evidencia:** *Evidencia limitada.* NCCIH dice que podría ayudar con la ansiedad, aunque tarda varias semanas en hacer efecto y no parece ayudar en el trastorno de ansiedad generalizada. Para otros usos la evidencia es insuficiente.

**Precauciones:**
- Riesgo serio: se han ligado productos de kava a casos raros, pero a veces graves, de daño del hígado, algunos mortales.
- Puede causar malestar de estómago, dolor de cabeza y mareo. Con uso largo y en cantidades altas, puede causar piel seca y escamosa.
- No la combines con sedantes, benzodiacepinas ni alcohol.
- Puede tener riesgos especiales en embarazo y lactancia. Consulta con tu médico antes de usarla.

**Cantidad de referencia** (*La fuente no da una cantidad*): La fuente no establece una cantidad segura. Es un producto de riesgo: no lo tomes sin hablar con tu médico.
  Nota que acompaña (plantilla de la app; la fuente se muestra como enlace): «Según https://www.nccih.nih.gov/health/kava. Es información general, no una recomendación para ti: pregunta a tu médico antes de tomarlo.»

**Cómo se toma:** Se toma como bebida de kava, que se prepara con agua y se sirve en bares de kava, o como suplemento dietético.

**Efectos secundarios:**
- Malestar de estómago, dolor de cabeza y mareo.
- Casos raros, pero a veces graves, de daño del hígado.
- Con uso largo y cantidades altas: piel seca y escamosa, ojos rojos y color amarillo temporal en piel, pelo y uñas.

**Interacciones:**
- Sedantes, benzodiacepinas y alcohol: no se combinan.
- Otras hierbas y medicinas pueden interactuar de forma dañina; consulta a tu médico si tomas alguna.

**Cómo se vende:** Como suplemento dietético y como bebida de kava.

**Fuentes que cita:**
- NCCIH: Kava: https://www.nccih.nih.gov/health/kava

### Preguntas para el nutricionista (marque Sí / No o escriba corto)

| # | Pregunta | Sí | No | Respuesta corta |
|---|---|:-:|:-:|---|
| 1 | ¿Está bien que la ficha diga «Riesgo serio» por el daño del hígado, «algunos mortales»? | ☐ | ☐ | |
| 2 | La ficha no da cantidad. ¿Es lo correcto? | ☐ | ☐ | |
| 3 | ¿Falta avisar de forma explícita a quien tiene enfermedad del hígado, toma alcohol o toma medicinas que afectan el hígado? | ☐ | ☐ | |
| 4 | ¿Falta advertir sobre conducir o manejar maquinaria? | ☐ | ☐ | |
| 5 | ¿Se debe ocultar esta ficha de la app? | ☐ | ☐ | |

### Decisión del nutricionista

☐ Mostrar con el texto actual   ☐ Mostrar con cambios (anótelos abajo)   ☐ No mostrar en una app de uso general   ☐ Necesito consultar a un médico o farmacéutico

Cambios o texto que propone: ________________________________________________

________________________________________________________________________

________________________________________________________________________

**Decisión del nutricionista:** ________________________________________________

<div style="page-break-after: always"></div>

## 4. DHEA (deshidroepiandrosterona)  (`dhea`)

### Lo que la app muestra hoy (texto exacto en español)

**Aviso arriba de la ficha:** «Información general. Consulta con tu médico.»

**Qué es:** Hormona que producen las glándulas suprarrenales y el hígado. El cuerpo la convierte en hormonas sexuales masculinas y femeninas, y sus niveles bajan con la edad.

**Para qué lo usa la gente:**
- Tejido vaginal delgado y seco (uso con receta)
- Piel que envejece
- Ánimo y depresión

**Qué dice la evidencia:** *Evidencia moderada.* MedlinePlus la califica como probablemente eficaz para el tejido vaginal delgado (con receta) y posiblemente eficaz para la piel que envejece y la depresión. Es posiblemente ineficaz para el envejecimiento y la fuerza muscular.

**Precauciones:**
- Es una hormona: en cantidades altas o por mucho tiempo es posiblemente insegura y podría subir el riesgo de cáncer.
- Evítala en embarazo y lactancia, y si tienes problemas del hígado, ovario poliquístico o condiciones sensibles a hormonas, como cáncer de seno, útero u ovario.
- Puede causar acné y malestar de estómago, y puede interactuar con antidepresivos, anticoagulantes, estrógenos y testosterona.
- Está prohibida en el deporte por el Comité Olímpico Internacional, la NCAA y la agencia mundial antidopaje.
- No la tomes sin supervisión: consulta con tu médico antes de usarla.

**Cantidad de referencia** (*La fuente no da una cantidad*): La fuente no establece una cantidad segura. Es un producto de riesgo: no lo tomes sin hablar con tu médico.
  Nota que acompaña (plantilla de la app; la fuente se muestra como enlace): «Según https://medlineplus.gov/druginfo/natural/331.html. Es información general, no una recomendación para ti: pregunta a tu médico antes de tomarlo.»

**Cómo se toma:** Se toma por boca como suplemento. Un profesional de salud puede decirte qué producto y qué cantidad se ajustan a tu caso.

**Efectos secundarios:**
- Acné y molestias de estómago, que suelen ser leves.
- Con cantidades altas o uso prolongado aumenta el riesgo de efectos graves, como cáncer.

**Interacciones:**
- Fulvestrant: no debe tomarse junto con esta sustancia.
- Antidepresivos: riesgo de efectos graves.
- Medicinas que hacen más lenta la coagulación: riesgo de sangrado.

**Cómo se vende:** Suplementos para tomar, cremas para la piel y productos vaginales; hay uno con receta para el tejido vaginal delgado.

**Fuentes que cita:**
- MedlinePlus: DHEA: https://medlineplus.gov/druginfo/natural/331.html

### Preguntas para el nutricionista (marque Sí / No o escriba corto)

| # | Pregunta | Sí | No | Respuesta corta |
|---|---|:-:|:-:|---|
| 1 | ¿Está bien llamarla «hormona» y avisar que en cantidades altas o por mucho tiempo es «posiblemente insegura» y podría subir el riesgo de cáncer? | ☐ | ☐ | |
| 2 | La ficha no da cantidad. ¿Es lo correcto? | ☐ | ☐ | |
| 3 | ¿Es correcto dejar «Evidencia moderada» cuando la misma ficha dice que es posiblemente ineficaz para el envejecimiento y la fuerza muscular? | ☐ | ☐ | |
| 4 | ¿Falta advertir a menores de edad, a personas con problemas del corazón o a quien tiene cáncer sensible a hormonas en su historial? | ☐ | ☐ | |
| 5 | La ficha menciona que está prohibida en el deporte. ¿Se mantiene ese aviso? | ☐ | ☐ | |
| 6 | ¿Se debe ocultar esta ficha de la app? | ☐ | ☐ | |

### Decisión del nutricionista

☐ Mostrar con el texto actual   ☐ Mostrar con cambios (anótelos abajo)   ☐ No mostrar en una app de uso general   ☐ Necesito consultar a un médico o farmacéutico

Cambios o texto que propone: ________________________________________________

________________________________________________________________________

________________________________________________________________________

**Decisión del nutricionista:** ________________________________________________

<div style="page-break-after: always"></div>

## 5. Naranja amarga  (`bitter-orange`)

### Lo que la app muestra hoy (texto exacto en español)

**Aviso arriba de la ficha:** «Información general. Consulta con tu médico.»

**Qué es:** Fruta cítrica (Citrus aurantium) que se usa en la cocina, en bebidas y en perfumes. Sus suplementos contienen sinefrina, un compuesto parecido a la efedrina.

**Para qué lo usa la gente:**
- Controlar el peso
- Rendimiento deportivo
- Hongos de la piel (aceite)

**Qué dice la evidencia:** *Evidencia insuficiente.* NCCIH dice que no se ha demostrado que ayude en ninguna condición: los estudios para peso y rendimiento fueron pequeños y casi todos no hallaron beneficio.

**Precauciones:**
- Los suplementos preocupan por reportes de ritmos anormales del corazón, infartos y derrames, aunque casi todos los productos tenían varios ingredientes.
- Un análisis de la FDA halló muchos productos con cantidades de sinefrina incorrectas, y seis con aminas sintéticas no permitidas.
- En embarazo y lactancia podría no ser segura.
- Consulta con tu médico antes de usarla, sobre todo si tomas medicamentos.

**Cantidad de referencia** (*La fuente no da una cantidad*): La fuente no establece una cantidad segura. Es un producto de riesgo: no lo tomes sin hablar con tu médico.
  Nota que acompaña (plantilla de la app; la fuente se muestra como enlace): «Según https://www.nccih.nih.gov/health/bitter-orange. Es información general, no una recomendación para ti: pregunta a tu médico antes de tomarlo.»

**Cómo se toma:** El aceite se usa sobre la piel o en aromaterapia.

**Efectos secundarios:**
- Puede subir la presión y el pulso, según algunos estudios.
- Con suplementos se han reportado ritmos cardíacos anormales, infartos y derrames.

**Interacciones:**
- Cafeína y otros estimulantes: pueden aumentar la presión y el pulso.
- Efedrina: no se combinan; en EE. UU. está prohibida en suplementos.

**Cómo se vende:** Aceite para la piel y para aromaterapia, y extractos.

**Fuentes que cita:**
- NCCIH: Bitter Orange: https://www.nccih.nih.gov/health/bitter-orange

### Preguntas para el nutricionista (marque Sí / No o escriba corto)

| # | Pregunta | Sí | No | Respuesta corta |
|---|---|:-:|:-:|---|
| 1 | ¿Está bien el aviso sobre ritmos anormales del corazón, infartos y derrames, aunque casi todos los productos tenían varios ingredientes? | ☐ | ☐ | |
| 2 | La ficha no da cantidad. ¿Es lo correcto? | ☐ | ☐ | |
| 3 | ¿Falta advertir de forma explícita a personas con presión alta, problemas del corazón o que toman otros estimulantes o medicinas? | ☐ | ☐ | |
| 4 | ¿Debe decir que es la planta que contiene sinefrina, y que las etiquetas pueden no ser exactas? (hoy lo dice en parte) | ☐ | ☐ | |
| 5 | ¿Se debe ocultar esta ficha de la app? | ☐ | ☐ | |

### Decisión del nutricionista

☐ Mostrar con el texto actual   ☐ Mostrar con cambios (anótelos abajo)   ☐ No mostrar en una app de uso general   ☐ Necesito consultar a un médico o farmacéutico

Cambios o texto que propone: ________________________________________________

________________________________________________________________________

________________________________________________________________________

**Decisión del nutricionista:** ________________________________________________

<div style="page-break-after: always"></div>

## 6. Proteína de suero de leche (whey)  (`whey-protein`)

**Por qué está aquí:** la auditoría detectó que la precaución de embarazo y lactancia del catálogo es más débil que lo que dice su fuente oficial (MedlinePlus aconseja evitarla; la app solo dice «consulta con tu médico»). Corresponde al nutricionista decidir el texto antes de publicar.

### Lo que la app muestra hoy (texto exacto en español)

**Aviso arriba de la ficha:** «Información general. Consulta con tu médico.»

**Qué es:** Proteína que sale del suero, el líquido que queda cuando la leche se separa al hacer queso. Se vende sobre todo en polvo.

**Para qué lo usa la gente:**
- Sumar proteína a lo que comes
- Apoyar la masa muscular junto con ejercicio de fuerza

**Qué dice la evidencia:** *Evidencia moderada.* MedlinePlus la califica como posiblemente eficaz contra la pérdida de músculo y fuerza por la edad, junto con ejercicio de fuerza. Para otros usos no hay evidencia suficiente.

**Precauciones:**
- Evítala si eres alérgico a la leche de vaca.
- En cantidades altas puede causar gases, hinchazón, náuseas, acné o dolor de cabeza.
- Puede reducir la absorción de algunos medicamentos, como ciertos antibióticos, la levodopa y los bisfosfonatos.
- Si tomas medicamentos, estás embarazada o dando pecho, consulta con tu médico.

**Cantidad de referencia** (*Cantidades usadas en estudios*): Adultos: según la fuente, se han usado hasta 30 gramos al día por hasta 6 meses.
  Nota que acompaña (plantilla de la app; la fuente se muestra como enlace): «Según https://medlineplus.gov/druginfo/natural/833.html. Es información general, no una recomendación para ti: pregunta a tu médico antes de tomarlo.»

**Cómo se toma:** Se toma por vía oral como suplemento de proteína. El fabricante indica tomarlo con un vaso de agua, o como te indique tu profesional de salud.

**Efectos secundarios:**
- Más evacuaciones, hinchazón o gases
- Náuseas, acné o dolor de cabeza
- Sed, poco apetito o cansancio

**Interacciones:**
- Puede reducir la absorción de la levodopa; no la tomes al mismo tiempo
- Puede reducir el efecto de algunos antibióticos y de los bisfosfonatos
- Evítala si eres alérgico a la leche de vaca

**En qué alimentos está:** Se obtiene del suero: la parte acuosa de la leche que se separa de la cuajada al hacer queso.

**Cómo se vende:** Polvo, en tipos como aislado, concentrado e hidrolizado.

**Fuentes que cita:**
- MedlinePlus: Whey Protein: https://medlineplus.gov/druginfo/natural/833.html
- Etiqueta del fabricante: https://www.bulksupplements.com/products/whey-protein-powder-isolate-90-percent-clean (etiqueta de un producto, no revisión oficial)

### Preguntas para el nutricionista (marque Sí / No o escriba corto)

| # | Pregunta | Sí | No | Respuesta corta |
|---|---|:-:|:-:|---|
| 1 | La precaución actual sobre embarazo y lactancia es solo «consulta con tu médico». ¿Debe decir claramente «evítala en embarazo y lactancia», como aconseja MedlinePlus según la auditoría del proyecto? | ☐ | ☐ | |
| 2 | ¿Está bien la cantidad «hasta 30 gramos al día por hasta 6 meses» como cantidad usada en estudios, sin recomendación personal? | ☐ | ☐ | |
| 3 | ¿Falta advertir a personas con enfermedad del riñón o del hígado? | ☐ | ☐ | |
| 4 | ¿Falta advertir a personas con intolerancia a la lactosa (distinta de la alergia a la leche)? | ☐ | ☐ | |
| 5 | ¿El texto «Apoyar la masa muscular junto con ejercicio de fuerza» es aceptable con la nota de evidencia moderada? | ☐ | ☐ | |
| 6 | ¿Se debe ocultar o cambiar algo más en esta ficha? | ☐ | ☐ | |

### Decisión del nutricionista

☐ Mostrar con el texto actual   ☐ Mostrar con cambios (anótelos abajo)   ☐ No mostrar en una app de uso general   ☐ Necesito consultar a un médico o farmacéutico

Cambios o texto que propone: ________________________________________________

________________________________________________________________________

________________________________________________________________________

**Decisión del nutricionista:** ________________________________________________

<div style="page-break-after: always"></div>

## Otras entradas de alto riesgo que ya están en la app (para que las mire con el mismo cuidado)

Según `docs/REVISION_PROFESIONAL.md` sección 2.2. Marque cualquiera que **no** debería mostrarse:

☐ efedra  ☐ DMAA  ☐ DMHA  ☐ higenamina  ☐ SARMs  ☐ yohimbina HCl  ☐ sinefrina  ☐ plata coloidal  ☐ mezclas para bajar de peso  ☐ potenciadores de testosterona  ☐ limpieza de colon  ☐ carbón activado  ☐ poleo  ☐ otra: __________

---

## Otros puntos de revisión que ya están listados (resumen de `docs/REVISION_PROFESIONAL.md`)

Los textos completos, tablas y cifras de cada punto están en ese documento. Aquí va solo la pregunta corta; responda Sí / No.

### A. Suplementos en general (sección 2)
| # | Pregunta | Sí | No |
|---|---|:-:|:-:|
| A1 | La estructura de la ficha (qué es, para qué se estudia, evidencia, precauciones, aviso médico) es adecuada para el público general. | ☐ | ☐ |
| A2 | La forma de mostrar la «cantidad de referencia» («según la fuente… no es una recomendación para ti») es adecuada. | ☐ | ☐ |
| A3 | Las 46 fichas cuya única fuente es la etiqueta de un fabricante deben quedar con la etiqueta «sin revisión oficial» (o ocultarse). | ☐ | ☐ |
| A4 | Las 131 fichas con cantidad «ninguna» y las 15 sin campo de cantidad se pueden dejar así. | ☐ | ☐ |
| A5 | Puedo firmar el campo `reviewed` para estas fichas: ______________________________ | ☐ | ☐ |

### B. Calorías y macros (sección 1, nutricionista)
| # | Pregunta | Sí | No |
|---|---|:-:|:-:|
| B1 | La fórmula de metabolismo basal (Mifflin–St Jeor) y los factores de actividad 1,2 a 1,9 son aceptables para uso general. | ☐ | ☐ |
| B2 | Los pisos de 1.500 kcal (hombre) y 1.200 kcal (mujer) son aceptables como piso de la app. | ☐ | ☐ |
| B3 | El reparto «alto en proteína» (50 % de las calorías, tope de 3 g/kg) es aceptable para adultos sanos con el aviso actual. Si no: proponga ____ g/kg. | ☐ | ☐ |
| B4 | El aviso de proteína (riñones, embarazo, medicinas de diabetes y presión) es suficiente. | ☐ | ☐ |
| B5 | La revisión semanal (7.700 kcal por kilo, tope de 150 kcal por semana, regla del 70 %) es prudente. | ☐ | ☐ |
| B6 | Las 87 comidas caseras sin fuente oficial y sus porciones domésticas son razonables (marque «Corregir» en la tabla de la sección 1.4 del otro documento). | ☐ | ☐ |

### C. Semáforo de alimentos y Plato Come Feliz
| # | Pregunta | Sí | No |
|---|---|:-:|:-:|
| C1 | Un índice tipo NRF8.3 por 100 kcal es base razonable para orientar. | ☐ | ☐ |
| C2 | Los cortes 35 / 10 / −10 y el alcohol siempre en rojo son aceptables. | ☐ | ☐ |
| C3 | Se debe **ocultar** el semáforo para algún grupo (por ejemplo, personas con trastornos de la conducta alimentaria): ____________ | ☐ | ☐ |
| C4 | El texto «experimental, no validado» es suficiente. | ☐ | ☐ |
| C5 | Contar embutidos y lácteos como proteína en el plato, medir por gramos y el mensaje «añade una grasa» son aceptables. | ☐ | ☐ |
| C6 | Confirmo que la cita de 1,2 a 1,6 g/kg de proteína (Guías Alimentarias de EE. UU. 2025–2030) es correcta y bien usada. | ☐ | ☐ |

### D. Ejercicio (otro profesional; solo para que se sepa que está pendiente)
La técnica de los 68 ejercicios y los videos pasan por un profesional del ejercicio (sección 3 del otro documento). No se le pide opinión a usted.

---

## Reglas de marca que deben mantenerse en cualquier texto nuevo

- Marcos es **Coach de fitness y de transformación**; nunca se le llama médico ni nutricionista.
- Sin promesas de resultados, sin «garantizado», sin antes y después.
- Sin nombres de marcas comerciales en el texto visible (los enlaces de «Etiqueta del fabricante» muestran solo ese nombre).
- Cada ficha termina remitiendo a **«Consulta con tu médico»**.
- Las cantidades solo van en el campo de cantidad, con su fuente, y nunca como consejo personal.

## Firma del profesional

Con mi firma declaro que revisé las fichas que marqué arriba, dentro de mi especialidad.

Fichas que revisé: ☐ 1  ☐ 2  ☐ 3  ☐ 4  ☐ 5  ☐ 6  ☐ Secciones A, B, C

Nombre: ______________________  Profesión: ______________________  N.º de licencia: ______________  Fecha: ____________

Firma: ______________________

*Cómo devolver este documento:* foto o escaneo de las hojas llenas, o respuesta por correo/WhatsApp con el número de ficha y de pregunta.

---

## Pregunta añadida (29 nov): meta de proteína del reparto «alto en proteína»

En la prueba con el teléfono, un perfil de 199 lb (90 kg) con meta de 2,530 kcal recibió una meta de **271 g de proteína al día**.

**Cómo calcula hoy la app** (`src/lib/nutrition.ts`):
- El reparto que trae la app por defecto es «alto en proteína»: el **50 % de las calorías** viene de la proteína.
- Con 2,530 kcal eso serían 316 g. La app lo limita a **3 g por kg de peso**, que en este caso son 271 g.
- El máximo técnico de la app es 500 g.
- El otro reparto, «equilibrado», usa 1.6 g/kg, con un tope del 35 % de las calorías.

Preguntas:
1. ¿Es adecuado que el reparto **por defecto** sea el 50 % de las calorías en proteína? ☐ Sí ☐ No → ¿cuál?: ______
2. ¿Es adecuado el tope de **3 g/kg**? ☐ Sí ☐ No → ¿cuál?: ______ g/kg
3. ¿Debería ser «equilibrado» (1.6 g/kg) el reparto por defecto? ☐ Sí ☐ No
4. ¿Hace falta un aviso cuando la meta pasa de cierto valor? ☐ Sí ☐ No → texto: ______

**Decisión del nutricionista:** ____________________________________________

No se cambia nada en la app hasta tener su respuesta.

---

## Fichas de suplementos marcadas «en revisión» (auditoría P-AUDIT, 29 nov 2026)

Estas seis fichas llevan `inReview: true` en su archivo de datos (`src/data/supplements/`). Mientras estén así, la ficha muestra el aviso de revisión y, en lugar de las cantidades, el texto «Cantidades en revisión profesional». **No se cambió ningún contenido de salud**: solo se ocultan las cantidades hasta que usted las confirme o corrija. Para levantar la marca hay que corregir el texto con la fuente y quitar `inReview`.

| Id (archivo) | Nota de la auditoría | Qué se pide al revisor |
|---|---|---|
| `whey-protein` (batch-01) · T06 | Figura sin revisión especializada; generaliza la precaución en embarazo y lactancia y el diseño muestra la cantidad antes de las advertencias detalladas. Cotejada con MedlinePlus (la fuente de la ficha). | Alinear el texto ES/EN con la fuente, confirmar precauciones y el orden (advertencias antes de cantidades). |
| `calcium-ascorbate` (batch-10) · T07 · **bloquea publicar ese bloque** | Mezcla máximos genéricos de los dos nutrientes (2,000 mg de vitamina C y 1,500 mg de calcio). La fuente (Health Canada, apéndice I, tabla 16) explica que aplicar el máximo general de calcio a esta forma rebasa el máximo de vitamina C de esa monografía. | Corregir forma, unidad y alcance en ambos idiomas; no presentar un máximo regulatorio como recomendación personal. |
| `horse-chestnut` (batch-05) · T08 | No separa con suficiente claridad las preparaciones revisadas de las partes crudas (Health Canada y NCCIH). | Aclarar formulación y riesgo; no mostrar cantidades aplicables a material no identificado. |
| `bentonite-clay` (batch-10) · T09 | La referencia citada (PMC5632318) no acreditó las instrucciones precisas de separar fármacos ni la de macrólidos; que falte respaldo no es evidencia de inocuidad. | Quitar instrucciones no sustentadas y mantener solo advertencias verificadas. |
| `zinc-bisglycinate` (batch-10) · T10 | El rango de monografía (0.7–50 mg de zinc elemental) no aclara que no equivale al límite de ingesta total (ficha NIH-ODS sobre zinc). | Separar límite de producto, ingesta total y cantidad de referencia. |
| `moringa-leaf` (batch-09) · T10 | La cantidad descansa en una etiqueta comercial que no se pudo abrir; queda sin verificar. | Verificar la fuente o retirar la cantidad: no publicar cantidades sin fuente verificable. |

Fuente de las notas: `docs/AUDITORIA_CHATGPT_RESULTADO.md`, sección 1 (T06–T10).

**Decisión del nutricionista / revisor:** ____________________________________________

