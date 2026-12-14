# Punto 138 · Revisión de fuentes de suplementos · corte inicial

**4/40 fichas revisadas; 36 aún sin selección acordada.** En C44, `src/app/supplements.tsx:225` resuelve `FEATURED_SUPPLEMENT_IDS`. `src/data/supplementsFeatured.ts` enumera únicamente las cuatro fichas de esta tabla. La nota visible (`src/i18n/es.ts:2538`) aclara que es una selección editorial, no un ranking ni una recomendación. No accedí a datos reales, ni afirmo que el resto del catálogo carezca de mediciones en otros sistemas.

Cotejo documental: “coincide” se refiere al campo indicado, no a dosis, seguridad, aprobación profesional, fabricante ni a toda la ficha. Se revisa aquí una fuente institucional ya citada por cada ficha; los enlaces comerciales no se verificaron.

| ID | Fuente | Qué dice | ¿Coincide con la ficha? |
|---|---|---|---|
| whey-protein | [MedlinePlus, 833](https://medlineplus.gov/druginfo/natural/833.html) | Identifica la proteína del suero como suplemento proteico. La valoración favorable sobre masa y fuerza con entrenamiento se refiere específicamente a la pérdida muscular asociada con la edad; para varios usos la evidencia es insuficiente. | **Parcial:** el origen y uso proteico coinciden. Acotar la frase general de masa muscular a la población y condiciones de la evidencia citada, o añadir una fuente específica para la afirmación general. |
| creatine | [MedlinePlus, 873](https://medlineplus.gov/druginfo/natural/873.html) | Identifica creatina en el cuerpo y en carne y mariscos; participa en la producción de energía muscular. Describe resultados posibles y variables en fuerza y rendimiento. | **Sí** para identidad y nota de evidencia de fuerza/rendimiento. Este cotejo no valida una afirmación universal de aumento de masa. |
| vitamin-d | [MedlinePlus, vitamina D](https://medlineplus.gov/ency/article/002405.htm) | Describe una vitamina liposoluble que contribuye a absorber calcio y mantener los huesos; resume fuentes alimentarias y síntesis relacionada con exposición solar. | **Sí** para identidad y función ósea. No valida indicaciones individuales ni una dosis. |
| omega-3 | [NCCIH, omega-3](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) | Distingue EPA/DHA, suplementos y productos de receta. Resume una revisión que observó menor nivel de triglicéridos; no implica el mismo efecto para cada suplemento o persona. La evidencia varía por desenlace. | **Parcial:** coincide el resumen de triglicéridos, pero «Cuidar el corazón» y «Salud del cerebro y los ojos» son más amplios que lo que esta fuente permite afirmar sin contexto. |

**Necesita:** lista agregada de otros 36 IDs por uso, sin datos personales, o confirmación de que se usará una **prioridad editorial**, no un ranking. Alternativa: seleccionar por relevancia para la rutina y nutrición básica, excluyendo fichas de advertencia del listado de destacados; revisar por separado esas fichas cuando corresponda.

No se escribieron fechas ni se cambiaron `checkedAt`, fichas, banderas de revisión o código. Cero créditos.
