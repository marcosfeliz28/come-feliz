# Auditoría de diseño y UX: Macros y registro de comidas (Come Feliz)

**Alcance:** Macros (Simple/Avanzado), Registrar comida, búsqueda/añadir, ficha de alimento, comida, «Arma tu plato», foto/voz/escáner, crear alimento/receta, comidas guardadas, copiar día, resumen de Hoy, semáforo, «¿Qué como ahora?», fotos de comida, iconos, estados vacíos/error/carga y barra de Deshacer.
**Fuera de alcance:** fórmulas, cálculos y seguridad (otro agente se encarga).
**Build auditado:** `npx expo export --platform web` de HEAD `73403dba`, con el árbol limpio a las 15:17 UTC. A las 15:40 UTC aparecieron en el worktree cambios sin commit que no son míos (otro agente). Ya quitan el subtítulo de Macros y reformatean el ritmo semanal, así que U1 y D3 coinciden en parte con trabajo en curso. Este informe describe el build de las 15:17.
**Método:** Playwright/Chromium y un perfil ficticio («Yokasta»: mujer, 1990, 5'4", 165 lb, actividad ligera, bajar 1.1 lb/semana). Reloj fijado a las 7:30 AM hora de Santo Domingo (y a las 12:30 para el plato). Viewports de 360×800, 390×844 y 1280×800, en claro y oscuro. 50 búsquedas de comida dominicana. Hoja de contacto con los 171 *thumbs* de `assets/food-photos` (`contacto-fotos-comida.png`).
**Capturas:** todas están en esta carpeta. Se nombran `<ancho>-<cla|osc>-<pantalla>.png`, `f<flujo>-*.png` y `busqueda-*.png`, más 6 hojas de contacto `contacto-*.png`. Los scripts reproducibles están en `scripts/`. Los resultados de búsqueda están en `busqueda.json`.

Severidad: **Crítica** (impide o falsea la tarea), **Alta** (fricción o confusión frecuente), **Media**, **Baja**.

---

## 0. Lo que ya funciona bien (conviene conservarlo)

- **Catálogo dominicano real:** 69 platos `do-` con alias útiles. «tres golpes» devuelve salami, queso y huevo; también hay alias como «platano majado». Las porciones son caseras: *cucharón*, *taza*, *ruedas*, *lonjas*, *presa sin hueso*, *tacita*. Esto es un diferenciador fuerte.
- **Consejo de aceite tras los resultados** («La forma de preparar… y el aceite cambian las calorías»). Educa en el punto exacto de la decisión.
- **Deshacer honesto:** borra exactamente lo que se añadió (incluso los 4 alimentos de un plato) y dura 10 s (`UndoBar.tsx`).
- **«Arma tu plato»** con total en vivo y el «Plato Come Feliz» (distribución por grupos) antes de guardar.
- **Datos que faltan se dicen** («No los contamos como cero»). Hay un modo «Ocultar calorías y números» (bueno para quien no quiere ver números).
- Libras y pies por defecto en el onboarding (correcto para RD). El onboarding explica la actividad con ejemplos concretos y el ritmo con presets.
- Áreas táctiles ≥ 44 px casi en todas partes (las excepciones están en §6). No hay scroll horizontal en ningún viewport.

---

## 1. Audiovisual e imágenes

| # | Pantalla | Evidencia | Sev. | Hallazgo | Propuesta |
|---|---|---|---|---|---|
| A1 | Búsqueda, ficha, Hoy | `foodPhotoMatch.ts`; `zoom-miniaturas-busqueda.png`; `busqueda-queso.png`; `f2-01-resultados-mangu.png` | Media | 37 de los 187 alimentos locales no tienen foto con su id. Casi todos se resuelven bien con las 21 fotos «por tipo» (`exact`: mangú → *viveres*, huevo frito, arroz, habichuelas rojas, pollo guisado, sancocho → *sopa*, tostones, pan, café). Los problemas visibles son puntuales: **(a)** la miniatura de **Mangú** (foto *viveres*, recortada a 56 px) parece pasta con cebolla. **(b)** **Queso de freír frito** muestra la foto de grupo *lácteos* (vaso de leche y queso blanco crudo); también la usan queso blanco y la leche. **(c)** Los resultados USDA heredan una foto de categoría que no corresponde: «Plátano verde hervido · USDA» muestra un guiso (*sopa*). | Foto propia para mangú (encuadre cerrado) y queso frito, que son iconos del desayuno. En las filas USDA, icono neutro por grupo en vez de la foto de otro plato. |
| A2 | Catálogo de fotos | `contacto-fotos-comida.png` | Media | Algunas fotos generadas por IA no representan el plato. **Concón** se ve como trozos fritos. **Plátano maduro hervido** es un guineo crudo entero. **Plátano verde hervido** y **guineítos** parecen pepinillos. **Dulce de leche cortada** parece sopa. **Locrio de pollo** y **locrio de salami** se ven iguales. | Revisarlas con alguien de RD (Marcos). Rehacer las 6–8 más confusas. Añadir una etiqueta de QA visual por foto. |
| A3 | Listas de resultados y catálogo | `contacto-fotos-comida.png`, `busqueda-habichuela.png` | Media | **Dos estilos fotográficos conviven.** Los platos `do-`/`la-`/`dr-` van cenitales en plato blanco sobre madera. Los básicos y frutas `b-`/`fr-` van en ángulo de 3/4 con pared verde oscuro y arco terracota. En una misma lista se alternan. Además, en la serie cenital, a 56 px casi no se distinguen entre sí (habichuelas y moros parecen el mismo círculo marrón). | Unificar fondo y ángulo (o al menos el fondo) en la próxima tanda. En miniaturas, recortar más cerca (zoom ×1,4). |
| A4 | Registrar, añadir, Hoy | `contacto-claro-oscuro.png` | Media | Conviven tres lenguajes visuales: foto realista (comidas), objetos 3D de arcilla (escáner, cámara, micrófono, libreta, lupa, platos vacíos) e iconos de línea Ionicons (nav de Macros, chevrons). En Macros Avanzado el icono es el carácter de texto «◇». | Fijar una regla: foto = comida, objeto 3D = acción de registrar, línea = navegación y controles. Sustituir «◇» por un icono real (candado o estrella). |
| A5 | Registrar (claro) | `390-cla-registrar.png`, `360-cla-registrar.png` | **Alta** | Una foto hero de 220 px (arroz con habichuelas y pollo) ocupa el primer cuarto de pantalla, **antes** del buscador. Es decorativa y empuja la acción principal hacia abajo. A 360 px, «Añadir manualmente» queda bajo la barra. | Subir la búsqueda al primer bloque, como ya hace la versión oscura. Reducir la foto a 120 px o quitarla. |
| A6 | Hoy | `f2-04-hoy-tras-desayuno.png` | Baja | Hay cuatro fotos grandes (cabecera, movimiento, «Comida», «Ideas de aquí») en un scroll de 3.2–3.7 mil px. Visualmente es agradable, pero diluye lo importante. | Solo una foto (la de la cabecera). El resto, como tarjetas compactas. |
| A7 | Audio/vídeo | Voz: `390-cla-voz.png` | Baja | Para comida no hay ningún contenido audiovisual del coach: ni micro-vídeos, ni audio de Marcos, ni sonido de confirmación. En web, la voz cae a un campo de texto (correcto). | Ver §8: cápsulas de 15–30 s de Marcos sobre porciones dominicanas. Usar una háptica corta en «Agregar» en móvil. |

## 2. Diseño visual y estética

| # | Pantalla | Evidencia | Sev. | Hallazgo | Propuesta |
|---|---|---|---|---|---|
| D1 | Barra de pestañas global | `x-log.png`, `contacto-tamanos.png` (360) | **Alta** | Las etiquetas se cortan: a 390 px salen «Mac…», «Plan…», «C…»; a 360 px, «Ma…», «Ejercici…», «Regis…», «Pla…», «C.». La pestaña «Coach» casi desaparece. | Usar 5 pestañas (mover Planes o Coach a «Más»), etiquetas de una sola palabra corta y fuente de 11–12 px con `adjustsFontSizeToFit`. |
| D2 | Macros, resultado | `f1-02-macros-resultado.png` | **Alta** | «Carbohidrat / os · 23%» se parte a mitad de palabra en las tarjetas de macros a 390 px (y peor a 360). | Poner la etiqueta en una línea propia sin el porcentaje, o usar «Carbos». Evitar `flexBasis 92` en tres columnas en anchos menores de 400. |
| D3 | Macros, formulario | `x-macros.png`, `f1-01-macros-entrada.png` | **Alta** | Los valores precargados salen con decimales de máquina: **«4.0157 in»** y **«164.99396 lb»**. Parece un error y quita confianza. | Redondear al mostrar (pulgadas a 0, libras a 0,5). Guardar la precisión aparte. |
| D4 | Registrar claro vs oscuro | `contacto-claro-oscuro.png` | Media | **Son dos pantallas distintas, no dos temas.** Según los comentarios del código, es una decisión deliberada (dos diseños aprobados por separado), pero conviene revisarla. En claro: foto arriba, tarjeta de búsqueda, filas Escanear/Voz/Manual y las comidas del día solo si hay alguna. En oscuro: búsqueda arriba, botones Escanear/Dictar, foto, comidas y «Añadir alimento». La oscura no tiene «Añadir manualmente» y la clara no tiene «Añadir alimento». | Una sola estructura con colores de tema. Tomar como base la oscura, que pone la acción primero. |
| D5 | Añadir (`/add`) | `f3-01-add-vacio.png`, `1280-cla-add-vacio.png` | Media | Antes de la lista hay 3 *tiles* grandes + «Arma tu plato» + 6 chips + segmentado, unos 560 px de atajos. Al buscar, los tiles siguen ocupando 110 px sobre los resultados. | Al escribir, ocultar también los tiles. Agrupar los chips secundarios (Foto para después, Copiar, Crear, Receta) en «Más formas». |
| D6 | Macros | `f1-01`, `f1-02` | Media | La navegación interna (Estimar / Resultado / Ayuda) queda **al final** del contenido. Debajo de un formulario largo no se ve. Visualmente compite con la barra global (segunda barra inferior). | Mover esa navegación arriba, bajo el segmentado Simple/Avanzado, como tabs. Mejor aún, eliminarla: Resultado aparece al calcular y Ayuda va en un «?». |
| D7 | Escritorio 1280 | `contacto-escritorio.png` | Media | Las columnas tienen anchos distintos según la pantalla (Macros ~460 px, la lista de añadir ~800 px y su cabecera más estrecha). El texto queda pequeño y sobra mucho lienzo vacío. | Ancho máximo común (~720 px) y escala tipográfica +1 nivel en ≥1024. Usar dos columnas en Hoy y en la ficha (foto/nutrición). |
| D8 | Porcentajes | Macros «50%» vs comida «3 %» y «25.3 %» | Baja | El formato es inconsistente: a veces hay espacio antes de %, a veces decimales («45.3 % de tu meta del día»). | Un solo formateador: entero y «50 %» o «50%», siempre igual. |

## 3. Estructura y arquitectura de información

| # | Pantalla | Evidencia | Sev. | Hallazgo | Propuesta |
|---|---|---|---|---|---|
| E1 | Hoy tras registrar | `f2-03-hoy-con-deshacer.png` | **Crítica** | Al tocar «Agregar a Desayuno», la app **salta a Hoy, una pantalla sin barra de pestañas ni flecha atrás** (comprobado: `HOY has tabbar: false`). Para añadir el 2.º alimento del desayuno hay que bajar ~2 pantallas hasta «Tus comidas» → Desayuno → «Añadir a Desayuno». Un desayuno típico (mangú + huevo + queso) obliga a hacer ese recorrido dos veces. | Tras agregar, **quedarse en la búsqueda** con un toast «Mangú añadido · Deshacer · Ver desayuno», o volver a la comida (`/meal`) con su total. Hoy solo al final. |
| E2 | Macros ↔ metas | `f1-02` («Este acceso no guarda perfil, metas ni diario») | **Alta** | Macros calcula 1,410 kcal pero **no ofrece usar ese resultado** como meta. Las metas reales viven en Ajustes → Metas diarias. El usuario no entiende para qué calculó ni dónde cambiar su meta. | Botón «Usar como mi meta diaria» con confirmación y Deshacer. Si se mantiene separado por diseño, decir «Tu meta actual es X; este cálculo es solo para comparar». |
| E3 | Macros Avanzado | `f1-03`, `f1-04` | **Alta** | La pestaña «Avanzado · De pago» está siempre visible, se abre a una pantalla bloqueada y **no se puede comprar** («Compras desactivadas en este parche»). Es un callejón sin salida. | Ocultar Avanzado hasta que exista la compra, o cambiarlo por «Próximamente» con un botón de «Avisarme». |
| E4 | Elegir comida (desayuno/almuerzo…) | `/add` «Añadir a Merienda», `f3-02` | **Alta** | La comida se elige por la hora (`suggestedMeal`). En `/add` el título «Añadir a Meriendas» **no se puede tocar**. Solo se cambia en la ficha de cada alimento. En «Arma tu plato» **no se puede cambiar nunca** («Tu plato de Desayuno»). Quien registra el almuerzo a las 4 PM lo anota como merienda. | Hacer del título un selector («Añadir a ▾ Almuerzo») en `/add` y en el plato. Recordar la última elección durante 2 horas. |
| E5 | Hoy | `f2-04` | Media | La misma información sale tres veces: tarjeta «Comida» (foto + lista), «Nutrición» (Desayuno/Almuerzo/Cena con ✓, **sin Meriendas**) y «Tus comidas» (las 4 filas). Las filas útiles están a ~2.200 px de la parte superior. | Dejar una sola lista de comidas, justo bajo el resumen nutricional. Quitar «Nutrición» o añadir Meriendas. |
| E6 | Registrar comida | `x-log.png` | Media | La pestaña **no muestra el total del día** ni lo que queda. Para ver «te quedan» hay que ir a Hoy, que no es una pestaña: se llega por «Tu día» en Inicio o tras registrar. | Mostrar una mini barra «651 / 1,410 kcal · te quedan 759» arriba en Registrar. Valorar convertir Hoy en pestaña. |
| E7 | Plato | `f3-03-plato-lleno.png`, `plate.tsx` | Media | En el plato no se puede ajustar la porción de un alimento ya añadido, solo quitarlo. Hay que quitarlo y volver a buscarlo. | Tocar la fila → ficha en modo plato con «Guardar cambios». |
| E8 | Edición | `f4-04` | Baja | Cambiar la porción («Guardar cambios») no ofrece Deshacer, a diferencia de añadir (confirmado en `food.tsx`: `setUndo` solo en la rama de añadir). | Toast «Porción cambiada · Deshacer». |
| E9 | Ficha con semáforo | `390-cla-semaforo-ficha-habichuelas.png` | Media | La tarjeta del semáforo (~300 px de texto) va **antes** de Porción y Cantidad. Empuja la tarea principal y el botón queda lejos. | Mover el semáforo debajo de «Información nutricional», plegado en una línea («● Con medida · ¿por qué?»). |

## 4. Efectividad: ¿se registra rápido y bien?

### Tabla de flujos (390×844, claro, perfil hecho; medido con Playwright)

| Flujo | Toques | Teclas | Tiempo estimado* | Pasos que frenan |
|---|---|---|---|---|
| F1 Calcular macros (Simple, con perfil precargado) | 2 + scroll largo | 0 | 8–12 s | Hay que bajar unos 1.100 px hasta «Calcular»; el resultado no se puede usar como meta (E2). |
| F1b Macros como invitado/sin perfil (estimado por campos) | ~14 | ~12 | 45–70 s | Ritmo semanal con texto libre (el onboarding usa presets); «Sedentaria/Suave/Media/Alta» es vago. |
| F2 Desayuno de 3 alimentos por búsqueda (mangú, huevo frito, queso frito) | **15** | 27 | **45–60 s** | Cada «Agregar» manda a Hoy sin navegación (E1); hay que hacer scroll para encontrar Desayuno. |
| F3 Almuerzo con «Arma tu plato» (arroz, habichuelas, pollo guisado, ensalada) | **19** | 56 | 50–70 s | El plato solo se encuentra desde la búsqueda vacía de `/add`. No se elige la comida (E4). Se teclea cada alimento: no hay sugerencia «¿lo de siempre?». |
| F4 Ajustar porción de un alimento ya anotado (desde Hoy) | 4 + scroll | 0 | 10–15 s | Bien. Solo hay que bajar en Hoy hasta la fila. |
| F5 Añadir y deshacer | 5 + 1 | 6 | 12 s | Funciona. El total vuelve a 651 kcal correctamente. |
| Repetir el desayuno de ayer (Copiar de otro día) | 3–4 (estimado) | 0 | 8 s | Es la vía más rápida, pero está escondida como chip número 6. |

Los toques incluyen cada vez que se toca un campo de texto para escribir (el *runner* cuenta `fill` como toque). En F2, la ruta medida para el 2.º y 3.er alimento es la que encontré desde Hoy (fila Desayuno → «Añadir a Desayuno»); no es un mínimo demostrado.

\*Estimación tipo KLM: ~1,1 s por toque, ~0,35 s por carácter en móvil, más lectura y scroll. Referencia de mercado: un desayuno repetido en ≤ 10 s y uno nuevo de 3 alimentos en ≤ 30 s.

| # | Pantalla | Evidencia | Sev. | Hallazgo | Propuesta |
|---|---|---|---|---|---|
| X1 | Flujo de varios alimentos | F2 | **Crítica** | Ver E1. Es la causa principal de que registrar un desayuno lleve 15 toques. | Multiselección en resultados (✓ en cada fila y «Agregar 3 a Desayuno»), o quedarse en la búsqueda. Objetivo: ≤ 8 toques. |
| X2 | Combos dominicanos | `busqueda-tres-golpes.png`, `busqueda-bandera.png` | **Alta** | «tres golpes» encuentra las 3 piezas, pero **no hay un combo de un toque**. «bandera» (arroz + habichuelas + carne) → **«Sin resultados»**. «chenchén» y «domplines» → sin resultados. Falta «arepitas de maíz» («arepitas» solo encuentra Bollitos de yuca, que es un alias válido de arepitas de yuca). | Comidas prearmadas editables: «Los tres golpes», «La bandera dominicana», «Desayuno de mangú», «Sancocho + arroz + aguacate». Añadir chenchén, domplines, arepitas de maíz, quesillo, jugo de avena y sándwich de pollo. |
| X3 | Orden de resultados | `busqueda-habichuela.png` | Media | «habichuela» (singular) pone primero **Habichuelas con dulce** (postre, 413 kcal) por delante de las guisadas. «moro» mezcla «SMART SOUP, Moroccan Chick Pea» y «Morcilla». «queso frito» trae 3 sándwiches de pescado. | Ordenar por frecuencia/popularidad en RD y por coincidencia exacta de palabra. Bajar los resultados USDA cuando hay un equivalente local. |
| X4 | Porciones USDA | `busqueda.json` | **Alta** | Las porciones por defecto de USDA son inútiles o engañosas: **Cerveza «1 oz líq (30 g) · 11 kcal»**, Guineo «1 pulgada lineal (15 g)», Refresco «1 oz líq», «Jarabes, de malta · 1 taza · 1,056 kcal», Pastelito «1 hamburguesa concha», Pica pollo «1/2 pollo (rendimiento…». «cerveza presidente» devuelve la de USDA y no la local. | Para USDA, porción por defecto de 100 g o la porción doméstica más cercana (botella 355 ml, vaso 240 ml, unidad). Ocultar los nombres de catálogo en inglés traducido literalmente. |
| X5 | Meta del día en la ficha | `f2-02-ficha.png` | Media | La ficha muestra kcal y macros de la porción, pero no **cómo encaja en el día** («quedarían 1,053 kcal»). | Una línea bajo el botón: «Después de esto te quedan ~1,053 kcal y 174 g de proteína». |
| X6 | ¿Qué como ahora? | `390-cla-que-como.png` (7:30 AM) | **Alta** | «Ideas para tu desayuno» propone **Ceviche, Camarones guisados y Chivo guisado**. Hoy también sugiere «Camarones guisados» a las 7:30. No resulta creíble para un desayuno dominicano. | Filtrar por momento del día (desayuno: mangú, huevos, avena, pan con huevo, yogur con fruta). Priorizar lo que cubre la proteína que falta. |
| X7 | Foto con IA | `390-cla-foto-ia.png` | Media | El *tile* «Foto IA» se presenta igual que Escanear y Voz, pero abre un muro de pago («Ver planes»). | Marcar el tile con «Plus» o un candado antes del toque. |
| X8 | Hoy, cuentas | `f2-03` | Baja | «357 registradas · Te quedan 1,054 · Meta 1,410»: 357 + 1,054 = 1,411. El redondeo se nota. (Se lo paso al agente de fórmulas). | Calcular «te quedan» con valores ya redondeados. |

## 5. Facilidad de uso para público dominicano y no técnico

| # | Pantalla | Evidencia | Sev. | Hallazgo | Propuesta |
|---|---|---|---|---|---|
| U1 | Macros (todo el área) | `src/i18n/es.ts` `macrosArea.*`; `f1-03`, `f1-05` | **Crítica** | **Lenguaje interno de desarrollo visible para el usuario:** «Compras desactivadas en este parche. Precio, producto y modelo comercial siguen sin decidir», «no está disponible para esta identidad», «Avanzado conserva su derecho separado», «usa la calculadora y validaciones existentes», «La edición persistente queda fuera de este parche aislado», «Esta candidata no fabrica datos», «cuando exista una fuente persistente aprobada», «Capacidad local», «kcal calculadas por la lógica existente», «nunca obliga a entrar en un reto». | Reescribir todo `macrosArea` en voz de Marcos y en lenguaje llano. Ejemplo: «Calcula cuánto comer para tu meta. Gratis y sin cuenta». Prohibir en copy las palabras parche, candidata, identidad, derecho, persistente y lógica existente (se puede revisar con lint de i18n). |
| U2 | Macros, actividad | `f1-06-macros-form-completo.png` vs onboarding | **Alta** | Macros usa «Sedentaria · Poco movimiento / Suave / Media / Alta / Muy alta». El onboarding usa ejemplos concretos («Camino o hago ejercicio suave 1–3 días por semana»). Son dos vocabularios para el mismo dato, y el de Macros es ambiguo. | Reutilizar los textos del onboarding. |
| U3 | Macros, objetivo y ritmo | `f1-06` | Media | «Tu intención ahora: Bajar / Mantener / Subir» (¿bajar qué?). «Ritmo aproximado por semana» es un campo libre en lb. El onboarding ofrece Suave/Recomendado/Rápido. | «Bajar de peso / Mantener / Subir de peso o ganar músculo» y los mismos presets del onboarding. |
| U4 | Búsqueda | `f2-01` | Media | Las secciones se titulan «ALIMENTOS GENERALES (USDA, SIN INTERNET)» y «PRODUCTOS (OPEN FOOD FACTS)»: jerga de fuente de datos. | «Más alimentos» y «Productos de supermercado (con internet)». La fuente, en «Ver fuente» dentro de la ficha. |
| U5 | Comida (Desayuno) | `f4-01-comida-desayuno.png` | Media | El bloque «Distribución registrada: Por el peso de lo que anotaste (gramos), no por calorías ni por espacio en el plato… Clasificado: 100 % del peso… Los porcentajes se redondean para sumar 100» es denso y técnico. La barra «De dónde vienen sus calorías» muestra «10 % 41 % 49 %» **sin decir qué es cada número** (solo color). | Una frase: «Tu desayuno: mucha energía de víveres, poca proteína. Añade un huevo o queso». La barra, con etiquetas P/C/G visibles. |
| U6 | Semáforo | `390-cla-semaforo-ficha-*.png` | **Alta** | Está apagado por defecto. Al activarlo, en 2 de los 3 alimentos probados (salami frito y habichuelas rojas; la lechosa sí sale verde) aparece **«Sin color: faltan datos»**. Ningún alimento de `foods-latam.ts` trae vitamina A con una lista de 9 nutrientes y «índice NRF de Drewnowski y Fulgoni, sin vitamina E… Versión: semaforo-experimental-2026-10-03». Para el usuario medio es ruido y no orienta. | Mientras no haya datos completos para el catálogo local, no mostrar tarjeta cuando no hay color (o solo «Sin color»). Texto técnico detrás de «¿Cómo se calcula?». |
| U7 | Unidades | Onboarding «2.6 L», Hoy «2,600 ml»; perfil en lb y comida en g/oz líq | Media | Las unidades se mezclan. En RD se habla de libras de peso, pero «onzas» en bebidas y «tazas/cucharones» en comida. | Agua siempre en vasos (con ml entre paréntesis). Bebidas en vaso/botella. Peso en la unidad del perfil. |
| U8 | Hoy, mensajes de exceso | `f3-04` («Por encima de la meta 43 kcal», «21 g sobre tu meta») | Media | Pasarse se marca en color de alerta y a nivel de gramo. Puede generar culpa en un público que empieza. | Tono neutro: «Hoy comiste un poco más; mañana sigues». Tolerancia de ±5 % sin alerta. |
| U9 | Formulario Macros | `f1-01` | Baja | «Sexo usado por la fórmula» es correcto pero frío. | «Sexo (para la fórmula)». |

## 6. Accesibilidad

| # | Pantalla | Evidencia | Sev. | Hallazgo | Propuesta |
|---|---|---|---|---|---|
| AC1 | Barra global | D1 | **Alta** | Las etiquetas truncadas también afectan a la lectura visual con texto grande. A 360 px la pestaña «Coach» queda como «C.». | Ver D1. |
| AC2 | Navegación de Macros | `MacrosAreaNav.tsx` | Media | Los ítems son `role=button` con `selected`. Deberían ser `tab` dentro de `tablist` para que el lector anuncie «pestaña 2 de 3». La etiqueta mide 11 px. | `accessibilityRole="tab"` y fuente ≥ 12 px. |
| AC3 | Hoy | log de `catalog.js` | Media | El interruptor «Terminé de anotar este día» mide **40×20 px**. | Tocar toda la fila, o un área mínima de 44×44. |
| AC4 | ¿Qué como ahora? | log de `catalog.js` | Baja | El corazón de favoritos mide **36×36 px**. | 44×44. |
| AC5 | Comida, barra de calorías | U5 | Media | El significado depende solo del color (3 segmentos sin etiqueta). | Añadir etiquetas y patrón. |
| AC6 | Contraste | Tokens de `theme/index.ts` | Baja | La mayoría pasa: primario sobre primarySoft 4,71, texto atenuado sobre fondo 6,21; en oscuro, 8–10. Ojo: el color de carbohidratos (#C0582F) da 4,12 y el de grasa (#A87B0C) 3,82 sobre blanco. Valen para puntos y barras (no texto), pero **no** para texto pequeño. | No usar esos tokens en texto pequeño. |
| AC7 | Web multi-pestaña | Captura tras recargas rápidas | Baja | Al recargar rápido aparece «Come Feliz ya está abierta en otra pestaña… Reintentar» aunque no hay otra pestaña (bloqueo que no se soltó). Se vio en automatización. Puede pasar con un usuario impaciente que recarga. | Soltar el bloqueo en `pagehide` y reintentar solo tras 1–2 s. |
| AC8 | Imágenes | Código | — | Las fotos decorativas están bien ocultas a lectores (`accessibilityElementsHidden`) y las filas tienen etiquetas completas («Desayuno: 357 kcal, 1 alimento. Toca para…»). Buen trabajo. | Conservar. |

## 7. Estados vacíos, error y carga

- **Vacíos:** son bonitos y con objeto 3D (plato vacío, frasco, recetario). El de «Sin resultados» ofrece «Crear el alimento» (bien). Falta proponer alternativas («¿Quisiste decir…?», combos).
- **Recientes:** muy útil; sale primero en `/add`. Pero en Registrar (la pestaña) no se muestran recientes ni favoritos: hay que entrar a la búsqueda.
- **Carga:** la búsqueda online solo arranca al pedirla (bien por datos móviles). El indicador es un spinner sin texto.
- **Error:** `ErrorNote` con «Reintentar» en las listas. No se forzaron errores de red (fuera del tiempo disponible).

## 8. Beneficios a corto y largo plazo para el usuario (ideas concretas)

**Corto plazo (primera semana): que registrar sea más fácil que no hacerlo**
1. **«Lo de siempre»**: en Registrar, una fila con los 3 desayunos/almuerzos más repetidos del usuario, de un toque y con Deshacer. Es la vía de ≤ 10 s.
2. **Combos dominicanos prearmados** (X2): Los tres golpes, La bandera, Mangú con huevo, Sancocho completo, Avena + pan. Se editan como un plato.
3. **Multiselección en resultados** y quedarse en la búsqueda tras agregar (E1/X1).
4. **Guía visual de porciones dominicanas**: foto de un cucharón, una taza y un plato de almuerzo junto al selector de porción. Una vez por alimento, con «Ya lo sé».
5. **Feedback inmediato con sentido**: tras agregar, «Buen desayuno: 22 g de proteína. Te faltan ~150 g hoy; en el almuerzo prioriza pollo o pescado» (sin juicio moral).

**Medio plazo (semanas 2–8): hábito y educación**
6. **Cápsulas de Marcos (15–30 s, vídeo o audio)** ligadas al contexto: al registrar fritura sale «el aceite cuenta»; al registrar mangú, «acompáñalo con huevo para la proteína». Su sello personal da credibilidad (sin afirmaciones médicas).
7. **Racha amable**: «días anotando», con 1 comodín semanal. «Terminé de anotar este día» ya existe; reforzarlo con un resumen de 3 líneas.
8. **Reto de proteína dominicana** de 7 días (sin muro de pago): metas pequeñas como «una proteína en cada comida».
9. **Recordatorio inteligente** a la hora habitual de cada comida, con el botón «Lo de siempre» dentro de la notificación.

**Largo plazo (meses): sostenibilidad**
10. **Resumen semanal visual**: promedio de calorías y proteína, días anotados y 1 recomendación concreta. Se puede compartir por WhatsApp (ya existe «Enviar menú»).
11. **Modo mantenimiento / «sin números»** cuando se llega a la meta. El modo existe: hacerlo descubrible y proponerlo tras 8 semanas.
12. **Macros conectados**: recalcular la meta cada −5 lb con un toque («Tu meta bajó a 1,360 kcal. ¿Aplicar?»), en vez de una calculadora aislada.
13. **Recetas del coach** con valores ya calculados (moro light, mangú con menos aceite) importables como «Mis recetas».
14. **Historial de Avanzado** solo cuando exista compra. Hasta entonces, un «Progreso de comidas» gratis que muestre semanas, para que haya un beneficio visible de seguir registrando.

## 9. Top‑15 (por impacto/esfuerzo)

| # | Prioridad | Acción | Ref. |
|---|---|---|---|
| 1 | Crítica | Tras «Agregar», quedarse en la búsqueda o la comida (no saltar a Hoy sin navegación) y permitir multiselección | E1, X1 |
| 2 | Crítica | Reescribir todo el copy de `macrosArea` sin jerga de desarrollo (parche, identidad, derecho, candidata…) | U1 |
| 3 | Alta | Ocultar o convertir en «Próximamente» Macros Avanzado mientras no se pueda comprar | E3 |
| 4 | Alta | Botón «Usar como mi meta» en el resultado de Macros, o explicar la relación con las metas | E2 |
| 5 | Alta | Selector de comida editable en `/add` y en «Arma tu plato» | E4 |
| 6 | Alta | Combos dominicanos (tres golpes, bandera…) y entradas que faltan (chenchén, domplines, arepitas…) | X2 |
| 7 | Media | Corregir las fotos confusas (mangú en miniatura, queso frito con foto de leche, plátano hervido, concón, guineítos) y unificar los dos estilos de fondo | A1, A2, A3 |
| 8 | Alta | Porciones por defecto sensatas para USDA (nada de «1 oz líq» o «1 pulgada lineal») y ranking local primero | X4, X3 |
| 9 | Alta | Barra global sin truncar (5 pestañas o etiquetas cortas) | D1, AC1 |
| 10 | Alta | Una sola estructura de Registrar en claro y oscuro, con la búsqueda primero | D4, A5 |
| 11 | Alta | Redondear los valores precargados de Macros (4.0157 in, 164.99396 lb) y arreglar «Carbohidrat/os» | D3, D2 |
| 12 | Alta | «¿Qué como ahora?» según el momento del día (nada de ceviche y chivo al desayuno) | X6 |
| 13 | Media | Simplificar Hoy: una sola lista de comidas arriba y «te quedan» visible también en Registrar | E5, E6 |
| 14 | Media | Semáforo plegado bajo la nutrición y sin tarjeta cuando no hay color; texto técnico detrás de «¿Cómo se calcula?» | U6, E9 |
| 15 | Media | Mismos textos de actividad/objetivo/ritmo en onboarding y Macros; etiquetas visibles en la barra de calorías | U2, U3, U5 |

---

### Anexo: archivos

- Hojas de contacto: `contacto-flujos.png`, `contacto-claro-oscuro.png`, `contacto-secundarias.png`, `contacto-tamanos.png`, `contacto-escritorio.png`, `contacto-fotos-comida.png`.
- Flujos: `f1-*` (Macros), `f2-*` (desayuno por búsqueda), `f3-*` (plato), `f4-*` (porción), `f5-*` (deshacer), `f6-*` (estado final).
- Búsqueda: `busqueda-*.png` y `busqueda.json` (50 consultas con los 8 primeros resultados).
- Scripts: `scripts/common.js`, `flows.js`, `catalog.js`, `search.js`, `sem.js`, `sheet.js`, `thumbs.js`.
