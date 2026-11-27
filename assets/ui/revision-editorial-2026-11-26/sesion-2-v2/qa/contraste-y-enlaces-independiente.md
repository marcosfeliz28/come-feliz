# Contraste, controles y enlaces · revisión del DOM

27 nov 2026 · Revisor: `editorial_supplements`. Se releyeron el skill y el prompt por pieza. Sus hashes y los de los seis archivos de implementación revisados están en [el registro JSON](contraste-y-enlaces-independiente.json).

**Resultado: PASS en el alcance comprobado.** No encontré texto funcional activo por debajo de 4,5:1 ni fronteras necesarias de controles activos por debajo de 3:1 en las once vistas, ambos temas e idiomas. Se conservan dos enlaces de entrega todavía pendientes de crear por root; están identificados como tales y no se contabilizan como defectos de implementación.

## Método y alcance

Chromium, DOM real servido por HTTP local, 390×844 y movimiento reducido; 44 combinaciones (once páginas × dos paletas × ES/EN). Se comprobaron colores calculados, transparencias de las capas ancestrales y extremos de degradados de botones. Se incluyeron texto del contenido con scroll, campos y placeholders. Los pies de foto están fuera de los píxeles fotográficos; no hubo que atribuir un color uniforme falso a una imagen bajo el texto.

Para fronteras funcionales se evaluó la separación que realmente identifica el control: borde o superficie rellena respecto al exterior. No se exigió 3:1 al bisel interno, una sombra o el contorno decorativo de una tarjeta. Los enlaces discretos identificados por texto/subrayado no necesitan un rectángulo adicional. El foco se comprobó con modalidad de teclado y `:focus-visible`.

No se exportó PNG/PDF, no se modificó UI, fuentes, módulos, `src` ni catálogo. Este es un cálculo técnico del CSS compartido de root; el revisor había contribuido al submódulo de suplementos y declara esa procedencia. No sustituye el pase visual de otros agentes ni acredita cumplimiento total de WCAG, tacto, lector de pantalla, app, teléfono o impresión.

## Mediciones observadas

| Comprobación | Claro | Oscuro | Criterio aplicado |
|---|---:|---:|---|
| Peor contraste de texto activo entre los pares observados | 4,986:1 | 7,103:1 | ≥4,5:1 para texto funcional |
| Peor frontera necesaria de control activo | 4,123:1 | 5,848:1 | ≥3:1 |
| Peor contraste del foco medido respecto al exterior | 4,986:1 | 9,804:1 | Anillo distinguible; ≥3:1 |
| Anillo de foco | 3 px, desplazamiento 4 px | 3 px, desplazamiento 4 px | Estado visible con teclado |
| Texto de Enviar deshabilitado | 5,118:1 | 7,103:1 | Se registra aunque el control inactivo está exento del umbral de texto de WCAG |
| Menor tamaño de texto observado | 16 px | 16 px | ≥16 px del encargo |

El peor texto claro observado corresponde al terracota sobre el fondo crema; el peor oscuro, a metadatos sobre la burbuja verde. El campo de búsqueda y el control de avisos fijan los mínimos de frontera anotados. El placeholder usa tinta secundaria explícita, sin gris de navegador. En radio seleccionado se comprobó el contraste del marcador y la superficie; el borde interno sobre su propia cara no se trató erróneamente como frontera externa.

El degradado y las sombras del botón no cambian el color de texto al pulsar; el estado pulsado comprime la elevación. Las comprobaciones de 48/52 px, 320 px y texto ampliado corresponden al otro control de QA de root/auditor A; aquí no se extienden por inferencia.

## Enlaces locales

Se resolvieron desde `revision.html` y se pidieron por HTTP local:

- Recuento de solicitudes: 200.
- `.agents/skills/come-feliz-editorial/SKILL.md`: 200; la ruta relativa sube correctamente cuatro niveles.
- `index.html`, `editorial.css`, `core.js` y los tres módulos: 200.
- `galeria.html` y `ENTREGA.md`: 404 en este momento, **pendientes esperados de root**, según el encargo de esta revisión. Deben comprobarse nuevamente tras crearlos antes de la entrega final.

El catálogo conserva búsqueda/categoría al ir a una de las dos fichas modeladas y volver. Las otras referencias no fingen navegación de detalle. No se detectaron errores JS en las 44 combinaciones.

## Fuentes oficiales y contenido visible

Las dos URL oficiales usadas son [MedlinePlus: Blue-Green Algae](https://medlineplus.gov/druginfo/natural/923.html) y [NCCIH: Valerian](https://www.nccih.nih.gov/health/valerian). Ambas respondieron HTTP **200**, sin redirección de dominio, mediante el acceso HTTPS configurado del entorno. La solicitud directa del cliente de Playwright falló por conectividad IPv6 del contenedor (`ENETUNREACH`); ese fallo no se convirtió en un supuesto enlace roto. El JSON conserva ambos resultados y el método válido de comprobación.

La fecha visible está rotulada **Consultada / Accessed**, no revisada por un médico. La evidencia y el enlace oficial son adyacentes. El módulo indica que el nivel es clasificación informativa del catálogo, no recomendación de uso. No atribuye un título médico a Marcos ni una revisión clínica o nutricional ya realizada.

Se inspeccionaron las 512 etiquetas visibles del catálogo, en ambos idiomas: sin marca comercial mostrada ni cantidades de uso/dosis. El ID interno `zma` conserva el dato fuente, pero se presenta con el nombre genérico de la mezcla y no como marca. El escaneo de once vistas y ambos idiomas no encontró promesas de garantía, fertilidad/posparto ni afirmaciones de validación clínica. Los números de precio, duración, conteos e ingredientes como B6 no son dosis y no se marcaron como tales. No se usaron nombres de clientes reales.

El código de esta maqueta no llama a APIs de envío, compra o grabación. El enlace `mailto:` de devoluciones se limita a la acción del usuario y conserva la dirección configurada; no envía un correo por sí solo.

## Pendientes concretos del cierre

1. Root crea galería y entrega y verifica que ambos enlaces cambien a 200.
2. Si cambia CSS/core/módulos después de este pase, cotejar hashes y repetir los casos afectados. El informe no hereda validación de una versión nueva.
3. Mantener separadas esta verificación técnica, la auditoría visual por archivo, la aprobación de Marcos y las pruebas reales de app/dispositivo.

## Anexo de alcance · única corrección posterior del core

Root añadió `figcaption` al selector de `CF.applyTextScale`. Comprobé la delta exacta por bytes: sustituir una sola ocurrencia `,dd,figcaption` por `,dd` en el archivo actual reconstruye exactamente el SHA anterior.

- Core del pase de contraste: `2c83b1946961a59f087a213e5f5e889a7961eda1f960dad33fc0236dda449782`.
- Core con el ajuste de pies: `22c540d92d1cd81a969e0ee7282c850b6d64f80c3a06cd0ff00e0fc846176ede`.
- No se cambian tokens de color ni estilo nominal; se amplía el conjunto de nodos al que se aplica la escala tipográfica seleccionada.

Además de la verificación DOM de root/auditor A, comprobé de forma independiente las **16 combinaciones que contienen `figcaption`**: Coach y Espirulina × claro/oscuro × ES/EN × 320/390, con escala al 200 %. Todos los pies calcularon **32 px**, conservaron su tinta secundaria y no tuvieron desborde horizontal de su caja ni del viewport. Ningún error JS. Plan no contiene fotografía en esta versión y no se inventó un pie para completar una cuenta. Esto extiende el alcance del pase anterior solo en la delta; el informe no afirma nuevas exportaciones ni impresión/dispositivo.

Volví a pedir los dos enlaces de cierre: `ENTREGA.md` responde **200**; `galeria.html` sigue **404 pendiente esperado**, hasta que root termine sus 42 exportaciones y construya esa galería. El JSON guarda los hashes, las 16 mediciones y el resultado de ambos enlaces como `postReviewDeltas` sin borrar la medición histórica.
