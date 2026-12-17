# Sistema integrado · Fase 1 · 17-dic-2026

Base `claude/correcciones-c51@aa9ce2f3910356ec71aeffa2a6176eec44cf07f4`. Enmienda 1 `040de6c8` y revisión `06d8872d`. Entrega parcial para revisión en `chatgpt/visual-fase1`. Solo vista previa, sin publicación, cobro, despliegue ni cambios de pruebas existentes.

## PASA · Consulta y retención local

- `src/db/dailyHistory.ts` reúne por fecha local YYYY-MM-DD las filas de entries, workout_sets del propietario verificado, water, weights, day_status y la meta vigente según goals y goalHistory de kv. El plan personalizado de la sesión se aplica a fechas cubiertas. «Sin registro» se distingue de agua cero. `src/app/(tabs)/today.tsx` usa la consulta en preview con propietario disponible. Mantiene el peso más reciente de la pantalla y la lectura anterior cuando falta identidad. Sin tabla nueva, migración ni copia del diario en D1.
- `src/app/_layout.tsx` recorta antes de cargar en el arranque nativo con plansPreview. Conserva hoy y 364 fechas anteriores. La transacción preserva la meta anterior al corte, limpia referencias de plan_marks y lotes de adopción. Caducan también series antiguas sin dueño o de otros perfiles del teléfono. No asigna esas series al perfil activo. La restauración y su deshacer avisan antes de confirmar que el siguiente arranque recorta los registros antiguos.
- Ajustes → Gestionar mis datos → Borrar mi historial. `src/components/DailyHistoryControl.tsx` pide confirmación y espera 10 segundos. Deshacer, abandonar la pantalla o salir de la app durante la espera cancela. Al confirmar se borran comidas registradas, agua, pesos, cierres e historial de metas del dispositivo y solo series del perfil verificado. Se mantienen rutinas, recetas, planes, metas actuales, ajustes y copias exportadas o de seguridad. Los 14 respaldos diarios de servidor son otra política, explicada en `src/app/privacy-info.tsx`. No hay borrado remoto ni cambios en BACKUP_TABLES.

## PASA con datos ficticios · Macros

`src/store/app.ts` recibe `setPreviewPlan` en memoria. `src/lib/personalizedMacros.ts` exige plan personalizado entregado y activo, fechas inclusivas válidas y macros en rango. `goals.tsx` conserva editable el agua y muestra «Macros de tu plan personalizado». Se protegen escritura, perfil, revisión semanal y calculadora. Al cancelar, pausar, terminar o cambiar de cuenta se recuperan las metas propias. Sin interruptor en Central.

**NO PROBADO extremo a extremo.** El contenido v2 actual no trae macros estructurados del coach. El adaptador de prueba requiere entrega explícita y no persiste tras reiniciar el proceso. Antes de usarlo con clientes hay que acordar la fuente autenticada y restaurar su vigencia al iniciar. No se deducen macros de una compra o texto libre.

## Evidencia y repetición

- PASA 18/18 en las suites nuevas. SQLite real en memoria con las migraciones locales (`src/db/__tests__/dailyHistory.sqlite.test.ts`, 8 casos), interfaz simulada de borrado (`DailyHistoryControl.test.tsx`, 3) y bloqueo (`personalizedMacros.test.tsx`, 7). Tras conectar Hoy pasaron 25/25 en flujos, todayDiaryFirst, todayReto y dailyHistory.sqlite. Estos conteos se solapan. PASA TypeScript sin emisión y ESLint focal.
- PASA en Ubuntu local la repetición de account y plans, 59/59 con el límite original. Las dos pruebas que agotaron 5 s en Windows tardaron 905 y 1115 ms respectivamente.
- NO PROBADO en equipo físico. Repetir solo con un perfil de QA desechable.
  1. Cargar fechas ficticias de hace 364, 365 y 366 días y una meta anterior. Abrir dos veces. Debe quedar solo la primera de esas fechas con su meta. Restaurar el archivo, verificar aviso y repetir arranque.
  2. Confirmar borrado, deshacer antes de 10 segundos y verificar que nada cambia. Repetir sin deshacer. Deben desaparecer solo los registros indicados. Adjuntar conteos y capturas sin datos reales.
  3. Usar la entrega simulada de la prueba de macros. Intentar cambiar energía y agua, cancelar el plan y volver a editar. Falla si cambia la energía bloqueada, el agua no se puede editar o se pierden las metas propias. Adjuntar versión, fecha y estado de plan.

## Controles comunes

Se lanzó `CI=true npx jest --ci --silent --maxWorkers=2` en Ubuntu 24.04 local con Node 22 y las tres fases juntas en una copia temporal. Se lanzó `npx vitest run` en server sin cambios de código ni de límites. FALLA en Windows a 5021 ms en account.test.ts (nonces por usuario) y plans.test.ts (límite por cuenta), ya vistos en Fase 0. El resultado completo se registra por separado al concluir. NO PROBADO en CI remoto ni teléfonos. No usar este corte para aprobar una salida a tienda.
