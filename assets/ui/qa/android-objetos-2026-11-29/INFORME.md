# Encargo 9: lote de objetos aprobados en el teléfono (29 nov)

Teléfono Oukitel C1, Android 15, 576x1280, letra del sistema 1.1. App de desarrollo, en español.
Claro: punta `eb584087`. Letra «Muy grande» y oscuro: `claude/pc-fotos-reales`, que solo cambia fotos de bienvenida y categorías.

| Punto | Resultado |
|---|---|
| 1. Herramientas: Ayuno y Rutinas con objeto; Rutinas abre `/routines`; textos alineados | Pasa |
| 1. Nada cortado con «Muy grande» | Pasa en Herramientas, Mis rutinas, Comidas guardadas, Mis alimentos y Suplementos |
| 2. Comidas guardadas y Recetas vacías con objeto V2; botón | Pasa (Crear receta abre el formulario; Comidas guardadas vacía no tiene botón) |
| 3. Proteínas con foto nítida | Pasa en claro |
| 4. Claro y oscuro | Claro: todo. Oscuro: Herramientas y categorías de Suplementos; los dos estados vacíos no se revisaron en oscuro |
| 5. Velocidad | En 3 aperturas la imagen de Ayuno ya estaba pintada al llegar a Herramientas. No se midió en milisegundos ni el tirón al deslizar |

## Observaciones
- Ayuno pesa 1,5 MB y se muestra a 56 dp: conviene una versión de 168 px.
- Fuera del lote: en «Retos y planes» con «Muy grande» las descripciones quedan apretadas (`ListRow`, `lineHeight: 22` fijo, en `coachServicesEditorial.tsx`).
