# Sistema integrado · Fase 2 · 17-dic-2026

Base `claude/correcciones-c51@aa9ce2f3910356ec71aeffa2a6176eec44cf07f4`. Enmienda 1 `040de6c8` y revisión `06d8872d`. Entrega parcial para revisión en `chatgpt/visual-fase2`. Solo vista previa, sin publicación, cobro, despliegue ni cambios de pruebas existentes.

## PASA · 94 de 94 clasificados

- [Inventario por ID y por zona](SISTEMA-FASE2-CLASIFICACION.md). `src/data/zoneRoles.ts` describe objetivos y participantes secundarios por ejercicio. `zoneExercises.ts` los cruza con el atlas. 167 IDs únicos, 183 asignaciones directas y 204 indirectas, incluidas las 74 directas originales. Nueve de los nuevos IDs solo tienen rol indirecto. Revisión editorial del coach pendiente.
- [Tandas de fotos y déficit por zona](SISTEMA-FASE2-FOTOS.md). FALLA el mínimo en 12 de 21 zonas. Suman 111 relaciones pendientes para 20 y 175 para 25 contando ambos roles. Ni las 51 parejas candidatas ni las propuestas cuentan como altas. Para el catálogo actual solo falta el par de `superman`. El póster no acredita pose inicial. Sin renombrar originales ni duplicar recursos vinculados por ID.
- PASA la navegación simulada en `src/__tests__/screens/zoneRolePreview.test.tsx`. En Entrenar → Mapa → Catálogo ampliado, elegir zona y disciplina. Revisar rótulos y abrir ficha. En Rutinas → Editar, revisar nombre, miniatura y roles antes y después de añadir. Ver también `my-plan.tsx` para vínculos del catálogo. El mapa clásico sigue disponible y el selector se oculta fuera de preview.
- PASA TypeScript `npx tsc --noEmit`, ESLint focal y Jest. 7/7 en `zoneRoles.test.ts` y 103/103 en zoneRolePreview, sw15Integration, routineExerciseAdd, exerciseThumb, routineActive, routinesLegacy, myPlanQaDemo y myPlanOff. NO PROBADO el aspecto físico, la identidad de imágenes candidatas ni la técnica de cada toma. En ambos temas y tamaños de letra, falla si se recorta un nombre, cambia la zona al volver o se presenta un póster como pose inicial.

## Controles comunes

Se lanzó `CI=true npx jest --ci --silent --maxWorkers=2` en Ubuntu 24.04 local con Node 22 y las tres fases juntas en una copia temporal. Se lanzó `npx vitest run` en server sin cambios de código ni de límites. FALLA en Windows a 5021 ms en account.test.ts (nonces por usuario) y plans.test.ts (límite por cuenta), ya vistos en Fase 0. El resultado completo se registra por separado al concluir. NO PROBADO en CI remoto ni teléfonos. No usar este corte para aprobar una salida a tienda.
