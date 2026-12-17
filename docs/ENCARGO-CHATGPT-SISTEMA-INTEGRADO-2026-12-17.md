# Encargo para ChatGPT (Dot): sistema integrado de Come Feliz (17-dic-2026)

Pedido por Marcos Feliz. ChatGPT es el constructor. Claude diseña, revisa leyendo y integra. Ninguna fase se publica ni se despliega sin orden escrita de Marcos.

## Decisiones de Marcos (17-dic)
1. **Una sola base de datos diaria** que une macros, comidas y ejercicios (series), guardada por día.
2. **Dura un año:** cada día se borra solo a los 12 meses (en el teléfono y en el servidor).
3. **Dos controles:** (a) el coach puede bloquear los macros de un cliente y desbloquearlos; (b) la persona puede borrar su propio historial.
4. **Ejercicios:** unos 25 por zona del cuerpo como meta mínima, aunque se repitan entre zonas, marcando cada uno como **directo** o **indirecto** para esa zona.
5. **Cada ejercicio** con una **mini imagen** (miniatura de cómo empieza el ejercicio) y su nombre, también en el armado de rutinas.
6. **Planes:** al comprar un plan, la app lleva a un flujo claro. Plan de 21 días con meta **subir** o **bajar** (y mantener). Entrega dieta + protocolo de suplementación + rutina conectados a los ejercicios.
7. **Dieta descargable** como imagen muy bonita y detallada.
8. **Macros con sentido final**, inspirado en MyFitnessPal (solo ideas públicas de producto, sin copiar su diseño ni sus datos).

## Reglas que no cambian
- Marcos es **Coach de fitness y de transformación**: nunca médico ni nutricionista. Nada «garantizado». Sin promesas médicas ni de resultados.
- Chat, planes y pagos del servidor siguen **apagados**. Todo esto se construye detrás de `plansPreview`/banderas, sin encender cobros.
- No publicar, desplegar, borrar datos reales ni gastar créditos (Higgsfield: nada antes del 18-dic y solo con luz verde de Marcos; las imágenes se hacen con la versión gratis).
- RepDB nunca en tienda. No tocar la barra inferior «5 + Más». No bajar topes de `typography.tsx`. No `npx expo install`; no añadir dependencias sin avisar.
- Trabajar sobre `claude/correcciones-c51` (cabeza actual `aa9ce2f3` o posterior), en tu rama `chatgpt/visual`. Cambios de servidor y migraciones D1: proponer, no desplegar.
- Nunca editar ni borrar pruebas existentes; solo añadir. Antes de entregar: `npx tsc --noEmit`, `CI=true npx jest`, y en `server/` `npx vitest run`. Pegar el resumen.
- Cada afirmación con evidencia; lo no probado se marca NO PROBADO.

## Fases (entregar una por una; Claude revisa cada una)

### Fase 0. Inventario (sin cambios de código)
- Contar ejercicios por zona hoy (directos/indirectos si ya existe el dato), cuántos tienen imagen de inicio y de fin, y cuántos faltan para llegar a 25 por zona.
- Mapa de lo que ya existe: diario de comidas, metas de macros, registro de series, planes (`plan-product`, `my-plan`, `plansPreview`), PDF del plan en la Central, tablas D1 relacionadas (`BACKUP_TABLES` en `server/src/lib/backup.ts`).
- Estudio breve de MyFitnessPal (funciones públicas): meta diaria, «te faltan X g», historial, resumen semanal, escaneo/recientes. Proponer qué 5 ideas encajan con Come Feliz.
- Entrega: `docs/revisiones-dot/SISTEMA-FASE0.md`.

### Fase 1. Base diaria única + retención de 365 días
- Un registro por día (`dayKey`) que enlaza: metas de macros del día, comidas registradas, series de ejercicio y peso si existe. Definir tablas/claves, migración y cómo se une con lo actual sin perder datos.
- Borrado automático a los 365 días (teléfono: al abrir la app; servidor: tarea programada). Debe estar probado con fechas simuladas.
- **Borrar mi historial:** botón en Gestionar mis datos, con confirmación y deshacer corto; borra también la copia del servidor si existe.
- **Bloqueo de macros por el coach:** bandera `macros_locked` en el servidor y en la Central; la app la respeta (campos en solo lectura con aviso claro «Tu coach bloqueó tus macros»). Verificar que el bloqueo no se salta editando localmente.
- Actualizar textos de privacidad («se guarda un año»), `BACKUP_TABLES` y `server/test/backup-tables.test.ts`.
- Entrega: código + pruebas + `docs/revisiones-dot/SISTEMA-FASE1.md`.

### Fase 2. Ejercicios: cantidad, directo/indirecto y miniaturas
- Meta: **25 ejercicios por zona** (ver Fase 0 para saber el hueco). Un ejercicio puede estar en varias zonas con rol **directo** o **indirecto** en cada una.
- Campo `rol` por zona en los datos del ejercicio; etiqueta visible «Directo» / «Indirecto» en la lista y en el armado de rutinas.
- **Miniatura** por ejercicio (imagen pequeña de la posición inicial) con el **nombre** del ejercicio, usada en listas, rutinas y planes. Nombre de archivo por nombre del ejercicio.
- Fotos nuevas con la versión gratis de ChatGPT, por tandas; mismas reglas de calidad ya aprobadas (sin barba donde corresponda, mismo estilo, rótulo «Vista ilustrativa» si es IA).
- Entrega por tandas de 5 zonas, cada una con lista, rol y miniaturas.

### Fase 3. Planes: qué pasa después de comprar
- Mapa del flujo: comprar → pantalla «Tu plan empieza» → cuestionario de entrada → meta (subir / bajar / mantener) → plan de 21 días.
- Entrega del plan: **dieta + protocolo de suplementación + rutina**, conectados (la rutina usa los ejercicios con miniaturas; la dieta usa las metas de macros; el protocolo enlaza a la biblioteca de suplementos).
- Todo detrás de `plansPreview`; contenido de ejemplo claramente marcado. Sin cobros.
- Entrega: diseño de pantallas + código + pruebas.

### Fase 4. Dieta como imagen descargable
- Botón «Descargar mi dieta» que genera una **imagen muy bonita y detallada** (comidas por horario, porciones, macros del día, nombre y fecha, sin promesas médicas). Comprobar si ya hay una librería de captura en `package.json`; si hace falta una nueva, preguntar antes.
- Que se vea bien en claro y oscuro y con letra grande; accesible (la imagen se acompaña de texto equivalente).

### Fase 5. Macros con sentido final
- Que la meta diaria cierre un ciclo: ver cuánto falta hoy, sugerencias de comida para completar lo que falta (de los alimentos recientes y de la biblioteca), día de entreno vs descanso, resumen semanal con tendencia de peso y recomendación simple de ajuste (siempre como orientación de coach, nunca médica).
- Respetar el bloqueo de macros de la Fase 1.

## Cómo se reporta
- Un informe por fase en `docs/revisiones-dot/`. Cada punto: PASA / FALLA / NO PROBADO con evidencia.
- Preguntas a Marcos solo si bloquean una decisión; si no, elegir lo más conservador y anotarlo.
- Claude revisa leyendo y reporta a Marcos; las pruebas físicas las hace Dot en ZTE y OUKITEL.

---

## ENMIENDA 1 (17-dic, tarde): decisiones finales de Marcos y orden de trabajo

Marcos, textual: «De 20 a 25 es lo mismo, está bien. Y llevar el bloqueo de macro no, a menos que sea un plan personalizado. Y vamos a seguir con la fase 2, fase 3. Por favor, no te detengas.»

**Fase 0 aceptada** (Dot `de155980`), con la revisión de Claude `docs/web-comefeliz/REVISION-SISTEMA-FASE0.md` (rama `claude/web-comefeliz`, `06d8872d`). Sus correcciones y ajustes valen, con estos cambios finales:

1. **Ejercicios:** mínimo **20 por zona**, meta 25. Faltan 346 asignaciones para llegar a 20. Primero clasificar los **94 ejercicios del catálogo sin mapa** (zona, directo/indirecto); solo después pedir fotos nuevas para lo que falte.
2. **Bloqueo de macros:** **solo en planes personalizados.** Cuando el coach entrega un plan personalizado, los macros de ese plan quedan fijados por el coach mientras el plan esté activo; la persona los ve en solo lectura con «Macros de tu plan personalizado». Fuera de un plan personalizado, la persona edita sus macros como hoy. Al terminar o cancelar el plan, vuelve a poder editarlos. No hay bloqueo general ni botón aparte en la Central.
3. **Retención:** últimos 365 días en el teléfono (regla fija). El diario no está en D1: no crear copia en el servidor. «Borrar mi historial» actúa en el teléfono.

**Orden de trabajo: no se espera entre fases.** Fases 1, 2 y 3 **en paralelo**, cada una en su propio commit o rama, sin mezclar:
- **Fase 1** (base diaria como consulta, no tabla duplicada; recorte de 365 días; borrar mi historial; bloqueo solo con plan personalizado).
- **Fase 2** (clasificar los 94; rol directo/indirecto por zona en los datos; etiqueta visible; miniatura con nombre en listas y rutinas; lista exacta de fotos que faltan para llegar a 20 por zona).
- **Fase 3** (flujo después de comprar; plan de 21 días; meta subir/bajar/mantener; dieta + suplementos + rutina conectados), detrás de `plansPreview`, sin cobros.

Entrega parcial cada vez que algo quede probado, sin esperar a terminar las tres. Claude revisa cada entrega el mismo día. Siguen todas las reglas del encargo: sin publicar, sin desplegar, sin cobros, sin créditos de Higgsfield sin luz verde de Marcos, sin editar pruebas existentes.
