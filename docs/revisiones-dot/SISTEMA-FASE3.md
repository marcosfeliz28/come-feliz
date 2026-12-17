# Sistema integrado · Fase 3 · 17-dic-2026

Base `claude/correcciones-c51@aa9ce2f3910356ec71aeffa2a6176eec44cf07f4`. Enmienda 1 `040de6c8` y revisión `06d8872d`. Entrega parcial para revisión en `chatgpt/visual-fase3`. Solo vista previa, sin publicación, cobro, despliegue ni cambios de pruebas existentes.

## PASA · Recorrido simulado de 21 días

1. Plan completo → requisitos → elegible → Probar un ejemplo de 21 días. `src/app/plan-eligibility.tsx` exige vista previa, tienda y compra real inactivas y producto completo. El ejemplo no reserva cupo ni tramita pago. NO PROBADO un recibo real.
2. «Tu plan empieza» → cuestionario de 2, 3 o 4 sesiones por semana y casa sin equipo o gimnasio → Bajar, Subir o Mantener. `src/components/Plan21Preview.tsx` y `src/lib/preview21Copy.ts` definen pantallas, botones y textos ES/EN. El ejemplo sale sin escribir respuestas ni metas en el diario.
3. Semana → día 1 a 21 → Dieta. Revisar horas, alimentos, porciones y suma del día. En `src/lib/preview21.ts`, las porciones dependen de la meta y las cifras diarias son la suma de las comidas ilustrativas. No usa metas reales de un cliente.
4. Protocolo → abrir la ficha en la biblioteca de suplementos y volver. Es lectura opcional sin pautas de consumo. Rutina → comprobar descanso o sesión con series y miniaturas → abrir ficha de ejercicio y volver. Cambiar respuestas, salir y reentrar. Falla si conserva respuestas tras salir o se abre una compra.

## Evidencia

- PASA Jest en la última ejecución de las dos suites nuevas, 13/13. Ocho en `src/lib/__tests__/preview21.test.ts` para los 21 días, sumas, equipo, idiomas y enlaces de catálogo. Cinco en `src/__tests__/screens/plan21Preview.test.tsx` para pantalla de entrada, elegibilidad, exclusiones, navegación, retroceso e idioma.
- PASA regresión de planLines y storeBuildSelling, 49/49 antes del ajuste de textos, e i18nUsage, 3/3 tras extraer los textos. PASA ESLint focal y TypeScript sin emisión.
- NO PROBADO paquete de tienda compilado, gestos físicos, letra grande ni contraste en ZTE/OUKITEL. Repetir 1–4 en ambos temas y verificar que no se recorten enlaces y que Atrás regrese al día elegido. El ejemplo de compra no constituye una entrega personalizada de la Fase 1.

## Controles comunes

Se lanzó `CI=true npx jest --ci --silent --maxWorkers=2` en Ubuntu 24.04 local con Node 22 y las tres fases juntas en una copia temporal. Se lanzó `npx vitest run` en server sin cambios de código ni de límites. FALLA en Windows a 5021 ms en account.test.ts (nonces por usuario) y plans.test.ts (límite por cuenta), ya vistos en Fase 0. El resultado completo se registra por separado al concluir. NO PROBADO en CI remoto ni teléfonos. No usar este corte para aprobar una salida a tienda.
