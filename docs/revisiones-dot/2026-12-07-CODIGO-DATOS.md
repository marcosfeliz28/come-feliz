# Auditoría de las entregas de código y datos de Dot (2026-12-07)

**Alcance:** entregas 16, 29, 31, 32 y 50, de `origin/chatgpt/entrega-total:docs/entregas-dot/2026-12-07/`.
**Base de prueba:** `candidata-9` (73403dba), en un worktree desechable con `npm ci --ignore-scripts` real. No se hizo push y no se tocó ningún otro worktree.
**Fecha:** 2026-12-07.

## Veredictos

| Entrega | Veredicto | Motivo principal |
|---|---|---|
| **16 Semáforo con motivo** | **ACEPTAR** (como refactor) | Es correcto y no cambia ningún color. **No arregla** el verde de alimentos con mucho sodio o grasa saturada, y nunca pretendió hacerlo. Eso queda como tarea aparte. |
| **29 Evidencia por uso** | **CORREGIR** | Solo en español, un uso por ficha y una sola fuente para las 30. Pone a la cafeína en «moderada» para resistencia, cuando la evidencia es fuerte. No encaja en el modelo de la app. |
| **31 Límites superiores (UL)** | **ACEPTAR con correcciones menores** | Los UL están bien atribuidos: componente, unidades, edad y forma. Las dosis de estudio no se convierten en límites. Hay 2 fuentes en un dominio que la app no permite y el inventario es de una versión anterior. |
| **32 Menores y embarazo** | **CORREGIR** | Los ids existen y el texto es neutro. Pero el aviso global ya está en la app, una fuente (cdc.gov) no pasa el validador y algunas fichas quedarían por encima del máximo de 5 precauciones. La cobertura es muy corta (8 ids). |
| **50 Plantillas (6)** | **RECHAZAR** (rehacer) | No tiene kcal, macros, gramos, series ni repeticiones, así que **no se pueden** comprobar ni las calorías ni el volumen. No encaja en `PlanContent` v2 ni en `GuideTemplate`. Hay plantillas duplicadas, y Secado y Aumento comen igual. |

---

## 16 · Semáforo con motivo: lo que se comprobó

- **Aplicación del parche:** entra limpio en candidata-9, porque los 3 archivos que toca no cambiaron desde candidata-4. No hubo conflictos.
- **Pruebas:**
  - Jest focal (`foodQualityReason`, `semaforoExport`): 8 de 8 pasan.
  - **Jest completo:** 274 suites y 2540 tests en verde (2 skipped, 1 todo).
  - `tsc --noEmit`: 0 errores. `eslint` sobre los 4 archivos: 0 errores.
- **Verificador de Dot** (`verificar.mjs`): pide Node 24, pero se ejecutó en Node 22 con `--experimental-strip-types`. Base = `foodQuality.ts` de candidata-9; motor.json = blob 3d7faaff, el mismo en candidata-9. Resultado: «PASS: 859 decisiones base y 3344 escenarios… sin cambio de regla ni color». **Se confirma lo que Dot afirma.**
- **Comprobación propia más amplia** (sonda Jest temporal, ya borrada). Se pasaron los **13.739 alimentos** (lista genérica completa + integrados) por el motor viejo y por el nuevo:
  - 0 diferencias de decisión.
  - 0 alimentos sin `reason.key`.
  - Las 15 reglas aparecen. Las claves `light.rule.*` (8) y `light.none.*` (7) existen en `es.ts` y en `en.ts`.
- **Corrección del motor:** `explainDecision` asocia cada `RuleId` a un motivo, y TypeScript comprueba que el `switch` cubra todos los casos. El texto en pantalla es el mismo que antes:
  - antes: `RULE_TEXT` + `noColorDetail`;
  - ahora: las mismas claves, generadas por el motor.
  - No añade textos nuevos. Los que hay mantienen «experimental» y no hacen afirmaciones médicas.
- **Accesibilidad:** sin cambios. El `accessibilityLabel` de la tarjeta sigue llevando título, detalle y «cómo se decide», y la fila sigue usando `lightWords`.
- **Rendimiento:** `evaluateFood` se calcula en cada render en `FoodRow.tsx:35` y `meal.tsx:137`, sin memo, y `criteriaErrors` se llama dos veces por evaluación. **Esto ya estaba antes**; el parche solo suma un `switch` trivial.
- **Hallazgo independiente (sodio y grasa saturada): el parche lo CONSERVA por diseño.** Recuento en la lista completa, con verde y el sodio de la columna de la BD (si no, el de `quality.nutrients`) y la grasa saturada de `qualityOf`:

  | Criterio | Recuento propio | Recuento del encargo |
  |---|---|---|
  | Sodio > 800 mg/100 g | **52** (38 por `score` + 14 por `proteinCut`) | 48 |
  | Grasa saturada > 10 g | **31** (28 por `proteinCut` + 3 por `score`) | 28 |

  La diferencia de recuento sale del método y no cambia la conclusión. Ejemplos:
  - «Queso parmesano» US170848: 1175 mg de sodio, 14,85 g de saturada, verde por `proteinCut`.
  - «Camarones, secos»: 2175 mg.
  - «Alga EMI-TSUNOMATA»: 4331 mg.
  - «Aceite de hígado de bacalao»: 22,6 g de saturada.

  El comentario de cabecera de `foodQuality.ts` dice «un grupo no anula sodio ni grasa saturada», pero `proteinGreenFrom: 15` hace justo eso en lácteos y proteínas.
- **Falta en la entrega:** una prueba de UI o de paridad i18n que recorra todos los `reason.key` posibles y compruebe que existen en `es` y `en`. Hoy solo se comprobó a mano, en esta auditoría.

## 29 / 31 / 32 · Suplementos: lo que se comprobó

- **Ids:**
  - Los 30 de la entrega 29, los 30 de la 31 y los 8 de la 32 existen en `src/data/supplements/batch-*.json` (512 entradas en candidata-9).
  - Ninguno tiene `risk`.
  - La 31 Exclusiones lista los 482 restantes, sin solaparse con los 30.
- **Integridad:**
  - El `sha256Punto29` declarado en la 31 coincide con el archivo 29 entregado.
  - El CSV de la 31 tiene las mismas 30 filas y en el mismo orden que el JSON.
  - `doseKindInventario` coincide con `dose.kind` de la app en las 30 fichas y en los 482 excluidos.
  - **Pero 7 de los 13 blobs** que cita el LEEME de la 31 (batch-01 a 04, 08, 11 y 12) **no son los de candidata-9**: el inventario es de una V2 anterior.
- **Validador de la app** (`FORBIDDEN`, `USE_FORBIDDEN`): pasan los 68 textos de 29 y 32. No hay dosis, promesas ni marcas.
- **Hosts permitidos** (`ALLOWED_SOURCE_HOSTS`): fallan `www.cdc.gov` (entrega 32) y `www.nationalacademies.org` (fuentes P y C de la 31).
- **Encaje con el modelo:**
  - `Supplement` no tiene campos `evidenceByUse` ni `upperLimit`. No están en `ENTRY_KEYS` y `parseOne` rechaza los campos desconocidos.
  - Las fuentes de Dot son URL sueltas, no `{name, url}`.
  - `sources` admite como máximo 3 por ficha y `cautions` entre 1 y 5, de 5 a 220 caracteres cada una.
- **Vitaminas «fuertes» para rendimiento:** no aplica, porque la 29 no incluye vitaminas. Se cumple de forma trivial.

### Verificación por muestreo (10)

`ods.od.nih.gov`, `ncbi.nlm.nih.gov/books`, `cdc.gov` y `nationalacademies.org` responden 403 (Cloudflare o reCAPTCHA) desde este entorno, y Wayback falló. Lo que no se pudo abrir se marca así.

| # | Entrada | Afirmación de Dot | Estado de la verificación | Resultado |
|---|---|---|---|---|
| 1 | 29 `creatine` | Fuerza y esfuerzos breves: **fuerte** | Fuente independiente: ISSN, Kreider 2017, PMC5469049 («the most effective ergogenic nutritional supplement») | OK |
| 2 | 29 `caffeine` | Resistencia aeróbica: **moderada** | Fuente independiente: ISSN, Guest 2021, PMC7777221 («Aerobic endurance … most consistent moderate-to-large benefits»; 3–6 mg/kg) | **Infravalorada.** Debe ser fuerte, o justificarse con una cita de ODS |
| 3 | 29 `beta-alanine` | Esfuerzos intensos de duración intermedia: moderada | Fuente independiente: ISSN, Trexler 2015, PMC4501114 (efecto en tareas de 1–4 min; fuerza: «more research needed») | Plausible |
| 4 | 29 `whey-protein` | Masa muscular con fuerza: moderada | Fuente independiente: ISSN, Jäger 2017, PMC5477153 (metaanálisis +0,69 kg de masa libre de grasa; fuerza, mixta) | Plausible (defendible como moderada) |
| 5 | 29 `rice-protein` | Superioridad: insuficiente | Fuente independiente: PMC5477153 (arroz ≈ suero en un estudio de 8 semanas) | Coherente |
| 6 | 29 creatinas no monohidrato (8) | Superioridad frente a monohidrato: insuficiente | Fuente independiente: PMC5469049 (citrato, éster etílico, tamponada y nitrato no superan al monohidrato; **HCl no se menciona**) | Coherente. Malato, piruvato y HCl no se pudieron verificar |
| 7 | 31 `caffeine` | 400 mg/día es una observación de la FDA, **no un UL** | Fuente citada verificada: FDA, «Spilling the Beans» («400 milligrams … not generally associated with negative effects»; embarazo y lactancia: consultar) | OK. Está bien clasificada como no UL |
| 8 | 32 `caffeine` | FDA, cafeína pura o concentrada | Fuente citada verificada (una cucharadita ≈ 28 tazas; riesgo de error de medida) | OK, pero la página no trata embarazo ni menores |
| 9 | 32 ODS embarazo | La fuente existe y tiene UL de embarazo | Existencia comprobada por búsqueda («Dietary Supplements and Life Stages: Pregnancy»). Contenido **no verificable aquí** | Probablemente OK |
| 10 | 31 UL de Mg, Ca, P y Cl | Mg 65/110/350 mg (suplementario); Ca 1000/1500/2500/3000/2500/2000; P 3/4/3,5 g; Cl 2,3/2,9/3,4/3,6 g; Na y K sin UL (NASEM 2019) | **No verificable aquí** (ODS y NCBI dan 403). Coinciden con las tablas DRI que conoce el auditor | Probablemente OK. Dot debe adjuntar la cita de la tabla |

**Pendiente de verificar:** que la ficha ODS de ejercicio cubra glutamina, electrolitos, maltodextrina, dextrosa, proteína de guisante y de arroz, caseína, HMB ácido libre, creatina HCl, malato y piruvato, y mezclas preentreno. Para cada caso, Dot debe dar sección y cita literal. Si no, debe cambiar la fuente.

## 50 · Plantillas: lo que se comprobó

- **Ejercicios:** los 19 ids existen en el catálogo propio (`own-exercises.json`).
  - 6 tienen el vídeo retenido en `VIDEOS_UNDER_REVIEW`: `patada-de-gluteo-en-cuatro`, `peso-muerto-rumano-en-smith`, `curl-femoral-sentado`, `plancha-lateral-corta`, `paso-lateral-en-semisentadilla` y `peso-muerto-rumano-con-mancuernas`.
- **Lo que no se puede evaluar:** no hay kcal, proteína, carbohidratos, grasa, gramos ni porciones. La regla «kcal = 4P+4C+9F» **no es evaluable**. Tampoco hay series, repeticiones ni descanso, así que no se pueden juzgar ni el volumen ni `ROUTINE_LIMITS`.
- **Duplicados:**
  - Hay solo **7 menús diarios**, rotados igual en las 6 plantillas. Secado y Aumento comen exactamente lo mismo.
  - `secado` ≡ `base-4` y `aumento` ≡ `continuidad-8`: rutinas idénticas.
  - Todas tienen 2 días de fuerza con 3 ejercicios y la misma semana repetida 4 u 8 semanas, sin progresión.
- **Principiantes:** `base-4`, `secado` y `gluteos-casa` incluyen `peso-muerto-rumano-con-mancuernas` (nivel **intermedio**), y `gluteos-casa` incluye también `puente-con-mancuerna` (intermedio).
- **Idioma:** no hay inglés.
- **Positivo:**
  - Hay comida dominicana (mangú, moro de guandules, habichuelas, yuca, plátano, batata, guineo).
  - No hay afirmaciones médicas.
  - Incluye el aviso de «evitar activar como prescripción automática».

---

## Correcciones para Dot (listas para pegar)

### Entrega 16 · Semáforo
1. **`src/lib/__tests__/foodQualityReason.test.ts`:** añade una prueba de paridad que recorra las 15 `RuleId`, construya el `reason` de cada una y compruebe que `reason.key`, y `detailKey` si existe, están en `es.ts` y en `en.ts` (como en `src/i18n/__tests__`). Hoy la paridad solo se comprobó a mano.
2. **`LEEME.md` del 16:** corrige «Node 24». El verificador funciona en Node 22 con `--experimental-strip-types`. Aclara también que cubre 859 filas de motor.json, no el catálogo completo (13.739). Los auditores lo comprobaron sobre el catálogo completo: 0 diferencias.
3. **Nueva tarea, aparte de este parche (16-b, «topes de sodio y grasa saturada»):** el motor da verde a 52 alimentos con sodio > 800 mg/100 g y a 31 con grasa saturada > 10 g/100 g. Ejemplos:
   - US170848 «Queso parmesano»: 1175 mg y 14,85 g, verde por `proteinCut`.
   - US2706366 «Camarones, secos»: 2175 mg.
   - US167602 «Alga EMI-TSUNOMATA, seca»: 4331 mg.
   - US173577 «Aceite de hígado de bacalao»: 22,6 g de saturada.

   Propón un tope experimental «como máximo amarillo» (o naranja) por sodio o saturada por 100 g o por 100 kcal, con su `RuleId`, su texto ES/EN y la regeneración de motor.json. Tiene que pasar revisión nutricional antes de entrar. Así se corrige también la contradicción con la cabecera de `foodQuality.ts` («un grupo no anula sodio ni grasa saturada»).
4. **Opcional, rendimiento:** en `FoodRow.tsx` y `meal.tsx`, memoiza `evaluateFood` por `item.id` (por ejemplo, con un `Map` en `foodQuality.ts` o con `useMemo`) y calcula `criteriaErrors(c)` una sola vez en `decideFood`. Esto ya pasaba antes del parche.

### Entrega 29 · Evidencia por uso
5. **Todo el archivo:** falta el inglés. Cada `uso` y cada `nota` deben ser `{es, en}`.
6. **Todo el archivo:** la fuente debe ser `{name, url}`, como `SupplementSource`, y no una URL suelta. Incluye también la sección o tabla y la cita literal que respalda cada nivel.
7. **Todo el archivo:** las 30 fichas usan la misma fuente (ODS Exercise). En las que esa ficha no trate el ingrediente, da una fuente específica permitida (ODS, NIH/PMC, EFSA, Cochrane) o baja a «insuficiente» con la nota «la fuente no lo evalúa». Son:
   - `l-glutamine`, `electrolytes`, `maltodextrin`, `dextrose`;
   - `pea-protein`, `rice-protein`, `casein`;
   - `hmb-free-acid`;
   - `creatine-hcl`, `creatine-malate`, `creatine-pyruvate`, `creatine-citrate`, `creatine-magnesium-chelate`;
   - `pre-workout-blend`.
8. **`caffeine`:** «Resistencia aeróbica» = **fuerte**. La ISSN (PMC7777221) dice: «Aerobic endurance appears to be the form of exercise with the most consistent moderate-to-large benefits». Si mantienes «moderada», cítalo literalmente de ODS. Añade un segundo uso, «Fuerza y potencia / esfuerzos breves», en **moderada** (efectos pequeños de ~2–7 %).
9. **Fichas que solo valoran «superioridad»:** en ~15 fichas, el único «uso» es una comparación («Superioridad frente a monohidrato», «Superioridad para ganancia muscular», «Ventaja específica sobre otras proteínas», «Superioridad frente a otros carbohidratos»). Una comparación no es un uso. Pon primero el uso real, alineado con su `usedFor` (por ejemplo, `pea-protein`: «Aporte de proteína junto con fuerza»), y deja la comparación como segundo uso. Son:
   - `casein`, `pea-protein`, `rice-protein`, `hmb-free-acid`;
   - las 8 creatinas no monohidrato;
   - `maltodextrin`, `dextrose`.
10. **`electrolytes`:** «Rendimiento adicional en sesión corta / limitada» no corresponde al `usedFor` de la app («Reponer lo que se pierde al sudar»). Cambia el uso a «Reposición de líquidos y sodio en ejercicio largo o con calor» con nivel y fuente propios. Si es para sesión corta, el nivel es «insuficiente».
11. **`sodium-bicarbonate`:** el uso deportivo está bien, pero la ficha de la app solo cita MedlinePlus (antiácido). Añade la fuente deportiva como `{name, url}` y aclara en la nota los efectos gastrointestinales. No puede pasar de 3 fuentes en total.
12. **`creatine`:** separa la nota en dos usos, «fuerza y potencia» (fuerte) y «masa muscular con entrenamiento» (fuerte o moderada, con cita). Indica que la ficha de la app tiene `evidence: "moderada"` y propón si cambia o no.
13. **Esquema:** entrega una propuesta de tipo TS, `evidenceByUse?: {use:{es,en}; level:SupplementEvidence; note:{es,en}; source:string /* url de sources[] */}[]`, con límites (1–4 usos, longitudes) y pruebas en `parseOne`. Hoy `parseOne` rechazaría el campo («unknown field»).

### Entrega 31 · UL
14. **`fuentes.P` y `fuentes.C`:** `www.nationalacademies.org` no está en `ALLOWED_SOURCE_HOSTS`. Usa el equivalente en NCBI Bookshelf (DRI Macronutrients, `ncbi.nlm.nih.gov/books/NBK…`) o la tabla de ODS.
15. **LEEME y `Come-Feliz-31-Exclusiones.json` (`fuente`):** el inventario cita blobs de una V2 anterior. 7 de 13 no coinciden con candidata-9 (batch-01, 02, 03, 04, 08, 11 y 12). Rehazlo contra candidata-9, que tiene el campo `risk`, y actualiza los hashes. Los `doseKind` siguen coincidiendo.
16. **`componentes.*` (magnesio, calcio, fósforo, cloruro):** añade la cita literal de la tabla (ODS Tabla 3 o NASEM 2019 «UL Elements»), con su fecha de actualización. Los auditores no pudieron abrir ODS ni NCBI, y los valores deben poder comprobarse sin red: Mg 65/110/350 mg suplementario; Ca 1000/1500/2500/3000/2500/2000 mg; P 3/4/3,5 g; Cl 2,3/2,9/3,4/3,6 g.
17. **`caffeine`:** además de la FDA, añade como referencia distinta de un UL la opinión de la EFSA (2015) para embarazo y lactancia (200 mg/día) y para menores (3 mg/kg/día). Las dos fuentes son permitidas. Nota: hoy la app dice «trescientos miligramos» en el embarazo (`caffeine-anhydrous`, `cautions.es[1]`). Propón alinearlo con la cifra de la EFSA, citada.
18. **Esquema:** igual que en el punto 13. Propón el tipo `upperLimit` (estado, valor, unidad, alcance, grupos de edad y etapa, fuente `{name,url}`) y su validación. Hoy no existe en `Supplement`.

### Entrega 32 · Menores y embarazo
19. **`aviso`:** ya existe en la app (`es.ts`, aviso general de `supplements`: «Información para adultos; menores de 18: habla con tu pediatra», y lo mismo en EN). No lo dupliques. Elimínalo o propón reemplazar ese texto, citando la clave.
20. **Fichas `caffeine` y `niacin` (cdc.gov):** `www.cdc.gov` no pasa `ALLOWED_SOURCE_HOSTS`. Usa ODS o MedlinePlus, o pide que se añada `cdc.gov` a la lista blanca como cambio aparte.
21. **`caffeine-anhydrous` y `pre-workout-blend`:** ya tienen 5 `cautions`, el máximo del validador. Indica qué precaución reemplaza cada texto nuevo, o fusiónalo con la que ya habla de embarazo.
22. **`caffeine`, `caffeine-anhydrous`, `pre-workout-blend`:** el texto es una sola cadena por idioma para 3 ids con precauciones distintas, y algunas ya hablan de embarazo («no pases de trescientos miligramos…»). Entrega el texto por id, como reemplazo o adición, y deja como máximo 3 fuentes por ficha.
23. **`cod-liver-oil`:** hoy no tiene ninguna precaución de embarazo. El texto propuesto está bien. Añade también que el aceite de hígado de bacalao aporta vitamina A preformada y D. Fuente: ODS Vitamin A.
24. **`niacin`, `copper`, `manganese`:** explica por qué estos 3 y no otros con UL relevante en el embarazo (vitamina A en multivitamínicos, vitamina D, hierro, yodo, zinc, selenio, vitamina E, boro, colina) ni plantas de riesgo. Entrega la lista completa de ids que necesitan aviso de embarazo o menores, con un criterio reproducible (por ejemplo, «tiene UL distinto en embarazo» o «la fuente citada lo desaconseja»).
25. **`verificacion`:** deja de ser texto libre. Entrega el parche con pruebas que rendericen el aviso por id y que pasen `parseSupplements`.

### Entrega 50 · Plantillas
26. **Formato (las 6):** entrega cada plantilla en el formato de la app, `PlanContent` v2 (`{v:2, kind:'full', title, weeks, days:[{label, meals:[{name, items:[{food, amount}]}], exercises:[{name, sets, reps, rest?, exercise}]}]}`). Límites: 31 días, 8 comidas, 20 ítems por comida y 20 ejercicios. Si va al reto, el formato es `GuideTemplate`, con `food` = id de `LOCAL_FOODS`, `grams` entero de 1 a 1000 y `sets` de 1 a 10.
27. **Comidas (las 6):** pon gramos o porción por alimento y totales diarios de kcal, P, C y G. Cada día debe cumplir |kcal − (4P+4C+9F)| ≤ 5 %.
28. **`secado` frente a `aumento`:** hoy comen exactamente igual. Diferéncialas, por ejemplo con Aumento ≈ +20–30 % de energía como en `coach-app` («Aumento come un 30 % más de lo mismo»), sin dar un objetivo calórico personal.
29. **`base-4` ≡ `secado` y `continuidad-8` ≡ `aumento`:** las rutinas son idénticas. Diferéncialas o elimina los duplicados.
30. **Rutinas (las 6):** añade series, repeticiones o segundos, y descanso, por ejercicio (por ejemplo, desde `series_sugeridas` del catálogo: `sentadilla-goblet` 3 × 8–12). Añade también una progresión por bloque, porque hoy la misma semana se repite 8 semanas.
31. **`base-4`, `secado`, `gluteos-casa`:** cambia `peso-muerto-rumano-con-mancuernas` (intermedio, y además con vídeo retenido) por una alternativa de principiante del catálogo, por ejemplo `puente-de-gluteos` (principiante, sin material). En `gluteos-casa`, cambia también `puente-con-mancuerna` (intermedio) por `puente-de-gluteos` o `cf-sw15-side-lying-hip-abduction`. Justifica cada sustitución con el campo `nivel`.
32. **Ejercicios con vídeo retenido:** marca los que están en `VIDEOS_UNDER_REVIEW` (`patada-de-gluteo-en-cuatro`, `peso-muerto-rumano-en-smith`, `curl-femoral-sentado`, `plancha-lateral-corta`, `paso-lateral-en-semisentadilla`, `peso-muerto-rumano-con-mancuernas`) o sustitúyelos.
33. **Menús:** varíalos (hoy hay 7 rotados en las 6 plantillas) y añade la traducción EN de títulos, enfoque, comidas y textos de bloque.
34. **`gluteos-casa`:** indica el material necesario (mancuerna), porque el enfoque dice «material de casa».
