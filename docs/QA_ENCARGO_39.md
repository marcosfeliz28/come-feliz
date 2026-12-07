# QA Encargo 39: TalkBack con la Come Feliz QA instalada (7 de diciembre de 2026)

**Resultado: PASA con límites.** En los 6 recorridos todos los controles tienen nombre para TalkBack (0 sin nombre). Hay 3 detalles. Además encontré un cierre por falta de memoria al abrir el PDF. TalkBack se apagó al terminar.

Misma app que el encargo 38 (candidata-6, instalada el 6-dic). No se compiló ni se instaló nada.

## Cómo se probó y qué NO se pudo probar
- Encendí TalkBack (17.1) desde la PC (`enabled_accessibility_services`) y lo dejé activo en los 6 recorridos. Antes estaba apagado (`null`/0) y así quedó: `Bound services:{}`.
- **Límite importante:** en este ZTE, los toques que manda la PC no pasan por TalkBack. Un toque activa directamente el botón, como si TalkBack no estuviera (lo comprobé con «Día anterior»). Tampoco funcionan los atajos de teclado de TalkBack ni el «hover». Por eso **no pude probar los gestos reales** (deslizar para pasar de un elemento a otro y tocar dos veces) ni escuchar la voz.
- Lo que sí comprobé, con TalkBack encendido, es lo que TalkBack lee de cada pantalla: el árbol de accesibilidad de Android. Anoté el nombre, el tipo (botón, campo, interruptor…) y si está activo para cada control. Archivos `*.csv` (uno por pantalla) y capturas en `assets/ui/qa/encargo-39/`.
- Para los gestos de verdad hace falta una persona con el teléfono en la mano: unos 10 minutos con la lista de abajo.

## Los 6 recorridos
| # | Recorrido | Controles | Sin nombre | Resultado |
|---|---|---|---|---|
| 1 | Inicio → «Tu día» → Hoy | 16 + 8 | 0 | **PASA** |
| 2 | Registrar → buscar «arroz» → ficha del alimento | 18 + 14 + 14 | 0 | **PASA** (detalle D1) |
| 3 | Ficha de ejercicio (Sentadilla al aire) | 8 | 0 | **PASA** |
| 4 | «Registrar» → Anotar serie (peso y repeticiones) | 9 | 0 | **PASA** |
| 5 | Ajustes | 15 | 0 | **PASA** (detalle D3) |
| 6 | Diagnóstico → «Abrir PDF de prueba (QA)» | 6 | 0 | **PASA** con el cierre A1 |

1. **Inicio y Hoy:** las 8 tarjetas de Inicio se leen como botón con su nombre («Tu día», «Registrar comida»…). En Hoy, la meta y el agua tienen textos claros: «Meta 1,420 kcal. Toca para cambiarla», «Agua: 0 de 2,550 mililitros. Editar el agua de hoy», «Añadir 250 ml de agua». «Día siguiente» sale desactivado en Hoy, que es lo correcto.
2. **Registrar:** el buscador tiene nombre («Busca: mangú, arroz…») y hay botón «Borrar búsqueda». Cada resultado se lee entero: «Arroz blanco hervido (sin aceite). 1 taza (158 g) · Come Feliz. 205 kcal». En la ficha del alimento, las porciones se leen como opciones («1 taza · 158 g», «100 g»), la cantidad como campo («Cantidad»), y hay «Reducir cantidad», «Aumentar cantidad» y «Añadir … a favoritos».
3. **Ficha de ejercicio:** las fotos de inicio y fin tienen descripción («Sentadilla al aire, inicio: de pie con ambos pies apoyados»).
4. **Anotar serie:** los campos se leen «Peso (lb)» y «Repeticiones», y los botones «Anotar serie» y «Cerrar registro». Con TalkBack encendido, el teclado no tapó el botón (`r4c-teclado.png`). No guardé la serie.
5. **Ajustes:** «Modo oscuro» y «Reducir movimiento» se leen como interruptores desactivados. El texto de al lado explica por qué: siguen el ajuste del teléfono.
6. **PDF:** el botón tiene nombre y está activo. Ya no sale «ocupado» al entrar.

## Detalles
- **D1 (P3) Coma delante del nombre.** Los botones con icono se leen con una coma al principio: «, Agregar a Meriendas», «, Comparar con otro alimento», «, Registrar», «, Añadir a una rutina», «, Ver mapa corporal», «, Ejecutar pruebas», «, Abrir PDF de prueba (QA)». El icono no tiene texto y se une al nombre. TalkBack suele hacer una pausa o decir «coma». Arreglo: ocultar el icono a la accesibilidad o poner `accessibilityLabel` al botón.
- **D2 (P2) La barra inferior no se lee como pestañas.** Macros, Ejercicios, Registrar, Planes y Coach son «View» sin tipo: TalkBack dice el nombre pero no «pestaña» ni «botón», ni cuál está seleccionada. Arreglo: `accessibilityRole="tab"` y `accessibilityState={{selected}}`.
- **D3 (P3)** En Ajustes, el texto de cada interruptor y el interruptor son dos paradas separadas para TalkBack: el nombre se oye dos veces.

## Fallo fuera de los pasos
- **A1 (P1) Android cierra la app por falta de memoria al abrir el PDF.** Abrí «Abrir PDF de prueba (QA)» → Lector de PDF de Drive (se vio el PDF, `r6c-visor.png`) → Atrás. Volvió a la pantalla de inicio del teléfono, no a la app, porque la app ya no existía. El registro de Android dice: `reason=3 (LOW_MEMORY)`, `importance=100`, **RSS 550 MB**, a las 07:38:11. La app perdió la pantalla en la que estaba y al abrirla empezó en Inicio. No es un cierre por error: 0 en el registro de cierres. Va junto con lo que medí en el encargo 38: la memoria sube de 284 a 399 MB en tres pantallas y no baja. Con TalkBack y Drive abiertos, el ZTE (4 GB) la mató.

## Recorridos para hacer a mano con TalkBack (pendiente)
Deslizar a la derecha por Inicio hasta la barra. Tocar dos veces «Tu día». Deslizar por Hoy hasta el agua. En Registrar, escribir con el teclado de TalkBack. En la ficha, «Registrar» → anotar 10 repeticiones → «Anotar serie». En Ajustes, Atrás. En el PDF, tocar dos veces, elegir Drive y volver.

## Estado en que quedó el ZTE
TalkBack **apagado** (como estaba antes). App normal y de desarrollo sin tocar. QA con los datos de antes; no se guardó ninguna serie ni comida. Se abrieron por error la búsqueda de Google (que mostró «Google no responde»; elegí Esperar) y Mensajes, sin tocar nada en ellas. Nada se compartió ni se envió.
