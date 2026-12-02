# Pedido a ChatGPT SW-16: más puntos abajo y páginas más enfocadas

Marcos (1 dic 2026): «agregar más puntos abajo, donde están Macros, Ejercicios, Planes,
para que las páginas sean más enfocadas y menos confusas».

Reemplaza la parte de navegación de SW-14C (su control segmentado va **arriba**; Marcos pide **abajo**).
Encaja con SW-14B (Sencillo/Avanzado) y SW-15 (Ejercicios con mapa corporal).

## Medición en el teléfono
OUKITEL C1 (576×1280, ≈394 dp de ancho, letra del teléfono 110 %), app de prueba, oscuro,
letra «Normal» a 0.9 (rama `claude/pc-letra-chica`), código `01827987`, **antes** de juntar SW-14a.
Cuenta: pantalla inicial + deslizadas (≈2/3 de pantalla cada una) hasta el final.

| Sección | Largo | Qué confunde |
|---|---|---|
| Ajustes | 11 | Todo en una sola lista; hay controles repetidos (resumen arriba y detalle abajo) |
| Macros | 9 | Mezcla balance, movimiento, agua, hábitos, consejos y herramientas; **las comidas salen dos veces** («Nutrición» y «Tus comidas») |
| Progreso | 5 o más | Está escondido dentro de Macros, en un selector |
| Coach | 4 | Planes y retos se repiten con la pestaña Planes; filas «Pronto» |
| Planes | 2 | Filas «No disponible» |
| Registrar | 2 | Bien |
| Ejercicios | 1 | Solo lista; SW-15 la reorganiza |

Progreso: la medición saltó a Coach a mitad del recorrido, por eso solo se asegura «5 o más».
No se probó claro ni «Muy grande» en esta medición. Capturas: `assets/ui/qa/eval-navegacion-2026-12-01/secciones.png`.

## Límite de ancho
En 394 dp: 5 puntos = 79 dp cada uno; 6 = 66 dp; 7 = 56 dp. «Ejercicios» no cabe legible con 7,
y las guías de Android e iOS recomiendan de 3 a 5. No hacer barra deslizable: esconde puntos.

## Dos maquetas (Marcos elige antes de programar)

### A. Dos niveles abajo (recomendada)
Se mantienen los 5 puntos y encima aparece **una fila de puntos propios del área**. Cada punto abre
**su propia página corta** (no un salto dentro de una página larga).

| Área | Puntos de la fila |
|---|---|
| Macros | Resumen · Comidas · Agua y hábitos · Progreso |
| Ejercicios | Inicio · Rutinas · Mapa · Historial |
| Registrar | sin fila |
| Planes | Retos · A medida · Mis planes |
| Coach | Coach · Servicios · Mi resumen |

### B7. Siete puntos en una sola barra
Macros · Progreso · Entrenar · Añadir · Planes · Coach · Ajustes. Rótulos visuales compactos; esta variante se mantiene como comparación por quedar bajo 16 px. Menos cambios, pero Macros y Coach siguen largos si no se reparten.

### C. Una barra de destinos y contenido propio por área (pregunta posterior de Marcos)

Cinco destinos: Macros · Ejercicios · Inicio (centro) · Planes · Coach. Cada destino abre su área; sus páginas cortas se abren desde controles dentro de esa área. No hay segunda fila fija. El botón central siempre lleva a Inicio. En páginas internas, Atrás aparece arriba a la izquierda y vuelve al nivel previo. Ajustes se conserva en el engranaje. Registrar deja de ser pestaña y pasa a acción desde Inicio y Comidas. La propuesta visual está en `assets/ui/sw-16/CONCEPTO-C.md`. Es una candidata nueva; no se ha elegido ni implementado.

## Reparto de contenido (para A/B7; C se coteja al elegirse)
- **Macros/Resumen:** balance del día y comidas (una sola vez). Consejo, hitos y herramientas: solo Avanzado.
- **Agua y hábitos:** agua, movimiento, «Plan de hoy».
- **Coach:** identidad una vez, mensaje y WhatsApp. Lo que se compra vive solo en Planes.
- **Planes:** lo no disponible, en una sola línea «Próximamente».
- **Ajustes:** subpantallas (como ya propone SW-14C).
- No se borra ningún dato ni función; cada cosa queda en un solo lugar.

## Reglas
- Rama `chatgpt/sw-16-navegacion-abajo`. Primero solo maquetas (claro y oscuro, a 360 y 394 dp, con la letra «Muy grande»).
- Objetos reales en los iconos, nada dibujado; mismos colores.
- Tocables de 48 dp como mínimo; el punto activo no se distingue solo por color.
- Con teclado abierto o letra muy grande, la segunda fila no puede tapar contenido.
- No decir que se probó en un teléfono si no se hizo.

## Pendiente de Marcos
- Elegir A, B7 o C.
- Letra: SW-14a ya trae «Pequeña» (0.875), casi igual que el «Normal» 0.9 de `claude/pc-letra-chica`.
  Decidir si basta con elegir «Pequeña» o si «Normal» también debe bajar.
