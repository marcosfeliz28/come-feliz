# Propuesta: build de pruebas con plan de demostración (solo informe, 13 dic 2026)

Nada de esto está implementado. Se revisó `app.config.ts`, `eas.json`, `src/config.ts`, `src/data/reviewDemoPlan.ts`,
`src/app/my-plan.tsx`, `scripts/check-qa-config.cjs`, `scripts/verify-store-bundle.mjs`, `docs/REVISION_TIENDAS_DEMO.md`.

## Por qué hoy no se puede probar
- Perfil `qa` (`eas.json`): sin `EXPO_PUBLIC_API_URL`, sin llaves RevenueCat, `COME_FELIZ_CHAT=0`, sin `EXPO_PUBLIC_CHAT_ENABLED`, permiso
  `BILLING` bloqueado (`scripts/check-qa-config.cjs`). Es a propósito: la QA no habla con ningún servidor de Come Feliz.
- `FEATURES.plansStore` es `false` fijo en `src/config.ts` en TODOS los perfiles (ni producción ni preview compran hoy).
- «Mi plan» (`my-plan.tsx:138`) sale con «Chat no disponible» si `FEATURES.chat` es falso, y el plan de demostración solo aparece
  si el servicio trae `template = review_demo`, cosa que el **servidor** decide (`REVIEW_DEMO_ENABLED`, hoy `"false"` en
  `server/wrangler.jsonc:98`) para una compra **sandbox** leída de RevenueCat. Sin servidor ni compra no hay plan.
- Ojo: la QA sí tiene `plansPreview` verdadero (`EXPO_PUBLIC_PREVIEW_CONTENT=1`), así que «Repetir el reto» (`guide.tsx`, reto de
  ejemplo) y los avisos del reto (`reminders.tsx:223`, `retoTips`) **deberían poder probarse ya**; confirmar en el teléfono antes de pedir nada.

## Opciones
| | Cómo | Cobros | Servidor de producción | Veredicto |
|---|---|---|---|---|
| A | Ficha local sin red: un servicio «review_demo» fijo, creado en el teléfono | ninguno (sin llaves, sin BILLING) | no se toca | **Recomendada** |
| B | Build con servidor de pruebas aparte y compras sandbox de RevenueCat | sandbox (sin cobro, pero cuentas de tienda) | segundo Worker/D1 nuevo | Solo si se quiere probar chat/PDF de verdad |
| C | Encender `REVIEW_DEMO_ENABLED` en el servidor actual | sandbox | **sí** (afecta a la revisión) | Descartada |

## Opción A: forma más segura
1. **Flag**: `EXPO_PUBLIC_QA_DEMO_PLAN=1`, leído en `src/config.ts` como `FEATURES.qaDemoPlan`, con la misma conjunción que
   `qaMacrosAdvanced`: exige API vacía, llaves RevenueCat vacías, `PLANS_PREVIEW=0`, `CHAT_ENABLED` distinto de `1` y RepDB `0`.
   Un flag solo, o puesto en `preview`/`production`, no enciende nada.
2. **Perfil nuevo `qa-compras`** en `eas.json`: copia del `qa` más el flag. El `qa` actual no cambia. Misma identidad aislada
   (`.qa`, `comefeliz-qa`, `updates` apagadas), así que no sustituye a la app de tienda ni comparte datos con ella.
3. **Archivos** (todo bajo flag, con `require` condicional como `PREVIEW_CONTENT` para que el bundle de tienda lo pode):
   `eas.json`, `src/config.ts`, un módulo nuevo `src/lib/qaDemoPlan.ts` (el servicio ficticio `review_demo`, vigencia, estado),
   `src/app/my-plan.tsx` (leer ese servicio en lugar de `syncPlans` cuando el flag está activo),
   `scripts/check-qa-config.cjs` (afirmar el perfil nuevo: sin red, sin BILLING, flag solo allí),
   `scripts/verify-store-bundle.mjs` (marcadores del módulo nuevo, como los de `PREVIEW_MARKERS`), una prueba tipo
   `src/lib/__tests__/macrosQaBuild.test.ts` (flag verdadero solo en `qa-compras`, falso en los otros 4 perfiles y con cada intruso).
4. **Verificación antes de entregar el APK**: `npm run verify:qa-config`, `CI=true npx jest`, `npx tsc --noEmit` y
   `npm run verify:store` (build de tienda sin el módulo: debe dar OK; si aparece un marcador, no se entrega).
5. La etiqueta «Plan de demostración» y el aviso de prueba ya existen (`myPlan.demo.*`); la ficha debe verse siempre marcada.

## Filas del QA 73/74 (9, 11, 13, 17, 22, 27, 28, 29, 30, 31, 32, 35, 45)
La hoja del QA 73/74 no está en el repo: no puedo asignar cada número a su pantalla sin inventar. Por capacidad, con la opción A:

| Capacidad que pide la fila | Con opción A | Con la QA actual |
|---|---|---|
| Ver «Mi plan» con plan entregado y etiqueta Demostración | sí | no |
| Avisos del plan (fin de plan: `plansStore && chat`) | solo el aviso local (con `QA_LOCAL_NOTIFICATIONS=1`) si se simula la fecha; no el real | no |
| Avisos del reto (8:00) y «Repetir el reto» (ejemplo) | sí | **probablemente sí** (`plansPreview`) |
| Compra real, precio de tienda, «ayuda para pagar» de la tienda | **no** (sin BILLING ni RevenueCat) | no |
| Chat con la coach, voz | **no** (necesita servidor, llaves y micrófono) | no |
| PDF del plan, reenvío del plan (`requestPlanResend`) | **no** (vienen cifrados del servidor por el chat) | no |
Cada fila de arriba se marca así en la hoja; las que dependan de los «no» se prueban solo con la opción B o en TestFlight/Play interno.

## Riesgos
- Que la ficha local se cuele en la build de tienda: por eso la conjunción de variables, la poda por `require` y `verify:store`.
- Que el QA dé por bueno algo que el servidor real aún no hace: la ficha prueba pantallas, no entrega ni pagos.
- `plansStore` sigue `false`: «Comprar» no existe aunque haya ficha; no se debe encender para QA.
- Opción B: segundo servidor con claves y base propias; si se confunde la URL con la de producción, escribe en datos reales.
- Mantener el flag en un solo perfil: el `preview` ya apunta al servidor de producción y no debe ganar este flag.
- Falta confirmar con el dueño que una ficha local cuenta como «probar» las filas de plan (no sustituye una compra sandbox).
