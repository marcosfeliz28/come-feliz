# Come Feliz: paquete de revisión para profesionales con licencia

> **Marcos no es médico ni nutricionista; este documento es para profesionales con licencia.**

Fecha de preparación: 25 de noviembre de 2026. Preparado a partir del código de la app (carpeta `calorias-app`) y de `docs/AUDITORIA.md`. Este documento **no cambia nada** en la app: solo reúne lo que hay para que usted lo revise y lo marque.

---

## Cómo usar este documento (para el profesional)

Cada punto tiene una etiqueta:

- **[HECHO DEL CÓDIGO]** Es lo que la app hace hoy, copiado del código con su archivo y su línea. No necesita opinión: solo comprobar que se entiende bien.
- **[PIDE SU CRITERIO]** Aquí hace falta su juicio profesional. Hay casillas para marcar.

Casillas: ☐ sin marcar, ☒ marcado. Puede escribir en la línea «Comentario» de cada sección. Si algo no es de su especialidad, déjelo en blanco y dígalo: no se le pide opinar sobre todo.

**Quién debería revisar qué**

| Sección | Profesional adecuado |
|---|---|
| 1. Calorías, macros, platos, porciones, semáforo y plato | Nutricionista-dietista con licencia |
| 2. Suplementos | Farmacéutico, médico o nutricionista con licencia (los 5 de riesgo: farmacéutico o médico) |
| 3. Ejercicio | Profesional del ejercicio con licencia (fisioterapeuta, kinesiólogo o entrenador certificado) |

Datos del revisor: Nombre ______________________ Profesión y n.º de licencia ______________________ Fecha ____________

---

## Qué quedó pendiente según la auditoría (`docs/AUDITORIA.md`)

| Pendiente | Dónde se menciona en AUDITORIA | En este documento |
|---|---|---|
| Los 87 platos caseros sin registro oficial esperan al nutricionista | fila C4; sección «Base de alimentos con fuentes oficiales» | Sección 1.4 |
| Porciones domésticas (nutricionista) | punto V5 | Sección 1.4 y 1.5 |
| Proteína por defecto «alta en proteína» (50 %, tope 3 g/kg), fuera de las guías por decisión del dueño | «Fórmula de metas», y fila D4 | Secciones 1.1 y 1.2 |
| Semáforo y Plato Come Feliz: criterios sin revisión profesional | mejora 24; «Revisión profesional del semáforo» | Secciones 1.6 y 1.7 |
| Fórmula de la revisión semanal | mejora 2, 3 y 4: «Revisión profesional recomendada de la fórmula antes de publicar» | Sección 1.3 |
| Cita de las Guías Alimentarias de EE. UU. «A VERIFICAR» | «Fórmula de metas» (cita textual) | Sección 1.8 (verificada, ver abajo) |
| Suplementos: `reviewed` sigue en false en todos; 5 de riesgo esperan decisión del dueño | entradas del 24 de noviembre de 2026 | Sección 2 |
| Técnica de los ejercicios (Marcos aún la revisa) | entrada del 24 de noviembre de 2026 | Sección 3 |

---

# SECCIÓN 1. Macros y calorías

## 1.1 Cómo calcula la app la meta de calorías  **[HECHO DEL CÓDIGO]**

Archivo: `src/lib/nutrition.ts`.

| Paso | Qué hace | Línea |
|---|---|---|
| Metabolismo basal (Mifflin–St Jeor) | `10 × peso(kg) + 6,25 × estatura(cm) − 5 × edad`, y después **+5 si es hombre** o **−161 si es mujer** | `nutrition.ts:25-29` |
| Edad | año actual − año de nacimiento (no mira el mes) | `nutrition.ts:20-22` |
| Gasto total | metabolismo basal × factor de actividad | `nutrition.ts:32-34` |
| Factores de actividad | sedentario **1,2**; ligero **1,375**; moderado **1,55**; activo **1,725**; muy activo **1,9** | `nutrition.ts:3-9` |
| Calorías para bajar de peso | gasto − (ritmo semanal kg × 7.700 ÷ 7), pero **nunca menos de 1.500 (hombre) ni 1.200 (mujer)** | `nutrition.ts:37-47`, mínimos en `:18` |
| Calorías para subir de peso | gasto + (ritmo semanal kg × 7.700 ÷ 7) | `nutrition.ts:43-45` |
| Mantener | el gasto total, sin cambio | `nutrition.ts:40` |
| Redondeo | a la decena de kcal más cercana | `nutrition.ts:46` |
| Equivalencia usada | 1 kg de peso = **7.700 kcal** | `nutrition.ts:12` |
| Agua | `peso × 35 ml`, redondeado a 50 ml, entre **1.500 y 4.500 ml** | `nutrition.ts:120-121` |
| Límites de lo que la app guarda | calorías 800–8.000; proteína máx. 500 g; carbohidratos máx. 1.000 g; grasa máx. 400 g | `src/lib/validate.ts:95-101` |

**[PIDE SU CRITERIO]**

- ☐ La fórmula de metabolismo basal es aceptable para uso general.
- ☐ Los factores de actividad (1,2 a 1,9) son aceptables.
- ☐ Los mínimos de 1.500 (hombre) y 1.200 (mujer) son aceptables como piso de la app. El código los llama «un piso conservador del cálculo, no un umbral médico» (`nutrition.ts:15-16`).
- ☐ El ritmo semanal que la persona puede elegir es seguro (ver `docs/AUDITORIA.md`, ritmo de bajada).
- ☐ Otra cosa: Comentario: ______________________________________________

## 1.2 Reparto de proteína, carbohidratos y grasa  **[HECHO DEL CÓDIGO]**

Archivo: `src/lib/nutrition.ts`, función `goalsForCalories` (`:103-122`). Hay dos opciones; la que sale por defecto es la primera (`:95`).

### A) «Alta en proteína» (la opción por defecto, decisión del dueño)

| Regla | Valor | Línea |
|---|---|---|
| Proteína deseada | **50 % de las calorías** (el rango del dueño es 45–55 %), a 4 kcal por gramo | `:55-58`, `:82` |
| Carbohidratos | **23 % de las calorías** (rango del dueño 20–26 %), a 4 kcal por gramo | `:55-58`, `:112-113` |
| Grasa | **lo que queda** (cerca del 27 %), a 9 kcal por gramo | `:114` |
| **Tope de proteína: 3 g por kilo de peso** | `proteína = el menor entre (50 % de kcal ÷ 4), (peso × 3) y 500 g` | `:64`, `:83-84` |
| Tope técnico de 500 g | No es un límite clínico: es el máximo que la app guarda. Solo actúa con 4.000 kcal o más Y 167 kg o más | `:65-72` |
| Qué pasa con las calorías que el tope libera | van **primero a carbohidratos hasta el 26 %**, y el resto a grasa | `:111-114` |
| Aviso en la app | Dice que es más proteína de lo que recomiendan las guías oficiales, y que quien tenga enfermedad de los riñones, esté embarazada o tome medicamentos para la diabetes o la presión hable antes con su médico | `AUDITORIA.md`, «Fórmula de metas»; texto del tope en `src/i18n/es.ts:135` |

Ejemplos de la propia auditoría (hombre de 95 kg, 1,78 m, 41 años, bajando 0,5 kg por semana):

| Actividad | kcal | Proteína | Carbohidratos | Grasa |
|---|---|---|---|---|
| Sedentario | 1.690 | 211 g (50 %) | 97 g (23 %) | 51 g (27 %) |
| Moderado | 2.340 | 285 g (49 %, tope de 3 g/kg) | 135 g (23 %) | 73 g (28 %) |

Fuera de la tabla: 285 g de proteína en un hombre de 95 kg son **3,0 g por kilo**, el doble del extremo alto de las guías oficiales (1,6 g/kg, ver 1.8).

### B) «Equilibrado» (la otra opción)

| Regla | Valor | Línea |
|---|---|---|
| Proteína | **1,6 g por kilo**, pero no más del **35 %** de las calorías | `:90-91`, `:116` |
| Grasa | **27 %** de las calorías | `:93`, `:117` |
| Carbohidratos | lo que queda | `:118` |

**[PIDE SU CRITERIO]**

- ☐ El 50 % de proteína, con tope de 3 g/kg, es **aceptable** para adultos sanos si se muestra el aviso actual.
- ☐ El 50 % **no es aceptable**; propongo otro valor por defecto: ________ g/kg o ________ % de las calorías.
- ☐ El tope de 3 g/kg es adecuado.  ☐ Prefiero otro tope: ________ g/kg.
- ☐ Carbohidratos de 20–26 % (23 % por defecto) son aceptables para personas que entrenan.
- ☐ El aviso actual (riñones, embarazo, medicamentos de diabetes y presión) es suficiente.  ☐ Falta añadir: ____________________________
- ☐ «Equilibrado» (1,6 g/kg, grasa 27 %) es aceptable como alternativa.
- ☐ ¿Debe haber alguna condición en la que la app **no ofrezca** «alta en proteína»? Cuáles: ____________________________
- Comentario: ______________________________________________

## 1.3 Revisión semanal de calorías  **[HECHO DEL CÓDIGO]**

Archivo: `src/lib/weeklyReview.ts`. La auditoría pide revisión profesional de esta fórmula antes de publicar.

| Regla | Valor | Línea |
|---|---|---|
| Gasto estimado | `promedio comido − (cambio del peso tendencia por día × 7.700)` | `:69`, `:94` |
| Datos necesarios | 2 semanas: al menos 10 días anotados y 4 pesos de los 14 días anteriores | `AUDITORIA.md`, mejora 2, 3 y 4 |
| Cambio máximo propuesto por semana | **150 kcal** | `:22` |
| Diferencia mínima para proponer algo | **50 kcal** | `:24` |
| Nunca bajar de | 1.500 / 1.200 kcal al bajar de peso | `:118`, `:130` |
| Regla de seguridad | Si comió de promedio menos del mínimo o **menos del 70 % de su meta**, nunca propone bajar | `:32`, `:124` |
| La persona decide | Nada cambia sin que acepte | `AUDITORIA.md` |

**[PIDE SU CRITERIO]**

- ☐ Usar 7.700 kcal por kilo para estimar el gasto es aceptable.
- ☐ El tope de 150 kcal por semana es prudente.  ☐ Cambiar a: ________
- ☐ La regla del 70 % protege bien contra comer muy poco.
- ☐ Otra cosa: ______________________________________________

## 1.4 Los 87 platos caseros sin fuente oficial  **[HECHO DEL CÓDIGO: los valores] / [PIDE SU CRITERIO: si son correctos]**

**Qué es esto.** La app trae 187 alimentos propios. 100 citan un registro oficial (USDA FoodData Central o CoFID 2021). Los otros **87** no tienen fuente: sus valores son aproximados, «basados en equivalentes del USDA donde existe uno y en recetas caseras dominicanas típicas (incluido el aceite habitual de cocinar)» (`src/data/foods-latam.ts:2-6`). Todo está **por 100 g de alimento tal como se come** (cocinado o preparado); los líquidos cuentan 100 ml ≈ 100 g.

**Cómo leer las tablas.** «Por 100 g»: kcal, P = proteína (g), C = carbohidratos (g), G = grasa (g), fibra (g) y sodio (mg) cuando existen. «Porciones de la app»: cada porción doméstica con su peso en gramos y los valores ya multiplicados. La primera porción es la que la app propone por defecto (`foods-latam.ts:5-6`). Para cada plato marque una casilla. «Porción OK» significa que el peso en gramos de esa porción doméstica es razonable.

Archivo de datos: `src/data/foods-latam.ts` (los ids son estables y no se cambian una vez publicados).


#### Platos dominicanos (55)

| Plato (id) | Por 100 g | Porciones de la app: valores por porción | Revisión |
|---|---|---|---|
| **Mangú**<br>`do-mangu` | 155 kcal<br>P 1 · C 27 · G 5.2<br>fibra 1.8 | 1 taza (230 g): 357 kcal, P 2.3, C 62.1, G 12.0<br>1 porción grande (350 g): 543 kcal, P 3.5, C 94.5, G 18.2 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Salami dominicano frito**<br>`do-salami-frito` | 320 kcal<br>P 14 · C 6 · G 26.7<br>sodio 1200 mg | 3 ruedas (60 g): 192 kcal, P 8.4, C 3.6, G 16.0<br>1 rueda (20 g): 64 kcal, P 2.8, C 1.2, G 5.3 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Queso de freír frito**<br>`do-queso-frito` | 340 kcal<br>P 20 · C 3 · G 27.6<br>sodio 800 mg | 2 lonjas (60 g): 204 kcal, P 12.0, C 1.8, G 16.6<br>1 lonja (30 g): 102 kcal, P 6.0, C 0.9, G 8.3 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Arroz blanco (con aceite)**<br>`do-arroz-blanco` | 145 kcal<br>P 2.6 · C 28 · G 2.5<br>fibra 0.4 | 1 taza (158 g): 229 kcal, P 4.1, C 44.2, G 4.0<br>1 porción de almuerzo (240 g): 348 kcal, P 6.2, C 67.2, G 6.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Concón**<br>`do-concon` | 210 kcal<br>P 3.2 · C 34 · G 7 | 1/2 taza (80 g): 168 kcal, P 2.6, C 27.2, G 5.6<br>1 taza (160 g): 336 kcal, P 5.1, C 54.4, G 11.2 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Habichuelas rojas guisadas**<br>`do-habichuelas-rojas` | 100 kcal<br>P 5.4 · C 14.5 · G 2.3<br>fibra 3.5 | 1 cucharón (130 g): 130 kcal, P 7.0, C 18.9, G 3.0<br>1 taza (250 g): 250 kcal, P 13.5, C 36.3, G 5.8 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Habichuelas negras guisadas**<br>`do-habichuelas-negras` | 100 kcal<br>P 5.6 · C 14.3 · G 2.3<br>fibra 4 | 1 cucharón (130 g): 130 kcal, P 7.3, C 18.6, G 3.0<br>1 taza (250 g): 250 kcal, P 14.0, C 35.8, G 5.8 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Habichuelas blancas guisadas**<br>`do-habichuelas-blancas` | 98 kcal<br>P 5.5 · C 14 · G 2.3<br>fibra 3.8 | 1 cucharón (130 g): 127 kcal, P 7.2, C 18.2, G 3.0<br>1 taza (250 g): 245 kcal, P 13.8, C 35.0, G 5.8 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Guandules guisados**<br>`do-guandules-guisados` | 100 kcal<br>P 4.9 · C 14.8 · G 2.3<br>fibra 4 | 1 cucharón (130 g): 130 kcal, P 6.4, C 19.2, G 3.0<br>1 taza (250 g): 250 kcal, P 12.3, C 37.0, G 5.8 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Moro de guandules**<br>`do-moro-guandules` | 155 kcal<br>P 4 · C 25.5 · G 4.2<br>fibra 2.5 | 1 taza (175 g): 271 kcal, P 7.0, C 44.6, G 7.4<br>1 porción de almuerzo (260 g): 403 kcal, P 10.4, C 66.3, G 10.9 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Moro de habichuelas rojas**<br>`do-moro-habichuelas-rojas` | 151 kcal<br>P 4.3 · C 24.5 · G 4<br>fibra 2.8 | 1 taza (175 g): 264 kcal, P 7.5, C 42.9, G 7.0<br>1 porción de almuerzo (260 g): 393 kcal, P 11.2, C 63.7, G 10.4 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Locrio de pollo**<br>`do-locrio-pollo` | 170 kcal<br>P 8.5 · C 20 · G 6.3 | 1 plato (300 g): 510 kcal, P 25.5, C 60.0, G 18.9<br>1 taza (200 g): 340 kcal, P 17.0, C 40.0, G 12.6 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Locrio de salami**<br>`do-locrio-salami` | 182 kcal<br>P 5.1 · C 21 · G 8.6 | 1 plato (300 g): 546 kcal, P 15.3, C 63.0, G 25.8<br>1 taza (200 g): 364 kcal, P 10.2, C 42.0, G 17.2 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Arroz con pollo**<br>`do-arroz-con-pollo` | 160 kcal<br>P 9 · C 19.5 · G 5.2 | 1 plato (300 g): 480 kcal, P 27.0, C 58.5, G 15.6<br>1 taza (200 g): 320 kcal, P 18.0, C 39.0, G 10.4 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Sancocho**<br>`do-sancocho` | 90 kcal<br>P 5.5 · C 10 · G 3.2 | 1 plato hondo (450 g): 405 kcal, P 24.8, C 45.0, G 14.4<br>1 taza (250 g): 225 kcal, P 13.8, C 25.0, G 8.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Asopao de pollo**<br>`do-asopao-pollo` | 90 kcal<br>P 5 · C 11.5 · G 2.6 | 1 plato hondo (400 g): 360 kcal, P 20.0, C 46.0, G 10.4<br>1 taza (250 g): 225 kcal, P 12.5, C 28.8, G 6.5 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Pollo guisado**<br>`do-pollo-guisado` | 185 kcal<br>P 19 · C 3 · G 10.8 | 1 presa con salsa (sin hueso) (130 g): 241 kcal, P 24.7, C 3.9, G 14.0<br>1 porción grande (200 g): 370 kcal, P 38.0, C 6.0, G 21.6 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Pollo frito**<br>`do-pollo-frito` | 265 kcal<br>P 28 · C 3.5 · G 15 | 1 presa (sin hueso) (100 g): 265 kcal, P 28.0, C 3.5, G 15.0<br>1 pechuga (140 g): 371 kcal, P 39.2, C 4.9, G 21.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Pica pollo**<br>`do-pica-pollo` | 290 kcal<br>P 22 · C 11 · G 17.5 | 1 presa (sin hueso) (110 g): 319 kcal, P 24.2, C 12.1, G 19.3<br>2 presas (220 g): 638 kcal, P 48.4, C 24.2, G 38.5 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Res guisada**<br>`do-res-guisada` | 180 kcal<br>P 20 · C 3.5 · G 9.5 | 1 porción con salsa (150 g): 270 kcal, P 30.0, C 5.3, G 14.3<br>1 porción grande (220 g): 396 kcal, P 44.0, C 7.7, G 20.9 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Carne molida guisada**<br>`do-carne-molida` | 200 kcal<br>P 16 · C 4 · G 13.3 | 1/2 taza (115 g): 230 kcal, P 18.4, C 4.6, G 15.3<br>1 taza (225 g): 450 kcal, P 36.0, C 9.0, G 29.9 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Cerdo guisado**<br>`do-cerdo-guisado` | 220 kcal<br>P 20 · C 3 · G 14.3 | 1 porción con salsa (150 g): 330 kcal, P 30.0, C 4.5, G 21.5 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Chicharrón de cerdo**<br>`do-chicharron-cerdo` | 450 kcal<br>P 25 · C 0 · G 39 | 1 porción (100 g): 450 kcal, P 25.0, C 0.0, G 39.0<br>1 pedazo (30 g): 135 kcal, P 7.5, C 0.0, G 11.7 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Chicharrón de pollo**<br>`do-chicharron-pollo` | 280 kcal<br>P 24 · C 8 · G 17 | 1 porción (150 g): 420 kcal, P 36.0, C 12.0, G 25.5 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Chivo guisado**<br>`do-chivo-guisado` | 160 kcal<br>P 20 · C 3 · G 7.5 | 1 porción con salsa (150 g): 240 kcal, P 30.0, C 4.5, G 11.3 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Rabo guisado (rabo encendido)**<br>`do-rabo-guisado` | 230 kcal<br>P 18 · C 3 · G 16.3 | 1 porción (sin hueso) (150 g): 345 kcal, P 27.0, C 4.5, G 24.5 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Pescado frito**<br>`do-pescado-frito` | 200 kcal<br>P 23 · C 3 · G 10.7 | 1 porción (parte comestible) (150 g): 300 kcal, P 34.5, C 4.5, G 16.0<br>1 pescado entero (parte comestible) (250 g): 500 kcal, P 57.5, C 7.5, G 26.8 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Bacalao guisado**<br>`do-bacalao-guisado` | 150 kcal<br>P 17 · C 4 · G 7.3 | 1/2 taza (110 g): 165 kcal, P 18.7, C 4.4, G 8.0<br>1 porción (150 g): 225 kcal, P 25.5, C 6.0, G 10.9 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Arenque guisado**<br>`do-arenque-guisado` | 200 kcal<br>P 18 · C 4 · G 12.3 | 1/2 taza (100 g): 200 kcal, P 18.0, C 4.0, G 12.3 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Camarones guisados**<br>`do-camarones-guisados` | 130 kcal<br>P 17 · C 4 · G 5 | 1 porción (150 g): 195 kcal, P 25.5, C 6.0, G 7.5<br>1/2 taza (110 g): 143 kcal, P 18.7, C 4.4, G 5.5 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Yautía hervida**<br>`do-yautia-hervida` | 130 kcal<br>P 1.5 · C 30.5 · G 0.3<br>fibra 2 | 1 porción (150 g): 195 kcal, P 2.3, C 45.8, G 0.4<br>1 pedazo (80 g): 104 kcal, P 1.2, C 24.4, G 0.2 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Guineítos verdes hervidos**<br>`do-guineitos-hervidos` | 95 kcal<br>P 1.2 · C 22.5 · G 0.3<br>fibra 2.5 | 3 guineítos (210 g): 200 kcal, P 2.5, C 47.3, G 0.6<br>1 guineíto (70 g): 67 kcal, P 0.8, C 15.7, G 0.2 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Mofongo**<br>`do-mofongo` | 285 kcal<br>P 5 · C 34 · G 14.5 | 1 mofongo (250 g): 713 kcal, P 12.5, C 85.0, G 36.3 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Pastelón de plátano maduro**<br>`do-pastelon-maduro` | 190 kcal<br>P 7 · C 25 · G 7 | 1 porción (200 g): 380 kcal, P 14.0, C 50.0, G 14.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Pasteles en hoja**<br>`do-pasteles-en-hoja` | 190 kcal<br>P 6 · C 24 · G 8 | 1 pastel (180 g): 342 kcal, P 10.8, C 43.2, G 14.4 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Quipe**<br>`do-quipe` | 280 kcal<br>P 11 · C 25 · G 15.3 | 1 quipe (100 g): 280 kcal, P 11.0, C 25.0, G 15.3 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Pastelito de pollo (empanada frita)**<br>`do-pastelito-pollo` | 300 kcal<br>P 10 · C 30 · G 15.6 | 1 pastelito (80 g): 240 kcal, P 8.0, C 24.0, G 12.5<br>1 empanada grande (150 g): 450 kcal, P 15.0, C 45.0, G 23.4 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Catibía (empanada de yuca)**<br>`do-catibia` | 290 kcal<br>P 7 · C 33 · G 14.4 | 1 catibía (100 g): 290 kcal, P 7.0, C 33.0, G 14.4 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Yaniqueque**<br>`do-yaniqueque` | 380 kcal<br>P 7 · C 46 · G 18.5 | 1 yaniqueque (80 g): 304 kcal, P 5.6, C 36.8, G 14.8 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Bollitos de yuca**<br>`do-bollitos-yuca` | 290 kcal<br>P 5 · C 35 · G 14.4 | 4 bollitos (140 g): 406 kcal, P 7.0, C 49.0, G 20.2<br>1 bollito (35 g): 102 kcal, P 1.8, C 12.3, G 5.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Pan sobao**<br>`do-pan-sobao` | 310 kcal<br>P 8.5 · C 52 · G 7.5 | 1 pan (60 g): 186 kcal, P 5.1, C 31.2, G 4.5 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Espaguetis a la dominicana**<br>`do-espaguetis` | 190 kcal<br>P 6.5 · C 23 · G 8 | 1 plato (300 g): 570 kcal, P 19.5, C 69.0, G 24.0<br>1 taza (200 g): 380 kcal, P 13.0, C 46.0, G 16.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Berenjena guisada**<br>`do-berenjena-guisada` | 75 kcal<br>P 1 · C 7 · G 5<br>fibra 2.5 | 1/2 taza (100 g): 75 kcal, P 1.0, C 7.0, G 5.0<br>1 taza (200 g): 150 kcal, P 2.0, C 14.0, G 10.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Tayota guisada**<br>`do-tayota-guisada` | 60 kcal<br>P 0.8 · C 5.5 · G 4<br>fibra 1.8 | 1/2 taza (100 g): 60 kcal, P 0.8, C 5.5, G 4.0<br>1 taza (200 g): 120 kcal, P 1.6, C 11.0, G 8.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Ensalada verde (sin aderezo)**<br>`do-ensalada-verde` | 17 kcal<br>P 0.9 · C 3.2 · G 0.2<br>fibra 1.2 | 1 porción (100 g): 17 kcal, P 0.9, C 3.2, G 0.2<br>1 taza (70 g): 12 kcal, P 0.6, C 2.2, G 0.1 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Ensalada rusa**<br>`do-ensalada-rusa` | 160 kcal<br>P 2.5 · C 12 · G 11.5 | 1/2 taza (120 g): 192 kcal, P 3.0, C 14.4, G 13.8<br>1 taza (240 g): 384 kcal, P 6.0, C 28.8, G 27.6 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Ensalada de coditos**<br>`do-ensalada-coditos` | 210 kcal<br>P 4 · C 21 · G 12.2 | 1/2 taza (110 g): 231 kcal, P 4.4, C 23.1, G 13.4<br>1 taza (220 g): 462 kcal, P 8.8, C 46.2, G 26.8 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Habichuelas con dulce**<br>`do-habichuelas-con-dulce` | 165 kcal<br>P 4 · C 28 · G 4 | 1 taza (250 g): 413 kcal, P 10.0, C 70.0, G 10.0<br>1/2 taza (125 g): 206 kcal, P 5.0, C 35.0, G 5.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Arroz con leche**<br>`do-arroz-con-leche` | 150 kcal<br>P 3.5 · C 25 · G 3.8 | 1/2 taza (125 g): 188 kcal, P 4.4, C 31.3, G 4.8<br>1 taza (250 g): 375 kcal, P 8.8, C 62.5, G 9.5 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Majarete**<br>`do-majarete` | 145 kcal<br>P 3 · C 24 · G 4.2 | 1 porción (150 g): 218 kcal, P 4.5, C 36.0, G 6.3 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Dulce de leche cortada**<br>`do-dulce-leche-cortada` | 300 kcal<br>P 6 · C 55 · G 6.5 | 1 porción (50 g): 150 kcal, P 3.0, C 27.5, G 3.3<br>2 cucharadas (30 g): 90 kcal, P 1.8, C 16.5, G 1.9 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Bizcocho dominicano con suspiro**<br>`do-bizcocho` | 360 kcal<br>P 4.5 · C 55 · G 13.8 | 1 pedazo (100 g): 360 kcal, P 4.5, C 55.0, G 13.8<br>1 pedazo pequeño (70 g): 252 kcal, P 3.1, C 38.5, G 9.7 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Chofán (arroz frito)**<br>`do-chofan` | 180 kcal<br>P 6.5 · C 24 · G 6.5 | 1 plato (300 g): 540 kcal, P 19.5, C 72.0, G 19.5<br>1 taza (180 g): 324 kcal, P 11.7, C 43.2, G 11.7 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Mondongo guisado**<br>`do-mondongo` | 110 kcal<br>P 10 · C 4 · G 6 | 1 porción (200 g): 220 kcal, P 20.0, C 8.0, G 12.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Chimi (hamburguesa dominicana)**<br>`do-chimi` | 235 kcal<br>P 10.5 · C 22 · G 11.8 | 1 chimi (300 g): 705 kcal, P 31.5, C 66.0, G 35.4<br>1/2 chimi (150 g): 353 kcal, P 15.8, C 33.0, G 17.7 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |

#### Bebidas (8)

| Plato (id) | Por 100 g | Porciones de la app: valores por porción | Revisión |
|---|---|---|---|
| **Chocolate caliente con leche**<br>`dr-chocolate-caliente` | 95 kcal<br>P 3.3 · C 13 · G 3.5 | 1 taza (240 g): 228 kcal, P 7.9, C 31.2, G 8.4 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Avena caliente (con leche y azúcar)**<br>`dr-avena-caliente` | 105 kcal<br>P 3.8 · C 16 · G 3 | 1 taza (240 g): 252 kcal, P 9.1, C 38.4, G 7.2 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Morir soñando**<br>`dr-morir-sonando` | 80 kcal<br>P 2.2 · C 13 · G 2 | 1 vaso (240 g): 192 kcal, P 5.3, C 31.2, G 4.8<br>1 vaso grande (400 g): 320 kcal, P 8.8, C 52.0, G 8.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Jugo de chinola (con azúcar)**<br>`dr-jugo-chinola` | 50 kcal<br>P 0.4 · C 12.5 · G 0.1 | 1 vaso (240 g): 120 kcal, P 1.0, C 30.0, G 0.2 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Mabí**<br>`dr-mabi` | 45 kcal<br>P 0 · C 11.5 · G 0 | 1 vaso (240 g): 108 kcal, P 0.0, C 27.6, G 0.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Café con azúcar**<br>`dr-cafe-azucar` | 55 kcal<br>P 0.1 · C 13.5 · G 0 | 1 tacita (60 g): 33 kcal, P 0.1, C 8.1, G 0.0<br>2 tacitas (120 g): 66 kcal, P 0.1, C 16.2, G 0.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Malta**<br>`dr-malta` | 60 kcal<br>P 0.4 · C 14.5 · G 0 | 1 botella (12 oz) (355 g): 213 kcal, P 1.4, C 51.5, G 0.0<br>1 vaso (240 g): 144 kcal, P 1.0, C 34.8, G 0.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Batida de lechosa**<br>`dr-batida-lechosa` | 75 kcal<br>P 2 · C 13 · G 1.8 | 1 vaso (240 g): 180 kcal, P 4.8, C 31.2, G 4.3<br>1 vaso grande (400 g): 300 kcal, P 8.0, C 52.0, G 7.2 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |

#### Platos latinos (18)

| Plato (id) | Por 100 g | Porciones de la app: valores por porción | Revisión |
|---|---|---|---|
| **Arepa con queso**<br>`la-arepa-queso` | 270 kcal<br>P 9.5 · C 32 · G 11.8 | 1 arepa (160 g): 432 kcal, P 15.2, C 51.2, G 18.9 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Empanada argentina de carne (horneada)**<br>`la-empanada-carne` | 270 kcal<br>P 11 · C 26 · G 13.5 | 1 empanada (90 g): 243 kcal, P 9.9, C 23.4, G 12.2 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Taco al pastor**<br>`la-taco-pastor` | 215 kcal<br>P 12 · C 18 · G 10.4 | 1 taco (80 g): 172 kcal, P 9.6, C 14.4, G 8.3<br>3 tacos (240 g): 516 kcal, P 28.8, C 43.2, G 25.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Taco de pollo**<br>`la-taco-pollo` | 190 kcal<br>P 13 · C 17 · G 7.5 | 1 taco (90 g): 171 kcal, P 11.7, C 15.3, G 6.8<br>3 tacos (270 g): 513 kcal, P 35.1, C 45.9, G 20.3 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Burrito de frijoles y carne**<br>`la-burrito` | 210 kcal<br>P 9.5 · C 24 · G 8.5 | 1 burrito (250 g): 525 kcal, P 23.8, C 60.0, G 21.3 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Quesadilla de queso**<br>`la-quesadilla` | 300 kcal<br>P 13 · C 26 · G 16 | 1 quesadilla (120 g): 360 kcal, P 15.6, C 31.2, G 19.2 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Frijoles refritos**<br>`la-frijoles-refritos` | 110 kcal<br>P 5.5 · C 15 · G 3<br>fibra 5 | 1/2 taza (120 g): 132 kcal, P 6.6, C 18.0, G 3.6 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Gallo pinto**<br>`la-gallo-pinto` | 160 kcal<br>P 5 · C 26 · G 4<br>fibra 3 | 1 taza (180 g): 288 kcal, P 9.0, C 46.8, G 7.2<br>1 plato (250 g): 400 kcal, P 12.5, C 65.0, G 10.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Pupusa de queso**<br>`la-pupusa-queso` | 230 kcal<br>P 8 · C 28 · G 9.8 | 1 pupusa (120 g): 276 kcal, P 9.6, C 33.6, G 11.8 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Ceviche de pescado**<br>`la-ceviche` | 90 kcal<br>P 15 · C 4.5 · G 1.2 | 1 porción (200 g): 180 kcal, P 30.0, C 9.0, G 2.4 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Tamal**<br>`la-tamal` | 220 kcal<br>P 7 · C 22 · G 11.6 | 1 tamal (140 g): 308 kcal, P 9.8, C 30.8, G 16.2 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Pozole**<br>`la-pozole` | 80 kcal<br>P 6 · C 7 · G 3.2 | 1 plato hondo (400 g): 320 kcal, P 24.0, C 28.0, G 12.8 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Papa a la huancaína**<br>`la-papa-huancaina` | 170 kcal<br>P 5 · C 16 · G 9.5 | 1 porción (200 g): 340 kcal, P 10.0, C 32.0, G 19.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Arroz con gandules (boricua)**<br>`la-arroz-con-gandules` | 175 kcal<br>P 4.5 · C 27 · G 5.3<br>fibra 2.5 | 1 taza (175 g): 306 kcal, P 7.9, C 47.3, G 9.3<br>1 porción de almuerzo (260 g): 455 kcal, P 11.7, C 70.2, G 13.8 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Mofongo relleno de camarones**<br>`la-mofongo-camarones` | 200 kcal<br>P 8 · C 22 · G 9 | 1 mofongo (400 g): 800 kcal, P 32.0, C 88.0, G 36.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Bizcocho de tres leches**<br>`la-tres-leches` | 260 kcal<br>P 5.5 · C 36 · G 10.4 | 1 pedazo (140 g): 364 kcal, P 7.7, C 50.4, G 14.6 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Flan de caramelo**<br>`la-flan` | 210 kcal<br>P 6 · C 31 · G 6.8 | 1 porción (120 g): 252 kcal, P 7.2, C 37.2, G 8.2 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Guacamole**<br>`la-guacamole` | 155 kcal<br>P 2 · C 8.5 · G 13.5<br>fibra 6 | 2 cucharadas (30 g): 47 kcal, P 0.6, C 2.5, G 4.0<br>1/2 taza (120 g): 186 kcal, P 2.4, C 10.2, G 16.2 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |

#### Proteínas (4)

| Plato (id) | Por 100 g | Porciones de la app: valores por porción | Revisión |
|---|---|---|---|
| **Lomo de cerdo asado**<br>`b-lomo-cerdo` | 180 kcal<br>P 28 · C 0 · G 7.5 | 1 porción (120 g): 216 kcal, P 33.6, C 0.0, G 9.0 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Salami dominicano (sin freír)**<br>`b-salami` | 280 kcal<br>P 13 · C 6 · G 22.7<br>sodio 1100 mg | 3 ruedas (60 g): 168 kcal, P 7.8, C 3.6, G 13.6<br>1 rueda (20 g): 56 kcal, P 2.6, C 1.2, G 4.5 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Salchicha (hot dog)**<br>`b-salchicha` | 290 kcal<br>P 10.3 · C 4.2 · G 26<br>sodio 1000 mg | 1 salchicha (45 g): 131 kcal, P 4.6, C 1.9, G 11.7 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |
| **Proteína whey (en polvo)**<br>`b-whey` | 395 kcal<br>P 78 · C 10 · G 5.5 | 1 scoop (30 g): 119 kcal, P 23.4, C 3.0, G 1.6 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |

#### Granos y víveres (1)

| Plato (id) | Por 100 g | Porciones de la app: valores por porción | Revisión |
|---|---|---|---|
| **Granola**<br>`b-granola` | 460 kcal<br>P 10 · C 64 · G 18.5<br>fibra 6 | 1/2 taza (60 g): 276 kcal, P 6.0, C 38.4, G 11.1<br>1/4 taza (30 g): 138 kcal, P 3.0, C 19.2, G 5.5 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |

#### Dulces (1)

| Plato (id) | Por 100 g | Porciones de la app: valores por porción | Revisión |
|---|---|---|---|
| **Galletas dulces**<br>`b-galletas-dulces` | 470 kcal<br>P 6 · C 69 · G 19 | 1 paquetico (40 g): 188 kcal, P 2.4, C 27.6, G 7.6<br>1 galleta (10 g): 47 kcal, P 0.6, C 6.9, G 1.9 | ☐ Valores OK<br>☐ Porción OK<br>☐ Corregir<br>☐ Quitar |


**Comentario del nutricionista sobre los platos:** ______________________________________________

## 1.5 Porciones domésticas  **[HECHO DEL CÓDIGO] / [PIDE SU CRITERIO]**

- Cada alimento propio tiene una o más porciones con nombre (taza, rueda, lonja, porción de almuerzo…) y su peso en gramos (`servings` en `src/data/foods-latam.ts`). Se ven una por una en las tablas de 1.4. Las porciones de los otros 100 alimentos con registro oficial también están en ese archivo.
- Los 13.552 alimentos genéricos del USDA traen sus propias porciones (29.844 en total, `docs/AUDITORIA.md`, «Base de alimentos con fuentes oficiales»). Eso es del USDA y no se pide revisarlo aquí.

**[PIDE SU CRITERIO]**

- ☐ Las porciones domésticas de los 87 platos son razonables para la comida típica dominicana y latina.
- ☐ Hay porciones que deben cambiar (anótelas en la tabla de 1.4, casilla «Corregir»).
- ☐ Faltan porciones comunes para algún plato: ____________________________

## 1.6 Semáforo de alimentos  **[HECHO DEL CÓDIGO]**

El semáforo está **apagado de inicio**; cada persona lo enciende en Ajustes. El texto de la app dice que es un criterio **experimental, propio de Come Feliz, no validado** (`src/i18n/es.ts:1239`; `src/lib/foodQuality.ts:3-10`). Siempre muestra palabras junto al color. Archivo principal: `src/lib/foodQuality.ts`.

**Cómo decide, en orden** (`foodQuality.ts:12-27`, función `evaluateFood` en `:308-335`):

1. Si no hay grupo de alimento o los datos son imposibles: sin evaluación.
2. Especias y condimentos (grupo «otros») o menos de **5 kcal por 100 g** (agua, café negro): sin color (`:165`, `:316-317`).
3. **Alcohol: rojo siempre** (`:318`).
4. Si falta un nutriente del puntaje: «incompleto», diciendo cuál falta. Falta no es cero (`:320-323`).
5. Se calcula un **puntaje NRF8.3 por cada 100 kcal** (`:271-277`): suma (con tope de 100 % cada uno) proteína, fibra, vitamina A, vitamina C, calcio, hierro, magnesio y potasio, y **resta** grasa saturada, azúcares añadidos y sodio. Valores diarios de referencia (FDA 2016) en `:152-162`: proteína 50 g, fibra 28 g, vit. A 900 µg, vit. C 90 mg, calcio 1.300 mg, hierro 18 mg, magnesio 420 mg, potasio 4.700 mg; límites: grasa saturada 20 g, azúcares añadidos 50 g, sodio 2.300 mg. Se quitó la vitamina E (falta en casi todos los datos).
6. Como los datos no separan azúcar añadido, se calcula un rango (todo añadido / nada añadido); si los dos extremos dan colores distintos queda «incompleto» (`:325-331`).
7. **Cortes** (`:113-117`): **verde ≥ 35**, **amarillo ≥ 10**, **naranja ≥ −10**, **rojo** por debajo. Los cortes se fijaron mirando cómo se reparten los puntajes de la lista, «no son umbrales clínicos» (`:101-106`).
8. **Proteínas y lácteos son verdes desde 15 puntos** (corte propio «sin fuente», `:110-111`, `:283-286`).
9. **Topes: nunca mejor que naranja** (`:287-303`): bebidas y jugos; carnes procesadas; dulces, postres y snacks; víveres, granos y cereales endulzados; y lo empanizado, rebozado o frito en abundante aceite. Leche, bebidas vegetales y caldos se juzgan por su grupo.
10. Ningún grupo mejora un color: no hay «pisos» (`:25`).

Resultados de la última corrida (`AUDITORIA.md`, mejora 24): 9.883 de 13.552 alimentos genéricos con color (3.168 verdes, 3.129 amarillos, 2.430 naranjas, 1.156 rojos); lista propia: 87 de 187 con color (los que tienen registro del USDA). Los platos caseros sin registro **no tienen color**.

**Material ya preparado:** hay hojas de cálculo con los alimentos y su color, con celdas para proponer cambios: `docs/revision-nutricional/Come_Feliz_revision_semaforo_v2.xlsx` (y `Come_Feliz_revision_nutricional.xlsx`). Si prefiere trabajar ahí, use esas hojas; este documento resume lo esencial.

**[PIDE SU CRITERIO]**

- ☐ Usar un índice tipo NRF8.3 por 100 kcal es una base razonable para orientar.  ☐ No lo es porque: ____________________________
- ☐ Los cortes 35 / 10 / −10 son aceptables.  ☐ Propongo: verde ≥ ____ amarillo ≥ ____ naranja ≥ ____
- ☐ El corte de proteínas y lácteos (verde desde 15) es aceptable.  ☐ Propongo: ____
- ☐ Los topes (bebidas, procesados, dulces, endulzados, fritos: máximo naranja) son aceptables.
- ☐ Alcohol siempre rojo es aceptable.
- ☐ Hay alimentos de la lista propia con un color que no comparto (anótelos en la hoja de revisión).
- ☐ Recomiendo **no mostrar** el semáforo en algún grupo de personas (por ejemplo, con trastornos de la conducta alimentaria): ____________________________
- ☐ El texto «experimental, no validado» es suficiente.  ☐ Debe decir: ____________________________
- Comentario: ______________________________________________

## 1.7 «Plato Come Feliz»  **[HECHO DEL CÓDIGO]**

Archivo: `src/lib/foodQuality.ts` (`:342-481`). El plato muestra, por el **peso en gramos** de lo anotado en una comida (no por calorías ni por espacio en el plato), cuánto hay de cada parte, en el orden de la pirámide de las guías de EE. UU. 2025–2030 (`:344-348`). Es una guía propia de Come Feliz, «no una recomendación oficial» (`:430-433`).

| Parte del plato | Qué grupos entran | Línea |
|---|---|---|
| Proteína | proteínas, **procesados** y **lácteos** | `:354-357` |
| Vegetales y frutas | vegetales y frutas | `:358-360` |
| Víveres y granos | almidones | `:361-362` |
| Grasa | grasas | `:363-364` |
| Mixto | platos mezclados | `:365-366` |
| Otros | condimentos y demás | `:370-371` |
| Fuera del plato | bebidas y bebidas vegetales (se beben) | `:367-369` |
| Sin clasificar | alimentos sin grupo (propios, fotos con IA, recetas sin ingredientes conocidos): se dibujan y se cuentan, nunca se adivinan | `:345-347` |

**El mensaje que da** (`:462-468`), con la parte clasificada:

1. Si la mitad o más es plato mixto: aviso de plato mixto.
2. Si no hay vegetales ni frutas: «añade vegetales».
3. Si no hay proteína: «añade proteína».
4. Si no hay grasa: «añade una grasa» (la grasa la pidió el dueño el 5 de octubre de 2026).
5. Si los víveres y granos pesan más que la proteína **y** que los vegetales: «menos víveres/granos».
6. Si nada de eso: «bien».
Solo da veredicto si **todo** lo anotado está clasificado; si no, dice que no puede saber si la comida está equilibrada (`:421-425`).

Las recetas guardadas se reparten en sus ingredientes por peso crudo, sin los líquidos (`:402-415`); es una aproximación y la pantalla lo dice.

**[PIDE SU CRITERIO]**

- ☐ Contar «procesados» (embutidos) y «lácteos» como parte de la proteína en el plato es aceptable.  ☐ Deben ir aparte.
- ☐ Medir el plato por **gramos** (no por calorías ni volumen) es una aproximación aceptable.
- ☐ El orden de las reglas del mensaje (vegetales primero, luego proteína, luego grasa, luego víveres) es aceptable.
- ☐ El mensaje «añade una grasa» es adecuado para quien baja de peso.
- ☐ La regla de víveres y granos «mayor que proteína y que vegetales» es razonable.
- Comentario: ______________________________________________

## 1.8 Cita de las Guías Alimentarias de EE. UU. 2025–2030  **[HECHO VERIFICADO el 25 de noviembre de 2026]**

`docs/AUDITORIA.md` marcaba esta cita **«A VERIFICAR»** («El PDF oficial de las guías (realfood.gov) no se pudo abrir desde este entorno; las cifras salen de resúmenes publicados»). **Hoy sí se pudo abrir.**

**Fuente consultada.** El sitio `dietaryguidelines.gov` (que dice «Read the new edition and learn more at RealFood.gov») enlaza al documento oficial. Se descargó `https://www.realfood.gov/documents/DGA.pdf` (documento «Dietary Guidelines for Americans, 2025–2030», 8 páginas, 3,4 MB). La página `https://www.realfood.gov/` dice lo mismo. No se pudo abrir `cdn.realfood.gov` ni las direcciones antiguas de health.gov (devuelven error 404); no hizo falta.

**Frase exacta encontrada** (documento oficial, sección «Prioritize Protein Foods at Every Meal»):

> «Protein serving goals: 1.2–1.6 grams of protein per kilogram of body weight per day, adjusting as needed based on your individual caloric requirements.»

La página `realfood.gov` dice: «Protein target: 1.2–1.6 grams of protein per kilogram of body weight per day».

**¿Coincide con lo que dice la app?** **Sí**, en lo esencial:

| Lo que dice la app | Lo que dice la fuente oficial | Resultado |
|---|---|---|
| «Guías 2025–2030 recomiendan 1,2–1,6 g/kg» (`AUDITORIA.md`; `nutrition.ts:52`) | 1,2–1,6 g de proteína por kg de peso por día | Coincide |
| «Equilibrado»: 1,6 g/kg es el extremo alto del rango (`nutrition.ts:89`, `es.ts:106`) | 1,6 es el extremo alto del rango | Coincide |
| La app aclara que el 50 % de proteína (≈ 2,2–3 g/kg) está **fuera** de las guías | Correcto: está por encima de 1,6 | Coincide |
| «Rango de las Academias Nacionales de EE. UU.: 10–35 % de las calorías» (`nutrition.ts:52-53`) | **No aparece** en el documento de las guías de 8 páginas; es una referencia de otra fuente (Dietary Reference Intakes de las Academias Nacionales) que **no se consultó hoy** | **Sigue A VERIFICAR** |
| La app dice que el semáforo se «inspira en la pirámide de 2026» | El documento oficial pone proteínas, lácteos y grasas saludables, y vegetales y frutas, antes que los granos integrales; pide limitar alimentos ultraprocesados y azúcares añadidos | Es coherente con el orden usado en el Plato |

**Dos diferencias que el profesional debe conocer** (no son errores de la cita, pero la app no coincide con la guía):

- Las guías dicen que la grasa saturada **«no debe exceder el 10 % de las calorías diarias»**. El semáforo usa como referencia el valor diario de la FDA de **20 g** de grasa saturada (`foodQuality.ts:162`), que equivale al 10 % de unas 1.800 kcal.
- Las guías dicen «una comida no debe tener más de **10 g de azúcares añadidos**». El semáforo usa 50 g (valor diario de la FDA, `foodQuality.ts:162`). Son criterios distintos.

**[PIDE SU CRITERIO]**

- ☐ Confirmo que la cita 1,2–1,6 g/kg es correcta y bien usada.
- ☐ Confirmo el rango de 10–35 % de las Academias Nacionales (fuente a confirmar por usted).
- ☐ Las referencias de grasa saturada (20 g) y azúcares añadidos (50 g) del semáforo son aceptables aunque difieran de las guías.  ☐ Deben alinearse con las guías (10 % de kcal; 10 g por comida).
- Comentario: ______________________________________________

---

# SECCIÓN 2. Suplementos

## 2.1 Cifras  **[HECHO DEL CÓDIGO]**

Carpeta: `src/data/supplements/` (archivos `batch-01.json` a `batch-12.json`).

| Dato | Cifra |
|---|---|
| Entradas en total | **506** |
| Por lote | lote 01: 50 · lote 02: 50 · lote 03: 48 · lote 04: 48 · lote 05: 48 · lote 06: 45 · lote 07: 16 · lote 08: 37 · lote 09: 50 · lote 10: 50 · lote 11: 50 · lote 12: 14 |
| Entradas con `reviewed: false` | **506 de 506** (ninguna ha sido revisada por un profesional; el código exige que sea `false`: `src/lib/supplements.ts:8` y `:53`) |
| Entradas cuyas fuentes son **solo** del fabricante | **58** (lista en 2.3) |
| Entradas con cantidad de tipo «ninguna» (`dose.kind` = `none`) | **131** (lista en 2.4) |
| Entradas sin campo de cantidad | **16** (lista en 2.5) |
| Tipos de cantidad | referencia 233 · estudiado 67 · etiqueta 59 · sin cantidad 131 · sin campo de cantidad 16 |

Nota: `docs/AUDITORIA.md` dice «342 suplementos» en una entrada de la noche del 24 de noviembre; los lotes 09 a 12 se añadieron después y hoy son **506**. Esta cifra sale de contar los archivos hoy.

**Cómo está construida cada ficha** (`supplements.ts`): qué es, para qué se usa («se ha estudiado para…»), nivel de evidencia en palabras (fuerte, moderada, limitada o insuficiente) con nota, precauciones, interacciones, efectos secundarios, fuentes oficiales y aviso «consulta con tu médico» arriba. **Sin promesas y sin marcas.** Las cantidades solo van en el campo `dose` («Cantidad de referencia… no es una recomendación para ti») y deben venir de una de las fuentes de la entrada; si el tipo es «ninguna», no puede llevar número. El validador rechaza dosis fuera de ese campo, promesas y marcas.

**[PIDE SU CRITERIO] (general)**

- ☐ La estructura de la ficha (qué es, para qué se estudia, evidencia, precauciones, aviso médico) es adecuada para el público general.
- ☐ La forma de mostrar «cantidad de referencia» («según la fuente… no es una recomendación para ti») es adecuada.
- ☐ Revisé una muestra de ____ entradas y ☐ puedo firmar el campo `reviewed` para: ____________________________
- Comentario: ______________________________________________

## 2.2 Las 5 entradas de riesgo que esperan la decisión del dueño  **[HECHO DEL CÓDIGO] / [PIDE SU CRITERIO]**

La auditoría dice: «El lote 2 incluye suplementos de riesgo (levadura roja de arroz, yohimbe, kava, DHEA, naranja amarga) con avisos fuertes: **el dueño decide si se muestran**». Hoy los 5 están en los datos con `reviewed: false` y todos con cantidad de tipo «ninguna» (no se da ningún número). Una prueba automática exige que los textos de levadura roja y yohimbe contengan «riesgo serio» (`src/lib/__tests__/supplements.test.ts:225-234`).

| Id | Nombre | Lote | Evidencia | Fuentes citadas | Decisión (profesional) |
|---|---|---|---|---|---|
| `red-yeast-rice` | Levadura roja de arroz | lote 02 | limitada | NCCIH: Red Yeast Rice; Etiqueta del fabricante | ☐ Mostrar con el aviso actual<br>☐ Mostrar con otro aviso<br>☐ No mostrar |
| `yohimbe` | Yohimbe | lote 02 | insuficiente | NCCIH: Yohimbe | ☐ Mostrar con el aviso actual<br>☐ Mostrar con otro aviso<br>☐ No mostrar |
| `kava` | Kava | lote 02 | limitada | NCCIH: Kava | ☐ Mostrar con el aviso actual<br>☐ Mostrar con otro aviso<br>☐ No mostrar |
| `dhea` | DHEA (deshidroepiandrosterona) | lote 02 | moderada | MedlinePlus: DHEA | ☐ Mostrar con el aviso actual<br>☐ Mostrar con otro aviso<br>☐ No mostrar |
| `bitter-orange` | Naranja amarga | lote 02 | insuficiente | NCCIH: Bitter Orange | ☐ Mostrar con el aviso actual<br>☐ Mostrar con otro aviso<br>☐ No mostrar |

Aviso actual de cada una (resumen de lo que dice la ficha): levadura roja de arroz: «riesgo serio», puede dañar músculos, riñones e hígado como una estatina, y algunos productos traen citrinina (tóxica para los riñones); yohimbe: «riesgo serio», latidos irregulares, presión, infartos y convulsiones; kava: «riesgo serio», casos raros pero graves de daño del hígado, algunos mortales; DHEA: es una hormona, en cantidades altas o por mucho tiempo posiblemente insegura, evitar en embarazo, lactancia, hígado y condiciones sensibles a hormonas; naranja amarga: reportes de ritmos anormales del corazón, infartos y derrames, y productos con cantidades de sinefrina incorrectas.

**[PIDE SU CRITERIO]** (farmacéutico o médico)

- ☐ Los avisos actuales son suficientes para mostrarlas.
- ☐ Faltan interacciones o advertencias clave: ____________________________
- ☐ Recomiendo **no mostrar** estas entradas en una app de uso general: cuáles ________________
- Comentario: ______________________________________________

**Entradas de alto riesgo similares que ya están en la app** (aparecen en la lista 2.4; pida a su revisor que las mire con el mismo cuidado): `ephedra` (efedra), `dmaa`, `dmha`, `higenamine` (higenamina), `sarms`, `yohimbine-hcl` (yohimbina HCl), `synephrine-hcl` (sinefrina), `colloidal-silver` (plata coloidal), `fat-burner-blend`, `testosterone-booster-blend`, `colon-cleanse-blend`, `activated-charcoal`, `pennyroyal` (poleo). Marque si alguna no debería mostrarse:

☐ efedra  ☐ dmaa  ☐ dmha  ☐ higenamina  ☐ sarms  ☐ yohimbina HCl  ☐ sinefrina  ☐ plata coloidal  ☐ mezclas para bajar de peso  ☐ potenciadores de testosterona  ☐ limpieza de colon  ☐ poleo  ☐ otra: __________

## 2.3 Las 58 entradas cuyas fuentes son solo del fabricante  **[HECHO DEL CÓDIGO]**

En estas, **todas** las fuentes tienen `kind: "fabricante"` (etiqueta del fabricante, sin MedlinePlus, NCCIH ni otra fuente oficial). Son las de menor respaldo: la información viene de la etiqueta de un producto. Ninguna de ellas tiene cantidad de tipo «ninguna» (todas traen alguna cantidad de la etiqueta).

| Id | Nombre | Lote | Revisión |
|---|---|---|---|
| `shatavari` | Shatavari (raíz) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `moringa-leaf` | Moringa (hoja) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `neem-leaf` | Neem (hoja) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `banaba-leaf` | Banaba (hoja) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `nopal-cactus` | Nopal (cactus) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `chanca-piedra` | Chanca piedra (Phyllanthus niruri) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `graviola` | Graviola (guanábana, hoja) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `muira-puama` | Muira puama (raíz) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `catuaba` | Catuaba (corteza) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `maca-negra` | Maca negra | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `maca-roja` | Maca roja | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `guduchi` | Guduchi (giloy) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `mushroom-blend` | Mezcla de hongos medicinales | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `barley-grass` | Pasto de cebada | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `wheatgrass` | Pasto de trigo | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `green-superfood-blend` | Mezcla de verdes (superalimento) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `beet-root-powder` | Betabel en polvo (remolacha) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `saffron-extract` | Azafrán (extracto) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `lemon-verbena` | Hierba luisa (extracto líquido) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `black-ginger` | Jengibre negro (Kaempferia parviflora) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `fadogia-agrestis` | Fadogia agrestis | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `shilajit` | Shilajit | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `mucuna-pruriens` | Mucuna pruriens (kapikacchu) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `bacopa` | Bacopa (brahmi) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `schisandra` | Schisandra (baya) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `turmeric-black-pepper` | Cúrcuma con pimienta negra | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `ginger-turmeric-blend` | Jengibre con cúrcuma | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `elderberry-syrup` | Jarabe de saúco negro | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `oregano-leaf` | Orégano (hoja) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `gotu-kola` | Gotu kola (centella) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `andrographis` | Andrographis | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `jiaogulan` | Jiaogulan (Gynostemma) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `sea-buckthorn` | Espino amarillo (fruto) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `arjuna` | Arjuna (corteza) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `safed-musli` | Safed musli (raíz) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `pine-pollen` | Polen de pino | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `kudzu` | Kudzu (raíz) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `sarsaparilla` | Zarzaparrilla (raíz) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `yacon-root` | Yacón (raíz) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `punarnava` | Punarnava (raíz) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `haritaki` | Haritaki (fruto) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `bibhitaki` | Bibhitaki (fruto en polvo) | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `kale-powder` | Col rizada (kale) en polvo | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `tocotrienols` | Tocotrienoles | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `nicotinamide-riboside` | Nicotinamida ribósido | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `pterostilbene` | Pterostilbeno | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `fisetin` | Fisetina | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `spermidine` | Espermidina | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `quercetin-phytosome` | Quercetina fitosoma | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `pqq` | PQQ (pirroloquinolina quinona) | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `liposomal-glutathione` | Glutatión liposomal | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `urolithin-a` | Urolitina A | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `apigenin` | Apigenina | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `sea-moss` | Musgo marino (sea moss) | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `liquid-trace-minerals` | Minerales traza líquidos | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `l-norvaline` | L-norvalina | lote 12 | ☐ OK ☐ Corregir ☐ Quitar |
| `ecdysterone` | Ecdisterona (beta-ecdisterona) | lote 12 | ☐ OK ☐ Corregir ☐ Quitar |
| `mct-oil` | Aceite MCT en polvo | lote 12 | ☐ OK ☐ Corregir ☐ Quitar |

**[PIDE SU CRITERIO]**

- ☐ Estas entradas pueden quedarse con las advertencias actuales.
- ☐ Deben quitarse hasta tener una fuente oficial (marque «Quitar» en la tabla las que sean).
- ☐ Una etiqueta de fabricante no es fuente suficiente para ninguna entrada de la app.
- Comentario: ______________________________________________

## 2.4 Las 131 entradas con cantidad de tipo «ninguna» (`dose.kind = none`)  **[HECHO DEL CÓDIGO]**

Son entradas que **no muestran ninguna cantidad** de referencia (la fuente no da una, o es de riesgo). Aquí están las 5 de riesgo y también las de más riesgo de 2.2.

| Id | Nombre | Lote | Revisión |
|---|---|---|---|
| `b-complex` | Complejo B | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `melatonin` | Melatonina | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `ashwagandha` | Ashwagandha | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `turmeric` | Cúrcuma (curcumina) | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `ginger` | Jengibre | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `green-tea-extract` | Té verde (extracto) | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `probiotics` | Probióticos | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `glucosamine` | Glucosamina | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `chondroitin` | Condroitina | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `coenzyme-q10` | Coenzima Q10 | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `asian-ginseng` | Ginseng (asiático) | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `echinacea` | Equinácea | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `garlic` | Ajo (suplemento) | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `apple-cider-vinegar` | Vinagre de manzana (cápsulas) | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `electrolytes` | Electrolitos | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `multivitamin` | Multivitamínico | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `cinnamon` | Canela (suplemento) | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `ginkgo` | Ginkgo biloba | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `milk-thistle` | Cardo mariano (silimarina) | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `st-johns-wort` | Hierba de San Juan | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `elderberry` | Saúco (elderberry) | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `rhodiola` | Rhodiola | lote 01 | ☐ OK ☐ Corregir ☐ Quitar |
| `same` | SAMe (S-adenosil-L-metionina) | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `dhea` | DHEA (deshidroepiandrosterona) | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `evening-primrose-oil` | Aceite de onagra | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `flaxseed` | Linaza y aceite de linaza | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `red-yeast-rice` | Levadura roja de arroz | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `saw-palmetto` | Palma enana (saw palmetto) | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `cranberry` | Arándano rojo (cranberry) | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `fenugreek` | Fenogreco | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `omega-6` | Ácidos grasos omega-6 | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `beta-carotene` | Betacaroteno | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `raspberry-ketone` | Cetona de frambuesa | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `yerba-mate` | Yerba mate | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `gymnema` | Gimnema | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `stevia` | Stevia | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `bacillus-coagulans` | Bacillus coagulans | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `horny-goat-weed` | Epimedio (horny goat weed) | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `yohimbe` | Yohimbe | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `bitter-orange` | Naranja amarga | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `kava` | Kava | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `chamomile` | Manzanilla | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `grape-seed-extract` | Extracto de semilla de uva | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `black-cohosh` | Cohosh negro | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `hoodia` | Hoodia | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `bee-pollen` | Polen de abeja | lote 02 | ☐ OK ☐ Corregir ☐ Quitar |
| `silicon` | Silicio | lote 03 | ☐ OK ☐ Corregir ☐ Quitar |
| `colloidal-silver` | Plata coloidal | lote 03 | ☐ OK ☐ Corregir ☐ Quitar |
| `coconut-water` | Agua de coco | lote 03 | ☐ OK ☐ Corregir ☐ Quitar |
| `fucus` | Fucus (alga parda, bladderwrack) | lote 03 | ☐ OK ☐ Corregir ☐ Quitar |
| `dmaa` | DMAA (1,3-dimetilamilamina) | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `dmha` | DMHA (1,5-dimetilhexilamina) | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `ephedra` | Efedra (ma huang) | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `higenamine` | Higenamina | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `hordenine` | Hordenina | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `sarms` | SARMs (moduladores selectivos de receptores de andrógenos) | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `garcinia-cambogia` | Garcinia cambogia | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `chitosan` | Quitosano | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `horsetail` | Cola de caballo | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `passionflower` | Pasiflora | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `red-clover` | Trébol rojo | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `sage` | Salvia | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `butterbur` | Petasites (butterbur) | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `chasteberry` | Sauzgatillo | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `dandelion` | Diente de león | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `feverfew` | Matricaria menor (fiebrecilla) | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `licorice-root` | Regaliz (raíz de orozuz) | lote 04 | ☐ OK ☐ Corregir ☐ Quitar |
| `papaya` | Papaya | lote 05 | ☐ OK ☐ Corregir ☐ Quitar |
| `peanut-oil` | Aceite de cacahuate (maní) | lote 05 | ☐ OK ☐ Corregir ☐ Quitar |
| `lipase` | Lipasa (enzima digestiva) | lote 05 | ☐ OK ☐ Corregir ☐ Quitar |
| `antioxidants` | Suplementos antioxidantes | lote 05 | ☐ OK ☐ Corregir ☐ Quitar |
| `digestive-enzymes` | Enzimas digestivas | lote 05 | ☐ OK ☐ Corregir ☐ Quitar |
| `papain` | Papaína | lote 05 | ☐ OK ☐ Corregir ☐ Quitar |
| `activated-charcoal` | Carbón activado | lote 05 | ☐ OK ☐ Corregir ☐ Quitar |
| `cats-claw` | Uña de gato | lote 05 | ☐ OK ☐ Corregir ☐ Quitar |
| `lactobacillus-acidophilus` | Lactobacillus acidophilus | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `bifidobacterium-lactis` | Bifidobacterium lactis | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `shark-cartilage` | Cartílago de tiburón | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `deer-antler-velvet` | Terciopelo de asta de venado | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `gelatin` | Gelatina | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `alfalfa` | Alfalfa | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `oregano-oil` | Aceite de orégano | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `clove` | Clavo de olor | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `calendula` | Caléndula | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `eleuthero` | Eleuterococo (ginseng siberiano) | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `capsicum` | Chile (capsicum) | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `grapefruit` | Toronja (pomelo) | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `slippery-elm` | Olmo rojo (corteza interna) | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `wild-yam` | Ñame silvestre | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `blessed-thistle` | Cardo santo | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `pau-darco` | Pau d'arco | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `lavender` | Lavanda | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `acai` | Açaí | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `grape` | Uva | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `monk-fruit` | Fruta del monje (luo han guo) | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `pomegranate` | Granada | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `noni` | Noni | lote 06 | ☐ OK ☐ Corregir ☐ Quitar |
| `arnica` | Árnica | lote 07 | ☐ OK ☐ Corregir ☐ Quitar |
| `eucalyptus` | Eucalipto | lote 07 | ☐ OK ☐ Corregir ☐ Quitar |
| `pennyroyal` | Poleo | lote 07 | ☐ OK ☐ Corregir ☐ Quitar |
| `yohimbine-hcl` | Yohimbina HCl (aislada) | lote 08 | ☐ OK ☐ Corregir ☐ Quitar |
| `pre-workout-blend` | Pre-entrenos (mezcla) | lote 08 | ☐ OK ☐ Corregir ☐ Quitar |
| `fat-burner-blend` | Mezcla para bajar de peso | lote 08 | ☐ OK ☐ Corregir ☐ Quitar |
| `testosterone-booster-blend` | Potenciadores de testosterona (mezcla) | lote 08 | ☐ OK ☐ Corregir ☐ Quitar |
| `synephrine-hcl` | Sinefrina (clorhidrato) | lote 08 | ☐ OK ☐ Corregir ☐ Quitar |
| `colon-cleanse-blend` | Limpieza de colon (mezclas) | lote 08 | ☐ OK ☐ Corregir ☐ Quitar |
| `bentonite-clay` | Arcilla bentonita | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `ox-bile` | Bilis de buey | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `prenatal-vitamin` | Vitamina prenatal | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `keto-electrolyte-salts` | Sales de electrolitos para keto | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `turkesterone` | Turkesterona | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `creatine-nitrate` | Nitrato de creatina | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `creatine-ethyl-ester` | Éster etílico de creatina | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `buffered-creatine` | Creatina tamponada | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `creatine-magnesium-chelate` | Quelato de magnesio y creatina | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `creatine-citrate` | Citrato de creatina | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `creatine-malate` | Malato de creatina | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `creatine-pyruvate` | Piruvato de creatina | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `theobromine` | Teobromina | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `waxy-maize-starch` | Almidón de maíz ceroso | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `micellar-casein` | Caseína micelar | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `laxogenin` | Laxogenina | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `glucuronolactone` | Glucuronolactona | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `isomaltulose` | Isomaltulosa | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `beta-hydroxybutyrate-salts` | Sales de beta-hidroxibutirato | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `glycerol` | Glicerol | lote 11 | ☐ OK ☐ Corregir ☐ Quitar |
| `cissus-quadrangularis` | Cissus quadrangularis | lote 12 | ☐ OK ☐ Corregir ☐ Quitar |
| `creatyl-l-leucine` | Creatil-L-leucina | lote 12 | ☐ OK ☐ Corregir ☐ Quitar |
| `sodium-nitrate` | Nitrato de sodio | lote 12 | ☐ OK ☐ Corregir ☐ Quitar |
| `alpha-ketoglutarate` | Alfa-cetoglutarato | lote 12 | ☐ OK ☐ Corregir ☐ Quitar |
| `sodium-bicarbonate` | Bicarbonato de sodio | lote 12 | ☐ OK ☐ Corregir ☐ Quitar |

**[PIDE SU CRITERIO]**

- ☐ No dar ninguna cantidad en estas entradas es lo correcto.
- ☐ En estas entradas conviene mostrar una cantidad de referencia: cuáles ____________________
- Comentario: ______________________________________________

## 2.5 Las 16 entradas sin campo de cantidad  **[HECHO DEL CÓDIGO]**

Son entradas del campo `dose` ausente (es opcional, `supplements.ts:52`). La ficha no muestra «Cantidad de referencia».

| Id | Nombre | Lote | Revisión |
|---|---|---|---|
| `phytoceramides` | Fitoceramidas | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `biotin-gummies` | Biotina en gomitas | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `hair-skin-nails-blend` | Mezcla para pelo, piel y uñas | lote 09 | ☐ OK ☐ Corregir ☐ Quitar |
| `bone-broth-protein` | Proteína de caldo de huesos | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `hemp-seed-oil` | Aceite de semilla de cáñamo | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `apple-cider-vinegar-gummies` | Vinagre de manzana en gomitas | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `betaine-hcl-pepsin` | Betaína con pepsina | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `womens-multivitamin` | Multivitamínico para mujeres | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `mens-multivitamin` | Multivitamínico para hombres | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `kids-multivitamin` | Multivitamínico para niños | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `probiotic-gummies` | Probióticos en gomitas | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `womens-probiotic` | Probiótico para mujeres | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `lactoferrin` | Lactoferrina | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `nac-respiratory-blend` | Mezcla respiratoria con NAC | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `immune-support-blend` | Mezcla para las defensas (C, zinc y D) | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |
| `elderberry-gummies` | Saúco en gomitas | lote 10 | ☐ OK ☐ Corregir ☐ Quitar |

---

# SECCIÓN 3. Ejercicio

## 3.1 Qué hay y qué debe comprobar Marcos  **[HECHO DEL CÓDIGO]**

La biblioteca propia de la app junta los 8 ejercicios del reto y los 60 de la biblioteca original escrita para la app (`docs/AUDITORIA.md` dice «68»; si 4 se fusionan, las entradas distintas serían 64, cifra que no se comprobó en la app) (`src/data/own-exercises.json`; fusión en `src/lib/ownExercises.ts:99-150`). 4 del reto equivalen a 4 de la biblioteca y se fusionaron en una sola entrada (sentadilla, puente de glúteos, flexiones y plancha: `ownExercises.ts:99-106`). Según la auditoría, **Marcos aún revisa la técnica** y los pasos están solo en español. Cada ejercicio trae: músculos, equipo, nivel, pasos (2 a 6), errores comunes, versión más fácil, versión más difícil, series sugeridas y un aviso de seguridad («si sientes dolor, para y consulta con tu médico»).

Aparte hay 609 ejercicios de la biblioteca externa RepDB (`src/data/exercises.json`) que **no** pueden ir en las versiones de tienda por su licencia (`ownExercises.ts:5-7`; `docs/licencias/repdb`). No se piden aquí.

Como Marcos no es médico ni profesional del ejercicio con licencia, se recomienda además que **un profesional del ejercicio con licencia** (fisioterapeuta, kinesiólogo o entrenador certificado) mire al menos los marcados como **avanzado** y los de barra, que tienen más riesgo de lesión.

## 3.2 Los 8 ejercicios del reto  **[HECHO DEL CÓDIGO] / [PIDE SU CRITERIO]**

Archivo: `src/lib/guideExample.ts:72-147`. El código dice que su texto «ya fue revisado por Marcos» (`ownExercises.ts:84`).

| Id | Nombre | Línea | Revisión técnica |
|---|---|---|---|
| `squat` | Sentadilla | `guideExample.ts:74` | ☐ Técnica OK ☐ Corregir ☐ Quitar |
| `glute_bridge` | Puente de glúteos | `:83` | ☐ Técnica OK ☐ Corregir ☐ Quitar |
| `lunge` | Zancada | `:92` | ☐ Técnica OK ☐ Corregir ☐ Quitar |
| `pushup` | Flexiones | `:101` | ☐ Técnica OK ☐ Corregir ☐ Quitar |
| `superman` | Superman | `:111` | ☐ Técnica OK ☐ Corregir ☐ Quitar |
| `plank` | Plancha | `:120` | ☐ Técnica OK ☐ Corregir ☐ Quitar |
| `jumping_jack` | Saltos de tijera | `:129` | ☐ Técnica OK ☐ Corregir ☐ Quitar |
| `walk` | Caminata | `:138` | ☐ Técnica OK ☐ Corregir ☐ Quitar |

## 3.3 Los 60 ejercicios de la biblioteca propia  **[PIDE SU CRITERIO]**

Archivo de datos: `src/data/own-exercises.json`. Zonas: glutes = glúteos, legs = piernas, calves = pantorrillas, back = espalda, chest = pecho, shoulders = hombros, arms = brazos, core = abdomen, full_body = cuerpo completo, stretch = estiramiento. Equipo: ninguno, mancuerna, barra, máquina. Los pasos y los errores comunes están en el archivo, ejercicio por ejercicio.

| Id | Nombre | Zona | Equipo | Nivel | Contenido | Revisión técnica |
|---|---|---|---|---|---|---|
| `puente-de-gluteos` | Puente de glúteos | glutes | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `patada-de-gluteo-en-cuatro` | Patada de glúteo en cuatro apoyos | glutes | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `paso-lateral-en-semisentadilla` | Paso lateral en semisentadilla | glutes | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `puente-con-mancuerna` | Puente con mancuerna | glutes | mancuerna | intermedio | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `empuje-de-cadera-con-barra` | Empuje de cadera con barra | glutes | barra | intermedio | 4 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `abduccion-en-maquina` | Abducción de cadera en máquina | glutes | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `extension-de-cadera-en-maquina` | Extensión de cadera en máquina | glutes | maquina | intermedio | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `peso-muerto-rumano-en-smith` | Peso muerto rumano en máquina guiada | glutes | maquina | intermedio | 4 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `sentadilla-al-aire` | Sentadilla al aire | legs | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `zancada-hacia-atras` | Zancada hacia atrás | legs | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `sentadilla-goblet` | Sentadilla goblet | legs | mancuerna | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `peso-muerto-rumano-con-mancuernas` | Peso muerto rumano con mancuernas | legs | mancuerna | intermedio | 4 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `prensa-de-piernas` | Prensa de piernas | legs | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `extension-de-rodilla` | Extensión de rodilla en máquina | legs | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `curl-femoral-sentado` | Curl femoral sentado | legs | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `sentadilla-con-barra` | Sentadilla con barra | legs | barra | avanzado | 4 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `elevacion-de-talones-de-pie` | Elevación de talones de pie | calves | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `pantorrilla-en-maquina-sentado` | Pantorrilla en máquina sentado | calves | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `pantorrilla-en-maquina-de-pie` | Pantorrilla en máquina de pie | calves | maquina | intermedio | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `remo-a-una-mano` | Remo a una mano con mancuerna | back | mancuerna | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `remo-inclinado-con-mancuernas` | Remo inclinado con mancuernas | back | mancuerna | intermedio | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `levantamiento-en-w` | Levantamiento de brazos en W | back | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `jalon-al-pecho-en-maquina` | Jalón al pecho en máquina | back | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `remo-en-maquina-con-apoyo` | Remo en máquina con apoyo | back | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `remo-con-barra` | Remo con barra | back | barra | intermedio | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `dominada-asistida` | Dominada asistida en máquina | back | maquina | intermedio | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `flexion-inclinada` | Flexión inclinada | chest | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `flexion-en-el-piso` | Flexión en el piso | chest | ninguno | intermedio | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `press-de-pecho-en-el-piso` | Press de pecho en el piso | chest | mancuerna | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `press-de-pecho-en-maquina` | Press de pecho en máquina | chest | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `press-plano-con-barra` | Press plano con barra | chest | barra | avanzado | 4 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `apertura-en-maquina` | Apertura de pecho en máquina | chest | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `elevacion-lateral-con-mancuernas` | Elevación lateral con mancuernas | shoulders | mancuerna | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `press-de-hombros-con-mancuernas` | Press de hombros con mancuernas | shoulders | mancuerna | intermedio | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `apertura-posterior-con-mancuernas` | Apertura posterior con mancuernas | shoulders | mancuerna | intermedio | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `press-de-hombros-en-maquina` | Press de hombros en máquina | shoulders | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `apertura-posterior-en-maquina` | Apertura posterior en máquina | shoulders | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `press-vertical-con-barra` | Press vertical con barra | shoulders | barra | avanzado | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `curl-con-mancuernas` | Curl de bíceps con mancuernas | arms | mancuerna | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `curl-martillo` | Curl martillo | arms | mancuerna | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `extension-de-triceps-con-mancuerna` | Extensión de tríceps con mancuerna | arms | mancuerna | intermedio | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `curl-con-barra` | Curl de bíceps con barra | arms | barra | intermedio | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `curl-en-maquina` | Curl de bíceps en máquina | arms | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `extension-de-triceps-en-maquina` | Extensión de tríceps en máquina | arms | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `press-cerrado-con-barra` | Press cerrado con barra | arms | barra | avanzado | 4 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `plancha-en-antebrazos` | Plancha en antebrazos | core | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `bicho-muerto` | Bicho muerto | core | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `plancha-lateral-corta` | Plancha lateral con rodillas apoyadas | core | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `toques-de-talon` | Toques de talón | core | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `abdominal-en-maquina` | Abdominal en máquina | core | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `rotacion-de-torso-en-maquina` | Rotación de torso en máquina | core | maquina | intermedio | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `elevacion-de-rodillas-en-estacion` | Elevación de rodillas en estación | core | maquina | intermedio | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `rodar-barra-desde-rodillas` | Rodar barra desde las rodillas | core | barra | avanzado | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `levantarse-del-piso-sin-salto` | Levantarse del piso sin salto | full_body | ninguno | intermedio | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `caminata-con-mancuernas` | Caminata con mancuernas | full_body | mancuerna | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `peso-muerto-con-barra` | Peso muerto con barra | full_body | barra | avanzado | 4 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `remo-en-maquina-de-aire` | Remo en máquina de aire | full_body | maquina | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `estiramiento-de-pantorrilla-en-pared` | Estiramiento de pantorrilla en pared | stretch | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `estiramiento-de-cadera-arrodillado` | Estiramiento de cadera arrodillado | stretch | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |
| `estiramiento-de-pecho-en-marco` | Estiramiento de pecho en un marco | stretch | ninguno | principiante | 3 pasos, 2 errores | ☐ Técnica OK<br>☐ Corregir<br>☐ Quitar |

**[PIDE SU CRITERIO]**

- ☐ Los niveles (principiante, intermedio, avanzado) están bien asignados.
- ☐ Las series y repeticiones sugeridas son prudentes para personas sin experiencia.
- ☐ El aviso de seguridad («si sientes dolor, para y consulta con tu médico») es suficiente.  ☐ Debe añadir: ____________________________
- ☐ Los ejercicios con barra y de nivel avanzado deben llevar una advertencia adicional (por ejemplo, supervisión o progresión).
- Comentario: ______________________________________________

---

## Firma del profesional

Con mi firma declaro que revisé las secciones marcadas arriba, dentro de mi especialidad.

Secciones que revisé: ☐ 1 Macros y calorías  ☐ 2 Suplementos  ☐ 3 Ejercicio

Nombre: ______________________  Profesión: ______________________  N.º de licencia: ______________  Fecha: ____________

Firma: ______________________

---

## Sobre este documento

- Todas las cifras de código salen de leer los archivos de la app el 25 de noviembre de 2026; las líneas pueden moverse si el código cambia después.
- Se contó el número de suplementos, entradas de fabricante y entradas sin cantidad con un recuento automático de los archivos `batch-*.json`.
- La verificación de la cita de las guías se hizo contra el documento oficial publicado en `realfood.gov`.
- Este documento no contiene nombres de clientes ni datos personales.
