# Fase B de «Retos y planes»: cuenta, compras y sincronización

La fase B conecta los retos y planes de la app con el servidor. Sigue la propuesta «Come Feliz: Retos y
planes — propuesta de trabajo», secciones 5, 7, 9 y 10, y las decisiones del dueño del 5 de octubre de
2026. El código está en el repositorio; **no está desplegado ni publicado**. Mientras la variable
`PLANS_ENABLED` del servidor no valga `"true"`, las rutas responden `503 not_enabled`.

## Qué entra y qué no

| Entra en la fase B | Queda para la fase C |
|---|---|
| Cuenta obligatoria para comprar (Apple o Google) | Formulario y fotos cifrados de extremo a extremo |
| Registro de compras: una transacción, un servicio | Central de Marcos en su laptop |
| Servicios con «vigente hasta» firmado y 7 días sin conexión | Versiones del plan personalizado y PDF |
| Activar la guía (día 1), pausar una vez un plan | Marcos mueve el plan («en revisión», «entregado», «no viable») |
| Sincronizar las marcas con épocas | Borrado de archivos con reintentos |
| Restaurar en otro teléfono con la cuenta | |
| Borrar los datos del plan y borrar la cuenta | |
| Página web para pedir el borrado | |

## Productos en las tiendas

Catálogo aprobado por el dueño el 7 de diciembre de 2026 (auditoría §7). La fuente única es `src/lib/serviceCatalog.ts`
(la app, el servidor y la Central leen de ahí). Retos y planes: en Apple, «suscripción no renovable»; en Google, producto
de compra única consumible. Herramientas: no consumibles. Fotos: consumible. Los precios los pone cada tienda; los de
referencia (solo la vista previa de QA) están en `REFERENCE_PRICES_USD` (`src/lib/plans.ts`).

**Los 10 SKU de planes:**

| ID en la tienda | ID en la app | Tipo (línea) | Duración | Referencia USD |
|---|---|---|---|---|
| `comefeliz_reto_secado` | `guide_cut` | reto | 28 días | 30 |
| `comefeliz_reto_aumento` | `guide_bulk` | reto | 28 días | 30 |
| `comefeliz_plan_4` | `plan_4` | plan (Plan completo) | 1 mes (4 semanas) | 150 |
| `comefeliz_plan_8` | `plan_8` | plan (Plan completo) | 2 meses (8 semanas) | 285 |
| `comefeliz_plan_12` | `plan_12` | plan (Plan completo) | 3 meses (12 semanas) | 330 |
| `comefeliz_plan_gluteos_4` | `gluteos_4` | plan (glúteos) | 1 mes | 128 |
| `comefeliz_plan_gluteos_8` | `gluteos_8` | plan (glúteos) | 2 meses | 242 |
| `comefeliz_plan_gluteos_12` | `gluteos_12` | plan (glúteos) | 3 meses | 280 |
| `comefeliz_rutina_4` | `rutina_4` | solo-rutina | 1 mes | 70 |
| `comefeliz_dieta_4` | `dieta_4` | solo-dieta | 1 mes | 70 |

**Herramientas y fotos** (permisos de RevenueCat: `macros_avanzada` y `rutina_avanzada`; «sin anuncios» se calcula):

| ID en la tienda | Da | Publicado | Referencia USD |
|---|---|---|---|
| `comefeliz_macros_avanzada` | `macros_avanzada` + 10 fotos con IA | sí | 19.99 |
| `comefeliz_rutina_avanzada` | `rutina_avanzada` | no (hasta que existan los programas de Marcos) | 14.99 |
| `comefeliz_completa` | `macros_avanzada` + `rutina_avanzada` + 10 fotos | sí | 29.99 |
| `comefeliz_fotos_30` | 30 fotos con IA que no vencen | sí | 4.99 |

Un plan con coach da la Versión completa y quita los anuncios mientras dura (entregado, en curso o pausado); no incluye
fotos con IA. Un reto quita los anuncios mientras dura. Los permisos se suman: al terminar uno, los anuncios no vuelven si
otro sigue vigente.

**Retirados** (no se crean nunca; solo pueden tenerlos datos de prueba, que siguen leyéndose): `comefeliz_basic`,
`comefeliz_plus`, `comefeliz_coach`, `comefeliz_coach_1m` (conservan sin anuncios y sus fotos), `comefeliz_fotos_100`
(conserva sus 100 fotos), `comefeliz_plan_16` y `comefeliz_plan_gluteos_16` (un servicio ya guardado sigue hasta terminar).

**Versiones viejas de la app:** una versión que no conoce un producto descarta en silencio su servicio
(`src/lib/planSync.ts`, `src/db/planRepo.ts`). Por eso los 10 SKU ya están en el código antes de la primera versión de
tienda. Cada producto nuevo que se añada después exige una versión nueva de la app antes de venderlo.

**Renovar:** comprar otra vez la misma línea cuando el plan anterior ya se entregó. El servidor marca el servicio nuevo con
`renewal_of` (migración 0023), lo pasa directo a revisión sin pedir el formulario (la Central abre el del plan anterior; no se
copia) y no deja empezarlo mientras el anterior sigue en curso. Nunca dos planes a la vez: la app no deja comprar otra línea
con un plan abierto y la Central no deja entregar un segundo plan.

**Plazo de una renovación:** los mismos 2 días laborables (con el corte de las 18:00) que un plan nuevo. Cuentan desde que se
pagó la renovación cuando reutiliza el formulario anterior, o desde que llega su formulario nuevo. El servidor manda ese
inicio como `dueFrom` (fuera de la firma) a la app y a la Central. Si los datos del plan anterior se borraron después de
pagar la renovación, el servidor la devuelve a `form_pending` (al borrar, en cada sincronización y al listar en la Central):
la app pide el formulario otra vez y explica por qué; la Central nunca ve una renovación «en revisión» sin formulario.

**Cupo semanal:** como máximo 10 planes nuevos por semana (lunes a domingo, hora dominicana), editable en la Central. La
app pide al servidor reservar un cupo 30 minutos antes de abrir el pago; sin cupo, no se puede pagar. Los retos no tienen cupo.

## Reglas

- **Nunca se cree al teléfono sobre una compra.** El servidor lee las compras en RevenueCat
  (`non_subscriptions`), con su número de transacción. Una compra pendiente no aparece ahí hasta
  confirmarse.
- **Una transacción, un servicio.** La clave es `<tienda>:<transacción>`; las dos tablas la tienen como
  única. Un aviso repetido o una sincronización doble no crean otro servicio.
- **Ronda del reto:** el orden de las compras válidas del mismo reto (1.ª, 2.ª…).
- **Estados** (`src/lib/planService.ts`, compartidos con la app): al registrar la compra, un reto pasa a
  «asignado» y un plan a «formulario pendiente». El cliente activa el reto eligiendo el día 1 (hoy o
  mañana). Fin = inicio + 28 días (21 hasta el 7 dic. 2026), o + semanas × 7, + los días de pausa.
- **Reembolso:** si RevenueCat marca la compra como reembolsada, el servicio pasa a «reembolsado» al
  sincronizar y el acceso termina. El diario nunca se borra.
- **Vigencia sin conexión:** cada servicio vigente lleva un «vigente hasta» = ahora + 7 días, sin pasar
  del fin. Lo firma el servidor (Ed25519, clave `PLANS_SIGNING_KEY`); la app comprueba la firma con la
  clave pública que lleva dentro. El reloj del teléfono no manda: si va por detrás de la última hora
  firmada del servidor, se usa esa.
- **Pausa:** solo un plan activo, una vez, hasta 14 días (`PAUSE_MAX_DAYS`). El reto no se pausa.
- **Marcas:** cada evento lleva id único, servicio y época. El servidor descarta los repetidos y
  rechaza los de una época vieja. Vale el último evento en el orden del servidor.
- **Borrado:**
  - «Borrar mis datos del plan»: borra las marcas y los eventos, deja el servicio como «borrado» y sube
    su época, para que un teléfono viejo no los vuelva a subir.
  - «Borrar mi cuenta»: hace lo mismo con todos los servicios de la cuenta y sube la época de la cuenta.
  - El registro mínimo de la compra (transacción, producto, fecha) se conserva, para que la misma compra
    no vuelva a crear un servicio. El plazo legal está **A VERIFICAR** con el abogado.
- **Devoluciones:** no hay trámite en la app. Se piden por correo (principal) o por WhatsApp (alternativa: +1 829 610 1655,
  `https://wa.me/18296101655`; dueño, 29 de noviembre de 2026, «Ambos») y Marcos decide fuera de la app
  (`docs/DEVOLUCIONES.md`).

## Rutas del servidor

Todas son `POST`, necesitan la sesión del teléfono y una cuenta vinculada (si no, `403 account_required`).

| Ruta | Envía | Responde |
|---|---|---|
| `/v1/plans/sync` | `{ refresh? }` | `{ serverTime, accountEpoch, services: [...] }`: cada servicio con sus marcas, firmado |
| `/v1/plans/activate` | `{ serviceId, startDate }` | El servicio firmado |
| `/v1/plans/pause` | `{ serviceId }` y `/v1/plans/resume` igual | El servicio firmado |
| `/v1/plans/events` | `{ events: [{ id, serviceId, target, done, epoch, at }] }` (hasta 200) | `{ accepted: [id], rejected: [{ id, reason }] }` |
| `/v1/plans/delete` | `{ serviceId }` | `{ ok, epoch }` |

Página pública: `/delete-account`, que explica cómo borrar la cuenta en la app y cómo pedirlo por
correo sin la app (Google Play pide un enlace web).

## En la app

| Pieza | Archivo |
|---|---|
| Comprobar lo que manda el servidor y su firma; regla del reloj; acceso | `src/lib/planSync.ts` |
| Guardar los servicios firmados; la cola que se envía; borrar lo de otra cuenta o de una época vieja | `src/db/planRepo.ts` (migración 9) |
| Una sincronización: envía la cola en grupos de 200, guarda solo si todas las firmas cuadran | `src/lib/planSyncRunner.ts` |
| Llamadas al servidor | `src/lib/api.ts` |
| Comprar un reto (con cuenta vinculada) | `src/app/plan-eligibility.tsx` |
| El reto comprado: día 1 en el servidor, marcas con su época, «conéctate» pasados 7 días, «Borrar mis datos del reto» | `src/app/guide.tsx` |

Todo esto está apagado con `FEATURES.plansStore = false` (`src/config.ts`): sin ese interruptor, la app nunca
sincroniza ni guarda un servicio comprado. `PLANS_PUBLIC_KEY` ya tiene la clave pública que hace pareja con la del
servidor (5 de octubre de 2026). Los planes personalizados siguen en «Próximamente» hasta la
fase C (necesitan el formulario).

## Lo que necesita el dueño antes de encenderla

1. ~~El servidor desplegado, con las migraciones hasta la 0013.~~ **Hecho** el 5 de octubre de 2026
   (`docs/SERVIDOR_PASO_A_PASO.md`).
2. Los 6 productos creados en las dos tiendas y en RevenueCat (sin entitlement).
3. ~~La clave de firma~~ **Hecho**: Claude la generó sin mostrarla. La privada está en el servidor como secreto
   `PLANS_SIGNING_KEY`; la pública, en `PLANS_PUBLIC_KEY` de `src/config.ts`. Para cambiarla:
   `node server/scripts/plans-signing-key.mjs --private-out <ruta-segura>`, cargar el archivo sin mostrarlo,
   borrarlo después, y después una versión nueva de la app.
4. `PLANS_ENABLED = "true"` en `server/wrangler.jsonc`, y en la app `FEATURES.plansStore = true` con la clave
   pública; después, una versión nueva de la app.
5. ~~El correo para las devoluciones y para pedir el borrado sin la app~~ **Hecho**: `marcos.feliz@gmail.com` (`CONTACT_EMAIL` y
   `BRAND.contactEmail`).
