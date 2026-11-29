# Encargo a ChatGPT: imágenes que faltan en Hoy, Registrar y la barra de abajo

Fecha: 29 de noviembre de 2026. Lo pide Marcos.

## Qué pidió Marcos

Que las imágenes planas tengan la calidad del micrófono, la cámara y el escáner 3D. Que nada se vea como un icono simple junto a las fotos. «Igual que Hoy, Progreso, Registrar, Coach y Ajustes».

## Cómo hacerlas

- Con tu propia generación de imágenes. **Sin Higgsfield ni créditos de otros servicios.**
- Mismo estilo que `assets/icons/registrar/` (`registrar-escanear@3x.png`, `registrar-voz@3x.png`, `registrar-foto-ia@3x.png`, `registrar-arma-tu-plato@3x.png`): mismo material, verde y crema, luz, ángulo y margen.
- Fondo transparente, cuadrado, un solo objeto, sin texto ni logos. Exportar @1x, @2x y @3x como los otros.
- Deben leerse a 48 puntos sobre tarjeta clara y oscura.

## Lote 1 (comidas y manual)

| Archivo | Objeto sugerido | Dónde va |
|---|---|---|
| `comida-desayuno` | taza de café con plato pequeño | Hoy y Registrar, «Desayuno» |
| `comida-almuerzo` | plato servido con cubiertos | «Almuerzo» |
| `comida-cena` | campana de servir | «Cena» |
| `comida-meriendas` | manzana | «Meriendas» |
| `registrar-manual` | libreta con lápiz | Registrar, «Añadir manualmente» |

## Lote 2 (barra de abajo): solo prueba

Hoy (calendario), Progreso (barras), Registrar (más), Coach (persona), Ajustes (engranaje). Se muestran a 26 puntos, con estado activo e inactivo. **Primero una sola lámina de prueba con la barra a tamaño real**, comparada con la actual. Si no se lee mejor, se queda la de ahora.

## Entrega

1. Primero una lámina con las 5 del lote 1 y la prueba de la barra. Marcos aprueba antes de exportar o integrar.
2. Con su visto bueno: archivos en `assets/icons/comidas/` con su `sha256.json`, como en `assets/icons/registrar/`.

## Ya hecho (no rehacer)

En la rama `claude/pc-imagenes-calidad`: «Movimiento» usa la foto 11 (tenis y mancuerna) y Registrar usa el escáner y el micrófono 3D. Revisa si te parece bien, porque cambia el diseño aprobado de esas dos pantallas.

## Fallo visto, para tu revisión

En Progreso, las fechas del eje de «Calorías registradas» se enciman (letra del teléfono 1.1).

---

# AMPLIACIÓN (manda sobre lo anterior): subir la calidad de TODA la app

Marcos revisó la app en su teléfono. En sus palabras: no todos los botones son 2.5D o 3D; todo se ve muy sencillo, sin relieve, plano, y alguien puede confundirse; la letra no se ve profesional; la imagen de Constancia es demasiado sencilla; los checklist se ven demasiado sencillos; en Logros sin báscula las opciones e imágenes no tienen calidad ni detalle; la gran mayoría de las imágenes de Suplementos son básicas; las imágenes y videos de ejercicios, y las de Mis rutinas, tienen baja calidad. Quiere que se cambie todo lo de baja calidad.

## Lo que vi en el teléfono (29 nov, claro, letra 1.1)

| Pantalla | Qué se ve plano |
|---|---|
| Barra de abajo, comidas de Hoy y Registrar | iconos de línea |
| Hoy: Herramientas, Tu próximo paso, Consejo | iconos de línea en cuadritos |
| Progreso: filas y resumen semanal | iconos de línea; las fechas del eje de la gráfica se enciman |
| Tu constancia | llama y ramas dibujadas a línea; círculos de días muy simples |
| Hábitos diarios | estado vacío con una casilla gris; opciones son cajas con borde fino |
| Logros sin báscula | 8 opciones con iconos de línea mínimos |
| Mis rutinas, Comidas guardadas, Mis alimentos, Crear receta | estados vacíos con un icono gris |
| Retos y planes, Coach, Ajustes | listas de iconos de línea |
| Biblioteca de ejercicios | 609 dibujos (RepDB) en celeste; contrastan con las fotos de Entrenar |
| Suplementos | 4 categorías repiten casi el mismo cuenco |
| Botones secundarios, chips y campos | planos, sin relieve; cuesta saber qué se puede tocar |

## Qué te pido, en este orden (una fase a la vez, con aprobación de Marcos)

1. **Sistema visual**: botones principal, secundario, chip, casilla/checklist, tarjeta tocable y selector con relieve 2.5D (reposo, presionado, desactivado, claro y oscuro), y una propuesta de tipografía y jerarquía más profesional. Una lámina antes/después con Hoy, Logros y Hábitos. Con eso aprobado, Claude lo pasa a código.
2. **Objetos 3D**: el lote 1 de arriba, más los 8 logros, la llama y el follaje de Constancia, los estados vacíos y las Herramientas de Hoy.
3. **Suplementos**: lista de cuáles se ven básicas y reemplazos por tandas.
4. **Ejercicios y rutinas**: seguir `docs/ENCARGO_CHATGPT_IMAGENES_EJERCICIOS.md` (modelo aprobado) por tandas, imágenes y videos.

Empieza solo por la fase 1 y el lote 1. Di cuánto puedes generar por tanda; son cientos de piezas y no se prometen de una vez.

