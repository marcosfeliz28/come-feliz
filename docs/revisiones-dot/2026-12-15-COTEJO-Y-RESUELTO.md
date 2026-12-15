# Cotejo y resolución de pruebas pendientes · 15-dic-2026

## Alcance, fuente y límites

Informe único A–D. Base congelada: repositorio marcosfeliz28/come-feliz, rama de referencia claude/expo-calorie-counter-app-8ltevm, commit completo c07b578c4b1d03156584ece0789fa42e7922fdab (15-dic-2026 16:01:47 UTC), árbol 2671f883706c63e85701a354799d2ad14732050b. Encargo: docs/ENCARGO-CHATGPT-COTEJO-2026-12-15.md, blob Git exacto 28f1a836ec21b10544f8d76101aa6023d59d98da.

Se distinguió toda evidencia posterior o de otra rama. La candidata 51 se identifica documentalmente como c532683c y su LEEME (blob b5c376a9b4ecf4b3c45cd09375242d2ccab76d9e) dice que el bundle desciende de c46; ese SHA corto no es resoluble como objeto GitHub, por lo que no fue posible cotejar su árbol línea por línea.

No se ejecutó la app, no se compiló, no se usaron teléfonos/cuentas/servidor, no se desplegó, no se tocó Cloudflare, no se gastaron créditos y no se aplicó ningún parche. “Entregado” significa diagnóstico, diff o protocolo escrito; no significa aprobación funcional. Todo lo que requiere teléfono, TalkBack manual, servidor, tienda, migración, correo o despliegue queda NO PROBADO.

## SECCIÓN A · Entregados sin prueba punto por punto

### 214, 232, 234, 236 y 241 · Humanoide, letra y visor

**Registro y evidencia real.** No hay prueba específica completa en c46/c51 que cubra punto por punto 21 zonas, las dos rutas de toque, claro/oscuro, perfiles de letra, movimiento reducido, etiquetas, botones accesibles y visor TalkBack.

Sí hay evidencia parcial anterior, que no equivale a esa matriz:

- QA_ENCARGO_65.md (rama claude/pc-android-qa-20, blob fc7fb8bf, líneas 10–16 y 23–25): c25 verificó 21 zonas, persistencia/apertura, claro/oscuro, “Muy grande” y movimiento reducido; también documentó contraste oscuro, desfases y etiquetas pequeñas.
- QA_ENCARGO_70_71.md (blob 93add71c, líneas 14–19 y 37–43): c30, ZTE/OUKITEL, mapa claro con 10+11 etiquetas y botones Frente/Espalda; no cubrió oscuro, voz/gestos ni visor.
- QA_ENCARGO_63.md (blob f955891f, líneas 25–28): c24/ZTE, visor con TalkBack activo, seis nodos y fondo excluido; no probó voz/gestos.
- QA74 falló “Isquiotibiales” en grande; QA75 (blob d662a321, línea 6) pasó esa etiqueta, no toda la matriz.
- ENCARGO_PC.md en c07, líneas 1519 y 1540, usa el mismo archivo para OUKITEL 1.3 y “Muy grande”; eso no demuestra equivalencia. Las líneas 1273/1280 distinguen Android 1.0/1.3/2.0 de la opción interna.

**Conclusión.** 214/232/234/236/241: evidencia parcial encontrada; barrido completo en c51 y TalkBack manual: NO PROBADO.

**Prueba exacta para Claude PC.**

1. Fijar c51/c532683c, SHA-256 del APK, ZTE y OUKITEL, OS/densidad/ancho. Preparar datos sintéticos.
2. Probar cuatro perfiles separados: Android 1.0 + app Normal; Android 1.3 + Normal; Android 2.0 + Normal; Android 1.0 + app Muy grande. Registrar adb shell settings get system font_scale, selector de la app y medida del mismo rótulo “Diferencia”. Una pantalla igual no prueba equivalencia global.
3. En claro y oscuro, Entrenar → Mapa del cuerpo. En Frente (10) y Espalda (11), tocar cada zona en la figura y su botón por separado; validar resaltado anatómico, persistencia, lista correcta y vuelta.
4. Repetir con Reducir movimiento; revisar líneas, isquiotibiales, aductores, abductores y deltoides, sin recorte.
5. Con TalkBack manual, comprobar gesto/doble toque, anuncio y rol de zona, estado seleccionado y retorno de foco. ADB solo acredita árbol, no voz/gesto.
6. Progreso → Fotos con dos fotos sintéticas: fecha/índice, Anterior/Siguiente/Cerrar, extremos, fondo inaccesible y foco devuelto al cerrar. Si FLAG_SECURE impide captura, adjuntar transcripción/registro externo y restaurar ajustes.

**PASA:** 21/21 por figura y botón, por perfil/tema, sin corte; TalkBack y visor cumplen todos los pasos. **FALLA:** cualquier zona/ruta/perfil no responde, se recorta, anuncia mal o pierde foco. Adjuntar tabla, PNG originales con SHA, MP4, XML/ADB complementario y ficha del dispositivo.

### 136 · Meta vigente por fecha

**Registro/evidencia.** c19 añadió goalHistory, recordGoalChange y goalsOn en src/lib/goalHistory.ts; store, Progreso, Consistencia, Mes y períodos consultan la meta histórica. goalHistory.test.ts cubre lógica. QA53 sobre c20 halló el caso límite del cambio el mismo día; c21 (0b60d178a5ae83a9c1945e92df47c8fa0377d64b) declara corregirlo y c51 desciende de él. Evidencia visual c51: no encontrada.

**Prueba (4 pasos).** 1) Crear perfil y registros de la semana anterior con meta A. 2) El día de alta guardar meta B. 3) Cerrar/reabrir y capturar resumen anterior. 4) Repetir con cambio al día siguiente. **PASA:** el período anterior mantiene A; **FALLA:** se recalcula con B. Adjuntar capturas, goalHistory, commit y SHA APK. NO PROBADO EN TELÉFONO.

### 157 · Resumen al terminar el reto

**Evidencia.** src/app/guide.tsx:292 muestra SummaryCard; líneas 752–787 calculan días, comidas, series y mejor racha. Captura terminada c51: no encontrada.

**Prueba.** 1) Completar día 21 con datos sintéticos. 2) Volver a cabecera/avanzar. 3) Capturar resumen. 4) Reiniciar. **PASA:** tarjeta y cifras correctas persisten; **FALLA:** falta, difiere o desaparece. Adjuntar capturas, marcas y SHA. NO PROBADO.

### 177 · Respaldo a 30 días

**Evidencia.** c19 añadió BACKUP_REMINDER_DAYS=30, backupReminder y lastBackupShared/backupReminderOff en src/lib/newPhone.ts; Ajustes lo presenta; backupReminder.test.ts y settingsDeviceData.test.tsx cubren lógica. Captura c51: no encontrada.

**Prueba.** 1) 29 días: no aviso. 2) 30 días: aviso. 3) Tocar e iniciar preparación sin enviar datos. 4) “No volver a recordarlo” y reiniciar. **PASA:** umbral, acción y persistencia correctos; **FALLA:** lo contrario. Adjuntar claves, capturas y SHA. NO PROBADO.

### 179 · Títulos sin nombres técnicos

**Evidencia.** src/i18n/__tests__/resultTitles.test.ts exige “Alimentos comunes/Common foods” y “Productos de supermercado/Supermarket products” y rechaza USDA/Open Food Facts/FoodData como títulos; el crédito queda en ficha/fila. Visual c51: no encontrada.

**Prueba.** 1) Buscar “arroz”. 2) Capturar encabezados ES. 3) Repetir EN y abrir una ficha de cada origen. 4) Comprobar título común y crédito técnico solo en fila/ficha. **PASA/FALLA:** según aparezca o no un nombre técnico como título. Adjuntar cuatro capturas y SHA.

### 198 · Clics muertos

QA51 detectó; c21–c23 declaran arreglos heredados por c51:

| Control | Resultado esperado |
|---|---|
| Recalcular con mi perfil | Propuesta; guarda solo con “Usar esta meta”. |
| Guardar con error en Perfil/bienvenida/Crear alimento | Foco/scroll al primer error y mensaje visible. |
| Peso fuera de rango | Explica rango; no solo botón apagado. |
| Ajustes → Permisos | Explicación/gestión correcta. |
| Ejercicio anterior en el primero | Desactivado o navegación definida. |
| Escanear sin cámara | Ofrece “Escribir el código”. |
| Productos de supermercado | Resultados o error exacto, no “internet” genérico. |
| Herramientas → Ver progreso | Control retirado; sin destino engañoso. |
| Miniatura de Fotos de progreso | Visor con fecha, índice, flechas y Atrás. |

Otros hallazgos QA51 no tienen resolución específica y no se marcan arreglados. Probar las nueve filas dos veces (incluido force-stop), grabar toque→resultado y XML antes/después. **PASA:** resultado estable; **FALLA:** toque sin salida/destino incorrecto. Adjuntar video, XML, commit y SHA. NO PROBADO PUNTO POR PUNTO EN C51.

### 203 · Galería de diseño

QA_52_GALERIA.md (rama reporte-calidad, blob 2b1a38f4…) inventarió 69 rutas: 66 capturables y tres FLAG_SECURE; 475 capturas. Lista a repetir:

- Principales: Inicio, Hoy, Registrar, Entrenar, Planes, Coach, Progreso, Ajustes.
- Comida: /add, /food, /meal, /custom-food, /recipe, /my-foods, /saved-meals, /save-meal, /copy-meal, /plate, /compare?a&b, /what-to-eat, /scan, /photo, /voice.
- Metas/progreso: /macros, /goals, /weight, /measurements, /month, /consistency, /wins, /habits, /weekly-review, /protein-split, /fasting, /share.
- Entrenamiento: /workout, /workout-library, /workout-map, /workout-agenda, /workout-tools, /workout-exercise?id, /exercise?id, /exercises, /records, /records-compare, /routines, /routine-edit?id, /routine-run?id, /training-in-progress.
- Suplementos: /supplements, /supplement?id, /my-supplements.
- Planes/coach: /guide, /plan-product, /plan-eligibility, /intake, /my-plan, /chat, /coach-send, /pending-photos.
- Cuenta: /profile, /onboarding, /reminders, /diagnostics, /new-phone, /key-check, /privacy-info, /premium.
- Protegidas: /checkin, /export-data, /progress-photos.

Acceso: pestañas principales; comida desde Registrar; progreso desde Progreso; entrenamiento desde Entrenar; suplementos desde Progreso; planes/coach desde pestañas; cuenta desde Ajustes; rutas con id requieren objeto sintético. Capturar c51 en claro/oscuro y Normal/Muy grande; largas arriba/abajo; documentar FLAG_SECURE con dumpsys/foto externa sin datos reales. **PASA:** 69 rutas, 66×4 estados y tres bloqueos esperados; **FALLA:** falta, corte, contraste o control sin destino. Adjuntar manifiesto, PNG y hashes. NO PROBADO.

## SECCIÓN B · Dudas resueltas

### 110 · Toque perdido en Suplementos

**Diagnóstico.** QA73/75 midió 9–12 s en c34/c37. QA80 c42 redujo list a 140–162 ms. QA81 c43 mostró pantalla estable en 0,76–0,78 s; cmp≈8,4 s pertenecía a una sonda diagnóstica con localeCompare, no a trabajo necesario de la app. QA85 c46, sin sonda, midió cuatro aperturas ≤1 s: es la prueba fiable de apertura. No tocó fila a 1,5–2 s; ausencia de toque perdido sigue NO PROBADA.

En la base c07, src/lib/supplements.ts:484 y :505 aún usa localeCompare y recalcula norm dentro del sort; c46/c51 documentan compareKeys, pero sus árboles no fueron accesibles.

**Diff propuesto; no aplicar sin cotejar la solución ya incluida en c51:**

~~~diff
diff --git a/src/lib/supplements.ts b/src/lib/supplements.ts
@@
+function compareNormalizedKeys(a: string, b: string): number {
+  return a < b ? -1 : a > b ? 1 : 0;
+}
@@
-  const sortKey = (s: Supplement) => norm(supplementName(s, locale));
+  const sortKeyOf = (s: Supplement) => norm(supplementName(s, locale));
   if (words.length === 0) {
-    return pool.sort((a, b) => sortKey(a).localeCompare(sortKey(b), locale));
+    return pool.map((s) => ({ s, key: sortKeyOf(s) }))
+      .sort((a, b) => compareNormalizedKeys(a.key, b.key))
+      .map(({ s }) => s);
   }
-  const scored: { s: Supplement; score: number }[] = [];
+  const scored: { s: Supplement; score: number; key: string }[] = [];
@@
-    if (ok) scored.push({ s, score });
+    if (ok) scored.push({ s, score, key: sortKeyOf(s) });
@@
-  scored.sort((a,b) => b.score-a.score || sortKey(a.s).localeCompare(sortKey(b.s), locale));
+  scored.sort((a,b) => b.score-a.score || compareNormalizedKeys(a.key, b.key));
~~~

**Prueba.** 1) Fijar build/SHA. 2) Cuatro corridas con force-stop y apertura. 3) Tocar una fila una vez a 1,5–2,0 s. 4) Registrar primer fotograma de ficha. **PASA:** 4/4 lista ≤1 s y ficha abre sin segundo toque; **FALLA:** repetición, destino erróneo o pausa. Adjuntar cuatro videos y tabla de tiempos.

### 246 · Perfil de compras, filas faltantes

QA78 marcó las siete NO PROBADO; qa-compras es solo lectura.

| Fila | Necesita/bloqueo | Prueba futura y PASA |
|---|---|---|
| 9 | Servidor, Central, plan sandbox, segunda llave/teléfono | Crear plan en A; vincular B; solicitar y procesar reenvío; PASA si B recibe el mismo plan una vez sin perder datos. |
| 13 | Cuenta Play/TestFlight sandbox, SKU, servidor, plan activo | Abrir Mi plan→Renovar 1 mes; compra sandbox; PASA si añade exactamente 28 días y un recibo, sin dinero real. |
| 17 | Servidor y plan activo | Fecha conocida; comparar “Próximo ajuste” con inicio+28 y API; PASA si coincide/persiste. |
| 27 | Servidor, plan a cinco días, permiso | Sincronizar, inspeccionar aviso, disparar y tocar; PASA si uno solo, fecha/texto/destino correctos. |
| 28 | Servidor con cupo lleno | Tocar “Avísame el lunes”, verificar alta y simular reinicio; PASA si aparece solo sin cupo y no duplica. |
| 29 | Reto sandbox terminado + servidor | Completar final, sincronizar y abrir Guía; PASA si resumen único y repetir crea ciclo sin alterar anterior. |
| 45 | Igual que fila 9 | Misma evidencia compartida; además aviso de reenvío. |

Hay pruebas de lógica (myPlanResend, planRenewal, planAdjustments, planNotices, notifications.coverage, guideProgress), pero no sustituyen E2E.

### 255 · Ocho videos nuevos

**Evidencia externa cotejada.** QA86 inicial (blob ccb114d0) dio 49 PASA + cuatro no concluyentes + cinco sin botón. QA86 posterior (blob 5116cb8e) dio 52 PASA + Plancha no concluyente + cinco sin botón. Lectura correcta: **53/58 tienen botón; 52 reproducciones concluyentes; Plancha no concluyente**. No escribir “53 aprobados”.

Casos a conservar en QA:

| Caso | Criterio específico |
|---|---|
| Curl martillo | Flexión/extensión visible, al menos un ciclo. |
| Elevación de rodillas | Subida/bajada visible. |
| Tríceps | Flexión/extensión de codo; un cambio de recorte no basta. |
| Plancha | Avance de posición, pausa, reanudación y final sin negro; no se exige movimiento corporal visible. |

Prueba: modelo/OS/candidata/SHA APK, Reducir movimiento OFF; Entrenar→rutina B (curl/rodillas), D (plancha), G (tríceps)→Técnica. Grabar 12–15 s desde antes del toque; pausa 2 s/reanudar; adjuntar MP4, nodos, cuadros negros y posición/callbacks. **PASA:** criterios anteriores; **NO CONCLUYENTE:** solo cambia botón sin posición/final; **FALLA:** no abre, negro persistente, error o posición estancada.

Cinco reservados: cf-sw15-step-ups, extension-de-cadera-en-maquina, press-cerrado-con-barra, toques-de-talon y cf-sw15-banded-lateral-walk. En rutina deben mostrar fotos + enlace, y en ficha video; no proponer cambios hasta decisión de Marcos. zte_movimiento_fino.json y ou_fichas5.json respaldan esta distinción. La atribución del encargo a src/data/higgsfieldSelection.ts/MEDIA_PROVISIONAL no pudo verificarse en c07 (ruta 404; OwnExerciseMedia.tsx blob 2c5ec318 no contiene la constante); no se declara falsa globalmente. No repetir las otras 52 en la misma build salvo regresión.

## SECCIÓN C · Bloqueados por servidor, chat o cuentas

Advertencia: docs/PLAN-DESPLIEGUE-2026-12-14.md (blob 408c3d6c…) describe c45/c47/c48 y 0025, pero c07 no contiene server/migrations/0025_alert_state.sql, bindings BACKUPS/ALERT_EMAIL/ALERT_TO, alertas por correo ni src/lib/planDelivery.ts. El plan documental no equivale a código presente.

| Punto | Código/evidencia en c07 | Necesita y prueba futura | Automatización hoy |
|---|---|---|---|
| 106 demo revisor | sandbox se conserva en planStore.ts; no rama sandbox→demo; ejemplo local en plan-eligibility no prueba servidor | Binario/tienda sandbox/RevenueCat/servidor/plantilla. Comprar con revisor y sincronizar; PASA demo inmediata solo sandbox y ninguna gratis en real. | Pruebas genéricas, no caso específico. |
| 117 fuera de horario | chatView sin cálculo; planDelivery ausente | Chat/plan/servidor/reloj. Probar vie 17:59/18:00, sábado/domingo y lun 09:00 RD; PASA frontera y próxima apertura, sin promesa. | No encontrada. |
| 131 renovar 1 mes | my-plan sin botón/ventana; planes duran 28 días | Plan cercano, SKU/cuenta sandbox, RevenueCat/servidor. Probar 8/7 días y +30/+31; PASA solo ventana y un período. | No encontrada. |
| 149 ejemplos chat | aceptación editorial; no prueba real final | Chat/cuenta/plan/conversación vacía. ES/EN antes y después del primer mensaje; PASA ejemplos no médicos solo en vacío. | No encontrada. |
| 155 aviso 5 días | reminderPlan solo comida/agua | Teléfono, permiso, plan con fin. Probar 6/5 días, 4 sincronizaciones y apagado; PASA un aviso y cancelación. | Infraestructura, no caso final. |
| 156 Avísame lunes | plan-eligibility sin resetsAt/aviso | Servidor lleno/cuenta/teléfono. PASA si usa instante resetsAt, una vez, sin prometer cupo. | No encontrada. |
| 158 pagar sin tarjeta | soporte menciona canje; no demuestra disponibilidad RD/copia por binario | Cuentas regionales Apple/Google. Abrir ficha/ayuda/compra sin completarla; PASA si cada binario nombra solo métodos confirmados de su tienda. | Posible prueba estática; mercado no automatizable. |
| 107/166/212 reenvío | llave nueva y cifrado documentados; Central sin “Reenviar plan” | Dos instalaciones, misma cuenta, servidor/chat/Central. Plan en A, vincular B, aceptar llave y reenviar versión N; PASA B abre, A conserva y no cobra. | Cripto/API parciales, no E2E. |
| 139 ajuste 28 días | planes 28 días, pero es.ts:2653 aún dice 21; sin cálculo | Plan/fecha servidor/app/Central. Probar días 1/28/29/final; PASA inicio+28 y coincidencia; FALLA 21 o fecha local. | No encontrada. |
| 20/254 legales | legal.ts genera privacy/terms/support/delete-account; paquete abogado existe; integración c45/c48 no comprobable | Candidata real y despliegue autorizado. Comprobar cuatro rutas ES/EN y ambos dominios. | delete-account parcial. |
| 258 alerta servidor | 0025, alert_state, código y bindings no existen en c07 | SHA posterior real, D1/Worker/correo y autorización. Aplicar/testear solo en ventana autorizada. | NO PROBADO. |

### Lista del día de despliegue (solo si Marcos lo ordena)

1. Resolver SHA completo con c45/c47/c48; revisar diff y mantener CHAT_ENABLED/PLANS_ENABLED en false.
2. Listar migraciones; confirmar única pendiente esperada 0025; probarla primero en copia sintética. PASA si solo agrega alert_state y no altera recuentos.
3. Ejecutar TypeScript y suite local únicamente tras confirmar que no despliega ni usa cuentas; comprobar DB/BACKUPS/ALERT_EMAIL/ALERT_TO y api.comefeliz.app sin imprimir secretos.
4. Anotar versión Worker, punto D1 Time Travel y respaldo R2.
5. Aplicar migración y publicar exactamente el SHA autorizado; anotar versión/hora.
6. Verificar /health y /privacy, /terms, /support, /delete-account en api.comefeliz.app y workers.dev, ES y ?lang=en, móvil/escritorio, enlaces y texto aprobado.
7. Forzar fallo sintético: un correo de incidencia; recuperar: un “todo en orden”; esperar cron */10 y confirmar que fallo de correo no rompe cron.
8. Confirmar respaldo R2 siguiente sin descargar datos reales.

**Reversión:** wrangler rollback al ID anotado; no borrar alert_state (aditiva); ante daño, detener escrituras y restaurar D1 Time Travel, R2 como segunda vía; repetir health y cuatro rutas; documentar y no reintentar sin nueva orden. Todo esto sigue NO EJECUTADO/NO PROBADO.

## SECCIÓN D · Estado obligatorio

| Punto | Estado real hoy | Qué hice | Qué falta | Quién lo debe hacer | Fecha estimada |
|---|---|---|---|---|---|
| 9/25/216/218/10 fusionados | Dato recibido: 8 buenos de 17, 6 retenidos, 4 sin render; suma 18, inconsistencia | Crucé plan: 4 nuevos (#15–18)+6 reintentos (#2,7,10,12,14,19), tandas de 3, parar tras 2 retenidos | Aclarar 17/18 y autorizar. 10×5=50 créditos; si solo 9 piezas, 45, pero no coincide con lista | Marcos autoriza; ChatGPT genera; Claude integra | Plan 18-dic-2026; ejecución sin fecha hasta autorización. Pregunta: “¿Autorizas hasta 50 créditos y confirmas qué pieza se cuenta dos veces?” |
| 195 | 54/64 filas caen en barbell-outline por condición estática | Conté catálogo y condición | Captura teléfono | Claude PC | QA sugerido 18-dic; no comprometido |
| 233 | Cuatro curls con dos miniaturas; patada glúteo con dos; no ID propio “sentadilla en Smith” | Inventario IDs/rutas | Identificar curl y si Smith es RepDB o rumano Smith | Marcos decide; Claude corrige | Sin fecha hasta decisión |
| 42 | Pila depende de back; maqueta fuente no encontrada | Diagnóstico y diff no aplicado | Reproducir y probar | Claude integra; PC prueba | Diff listo; prueba sugerida 18-dic |
| 100 | c47 documenta aviso solo servidor; NO DESPLEGADO; requiere 0025 | Verifiqué LEEME c47 | Orden, D1/Worker, remitente y rollback | Marcos decide; Claude despliega | Sin fecha. Pregunta: “¿Autorizas 0025 y despliegue c47 en ventana acordada?” |
| 138 | 0/40 checkedAt editoriales; también 0/512 catálogo | Parseo 13 lotes y tabla humana | Decisión profesional ES/EN por 40, pasaje/fecha/revisor | Persona revisora; Marcos define responsable | Sin fecha verificable |
| 221 | QA86 aceptado con observaciones; 85b incompleto; 86b pendiente | Texto nuevo | qa-encargo-86b puntos 1–10 | Claude PC; Claude revisa | Sin fecha |
| 252 | Igual corte QA86/85b/86b | Texto nuevo | Compilación/C51, C39, conteos, Central, guiones, migraciones, congelación | Claude PC; Claude revisa | Sin fecha |
| 238 | Nemotron pausado | Texto nuevo | Decidir reanudar/cerrar | Marcos+Claude | Bloqueado. Pregunta: “¿Mantengo pausa indefinida o reanudo N1; con qué alcance/fecha?” |
| 304 | Evidencia directa posterior a la base: el 15-dic-2026 a las 11:20 a. m. RD, https://comefeliz.app/ y https://www.comefeliz.app/ respondieron HTTP 200 con TLS válido y el titular “Come lo tuyo. Cuenta lo que importa.” / “Eat what you love. Track what matters.”; la portada pública ya está en línea | Corregí el estado documental obsoleto de WC6 mediante lectura pública, sin publicar ni cambiar nada | Verificar SHA exacto servido, correspondencia con claude/web-comefeliz, rutas legales, móvil y relación con la app | Claude/PC verifican en solo lectura; Marcos solo decide cambios futuros | Portada pública: comprobada 15-dic-2026 11:20 RD. Resto: sin fecha verificable |

### 195 · IDs con icono de pesa

squat, glute_bridge, lunge, pushup, superman, plank, jumping_jack, walk, patada-de-gluteo-en-cuatro, paso-lateral-en-semisentadilla, puente-con-mancuerna, empuje-de-cadera-con-barra, abduccion-en-maquina, extension-de-cadera-en-maquina, peso-muerto-rumano-en-smith, zancada-hacia-atras, sentadilla-goblet, peso-muerto-rumano-con-mancuernas, prensa-de-piernas, extension-de-rodilla, curl-femoral-sentado, sentadilla-con-barra, elevacion-de-talones-de-pie, pantorrilla-en-maquina-sentado, pantorrilla-en-maquina-de-pie, flexion-inclinada, press-de-pecho-en-el-piso, press-de-pecho-en-maquina, press-plano-con-barra, apertura-en-maquina, elevacion-lateral-con-mancuernas, press-de-hombros-con-mancuernas, press-de-hombros-en-maquina, press-vertical-con-barra, curl-con-mancuernas, curl-martillo, extension-de-triceps-con-mancuerna, curl-con-barra, curl-en-maquina, extension-de-triceps-en-maquina, press-cerrado-con-barra, bicho-muerto, plancha-lateral-corta, toques-de-talon, abdominal-en-maquina, rotacion-de-torso-en-maquina, elevacion-de-rodillas-en-estacion, levantarse-del-piso-sin-salto, caminata-con-mancuernas, peso-muerto-con-barra, remo-en-maquina-de-aire, estiramiento-de-pantorrilla-en-pared, estiramiento-de-cadera-arrodillado, estiramiento-de-pecho-en-marco.

### 233 · Curls y miniaturas

| ID | Miniaturas |
|---|---|
| curl-con-mancuernas | curl-con-mancuernas-inicio.webp / -final.webp |
| curl-martillo | curl-martillo-inicio.webp / -final.webp |
| curl-con-barra | curl-con-barra-inicio.webp / -final.webp |
| curl-en-maquina | curl-en-maquina-inicio.webp / -final.webp |

patada-de-gluteo-en-cuatro tiene inicio/final, sin video propio. peso-muerto-rumano-en-smith tiene inicio/final. “sentadilla en Smith” propia: no encontrada; RepDB sí contiene smith-machine-squat.

### 42 · Diff de pila, no aplicado

~~~diff
diff --git a/src/app/supplement.tsx b/src/app/supplement.tsx
@@
   const goBack = () => (router.canGoBack() ? router.back() : router.replace('/supplements'));
+  const exploreSupplements = () => router.dismissTo('/supplements');
@@
-  <SuppButton title={t('supplements.ed.exploreMore')} onPress={goBack} />
+  <SuppButton title={t('supplements.ed.exploreMore')} onPress={exploreSupplements} />
~~~

Prueba: Coach→Suplementos→ficha→Explorar; debe quedar una lista y un solo Atrás volver a Coach. Repetir flecha de cabecera. Adjuntar video y rutas. NO APLICADO/NO PROBADO.

### 138 · checkedAt y 14 discrepancias

Se parsearon batch-01.json a batch-13.json en c07: 512 IDs únicos, todos con al menos una URL, **0/512 con checkedAt**. Los tipos Supplement/SupplementSource (blob e70f62f2) tampoco lo declaran. El denominador editorial de 40 IDs distintos proviene de las entregas P138, no del catálogo: **0/40**. Faltan los 40:

whey-protein, creatine, vitamin-d, omega-3, magnesium, magnesium-glycinate, magnesium-citrate, zinc, vitamin-c, vitamin-b12, iron, calcium, caffeine, casein, bcaa, eaa, beta-alanine, citrulline, l-glutamine, electrolytes, collagen-peptides, psyllium-fiber, probiotics, multivitamin, melatonin, ashwagandha, turmeric, selenium, iodine, potassium, folic-acid, vitamin-a, vitamin-e, biotin, dha, taurine, l-carnitine, l-theanine, rhodiola, sodium-bicarbonate.

Fuente discrepancias: docs/entregas-dot/P138-RESUMEN-DISCREPANCIAS.md, blob 2534441e4ae162481f27e23b4b4987d5d234d10c.

| ID | Cotejo | Qué haría una persona para decidir |
|---|---|---|
| whey-protein | Parcial | Comparar población/ejercicio de MedlinePlus 833 con frase general; acotar/retirar si no coincide. |
| omega-3 | Parcial | Separar corazón, cerebro y ojos; registrar desenlace, preparación y población NCCIH. |
| magnesium-glycinate | Parcial | Buscar fuente institucional específica de identidad; separar tabla elemental y uso citado. |
| magnesium-citrate | Parcial | Distinguir medicamento/suplemento y contrastar la forma concreta. |
| caffeine | Parcial | Obtener pasaje de bebidas energéticas; separar resistencia, fuerza y potencia; quitar comparación no sustentada. |
| casein | Parcial | Fuente con cinética y comparador explícito; no inferir de página general. |
| beta-alanine | No coincide | Leer p.12 impresa y cotejar negación con enunciado condicionado. |
| citrulline | No coincide | Leer p.14; forma, ejercicio/descanso; separar citrulina/malato. |
| l-glutamine | Parcial | Abrir monografía individual; diseño/población/desenlace; separar usos de fuerza de evidencia. |
| collagen-peptides | Parcial | Comparar fuerza de piernas y agarre por separado. |
| probiotics | Parcial | Distinguir certeza, seguridad, cepas y población; cotejar ES/EN sin garantías. |
| dha | Parcial | Cruzar tabla 3 Fixed Oils con aceite, formulación, potencia y población. |
| taurine | Parcial | Ver si monografía respalda frase; pedir fuente concreta o retirar. |
| l-carnitine | No coincide | Leer p.14 L1261 y condiciones; no extrapolar a otros resultados/formulaciones. |

**PASA D138:** 40 decisiones profesionales ES/EN con fragmento y fecha antes de marcar checkedAt, separadas por forma/población/desenlace. **FALLA:** marcado automático, fuente no verificable o frase sin respaldo. Adjuntar matriz ID–archivo/línea–URL–pasaje–decisión–fecha–revisor. No se cambió ninguna ficha ni se formuló afirmación de salud.

### 221, 252, 238, 304 · Textos sustitutos

- **221:** “La PC llegó al encargo 86. El 86 quedó aceptado con observaciones; el 85b fue incompleto y solo cubrió los puntos 2 y 5. Falta qa-encargo-86b con los puntos 1–10.”
- **252:** “Seguimiento actualizado hasta QA86: 86 aceptado con observaciones y 85b incompleto. Sigue pendiente QA86b, incluida compilación, C39, conteos, Central, guiones, migraciones y congelación.”
- **238:** “Nemotron queda en pausa. La evidencia congelada solo registra redirección a N1 y ninguna entrega nueva; sin fecha hasta decisión.”
- **304:** “La portada pública de comefeliz.app y www.comefeliz.app ya está en línea: ambas respondieron HTTP 200 con TLS válido el 15-dic-2026 a las 11:20 a. m. RD y mostraron el titular bilingüe comprobado. Siguen NO PROBADOS el SHA servido, su correspondencia con claude/web-comefeliz, las rutas legales, móvil y la relación con la app.”

## Matriz final de cobertura (42 puntos; entrega/bloqueo, no aprobación)

| Sección | Punto | Resultado de este informe |
|---|---:|---|
| A | 214 | Entregado protocolo; NO PROBADO completo |
| A | 232 | Entregado protocolo; NO PROBADO completo |
| A | 234 | Entregado protocolo; NO PROBADO completo |
| A | 236 | Entregado protocolo; NO PROBADO TalkBack manual |
| A | 241 | Entregado protocolo; NO PROBADO perfiles/visor completo |
| A | 136 | Entregado cotejo/prueba; NO PROBADO teléfono |
| A | 157 | Entregado cotejo/prueba; NO PROBADO final del reto |
| A | 177 | Entregado cotejo/prueba; NO PROBADO teléfono |
| A | 179 | Entregado; visual c51 no encontrada |
| A | 198 | Entregado inventario; NO PROBADO c51 |
| A | 203 | Entregado inventario 69; NO PROBADO c51 |
| B | 110 | Diagnóstico/diff entregados; toque 1,5–2 s NO PROBADO |
| B | 246 | Siete filas documentadas; bloqueadas por servidor/cuentas/teléfono |
| B | 255 | 52 concluyentes+1 no concluyente+5 reserva; prueba entregada |
| C | 106 | Bloqueado por sandbox/servidor/cuenta |
| C | 117 | Bloqueado por chat/servidor; implementación no encontrada |
| C | 131 | Bloqueado por tienda/servidor; implementación no encontrada |
| C | 149 | Bloqueado por chat/cuenta |
| C | 155 | Bloqueado por teléfono/plan; programador no encontrado |
| C | 156 | Bloqueado por servidor de cupos/teléfono |
| C | 158 | Necesito de Marcos: cuentas regionales Apple/Google |
| C | 107 | Bloqueado por dos instalaciones/servidor/Central |
| C | 166 | Bloqueado por dos instalaciones/servidor/Central |
| C | 212 | Bloqueado por dos instalaciones/servidor/Central |
| C | 139 | Bloqueado por plan/servidor; discrepancia 21/28 |
| C | 20 | Rutas legales encontradas; integración/despliegue NO PROBADO |
| C | 254 | Paquete abogado encontrado; integración/despliegue NO PROBADO |
| C | 258 | Bloqueado: 0025/alertas ausentes de c07 |
| D | 9 | Fusionado; necesito autorización/conteo |
| D | 25 | Fusionado; necesito autorización/conteo |
| D | 216 | Fusionado; necesito autorización/conteo |
| D | 218 | Fusionado; necesito autorización/conteo |
| D | 10 | Fusionado; necesito autorización/conteo |
| D | 195 | Inventario entregado; visual teléfono NO PROBADO |
| D | 233 | Inventario entregado; necesito identificación de Marcos |
| D | 42 | Diff entregado; NO APLICADO/NO PROBADO |
| D | 100 | Bloqueado por orden/migración/despliegue |
| D | 138 | Conteos+14 acciones entregados; revisión humana pendiente |
| D | 221 | Texto entregado; QA86b pendiente |
| D | 252 | Texto entregado; QA86b pendiente |
| D | 238 | Necesito de Marcos: alcance/fecha de reanudación |
| D | 304 | Portada pública entregada/comprobada por lectura HTTP; bloqueadas las verificaciones de SHA, rama, legales, móvil y app |

## Cierre, una línea por unidad del encargo

- 214/232/234/236/241: **entregado** protocolo; bloqueado por c51, teléfonos, perfiles y TalkBack manual.
- 136: **entregado**; bloqueado por prueba de teléfono.
- 157: **entregado**; bloqueado por reto terminado en teléfono/servidor.
- 177: **entregado**; bloqueado por prueba de teléfono.
- 179: **entregado**; bloqueado por evidencia visual c51 no encontrada.
- 198: **entregado**; bloqueado por regresión punto por punto c51.
- 203: **entregado**; bloqueado por galería c51.
- 110: **entregado** diagnóstico/diff; bloqueado por toque temporizado en teléfono.
- 246: **entregado**; bloqueado por servidor, Central, tienda, reto, cuentas y teléfonos según fila.
- 255: **entregado**; bloqueado Plancha por evidencia concluyente y cinco reservas por decisión de Marcos.
- 106: **bloqueado por** compra sandbox, servidor y cuentas.
- 117: **bloqueado por** chat/servidor.
- 131: **bloqueado por** tienda/servidor.
- 149: **bloqueado por** chat/cuenta.
- 155: **bloqueado por** teléfono/plan.
- 156: **bloqueado por** servidor de cupos/teléfono.
- 158: **necesito de Marcos:** cuentas regionales de Apple/Google para confirmar métodos.
- 107/166/212: **bloqueado por** dos instalaciones, servidor, chat y Central.
- 139: **bloqueado por** plan/servidor y discrepancia 21/28.
- 20/254: **entregado** cotejo parcial; bloqueado por candidata real y despliegue autorizado.
- 258: **bloqueado por** migración 0025/alertas ausentes de la base.
- 9/25/216/218/10: **necesito de Marcos:** aclarar 17/18 y autorizar hasta 50 créditos.
- 195: **entregado** inventario; bloqueado por prueba visual.
- 233: **necesito de Marcos:** identificar curl y ejercicio Smith.
- 42: **entregado** diff; bloqueado por integración/prueba; maqueta fuente no encontrada.
- 100: **bloqueado por** orden de despliegue, 0025, D1/Worker y correo.
- 138: **entregado** conteo/acciones; bloqueado por revisión profesional.
- 221: **entregado** texto; bloqueado por QA86b.
- 252: **entregado** texto; bloqueado por QA86b.
- 238: **necesito de Marcos:** mantener pausa o fijar N1/alcance/fecha.
- 304: **entregado** el cotejo de la portada pública ya en línea; bloqueado por verificación del SHA servido, correspondencia con la rama de Obra, rutas legales, móvil y app.

## Verificación de esta entrega

Antes de crear este archivo, la ruta no existía en chatgpt/visual; se usó creación, no sustitución. La rama observada antes del trabajo estaba en 4e1c3636fcb75d63bd7921cc306a24ff163484ab y no contenía docs/revisiones-dot ni .github/workflows; el repositorio informó has_pages=false. Webhooks/automatizaciones externas no son inspeccionables con el conector y quedan NO VERIFICABLES.

El commit de entrega, blob Git y SHA-256 del Markdown exacto se informan fuera del archivo, después de releerlo por el commit resultante. No se pidió ZIP y no se creó.


## ADENDA · Pruebas seguras ejecutadas el 15-dic-2026

Superficie: fuente congelada <code>c07b578c4b1d03156584ece0789fa42e7922fdab</code>. Ejecución en nube, con datos ficticios y aislamiento. No se modificó la app, no se usaron teléfonos, cuentas, servidor privado, formularios, correo, pipelines ni despliegue.

### Pruebas automáticas aisladas

Se ejecutaron tres suites existentes del commit congelado. Los archivos de prueba y los módulos bajo prueba se recuperaron por su blob Git exacto.

| Suite exacta | Blob Git | Resultado | Qué acredita |
|---|---|---:|---|
| <code>src/lib/__tests__/chatKeys.coverage.test.ts</code> | <code>82a9c94833d99b0b4aa6ee0899fafc83496824d5</code> | 5/5 PASA | Creación, persistencia simulada, reutilización y sustitución de una clave ilegible. |
| <code>src/lib/__tests__/guideProgress.test.ts</code> | <code>d486b6042526e141d196eba1575511ebbd6ea695</code> | 9/9 PASA | Temporizador de descanso y cálculo lógico del resumen del reto de 21 días. |
| <code>src/lib/__tests__/notifications.coverage.test.ts</code> | <code>0e86f4b31488815df7edec5eea5f385a6a252fc9</code> | 21/21 PASA | Permisos, planificación simulada, sustitución segura, recuperación de fallos y serialización de cambios. |

**Resultado final: 35/35 pruebas PASA; 3/3 suites PASA.** Comando final: <code>npm test -- --runInBand</code>; exit code 0; 0,982 s.

Módulos principales probados: <code>chatKeys.ts</code> blob <code>b887e6f492ed2395c5ea55f2eed73e15c5831dde</code>, <code>guideProgress.ts</code> blob <code>a4e0e73ee7ee640c72fd8d29e202bdc5a30738bf</code> y <code>notifications.ts</code> blob <code>a5c879b2d859fc4431c4177854d2f203db518343</code>.

El arnés fue mínimo con Jest/ts-jest. Los módulos Expo/React Native, almacenamiento, base de datos y store se usaron solo como resolutores y fueron reemplazados completamente por los mocks definidos por las propias suites. Una primera ejecución falló porque una configuración del arnés impedía aplicar esos mocks (<code>Platform.OS</code>/<code>SecureStore</code>); se corrigió únicamente el arnés temporal y la repetición pasó. No fue un fallo del producto.

Esto **no** equivale a ejecutar el checkout completo, <code>jest-expo</code>, typecheck, lint, pipeline o suite total; tampoco acredita comportamiento nativo, teléfono, servidor o C51.

Corrección de alcance: los paths citados antes para <code>goalHistory.test.ts</code>, <code>backupReminder.test.ts</code>, <code>resultTitles.test.ts</code> y <code>supplementCompareKeys.test.ts</code> no existen en el árbol exacto de c07; tampoco aparecieron allí por nombre las suites <code>planRenewal</code>, <code>planAdjustments</code>, <code>planNotices</code> o <code>myPlanResend</code>. No se ejecutaron y su evidencia pertenece a candidatas u otras ramas, no a esta base.

### GET públicos de solo lectura

Se hicieron GET sin formularios, correo ni escrituras:

| Superficie | Resultado observado |
|---|---|
| <code>https://comefeliz.app/</code> y <code>https://www.comefeliz.app/</code> | HTTP 200, <code>text/html; charset=utf-8</code>. |
| <code>/privacy</code>, <code>/terms</code>, <code>/support</code> y <code>/delete-account</code> en ambos hosts | HTTP 200 tras redirección; destino final <code>https://api.comefeliz.app/...</code>. |
| Las cuatro rutas anteriores con <code>?lang=en</code> | HTTP 200, HTML; destino final en <code>api.comefeliz.app</code>. |

HTTPS cargó con validación normal de certificado: curl se ejecutó sin <code>-k</code> y el navegador cargó las páginas. No se obtuvo la versión TLS negociada. En español se verificaron título, H1 y contenido visible de las cuatro páginas. En inglés solo se verificaron respuesta, tipo y destino, no paridad editorial.

### Qué cambia y qué sigue bloqueado

- Punto 157: **prueba automática de lógica PASA**; visual y persistencia real al terminar el reto siguen NO PROBADOS.
- Puntos 107/166/212: **prueba automática de claves PASA**; cambio de teléfono y reenvío extremo a extremo siguen bloqueados.
- Infraestructura de recordatorios: **prueba automática simulada PASA**; aviso específico a cinco días, “Avísame el lunes” y notificaciones reales siguen NO PROBADOS.
- Puntos 20/254: las cuatro rutas legales públicas responden en ES y EN; corrección jurídica, paridad editorial inglesa, móvil, SHA servido y correspondencia con la rama siguen NO PROBADOS.
- C51: el bundle completo declara como requisito previo c46; c46 a su vez requiere c45. No se reconstruyó un checkout completo verificable, por lo que C51 sigue separada y NO VALIDADA por esta ejecución.
- C51, teléfonos, TalkBack, rendimiento, videos, <code>FLAG_SECURE</code>, tiendas, RevenueCat, chat, Central, D1, migración 0025, correo, despliegue y rollback: **sin cambio; bloqueados/NO PROBADOS**.
