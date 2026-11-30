# Bloque G — Come Feliz

## Alcance

- **G1:** referencia editable de “Tu día, de un vistazo” en claro y oscuro, a 390 × 844 y 320 × 700 CSS px; exportes @2x.
- **G2:** fotografía cenital original de plato dominicano y derivados 1200 × 800 y 800 × 800.
- G1 sigue siendo HTML/CSS/SVG; sus PNG son referencias, no una interfaz rasterizada.
- Todos los datos visibles están rotulados como **DATOS ILUSTRATIVOS**.

## G1 — Sistema editorial

Navegación exacta: **Macros · Ejercicios · Registrar · Planes · Coach**. Macros aparece activo y Registrar conserva la posición central.

### Tipografía y controles

- Marca y titular: Source Serif 4 Variable, peso 650.
- Cifras, etiquetas, navegación y controles: IBM Plex Sans Variable, pesos 600–700.
- Texto funcional y leyendas de navegación: 16 px o más en ambos anchos.
- Perfil, selector, detalle y pestañas mantienen objetivos de 48 px o más; la pestaña completa sigue siendo el objetivo aunque el círculo central sea más compacto a 320.
- `prefers-reduced-motion` elimina animaciones y transiciones.

### Colores

| Uso | Claro | Oscuro |
|---|---:|---:|
| Fondo | `#F7F5F1` | `#10201B` |
| Tarjeta | `#FFFEFB` | `#192C25` |
| Texto | `#183E33` | `#F7F5F1` |
| Secundario | `#617269` | `#BAC8BF` |
| Acción | `#B74426` | `#FFB39F` |

### 390 px

- Lienzo: 390 × 844.
- Tarjeta: x 14, y 181, ancho 362, alto 568, radio 28.
- Barra: x 10, y 750, ancho 370, alto 88.
- Anillo: 142 × 142; botón detalle: 48 px de alto mínimo.

### Reflujo real a 320 px

- Se activa con `size=320`; no se recorta ni escala el lienzo fijo de 390.
- Lienzo: 320 × 700.
- Tarjeta: x 10, y 142, ancho 300, alto 472, radio 24.
- Anillo: 116 × 116; cifras, unidades y etiquetas permanecen en 16 px o más.
- Barra: cinco columnas fluidas. `Ejercicios` puede refluir en dos líneas dentro de su celda, sin invadir las adyacentes.
- Chip, cifras y barras permanecen completos dentro del viewport.

## G2 — Fotografía

- Plato dominicano cenital con pollo asado, arroz blanco, habichuelas rojas y aguacate.
- Luz natural suave desde arriba a la izquierda; cerámica crema moteada, mesa mineral, lino verde bosque y acento terracota.
- Sin texto, marcas, manos, paquetes, afirmaciones de salud ni marcas de agua.
- La referencia externa n.º 20 se utilizó solo como patrón editorial; la foto entregada es original.

## Reproducción

1. Ejecutar `derive-g2.py` para recrear los derivados desde el máster G2.
2. Ejecutar `render-g1.ps1` para recrear claro/oscuro a 390 y 320 desde el HTML/CSS.

No se modificó `src/`, no se integró y no se publicó.
