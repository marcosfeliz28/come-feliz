# SW-16 · B7

Revisión solicitada por Marcos: la opción B sube de seis a siete destinos.

Destinos: **Macros · Progreso · Entrenar · Añadir · Planes · Coach · Ajustes**.

- 360 y 394 dp, claro y oscuro, letra «Muy grande».
- Siete celdas de ancho uniforme; alto táctil 72 dp.
- Rótulos visuales acortados donde hace falta; `aria-label` conserva el nombre completo.
- Se reutilizan los WebP fotorrealistas instalados en `assets/icons/tabs/`.
- El destino activo se distingue por superficie, borde y color.
- No es barra deslizable y ningún destino queda oculto.

**Límite de producción:** siete destinos exceden la recomendación habitual de 3–5 y dejan ≈49 dp útiles por celda a 360 (≈54 dp a 394). Las etiquetas abreviadas de 12–13 px incumplen el mínimo de 16 px; esta variante solo documenta la petición de siete puntos y su costo visual. No integrar como está dibujada.

La comparación revisable completa es `index.html`, con contenidos de muestra vacíos y una revisión de teclado. No reutilizar la maqueta histórica B7 con cifras de macros: sus valores no tienen fuente y fue reemplazada por la exportación editorial verificable.
