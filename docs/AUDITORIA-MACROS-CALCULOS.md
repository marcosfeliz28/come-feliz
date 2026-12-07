# Auditoría de cálculos, datos y seguridad — Macros y registro de comida

Worktree: `/home/user/wt/cand9` (commit `73403dba`). Solo lectura: `git status` quedó limpio.
Fecha fija de las pruebas: 7 de diciembre de 2026.

**Cómo se verificó.** Scripts desechables en `/tmp/claude-0/s/955045635210/scratchpad/macros-calc/` (`t1.js`…`t7.js`) que cargan las librerías reales del repo (`nutrition.ts`, `validate.ts`, `guestMacros.ts`, `openfoodfacts.ts`, `foods.ts`, `proteinSplit.ts`, `dates.ts`, `foodQuality.ts`) y una copia de `generic-foods.db`. Cada hallazgo dice **[test]** (reproducido con números) o **[lectura]** (visto en el código, sin ejecutar). No se hicieron llamadas reales a Open Food Facts ni al servidor.

Severidad: **BLOQUEA** (número equivocado que un usuario normal verá, riesgo de salud o pérdida de datos) · **CORREGIR** · **MEJORAR**.

---

## 1. Lo que está bien (verificado)

- **Mifflin-St Jeor correcta** [test]: hombre 80 kg, 180 cm, 30 años → 1780 kcal (10·80 + 6,25·180 − 5·30 + 5). Mujer: −161. Factores de actividad estándar (1,2 / 1,375 / 1,55 / 1,725 / 1,9). 7700 kcal/kg.
- **Deriva de redondeo pequeña** [test]: en 110 880 perfiles, proteína·4 + carbos·4 + grasa·9 se aparta de las kcal como máximo 4 kcal.
- **Conversión de unidades** [test]: lb→kg→lb y ft/in→cm→ft/in vuelven al mismo valor mostrado (150 lb → 68,04 kg → 150 lb; 5 ft 7 in → 170,2 cm → 5 ft 7 in). `parseDecimal` rechaza «1.234,5», «1e3», negativos y dígitos no latinos.
- **Fechas del diario** [test]: claves `YYYY-MM-DD` locales; `addDays`, `daysBetween` y `isValidDateKey` correctos en Santo Domingo, Nueva York y Beirut, y en Santiago (6 de septiembre) y La Habana (8 de marzo), que son días de cambio de hora sin medianoche.
- **Perfil fuera de rango** [test]: 300 kg / 250 cm / muy activo / subir 1,5 kg da 10 160 kcal y se rechaza (`calculatedGoalsProblem` → `kcal`).
- **Deshacer** [lectura]: `undoEntries` (`src/db/repo.ts:172`) borra solo los ids exactos, en transacción, y falla si no borra todo. Los ids son `AUTOINCREMENT`.
- **Servidor de productos** [lectura]: `server/products/rows.ts:129-137` filtra 0–902 kcal, P+C+G ≤ 101 g y energía coherente con 4-4-9 (±20 % o 30 kcal). Sodio en mg.
- **Foto con IA** [lectura]: consentimiento versionado y vuelto a leer justo antes de subir; la foto se recodifica a JPEG (pierde EXIF/GPS); el servidor acota y marca los ítems físicamente imposibles (`server/src/ai/sanitize.ts`); el log del servidor no guarda la imagen.
- **Voz** [lectura]: se interpreta en el teléfono; el texto avisa de que el dictado del teclado puede pasar por Apple o Google (`es.ts:695`).
- **Privacidad de códigos de barras** [lectura]: declarada en `es.ts:2507` (nuestro servidor sin ID, luego Open Food Facts; la búsqueda de texto va a Open Food Facts).
- **Textos de salud** [lectura]: no hay «garantizado», «cura», «quema grasa» ni similares en `es.ts`/`en.ts`. «Coach de fitness y de transformación, no médico ni nutricionista» aparece donde toca.
- **Datos incluidos** [test]: 13 552 genéricos y 187 locales sin kcal > 902, sin negativos, sin P+C+G > 101 g, sin porciones ≤ 0. Básicos correctos (aceite de oliva 884 kcal, leche entera 60, pechuga cruda 112, aguacate 160).

---

## 2. Hallazgos

### BLOQUEA

**B1. El mínimo de calorías hace que «Bajar» dé más calorías que «Mantener» y que «Subir», sin avisar** [test]
`src/lib/nutrition.ts:37-47` (piso en la línea 42).
- Entrada: mujer, 45 kg, 150 cm, nacida en 1946, sedentaria (gasto estimado 992 kcal).
- Salida: Bajar 0,5 kg/sem → **1200 kcal** · Mantener → **990 kcal** · Subir 0,15 kg/sem → **1160 kcal**.
- Esperado: nunca «bajar» por encima de «mantener». Con 1200 kcal esa persona sube unos 0,19 kg por semana creyendo que baja.
- Además, «Mantener» y «Subir» no tienen piso: 259 de 15 840 perfiles de mantenimiento reciben menos del mínimo (990 kcal en el ejemplo) sin ningún aviso.
- El ritmo elegido no se cumple en silencio: en 6256 de 47 520 casos de «bajar» el déficit real queda más de un 20 % por debajo del pedido (mujer 60 kg, 160 cm, 35 años, sedentaria, 0,75 kg/sem → 1200 kcal = 0,29 kg/sem reales).
- Ninguna pantalla dice que se aplicó el mínimo (`MIN_KCAL` solo se usa en `nutrition.ts` y `weeklyReview.ts`).
- Arreglo: devolver del cálculo `{ kcal, pisoAplicado, ritmoReal }`. Si el gasto estimado es menor que el mínimo, no ofrecer «bajar»: mostrar el gasto estimado y «consulta con un profesional». Mostrar siempre «Con el mínimo de 1200 kcal tu ritmo será de unos X kg por semana». Aplicar el mismo aviso a mantener/subir por debajo del mínimo.

**B2. No hay freno para bajo peso en ningún flujo, ni para ritmos agresivos en la calculadora Simple** [test]
`src/lib/nutrition.ts:37-47`, `src/components/ProfileForm.tsx:21-24` y `143`, `src/components/macros/guestMacros.ts:59`, `src/lib/validate.ts:54`.
- **Flujo principal (onboarding y perfil, que guardan metas).** Entrada: mujer, 45 kg, 170 cm (IMC 15,6), 25 años, actividad media, bajar 0,75 kg/sem (opción «Rápido» del formulario) → **1200 kcal** (déficit de 700 kcal sobre un gasto de 1901) sin aviso. No existe ningún cálculo de IMC en el código (búsqueda de `bmi|imc` sin resultados en `src/lib`, `src/app`, `src/components`).
- **Embarazo y lactancia.** La única mención está en `profile.highProteinNote`, que solo se muestra con el reparto alto en proteína (`ProfileForm.tsx:357`). Con reparto «Equilibrado» y objetivo «bajar» no aparece nada; el onboarding solo dice que la app no sustituye a un médico.
- **Solo en Simple.** El ritmo semanal es texto libre hasta 1,5 kg (3,3 lb); el perfil solo ofrece 0,25 / 0,5 / 0,75.
  - Hombre, 55 kg, 175 cm, nacido en 1990, actividad suave, subir 1,5 kg/sem → **3670 kcal** (+1650 kcal sobre su gasto de 2019) con 228 g de grasa.
  - Mujer, 70 kg, 165 cm, nacida en 1990, actividad suave, bajar con ritmo «0» → 1910 kcal, que es mantenimiento, sin decirlo.
- Arreglo: con IMC < 18,5 y objetivo «bajar», no calcular déficit y mostrar aviso (en perfil, onboarding y Simple). Avisar cuando el déficit supere el 25 % del gasto. En Simple, usar las mismas tres opciones de ritmo que el perfil. Mostrar la nota de embarazo y lactancia con cualquier reparto cuando el objetivo es «bajar».

**B3. Los productos de Open Food Facts entran sin ningún filtro de plausibilidad** [test]
`src/lib/openfoodfacts.ts:38-71` (y `src/lib/products.ts:26-41` para la respuesta del servidor).
- La búsqueda por texto de productos (`searchProducts`, línea 141) va siempre directa a Open Food Facts, y el escáner también cuando el servidor no tiene el producto. Ese camino no aplica ninguno de los filtros que el servidor sí aplica a los mismos datos.
- `{'energy-kcal_100g': 90000, proteins_100g: 5000, fat_100g: 300}` → el mapeo lo acepta tal cual (90 000 kcal por 100 g). Lo único que lo frena después es el tope de respaldo de 10 000 000 por entrada (`food.tsx:154`).
- `{'energy-kcal_100g': 3700, fat_100g: 100}` (kJ escritos como kcal, error típico) → 3700 kcal por 100 g, anotable. Después `sanitizeFoodItem` (`validate.ts:79`, tope 1000 kcal) lo rechaza al leerlo de la caché [test]; el efecto en favoritos y recientes no lo recorrí de punta a punta [lectura]: `resolveFood` puede recurrir a la copia reconstruida desde la entrada.
- `{'energy-kcal_100g': '', proteins_100g: '', …}` → **0 kcal y 0 g reales**, y `missingMacros` no lo marca como faltante, porque `Number('')` es 0 (línea 39). Esperado: «sin datos».
- Frecuencia no medida. Como referencia, al construir la lista del servidor se quedaron fuera unos 342 000 de 2 038 179 productos de Open Food Facts (17 %) por todos los motivos juntos, filtro de nutrición incluido (`docs/AUDITORIA.md:612`).
- Arreglo: en `num`, tratar cadena vacía como ausente. En `mapOffNutrients`, rechazar (devolver `null`) si kcal > 902, algún macro > 100, P+C+G > 101 o la energía se aparta del 4-4-9 más de un 20 % o 30 kcal: la misma regla que `server/products/rows.ts`. Aplicar lo mismo en `serverProductToItem`.

### CORREGIR

**C1. El reparto «50 % proteína / 23 % carbos / 27 % grasa» casi nunca es el que sale; la grasa llega al 58 %** [test]
`src/lib/nutrition.ts:81-87` y `103-114`.
El reparto alto en proteína es decisión documentada del dueño; el defecto es lo que pasa cuando actúa el tope de 3 g/kg, que es la mayoría de las veces (se activa siempre que kcal > 24 × kg).
- En 110 880 perfiles (IMC 16–45, 18–90 años): el tope actúa en el **68,4 %**. La grasa pasa del 35 % de las calorías en 39 860 casos (36 %) y del 45 % en 8565. Mediana 30,8 %, percentil 90: 43,9 %, máximo 58,1 %.
- Entrada: hombre, 60 kg, 190 cm, 20 años, muy activo, subir 0,5 → 3770 kcal: **P 180 g (19 %) · C 245 g (26 %) · G 230 g (55 %)**.
- Entrada de referencia: hombre, 80 kg, 180 cm, 30 años, mantener → 2450 kcal: P 240 g (39 %) · C 159 g (26 %) · G 95 g (35 %).
- Causa: las calorías que libera el tope van a carbohidratos solo hasta el 26 % y todo lo demás a grasa (líneas 111-114).
- El texto del perfil sigue diciendo «grasa el resto» junto a «proteína cerca de la mitad» (`es.ts`, `macroStyleDesc.high_protein`).
- Arreglo (necesita decisión del coach): cuando actúa el tope, fijar la grasa (por ejemplo 27–30 %, o 0,8–1 g/kg) y dar el resto a carbohidratos. Ajustar el texto.

**C2. La calculadora Simple no muestra los avisos que sí muestra el onboarding** [lectura + test]
`src/components/macros/MacrosSimple.tsx:210-232`, `guestMacros.ts:75`.
- El invitado recibe siempre el reparto alto en proteína (no puede elegir) y la tarjeta de resultado solo dice «Estimación, no consejo médico».
- Faltan: `profile.highProteinNote` (riñones, embarazo, medicación), la explicación del tope de 3 g/kg (`onboarding.proteinCeiling`), la fórmula usada y cualquier mención a embarazo o lactancia (Mifflin no las contempla).
- Ejemplo: mujer 70 kg, 165 cm, 36 años, bajar 0,5 → 1360 kcal con **170 g de proteína (2,43 g/kg)** sin ninguna nota.
- Arreglo: reutilizar en `MacrosResult` las mismas notas del onboarding (`onboarding.tsx:130-131`, `ProfileForm.tsx:357`) y añadir una línea «No uses este cálculo si estás embarazada o dando el pecho».

**C3. La proteína se calcula sobre el peso total, sin límite por masa magra** [test]
`src/lib/nutrition.ts:83`.
- Entrada: hombre, 150 kg, 180 cm (IMC 46), 40 años, actividad media, mantener → **450 g de proteína al día** (3 g/kg).
- El aviso `proteinAppMax` solo sale a los 500 g.
- Arreglo: con IMC > 30, calcular el tope sobre un peso de referencia (peso a IMC 25, o peso ajustado) o poner un tope absoluto más bajo decidido por el coach.

**C4. Porción por defecto de una pizza o un pastel enteros** [test, datos]
`assets/data/generic-foods.db`, tabla `portions` (la primera porción es la que se preselecciona, `nutrition.ts` `defaultServing`).
- 13 alimentos preferidos tienen una primera porción de más de 2500 kcal. «Pizza con carne (pizzería)», marcado como popular: «1 pizza extra grande» = 1428 g = **3998 kcal** con cantidad 1. «Pastel de lima»: 1600 g = 5152 kcal.
- 20 alimentos con porción por defecto > 1000 g y 109 con < 2 g.
- Arreglo: en `scripts/build-generic-foods.js`, ordenar las porciones para que la primera sea la rebanada/porción individual (o la más cercana a 100–300 g) y dejar la pieza entera al final.

**C5. Un producto mal formado tumba toda la búsqueda y puede romper los respaldos** [test]
`src/lib/openfoodfacts.ts:73-103` y `141-167`; `src/lib/backup.ts:134`; `src/lib/validate.ts:393-410`.
- `product_name: 123`, `brands: 5` o `code: 123456` → `mapOffProduct` lanza `TypeError` (`.trim`/`.split` sobre un número). En `searchProducts` no hay `try` por producto: un solo resultado así deja la búsqueda entera en «error de red».
- Nombre y marca no tienen longitud máxima. Una marca de más de 1000 caracteres o un nombre de más de 100 000 se guarda en el diario; `createBackup` exporta sin validar y al restaurar `BACKUP_TABLE_SCHEMAS.entries` rechaza **el archivo entero** (comprobado: `safeParse` falso). Open Food Facts es editable por cualquiera.
- `image_front_small_url` se usa sin comprobar (`food.tsx:295`): acepta `http://` y cualquier dominio, y un objeto en vez de texto. La app pediría una imagen a un servidor ajeno (revela IP).
- `serving_quantity: 0.0001` se acepta como porción (0,0001 g); la caché exige ≥ 0,01.
- Arreglo: comprobar `typeof === 'string'` en nombre, marca, código e imagen; recortar nombre a 200 y marca a 100; aceptar imagen solo si es `https://` de `images.openfoodfacts.org` (o `static.openfoodfacts.org`); porción entre 1 y 5000 g; `try/catch` por producto en la búsqueda.

**C6. Alimentos propios: los macros no se comprueban en conjunto ni contra las calorías** [test]
`src/lib/validate.ts:353-368`.
- Entrada: porción 100 g, 0 kcal, proteína 100, carbos 100, grasa 100 → **sin errores** (300 g de macros en 100 g; 1700 kcal de macros con 0 kcal declaradas).
- Arreglo: exigir P+C+G ≤ gramos de la porción (+1 %), y avisar (sin bloquear) si las kcal se apartan más de un 25 % de 4·P + 4·C + 9·G.

**C7. Semáforo: alimentos muy salados o con mucha grasa saturada salen en verde** [test]
`src/lib/foodQuality.ts:116` y `280-303`.
- De 3771 alimentos preferidos en verde: **48** tienen sodio > 800 mg por 100 g (97 con > 600 mg) y **28** tienen saturada > 10 g (246 con > 5 g). Populares: «Queso parmesano» (sodio 1175 mg, saturada 14,9 g, verde por el corte de proteína 15), «Almejas, cocidas» (1202 mg), «Arenque ahumado» (918 mg), «Leche en polvo entera» (saturada 16,7 g).
- Aparte, 36 verdes tienen azúcar > 25 g; casi todos son fruta o verdura seca sin azúcar añadida, lo que puede ser intencionado.
- El criterio está marcado como experimental, pero el usuario ve «verde».
- Arreglo: añadir topes «nunca mejor que amarillo» por 100 g (por ejemplo sodio > 600 mg, saturada > 5 g), a validar con el profesional que revise el criterio.

**C8. Doble toque en «Guardar» de foto, voz, copiar comida y comida guardada** [lectura]
`src/app/photo.tsx:299-330`, `src/app/voice.tsx:153-181`, `src/app/copy-meal.tsx:49-52`, `src/app/saved-meals.tsx:45-48`.
- Solo usan estado (`saving`/`busy`), que no cambia hasta el siguiente render. `food.tsx:214` y `plate.tsx:46` ya usan un `ref` precisamente para esto. Dos toques rápidos anotarían la comida dos veces y solo el segundo lote tendría «Deshacer».
- Arreglo: el mismo `savingRef` que en `food.tsx`.

**C9. Metas a mano: 800 kcal aceptadas sin aviso y sin relación con los macros** [lectura]
`src/app/goals.tsx:37-58`, `src/lib/validate.ts:95-101`.
- Se puede guardar 800 kcal con cualquier combinación de macros (por ejemplo 800 kcal y 500 g de proteína = 2000 kcal de macros). La pantalla muestra la suma pero no avisa.
- Arreglo: aviso no bloqueante por debajo del mínimo de `MIN_KCAL` y cuando la suma de macros se aparta más de un 10 % de las kcal.

### MEJORAR

**M1. Porcentajes que suman 99 o 101** [test] — `nutrition.ts:136`. `macroPercents` redondea cada macro por separado: 3811 de 110 880 perfiles no suman 100 (50/20/20 g → 43 + 17 + 39 = 99). Ya existe `percentsTo100` en `format.ts`; usarla en `MacrosSimple`, `MacrosAdvanced`, `goals.tsx` y el onboarding.

**M2. Edad por año de nacimiento** [test] — `nutrition.ts:21`. Quien nació en diciembre de 2008 cuenta como 18 desde el 1 de enero de 2026 (tiene 17). La calculadora Simple no pide la confirmación de mayoría de edad que sí pide el perfil. Efecto en calorías: ±5 kcal.

**M3. Editar una entrada cambia la porción por redondeo** [test] — `foods.ts:97`. Entrada de 100 g con cantidad 3 → porción reconstruida 33,3 g; al cambiar la cantidad a 6 salen 199,8 g en vez de 200. Con entradas de menos de 0,05 g la porción queda en 0 g. Guardar los gramos por porción sin redondear.

**M4. Recetas** [test] — `foods.ts:60-72`, `validate.ts:206-209`.
- El peso cocido no se compara con el crudo: escribir «1.2» (kilos) en vez de 1200 da 172 083 kcal por 100 g. Avisar si el cocido es menor del 30 % o mayor del 400 % del crudo.
- Porción redondeada a 0,1 g: 100 porciones de 1 g cocido → porción de 0 g y 0 kcal.
- Las recetas no guardan fibra, azúcar ni sodio de sus ingredientes; en el diario cuentan como «sin dato».

**M5. Sodio a partir de la sal** [test] — `openfoodfacts.ts:61`. Si el producto solo trae `salt_100g`, el sodio queda vacío. Usar `salt_100g × 400` mg como respaldo.

**M6. Convención de carbohidratos mezclada en legumbres** [test, por confirmar con la fuente] — «Garbanzos, cocidos» (ref. `cofid:13-662`): 129 kcal con P 8,4 / C 28,9 / G 3 (4-4-9 = 176 kcal). «Habichuelas rojas, cocidas» (`cofid:13-659`): 100 kcal con C 26,2 (4-4-9 = 148). Los carbohidratos parecen incluir la fibra y las kcal no. 57 alimentos preferidos sin alcohol se apartan más de un 25 % del 4-4-9; 12 son populares (la mayoría especias y salvados, donde es esperable). No pude contrastar los valores originales de CoFID.

**M7. Alcohol** [test] — «dr-ron»: 231 kcal con 0 g de macros. Las calorías del alcohol (7 kcal/g) no entran en ningún macro, así que el día puede cerrar en calorías con los tres macros por debajo. Una nota en la ficha bastaría.

**M8. «Deshacer» después de borrar una de las entradas** [lectura] — `repo.ts:172-203`. Si se anotan 3 alimentos y se borra uno a mano dentro de los 10 s, «Deshacer» falla y «Reintentar» nunca funciona. Borrar las que queden. Además el aviso de deshacer no se limpia al restaurar un respaldo o borrar todos los datos (`store/app.ts:288`); la ventana es de 10 s, riesgo muy bajo.

**M9. Respuesta de la foto con IA sin validar en el cliente** [lectura] — `api.ts:127-136`, `photo.tsx:286-291`. La app confía en la forma de `items`. Si llegara un ítem con `grams: 0`, el factor queda en 1 y las kcal no cambian al editar los gramos. El servidor ya lo impide; es defensa en profundidad.

**M10. Reparto de proteína por comida** [lectura] — `protein-split.tsx:27-28`. El reparto guardado no se actualiza cuando cambia la meta diaria de proteína.

**M11. Mifflin con obesidad** [lectura] — con IMC alto sobreestima el gasto y no hay alternativa (Katch-McArdle) aunque la app ya estima grasa corporal (`bodyFat.ts`).

---

## 3. Los 10 primeros

1. **B1** — «Bajar» da más calorías que «Mantener» (1200 frente a 990) y el mínimo se aplica en silencio.
2. **B3** — Productos de Open Food Facts sin filtro: 3700 kcal/100 g anotables; campos vacíos pasan a ser 0 kcal reales.
3. **B2** — Perfil y onboarding dejan bajar 0,75 kg/sem con IMC 15,6 sin aviso; Simple acepta además 1,5 kg/sem.
4. **C1** — El tope de 3 g/kg actúa en el 68 % de los perfiles y manda el sobrante a grasa (hasta el 58 %).
5. **C2** — La calculadora Simple no muestra los avisos de proteína alta, embarazo ni tope.
6. **C5** — Un producto mal formado tumba la búsqueda; nombre o marca muy largos dejan el respaldo sin poder restaurarse.
7. **C4** — Porción por defecto de pizza entera (3998 kcal) en un alimento popular.
8. **C3** — 450 g de proteína para una persona de 150 kg.
9. **C6** — Alimentos propios con 300 g de macros en 100 g y 0 kcal.
10. **C8** — Doble toque duplica entradas en foto, voz, copiar y comidas guardadas.

## 4. No comprobado

- No ejecuté la app ni las pantallas: los hallazgos de interfaz (avisos que faltan, doble toque) son por lectura.
- No hice llamadas reales a Open Food Facts ni al servidor; usé objetos de prueba.
- No contrasté los valores de CoFID de M6 con la tabla original.
- `src/app/meal.tsx` y `src/app/(tabs)/today.tsx` suman el día con `sumTotals` sobre las entradas guardadas (comprobado por búsqueda); no los revisé línea a línea, ni `src/app/(tabs)/log.tsx`, ni `src/app/add.tsx` fuera de la búsqueda, ni `weeklyReview.ts` más allá de las líneas 110-145.
- No revisé `server/src/ai/prompt.ts` (texto escrito dentro de la foto) ni cuánto tiempo guarda el servidor el resultado del análisis; sí vi que guarda los ítems y las notas, no la imagen (`server/src/routes/analyze.ts:355`).
- `serving_quantity` de Open Food Facts se toma como gramos también en líquidos (100 ml ≈ 100 g, supuesto declarado en `types.ts:7`); no medí el error en aceites o jarabes.
