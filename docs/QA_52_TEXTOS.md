# QA 52 · Agente I: textos ES/EN (candidata-19)

Código: `C:\Users\marco\cf-noche\cand19` (solo lectura). Scripts: `C:\Users\marco\cf-noche\e52\I\` (`extract.js`, `compare.js`, `lang.js`, `data_parity.js`, `evid.js`).
Método: árbol AST de TypeScript para sacar cada clave con su línea; comparación ES/EN; heurísticas de idioma y ortografía con revisión a mano; el filtro de la propia app (`src/lib/supplementWording.ts`) más un patrón extra para frases de «evidencia».

## Resumen

- **Diccionarios:** `es.ts` y `en.ts` tienen 3624 líneas, 3353 textos, 251 objetos y 27 arrays cada uno.
- **Claves que faltan:** 0 en ES y 0 en EN. **Arrays de distinta longitud:** 0. **Tipos distintos:** 0. **Plurales incompletos** (`_one` sin `_other`): 0.
- **Placeholders `{{x}}` distintos entre ES y EN:** 0.
- **Otros textos:** suplementos (13 lotes): 5400 pares es/en, 0 fallos. Plantillas de plan: 6 pares `.es/.en` con la misma estructura. `coachTips.ts`: 201 ES y 201 EN.
- **Inglés dentro del español:** 0 casos reales. Solo hay anglicismos aceptados (app, coach, chat, fitness, cardio, reps, snack, email) y nombres propios.
- **Español dentro del inglés:** 0 casos reales. Solo hay nombres propios (Génesis, chicharrón, mangú, mofongo, tostones, sancocho, flan).
- **Ortografía ES:** 0 faltas. No hay «tambien», «despues», «dia» ni «mas» sin tilde. Los signos ¿? y ¡! están todos cerrados.
- **Ortografía EN:** 0 faltas, pero hay 4 incoherencias de estilo: inglés británico y americano mezclados (3), y apóstrofos rectos y curvos mezclados (11 líneas).
- **Frases prohibidas en textos visibles:**
  - «garantizado/guaranteed»: 0. «cura/cure»: 0 (solo «Cured meats», que es comida).
  - «médico/doctor»: 34 líneas en ES y 35 en EN. Todas son correctas: avisos o «habla con tu médico». **Ningún texto presenta a Marcos ni a Génesis como médicos.**
  - «nutricionista/nutritionist/dietitian»: 8 líneas en ES y 8 en EN. Todas son negaciones correctas.
  - «no hay evidencia / sin evidencia / no evidence»: 0 en los diccionarios. 0 en los campos visibles de suplementos según el filtro de la app.
- **Lo más grave (nada bloquea):**
  1. Hay 6 fichas de suplementos con frases visibles de «resultados inconsistentes / incierto / los estudios no coinciden». El filtro de la app las deja pasar, pero van contra el espíritu de la orden de Marcos.
  2. En EN, «dietitian» (6) y «nutritionist» (2) se mezclan. En ES siempre es «nutricionista».
  3. 15 notas ocultas de suplementos dicen «no confirma», «evidence is sparse», etc. Hoy no se ven en pantalla.

## 1. Claves y arrays

| Comprobación | ES | EN | Resultado |
|---|---|---|---|
| Textos | 3353 | 3353 | iguales |
| Objetos / arrays | 251 / 27 | 251 / 27 | iguales |
| Claves que faltan | 0 | 0 | OK |
| Arrays de distinta longitud | — | — | 0 |
| Plurales `_one/_other` | completos | completos | OK |
| Suplementos `{es,en}` (13 lotes) | 5400 pares | | 0 vacíos o con distinta longitud |
| `planTemplates/*.es.json` frente a `*.en.json` | 6 | 6 | misma estructura |
| `own-exercises.json` (88 fichas) | `seguridad` | falta `seguridad_en` en 60 | Bajo: ningún código lee ese campo, así que no se ve |

## 2. Mezcla de idiomas

No hay frases en el idioma equivocado. Los 46 textos iguales en ES y EN son nombres, unidades o marcas: kcal, Macros, Coach, Plus, Cardio, Open Food Facts, USDA, Marcos, `{{n}} min`, etc.

| Archivo:línea | Texto | Clasificación |
|---|---|---|
| en.ts 1686-1694 (`foodPhoto.shows.*`) | «tostones», «sancocho», «flan», «mangú (mashed green plantains)» | Nombre de plato, aceptable |
| en.ts 451, 915, 996, 1045, 2372, 2410, 2443, 3101, 3133, 3175 | «Génesis» | Nombre propio |
| es.ts 1984 | «Dulce, postre o snack» | Anglicismo leve; se podría cambiar por «merienda» |
| es.ts 3246 | «email» | Anglicismo aceptado |
| `src/app/(tabs)/plans.tsx:62` | `'This section is not active yet.' : 'Esta sección aún no está activa.'` | Texto suelto fuera del i18n. Funciona, pero no está en el diccionario |
| `src/lib/serviceCatalog.ts:161-197`, `src/lib/planTemplates.ts:107-117` | «Plan Glúteos · 2 meses», «Versión completa»… | Solo en español a propósito: lo dice el código («la Central es solo en español») |

## 3. Ortografía y estilo

### Español
| Línea | Texto | Problema |
|---|---|---|
| — | Pares con y sin tilde (esta/está, si/sí, tu/tú, que/qué, como/cómo, cuanto/cuánto, termine/terminé, limite/límite, tomo/tomó) | Revisados a mano: todos correctos según el contexto |
| 2408 | «son **Coaches** de fitness y de transformación» | Usa mayúscula; en 2370, 3099, 3131, 3173 y 3212 va «coaches». Unificar |
| 1354-1355 | «¡Hola {{coach}}! » | Espacio al final; parece puesto a propósito para concatenar |

### Inglés
| Línea en.ts | Texto | Problema |
|---|---|---|
| 604 | «flavours» | Británico. El resto del archivo usa americano (color, fiber, favorite) |
| 2500 | «catalogue» | Británico; en otras 3 líneas va «catalog» |
| 2700 | «cancelling» | Británico; en americano es «canceling» |
| 200, 276, 313, 323, 327, 337, 339, 352, 726, 2036, 2397 | «today's», «haven't»… | Apóstrofo recto `'`; en otras 273 líneas va curvo `’` |
| 1611 | «Open Government Licence» | Correcto: es el nombre propio de la licencia |
| 576, 2372, 2410, 3175, 3233, 3325 frente a 3101, 3133 | «dietitian(s)» frente a «nutritionists» | Término distinto para el mismo concepto. En ES siempre va «nutricionista» |

## 4. Placeholders

| Comprobación | Resultado |
|---|---|
| `{{x}}` con distinto nombre o número entre ES y EN | 0 |
| Llaves rotas (`{x}`, `{{x}`) | 0 |

## 5. Frases prohibidas

### 5a. «garantizado / guaranteed», «cura / cure»
| Dónde | Texto | Clasificación |
|---|---|---|
| es.ts / en.ts | — | 0 apariciones |
| Datos de suplementos | — | 0 apariciones |
| `src/data/coachTips.ts:28` (en) | «Cured meats (salami, sausages)…» | Falso positivo: habla de embutidos |
| `src/lib/supplements.ts:279`, `planPdf.ts:8`, `guideTips.ts:10`, `photoCompress.ts:4`, `supplementCatalog.ts:76` | Regex de bloqueo o comentarios | No es texto visible |

### 5b. «médico / doctor / physician»: todas las apariciones visibles

**ES (es.ts):**
| Línea | Clave | Clasificación |
|---|---|---|
| 39, 81, 1957 | whatIsNote, resultNotice, light.disclaimer | Correcta: «no un consejo médico» |
| 529, 1836 | highProteinNote, fasting | Correcta: «habla antes con tu médico» |
| 574 | macros.disclaimer | Correcta: «no sustituye la orientación de un médico o nutricionista» |
| 2370 | supplements.notice | Correcta: «son coaches… no médicos ni nutricionistas. Habla con tu médico» |
| 2371, 2372 | noticeMore/LessA11y | Correcta: «aviso médico» |
| 2403, 2427, 2461, 2469, 2472, 2507, 2510, 2514, 2515 | supplements.* | Correcta: «pregunta / consulta con tu médico» |
| 2408 | coachLine | Correcta: «no médicos ni nutricionistas» (ver la mayúscula en «Coaches») |
| 2436 | mine.share | Correcta: «Compartir con tu médico» |
| 3099, 3131, 3173 | intake.notMedical, confirmation, coachS2.roleNote | Correcta: «no médicos ni nutricionistas» |
| 3231, 3243, 3277, 3289, 3301, 3310, 3323 | plans.product.* / eligibility | Correcta: «no sustituye a tu médico», «No es atención médica» |
| 3324 | consentPlan | Correcta: «el plan lo arma un coach, no un médico» |
| 3351, 3353 | not eligible / review | Correcta: «Habla con tu médico» |
| 3503 | plans.library.note | Correcta: «No son consejo médico» |

Total ES: 34 líneas correctas y 0 que presenten a alguien como médico.

**EN (en.ts):**
| Línea | Clasificación |
|---|---|
| 41, 83, 1959, 3505 | Correcta: «not medical advice» |
| 531, 1838, 2405, 2429, 2463, 2471, 2474, 2509, 2512, 2516, 2517, 3353, 3355 | Correcta: «talk to / ask your doctor (or pharmacist)» |
| 576, 3233, 3245, 3279, 3291, 3303, 3312, 3325 | Correcta: «not a substitute / doesn’t replace your doctor», «isn’t medical care» |
| 2372, 2410, 3101, 3133, 3175 | Correcta: «coaches, not doctors or dietitians/nutritionists» |
| 2373, 2374 | Correcta: «full medical notice» |
| 2438 | Correcta: «Share with your doctor» |
| 3326 | Correcta: «made by a coach, not a doctor» |
| 2372 | «under 18: talk to your pediatrician» | Correcta |

Total EN: 35 líneas correctas y 0 que presenten a alguien como doctor.

**Otros archivos:**
| Dónde | Apariciones | Clasificación |
|---|---|---|
| `src/data/supplements/batch-*.json` | 1166 «tu médico», 1168 «your doctor», 33 «un médico», 55 «a doctor», más «supervisión/atención/consejo médico» | Todas correctas: consultar o aviso. Revisadas por patrón; las raras son batch-05:603 «cantidad médica», batch-05:3617 «personal médico», batch-11:376 «qualified doctor» y batch-01:2056 «guías médicas» |
| `src/data/own-exercises.json` (60 líneas, p. ej. 41, 82…2460) | «Si sientes dolor, para y consulta con tu médico.» | Correcta; además, el campo no se muestra |
| `src/data/coachTips.ts:203` | «consulta a tu médico si tienes alguna condición» | Correcta |
| `src/lib/planPdf.ts:71, 73, 96` | «Coaches de fitness y de transformación… no médicos ni nutricionistas» | Correcta |

### 5c. «nutricionista / nutritionist / dietitian»
| Archivo:línea | Clasificación |
|---|---|
| es.ts 574, 2370, 2408, 3099, 3131, 3173, 3231, 3323 | Correcta: siempre negación o «no sustituye» |
| en.ts 3101, 3133 («nutritionists»); 576, 2372, 2410, 3175, 3233, 3325 («dietitian») | Correcta, pero con término mezclado (ver §3) |

### 5d. «no hay evidencia / sin evidencia / no evidence» y frases parecidas
**Diccionarios:** 0. Las líneas con «evidencia» (es 2368, 2388-2393, 2468-2499, 2526) son etiquetas neutras: «Evidencia fuerte», «Qué dice la evidencia». Los niveles «limitada» e «insuficiente» no tienen texto en el i18n y se ocultan en pantalla. Bien.

**Campos visibles de suplementos que pasan el filtro de la app, pero están en el límite** (conviene suavizarlos):
| Archivo:línea | Ficha | Texto |
|---|---|---|
| batch-01.json:2056 / 2057 | glucosamine (evidenceNote) | «todavía es incierto si ayuda… los estudios son inconsistentes» / «uncertain whether it helps… studies are inconsistent» |
| batch-02.json:1436 / 1437 | cranberry (evidenceNote) | «los resultados no son consistentes» / «findings are inconsistent» |
| batch-10.json:728 | d-mannose (usedFor) | «aunque los estudios no coinciden» |
| batch-11.json:3825 / 3826 | sodium-citrate (evidenceNote) | «el efecto en el rendimiento es inconsistente: un ensayo… no halló mejora» |
| batch-11.json:4157 / 4158 | isomaltulose (evidenceNote) | «el efecto en el rendimiento es inconsistente» |
| batch-11.json:4396 / 4397 | hmb-free-acid (evidenceNote) | «Los resultados entre estudios no coinciden» |

**Notas ocultas que hoy no se ven** (en `evidenceByUse` con nivel limitada o insuficiente; `shownUses` las filtra): batch-02:93-94 (l-arginine), 03:3697 (casein), 04:77-78 (citrulline), 04:1867-1868 (hmb), 08:456 (creatine-hcl), 08:681 (citrulline-malate), 08:1124 (maltodextrin), 08:1474-1475 (bcaa), 08:2910 (betaine), 11:2746-2762 (creatine-ethyl-ester), 11:3136-3137 (creatine-citrate), 11:3268 (creatine-malate), 11:3394-3395 (creatine-pyruvate), 11:4454-4455 (hmb-free-acid). Dicen «no confirma», «no respalda», «evidence is sparse / insufficient / mixed». Riesgo bajo: solo se verían si cambia el filtro.

**Avisos de seguridad permitidos a propósito** (`supplementWording.ts`: los campos de seguridad solo pasan el filtro básico): «No se sabe si interactúa con medicamentos» (batch-01:243, 289, 328; 02:1634; 06:1791), «No hay datos de seguridad en humanos» (09:1170; 11:2514, 3484, 3970, 4041, 4500; 12:168), «no hay información suficiente para saber… efectos secundarios» (05:819; 06:783), dosis «no hay suficiente información» (07:1324, 1406; 03:3548). Son mensajes de seguridad, no de eficacia. Se aceptan.

## Lo que no se comprobó
- No hay diccionario ortográfico instalado. La ortografía EN se revisó leyendo a mano las 905 palabras raras, y la ES con listas de tildes y pares acentuados.
- Los textos de suplementos (unas 5400 parejas) se revisaron por patrones, no frase a frase.
- No se ejecutó la app ni sus tests (`npm` no se puede usar en cand19).
