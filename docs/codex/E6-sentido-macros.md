# Etapa 6: que los macros tengan sentido de principio a fin (como MyFitnessPal)

## Objetivo
Que la persona entienda en todo momento: cuál es su meta, cuánto lleva, cuánto le queda y qué hacer ahora.

## Qué construir
1. **Hoy** (`src/app/(tabs)/today.tsx`): la tarjeta de calorías («TuDiaCard») usa la misma cuenta que «Mis macros de hoy»
   (meta − comida + ejercicio) y un toque la abre.
2. **Macros** (`src/app/macros.tsx`): si hay perfil, arriba un acceso «Ver mis macros de hoy».
3. **Después de registrar una comida**: volver a donde se vino y mostrar cuánto queda (una línea, no una pantalla nueva).
4. **Coherencia**: Hoy, «Mis macros de hoy», el diario y el resumen semanal muestran el mismo número para el mismo día.
   Prueba que lo compare.
5. **Calorías de ejercicio**: Marcos pidió seguir MyFitnessPal, que las suma a lo que queda. El esquema
   (`docs/ESQUEMA_COME_FELIZ.md` 2.5, decisión E2) recomendaba no sumarlas. Se suman, con la línea que ya explica la
   cuenta; si Marcos dice lo contrario en la sala, se agrega un interruptor.

## Criterios de aceptación
- Mismo día, mismo número en las cuatro pantallas (prueba).
- Desde Macros, Hoy y «Mi plan» se llega a «Mis macros de hoy» en un toque.

## Avance
- [ ] Pendiente
