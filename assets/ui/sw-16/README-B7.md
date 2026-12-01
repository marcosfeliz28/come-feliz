# SW-16 · B7

Revisión solicitada por Marcos: la opción B sube de seis a siete destinos.

Destinos: **Macros · Progreso · Entrenar · Añadir · Planes · Coach · Ajustes**.

- 360 y 394 dp, claro y oscuro, letra «Muy grande».
- Siete celdas de ancho uniforme; alto táctil 72 dp.
- Rótulos visuales acortados donde hace falta; `aria-label` conserva el nombre completo.
- Se reutilizan los WebP fotorrealistas instalados en `assets/icons/tabs/`.
- El destino activo se distingue por superficie, borde y color.
- No es barra deslizable y ningún destino queda oculto.

Riesgo documentado: siete destinos exceden la recomendación habitual de 3–5 y dejan unos 51 dp por celda a 360. Esta es una maqueta previa a programación y prueba real.
