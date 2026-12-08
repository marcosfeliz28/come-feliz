# Fases de lanzamiento, marcha atrás y frontera de confianza (L2-25)

Fecha: 8 de diciembre de 2026. Fila L2-25 de `docs/DECISION-FINAL-PROPUESTAS-2026-12-08.md` (DS-006 y DS-022).
Documento sin código nuevo: usa solo los interruptores que ya existen. Lo marcado **A VERIFICAR** no se pudo comprobar
desde el repositorio (depende de las consolas de Apple, Google, RevenueCat o Cloudflare).

## Los interruptores

Hay dos clases, y la diferencia decide cómo se da marcha atrás:

- **Dentro del binario** (se fijan al compilar). Cambiarlos exige compilar, pasar la revisión de la tienda y que la gente
  actualice. La marcha atrás tarda días.
- **En el servidor** (variables de `server/wrangler.jsonc` o del panel de Cloudflare). Cambian en minutos con un
  `wrangler deploy` y afectan a todos los teléfonos a la vez.

| Interruptor | Dónde | Qué hace | Por defecto |
|---|---|---|---|
| `published` de cada producto | binario: `src/lib/serviceCatalog.ts` (`CATALOG`) | Solo lo publicado se pide a la tienda y se muestra (herramientas: `offeredTools()` en `src/lib/purchases.ts`; retos y planes: `lineProducts()` en `src/lib/plans.ts`). | Macros Avanzada, paquete de 30 fotos, 2 retos y 8 planes: sí. Rutina Avanzada y Versión completa: no. |
| `EXPO_PUBLIC_REVENUECAT_IOS_KEY` / `_ANDROID_KEY` | binario (variables de EAS) | Sin clave, `configure()` no arranca RevenueCat (`src/lib/purchases.ts`) y no hay ninguna compra en la app. | La da el perfil de compilación (secretos de EAS). |
| `FEATURES.plansStore` | binario: `src/config.ts` (constante, no variable de entorno) | Encendido, la app puede comprar retos y planes (`canSellProduct` en `src/lib/plansSelling.ts`). | `false`. |
| `EXPO_PUBLIC_CHAT_ENABLED` | binario (variable de EAS) → `FEATURES.chat` | Chat con la coach, «Mi plan» y el formulario de salud. **Un plan solo se vende con el chat encendido** (su formulario viaja por el chat); un reto no lo necesita. | Solo el perfil `preview`. |
| `COME_FELIZ_CHAT` | binario: `app.config.ts` | Mete el plugin de `expo-audio` y el permiso de micrófono (notas de voz del chat). Sin él no se declara el micrófono. | Sin poner. |
| `PLANS_ENABLED` | servidor | `/v1/plans/*` (sincronizar, empezar, pausar). Apagado, todas responden `503 not_enabled` antes de tocar nada. | `"false"`. |
| `CHAT_ENABLED` | servidor | `/v1/chat/*` y `/v1/coach-app/*` (chat y Central). Apagado, `503 not_enabled`. | `"false"`. |
| `PLANS_SIGNING_KEY` + `PLANS_PUBLIC_KEY` | servidor (secreto) + binario (`src/config.ts`) | Firman y comprueban cada servicio. Un par nuevo exige una versión nueva de la app. | Par del 5 de octubre de 2026. |
| `REVIEW_DEMO_ENABLED` | servidor | Plan de demostración para la revisión de las tiendas (L2-27, ver abajo). Solo actúa sobre compras sandbox. | `"false"`. |
| Producto disponible en la tienda | App Store Connect / Play Console | `getProducts` pide los productos a la tienda por su id: un producto quitado de la venta no vuelve y no se puede comprar. | Se crea en cada fase. |

## Fases

Cada fase supone la anterior terminada y estable al menos una semana. Ninguna fase vende fuera de la tienda (solo compras
dentro de la app) ni promete resultados: las coaches son Marcos Feliz y Génesis Vargas, no médicos, y nada es «garantizado».

### Fase 1 · Versión 1.0 sin planes ni chat

- Binario: `plansStore = false`, sin `EXPO_PUBLIC_CHAT_ENABLED`, sin `COME_FELIZ_CHAT`. La vista previa de planes está
  apagada en la tienda (`EXPO_PUBLIC_PLANS_PREVIEW` no se pone; `npm run verify:store` lo comprueba).
- Compras: si el binario lleva la clave de RevenueCat, la app pedirá Macros Avanzada y el paquete de fotos a la tienda. Para
  que la 1.0 salga **sin** compras de herramientas, esos dos productos no se envían a revisión ni se ponen a la venta en las
  consolas (la app no recibe nada de `getProducts` y no ofrece nada). **A VERIFICAR** en la consola de cada tienda antes
  de enviar.
- Servidor: `PLANS_ENABLED = "false"`, `CHAT_ENABLED = "false"`.
- Marcha atrás: no hay nada que apagar; un error grave se arregla con una versión nueva (o una actualización OTA de EAS si
  solo cambia JavaScript: **A VERIFICAR** que el canal de la tienda tenga `eas update` configurado).

### Fase 2 · Compras de herramientas

- Se ponen a la venta en las tiendas `comefeliz_macros_avanzada` y `comefeliz_fotos_30` (las dos con `published: true`).
  Rutina Avanzada y la Versión completa siguen sin publicar hasta que existan los programas de Marcos.
- No hace falta binario nuevo si la 1.0 ya llevaba la clave de RevenueCat; si no la llevaba, sí.
- Marcha atrás: quitar el producto de la venta en App Store Connect y Play Console. Lo ya comprado se conserva (las
  herramientas son de pago único y RevenueCat sigue diciendo que la persona las tiene). Las fotos IA ya compradas siguen en
  el servidor. Para quitar la herramienta del código hace falta binario nuevo (`published: false`).

### Fase 3 · Retos

- Binario: `plansStore = true` y **sin** `EXPO_PUBLIC_CHAT_ENABLED`. Así `canSellProduct` vende solo los retos: los planes
  necesitan el chat y quedan fuera sin tocar el catálogo.
- Servidor: `PLANS_ENABLED = "true"` con `PLANS_SIGNING_KEY`. `CHAT_ENABLED` sigue en `"false"`.
- Tiendas: se crean y ponen a la venta `comefeliz_reto_secado` y `comefeliz_reto_aumento` (28 días). Los 8 SKU de planes
  pueden existir en la consola, pero no se ponen a la venta todavía.
- Marcha atrás rápida: `PLANS_ENABLED = "false"`. La app deja de sincronizar (503) y no crea servicios nuevos. **Ojo:** cada
  servicio va firmado con una vigencia de como mucho 7 días sin servidor (`OFFLINE_MARGIN_MS` en
  `server/src/lib/plans.ts`, comprobada en `src/lib/planSync.ts`), así que un apagado de más de una semana deja sin acceso
  a quien ya pagó (sin anuncios del reto y, en la fase 4, la Versión completa del plan) hasta que el servidor vuelva. Úsalo
  para cortes cortos. Una compra hecha mientras el servidor está apagado queda en
  RevenueCat y se recupera al volver a encenderlo (el servidor lee las compras de RevenueCat, nunca del teléfono). Para que
  nadie pague mientras tanto, quitar los dos retos de la venta en las tiendas a la vez.

### Fase 4 · Planes con coach

- Binario: `plansStore = true`, `EXPO_PUBLIC_CHAT_ENABLED = "1"` y, si se quieren notas de voz, `COME_FELIZ_CHAT = "1"`.
  Opcional: `EXPO_PUBLIC_COACH_BOX_KEY` para fijar la clave de la coach.
- Servidor: `CHAT_ENABLED = "true"` con `COACH_APP_PUBLIC_KEY` y `COACH_BOX_KEY`; la Central instalada en la PC de Marcos.
  `REVIEW_DEMO_ENABLED = "true"` solo mientras la versión está en revisión (L2-27) y de vuelta a `"false"` al aprobarse.
- Tiendas: se ponen a la venta los 8 SKU de planes (`comefeliz_plan_4/8/12`, `comefeliz_plan_gluteos_4/8/12`,
  `comefeliz_rutina_4`, `comefeliz_dieta_4`). No hay SKU nuevos: renovar es volver a comprar el de 1 mes (L2-21).
- Marcha atrás:
  - Dejar de vender: quitar los 8 SKU de la venta en las tiendas. Quien ya pagó sigue atendido.
  - `PLANS_ENABLED = "false"` tiene el mismo límite de 7 días que en la fase 3.
  - Apagar el chat: `CHAT_ENABLED = "false"` corta el chat y la Central a la vez, **y deja sin atender a quien ya pagó**:
    usarlo solo ante un problema de seguridad, avisando por WhatsApp y con la política de devoluciones
    (`docs/DEVOLUCIONES.md`). Los planes ya entregados no se pueden volver a abrir sin el servidor.
  - El tope semanal de planes nuevos (`server/src/lib/planCapacity.ts`) frena la entrada sin apagar nada.

## Frontera de confianza: qué decide el servidor y qué el teléfono

El teléfono es del cliente y puede modificarse; el servidor es nuestro. Regla: **todo lo que cuesta dinero o trabajo de una
coach lo decide el servidor**; el teléfono solo decide qué se muestra.

| Decisión | Quién decide | Con qué |
|---|---|---|
| Si una compra existe, es de esta cuenta, es sandbox o está devuelta | Servidor | Pregunta a RevenueCat por su API (`server/src/lib/revenuecat.ts`); nunca acepta compras enviadas por el teléfono. |
| Estado de un reto o plan (pagado, en revisión, entregado, activo, pausado, terminado, devuelto) | Servidor | `plan_services`; cada servicio va firmado (`signFields`) y el teléfono rechaza uno sin firma válida (`PLANS_PUBLIC_KEY`). |
| Versión completa y «sin anuncios» mientras dura un plan | Servidor (firma) → teléfono (muestra) | El teléfono lo calcula de los servicios firmados (`src/lib/access.ts`). Un teléfono manipulado puede quitarse anuncios en su propia pantalla, pero no consigue trabajo de la coach ni fotos IA. |
| Herramientas (Macros Avanzada, Rutina Avanzada) | SDK de RevenueCat en el teléfono | `purchaseStateFrom` en `src/lib/purchases.ts`. Es la única puerta que decide el teléfono: desbloquea funciones locales sin costo para nosotros. |
| Fotos IA (créditos) | Servidor | Reserva atómica de créditos (`server/src/lib/credits.ts`); las compras sandbox gastan su propio presupuesto. |
| Entrar al chat | Servidor | `403 plan_required` sin plan personalizado. |
| Leer los mensajes y los planes | Nadie más que el cliente y la coach | Cifrado de extremo a extremo (cf-box-v1): el servidor guarda cajas que no puede abrir. Por eso el servidor no puede «entregar» un plan por su cuenta. |
| Cupo semanal de planes | Servidor | `planCapacity.ts` (las compras sandbox no cuentan). |
| Fecha de entrega (2 días laborables) | Servidor | Desde `plan_intakes.created_at`, nunca desde el reloj del teléfono. |
| Qué pantallas y productos se ven | Teléfono | Interruptores del binario de la tabla de arriba. Mostrar algo no da derecho a nada: el servidor vuelve a comprobar. |
| Plan de demostración (L2-27) | Servidor | Solo con `REVIEW_DEMO_ENABLED` y una compra que RevenueCat marca como sandbox; el teléfono solo elige qué plantilla dibujar. |

## Lista antes de pasar de fase

1. `npx tsc --noEmit`, `npx jest`, `npm run verify:store` y `npm run verify:qa-config` en verde (el flujo de GitHub
   `.github/workflows/pruebas.yml` los corre en cada envío).
2. Productos de la fase creados y aprobados en las dos tiendas; los de la fase siguiente, no a la venta.
3. Variables del servidor revisadas con `wrangler deploy --dry-run` antes del despliegue real.
4. Plan de marcha atrás de la fase leído por Marcos.
