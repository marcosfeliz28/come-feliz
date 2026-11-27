# Auditoría Claude · H5 V5 (Progreso, Fotos y Recordatorios)

**Alcance.** Revisión de archivos, no prueba de la app ni de un teléfono. Se leyó `REVISION-PROGRESO-FOTOS-RECORDATORIOS-V5-27.md`, el HTML/CSS fuente y `TRIPLE-QA-H5-V5-27.md`. Se abrieron con Read los PNG de 390 (Progreso Avanzado inferior, Progreso estándar, Fotos nativo, Fotos web y Recordatorios, en claro y oscuro) y una muestra de controles a 320 (Recordatorios inferior claro, Fotos nativo oscuro, Progreso Avanzado inferior claro). No se abrieron los 50 PNG uno por uno. Se cotejó con `src/app/(tabs)/progress.tsx`, `src/app/progress-photos.tsx`, `src/app/reminders.tsx`, `src/lib/notifications.ts`, `src/lib/tiers.ts`, `src/i18n/es.ts` y `docs/PRIVACIDAD.md`. No se tocó `src/` ni se hizo commit.

## ¿Se corrigió lo de la auditoría anterior (Progreso 19/20)?

| Hallazgo previo | Estado | Nota |
| --- | --- | --- |
| «Fotos y avisos» no era una ruta real | **Corregido** | Fotos es `/progress-photos` (existe). Recordatorios es `/reminders`, con acceso real desde Ajustes (`settings.tsx:352`). No se inventa tarjeta en Progreso. |
| Faltaba el control del modo Avanzado | **Corregido** | 03/04 no muestran Medidas ni Fotos; 01/02 sí. Coincide con `useAdvanced()` en `progress.tsx:313-322`. |
| No decía que la web no guarda fotos | **Corregido** | 07/08 usan el título literal `progressPhotos.webTitle` y no muestran cámara ni galería. |
| Error 17/18 inexistente | **NO corregido** | V5 no tiene estado de error de lectura. El HTML no contiene ninguna aparición de «No pudimos», «Reintentar» ni error. Ver issue 1. |

## Tabla por ID

Criterio común: legibilidad ≥16 px (CSS: 16 px en cuerpo y etiquetas de barra; solo «TU SEGUIMIENTO» baja a 13 px), sin recortes en las capturas 320 abiertas, sin cifras de ejemplo (todo son estados vacíos o valores de `DEFAULT_REMINDERS`), sin enfoque solo de bajar de peso, sin «garantizado» afirmativo ni promesas de privacidad no verificadas, sin Marcos como médico o nutricionista.

| ID | Veredicto | Hallazgo concreto | Ruta / clave |
| --- | --- | --- | --- |
| H5-V5-01 Progreso Avanzado, claro | **REVISAR** | (a) Sin estado de error con «Reintentar». (b) La barra inferior no coincide con la V2 aprobada: iconos de otra familia (calendario con punto, gráfico de barras, caja del coach, engranaje; la V2 usa casa, barras rellenas, persona, engranaje) y activo en terracota en vez de verde con subrayado; «Registrar» queda más bajo que las otras etiquetas. El documento dice haber corregido los «pictogramas ajenos», pero no se cumple. (c) Copy inventado que no está en i18n: «Herramientas del modo Avanzado», «Mis medidas · Registra solo las que quieras seguir», «Abre tus fotos guardadas en este teléfono». Lo real es `measurements.title/rowHint` («Medidas», «Cintura, cadera, pecho, brazo, muslo y cuello») y `progressPhotos.rowHint` («Privadas, solo en este teléfono»). (d) Falta la tarjeta bloqueada `compare.lockedTitle` que `progress.tsx` muestra en Avanzado sin `advancedStats`. Lo bueno: sin cifras, sin encuadre de adelgazar, 16 px, nada recortado a 320. | `/(tabs)/progress` · `progress.loadError`, `common.retry`, `measurements.rowHint`, `progressPhotos.rowHint`, `compare.lockedTitle` |
| H5-V5-02 Progreso Avanzado, oscuro | **REVISAR** | Los mismos cuatro puntos que 01. El contraste en oscuro es correcto (título crema, botón «7 días» crema con texto oscuro). | igual que 01 |
| H5-V5-03 Progreso estándar, claro | **REVISAR** | Gating correcto: sin Medidas ni Fotos. Faltan el estado de error y la barra V2 (mismo hallazgo b de 01). Estados vacíos honestos («Aún no hay pesos para mostrar»). El tono «Sigue lo que importa a tu ritmo» no es solo de pérdida de peso. | `useAdvanced()` falso · `progress.loadError` |
| H5-V5-04 Progreso estándar, oscuro | **REVISAR** | Igual que 03. | igual que 03 |
| H5-V5-05 Fotos nativo vacío, claro | **PASS** | Botones reales «Tomar foto» y «De la galería», vacío literal `progressPhotos.empty`, botones de unos 52 px. No afirma nada sobre iCloud ni Google (coherente con `PRIVACIDAD.md`, donde sigue «A VERIFICAR»). Reservas menores: omite la nota de privacidad real `progressPhotos.privacy`, que la pantalla sí muestra y que es larga; y la frase «Después podrás guardarla o compartirla» es nueva y coincide con la acción `save` (compartir del sistema). Faltan estados con fotos, «Antes y ahora», eliminar y permiso de cámara denegado (`progressPhotos.cameraDenied`). Hay que implementarlos aunque no estén en la muestra. | `/progress-photos` (nativo) · `progressPhotos.take/pick/empty/privacy/cameraDenied` |
| H5-V5-06 Fotos nativo vacío, oscuro | **PASS** | Igual que 05. En 320 oscuro, el texto se parte en líneas y nada se corta. | igual que 05 |
| H5-V5-07 Fotos web, claro | **PASS** | Es lo que pide el código: `WEB` muestra `webTitle` literal, sin cámara ni galería, y no dice que la persona no tenga fotos. El texto de apoyo («Usa Come Feliz en tu iPhone o Android…») es una paráfrasis de `progressPhotos.webText`: conviene usar la clave literal. También falta la línea `progressPhotos.privacy`, que la web sí muestra. | `/progress-photos` (web) · `progressPhotos.webTitle/webText` |
| H5-V5-08 Fotos web, oscuro | **PASS** | Igual que 07. | igual que 07 |
| H5-V5-09 Recordatorios, claro | **REVISAR** | Honesto en lo que muestra: interruptores apagados y horas 08:00 / 12:30 / 19:00, agua cada 2 h, descanso 22:00–07:00, tal como `DEFAULT_REMINDERS`. «La hora elegida no garantiza que suenen…» usa «garantiza» en negativo, así que no rompe la regla. Pero (a) faltan los estados que el código sí tiene: web (`access === 'unavailable'` → `reminders.access.webTitle` «En la web no hay notificaciones», que es el caso hermano de Fotos web), bloqueado con «Abrir ajustes» y concedido (`grantedTitle`, recordatorios preparados). El diseño solo cubre «desactivado». (b) El texto extra tras `offText` no está en i18n. (c) Los siete chips de días aparecen todos en verde sólido, de modo que no se distingue «seleccionado» de «botón»; falta ver uno apagado. (d) Es pantalla apilada sin barra inferior, lo cual es correcto. A 320 los controles de 48 px y las dos filas de días (4+3) se ven completos. | `/reminders` · `reminders.access.offTitle/offText/webTitle/blockedTitle/openSettings/grantedTitle`, `notificationAccess()` |
| H5-V5-10 Recordatorios, oscuro | **REVISAR** | Igual que 09. Contraste correcto. | igual que 09 |

**Totales: 4 PASS (05–08) y 6 REVISAR (01–04, 09–10).**

## Reglas de marca y privacidad

- No aparece Marcos, ni como médico ni como nutricionista, ni hay promesas de resultado. No hay «garantizado» afirmativo.
- Privacidad: V5 no hace afirmaciones nuevas. Evita deliberadamente iCloud, Google y EXIF, que `PRIVACIDAD.md` marca «A VERIFICAR». Al implementar, usar las claves existentes y no reescribirlas con promesas más fuertes.
- Números ilustrativos: no hay cifras de persona. Las horas son valores por defecto reales y no necesitan la etiqueta «Ejemplo».

## Issues principales

1. **Falta el estado de error de Progreso (no corregido).** `progress.tsx:59,171` ya muestra `ErrorNote` con `progress.loadError` («No pudimos leer tu progreso. No se cambió nada.») y `common.retry` («Reintentar»), que vuelve a cargar `loadWeek`, `loadWeek7` y `loadRange`. V5 no lo dibuja, y el ID 17/18 de la auditoría anterior sigue abierto. Añadir una variante de 03/04 y 01/02 con ese texto literal, el botón «Reintentar», ≥48 px, y el resto del contenido sin cambios.
2. **Barra inferior distinta de la V2 aprobada.** Iconos, color activo (terracota en lugar de verde con subrayado) y alineación de «Registrar» no coinciden con `aprobados/03-progreso-claro.png`. Esto contradice lo que afirma el documento. Rehacer la barra desde los mismos activos que la V2.
3. **Copy inventado en vez de las claves i18n.** «Herramientas del modo Avanzado», «Mis medidas…», «Abre tus fotos…», la paráfrasis de `webText` y los textos añadidos en Recordatorios no existen en `es.ts`. Usar las claves reales, o declarar explícitamente cuáles son textos nuevos que Claude debe añadir.
4. **Recordatorios cubre un solo estado de permiso.** Faltan web (`reminders.access.webTitle`), bloqueado con «Abrir ajustes» y concedido, además de un día apagado en el selector. Con web sin notificaciones, es el mismo patrón que Fotos web.
5. **Menores.** (a) En Avanzado sin `advancedStats` la app muestra `LockedCard` de comparar, y V5 no. (b) Fotos omite la nota `progressPhotos.privacy` y los estados con fotos, eliminar y cámara denegada. (c) «TU SEGUIMIENTO» usa 13 px (menos de 16). (d) Esta revisión no cubre texto ampliado, permisos nativos, notificaciones programadas ni teléfono real: queda para la prueba en dispositivo.
