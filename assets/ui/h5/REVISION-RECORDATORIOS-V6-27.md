# H5 · Recordatorios V6 · candidato para revisión

Fuente funcional: Claude `a4d2c4c` (`src/app/reminders.tsx`, `src/lib/notifications.ts`, `src/lib/reminderPlan.ts`, `src/store/app.ts`, `src/i18n/es.ts` y `en.ts`). Contrato previo: `CONTRATO-RECORDATORIOS-V6-27.md`. La pantalla `/reminders` se abre desde Ajustes como ruta apilada con Atrás, sin barra inferior.

## Entrega

- Fuente editable: `recordatorios-estados-v6.html` y `recordatorios-estados-v6.css`. Texto, vectores y controles quedan separados; las capturas no son la interfaz de producción.
- 96 PNG a escala 2× en `renders-recordatorios-v6/`: web, sin decisión de permiso, bloqueado y concedido × ES/EN × claro/oscuro × 320/390 × desplazamiento arriba/medio/abajo. El manifiesto `SHA256SUMS-H5-REMINDERS-V6.txt` identifica cada archivo.
- Ocho imágenes de revisión principal: `h5-v6-reminders-{web,off,blocked,granted}-es-{light,dark}-390-top.png`. El tramo central a 320 muestra Cena, Agua y Descanso; el inferior muestra Días y la ayuda.
- Las preferencias web y bloqueadas con Desayuno encendido y domingo inactivo representan datos guardados de ejemplo. Su aviso «no suena» es visible. En los otros dos estados todos los interruptores están apagados y los siete días seleccionados, como en los valores por defecto. «Notificaciones permitidas» usa `noneOn`; no se inventó una cantidad programada.

## Decisiones de lectura

- El texto de los días cambia en esta propuesta a «Días seleccionados…» / «Selected days…». Las cadenas vigentes `daysAll/daysSome` prometen que suenan incluso sin acceso. Se pide revisión de producto a Claude antes de implementarlas; esta maqueta no modifica el i18n de la app.
- `off` es permiso nativo todavía no decidido; el botón se rotula «Activar notificaciones» / «Turn on notifications». `blocked` ofrece «Abrir ajustes» / «Open settings». Web no presenta acción de permisos. Ningún botón de la maqueta hace una llamada real.
- El selector mantiene un día como mínimo en el contrato; la maqueta enseña seleccionado e inactivo. El cambio de día por sí solo no habilita notificaciones.
- Tipografía Source Serif 4 para titulares e IBM Plex Sans para controles, fondo mate crema/bosque, terracota moderada, cuerpo mínimo de 16 px y objetivos de 48 px. Claro y oscuro conservan la misma jerarquía.

## Verificación y límite

`python assets/ui/h5/render-recordatorios-v6.py` exportó 96 PNG de Chrome local. `python assets/ui/h5/check-recordatorios-v6.py` pasó 32/32 combinaciones de estado, idioma, tema y ancho: títulos de acceso, CTA condicional, ancho sin desbordamiento, mínimo de texto, interruptores, siete días, aviso solo en fila activada, Agua visible en el tramo central y alcance del final por desplazamiento. Se abrieron visualmente muestras de arriba, medio y abajo; ver `TRIPLE-QA-RECORDATORIOS-V6-27.md` para el alcance de cada auditor.

**Estado:** candidato visual, pendiente de aprobación de Marcos y auditoría/integración de Claude. No se probaron permisos, programación, pulsaciones reales, teléfono, accesibilidad nativa ni envío de notificaciones. No se usaron créditos de imagen o video.
