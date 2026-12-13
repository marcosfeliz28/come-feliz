# Perfil de build `qa-compras` (QA con plan de demostración local)

Implementa la opción A de `PROPUESTA-BUILD-QA-COMPRAS-2026-12-13.md`. Es la app QA (`com.marcosfeliz.comefeliz.qa`, aislada de la
de tienda) más un plan de demostración **hecho en el teléfono**. No usa red, no cobra y no toca el servidor.

## Cómo construirla
- `eas build -p android --profile qa-compras` (APK interno). El perfil `qa` no cambia.
- El perfil copia el `qa` y añade `EXPO_PUBLIC_QA_DEMO_PLAN=1`. El flag solo enciende algo si además no hay API, ni llaves
  RevenueCat, ni chat, ni vista previa de planes ni RepDB (`FEATURES.qaDemoPlan` en `src/config.ts`).
- El módulo `src/lib/qaDemoPlan.ts` se carga con `require` condicional: la build de tienda lo deja fuera.
- Antes de entregar: `npm run verify:qa-config`, `npm run verify:store`, `npx tsc --noEmit`, `CI=true npx jest`.

## Qué se ve
«Mi plan» muestra el aviso «DEMO · Cliente Ejemplo (DEMO) · Ficha de prueba hecha en este teléfono…», la etiqueta
«Demostración» y la muestra del plan (`reviewDemoPlan`, plantilla `review_demo`). Datos inventados; solo lectura, sin botones.
Nada se guarda ni se lee fuera de la app.

## Filas del QA que se podrán probar
- Ver «Mi plan» con un plan entregado y la etiqueta de demostración.
- Avisos del reto (8:00, con `QA_LOCAL_NOTIFICATIONS=1`) y «Repetir el reto» con el reto de ejemplo: ya salían en el perfil `qa`
  (`plansPreview`); esta build no los cambia. Confirmarlos en el teléfono.

## Qué NO se puede probar (no hay servidor, ni llaves, ni BILLING)
- Compras reales, precio de tienda y «ayuda para pagar».
- Chat con la coach y voz.
- PDF del plan y reenvío del plan (vienen cifrados del servidor).
- Iniciar, pausar o renovar el plan, y el aviso real de fin de plan (`plansStore` sigue en `false`).
Esas filas piden la opción B (servidor de pruebas con compras sandbox) o TestFlight/Play interno.
