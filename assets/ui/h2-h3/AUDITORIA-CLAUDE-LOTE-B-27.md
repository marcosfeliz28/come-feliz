# Auditoría de Claude · Lote B (27 nov 2026)

**Alcance y límites.** Esto es una **revisión de archivos**: PNG abiertos con Read, comparados con el código y los catálogos del repositorio. **No se probó la app ni se usó un teléfono**; no hay prueba de teclado, lector de pantalla, texto ampliado ni cámara real. No se cambió `src/`, no se integró nada y no se hizo commit.

**Qué se abrió.**
- Hoy H2 V2: 5 PNG a 390 y 6 controles a 320 de los 24.
- Registrar V2 y V2b: 10 PNG a 390 y 6 controles a 320.
- Fichas: 5 PNG a 390 y 3 controles a 320.
- Suplementos: 16 de los 20 PNG. No se abrieron `vitamin-d-dark-390`, `whey-protein-light-390`, `shatavari-dark-390` ni `b-complex-dark-390`. Su texto sale del mismo código y del mismo catálogo que sus pares claro/oscuro, pero no los vi.

**Referencias.** `aprobados/01-hoy-claro.png`, `29-navegacion-v2-claro.png` y `APROBACION-TIPO-NAV-V2.md`. Código: `src/app/(tabs)/index.tsx`, `src/app/(tabs)/log.tsx`, `src/components/hoyEditorial.tsx`, `scan.tsx`, `voice.tsx`, `food.tsx`, `supplement.tsx`, `src/i18n/es.ts`, `src/data/foods-latam.ts`, `src/data/supplements/*.json`.

**Resultado global.**

| Set | PASS | REVISAR |
| --- | ---: | ---: |
| 1. Hoy H2 V2 | 1 | 3 |
| 2a. Registrar V2 | 3 | 2 |
| 2b. Registrar V2b | 4 | 1 |
| 3. Fichas V2 | 1 | 4 |
| 4. Suplementos Sesión 2 | 4 | 1 |
| **Total** | **13** | **11** |

**Transversal (todos los sets).**
- **Tab bar.** La barra V2 coincide con la aprobada (`29-navegacion-v2`): cinco pestañas, Registrar elevado, activa en terracota con subrayado. A 320 las etiquetas «Progreso» y «Ajustes» quedan justas (`letter-spacing` -0.07em en `.compact`). Sin recorte.
- **Dirección editorial.** Sobria y premium, coherente con los aprobados: Source Serif 4 y IBM Plex Sans, paleta verde profundo y terracota.
- **Legibilidad.** El texto esencial es de 16 px o más y no vi recortes a 320, salvo los dos hallazgos de abajo (H2-07/08 a 390 y la ficha de error a 320).
- **Marca.** Sin «garantizado», sin promesas de pérdida de peso y sin marcas en el texto visible. Marcos no aparece como médico ni nutricionista. Los PNG no citan al nutricionista; el aviso corto no contradice su revisión.

---

## 1. Hoy H2 V2 · estados vacío, carga y error

| ID | Veredicto | Hallazgo concreto | Ruta / clave |
| --- | --- | --- | --- |
| H2-01/02 · Día vacío | **PASS** | Estado honesto. «Sin movimiento registrado» y «Series de Entrenar; no cuenta pasos» coinciden con `editorial.movementNoneLong` y `movementInfoText`. La foto del Malecón es el original aprobado y «Foto ilustrativa» sobre el plato es correcto. El 2,000 ml por defecto coincide con `goals?.waterMl ?? 2000`. Dos notas. (1) La tarjeta Agua en claro muestra un lápiz, pero el código claro muestra el vaso (`WATER_GLASS`) y edita tocando la cifra. (2) «Tu día en detalle» lleva el texto «Las cifras se actualizan cuando registras…», que no existe en i18n. En la app esa sección contiene el resumen del día. Además, la etiqueta rosa «MOVIMIENTO EN TU DÍA» sobre el cielo gris del héroe tiene contraste justo en claro. | `index.tsx` (`WaterCard`, `MovementCard`); `hoyEditorial.tsx`; `editorial.detailTitle` |
| H2-03/04 · Carga | **REVISAR** | El esqueleto de Agua y Movimiento y los textos «Verificando…» son propuesta, no comportamiento. El código solo sustituye el resumen por un bloque gris de 380 px (`accessibilityLabel` «Cargando») y pinta Agua y Movimiento de inmediato con 0. El título «Cargando tu día» no existe. «Añadir comida →» sigue activo mientras dice «Verificando comidas registradas». El MD lo reconoce como propuesta. | `index.tsx` líneas 105-130 y 328-340; `common.loading` |
| H2-05/06 · Error al actualizar | **REVISAR** | Copy distinto del real. La app usa `diary.loadError`: «No pudimos abrir tu diario de este día. No se cambió nada.» con botón «Reintentar». La maqueta dice «No pudimos actualizar… Reintentar lectura» y cambia el H1 «Hoy» por «Tu día, última lectura», que no existe en el código. El contrato (`ErrorNote` + `reload`, conserva lo cargado) sí coincide. «Últimos datos cargados: sin registros» solo es cierto tras una lectura previa correcta, como dice el MD. Para integrar: alinear el copy con `diary.loadError` o pedir el cambio de i18n, y no tocar el H1. | `index.tsx` líneas 121-130 y 460; `es.ts:352` |
| H2-07/08 · Agua sin meta | **REVISAR** | **Defecto de maqueta a 390, claro y oscuro.** La tarjeta Movimiento desborda la rejilla: borde derecho en x=765 de 780 frente a 744 del héroe y las demás tarjetas, de modo que el margen derecho queda en ~7 px frente a 18 px del izquierdo. Causa: `.water-value{white-space:nowrap}` fuerza el mínimo de la columna `1fr 1fr` en `.twocol`. El estado en sí coincide con `hasGoal=false` del código (cifra en ml sin «/ meta» y sin escala). La frase «Puedes registrar agua sin fijar una meta.» es copy nuevo. A 320 apila bien. | `hoy-estados-v2.css` `.twocol` / `.water-value`; `hoyEditorial.tsx:92,153,198`; `editorial.waterA11yNoGoal` |

**Principales hallazgos de Hoy.**
1. Desborde derecho de la rejilla en H2-07/08 a 390.
2. Carga y error describen textos y comportamientos que no están en el código: título, esqueleto y copy de error. Hay que implementarlos o alinear la maqueta.
3. En claro, el lápiz de Agua contradice el diseño aprobado, que usa el vaso. Hay que decidir cuál manda.

---

## 2a. Registrar V2 · diario, escáner, voz y permisos

| ID | Veredicto | Hallazgo concreto | Ruta / clave |
| --- | --- | --- | --- |
| R2-diary · Diario con registro | **REVISAR** | (1) Sustituye el campo de búsqueda en línea del código (`/add` con `q`) por un botón «Buscar alimento». (2) Pierde el tercer modo, «Añadir manualmente» (`/custom-food`): solo quedan Buscar, Escanear y «Texto o voz». (3) Las tarjetas «Almuerzo registrado 263 kcal / Alimentos 1» y los kcal por fila no existen. Hoy la fila solo muestra los nombres (`summary`). El MD lo reconoce como composición de ejemplo. (4) El plato completo con arroz y aguacate junto a «263 kcal» de una presa podría confundir. Mitigado con «Foto editorial ilustrativa» sobre la foto y la nota inferior «no representa la porción registrada», que queda lejos de la foto a 320. Las cuatro comidas, incluida Merienda, y las rutas `/meal` y `/add` coinciden. | `log.tsx` (`search`, `rows`, `mealRows`); `editorial.manualRow` |
| R2-empty · Diario vacío | **PASS** (condicionado) | Copy honesto: «Revisa la cantidad antes de guardarla». «Escanear código» y «Escribir o dictar» llevan a `/scan` y `/voice`. Condición ya señalada por ChatGPT: `log.tsx` hace `setEntries([])` si falla la lectura, así que el vacío puede ser un error. Hay que implementar el estado de lectura antes de instalar. Falta «Añadir manualmente». La frase «Tu diario está vacío después de la lectura de hoy» es torpe. | `log.tsx` línea 49 |
| R2-scanner · Escáner | **PASS** | No simula una imagen de cámara ni un código. EAN-13, EAN-8, UPC-A y UPC-E coinciden con `barcodeTypes`. «Escanear no guarda automáticamente» es cierto: `router.replace('/food')`. «Buscar alimento por nombre» es propuesta (en web existe la salida a `/add`). Nota: el código real es cámara a pantalla completa con marco de 80 % × 160 px, no esta composición con tarjetas, algo normal en una referencia sin cámara. | `scan.tsx` |
| R2-permission · Permiso | **PASS** | «Permitir cámara» coincide con `scan.grant` cuando `canAskAgain`. «Se usa mientras abres el escáner» es veraz. «Buscar alimento» es propuesta. El título «Permiso de cámara» difiere de «Necesitamos la cámara», por copy. | `scan.tsx` (`permission.canAskAgain`) |
| R2-voice · Texto y voz | **REVISAR** | Omite lo que dice el código sobre el dictado: el teclado puede usar servidores de Apple o Google según el teléfono (`voice.dictationHint`). La maqueta solo dice «La app no graba audio», cierto pero incompleto en privacidad. Tampoco dice «sin IA ni gastar fotos». El botón «Revisar alimentos» sustituye a «Entender», lo cual es copy. Hay que añadir el aviso del teclado antes de integrar. | `voice.tsx`; `es.ts:491-497` |

**Principales hallazgos de Registrar V2.**
1. Voz: falta el aviso de que el dictado del teclado puede salir a servidores de Apple o Google.
2. Diario y vacío: se pierde la búsqueda en línea y «Añadir manualmente», y el resumen kcal es inventado.
3. El estado vacío solo es honesto si se separa del error de lectura, que hoy se reduce a `[]`.

## 2b. Registrar V2b · estados adicionales

| ID | Veredicto | Hallazgo concreto | Ruta / clave |
| --- | --- | --- | --- |
| R2b-read_error · Error de lectura | **PASS** (condicionado) | Copy honesto: «No sabemos aún si el día está vacío». Requiere un estado de error separado en `/log` (hoy `[]`). A diferencia de Hoy, que mantiene el contenido y añade `ErrorNote`, esta vista oculta buscar y escanear mientras falla la lectura. Es decisión de diseño, no un error. | `log.tsx:49` |
| R2b-blocked · Permiso bloqueado | **PASS** | «Abrir ajustes» coincide con `Linking.openSettings()` cuando `canAskAgain` es falso. «Buscar alimento» sigue siendo propuesta. | `scan.tsx`; `scan.openSettings` |
| R2b-scan_search · Buscando código | **PASS** (con notas) | Estado real (`searching`). En el código es una tarjeta con spinner sobre la cámara y luego navega a `/food`. La maqueta usa pantalla completa con icono de lupa estático, sin indicador de actividad, y «Cuando aparezca un resultado…» sugiere una pantalla de resultado que no existe. La tarjeta «Sin registro todavía» es veraz. | `scan.tsx` (`searching`) |
| R2b-scan_notfound · Sin coincidencia | **PASS** (con notas) | Coincide con `notFound`. Omite el código leído, que el código sí muestra y el MD dice que se mostrará. «Crear alimento» y «Escanear de nuevo» difieren de «Crear este alimento» y «Escanear otro», por copy. Falta el estado `error` con Reintentar (reconocido en el MD). El código real también dice que el producto «no está en Open Food Facts»; la maqueta no. | `scan.tsx`; `scan.createWithBarcode` |
| R2b-voice_review · Revisión antes de guardar | **REVISAR** | Una sola fila fija (Pollo al horno, 1 presa sin hueso, 110 g, Almuerzo) con un solo «Guardar alimento». El código real ofrece: varios ítems con casillas, deslizador `PortionControl`, insignia «Revisa» de baja coincidencia, aviso «Porción supuesta… Ajústala», elección de preparación (arroz junto o aparte), alternativas, «Añadir N al diario» y la nota «estimaciones… porciones típicas dominicanas». Esos estados no están diseñados. La nota «Confirma la cantidad» es buena. Los 110 g y 263 kcal coinciden con el catálogo. | `voice.tsx` (`Row`, `choices`, `assumed`); `voice.assumed`, `voice.check` |

**Principales hallazgos de Registrar V2b.**
1. La revisión de voz es solo el caso feliz de un ítem. Faltan baja confianza, porción supuesta, preparación ambigua y varios ítems.
2. Los estados de `/scan` son tarjetas sobre la cámara en el código. Hay que decidir si se mantiene la pantalla completa.
3. R2b-read_error depende de separar el error de `[]`; si no, el estado nunca se mostrará.

---

## 3. Fichas de alimentos V2

Cifras recalculadas desde `src/data/foods-latam.ts` (`per100g` × gramos). **Las cuatro coinciden con la maqueta.**

| ID | per100g (kcal, P, C, G) | Porción | Calculado | Maqueta |
| --- | --- | --- | --- | --- |
| `do-pollo-horno` | 239 · 27,3 · 0 · 13,6 | 110 g | 263 · 30,0 · 0,0 · 15,0 | 263 · 30,0 · 0,0 · 15,0 |
| `b-mantequilla` | 717 · 0,9 · 0,1 · 81,1 | 5 g | 36 · 0,0 · 0,0 · 4,1 | 36 · 0,0 · 0,0 · 4,1 |
| `b-mayonesa` | 680 · 1 · 0,6 · 74,8 | 14 g | 95 · 0,1 · 0,1 · 10,5 | 95 · 0,1 · 0,1 · 10,5 |
| `b-queso-amarillo` | 371 · 18,1 · 3,7 · 31,8 | 21 g | 78 · 3,8 · 0,8 · 6,7 | 78 · 3,8 · 0,8 · 6,7 |

| ID | Veredicto | Hallazgo concreto | Ruta / clave |
| --- | --- | --- | --- |
| F2-pollo · `do-pollo-horno` | **PASS** | Cifras correctas. La foto es `assets/food-photos/webp/do-pollo-horno.webp`; el SHA-256 coincide con el del MD (`d7bd75a8…1511`). La foto muestra muslo y contramuslo con hueso. La nota «dos presas con hueso; esta porción es una presa sin hueso de 110 g» es honesta y evita engañar sobre la porción. No sin reparos: ver el hallazgo común de abajo (falta «Ver fuente» y la línea de sodio). | `food.tsx`; `foods-latam.ts:203` |
| F2-mantequilla · `b-mantequilla` | **REVISAR** | Cifras correctas. El símbolo de reemplazo (una barra con tapa) se lee como pan o sombrero, no como mantequilla. Para una ficha premium, eso queda por debajo del nivel de las fotos aprobadas. Sin foto es honesto («Foto no disponible»). | `foods-latam.ts:1231`; `foodPhotoIds.ts` |
| F2-mayonesa · `b-mayonesa` | **REVISAR** | Cifras correctas. El símbolo es una nube o un copo, ambiguo y poco serio. Misma crítica que la mantequilla. | `foods-latam.ts:1249` |
| F2-queso · `b-queso-amarillo` | **REVISAR** | Cifras correctas. El símbolo de rectángulos apilados es genérico. Falta la línea de sodio: el catálogo da 1 671 mg/100 g, unos 351 mg por lonja, dato relevante que el código sí muestra y la maqueta omite. | `foods-latam.ts:1220`; `food.tsx:467-473` |
| F2-error · No encontrado | **REVISAR** | **A 320 la tarjeta del icono se recorta** (captura `ficha-v2-error-dark-320`): el icono toca el borde superior y el texto queda pegado al inferior, es decir, sin padding. A 390 está bien. Copy distinto del real: `food.notFound` = «Este alimento ya no está disponible.». «Volver a buscar» es propuesta. No muestra porciones ni macros supuestos, lo cual es correcto. | `food.tsx:151`; `es.ts:431` |

**Hallazgo común de las fichas.**
- La maqueta no incluye «Ver fuente» (el panel de procedencia USDA que el código ofrece), ni la línea de fibra, azúcar y sodio, ni el selector de comida ni el campo de gramos, ni el estado `food.incomplete`. Eso rebaja la trazabilidad frente al código actual.
- El selector usa una «v» como flecha, de aspecto tosco.
- «Añadir a merienda» es un valor de ejemplo.

**Principales hallazgos de Fichas.**
1. Se pierden «Ver fuente» y los micronutrientes (sodio), ambos presentes en `food.tsx`.
2. Los símbolos de reemplazo (mantequilla, mayonesa, queso) son ambiguos y no están al nivel editorial.
3. La ficha de error se recorta a 320.

---

## 4. Suplementos · anexo de Sesión 2

Fuente: `…/revision-editorial-2026-11-26/sesion-2-anexo-suplementos/` (`ENTREGA.md`, `qa/CONTRASTE-DE-FUENTES-Y-LIMITES.md`, 20 PNG en `renders/`). Todo el texto sale del catálogo `src/data/supplements/*.json`; las dosis, fuentes y niveles de evidencia coinciden con el catálogo y con `es.ts` (`doseKind`, `evidence`, `doseNote`).

| ID | Veredicto | Hallazgo concreto | Ruta / clave |
| --- | --- | --- | --- |
| `vitamin-d` | **PASS** | Dosis literal: 600 UI (15 mcg) de 19 a 70 años y 800 UI (20 mcg) después, con fuente MedlinePlus y rótulo «Referencia oficial para adultos». Evidencia moderada tal cual el catálogo. «Consulta con tu médico» en la cabecera y en la nota de dosis. Sin promesas. En «Cómo se toma» aparece la etiqueta del fabricante como fuente adicional. | `batch-*.json` `vitamin-d`; `supplements.doseKind.reference` |
| `whey-protein` | **REVISAR** (contenido, no visual) | Fiel al catálogo: «hasta 30 g al día por hasta 6 meses», rotulado «Cantidades usadas en estudios». El diseño no inventa nada. Hallazgo ya anotado por ChatGPT y confirmado por mí: la precaución del catálogo es más débil que la fuente. MedlinePlus aconseja evitar el uso en embarazo y lactancia, y el catálogo solo dice «consulta con tu médico». Corresponde al nutricionista decidir el texto antes de publicar. «Apoyar la masa muscular» queda acotado por la nota de evidencia. | `whey-protein` en el catálogo; `COMPARACION` en `qa/CONTRASTE…` |
| `shatavari` | **PASS** | Rótulo «Según la etiqueta del fabricante»: 2 cápsulas dos veces al día (1000 mg de raíz por 2 cápsulas), fuente NIH/DSLD (PDF 243652) como «Etiqueta del fabricante · PDF». Insignia «Información del fabricante, sin revisión oficial» y evidencia insuficiente. Tres veces «consulta con tu médico». «Raíz en polvo» correcto, sin «rizoma». Sin marca visible. | `shatavari`; `supplements.manufacturerBadge` |
| `b-complex` | **PASS** | `dose.kind:none` bien tratado: «La fuente citada no indica una cantidad para adultos», sin convertirlo en 0 ni en conclusión. Evidencia limitada. «Consulta con tu médico» presente. «Buscar más energía» aparece en usos, pero la nota de evidencia aclara que MedlinePlus no lo respalda. Tensión menor del catálogo: «no pases de la cantidad diaria recomendada» sin que la fuente dé una cantidad. | `b-complex` |
| `phytoceramides` | **PASS** | Sin `dose`: no se inventa sección ni cantidad. Evidencia limitada, «No hay página oficial» y fuentes PMC y PubMed sin atribuirlas a NIH. «Consulta con tu médico» y precaución de alergia al trigo. «Apoyo para la piel» es una afirmación suave del propio catálogo, calificada en la evidencia. | `phytoceramides` |

**Notas comunes del anexo.**
- **Textos nuevos.** Hay copy que no existe en `es.ts`: «El nivel es una clasificación del catálogo, no una recomendación de uso», «Términos de búsqueda:» (el código usa «También se llama:»), «Sin fotografía individual» y la cabecera «Información general. Consulta con tu médico.» (el código usa `noticeShort`). Son mejoras posibles, pero no se integran sin tocar i18n.
- **Foto.** Estas vistas no muestran la foto de categoría (`supplementPhoto`) que el código sí pinta. Es decisión de diseño, honesta.
- **Fuentes comerciales.** Algunos enlaces de «Etiqueta del fabricante» apuntan a un dominio comercial en los datos (Vitamina D y Whey). El texto visible solo dice «Etiqueta del fabricante», sin marca.
- **Aviso completo.** El aviso con «Marcos es coach… no médico ni nutricionista» queda plegado bajo el «+» y no se vio expandido.
- **Revisión profesional.** `reviewed:false` y la insignia «sin revisión oficial» describen la procedencia del dato; no niegan al nutricionista confirmado. La corrección de «rizoma» está documentada.
- **Límite.** Esto no es validación clínica.

**Principales hallazgos de Suplementos.**
1. Whey: precaución de embarazo y lactancia más débil que su fuente. Debe verla el nutricionista.
2. Copy nuevo fuera de i18n y foto de categoría omitida: decidir antes de integrar.
3. Cuatro PNG sin abrir en esta pasada (listados arriba).

---

## Principales problemas del lote (los tres más importantes)

1. **Defecto de maqueta.** H2-07/08 desborda a 390 (la tarjeta Movimiento invade el margen), y la ficha de error se recorta a 320.
2. **Estados que el código no puede mostrar todavía, o que cambian el copy real.** Carga de Hoy, error de Hoy, vacío y error del diario (hoy `[]`) y la revisión de voz con un solo ítem. Hay que implementar el estado o alinear la maqueta con `diary.loadError` y con los estados reales de voz.
3. **Pérdidas frente al código actual.** Aviso de privacidad del dictado (Apple o Google), «Ver fuente» y sodio en las fichas, búsqueda en línea y «Añadir manualmente» en el diario. Además, la precaución de Whey en el catálogo es más débil que su fuente.

*Revisión de archivos hecha el 27 nov 2026. Sin pruebas en la app ni en teléfono.*
