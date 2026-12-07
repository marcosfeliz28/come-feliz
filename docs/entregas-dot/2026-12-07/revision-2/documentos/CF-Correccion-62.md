# 62 · Orden de Coach y Planes · Corrección

Propuesta para Marcos. En Servicios, priorizar **Planes personalizados** (plan general y variante Glúteos), luego **Retos de 21 días**, **Niveles de la app** y **Otras compras**. Usar **Canjear código** como acción separada de la compra de Coach por un mes.

| Ubicación | SKU cotejados |
|---|---|
| Plan personalizado, 4/8/12/16 semanas | `comefeliz_plan_4`, `comefeliz_plan_8`, `comefeliz_plan_12`, `comefeliz_plan_16` |
| Variante Glúteos, 4/8/12/16 semanas | `comefeliz_plan_gluteos_4`, `comefeliz_plan_gluteos_8`, `comefeliz_plan_gluteos_12`, `comefeliz_plan_gluteos_16` |
| Retos, guías de 21 días | `comefeliz_reto_secado`, `comefeliz_reto_aumento` |
| Niveles de la app | `comefeliz_basic`, `comefeliz_plus`, `comefeliz_coach` |
| Otras compras | `comefeliz_coach_1m` (compra que habilita un mes de Coach y créditos de fotos según configuración), `comefeliz_fotos_100` (paquete independiente) |

Cuando se habilite la elección de coach, mostrar a Marcos Feliz, **Coach de fitness y de transformación**, y a Génesis Vargas, **coach**. Texto propuesto: «Entrega del plan en 2 días laborables desde que envías el formulario de salud (Lun–Vie, hora de RD). Seguimiento por el chat cifrado de la app, Lun–Vie 9:00–18:00 y Sáb 9:00–12:00; domingo sin atención. Pago solo dentro de la app con Apple o Google. No se garantiza ningún resultado». El respaldo de atención es WhatsApp; no solicitar que envíe datos de salud por ese canal. Marcos decide si empezar por planes o niveles; proponemos planes.

El servidor clasifica los tres niveles como compras no consumibles. Antes de rotular el producto en la ficha comercial, cotejar los tipos reales en RevenueCat y las consolas Apple y Google. Para Coach por un mes, verificar allí disponibilidad, condiciones y catálogo de ofertas. El canje usa códigos de oferta compatibles. Queda pendiente que Marcos decida si posiciona Coach por un mes como mantenimiento posterior, compra separada o producto a retirar.

**Estado cotejado en la rama del reparto.** `FEATURES.plansStore=false` bloquea la compra de los planes y retos y el chat de coaching está apagado en el perfil de tienda auditado. Glúteos figura como «Aún no se ofrece». Los SKU en código acreditan el inventario previsto. Para niveles, fotos y Coach por un mes, verificar disponibilidad mediante el catálogo efectivo de tienda. Validación de Claude: navegar cada opción hasta su flujo, cotejar SKU y tipo recibido de tienda y comprobar que el canje se distingue de comprar.

**Referencias.** `server/src/lib/plans.ts` (PLAN_PRODUCTS: 28/56/84/112 días para ambas familias; 21 para cada guía), `server/src/lib/credits.ts`, `src/config.ts`, `docs/AUDITORIA-PLANES.md`, `docs/TIENDAS.md` y `docs/SALA_CLAUDE_CHATGPT.md`, rama `claude/expo-calorie-counter-app-8ltevm`. [Apple, App Review Guidelines §3.1](https://developer.apple.com/app-store/review/guidelines/#payments) · [Google Play, Payments](https://support.google.com/googleplay/android-developer/answer/9858738).

**Sala.** #62 jerarquía corregida con 15 SKU cotejados y horario vigente. Planes y retos con compra deshabilitada en la rama. Pendientes decisión de Marcos sobre Coach por un mes y contraste en las consolas.
