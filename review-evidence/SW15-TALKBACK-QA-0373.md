# SW-15 TalkBack en QA 0373

Base integrada: `0373cc12d0a5437ebc1e3199a179fcdaab006d02`.

Ancestro común con la implementación alternativa `1216fe35c1020e7ec0309402dbb034b029e2bc79`:
`5f317d6323428a4e1f0e1881328868dbc579e16e`.

## Decisión de integración

La QA ya contiene el mapa SW-15 en `workout-map.tsx`, `Sw15BodyMap.tsx` y
`sw15Atlas.ts`. No se importa `directMuscleMap.ts` ni el `workout.tsx` de la
rama alternativa porque sustituirían una implementación ya integrada y
arrastrarían diferencias de catálogo y navegación.

El único cambio de producción elimina la región viva del CTA «Ver ejercicios
directos». El conteo visible conserva `accessibilityLiveRegion="polite"` y es
el único anunciador cuando cambian la zona o el filtro.

## Protocolo físico ES

1. Abrir Entrenar > Mapa corporal.
2. Activar Pectoral. Debe oírse una sola vez «5 ejercicios directos».
3. Activar Cardio. Debe oírse una sola vez «0 ejercicios directos».
4. Volver a Todas, abrir una ficha y usar Atrás de Android.
5. Confirmar que la zona y el filtro siguen visibles y que el foco se recupera
   en la fila de origen o en un control estable cercano.

## Protocolo físico EN

1. Open Training > Body map.
2. Activate Chest. Hear “5 targeted exercises” exactly once.
3. Activate Cardio. Hear “0 targeted exercises” exactly once.
4. Return to All, open an exercise, and use Android Back.
5. Confirm the area and filter remain visible and focus returns to the source
   row or a stable nearby control.

## Puerta de cierre

- La prueba de componente acredita un único `live region` y texto ES/EN.
- TalkBack nativo y la recuperación física de foco siguen pendientes.
- HOLD ante silencio, doble voz, pérdida de estado o foco no recuperable.
