# Etapa 4: comprar el reto de 21 días y recibir dieta + suplementos + rutina conectados

## Objetivo
Que al comprar quede claro a dónde te lleva cada paso, y que lo que Marcos entrega tenga dieta, protocolo de suplementos y
rutina, unidos entre sí y con el registro diario.

## Recorrido (ya existe casi todo: `docs/FASE_C_PLAN_PERSONALIZADO.md`)
Planes → Reto 21 días → elegir **Aumento** o **Adelgazar** (hoy el producto se llama Secado; ver nota) → requisitos
(`plan-eligibility`) → pago → formulario (`/intake`) → pantalla «Tu plan está en preparación» → Marcos lo aprueba en la
Central → «Mi plan».

## Qué construir
1. **Elegir versión antes de pagar**: en `plan-product.tsx` del reto, dos opciones claras con una línea de qué cambia
   (calorías por encima o por debajo de tu gasto, misma rutina base).
2. **Pantalla «Tu plan está en preparación»** tras el formulario: qué sigue, quién lo prepara y que te llega un aviso.
   Debe verse también desde Planes y desde Hoy mientras el estado sea `in_review`.
3. **Suplementos en el plan `v:2`**: en `src/lib/planContent.ts` agregar `supplements?: { name; dose; when; note? }[]` al
   plan (y opcional por día), aceptado por `parsePlanContent` y compatible con apps viejas (lo ignoran). La Central lo
   escribe (anótalo para la sesión de la Central en la sala; ella no es parte de esta etapa).
4. **«Mi plan» conectado**:
   - Dieta del día → «Mis macros de hoy» muestra «Plan de hoy» con las comidas del plan, y «Lo comí» las pasa al diario.
   - Suplementos → se agregan a «Mis suplementos» con su hora, con un toque y confirmación.
   - Rutina → «Agregar a Mis rutinas» ya existe (`planRoutineImport.ts`); el día de entreno del plan aparece en Hoy.

## Nota de nombre
El producto ya existe como **Secado** y **Aumento**. Marcos dice «adelgazar». No cambies nombres de producto de tienda; si
el texto visible debe decir «Adelgazar» en vez de «Secado», pregúntalo en la sala antes.

## Criterios de aceptación
- Un plan `v:2` con `supplements` se lee bien; uno sin `supplements` sigue igual; uno con más de 30 se rechaza.
- Pruebas de pantalla: elegir versión, pantalla de preparación en `in_review`, «Lo comí» desde el plan llega a `entries`.
- Nada se cobra en pruebas; `PLANS_ENABLED` no se enciende en esta etapa.

## Archivos
`src/app/plan-product.tsx`, `src/app/intake.tsx`, pantalla nueva `src/app/plan-waiting.tsx`, `src/lib/planContent.ts`,
`src/app/my-plan.tsx`, `src/app/daily-macros.tsx`, `src/lib/supplements.ts`, i18n y pruebas.

## Avance
- [ ] Pendiente
