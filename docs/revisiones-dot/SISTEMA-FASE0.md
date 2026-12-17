# Come Feliz · Inventario del sistema integrado

17 de diciembre de 2026 · Fase 0 · Para revisión de Claude

[Encargo de Marcos](https://github.com/marcosfeliz28/come-feliz/blob/7e0e082a/docs/ENCARGO-CHATGPT-SISTEMA-INTEGRADO-2026-12-17.md) · [Código analizado en claude/correcciones-c51](https://github.com/marcosfeliz28/come-feliz/tree/aa9ce2f3910356ec71aeffa2a6176eec44cf07f4). Todas las rutas y líneas de código se refieren a ese árbol, incluso al leer este informe desde chatgpt/visual.

**PASA el recuento. FALLA la meta de 25 en las 21 zonas.** Hay 74 asignaciones directas de 73 ejercicios distintos. Faltan 451 asignaciones para 525. Revisar primero los **94 ejercicios del catálogo que no aparecen en el mapa**. Un ejercicio puede cubrir varias zonas con distinto papel. Estas cifras no justifican encargar 451 fotos nuevas.

## 1. Qué encuentra la persona al tocar el mapa

Se usó «Todas» y español, sin filtro de equipo. «s/d» indica que no hay clasificación de indirectos por zona. No equivale a cero. Inicio, fin y miniatura cuentan ejercicios con archivo resoluble. La última columna calcula el déficit por zona con las asociaciones actuales.

| Vista | Zona e identificador | Directos | Indirectos | Inicio | Fin | Miniatura | Faltan |
|---|---|---:|---:|---:|---:|---:|---:|
| Frente | Cuello (`cuello`) | 0 | s/d | 0 | 0 | 0 | 25 |
| Frente | Deltoide frontal (`deltoide-frontal`) | 2 | s/d | 2 | 2 | 2 | 23 |
| Frente | Pectoral (`pectoral`) | 5 | s/d | 5 | 5 | 5 | 20 |
| Frente | Bíceps (`biceps`) | 5 | s/d | 5 | 5 | 5 | 20 |
| Frente | Antebrazo (`antebrazo`) | 4 | s/d | 4 | 4 | 4 | 21 |
| Frente | Oblicuos (`oblicuos`) | 4 | s/d | 4 | 4 | 4 | 21 |
| Frente | Abdomen (`abdomen`) | 4 | s/d | 4 | 4 | 4 | 21 |
| Frente | Cuádriceps (`cuadriceps`) | 5 | s/d | 5 | 5 | 5 | 20 |
| Frente | Tibial anterior (`tibial`) | 0 | s/d | 0 | 0 | 0 | 25 |
| Frente | Sóleo (`soleo`) | 4 | s/d | 4 | 4 | 4 | 21 |
| Espalda | Trapecio (`trapecio`) | 2 | s/d | 2 | 2 | 2 | 23 |
| Espalda | Deltoide lateral (`deltoide-lateral`) | 5 | s/d | 5 | 5 | 5 | 20 |
| Espalda | Deltoide posterior (`deltoide-posterior`) | 4 | s/d | 4 | 4 | 4 | 21 |
| Espalda | Tríceps (`triceps`) | 5 | s/d | 5 | 5 | 5 | 20 |
| Espalda | Dorsal ancho (`dorsal`) | 4 | s/d | 4 | 4 | 4 | 21 |
| Espalda | Zona lumbar (`lumbar`) | 0 | s/d | 0 | 0 | 0 | 25 |
| Espalda | Glúteos (`gluteos`) | 5 | s/d | 5 | 5 | 5 | 20 |
| Espalda | Abductores, zona lateral (`abductores`) | 5 | s/d | 5 | 5 | 5 | 20 |
| Espalda | Aductores, zona interna (`aductores`) | 0 | s/d | 0 | 0 | 0 | 25 |
| Espalda | Isquiotibiales (`isquiotibiales`) | 5 | s/d | 5 | 5 | 5 | 20 |
| Espalda | Pantorrillas (`pantorrillas`) | 6 | s/d | 6 | 6 | 6 | 19 |
| Ambas | **Asignaciones** | **74** | **s/d** | **74** | **74** | **74** | **451** |

- **FALLA cobertura.** Cuello, tibial, lumbar y aductores carecen de objetivos directos listados. Las otras 17 zonas tienen de 2 a 6. `pantorrilla-en-maquina-sentado` cuenta una vez en sóleo y otra en pantorrillas. «Todas» incluye el estiramiento de pantorrilla en pared.
- **PASA archivos de los 73 ejercicios del mapa.** Los 73 tienen par aprobado según el selector y miniatura. **FALLA cobertura de pares del catálogo completo** por una excepción. De 167 ID canónicos, 160 tienen par del selector aprobado y 6 adicionales usan imágenes propias de reserva. Los seis son `paso-lateral-en-semisentadilla`, `sentadilla-con-barra`, `remo-en-maquina-con-apoyo`, `elevacion-de-rodillas-en-estacion`, `levantarse-del-piso-sin-salto` y `caminata-con-mancuernas`. Total 166 inicios y 166 finales, con dos rutas distintas por par. `superman` solo tiene miniatura entre estos campos (póster en `src/data/videoThumbs.ts:77`). Las dos rutas de miniaturas resuelven 167/167. No contar un póster como posición inicial verificada.
- **NO PROBADO** el encuadre, la técnica, la identidad visual y el render físico de cada par. Se decodificaron con Pillow las 510 rutas distintas devueltas entre poses y miniaturas. Un archivo puede servir en varias vistas. La interfaz puede preferir video (`src/components/Sw15ExerciseMedia.tsx:27`, `OwnExerciseMedia.tsx:26–41`).

### Cómo repetir el recuento

1. Usar el catálogo inicializado por `src/lib/ownExercises.ts:120–191,281` con ambos JSON y equivalencias del reto. Enumerar `BODY_ZONES` de `src/lib/bodyMap21.ts:26`. No agrupar por las diez categorías de `ownExercises.ts:11`.
2. Para cada `regionId` ejecutar `sw15RegionExercises(regionId, 'all', 'es')` y quitar repetidos por `canonicalOwnId` como en `src/app/workout-map.tsx:53–61`. El atlas exige ID en DIRECT y coincidencia muscular con LABELS. Excluye apoyos sin objetivo directo (`src/data/sw15Atlas.ts:41–86,109–135`). No se dedujeron indirectos de nombres ni de músculos secundarios.
3. Para cada ID, tanto por región como en la unión y en `ownExercises()`, contar por separado `sw15ApprovedPoses`, `sw15ExercisePoses(id)?.start.source` y `.end.source` (`src/lib/sw15ExerciseDetail.ts:89–125`). Resolver los recursos locales al archivo real. Se ejecutaron los módulos TypeScript en Node, con los imports de imágenes resueltos a rutas locales.
4. Repetir con `exerciseThumb` y `libraryRowThumb` (`src/lib/exerciseThumb.ts:16–33`). El editor de rutinas ya utiliza miniaturas en `src/app/routine-edit.tsx:361`, también `routines.tsx:188`, `workout.tsx:307` y `src/components/Sw15ExerciseLibraryRow.tsx:25`. Verificar en una futura revisión cuáles representan realmente el inicio.

## 2. Recorrido de los datos actuales

**PASA localización en código.** El teléfono ya usa SQLite. Las partes se relacionan por fecha, identificador de ejercicio o servicio. No encontré un registro diario único que reúna todos los datos. Las siguientes son comprobaciones de implementación, sin usar cuentas ni datos de clientes.

| Área | Qué existe y dónde | Límite para la revisión |
|---|---|---|
| Diario | `src/db/schema.ts:8–30` guarda entradas por fecha, comida, alimento, gramos y nutrientes. `src/db/repo.ts:121–172,293–322` escribe, deshace y consulta por día, intervalo y recientes. `src/app/(tabs)/today.tsx:163,200` lee el diario y totales. | Distinguir día vacío de consumo cero. |
| Metas | `src/lib/goalHistory.ts:12–15,55–85` conserva cambios en kv y elige la meta vigente. Antes del primer cambio usa la más antigua, sin historial usa la actual. Hoy la consulta en `today.tsx:275–293`. | La lectura y escritura están en `src/store/app.ts:188,230–240,339–341`. No se identificó bloqueo por coach en esta ruta. |
| Series y peso | `src/db/schema.ts:70,223–241` define weights por fecha y workout_sets con fecha local, ejercicio, serie, kg, repeticiones o segundos, origen y propietario. `repo.ts:650–697,1082–1164,1190–1229` consulta peso y separa series por perfil. | No atribuir series antiguas sin dueño al perfil activo. Una fecha por sí sola no identifica al cliente. |
| Plan local | `src/db/schema.ts:174–204` y `src/db/planRepo.ts:15–43,91–106` distinguen servicio, marcas con referencias a entradas, eventos y ejemplo. | `planRepo.ts:223–262` ya inserta las entradas de una comida y conserva referencias para deshacer. Evitar duplicar consumos. |
| Producto y acceso | `src/app/plan-product.tsx:46–76,156` elige producto y lleva a plan-eligibility. `plan-eligibility.tsx:123–129` distingue ejemplo y venta. `src/config.ts:131–141,191–212` separa plansPreview de plansStore, fijado a false. `src/lib/plansSelling.ts:8–16` exige tienda, producto y chat para el plan. | La vista previa no habilita cobros. Servidor configurado con planes y chat apagados en `server/wrangler.jsonc:100–101` y `server/src/env.ts:246–250`. NO PROBADO el entorno remoto. |
| Mi plan | `src/app/my-plan.tsx:40–41,174–194,240–249,331,418–439` enlaza servicio con `svcplan_<serviceId>`, importación, PDF, renovación y ficha de ejercicio. | NO PROBADO un recorrido real de compra, cuestionario y entrega de 21 días con las tres partes. |
| PDF de la Central | `coach-app/src/main.ts:57–72,263–304,393` prepara HTML y usa printToPDF, Carta por defecto o A4 y etiquetado configurable. En 1069–1118 genera, sube y vincula el PDF opcional antes de enviar, o permite vista previa. En 1184–1223 se gestiona la versión. | `src/lib/planPdf.ts:199–219` compone comidas y ejercicios. PDF existente y descarga móvil no acreditan exportación de dieta como imagen. NO PROBADO envío real. |

**FALLA correspondencia exacta con el nuevo plan.** `src/lib/plans.ts:10–13` define `cut` y `bulk` para GuideGoal y 4, 8 o 12 semanas en PLAN_WEEKS. Ahí no figuran mantenimiento y tres semanas. `src/lib/planRoutineImport.ts:30–34` sí reconoce la versión importada por propietario. No confundir las duraciones ofertadas con el contenido futuro de 21 días.

### D1 y respaldo

**PASA inventario de la lista explícita.** `server/src/lib/backup.ts:1–45` mantiene 14 archivos diarios y enumera 20 tablas. La lista puede omitir tablas aún inexistentes al ejecutar el respaldo.

| Grupo | Tablas incluidas |
|---|---|
| Cuenta y dispositivo | accounts, account_identities, account_devices, device_revocations |
| Créditos y herramientas | credit_pools, photo_credits, tool_purchases |
| Servicios | plan_purchases, plan_services, plan_events, plan_marks, plan_accounts, plan_slot_holds, plan_intakes |
| Central y contenido | coach_settings, coach_plans, coach_plan_versions, content_templates, central_audit |
| Chat | chat_keys, chat_messages |

Las migraciones de `server/migrations/` sitúan compras, servicios, eventos, marcas y cuentas en `0013_plans.sql:8–65`, planes del coach en `0016_coach_plans.sql:4`, formularios en `0018_plan_intakes.sql:6`, versiones en `0021_plan_versions.sql:9` y reservas en `0023_services_catalog.sql:41`. Las tablas homónimas locales no prueban sincronización del diario. No encontré en esa lista equivalentes del diario de comidas, historial de metas, series o peso. `server/test/backup-tables.test.ts:71–94` contrasta migraciones y exclusiones. Las exclusiones del test en líneas 28–36 incluyen `alert_state`, `chat_files` y `chat_file_parts`. Respaldar un plan no acredita recuperar sus adjuntos. **NO PROBADO** contenido real de D1 o R2.

Los 14 archivos de respaldo tienen una política distinta de la vida de cada registro. El encargo menciona tanto 12 meses como 365 días, que pueden diferir en año bisiesto. Se deja constancia para la revisión de Claude, sin elegir regla de borrado ni ejecutar migraciones.

## 3. Cinco ideas de producto para Come Feliz

**PASA revisión documental** de la ayuda pública de MyFitnessPal, consultada el 17 de diciembre. **NO PROBADO** con una cuenta de ese producto. Las propuestas siguientes aprovechan recursos de Come Feliz, sin importar datos ni reproducir pantallas.

| Función pública | Propuesta propia | Cómo comprobar su utilidad más adelante |
|---|---|---|
| 1. [Meta diaria](https://support.myfitnesspal.com/hc/en-us/articles/360032625391-How-does-MyFitnessPal-calculate-my-initial-goals/) | Mostrar en Hoy la meta vigente del día y de dónde sale. Aprovechar `dayGoalsFor` y la vista de fecha. | Cambiar la meta del miércoles y comprobar que el martes conserva la suya. |
| 2. [Gramos consumidos y restantes](https://support.myfitnesspal.com/hc/en-us/articles/39985611667341-Your-Today-tab) (opción Premium en esa ayuda) | Utilizar `src/lib/suggest.ts:55–65` para expresar «Te faltan 18 g de proteína», «Meta alcanzada» o «Llevas 5 g por encima». Respetar la preferencia de ocultar cifras. | Con meta ficticia de 100 g y consumos de 82, 100 y 105 g deben aparecer los tres estados sin cantidades negativas. |
| 3. [Consulta por fecha](https://support.myfitnesspal.com/hc/en-us/articles/360032621991-How-to-view-and-customize-your-nutrients-in-MyFitnessPal) | Permitir volver desde la tendencia a las comidas y series del día elegido, conservando fecha y perfil. Reutilizar `getEntriesForDate` y `listWorkoutSetsForDate`. | Volver al historial sin perder el día seleccionado. Marcar las fechas sin datos como «Sin registro». |
| 4. [Resumen semanal](https://support.myfitnesspal.com/hc/en-us/articles/360032622591-How-to-read-and-manage-your-Weekly-Digest) | Ampliar el resumen existente en `src/app/(tabs)/progress.tsx:71–82,324` con días registrados, comparación con la meta de cada fecha y tendencia de peso si hay datos suficientes. | Una semana con tres días registrados debe indicar 3/7 y explicar qué días promedia. |
| 5. [Recientes y frecuentes](https://support.myfitnesspal.com/hc/en-us/articles/360032622071-How-the-Recent-and-Frequent-lists-work) y [escáner](https://support.myfitnesspal.com/hc/en-us/articles/360032624771-How-to-use-the-Barcode-Scanner) | Conectar la sugerencia de Hoy con recientes de `src/app/add.tsx:166` y el escáner de `src/app/scan.tsx:66–83`. Confirmar producto, porción y comida antes de guardar. | Un código desconocido conserva la vía manual. Cancelar no crea una entrada. |

Prioridad sugerida para la revisión posterior: fecha y metas primero. Ya existen el cálculo del saldo y las sugerencias en Hoy. Antes de ampliar el catálogo conviene revisar las asociaciones existentes y separar directos de indirectos con criterio editorial.

## 4. Comprobaciones locales sobre la base

Windows, Node 24.21.0, dependencias locales con los mismos archivos de bloqueo. Copias separadas del trabajo de Marcos. No se instalaron nuevas dependencias. Las pruebas usaron sus propias configuraciones simuladas.

| Control | Resultado | Evidencia e interpretación |
|---|---|---|
| `npx tsc --noEmit` | PASA | Código de salida 0 en ambas copias. |
| `CI=true npx jest --maxWorkers=3` | FALLA | Con LF de Git, 444 suites pasaron, 2 se omitieron y 1 falló. De 4835 pruebas, 4821 pasaron, 13 se omitieron y 1 falló (rutas de fuentes, detalle debajo). |
| `cd server` y `npx vitest run` | FALLA | 71 de 76 archivos pasaron. 1093 pruebas pasaron y 2 excedieron 5000 ms en account y plans. Arranqué esta primera corrida antes de completar la copia de dependencias de la raíz. Faltaba un módulo de @noble/curves al cargar audit-gemini, chat-pdf y todo-plans. Al repetir los cinco archivos con dependencias completas y el límite normal, 124 de 126 pasaron. Solo persistieron los dos tiempos excedidos en controles de frecuencia. |
| Vitest con margen ampliado | PASA con 30 s | `npx vitest run --maxWorkers=2 --testTimeout=30000`. Pasaron los 76 archivos y las 1162 pruebas. Con esos mismos parámetros, los cinco archivos anteriores junto con backup-tables, backup y central-care-backup pasaron 144/144 en 8 archivos. El margen ampliado no acredita cumplimiento de 5 s. |

La copia inicial con conversión CRLF dio 4820 pruebas Jest correctas, 13 omitidas y dos fallos. Uno se explica por la comparación literal de `src/lib/__tests__/dotPhotos.test.ts:106–107`. Al conservar LF, `node scripts/exercise-photos/apply.mjs --check` devolvió «higgsfieldSelection.ts al dia» y la prueba pasó. No se ejecutó la regeneración. El otro fallo se reproduce en `src/theme/__tests__/androidFontWeights.test.ts:72`. La prueba divide por barra normal y recibe rutas de Windows con barra inversa. No determina cómo se ven las fuentes en Android.

**Cierre.** Inventario entregado para lectura. NO PROBADO en teléfonos, servicios reales ni tienda. La revisión visual paralela del 17 de diciembre queda fuera de estos conteos. Sin cambios de producto, pruebas, banderas o datos. No se inició la Fase 1.
