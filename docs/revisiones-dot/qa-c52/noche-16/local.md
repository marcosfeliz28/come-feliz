# C55 · QA local del cliente · 16 de diciembre de 2026

**Aserciones del bloque principal** · 414 casos, 0 fallidos y 0 omitidos en 54 suites. Esto no equivale a aprobar 30 puntos en teléfonos.

Revisión c59b17ebdf95875097f91d941f9ff776e101525a. Node 24.21.0, Jest local con --runInBand --ci --runTestsByPath. CI, EXPO_OFFLINE y EXPO_NO_TELEMETRY activos. Precarga de Node para impedir conexiones salientes por net, envíos UDP y fetch global. Datos de prueba y dobles de servicio, sin tocar cuentas ni dispositivos. El proyecto fija America/New_York para detectar cambios de hora. Los plazos dominicanos se validan en planDelivery.

[Nombres exactos y resultados de cada caso](local/casos.tsv) · SHA-256 `7b8167ba2685b95d7aa68785c188a194da979437b9f0f7c1a24a8b3377d9595f`.
Huella SHA-256 del JSON original de Jest conservado en la estación `536960b524363577da168a9260737488ae75403fd191eb8ce363e31ab8ba53c7`. Para compartir se entrega solo la tabla sin rutas locales.

**FALLA el cierre del proceso principal (salida 1).** Todas las aserciones llegaron a PASA, pero hubo actividad de React posterior al desmontaje. Jest informó «ReferenceError: You are trying to `import` a file after the Jest environment has been torn down. From src/components/__tests__/PlanRunCard.test.tsx.» La traza señala src/theme/index.ts:295, useColorScheme, y src/components/PlanRunCard.tsx:27. La repetición aislada dio 8/8 aserciones pero volvió a salir con código 1 y el mismo ReferenceError. También hubo avisos de actualización sin act en los cambios de idioma de PlanRunCard.test.tsx:97 y 100. Revisar la espera de changeLanguage y el desmontaje de renderizadores antes de aceptar la ejecución. No se ha demostrado un fallo del producto con este resultado.

## Cobertura y límites

| Punto o flujo | Evidencia que pasa en cliente | Sigue sin demostrar con estas pruebas |
|---|---|---|
| Recordatorios | Lógica, preferencias e interruptores. 68 casos en las suites `reminderPlan checkinReminder remindersRetoTips remindersRowSwitch notifications.coverage` | Recepción de avisos con app cerrada y permisos Android |
| 177 | Recordatorio de respaldo a 30 días. 4 casos en las suites `backupReminder` | Aviso en teléfono y respaldo real en R2 del día 17 |
| 53 · PDF de plan | Plantilla, opciones de impresión, referencia al PDF y variantes A4/Carta. 30 casos en las suites `planPdf planContent` | Abrir en teléfono un PDF producido por la Central |
| 107, 166, 212 | Detección de llave anterior, petición simulada y estados de pantalla. 17 casos en las suites `planResend myPlanResend chatKeys.coverage keyCheck` | Reenvío de extremo a extremo con Central y otro teléfono |
| 136 | Meta según fecha y cambios el mismo día. 20 casos en las suites `goalHistory goalsRecalc` | Comprobación visual con historial en ambos modelos |
| 155, 156 | Aviso cinco días antes, descanso, sin duplicado, ruta y aviso al reabrir cupo. 9 casos en las suites `planNotices planNoticeSource` | Entrega real y disponibilidad del lunes con servidor |
| 157 | Resumen de 28 días, rachas y datos locales. 28 casos en las suites `guideSummaryQa61 guideProgress guide.sqlite` | Final de reto en teléfonos |
| 179 | Títulos de comida sin nombres de bases de datos y con atribución separada. 2 casos en las suites `resultTitles` | Lectura visual en ambos idiomas |
| 42 y 314 · Navegación y rutas protegidas | Invitado, retorno contextual, rutas, Atrás e Inicio. 31 casos en las suites `navigationShell coachRoutes diaryNavigation supplementExplore coachSupplementsRow` | Pila Android real y acceso directo en C55 |
| 139 | Ajuste cada 28 días, excluido el último día. 4 casos en las suites `planAdjustments` | Fecha visible de un plan real |
| 106, 117, 149 | Demo de revisor, texto fuera de horario y ejemplos. 11 casos en las suites `reviewDemoPlan chatOffHours chatEmptyExamples` | Cuenta revisora y conversación real |
| 131 | Reglas de renovación y selección de un mes. 18 casos en las suites `planRenewal renewalFormAgain` | Pago real de tienda, incluido el punto 158 |

Los conteos por fila incluyen las suites completas, con casos auxiliares. El TSV incluye también las suites complementarias. Chat y compras se mantuvieron apagados.

## Puntos 21 y 126 · Maestro y visor PDF

PASA el análisis local de los nueve YAML. En cada archivo comprobé dos documentos, appId de QA y una secuencia no vacía. La suite maestroFlows revisa adicionalmente selectores de los flujos 7 a 9 y el respaldo sintético. NO PROBADO el recorrido de Maestro en Android.

| Flujo | Pasos de primer nivel |
|---|---|
| 1 Inicio a Tu dia a Hoy | 8 |
| 2 Registrar a buscar arroz a ficha del alimento | 10 |
| 3 Ficha de ejercicio (Sentadilla al aire) | 7 |
| 4 Ficha a Registrar a Anotar serie (sin guardar) | 10 |
| 5 Inicio a Ajustes | 9 |
| 6 Diagnostico a Abrir PDF de prueba (hasta el visor) | 11 |
| 7 Registrar con letra Muy grande | 21 |
| 8 Restaurar respaldo sintetico y deshacer | 29 |
| 9 Reto de ejemplo - Lo comi y deshacer | 18 |

Seis suites adicionales de Maestro y PDF de biblioteca, 46/46 casos, proceso con salida 0. Incluidos en el TSV.

## Punto 53 · PDF ficticio

PASA la impresión local de dos muestras con planPdfHtml de C55 y Chromium headless. Verificación con pypdf de dimensiones en ambas páginas, título, siete días, siete comidas, siete movimientos, idioma y estructura etiquetada. No se ejecutó la Central Electron, su pie personalizado, entrega al cliente ni lectura por voz.

| Archivo | Páginas | Medidas en puntos | SHA-256 |
|---|---|---|---|
| [a4.pdf](local/a4.pdf) | 2 | 595 × 842 | 5457733f5e79405be5ad55b3407e783cd8f7d57b48f3ab3b9a7c7e365b9655af |
| [letter.pdf](local/letter.pdf) | 2 | 612 × 792 | 01cbceb3cb1355e899ad2b4d368f0f25d86a150baeaf4dcbc430f3761d692b80 |

## Punto 247 · Herramientas de Nemotron

PASA en la referencia histórica b2bb35904e513d250f83867cc4c0e7741d16e99e citada en docs/ENCARGO_NEMOTRON_5.md de 4327f165a358c4a745381462423ca7c4dd350f8b. No encontré tools/equipo en C55 ni en ese commit de documentación. Descargué solo los cuatro archivos de la revisión indicada y comprobé los blobs Git. En una carpeta separada, node --test con concurrencia 1 completó 16 de 16, salida 0. Las ocho primeras pruebas son de armar-candidata y las otras ocho de verificar-reporte-pc. Usan repositorios y CSV ficticios, con comandos simulados. No comprueban el empaquetado de una candidata de producción.

- ok 1 - caso a: ├írbol sucio ΓåÆ rechaza
- ok 2 - caso b: base que no es antecesora ΓåÆ rechaza
- ok 3 - caso c: caso feliz con --saltar-store y comandos falsos
- ok 4 - caso d: bundle vac├¡o ΓåÆ rechaza
- ok 5 - caso e: LEEME sin SHA imposible
- ok 6 - caso f: modo simular no escribe archivos
- ok 7 - error sin argumentos obligatorios
- ok 8 - ayuda con --help
- ok 9 - caso a: todo bien - CSV v├ílido con evidencia que coincide
- ok 10 - caso b: archivo citado que falta
- ok 11 - caso c: SHA alterado
- ok 12 - caso d: correo falso en evidencia
- ok 13 - caso e: fila PASA sin evidencia
- ok 14 - caso f: archivo con CRLF - SHA normalizado coincide
- ok 15 - ayuda se muestra con --help
- ok 16 - error sin argumentos obligatorios

SHA-256 de los registros locales

- run.log · b0258450b73d31a2fd5b745fb722480f45f2dab4bbf6904894d1150a8e25d02c
- card.log · 9282ea09fd299b63188b81bd653794f8a7e38280545d59f75021a3cdabc28b8d
- maestro.log · 0cb57f52b06eb41a45a00b5bc6e4fb648ba9d9bf9f4beb6f7e04959e76dc134d
- nemo.log · a8dd12d17f11c479cd513294306d9ba7991899726d1ec63bd9da725caa91991d
