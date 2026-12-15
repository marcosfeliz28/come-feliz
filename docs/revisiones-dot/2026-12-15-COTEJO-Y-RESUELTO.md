# Cotejo y resolución de pruebas pendientes · 15-dic-2026

## Alcance, fuente y límites

Informe único A–D. Base congelada: repositorio marcosfeliz28/come-feliz, rama de referencia claude/expo-calorie-counter-app-8ltevm, commit completo c07b578c4b1d03156584ece0789fa42e7922fdab (15-dic-2026 16:01:47 UTC), árbol 2671f883706c63e85701a354799d2ad14732050b. Encargo: docs/ENCARGO-CHATGPT-COTEJO-2026-12-15.md, blob Git exacto 28f1a836ec21b10544f8d76101aa6023d59d98da.

Primera revisión por GitHub y adenda sobre c07. Segunda vuelta limitada al dictamen `docs/DICTAMEN-COTEJO-DOT-2026-12-15.md` en `2fabcf17` (blob ccd22b59b2d7ea2c69637f4a5e4ba21468a446c0). El repositorio local permitió leer directamente la C51 exacta `c532683c10c4f6d7cf70a51ce6f8b39a14bb8f7e` el 15-dic-2026 para 195/233, 42, 139, fichas C y lista de despliegue. También se corrigió el blob de QA65. Las demás secciones conservan el alcance de su revisión original.

En esta segunda vuelta no se ejecutó la app, no se compiló, no se usaron teléfonos/cuentas/servidor, no se desplegó, no se tocó Cloudflare, no se gastaron créditos y no se aplicó ningún parche. “Entregado” significa diagnóstico, diff o protocolo escrito; no significa aprobación funcional. Todo lo que requiere teléfono, TalkBack manual, servidor, tienda, migración, correo o despliegue queda NO PROBADO.

## SECCIÓN A · Entregados sin prueba punto por punto

### 214, 232, 234, 236 y 241 · Humanoide, letra y visor

**Registro y evidencia real.** No hay prueba específica completa en c46/c51 que cubra punto por punto 21 zonas, las dos rutas de toque, claro/oscuro, perfiles de letra, movimiento reducido, etiquetas, botones accesibles y visor TalkBack.

Sí hay evidencia parcial anterior, que no equivale a esa matriz:

- QA_ENCARGO_65.md (rama claude/pc-android-qa-20, blob fc7fb8fb, líneas 10–16 y 23–25): c25 verificó 21 zonas, persistencia/apertura, claro/oscuro, “Muy grande” y movimiento reducido; también documentó contraste oscuro, desfases y etiquetas pequeñas.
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

## SECCIÓN C · Implementación y pruebas pendientes

**Corte de la segunda vuelta.** El dictamen de 2fabcf17 (líneas 54–57, 114, 131 y 143) da por implementados 117, 131, 155, 156 y 258. El cotejo directo de C51 confirma código para los cinco y el intervalo de 139. Las ubicaciones siguientes son de C51. Las pruebas automáticas citadas se localizaron, sin ejecutarlas en esta vuelta. La adenda de c07 tiene otro alcance. Integración **NO PROBADA** en las 14 fichas. Para todas, usar datos ficticios, registrar versión, SHA de binario, plataforma, idioma, hora y entorno, y excluir datos personales, recibos y claves. Rutas de tests relativas a la carpeta de su módulo salvo indicación.

### 106 · Demo del revisor

Servidor de prueba, RevenueCat, tienda sandbox y revisor ficticio. Código en `server/src/routes/plans.ts:154`, `server/src/lib/planStore.ts:248–275` y `src/app/my-plan.tsx:262`. Automática en `server/test/review-demo.test.ts`.

1. Habilitar la demo solo en pruebas y adquirir un plan sandbox con el revisor.
2. Sincronizar y abrir Mi plan. Comprobar la plantilla inmediata y el aviso de demostración.
3. Repetir con dobles de compra ordinaria, opción desactivada y reto, sin cobro.

**PASA** si solo el plan sandbox con la opción activa recibe la demo. **FALLA** si falta o se filtra a los controles. Adjuntar captura y tabla de opción, tipo de compra y resultado.

### 117 · Fuera de horario

Chat, servidor, plan y reloj de prueba en hora dominicana. Código en `src/lib/planDelivery.ts:13–19,71–95` y `src/app/chat.tsx:510`. Automática en `src/components/__tests__/chatOffHours.test.tsx:45–62`.

1. Abrir el chat el viernes a las 17:59 y 18:00. Al cerrar debe anunciar el sábado a las 09:00.
2. Probar sábado 08:59, 09:00, 11:59 y 12:00. Atención de 09:00 a antes de las 12:00.
3. Revisar domingo y lunes 08:59 y 09:00. Desde el sábado al mediodía debe señalar lunes 09:00 hasta la apertura.

**PASA** si el aviso aparece solo fuera de horario con la próxima apertura correcta. **FALLA** ante cualquier frontera o día erróneo. Adjuntar capturas y tabla horaria RD.

### 131 · Renovar 1 mes

Plan entregado, producto disponible, servidor y tienda sandbox. Código en `src/lib/planRenewal.ts:14–16,21–50`, `src/app/my-plan.tsx:22,89` y `server/src/lib/planStore.ts:272–281`. Automática en `src/lib/__tests__/planRenewal.test.ts`.

1. Abrir Mi plan con fecha final F y probar F−8, F−7, F+30 y F+31 días.
2. Dentro de la ventana tocar «Renovar 1 mes», verificar producto de un mes de la misma línea y completar en sandbox.
3. Sincronizar dos veces, revisar el vínculo con el plan anterior y comprobar el reto y la línea con renovación pendiente.

**PASA** si incluye F−7 y F+30, excluye los extremos exteriores, el reto y la renovación pendiente, y genera una sola renovación. **FALLA** por oferta indebida, producto distinto o duplicado. Adjuntar capturas, fechas y estados.

### 149 · Ejemplos del chat

Chat, cuenta ficticia, plan y conversación vacía. Código en `src/components/chatView.tsx:453–461` y `src/i18n/es.ts:970–971`. Automática en `src/components/__tests__/chatEmptyExamples.test.tsx:59,73–77`.

1. Abrir la conversación vacía en ES y EN. Localizar ejemplos sobre plan y horario.
2. Tocar los ejemplos y contar mensajes. Enviar un mensaje ficticio en ensayo y reabrir.
3. Comparar con una sesión con chat desactivado.

**PASA** si aparecen solo como texto en el chat activo vacío. **FALLA** si se envían, persisten o aparecen con chat desactivado. Adjuntar vídeo y conteos antes y después.

### 155 · Aviso cinco días antes

Plan activo con fin F, servidor, teléfono y permiso. Código en `src/lib/planNotices.ts:19–21,31–55,66–69`. Automática en `src/lib/__tests__/planNotices.test.ts`.

1. En F−6 habilitar recordatorios, sincronizar cuatro veces e inspeccionar la cola.
2. Avanzar a F−5, 09:59 y 10:00 locales, sin descanso. Abrir el aviso y comprobar Mi plan.
3. Repetir por separado con descanso que cubra las 10:00 y con cancelación previa.

**PASA** con una entrega a las 10:00 o al terminar el descanso y ninguna tras cancelar. **FALLA** por adelanto, duplicación, omisión o ruta incorrecta. Adjuntar cola, hora y captura de destino.

### 156 · Avísame el lunes

Servidor con cupo lleno, cuenta ficticia y teléfono con permiso. Código en `server/src/lib/planCapacity.ts:56–78`, `src/app/plan-eligibility.tsx:185,228` y `src/lib/planNotices.ts:59–69`. Automática en `src/lib/__tests__/planNotices.test.ts`.

1. Abrir elegibilidad sin cupo y registrar el futuro `resetsAt` y su conversión local.
2. Solicitar el aviso, volver y comprobar una sola programación. Repetir con descanso durante la apertura.
3. Tocar el aviso, verificar Planes y el cupo actualizado. En otra ejecución cancelar antes de la apertura.

**PASA** si avisa una vez en `resetsAt` o al terminar el descanso y respeta la cancelación. **FALLA** si adelanta, fija la hora, duplica o promete plaza. Adjuntar instante, cola, aviso y destino.

### 158 · Pagar sin tarjeta

Binarios con compras, producto sin adquirir y cuentas regionales Apple y Google Play. Código en `src/app/premium.tsx:184`, `src/components/NoCardNote.tsx:12–14` y `src/i18n/es.ts:1474–1475`. Automática de texto en `src/components/__tests__/noCardNote.test.ts:11–19`.

1. Abrir Premium en iOS y Android con cuentas de la región objetivo. Elegir una herramienta sin adquirir.
2. Leer la nota en ES y EN y abrir la hoja de compra sin confirmar.
3. Comparar con las alternativas de esa cuenta y cancelar en ambas tiendas.

**PASA** si cada plataforma remite a su tienda sin garantizar métodos sin confirmar. **FALLA** si mezcla tiendas o promete opciones ausentes. Adjuntar capturas sin datos financieros y matriz plataforma, región e idioma. Disponibilidad comercial NO PROBADA.

### 107 · Reenviar el plan al cambiar de teléfono

Registro de 2fabcf17 en `docs/registro/puntos.json:1063–1069`, pendiente de asignar. C51 solicita el reenvío en `src/app/my-plan.tsx:103–123,425–432` y `src/lib/chatClient.ts:231–232`. Requiere dos instalaciones, cuenta común, chat, servidor y Central. Automática en `server/test/plan-resend.test.ts:113`.

1. En A abrir un plan de compra entregado en versión N.
2. Vincular B con llave nueva y abrir Mi plan. Comprobar aviso de solicitud y entrada en Central.
3. Completar el reenvío desde Central y actualizar Mi plan en B.

**PASA** si B abre el mismo contenido como N+1, desaparece la petición y no hay otra compra. **FALLA** si se pierde, queda pendiente o duplica el cobro. Adjuntar secuencia A/B, cola y versiones.

### 166 · Cambio de llave del cliente

Registro L1653–1659, programado. C51 implementa solicitud y lista en `server/src/routes/chat.ts:778–826`, comprobación en `src/app/my-plan.tsx:432` y flujo de Central en `coach-app/src/renderer/app.ts:478–482`. Mismo entorno de 107. Automática en `src/__tests__/screens/myPlanResend.test.tsx:86–112`.

1. Abrir en B un plan cifrado para A y comprobar que se ofrece verificar la llave.
2. Contrastar identidad ficticia y llave vigente con Central por el canal previsto.
3. Reabrir Mi plan. En otra prueba simular fallo de solicitud en el doble de servidor y tocar Reintentar.

**PASA** si identifica la llave vigente, no duplica la solicitud y recupera el flujo. **FALLA** si usa la anterior o muestra éxito tras un error. Adjuntar estados y conteo sin claves.

### 212 · Entrega desde Central

El registro consultado no alcanza 212. Alcance del encargo. C51 implementa selección y reenvío en `coach-app/src/keyChange.ts:30–54` y `coach-app/src/main.ts:660–719`. Requiere Central con copia del plan, chat, servidor y B. Automáticas en `server/test/plan-resend.test.ts:113` y `server/test/plan-versions.test.ts:202`.

1. Seleccionar en Central la petición de B para un plan de compra entregado con PDF.
2. Verificar y reenviar. Abrir el plan y PDF regenerado en B.
3. Actualizar la lista y revisar historial y ausencia de otro envío automático para la misma llave.

**PASA** si N queda en historial, N+1 indica reenvío sin cambio de plan, el PDF abre y la cola se vacía. **FALLA** si sobrescribe N, falla el PDF o duplica el envío. Adjuntar historial, resultado de Central y apertura del PDF ficticio.

### 139 · Próximo ajuste cada 28 días

Registro L1383–1389. **Cada 28 días, sin discrepancia.** Cotejo directo en `src/i18n/es.ts:3305,3339`, `src/lib/planAdjustments.ts:23,55–67`, `src/lib/planRun.ts:111` y `server/src/routes/intake.ts:223`. Requiere plan sintético, reloj de prueba, app y servidor. Automáticas en `src/lib/__tests__/planAdjustments.test.ts:14–41` y `src/components/__tests__/PlanRunCard.test.tsx:87–91`.

1. Crear plan activo de 84 días iniciado el 07-dic-2026. En días 1 y 28 comparar tarjeta y servidor. Deben indicar día 28, 03-ene-2027.
2. En día 29 comprobar día 56, 31-ene-2027. En día 57 ya no hay ajuste.
3. Pausar antes del primer ajuste y verificar que conserva el día sin fecha fija. Probar plan de 28 días sin ajuste intermedio.

**PASA** si coinciden todos los casos. **FALLA** ante fecha desplazada, ajuste al finalizar o fecha fija durante pausa. Adjuntar tabla de reloj, capturas, `adjustmentDays` y `nextAdjustment`.

### 20 · Textos legales

Registro L193–199. Rutas en `server/src/index.ts:202–206` y páginas en `server/src/pages/legal.ts:551`. Requiere candidata servida en entorno autorizado y app enlazada. Automática en `src/lib/__tests__/legalUrls.test.ts:35–73`.

1. Desde la app abrir `/privacy`, `/terms`, `/support` y `/delete-account` en ES y EN.
2. Contrastar destino final, idioma, título y cuerpo con la revisión aceptada.
3. Revisar enlaces entre páginas y volver a la app sin solicitar borrado ni contactar con soporte.

**PASA** si los ocho casos abren por HTTPS, dan 200 final y muestran el contenido correcto. **FALLA** ante enlace roto, idioma erróneo o versión anterior. Adjuntar URL inicial/final, estado, idioma, captura y SHA. Los GET de la adenda solo acreditan la superficie pública de aquel momento.

### 254 · Correcciones del abogado

C51 incluye versiones ES/EN en `server/src/pages/legal.ts`, privacidad L52/147, términos L242/287, soporte L332/369 y eliminación L477/510. Requiere original aprobado, responsable jurídico y entorno de cotejo. Automáticas parciales en `server/test/privacy-coaches.test.ts:93,185` y `server/test/delete-account-page.test.ts:27,38,54`.

1. Identificar revisión por fecha y hash. Vincular cada corrección con ruta, cláusula e idioma.
2. Comparar los ocho textos renderizados, incluyendo acceso de coaches, conservación, borrado y contacto.
3. Registrar diferencias y solicitar validación jurídica de equivalencia ES/EN.

**PASA** si cada corrección coincide y consta conformidad jurídica. **FALLA** ante omisiones o contradicciones. Sin original queda bloqueado. Adjuntar matriz de cláusulas, fragmentos públicos, versión y decisión.

### 258 · Aviso si falla el servidor

El dictamen sitúa la implementación en C47, pendiente de despliegue. Confirmada en C51 en `server/migrations/0025_alert_state.sql:1–7` y `server/src/lib/alerts.ts:13,47,59`. Requiere base aislada con 0025, reloj simulado y emisor falso. Automática en `server/test/alerts.test.ts:14–63`.

1. Introducir incidencia sintética en el doble de la tarea programada y registrar el primer aviso.
2. Repetir antes de seis horas y al cumplirse seis horas.
3. Simular recuperación dos veces y comprobar emisor y estado de la alerta.

**PASA** si hay un aviso inicial, cero repeticiones antes de seis horas, un recordatorio al cumplir el intervalo y una recuperación. **FALLA** ante silencio o duplicados. Adjuntar tiempos, conteos y estado anonimizado. Correo real y producción NO PROBADOS.

### Lista del día de despliegue · NO EJECUTADA

Solo si Marcos lo ordena. Procedimiento de `2fabcf17`, `docs/PLAN-DESPLIEGUE-2026-12-14.md:3–28` (blob `408c3d6cf2db9a6cac46cf813fc84ee171954276`), dictamen L75–87 y `docs/DESPLIEGUE-HECHO-2026-12-09.md:13`. Comandos del plan para shell POSIX con proxy autorizado. El valor dummy es literal. No incluir credenciales en actas.

1. **Origen.** Verificar en wt/cand11 que `git rev-parse HEAD` da C48 `98b6d4059ae11cd3709b4de3c5c585d06c74d58a`, con árbol limpio. El cotejo Git local de server entre C48 y C51 dio diff vacío. Reconfirmar con `git diff 98b6d405 c532683c -- server`. Nunca desplegar desde chatgpt/visual ni c07b578c (solo llega a 0019). En sesión aparte desde raíz, `cd server && npx tsc --noEmit && npx vitest run`. Referencia del plan de 0 errores y 1154 OK. Detener ante fallo o cambio inexplicado. Verificar CHAT_ENABLED y PLANS_ENABLED en "false" en server/wrangler.jsonc y pagos inactivos.
2. **Puerta previa.** Desde server registrar versión anterior, hora UTC, punto reciente de `wrangler d1 time-travel info come-feliz` y existencia del objeto diario `come-feliz-backups/backups/come-feliz-AAAA-MM-DD.json.gz`. El acta del 9-dic registra 0019–0024 aplicadas. Exigir que `wrangler d1 migrations list come-feliz --remote` liste **únicamente 0025_alert_state.sql**. PARAR si falta respaldo, aparecen cero, otra o más migraciones. Estado remoto NO PROBADO.
3. **Ensayo aislado.** En copia sintética probar 0025 y cotejar recuentos. Usar `wrangler dev --remote` exclusivamente con configuración de ensayo, D1 de prueba y buzón verificado autorizado, sin bindings productivos. En un envoltorio de ensayo de server/src/lib/alerts.ts:13–21,59 invocar `notifyProblems(env, [{key:'qa258',text:'Prueba sintética'}], t, ['qa258'])`, repetir con t+600000 ms, después `notifyProblems(env, [], t+1200000, ['qa258'])`. Misma base y ámbito. Exigir un correo de alerta, cero duplicados y un «todo en orden». Si falla, revisar remitente alertas@comefeliz.app en Email Routing y continuidad del cron. Sin aislamiento o buzón, bloquear. Nunca provocar caída real.
4. **Orden literal del plan L12–13.** Desde raíz ejecutar `cd server && npx wrangler d1 migrations apply come-feliz --remote`. Verificar alert_state y cero pendientes antes de seguir. En ese mismo server, `CLOUDFLARE_API_TOKEN=dummy npx wrangler deploy`. Exigir DB, BACKUPS, ALERT_EMAIL, ALERT_TO y dominio api.comefeliz.app. Registrar ID nuevo en «Cuarto despliegue» del acta del 9-dic.
5. **Salud y páginas.** `curl https://api.comefeliz.app/health` y `curl https://come-feliz-server.marcosfeliz.workers.dev/health` deben dar 200 y `{"ok":true}`. Comprobar las cuatro rutas en ambos dominios, seguir redirecciones desde comefeliz.app y contrastar ES/EN. La app de tiendas sigue usando workers.dev hasta otra compilación. El dictamen registra cero apariciones del correo de privacidad en las cuatro rutas de api antes del cambio. Solo dos páginas insertan PRIVACY_EMAIL según C51.

| Ruta | Marcadores ES de server/src/pages/legal.ts |
|---|---|
| /privacy | L30,124,136,144 · privacidad@comefeliz.app, «se conservan las últimas 14» y «hasta 14 días» de copias |
| /terms | L258,284 · correo de privacidad y soporte@comefeliz.app para devoluciones. Aquí 14 días corresponde a la pausa |
| /support | L332–343 · «Escríbenos por WhatsApp», «Preguntas frecuentes» y enlace «Borrar tu cuenta» a /delete-account, sin enviar mensajes |
| /delete-account | L478–484 · «Eliminar cuenta vinculada», «Las copias de seguridad del servidor», «hasta 14 días más» y correo de soporte |

6. **Seguimiento.** Confirmar el siguiente cron de diez minutos sin alert_failed y nuevo objeto R2 a las 08:17 UTC del día siguiente. Adjuntar SHA, versiones, UTC, salidas saneadas de pruebas, migraciones y bindings, URL final, HTTP 200 y fragmento por ruta, cron, recuento de correos y metadatos del respaldo. PASA con todas las comprobaciones. FALLA ante discrepancias, detener y evaluar reversión.
7. **Reversión.** Ante regresión ejecutar `npx wrangler rollback` a la versión anterior anotada, repetir salud, comparar páginas con línea base y comprobar cron. Conservar alert_state, tabla aditiva con CREATE TABLE IF NOT EXISTS. Solo ante daño de datos y decisión expresa de Marcos, detener escrituras, preservar el estado actual y cuantificar y acordar recuperación con R2. **Time Travel elimina las escrituras posteriores al punto elegido.** Último recurso. Reconciliar y verificar integridad antes de reabrir.

## SECCIÓN D · Estado obligatorio

| Punto | Estado real hoy | Qué hice | Qué falta | Quién lo debe hacer | Fecha estimada |
|---|---|---|---|---|---|
| 9/25/216/218/10 fusionados | Dato recibido: 8 buenos de 17, 6 retenidos, 4 sin render; suma 18, inconsistencia | Crucé plan: 4 nuevos (#15–18)+6 reintentos (#2,7,10,12,14,19), tandas de 3, parar tras 2 retenidos | Aclarar 17/18 y autorizar. 10×5=50 créditos; si solo 9 piezas, 45, pero no coincide con lista | Marcos autoriza; ChatGPT genera; Claude integra | Plan 18-dic-2026; ejecución sin fecha hasta autorización. Pregunta: “¿Autorizas hasta 50 créditos y confirmas qué pieza se cuenta dos veces?” |
| 195 | 167 de 167 con ruta presente en C51 | Ejecuté el resolver de lista y cotejé el árbol | Render en ambos temas | Claude PC | Inventario 15-dic, QA sin fecha |
| 233 | 10 curls explícitos, 5 variantes y 4 filas de patadas y Smith | Cotejé IDs y miniaturas | Marcos, ¿qué ID de curl es incorrecto? | Marcos y Claude PC | Inventario 15-dic, decisión sin fecha |
| 42 | navigate en C51, NO PROBADO | Maqueta y diagnóstico | Reproducir antes de considerar el diff | Claude PC | Maqueta 15-dic, QA sin fecha |
| 100 | c47 documenta aviso solo servidor; NO DESPLEGADO; requiere 0025 | Verifiqué LEEME c47 | Orden, D1/Worker, remitente y rollback | Marcos decide; Claude despliega | Sin fecha. Pregunta: “¿Autorizas 0025 y despliegue c47 en ventana acordada?” |
| 138 | 0/40 checkedAt editoriales; también 0/512 catálogo | Parseo 13 lotes y tabla humana | Decisión profesional ES/EN por 40, pasaje/fecha/revisor | Persona revisora; Marcos define responsable | Sin fecha verificable |
| 221 | QA86 aceptado con observaciones; 85b incompleto; 86b pendiente | Texto nuevo | qa-encargo-86b puntos 1–10 | Claude PC; Claude revisa | Sin fecha |
| 252 | Igual corte QA86/85b/86b | Texto nuevo | Compilación/C51, C39, conteos, Central, guiones, migraciones, congelación | Claude PC; Claude revisa | Sin fecha |
| 238 | Nemotron pausado | Texto nuevo | Decidir reanudar/cerrar | Marcos+Claude | Bloqueado. Pregunta: “¿Mantengo pausa indefinida o reanudo N1; con qué alcance/fecha?” |
| 304 | Evidencia directa posterior a la base: el 15-dic-2026 a las 11:20 a. m. RD, https://comefeliz.app/ y https://www.comefeliz.app/ respondieron HTTP 200 con TLS válido y el titular “Come lo tuyo. Cuenta lo que importa.” / “Eat what you love. Track what matters.”; la portada pública ya está en línea | Corregí el estado documental obsoleto de WC6 mediante lectura pública, sin publicar ni cambiar nada | Verificar SHA exacto servido, correspondencia con claude/web-comefeliz, rutas legales, móvil y relación con la app | Claude/PC verifican en solo lectura; Marcos solo decide cambios futuros | Portada pública: comprobada 15-dic-2026 11:20 RD. Resto: sin fecha verificable |

### 195 · Filas sin foto en C51

**Lista vacía.** 167 filas, 167 IDs únicos, 0 resultados indefinidos de libraryRowThumb, 0 rutas resueltas ausentes del árbol Git, 0 excepciones por espera de pares Dot. También 0 sin exerciseThumb. Comprobación de resolución en memoria, sin renderizar ni certificar el contenido visual.

1. Desde los blobs C51, transpilar en memoria y ejecutar `src/lib/sw15Library.ts` con los parámetros de `src/lib/__tests__/exerciseThumb.test.ts:43–50` (ES, búsqueda vacía, favoritos vacíos, filtros vacíos, avanzado). Sustituir cada importación de imagen por su ruta y contrastarla con el árbol Git.
2. Evaluar `src/lib/exerciseThumb.ts:16–32` (blob 43e84ea71c31062881dc46b80efcbc7c9d363aa8). La fila usa libraryRowThumb en `src/components/Sw15ExerciseLibraryRow.tsx:25,51`. Primero Espalda V2.1 salvo superman, selección y SW15. Después la imagen fija bajo revisión y la resolución por ID canónico, con póster o imagen propia como alternativas. Contrastar excepciones con los tres fixtures dotSheetIds del test.
3. En futura QA abrir Entrenar → biblioteca sin filtros y recorrer todas las filas en ambos temas. PASA si cada ID carga imagen, FALLA si aparece pesa o imagen rota. Adjuntar ID, ruta, captura y versión. Pantalla NO PROBADA.

**Ausencias en el mapa de selección.** 131 IDs tienen entrada en SELECTION_POSES. Estos 36 carecen de ella y resuelven a la ruta indicada. Ninguno agota los mapas.

| ID | Miniatura devuelta por libraryRowThumb |
|---|---|
| `cf-sw15-side-lying-hip-abduction` | `assets/exercises/sw15-approved/cf-sw15-side-lying-hip-abduction-thumb.webp` |
| `cf-sw15-banded-standing-hip-abduction` | `assets/exercises/sw15-approved/cf-sw15-banded-standing-hip-abduction-thumb.webp` |
| `cf-sw15-band-pull-apart` | `assets/exercises/sw15-approved/cf-sw15-band-pull-apart-thumb.webp` |
| `caminata-con-mancuernas` | `assets/exercises/higgsfield-selection/video-thumbs/caminata-con-mancuernas.webp` |
| `cf-sw15-banded-standing-curl` | `assets/exercises/sw15-approved/cf-sw15-banded-standing-curl-thumb.webp` |
| `cf-sw15-leg-curl` | `assets/exercises/sw15-approved/cf-sw15-leg-curl-thumb.webp` |
| `elevacion-de-rodillas-en-estacion` | `assets/own-exercises/video-thumbs/elevacion-de-rodillas-en-estacion.webp` |
| `cf-sw15-single-leg-calf-raise` | `assets/exercises/sw15-approved/cf-sw15-single-leg-calf-raise-thumb.webp` |
| `cf-sw15-seated-single-leg-dumbbell-calf-raise` | `assets/exercises/sw15-approved/cf-sw15-seated-single-leg-dumbbell-calf-raise-thumb.webp` |
| `cf-sw15-dumbbell-calf-raise` | `assets/exercises/sw15-approved/cf-sw15-dumbbell-calf-raise-thumb.webp` |
| `cf-sw15-smith-machine-calf-raise` | `assets/exercises/sw15-approved/cf-sw15-smith-machine-calf-raise-thumb.webp` |
| `cf-sw15-machine-calf-raise` | `assets/exercises/sw15-approved/cf-sw15-machine-calf-raise-thumb.webp` |
| `cf-sw15-cable-lateral-raise` | `assets/exercises/sw15-approved/cf-sw15-cable-lateral-raise-thumb.webp` |
| `cf-sw15-side-lying-lateral-raise` | `assets/exercises/sw15-approved/cf-sw15-side-lying-lateral-raise-thumb.webp` |
| `cf-sw15-banded-fire-hydrant` | `assets/exercises/sw15-approved/cf-sw15-banded-fire-hydrant-thumb.webp` |
| `cf-sw15-plate-loaded-lateral-raise` | `assets/exercises/sw15-approved/cf-sw15-plate-loaded-lateral-raise-thumb.webp` |
| `cf-sw15-seated-dumbbell-lateral-raise` | `assets/exercises/sw15-approved/cf-sw15-seated-dumbbell-lateral-raise-thumb.webp` |
| `cf-sw15-cable-tricep-kickback` | `assets/exercises/sw15-approved/cf-sw15-cable-tricep-kickback-thumb.webp` |
| `cf-sw15-bench-dips` | `assets/exercises/sw15-approved/cf-sw15-bench-dips-thumb.webp` |
| `cf-sw15-one-arm-lat-pulldown` | `assets/exercises/sw15-approved/cf-sw15-one-arm-lat-pulldown-thumb.webp` |
| `levantarse-del-piso-sin-salto` | `assets/own-exercises/thumbs/levantarse-del-piso-sin-salto-inicio.webp` |
| `cf-sw15-reverse-nordic-curl` | `assets/exercises/sw15-approved/cf-sw15-reverse-nordic-curl-thumb.webp` |
| `paso-lateral-en-semisentadilla` | `assets/own-exercises/thumbs/paso-lateral-en-semisentadilla-inicio.webp` |
| `cf-sw15-banded-lateral-walk` | `assets/exercises/sw15-approved/cf-sw15-banded-lateral-walk-thumb.webp` |
| `peso-muerto-con-barra` | `assets/own-exercises/video-thumbs/peso-muerto-con-barra.webp` |
| `peso-muerto-rumano-con-mancuernas` | `assets/own-exercises/thumbs/peso-muerto-rumano-con-mancuernas-inicio.webp` |
| `cf-sw15-cable-pallof-press` | `assets/exercises/sw15-approved/cf-sw15-cable-pallof-press-thumb.webp` |
| `cf-sw15-chest-supported-db-row` | `assets/exercises/sw15-approved/cf-sw15-chest-supported-db-row-thumb.webp` |
| `remo-en-maquina-con-apoyo` | `assets/own-exercises/thumbs/remo-en-maquina-con-apoyo-v2_1.webp` |
| `cf-sw15-barbell-rear-delt-row` | `assets/exercises/sw15-approved/cf-sw15-barbell-rear-delt-row-thumb.webp` |
| `squat` | `assets/own-exercises/video-thumbs/squat.webp` |
| `sentadilla-con-barra` | `assets/own-exercises/video-thumbs/sentadilla-con-barra.webp` |
| `cf-sw15-hack-squat` | `assets/exercises/sw15-approved/cf-sw15-hack-squat-thumb.webp` |
| `cf-sw15-front-squat` | `assets/exercises/sw15-approved/cf-sw15-front-squat-thumb.webp` |
| `cf-sw15-step-ups` | `assets/exercises/sw15-approved/cf-sw15-step-ups-thumb.webp` |
| `superman` | `assets/own-exercises/video-thumbs/superman.webp` |

### 233 · Curls, patadas y Smith en C51

Cotejo de ID, nombres ES/EN y campo muscles del catálogo propio. Se excluyen curls femorales y nórdico inverso. Líneas de miniatura en `src/data/higgsfieldSelection.ts` (blob 4cb416677a808cfaddffbd2bb446378f7141cc92). Se conserva la carpeta real de cada recurso.

**Diez curls con bíceps explícito en muscles**

| Nombre | ID | Miniatura de lista | Línea |
|---|---|---|---|
| Curl de bíceps con barra | `curl-con-barra` | `assets/exercises/higgsfield-selection/curl-con-barra-thumb.webp` | 91 |
| Curl de bíceps con mancuernas | `curl-con-mancuernas` | `assets/exercises/higgsfield-selection/curl-con-mancuernas-thumb.webp` | 96 |
| Curl de bíceps en máquina | `curl-en-maquina` | `assets/exercises/higgsfield-selection/curl-en-maquina-thumb.webp` | 101 |
| Curl de bíceps en polea baja | `cf-sw15-cable-curl` | `assets/exercises/dot-2026-12/cf-sw15-cable-curl-thumb.webp` | 76 |
| Curl de concentración con mancuerna | `cf-sw15-concentration-curl` | `assets/exercises/dot-2026-12/cf-sw15-concentration-curl-thumb.webp` | 81 |
| Curl inclinado con mancuernas | `curl-inclinado-mancuernas` | `assets/exercises/dot-2026-12/curl-inclinado-mancuernas-thumb.webp` | 116 |
| Curl martillo | `curl-martillo` | `assets/exercises/higgsfield-selection/curl-martillo-thumb.webp` | 131 |
| Curl predicador con barra Z | `curl-predicador-barra` | `assets/exercises/dot-2026-12/curl-predicador-barra-thumb.webp` | 141 |
| Curl predicador en polea | `curl-predicador-polea` | `assets/exercises/dot-2026-12/curl-predicador-polea-thumb.webp` | 156 |
| Curl predicador unilateral con mancuerna | `curl-predicador-unilateral-mancuerna` | `assets/exercises/dot-2026-12/curl-predicador-unilateral-mancuerna-thumb.webp` | 161 |

**Cinco variantes de brazo sin etiqueta explícita de bíceps, para identificar sin reclasificar**

| Nombre | ID | Miniatura de lista | Línea |
|---|---|---|---|
| Curl inverso con barra | `curl-inverso-barra` | `assets/exercises/dot-2026-12/curl-inverso-barra-thumb.webp` | 121 |
| Curl inverso en polea | `curl-inverso-polea` | `assets/exercises/dot-2026-12/curl-inverso-polea-thumb.webp` | 126 |
| Curl martillo en polea baja con cuerda | `curl-martillo-polea` | `assets/exercises/dot-2026-12/curl-martillo-polea-thumb.webp` | 136 |
| Curl predicador inverso con barra | `curl-predicador-inverso-barra` | `assets/exercises/dot-2026-12/curl-predicador-inverso-barra-thumb.webp` | 146 |
| Curl predicador inverso en polea | `curl-predicador-inverso-polea` | `assets/exercises/dot-2026-12/curl-predicador-inverso-polea-thumb.webp` | 151 |

**Patadas de glúteo y sentadillas en Smith**

| Nombre | ID | Miniatura de lista | Línea |
|---|---|---|---|
| Patada de glúteo en cuatro apoyos | `patada-de-gluteo-en-cuatro` | `assets/exercises/dot-2026-12/patada-de-gluteo-en-cuatro-thumb.webp` | 406 |
| Patada de glúteo en polea | `patada-gluteo-polea` | `assets/exercises/dot-2026-12/patada-gluteo-polea-thumb.webp` | 411 |
| Sentadilla en Smith | `smith-machine-squat` | `assets/exercises/dot-2026-12/smith-machine-squat-thumb.webp` | 651 |
| Sentadilla hack en Smith | `sentadilla-hack-smith` | `assets/exercises/dot-2026-12/sentadilla-hack-smith-v2-thumb.webp` | 641 |

Las dos patadas y ambas sentadillas tienen par de fotos y miniatura definidos. El vídeo de patada en cuatro apoyos figura en `src/data/videosUnderReview.ts:17`. Las otras tres no figuran en esa lista. Eso no acredita disponibilidad ni aprobación de vídeo. La hack usa v2.

1. En la biblioteca de C51 buscar cada nombre y cotejar fila, ficha e ID con la tabla.
2. Comparar la imagen visible y el par de fotos con la variante indicada. PASA si coincide sin sustitución, FALLA si la variante es otra. Adjuntar capturas por ID y versión. Visual NO PROBADO.
3. Marcos, ¿qué ID de curl muestra la miniatura incorrecta y qué diferencia ves?

### 42 · Maqueta estática de navegación entregada el 15-dic-2026

Registro histórico de tres «Atrás» hasta Coach. En C51 `src/app/supplement.tsx:421` (blob 4149afafbbad04502ba3f997a141d79bcf1ecbe1) llama a `router.navigate('/supplements')`. Git blame lo atribuye a `837fc05073ca8389ff97b9a845feeced1ee1d931`. Cambiado en código, **NO PROBADO** en C51. Falta establecer si reutiliza la lista o agrega otra.

```text
[Coach] → [Suplementos · lista A] → [Ficha]
                                    │ Explorar suplementos
                                    ▼
Objetivo   [Coach] ← Atrás ← [Suplementos · lista A]
Histórico  [Coach] ← Atrás ← [Lista A] ← Atrás ← [Ficha] ← Atrás ← [Lista B]
```

La pila histórica es una hipótesis ilustrativa del síntoma. Validación futura para Claude PC:

1. Desde Coach abrir lista, desplazar, abrir ficha y tocar «Explorar suplementos».
2. Pulsar Atrás una vez, repetir tres recorridos y contrastar Atrás del sistema y de cabecera. Probar aparte entrada directa a ficha sin lista previa.
3. PASA si desde la lista recuperada se vuelve a Coach en un Atrás sin duplicar y la entrada directa conserva salida útil. FALLA si reaparecen ficha o lista intermedia. Adjuntar grabación, secuencia de rutas, versión y origen.

Solo si se reproduce la duplicación, evaluar con prueba de regresión esta alternativa del dictamen L73. Sin aplicar.

```diff
--- a/src/app/supplement.tsx
+++ b/src/app/supplement.tsx
@@ -421 +421 @@
-      <SuppButton title={t('supplements.ed.exploreMore')} onPress={() => router.navigate('/supplements')} />
+      <SuppButton title={t('supplements.ed.exploreMore')} onPress={() => router.dismissTo('/supplements')} />
```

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
| C | 117 | Implementado, bloqueado por chat y servidor |
| C | 131 | Implementado, bloqueado por tienda y servidor |
| C | 149 | Bloqueado por chat/cuenta |
| C | 155 | Implementado, bloqueado por teléfono y plan |
| C | 156 | Implementado, bloqueado por cupos y teléfono |
| C | 158 | Necesito de Marcos: cuentas regionales Apple/Google |
| C | 107 | Bloqueado por dos instalaciones/servidor/Central |
| C | 166 | Bloqueado por dos instalaciones/servidor/Central |
| C | 212 | Bloqueado por dos instalaciones/servidor/Central |
| C | 139 | 28 días confirmado, integración bloqueada por plan y servidor |
| C | 20 | Rutas legales encontradas; integración/despliegue NO PROBADO |
| C | 254 | Paquete abogado encontrado; integración/despliegue NO PROBADO |
| C | 258 | Implementado, bloqueado por verificación de 0025 y despliegue |
| D | 9 | Fusionado; necesito autorización/conteo |
| D | 25 | Fusionado; necesito autorización/conteo |
| D | 216 | Fusionado; necesito autorización/conteo |
| D | 218 | Fusionado; necesito autorización/conteo |
| D | 10 | Fusionado; necesito autorización/conteo |
| D | 195 | Inventario entregado; visual teléfono NO PROBADO |
| D | 233 | Inventario entregado; necesito identificación de Marcos |
| D | 42 | Maqueta y diagnóstico entregados, NO PROBADO |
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
- 139: **bloqueado por** plan y servidor para integración. Intervalo confirmado de 28 días.
- 20/254: **entregado** cotejo de código, pendiente conformidad jurídica y despliegue autorizado.
- 258: **bloqueado por** verificación remota de 0025, despliegue y correo. Implementación confirmada.
- 9/25/216/218/10: **necesito de Marcos:** aclarar 17/18 y autorizar hasta 50 créditos.
- 195: **entregado** inventario; bloqueado por prueba visual.
- 233: **necesito de Marcos:** identificar el ID del curl con miniatura incorrecta.
- 42: **entregado** diagnóstico y maqueta. Prueba en C51 bloqueada, alternativa condicional sin aplicar.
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

## ADENDA · Pruebas de C51 en PC y Android, 15-dic-2026

Esta actualización prevalece sobre los estados anteriores de los puntos que documenta. El resto conserva su alcance. No se trasladan los resultados automáticos de c07 ni las pruebas de C39 o C46 a esta candidata.

### Identificación y ejecución

- C51 Git `c532683c10c4f6d7cf70a51ce6f8b39a14bb8f7e`. Paquete `com.marcosfeliz.comefeliz.qa`. APK leído en ambos Android con SHA-256 `f81e95cad37b0989d487f75478dd61a10925bdc8f1af180fbbdd4c8e0360b4a4`. OUKITEL C57 S con Android 14, 576×1280. ZTE Z2473 con Android 15, 720×1600. Escala Android inicial 1,0. TalkBack no estaba activo.
- Tras la autorización de Marcos se trabajó con las instalaciones de QA. Evidencia local en la carpeta privada de la PC `cf-dot-qa-c51-1512-phys`. No subir PNG, información personal ni borradores. Las referencias a archivos locales son trazabilidad para Claude PC.
- Ningún cambio de código, crédito, compra, correo, publicación, operación en Cloudflare ni migración remota. Sesiones de pruebas locales sin servicios externos. Los GET públicos se hicieron por separado.

### Automatización en C51

| Alcance y fuente | Resultado comprobado | Límite |
|---|---|---|
| Jest 29.7 local en serie, sin caché. A, B y D | 12 suites y 78 pruebas de metas, resumen, respaldo, títulos, errores de formulario y controles. 15 suites y 257 pruebas de suplementos, compras y medios. 25 suites y 229 pruebas transversales de accesibilidad, mapa, miniaturas, fotos y navegación. Total de esta tanda 564/564 | Avisos de Expo Go, React act y gráficas sin fallo. Sin snapshots. |
| Jest local, sección C, dobles y red bloqueada | 215/215 en 31 suites. Entre ellas myPlanQaDemo, myPlanResend, myPlanVersions, keyCheck, newPhone, chatOffHours, chatEmptyExamples, noCardNote, planRenewal, planNotices, planAdjustments, planPurchaseConfirm y legalUrls | Son ejecuciones por tanda. No sumar como casos únicos si hay solapamiento. |
| Servidor C51 aislado, Node 24.21.0 y Vitest 5.0.2, un worker | 180/180 en 13 suites de server/test. privacy-coaches 15, delete-account-page 4, alerts 6, plan-resend 4, review-demo 8, refunds-terms 5, chat-e2e 1, cobro 25, plan-intake 25, plans 26, todo-plans 45, chat 8 y plan-versions 8 | Se repitió por rutas exactas tras detener una selección inicial que incluía carga simulada. Sin contar esa selección ni repeticiones. |
| SQLite en memoria, migraciones Git 0001 a 0025 | PASA. La 0025 conserva los 113 objetos previos y agrega únicamente alert_state y su autoíndice. Reaplicarla mantiene el esquema. integrity_check OK. SHA-256 de 0025_alert_state.sql `69505a10c782f6cb447f8dc7e6aec3274ccf076dab7d8f1675feac0338ad6802` | Estado real de D1, envíos, despliegue y rollback NO PROBADOS. |

**246 y C.** Las filas 9 y 45 tienen cobertura de reenvío simulado hasta versión 2 y cola vacía. La 13 tiene renovación simulada (cobro.test.ts:272–310). La 17 tiene intervalos [28,56] y ninguno para cuatro semanas (L260–269). La 27 tiene planNotices. La 28 tiene planNotices y cupos del lunes (cobro.test.ts:485). La 29 tiene lógica de resumen. Las siete continúan pendientes de integración real con los requisitos de cada ficha. Lo mismo aplica a chat, cobro, demo del revisor, cuentas regionales y avisos nativos.

### 110 y 42 · Dos resultados distintos en Suplementos

**110 · PASA el toque temprano en OUKITEL, 4/4.** Detener solo el proceso QA y relanzar sin borrar datos, entrar a Coach, desplazar hasta Suplementos, abrir y tocar una vez la posición de Creatina monohidrato (245,1015). En las cuatro corridas se capturó la ficha con título en la cabecera. Los tiempos proceden del reloj monotónico del teléfono antes y después de inyectar el segundo toque, relativos al inicio de la primera orden de toque. No miden el tiempo hasta el primer fotograma.

| Corrida | Ventana del toque en segundos | Evidencia local |
|---|---|---|
| 1 | 1,68–1,80 | t1.json y cold-1.png |
| 2 | 1,64–1,76 | t2.json y cold-2.png |
| 3 | 1,66–1,78 | t3.json y cold-3.png |
| 4 | 1,67–1,79 | t4.json y cold-4.png |

La prueba acredita recepción del toque, sin demostrar fluidez continua ni un tiempo universal. El diff histórico de 110 queda descartado para C51. Ya contiene compareKeys en src/lib/supplements.ts:765,781–782,803. En ZTE, QA86b externo L8 del listado de resultados registró la lista solo a 2,79–2,81 s y éxito en el segundo toque a 4,2 s. No extrapolar entre equipos.

**42 · FALLA reproducida en C51, OUKITEL.** Desde Coach → Suplementos → Creatina monohidrato → Explorar suplementos, volver una vez devolvió la ficha, otra vez la primera lista y solo al tercer Atrás se llegó a Coach. Dos trazas completas reproducen el defecto. Una empieza por Atrás de cabecera y otra por Atrás de Android. También se observó vuelta a ficha en el recorrido anterior. Evidencia local explorar0.png, lista0.png y secuencias nav0-0.png a nav0-3.png y nav1-0.png a nav1-3.png. Queda cumplida la condición para evaluar el diff propuesto en 421. Claude debe verificar la entrada directa sin lista previa y repetir ambos recorridos tras integrar. No se aplicó el cambio.

### 195, 233 y 255 · Archivos, ficha y rutina

Se decodificaron en PC las **167 miniaturas** de rows.json con un lector de imagen. 167 hashes distintos y cero discrepancias con los blobs Git de C51. Esta prueba acredita archivos legibles. No demuestra que cada fila los renderice ni que la pose corresponda al nombre. Falta identificación visual del curl por Marcos.

En ZTE, una primera visita desde la biblioteca solo dejó ver el par de fotos de Plancha. La reapertura de la misma ficha con `workout-exercise?id=plank` mostró el control de demostración. No se confirma una ausencia permanente. Se probó cada ficha usando Ver la demostración, Pausar y Seguir. Conteos de marcas de presentación nuevas de la superficie de vídeo del paquete QA mediante SurfaceFlinger, en ventanas de muestreo independientes. Durante la pausa se esperaron al menos dos segundos. Son conteos de fotogramas, no FPS.

| ID | Reproducción | Pausa | Reanudación |
|---|---:|---:|---:|
| plank | 57 | 0 | 59 |
| curl-martillo | 56 | 0 | 55 |
| elevacion-de-rodillas-en-estacion | 55 | 0 | 55 |
| extension-de-triceps-con-mancuerna | 56 | 0 | 58 |

**PASA el control del reproductor en las cuatro fichas.** Evidencia local frames.jsonl y PNG por ID con sufijos play, pause y resume. Las muestras tienen imagen. El componente ExerciseDemo.tsx usa bucle. No se midió el final ni la posición interna del clip. Estas fichas no cierran la prueba de Técnica en rutinas B, D y G ni demuestran el ciclo completo. En la rutina QA83 se vieron Sentadilla frontal y Sentadilla hack con Ver técnica. Al explorarla, un toque alteró el campo de repeticiones en borrador de 99999 a 999999. Se salió con Atrás sin pulsar Anotar serie. La persistencia del borrador se trata aparte.

Al volver a abrir QA83 videos en el ZTE, el ejercicio seleccionado seguía siendo Sentadilla en máquina hack. El árbol visible ya no mostraba ni el valor nuevo ni el anterior. En C51, src/components/SetLog.tsx:63,228,343 separa el estado del campo de la llamada addWorkoutSet. No se pulsó Anotar serie. No se verificó el contenido de la base privada.

### 214, 232, 234, 236, 241 · Dos puntos de la figura fallan

**ZTE, español, claro, escala Android 1,0.** En Mapa corporal con Todas, se probaron por separado las diez regiones de Frente y once de Espalda. Para cada una se tocó el centro de su botón y después, en otro recorrido, el centro visible de su marcador en la figura. Se volvió arriba y se leyó el estado selected del árbol Android. Evidencia en zone.jsonl, z-label-*.png y z-figure-*.png.

| Vía | Frente | Espalda | Resultado |
|---|---:|---:|---|
| Etiqueta | 10/10 | 11/11 | PASA selección |
| Marcador de la figura | 10/10 | 9/11 | FALLA en dos zonas |

Se repitió cada discrepancia partiendo de Trapecio. Coordenadas en píxeles desde la esquina superior izquierda, sin desplazamiento. Evidencia controlled.jsonl y controlled-0.png a controlled-3.png.

| Marcador | Resultado en el centro | Control positivo en otra coordenada |
|---|---|---|
| Deltoide lateral | (319,1062) selecciona Deltoide posterior | (316,1065) selecciona Deltoide lateral |
| Abductores | (390,1194) conserva Trapecio. En el primer recorrido conservó Glúteos | (384,1136) selecciona Abductores |

En src/lib/bodyMap21.ts:71–78,95–98 las anclas usan milésimas y las áreas un plano de 1440×2560. El ancla de Abductores y=579 equivale a 1482,24 en ese plano, fuera del intervalo vertical 1044–1191 de sus polígonos. En el hombro los polígonos se solapan. En src/components/Sw15BodyMap.tsx:159–165,188,206 se distinguen trazados y botones. **Para Claude:** alinear marcador, superficie táctil y resalte tras validar anatomía, evitar que una zona intercepte el centro de otra y añadir una prueba de pertenencia exclusiva de cada ancla. No trasladar coordenadas físicas a constantes de la app. Repetir desde una selección distinta y exigir 21/21 por ambas vías, tema y dispositivo.

El resultado cubre selección. Siguen abiertas la correspondencia anatómica y lista de ejercicios por zona, persistencia tras salir, movimiento reducido, escalas y temas cruzados, lector de pantalla con voz y gestos, foco y visor con dos fotos sintéticas. No se eludió la protección de capturas.

### 198 · Interacciones de C51

- ZTE, Metas diarias → Recalcular con mi perfil. Se mostró dos veces la propuesta tras reiniciar el proceso, con Cancelar y Usar esta meta. No se aceptó la propuesta. Atrás dejó abierto el diálogo en la segunda ejecución, que se cerró con Cancelar. Evidencia recalc-0.png y recalc-1.png.
- OUKITEL, Crear alimento vacío → Guardar. En 2/2 reinicios la pantalla se desplazó al nombre, el primer campo tomó el foco y apareció «Obligatorio». El detector literal de «Escribe un nombre» dio negativo. Los PNG custom-food-error-0 y -1 y el foco del primer campo confirman el criterio funcional.
- OUKITEL, Peso. La prueba de campo vacío se detuvo porque había un valor precargado. Al añadir dígitos de prueba hasta salir del rango, 2/2 aperturas mostraron la advertencia de 30 a 300 kg. Se descartó el texto sin guardar. Evidencia wgt-0.png y wgt-1.png.
- Herramientas de entrenamiento muestra Comparar sesiones y Ver historial. No aparece Ver progreso en la captura clara y su árbol. Ver retry-workout-tools.png. Falta repetir integralmente las nueve filas, incluyendo Perfil, bienvenida, primer ejercicio, escáner, supermercado y visor.

### 203 · Galería de C51

Se seleccionaron 53 pares de vistas en español a escala normal entre OUKITEL y ZTE. Son 106 PNG distintos, con rutas y SHA-256 individuales en gallery-selected.jsonl (SHA-256 del manifiesto `07b797f1f771cd7275153ba6d24b37db1d3319dd9eb94fe2e02d33d3b6929efe`). Los prefijos clear y dark corresponden al OUKITEL. Los reintentos seleccionados son del ZTE. Las capturas iniciales rezagadas, duplicadas o en carga quedan fuera. Los accesos por URI de QA comprueban la vista de destino, sin demostrar el recorrido de todos sus botones. En /exercises se documenta el aviso de biblioteca no disponible en esa versión. /workout-library sí ofrece la lista de 167. /guide sin reto muestra el estado vacío.

Rutas sin parámetros en esta enumeración abreviada. El manifiesto conserva las consultas exactas.

```text
today log training plans coach progress settings add food meal custom-food
recipe my-foods saved-meals save-meal copy-meal plate compare what-to-eat
macros goals weight measurements month consistency wins habits
weekly-review protein-split fasting share workout workout-library
workout-map workout-agenda workout-tools workout-exercise exercise
exercises records records-compare routines routine-edit supplements
supplement my-supplements guide plan-product plan-eligibility my-plan
premium privacy-info reminders
```

**Parcial respecto a QA52.** 53 destinos de 69, sin aprobación estética global. No se cubren las demás rutas y estados con cámara, voz, fotos protegidas, sesiones, permisos o datos específicos. Se restauraron tema Sistema en OUKITEL y Claro en ZTE. No se modificó el escalado de Android.

### 138 · Control adicional sobre la candidata

Se volvieron a leer los 13 JSON en Git C51. Hay 512 IDs únicos y los 40 de revisión están presentes. Ninguna ficha contiene checkedAt, tampoco anidado. Las 40 tienen 90 referencias con 77 URL distintas, todas con esquema HTTPS y nombre de host. Es una validación de formato. A diferencia de c07, C51 sí declara y valida el campo opcional en `src/lib/supplements.ts:126,596–598,616`. La inspección de formato no reemplaza las 14 decisiones de la tabla, ni la revisión profesional de las 40 fuentes por ficha. Ninguna fecha se completó automáticamente.

### Inventario audiovisual y evidencia posterior

**Punto único 9/25/216/218/10.** Serie de Dot con 17 elegibles tras excluir 13 y 20 del tramo 2–20. Son siete buenos (3 retoma, 4, 5, 6, 8, 9 y 11), seis retenidos (2, 7, 10, 12, 14 y 19) y cuatro por renderizar (15–18). El número 1 de Claude PC se contabiliza aparte. Al incluirlo, son ocho buenos en 18 piezas. El 18-dic se puede revisar tarifa y saldo antes de decidir sobre los diez intentos restantes. A cinco créditos por intento, el supuesto de una toma por pieza cuesta 20 + 30 = 50 créditos. Rehacer también la primera añadiría cinco y queda fuera de esos diez. Sin encargo de generación ni gasto.

Fuentes: `docs/LISTA-19-VIDEOS-2026-12-13.md` en c07, blob 7edf4aa64c018cdc1af02155159d92425db092bd, e inventario `docs/QA_VIDEOS_19.csv` en chatgpt/visual, blob b70c6461cd4839d5e323193e74c00e8110fe0a8e del 13-dic. En C51 se confirmó el campo video de los cinco IDs en MEDIA_PROVISIONAL de src/data/higgsfieldSelection.ts y la excepción de rutina en src/components/OwnExerciseMedia.tsx:38–39. Sin cambiar las reservas.

**221 y 252.** QA86b localizado después de la base en `claude/pc-android-qa-20`, commit `a9a7b888dd88ecac1db2f874976a64fa7d9ef5fd` (15-dic), docs/QA_ENCARGO_86B.md, blob 449b539b3266abd4afa8193e84bec6698106e4c7. Sustituye el supuesto de que falta 86b. Aporta conteos 1·1 y evidencia de C51. Continúan pendientes los conteos 0·0, la comparación C46→C51 y el cambio de llave con servidor real. QA87 no encontrado en las dos ramas de QA consultadas. El punto 10 de ese informe midió «Diferencia» en Vista completa del OUKITEL. La fila mide 49 px con sistema 1,0, 66 px tanto con 1,3 como con 1,0 y Muy grande, y 71 px con 2,0. Los dos estados de 66 px comparten la misma imagen. Equivalencia visual local a 1,3 para esa vista, sin extrapolar al resto.

### 20, 254, 304 · Web leída desde Windows

GET del 15-dic, 13:30 RD. El dominio raíz redirigió a www. Portada y /en/ devolvieron HTTP 200 con HTML bilingüe, lang inicial es, con ambos titulares. El blob Git calculado del HTML servido fue 75400f9f49f36eaca0bf4281b1970a21371e68b6. Difiere de web/index.html (0c07baa22f0cb3662261469befefd63f98b64b56) y web/en/index.html (d963888e6fd0a2f386daf1ac105a9110bed62bd3) en claude/web-comefeliz, revisión 9d1026bbed94516812f7ac50400e84a91ac29d60. Esto no identifica el SHA desplegado ni prueba el selector interactivo.

Las cuatro rutas de comefeliz.app en ES y con ?lang=en redirigieron a api.comefeliz.app y dieron 8/8 HTTP 200 con idioma correcto. **Disponibilidad PASA, paridad con C51 incompleta.** No aparecen literalmente los correos de privacidad y soporte en el HTML. /privacy y /delete-account no muestran el plazo previsto de 14 días. En /terms la mención de 14 días corresponde a una pausa. /support contiene WhatsApp, preguntas frecuentes y enlace de borrado. No se enviaron formularios. Procede cotejo jurídico antes de considerar cerradas las correcciones.

### Cierre actualizado

- **Entregado** el resultado por superficie, con tres defectos reproducibles que requieren intervención de desarrollo y nueva prueba. Uno en el regreso de Suplementos y dos en los marcadores del mapa.
- **Bloqueado por entorno y datos** el recorrido completo con cuentas de tienda, servidor y chat reales, avisos y cobros, reenvío entre instalaciones, reto terminado, escenarios temporales, migración remota y reversión. La simulación local no los aprueba.
- **Pendiente de prueba manual** el lector de pantalla, la galería restante y las combinaciones de ambos dispositivos. **Necesito de Marcos** identificar el curl cuestionado y decidir el destino de los cinco vídeos en reserva. La validación editorial de las fichas y la revisión legal requieren sus responsables.

## Ampliación de pruebas físicas · 15-dic-2026 · C51

Se volvió a leer el APK en los dos teléfonos antes de empezar. Ambos conservaban la huella f81e95ca…0360b4a4 de la adenda anterior. Evidencia privada en la misma carpeta de la PC. El registro follow.jsonl contiene solo nombres de ruta, conteos y coincidencias con rótulos predefinidos. SHA-256 `d51f3126311dff60d28e78c0e3167e20642e7847a01d40c037ebc3de38f02a2c`.

### 203 · Corrección del denominador

El resumen de docs/QA_52_GALERIA.md en reporte-calidad (blob 2b1a38f471c18586e00922db50f6d101f04ca1d6) dice 69, pero su propia tabla contiene **71 rutas**, incluidas las tres protegidas. En C51, contar los .tsx de src/app excluyendo los dos _layout y +not-found también da 71. Por tanto a los 53 pares les faltaban 18 destinos, no 16. Esta ampliación cubre los 18 por apertura o estado de entrada, con los límites de abajo. Se conserva el total visual de 53 pares. **No equivale a 71 pantallas aprobadas.**

| Dispositivo y acceso | Respuesta observada | Qué queda |
|---|---|---|
| OUKITEL · /, /profile, /new-phone | ¿Qué quieres hacer?, formulario de perfil con Estatura y Antes de cambiar de teléfono | Sin guardar ni trasladar cuenta |
| OUKITEL · /onboarding | Vuelve a Inicio, coherente con existingProfile en src/app/onboarding.tsx:144 | Flujo inicial y errores con perfil nuevo |
| OUKITEL · /voice y /scan | Registrar por voz y opción manual de código | Sin grabar audio ni consultar productos |
| ZTE · /photo y /pending-photos | Foto con IA y Fotos por anotar | Sin tomar, enviar ni analizar fotos |
| ZTE · /checkin, /export-data, /progress-photos | ¿Cómo te fue esta semana?, Exportar mis datos y Fotos de progreso con Tomar foto | Solo rótulos del árbol de accesibilidad. Sin captura de contenido protegido, envío, exportación o apertura de imágenes privadas |
| ZTE · /coach-send, /intake, /diagnostics | Revisar antes de enviar, Tu formulario y Diagnóstico técnico | Sin remitir formulario ni iniciar acciones del diagnóstico |
| ZTE · /training-in-progress | Ir a Entrenar sin ticket | Continuidad con sesión válida |
| OUKITEL · /chat y /key-check | Chat no disponible y cabecera Código de seguridad del chat en QA con plan de demostración | Coincide con src/config.ts:154, src/app/chat.tsx:61 y key-check.tsx:33,44. No acredita conversación ni cambio de llave |
| ZTE · /routine-run | Entrada desde Mis rutinas → Empezar → Ver técnica | Ver 255. Sin terminar rutina ni anotar series |

### 198 · Escáner sin cámara

OUKITEL, 2/2 tras reiniciar el proceso. Escanear → Escribir el código y los datos a mano abre Crear alimento. PASA el destino de src/app/scan.tsx:133–136. Evidencia manual-0.png y manual-1.png. No se concedieron permisos.

En ZTE, QA86 B → ejercicio 1 de 10, el botón Anterior declaró enabled=false. Coincide con src/app/routine-run.tsx:285. Evidencia first-previous.png.

Además, en Ajustes → Permisos se abrió dos veces el diálogo que explica el uso de los permisos y ofrece Abrir ajustes del teléfono, Qué sale de tu teléfono y Cerrar. Se cerró sin modificar permisos. Evidencia permissions1.png y permissions2.png.

### 255 · Reproducción desde Mis rutinas en el ZTE

Se utilizó Empezar, Siguiente y Ver técnica en rutinas QA86 existentes, sin crear rutinas, guardar series ni finalizar entrenamientos. Se avanzó por los ejercicios de prueba, por lo que puede cambiar el punto en que se reanuda la rutina. Con la demostración visible se midieron marcas nuevas de presentación en intervalos de 2,1 segundos de la superficie de video de la app, separando reproducción, pausa y reanudación. La primera lectura de Curl no identificó la capa y se descartó. Para los resultados válidos se exigió una serie temporal del reproductor, no solo el período de refresco de pantalla.

| Rutina y ejercicio | Fotogramas nuevos | Pausa | Seguir | Archivos locales |
|---|---:|---:|---:|---|
| B · Curl martillo | 54 | 0 | 55 | run-B-curl2-* |
| B · Elevación de rodillas en estación | 54 | 0 | 54 | run-B-rodillas-* |
| G · Extensión de tríceps con mancuerna | 54 | 0 | 53 | run-G-triceps-* |
| D · Plancha, ejercicio 6 de 10 | 54 | 0 | 54 | run-D-exacta-* |

**PASA el control de reproducción de los cuatro videos dentro de la rutina.** Las muestras PNG tienen imagen. Evidencia runclips.jsonl, SHA-256 `b11d114512e7bf3cbd46c18cb1ed6d23d68d35a3ff3d4e424b0d7e210e3cf203`. Excluir B-curl (medición inválida) y D-plancha (variante lateral con rodillas apoyadas, ejercicio 5). La prueba no mide el tiempo interno ni acredita por sí sola el final del bucle, un ciclo anatómico completo o la técnica correcta. Los cinco en reserva siguen sin cambios.

### Mapa · Control geométrico y letra de la app

Se extrajeron los 42 polígonos de src/lib/bodyMap21.ts en C51. Para cada ancla se multiplicó x por 1,44 e y por 2,56. Se contó la paridad de intersecciones de un rayo horizontal con cada contorno de la misma cara y se unieron los dos lados de cada zona. **18 de 21 anclas caen exclusivamente en su propia región.** El control geométrico y el toque de Android son pruebas distintas.

| Ancla en milésimas | Regiones que la contienen | Toque físico anterior |
|---|---|---|
| Deltoide lateral (308,230) | Lateral y posterior | Selecciona posterior |
| Deltoide posterior (626,238) | Ninguna | Selecciona posterior. Registrar la discrepancia, sin sumar otro fallo físico |
| Abductores (642,579) | Ninguna | Conserva selección previa |

Para depuración, las muestras (304,244), (640,218) y (623,415) respectivamente caen en una sola región en el cálculo estático. La última tiene muy poco margen. No sustituir la revisión anatómica por mover puntos a esas coordenadas. Validar también el trazado y el tamaño táctil.

ZTE claro, Android 1,0. Se pulsó Muy grande dentro de la app, se reinició el proceso QA y se abrió Mapa corporal. El árbol de Espalda expuso los once nombres, incluidos Isquiotibiales y los dos deltoides. Evidencia b-start.png, b-large.png, b-front.png y b-back-0.png. La vista se desplazó al cambiar la letra, así que la captura del selector no acredita por sí sola el valor efectivo. Se volvió a elegir Normal y se verificó el selector en normal-verify.png. Sigue sin probarse la narración, el gesto de TalkBack, el visor con dos fotos y la matriz de escalas completa.

### Alcance al cerrar esta vuelta

La lista de 71 rutas de QA52 coincide con C51 tras normalizar pestañas, parámetros e Inicio. El manifiesto anterior cubre 53, follow.jsonl añade 17 y la prueba de rutinas añade la restante. Distínganse los destinos cargados de las redirecciones y estados vacíos. Quedan pendientes las combinaciones visuales completas, la voz y gestos de TalkBack, las fotos sintéticas del visor, la revisión de los ciclos de los clips y escenarios con perfil limpio, permisos o datos temporales. Chat y compras con cuentas de prueba, avisos, continuidad entre dispositivos, despliegue y validaciones externas continúan sin aprobación. No se cambiaron código, datos de cuenta ni servicios.
