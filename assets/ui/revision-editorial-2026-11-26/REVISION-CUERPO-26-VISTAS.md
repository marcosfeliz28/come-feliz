# Cuerpo completo: 13 zonas en claro y oscuro

Estas 26 vistas HD son **candidatas de revisión** exportadas desde el [selector editable](selector-13-zonas.html) con fotos y anatomías que ya estaban en `assets/`. Cada pantalla es 390 × 844 a escala 2 (PNG de 780 × 1688). No son 26 imágenes nuevas generadas ni sustituyen al atlas 3D real. El estado de las fuentes se indica por zona; la nueva composición requiere revisión de Marcos antes de integrarse.

| Zona / ID | Claro | Oscuro | Fuentes visuales |
| --- | --- | --- | --- |
| Deltoides · `deltoids` | [HD](renders/zonas/zona-deltoids-light.png) | [HD](renders/zonas/zona-deltoids-dark.png) | Fuentes aprobadas; Claude reportó detalle conectado en `241ce8a` |
| Pectorales · `pectorals` | [HD](renders/zonas/zona-pectorals-light.png) | [HD](renders/zonas/zona-pectorals-dark.png) | Aprobadas; detalle conectado por Claude |
| Bíceps · `biceps` | [HD](renders/zonas/zona-biceps-light.png) | [HD](renders/zonas/zona-biceps-dark.png) | Fuentes aprobadas; detalle conectado, medallón corregido en `96a0e21` |
| Tríceps · `triceps` | [HD](renders/zonas/zona-triceps-light.png) | [HD](renders/zonas/zona-triceps-dark.png) | Fuentes aprobadas; Claude reportó detalle conectado en `241ce8a` |
| Antebrazos · `forearms` | [HD](renders/zonas/zona-forearms-light.png) | [HD](renders/zonas/zona-forearms-dark.png) | Fuentes aprobadas; Claude reportó detalle conectado en `241ce8a` |
| Abdomen · `abs` | [HD](renders/zonas/zona-abs-light.png) | [HD](renders/zonas/zona-abs-dark.png) | Aprobadas; detalle conectado por Claude |
| Oblicuos · `obliques` | [HD](renders/zonas/zona-obliques-light.png) | [HD](renders/zonas/zona-obliques-dark.png) | Pendiente de aprobación |
| Dorsales · `lats` | [HD](renders/zonas/zona-lats-light.png) | [HD](renders/zonas/zona-lats-dark.png) | Aprobadas; usa hero 21, excluye 34 rechazado |
| Lumbares · `lowerBack` | [HD](renders/zonas/zona-lowerBack-light.png) | [HD](renders/zonas/zona-lowerBack-dark.png) | Pendiente de aprobación; estado sin ejercicio nominal |
| Glúteos · `glutes` | [HD](renders/zonas/zona-glutes-light.png) | [HD](renders/zonas/zona-glutes-dark.png) | Aprobadas; detalle conectado por Claude |
| Cuádriceps · `quads` | [HD](renders/zonas/zona-quads-light.png) | [HD](renders/zonas/zona-quads-dark.png) | Pendiente de aprobación |
| Isquiotibiales · `hamstrings` | [HD](renders/zonas/zona-hamstrings-light.png) | [HD](renders/zonas/zona-hamstrings-dark.png) | Aprobadas; usa corrección 28b |
| Pantorrillas · `calves` | [HD](renders/zonas/zona-calves-light.png) | [HD](renders/zonas/zona-calves-dark.png) | Aprobadas; detalle conectado por Claude |

## Control visual

Se cargaron las 26 vistas y se comprobó que tienen 780 × 1688 px y que sus 26 rutas de foto y anatomía existen. Inspeccioné las trece zonas al menos en un tema. En Oblicuos el medallón cubría la cara: lo moví a la derecha y reexporté ambos temas. Lumbares mantiene el estado sin ejercicios específicos verificados. Los nombres y el conteo de 13 zonas son visibles; la lista interior desplaza por encima de la barra fija. No hay prueba en teléfono, lector de pantalla ni validación anatómica clínica.

Un supervisor independiente abrió las 26 capturas: confirmó los 13 IDs por dos temas, 26 fuentes presentes, nombres y acentos, y que ningún medallón tapa rostro, manos ni músculo principal. Señaló solo proximidad leve del medallón al brazo en Lumbares, sin ocultación material. Este control es de capturas, no de app.

**Costo:** cero créditos y cero videos nuevos. Las 122 variantes MP4 existentes siguen siendo responsabilidad de la conexión de Claude.

**Estado cotejado el 27 de noviembre:** `DETAIL_ZONES` en la rama de Claude contiene 10 zonas con detalle editorial; Oblicuos, Lumbares y Cuádriceps siguen fuera de esa lista. Los recursos de brazos ya se conectaron según Claude y el recorte de Bíceps pasó QA web en `96a0e21`; ver `QA-CLAUDE-ZONAS-27B.md` para el halo oscuro pendiente. Esta actualización de integración no aprueba por sí sola las 26 composiciones nuevas del selector ni sustituye la prueba en teléfono.
