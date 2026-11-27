# H5 V6 · corrección candidata de Progreso

**Estado:** ocho vistas principales candidatas; no aprobación de Marcos ni integración. Responde solo a `AUDITORIA-CLAUDE-H5-V5.md` sobre Progreso 01–04. Fotos 05–08 de V5 conservan su PASS de archivo y no se modifican; Recordatorios 09–10 queda para otro lote. Sin generación pagada, créditos externos, video ni cambios a `src`.

La referencia de barra es `assets/ui/revision-editorial-2026-11-26/aprobados/03-progreso-claro.png`: casa, barras llenas, persona, engranaje; activo verde subrayado; Registrar centrado con las demás etiquetas. El hero reutiliza exactamente `aprobados/23-progreso-hero-rd.png` sin editar. Pantalla, textos, iconos y controles son [HTML](progreso-correccion-v6.html) y [CSS](progreso-correccion-v6.css) editables; los PNG son capturas de revisión.

| ID | Modo / estado | Claro 390 | Oscuro 390 |
| --- | --- | --- | --- |
| H5-V6-01/02 | Estándar, semana sin registros | [Claro](renders-progreso-v6/h5-v6-standard-normal-light-390-top.png) | [Oscuro](renders-progreso-v6/h5-v6-standard-normal-dark-390-top.png) |
| H5-V6-03/04 | Avanzado, herramientas y Comparar bloqueado | [Claro](renders-progreso-v6/h5-v6-advanced-normal-light-390-bottom.png) | [Oscuro](renders-progreso-v6/h5-v6-advanced-normal-dark-390-bottom.png) |
| H5-V6-05/06 | Estándar, error parcial de lectura | [Claro](renders-progreso-v6/h5-v6-standard-error-light-390-top.png) | [Oscuro](renders-progreso-v6/h5-v6-standard-error-dark-390-top.png) |
| H5-V6-07/08 | Avanzado, error parcial de lectura | [Claro](renders-progreso-v6/h5-v6-advanced-error-light-390-top.png) | [Oscuro](renders-progreso-v6/h5-v6-advanced-error-dark-390-top.png) |

Hay controles `top/middle/bottom` para cada modo, estado y tema a 390 × 844 y 320 × 700, 48 PNG a 2× en [renders-progreso-v6](renders-progreso-v6/). Las vistas `middle` prueban que «Registrar peso» y «Crear meta» quedan disponibles por desplazamiento, aun con la nota de error. La barra permanece fija. Manifiesto: [SHA256SUMS-H5-V6.txt](SHA256SUMS-H5-V6.txt), SHA-256 del manifiesto `3b04b82d1a5be19d924e283f1c4ea328499f950dd0a7ced0d4abe583cc9bbc70`.

## Fixture y paridad funcional

- **Estándar:** `useAdvanced()` falso; sin Medidas ni Fotos. **Avanzado:** `useAdvanced()` verdadero, `goals` presente y `advancedStats` falso; aparecen las dos rutas reales y `compare.lockedTitle/lockedBody`. La tarjeta bloqueada no afirma que la persona pueda comparar sin derecho.
- En todas las muestras, los últimos siete días se leyeron correctamente y carecen de pesajes y series. `Peso (kg)` fija la unidad del *fixture*; la app sustituye por la unidad real del usuario. El vacío y botón son los literales `editorial.weightNone` («Aún no hay pesos registrados esta semana.») y `editorial.weightAdd` («Registrar peso»). No hay línea ni cifra de tendencia inventada.
- **Error** significa que falló `loadRange` mientras `loadWeek7` y metas estaban leídos. Por eso conserva los vacíos válidos de siete días; no representa el primer fallo de `loadWeek7`. Se usa el literal `progress.loadError` («No pudimos leer tu progreso. No se cambió nada.») y `common.retry` («Reintentar»). La acción debe volver a cargar `loadWeek`, `loadWeek7` y `loadRange`, como en `progress.tsx`; los botones del HTML son de muestra y no ejecutan la app.
- Las filas usan `measurements.title/rowHint`, `progressPhotos.title/rowHint` y `compare.lockedTitle/lockedBody` exactos de `es.ts`. El rótulo de modo y los tres sobrelíneas editoriales son anotaciones de esta referencia; Claude no debe añadirlos al producto sin aprobar el copy. Las rutas de Medidas, Fotos y Registrar peso son `/measurements`, `/progress-photos` y `/weight`.

## Recordatorios · siguiente lote independiente

Conservar `/reminders` como pantalla apilada desde Ajustes. Además del estado desactivado mostrado en V5, faltan: web `access === 'unavailable'` con `reminders.access.webTitle/webText` y sin prometer avisos; bloqueado con `blockedTitle/blockedText` y «Abrir ajustes»; concedido con `grantedTitle` y el texto real que corresponda a `noneOn`, `planned` o `nothingPlanned`. Distinguir día activo/inactivo y no permitir apagar el último día. Evitar texto añadido tras `offText`. Esto es lista de producción, **no** diseño ni prueba de permisos.

## Evidencia y límites

[render-progreso-v6.py](render-progreso-v6.py) exportó 48/48 PNG a 2× con Chrome local. [check-progreso-v6.py](check-progreso-v6.py) pasó 16/16 estados de navegador: foto local, anchura sin recorte horizontal, error/copy exactos, controles de 48 px, barra alineada, acceso condicional y tarjeta inferior desplazable. El autor abrió una selección de capturas 390 y 320 en ambos temas, al inicio, medio y final; el pase de producto independiente abrió y verificó 48/48. Inspección estática y navegador local; no se ha probado esta V6 en la app, teléfono, texto ampliado, lector de pantalla ni acción real. El trabajo nativo pendiente de H4 no cambia.
