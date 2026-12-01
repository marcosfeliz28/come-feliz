# SW-16 · comparación previa de navegación

Estado: **candidatas para decisión de Marcos**. No se cambió `src/`, no se integró ni se probó en teléfono.

## Propuestas

- **A — Dos niveles abajo (recomendada en el encargo):** conserva las cinco áreas globales y agrega una segunda fila contextual. En Macros: Resumen, Comidas, Agua y hábitos, Progreso. Divide contenido en páginas pequeñas; su costo es una barra inferior más alta y crear rutas propias.
- **B — Seis destinos en una fila:** añade Progreso como sexto punto. La exportación enseña el costo de espacio: etiquetas de 12 px (Normal) y 13 px (Muy grande) a 360/394 dp; **incumple el mínimo de 16 px** del estándar y no se recomienda implementar tal como está dibujada.

Los iconos globales reutilizan los WebP fotográficos aprobados de `assets/icons/tabs/`. El cuerpo es un resumen vacío, sin datos nutricionales inventados ni arco parcial de progreso. Debajo de los teléfonos, tres muestras de las filas A (Ejercicios, Planes y Coach) usan el mismo ancho de 360 o 394 px y rótulos ampliados de 18 px. Son muestras de navegación, no páginas funcionales.

## Escenarios exportados

Cada comparación incluye ambas propuestas al mismo ancho; archivos y SHA finales:

| Archivo | Escenario | Dimensión | SHA-256 | Autor técnico |
| --- | --- | ---: | --- | --- |
| `renders/sw16-light-360-muy-grande.png` | Claro · 360 dp · Muy grande | 832×1172 | `3ba50b35e81b2e55395a78a011339de358c87242a2e06bfc0a8ca668d1bb099c` | PASS de archivo: composición, fotos y rótulos visibles; destinos de A con 16–18 px y toque ≥48 dp. B <16 px: defecto intencional documentado. |
| `renders/sw16-light-394-muy-grande.png` | Claro · 394 dp · Muy grande | 900×1172 | `d2bcd0041eb12ba0d9124a963c7aa0257a14e48fd062596ba1221cb629024c91` | PASS de archivo: composición, fotos y rótulos visibles; destinos de A con 16–18 px y toque ≥48 dp. B <16 px: defecto intencional documentado. |
| `renders/sw16-dark-360-muy-grande.png` | Oscuro · 360 dp · Muy grande | 832×1172 | `18e760aecf68659c827e236daeb3eb87a038239fcb8820fcebe9f4f6524cf7de` | PASS de archivo: composición, fotos y rótulos visibles; destinos de A con 16–18 px y toque ≥48 dp. B <16 px: defecto intencional documentado. |
| `renders/sw16-dark-394-muy-grande.png` | Oscuro · 394 dp · Muy grande | 900×1172 | `936ddde6a873668cbbbcf47ef634056bab33b6cc7f865c2fc7c5b4f96c592c4c` | PASS de archivo: composición, fotos y rótulos visibles; destinos de A con 16–18 px y toque ≥48 dp. B <16 px: defecto intencional documentado. |
| `renders/sw16-light-360-muy-grande-teclado.png` | Claro · 360 dp · Muy grande · teclado ilustrativo | 832×1172 | `6583147e927ea696a43d05be72ed626802be90572239330c4c3b1fe13e4700c7` | PASS de archivo: contenido desplazado visible y dos filas encima del teclado ilustrativo; no es teclado de sistema. |

## Triple chequeo por SHA

Los cinco PNG de la tabla se revisaron sobre los hashes indicados; cada dictamen corresponde a esos bytes exactos.

| Rol | Revisor | Alcance | Dictamen |
| --- | --- | --- | --- |
| Autor técnico | ChatGPT · Sesión 2 | PNG completo ampliado; composición, activos, texto, áreas dibujadas, contraste y hashes | PASS; reabrió las cinco versiones finales |
| Editorial independiente | Agente `/root/sw16_editorial_review` · 2026-12-01 | Abrió cada PNG, cotejó jerarquía, rótulos, filas y recortes | PASS en los cinco PNG; B no se aprueba como implementación por texto <16 px |
| Producto independiente | Agente `/root/sw16_product_review` · 2026-12-01 | Abrió cada PNG, cotejó destinos, anchos, legibilidad, selección, áreas y teclado ilustrativo | PASS visual en los cinco; sin prueba de interacción/app/teléfono |

Un cambio en los PNG invalida las auditorías para ese archivo. Aún falta la elección/aprobación de Marcos, la integración de Claude y la prueba en dispositivo.

## Verificación del autor

- Cuatro pasadas: composición y márgenes; correspondencia de fotos de pestañas; materiales/luz aplicables al carácter editorial de la interfaz; letra, contraste y recorte de los controles.
- Contraste calculado para las parejas principales del token: 5.35:1 como mínimo entre acento terracota y superficie clara; 8.54:1 como mínimo entre texto/acento y superficie oscura de las parejas medidas. Esto no sustituye la revisión de color de fronteras ni prueba de accesibilidad en app.
- Opción A: cinco destinos globales, 72 px de ancho medio a 360 dp; barra global 75 px y fila contextual 59 px; etiquetas globales 17–18 px en la vista ampliada; fila secundaria 17–18 px; cada columna supera 48×48 px.
- Opción B: seis destinos globales, 60 px de ancho medio a 360 dp y etiquetas 12–13 px en la muestra, para mostrar la restricción real de espacio. No es candidata de producción sin rediseño.
- Los PNG son composiciones editoriales generadas desde Python/Pillow con fotos WebP locales y fuentes del repositorio; **no** son capturas del navegador, aplicación o móvil. La quinta lámina usa un teclado genérico dibujado como ilustración y muestra la sección de comidas en posición desplazada, con las dos filas encima del teclado. `index.html` es el prototipo editable con selectores para ancho, tema, tamaño de texto y teclado, pero no representa una navegación funcional ni teclado de sistema validado.
- Instrucciones releídas antes de estas exportaciones: skill `7b6b94e9…`, recordatorio `f49e0ed8…`, prompt maestro `c358f09f…`, auditoría `5fa85dd3…`, prompt por pieza `fb083c44…`; hashes completos permanecen accesibles en el historial de trabajo/Git.

## Entrega pendiente de Marcos

1. Elegir A o B; A es la propuesta que conserva legibilidad con tamaño muy grande.
2. Indicar si la escala **Pequeña** de SW-14a basta o si también se debe reducir **Normal**. Esta etapa no cambia escalas.
3. Después de la decisión, preparar rutas/páginas en una tarea de implementación separada; no inferir aprobación de pantalla productiva por la elección de maqueta.
