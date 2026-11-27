# Auditoría Claude · H5 V6 (Progreso y Recordatorios)

**Alcance.** Esto es una revisión de archivos, no una prueba de la app ni de un teléfono. Se leyeron `REVISION-PROGRESO-V6-27.md`, `REVISION-RECORDATORIOS-V6-27.md`, los CSS/HTML fuente (tamaños de fuente) y la auditoría previa `AUDITORIA-CLAUDE-H5-V5.md`. Se abrieron con Read los PNG de 390 de Progreso (estándar normal claro arriba y abajo, estándar error claro, avanzado normal oscuro abajo, avanzado error oscuro) y de Recordatorios (web claro, desactivado oscuro, bloqueado claro, concedido oscuro, más web oscuro abajo), además de tres controles a 320 (Progreso avanzado error claro arriba; Recordatorios desactivado claro abajo). Se comparó con la barra aprobada `aprobados/03-progreso-claro.png`, con `src/app/(tabs)/progress.tsx`, `src/components/progresoEditorial.tsx`, `src/app/reminders.tsx`, `src/lib/notifications.ts` (`NotificationAccess = granted | undetermined | blocked | unavailable`) y `src/i18n/es.ts`. No se abrieron los 144 PNG uno por uno. No se tocó `src/` ni se hizo commit.

## ¿Se corrigieron los REVISAR de V5?

| Punto de V5 | Estado | Nota |
| --- | --- | --- |
| Error de lectura con «Reintentar» | **Corregido** | Textos literales `progress.loadError` («No pudimos leer tu progreso. No se cambió nada.») y `common.retry`. Va arriba de las tarjetas, el botón mide unos 48 px y el contenido válido sigue debajo, igual que `progress.tsx:171`. |
| Barra inferior = V2 aprobada | **Corregido** | Casa, barras llenas, persona y engranaje; activo en verde con subrayado; «Registrar» alineado. A 320 las etiquetas son de 16 px. |
| Copy inventado | **Parcial** | Medidas, Fotos, Comparar bloqueado, `weightNone/weightAdd`, «Escena ilustrativa» y «Cada paso cuenta.» salen de `es.ts`. Siguen inventados «Movimiento esta semana», «Sin series registradas.», «Herramientas» y las sobrelíneas (ver issues). |
| Recordatorios: web, sin decidir, bloqueado y concedido | **Corregido** | Los cuatro estados usan `webTitle/webText`, `offTitle/offText/activate`, `blockedTitle/blockedText/openSettings` y `grantedTitle/noneOn`, literales. |
| Día apagado en el selector; «TU SEGUIMIENTO» menor de 16 px | **Corregido** | Se ve «dom» inactivo. El rótulo de modo pasó a 16 px (el `11px` compacto se anula después en el CSS). |

## Progreso V6 (commit 7854bb9)

IDs según `REVISION-PROGRESO-V6-27.md`. Cada ID incluye claro y oscuro.

| ID | Veredicto | Hallazgo | Ruta / clave |
| --- | --- | --- | --- |
| H5-V6-01/02 Estándar, semana sin registros | **REVISAR** | Barra, hero, «Peso (kg)», vacío de peso y «Crear meta» correctos y de 16 px o más. Pero la tarjeta de movimiento no es la real: la app titula `editorial.movementWeekTitle` («Movimiento»), muestra «Series (7 días)» y «Días con actividad», y cuando no hay peso ni series añade `NoRecordsCard` (`emptyTitle` «Aún no hay registros reales» + `emptyText`). V6 usa «Movimiento esta semana» y «Sin series registradas.», que no existen en `es.ts`, y omite `NoRecordsCard`. Las sobrelíneas «ESTÁNDAR», «TUS REFERENCIAS» y «ACTIVIDAD» no están en el producto (el documento lo declara). | `/(tabs)/progress` · `editorial.movementWeekTitle/movementWeekSets/movementWeekDays/emptyTitle/emptyText` |
| H5-V6-03/04 Avanzado, Medidas, Fotos y Comparar bloqueado | **REVISAR** | Gating correcto: Medidas y Fotos solo en Avanzado, con `measurements.rowHint` y `progressPhotos.rowHint` literales, y `compare.lockedTitle/lockedBody` exactos y sin prometer acceso. Reservas: (a) el encabezado «Herramientas» no está en `progress.tsx`, que dibuja la tarjeta de filas sin título (`tools.title` lo usa `AdvancedTools`, otra pantalla); (b) la app muestra además, a todos los modos, siete filas Mes, Constancia, Hábitos, Logros, Suplementos, Entrenar y Rutinas (`progress.tsx:301-309`), y V6 las omite; (c) mismo problema de copy de movimiento que 01/02. | `/measurements`, `/progress-photos` · `measurements.*`, `progressPhotos.*`, `compare.lockedTitle/lockedBody`, `tools.title` |
| H5-V6-05/06 Estándar, error de lectura | **PASS** | Es el punto que V5 no corregía. `progress.loadError` y «Reintentar» literales, icono más texto (no solo color), botón de 48 px, contraste correcto en claro y oscuro, y se conservan los vacíos válidos de 7 días. Hay que cablear el botón a `loadWeek`, `loadWeek7` y `loadRange` (`retry`). Aviso: el copy de movimiento inferior arrastra lo de 01/02. | `/(tabs)/progress` · `progress.loadError`, `common.retry` |
| H5-V6-07/08 Avanzado, error de lectura | **PASS** | Igual que 05/06; sin recortes a 320. Arrastra el copy de 03/04. | igual que 05/06 |

**Progreso: 4 PASS (05–08), 4 REVISAR (01–04).** En 05–08 solo se aprueba lo que V5 dejó abierto, el error y la barra; el copy de movimiento y «Herramientas» se corrigen en todo el lote.

Marca y honestidad: sin cifras de ejemplo (todo son vacíos), sin «garantizado», sin encuadre de adelgazar («Cada paso cuenta.»), sin Marcos ni médico ni nutricionista; la foto lleva «Escena ilustrativa» (`editorial.coachScene`). «Peso (kg)» es fixture (la app usa la unidad real). El hero reutiliza `23-progreso-hero-rd.png`, distinto del hero de `03-progreso-claro.png`: es el que declara el diseño, no es un fallo.

## Recordatorios V6 (`REVISION-RECORDATORIOS-V6-27.md`)

El estado «sin decidir» (`off`) corresponde a `access === 'undetermined'` del código. Cada ID incluye español e inglés.

| ID | Veredicto | Hallazgo | Ruta / clave |
| --- | --- | --- | --- |
| Web, claro | **PASS** | `webTitle/webText` exactos, sin botón de permisos (como `AccessCard` para `unavailable`). La fila de Desayuno activa dice «En la web no suena» (`status.web`), así que no se promete nada. Todo en 16 px o más; interruptores de 52×48. | `/reminders` · `access.webTitle/webText`, `status.web` |
| Web, oscuro | **PASS** | Igual. El selector de días muestra «dom» inactivo con borde visible. Contraste correcto. | igual |
| Sin decidir (`off`), claro | **PASS** | `offTitle/offText` y «Activar notificaciones» (`access.activate`). Interruptores apagados y valores por defecto 08:00, 12:30, 19:00, agua cada 2 h de 10:00 a 20:00 y descanso 22:00–07:00. | `access.offTitle/offText/activate` |
| Sin decidir (`off`), oscuro | **PASS** | Igual. El botón claro sobre fondo oscuro tiene buen contraste. | igual |
| Bloqueado, claro | **PASS** | `blockedTitle/blockedText` y «Abrir ajustes» (llama a `Linking.openSettings`). El Desayuno activo muestra «No sonará hasta que permitas las notificaciones» (`status.noPermission`): honesto. | `access.blockedTitle/blockedText/openSettings`, `status.noPermission` |
| Bloqueado, oscuro | **PASS** | Igual. | igual |
| Concedido, claro | **PASS** | `grantedTitle` más `noneOn`. No inventa un número preparado. Falta cubrir `planned_one/planned_other` y `nothingPlanned`, que el código muestra según los avisos programados. | `access.grantedTitle/noneOn/planned_*/nothingPlanned` |
| Concedido, oscuro | **PASS** | Igual. | igual |

**Recordatorios: 8 PASS, 0 REVISAR.**

Marca: sin «garantizado», sin Marcos, sin enfoque de peso. El texto nuevo «Días seleccionados: todos. Toca un día para quitarlo.» y «Días seleccionados: los marcados. Siempre queda al menos uno.» no está en `es.ts`. Lo declara el documento y es más honesto que `daysAll/daysSome` (que dicen «Suenan…» aunque no haya permiso). Es una propuesta de copy que debe decidir y reflejar Claude en `es.ts` y `en.ts`, no una maqueta que se pueda copiar tal cual.

## Issues principales

1. **Copy de movimiento inventado en Progreso (01–08).** «Movimiento esta semana» y «Sin series registradas.» no existen. La app usa `editorial.movementWeekTitle` («Movimiento»), «Series (7 días)» y «Días con actividad». Hay que dibujar también `NoRecordsCard` cuando no hay peso ni series (`progress.tsx:177`).
2. **Faltan filas reales y sobra un título en Avanzado (03/04).** La pantalla real tiene siete filas (Mes… Rutinas) que V6 omite, y la tarjeta Medidas/Fotos no lleva el título «Herramientas». El mock no representa fielmente la jerarquía. Sirve para validar el error y la barra, no como referencia completa de la pantalla.
3. **Sobrelíneas y rótulo de modo (ESTÁNDAR/AVANZADO, ÚLTIMOS 7 DÍAS, TUS REFERENCIAS, ACTIVIDAD).** Son anotaciones del documento y no deben llegar al producto sin aprobación del copy. Aparecen dentro de las capturas y pueden confundir al implementar.
4. **Recordatorios: copy de días nuevo.** Hay que aprobarlo o dejar `daysAll/daysSome`. Si se aprueba, cambiar también `en.ts`.
5. **Recordatorios: estados no mostrados.** Concedido con `planned`/`nothingPlanned`, el editor de horas y frecuencia («Editar horarios»), el descanso editable, el panel «Cómo funcionan» desplegado, `scheduleError` y `permissionDenied`. No son fallos de V6, pero hay que implementarlos con las claves reales.
6. **Límites de esta revisión.** Es una revisión de archivos: nada se probó en teléfono, con texto ampliado, con lector de pantalla, con permisos reales ni con notificaciones programadas. Los botones de las maquetas no ejecutan acciones.
