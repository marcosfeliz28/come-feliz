# Hoy · Tu día, de un vistazo · candidato editorial

## Alcance

Módulo aislado y editable para el lugar que ya ocupa `DaySummaryCard` en `src/app/(tabs)/index.tsx` de la rama de Claude. No mueve los bloques superiores: conserva el orden distinto de claro y oscuro, los cinco iconos V2, la fotografía aprobada y el vaso. No propone `BalanceCard` en oscuro. No toca código de la app.

## Fuente y estados

Contrato leído en `src/components/today.tsx` de `origin/claude/expo-calorie-counter-app-8ltevm`, consulta del 28-11-2026: `totals`, `goals`, `empty`, `view`, `onToggleView`, `onEditGoal`, `hideNumbers`, `mealsLogged`.

- Datos **ilustrativos, no personales**: 1,120 / 2,000 kcal; quedan 880 kcal; proteína 62/120 g, carbohidratos 130/250 g, grasa 37/70 g; dos comidas. El aro numérico representa 56 % de la meta. Las cifras no se deben instalar como datos reales.
- Vacío significa ninguna entrada; muestra «Sin registros» y permite alternar el anillo kcal/macros. No presenta un cero como registro.
- «Sin números» conserva el anillo de comidas. En el ejemplo, dos comidas equivalen a la mitad de `mealsLogged / 4`, cálculo vigente; vacío muestra aro neutro. No aparecen kcal, meta ni barras de macros en ese modo. El texto sigue el copy vigente.
- El anillo alterna kcal y porcentajes de P/C/G (P/C/F en inglés). Para una cifra por encima de la meta, el aro se limita a 100 % y el texto señala el exceso. La maqueta no persiste cambios de meta: el botón es una demostración.
- Texto ES/EN en `tu-dia.js`; HTML/CSS/SVG editables, fuentes locales Source Serif 4 e IBM Plex Sans. Etiqueta «registradas» fuera del anillo con separación visible a 320 y 390 px. Controles con foco y altura táctil mínima de 48 px; alternativa de movimiento reducido.

## Archivos para revisión

- `tu-dia.html`, `tu-dia.css`, `tu-dia.js`: fuente editable. Abrir `tu-dia.html?w=320&theme=light&state=data`; parámetros `w=320|390`, `theme=light|dark`, `state=data|empty`, `numbers=on|off`, `lang=es|en`, `large=1`.
- `tu-dia-data-{light,dark}-{320,390}@2x.png`: datos ilustrativos.
- `tu-dia-empty-{light,dark}-{320,390}@2x.png`: vacío.
- `tu-dia-sin-numeros-{light,dark}-{320,390}@2x.png`: cifras ocultas con dos comidas.
- `tu-dia-sin-numeros-vacio-{light,dark}-{320,390}@2x.png`: cifras ocultas sin entradas.
- `tu-dia-datos-letra-grande-{light,dark}-320@2x.png`: ampliación de texto.

## Verificación

`python render.py`: 16 variantes de 320/390, claro/oscuro y cuatro estados; 2 vistas de letra grande a 320; carga de fuentes, ausencia de desborde horizontal, separación de «registradas» y meta a 320, objetivo de 54 px, teclado Enter en el anillo, alternancia en vacío, presencia del aro en «Sin números», texto inglés de accesibilidad y movimiento reducido en navegador Chromium. Las capturas son web locales @2× y solo muestran este módulo; no prueban composición completa de Hoy, interacción nativa, lector de pantalla, teléfono ni integración. El recorte concreto `085_hoy-macros-dia_con datos_es-320-claro.jpg` fue reportado por Dot y no estaba disponible en este checkout; se cotejó el defecto descrito con el código vigente.

Triple revisión: pase de autor y agentes independientes editorial/producto, con corrección de duplicación en vacío, aro de comidas, etiquetas accesibles y abreviatura inglesa. Dictamen final: PASS editorial y PASS de producto como candidato aislado; ambos revisaron archivos y capturas web, no la app ni el teléfono. Candidato para revisión de Marcos; Claude puede usar la especificación tras aprobación, sin sustituir fotografía ni agua.

## Cierre de reflujo a 320 px

Se corrigió el único solapamiento observado en texto ampliado: cada métrica de macros pasa a una fila de etiqueta y valor dentro de su propia columna. `python render.py` volvió a generar las vistas clara y oscura de 320 px sin desborde horizontal. Hashes finales: claro `d9b98f8881491c43a46da0ebc40dd86335e64018b4ad376c88d8a4df352a343c`; oscuro `6da98d450de945b6ce739d8777d5217b8739f9d43bc622744b0453ce901735d3`. Sigue pendiente la prueba nativa con escalado real del sistema.

