# Paquete de la tienda: productos, claves y orden de pasos

**Para:** Marcos Feliz (dueño de Come Feliz). **Preparado:** 29 de noviembre de 2026; productos rehechos el 8 de diciembre de 2026 desde `src/lib/serviceCatalog.ts`, leyendo el código de la rama
`claude/expo-calorie-counter-app-8ltevm`. **No se creó ni se tocó nada** en App Store Connect, Google Play,
RevenueCat, AdMob ni EAS, y **no hay ninguna clave** en este documento: solo sus nombres.

Cómo leerlo: la sección 1 dice qué productos espera la app. Las secciones 2 a 5 son los clics, tienda por tienda.
La sección 6 son las claves (solo nombres) y dónde las pegas **tú**. La sección 7 es el orden y la lista de
control. La sección 8 son los interruptores de `src/config.ts` y quién decide cada uno. La sección 9 son las
contradicciones que encontré entre documentos.

> **Regla de oro:** ninguna clave se pega en un chat, un correo ni un archivo del proyecto. Se pega directamente
> en la pantalla de la tienda, de RevenueCat, de EAS o de Cloudflare que indica la sección 6.

Si algo no está en el código ni en los documentos del proyecto, dice **verificar**: es un menú o un dato que no
pude confirmar sin entrar a la cuenta. Los menús de Apple, Google y RevenueCat cambian de nombre con frecuencia.

---

## 1. Productos que el código espera (14 IDs)

**Actualizado el 8 de diciembre de 2026** a partir del catálogo único del código, `src/lib/serviceCatalog.ts`
(`CATALOG`, `PLAN_SKUS`, `STORE_SKUS`; decisiones del dueño del 7 de diciembre de 2026). Si este documento y el catálogo
no coinciden, **manda el catálogo**; una prueba (`src/lib/__tests__/storeDocsCatalog.test.ts`) avisa si la tabla de abajo
se separa de él.

Los IDs deben escribirse **exactamente así** (minúsculas, guion bajo). Un ID mal escrito y la compra no aparece.

> **Un ID creado no se puede reutilizar.** Apple no deja volver a usar un *Product ID* aunque borres el producto, y Google
> Play tampoco deja reutilizar el ID de un producto borrado. Por eso **solo se crean los IDs de la tabla de abajo**, y
> los dos sin publicar (Rutina Avanzada y Versión completa) **no se crean** hasta que Marcos los publique.

### 1.1 Los 14 productos

Precios de referencia en US$ (`REFERENCE_PRICES_USD` de `src/lib/plans.ts`; solo para la vista previa de QA, la app de
tienda muestra el precio de la tienda). Los planes con coach **no** incluyen fotos con IA; solo Macros Avanzada y la
Versión completa traen 10. 1 mes = 4 semanas = 28 días.

<!-- catalogo:inicio (generado de src/lib/serviceCatalog.ts; no editar a mano sin cambiar el catálogo) -->
| ID en la tienda | Qué es | Tipo de producto | Tipo en Apple | Tipo en Google | Entitlement en RevenueCat | Publicado | Precio de referencia (US$) |
|---|---|---|---|---|---|---|---|
| `comefeliz_macros_avanzada` | Macros Avanzada: sin anuncios, gráficas de 30 y 90 días, comparar semanas y 10 fotos con IA que no vencen | herramienta | **No consumible** (*Non-Consumable*) | Producto único (no consumible) | `macros_avanzada` | sí | 19.99 |
| `comefeliz_rutina_avanzada` | Rutina Avanzada (espera los programas de Marcos) | herramienta | **No consumible** | Producto único (no consumible) | `rutina_avanzada` | **no**: no crear todavía | 14.99 |
| `comefeliz_completa` | Versión completa: Macros Avanzada + Rutina Avanzada + 10 fotos con IA | herramienta | **No consumible** | Producto único (no consumible) | `macros_avanzada` y `rutina_avanzada` | **no**: se publica con Rutina Avanzada | 29.99 |
| `comefeliz_fotos_30` | Paquete de 30 fotos con IA, no vencen | fotos | **Consumible** | Producto único, marcado **consumible** en RevenueCat | ninguno (créditos en el servidor) | sí | 4.99 |
| `comefeliz_reto_secado` | Reto Secado, 28 días; sin anuncios mientras dura | reto | **Suscripción no renovable** (*Non-Renewing Subscription*) | Producto único, marcado **consumible** en RevenueCat | ninguno (el servidor lo lee del historial) | sí | 30 |
| `comefeliz_reto_aumento` | Reto Aumento, 28 días; sin anuncios mientras dura | reto | **Suscripción no renovable** | Producto único, **consumible** en RevenueCat | ninguno | sí | 30 |
| `comefeliz_plan_4` | Plan completo con coach, 1 mes (4 semanas); Versión completa y sin anuncios mientras dura | plan | **Suscripción no renovable** | Producto único, **consumible** en RevenueCat | ninguno | sí | 150 |
| `comefeliz_plan_8` | Plan completo con coach, 2 meses (8 semanas) | plan | **Suscripción no renovable** | Producto único, **consumible** en RevenueCat | ninguno | sí | 285 |
| `comefeliz_plan_12` | Plan completo con coach, 3 meses (12 semanas) | plan | **Suscripción no renovable** | Producto único, **consumible** en RevenueCat | ninguno | sí | 330 |
| `comefeliz_plan_gluteos_4` | Plan Glúteos con coach, 1 mes (4 semanas) | plan | **Suscripción no renovable** | Producto único, **consumible** en RevenueCat | ninguno | sí | 128 |
| `comefeliz_plan_gluteos_8` | Plan Glúteos con coach, 2 meses (8 semanas) | plan | **Suscripción no renovable** | Producto único, **consumible** en RevenueCat | ninguno | sí | 242 |
| `comefeliz_plan_gluteos_12` | Plan Glúteos con coach, 3 meses (12 semanas) | plan | **Suscripción no renovable** | Producto único, **consumible** en RevenueCat | ninguno | sí | 280 |
| `comefeliz_rutina_4` | Solo rutina con coach, 1 mes (4 semanas) | plan | **Suscripción no renovable** | Producto único, **consumible** en RevenueCat | ninguno | sí | 70 |
| `comefeliz_dieta_4` | Solo dieta con coach, 1 mes (4 semanas) | plan | **Suscripción no renovable** | Producto único, **consumible** en RevenueCat | ninguno | sí | 70 |
<!-- catalogo:fin -->

Los 10 de retos y planes son `PLAN_SKUS` (2 retos, 3 planes completos, 3 Glúteos, Solo rutina y Solo dieta). Todos los
planes dan, mientras duran, la Versión completa y sin anuncios; los retos, sin anuncios. «Sin anuncios» no es un
entitlement: la app lo calcula (`src/lib/access.ts`).

**Retirados: no se crean nunca.** `comefeliz_basic`, `comefeliz_plus`, `comefeliz_coach`, `comefeliz_coach_1m` (la
escalera de niveles antigua), los planes de 16 semanas `comefeliz_plan_16` y `comefeliz_plan_gluteos_16`, y el paquete
de 100 fotos `comefeliz_fotos_100` (sustituido por el de 30). Siguen en el catálogo marcados `retired` solo para que los
datos de QA y de prueba se lean bien; nunca se piden a la tienda ni se ofrecen. Como un ID creado no se puede reutilizar,
crearlos por error los dejaría ocupados para siempre.

### 1.2 Por qué cada tipo de producto

- **Herramientas (Macros Avanzada, Rutina Avanzada, Versión completa): no consumibles.** Se pagan una vez, no vencen y se
  recuperan con «Restaurar compras» en cualquier teléfono de la misma cuenta de Apple o Google. RevenueCat las convierte
  en los entitlements `macros_avanzada` y `rutina_avanzada`.
- **Paquete de fotos: consumible.** Se puede comprar las veces que haga falta; los créditos los cuenta el servidor (no el
  teléfono) y no vencen. En Google se marca consumible en RevenueCat (sección 4).
- **Retos y planes: suscripción no renovable en Apple; producto único consumible en Google.** Son servicios con un
  tiempo limitado (28 días o 4, 8 y 12 semanas) que se pueden volver a comprar (otra ronda de un reto, la renovación de un
  plan). Un no consumible de Apple solo se puede comprar **una vez** por cuenta y no vence, así que no sirve para algo que
  dura unas semanas y se repite; para un servicio de tiempo limitado, Apple pide la suscripción no renovable, que no se
  renueva sola, se compra otra vez cuando hace falta y no necesita grupo de suscripciones. Las fechas las lleva el
  servidor (el día 1 lo elige el cliente; `docs/FASE_B.md`), no la tienda. Si Apple aceptara un no consumible para algún
  reto en revisión, solo se podría vender una ronda por cuenta: por eso se recomienda el no renovable para todos.
  **Verificar** el tipo en el sandbox antes de crear los de producción, porque después no se puede cambiar.
- **Sin entitlement para retos y planes:** el servidor lee las compras del historial de RevenueCat y firma el servicio
  (`server/src/lib/plans.ts`); la app nunca se fía de un entitlement para eso.

### 1.3 Suscripciones con renovación automática

**El código no usa ninguna.** No hay mensualidades ni anualidades. Todo es compra única (no consumible), consumible o
suscripción no renovable (que en Apple no necesita grupo). Por eso **no hace falta crear un grupo de suscripciones** ni
sus textos de renovación. Una mensualidad que se renueve sola sería un cambio de modelo: **Marcos decide**, y hoy no está
en el plan.

---

## 2. App Store Connect (iPhone), paso a paso

Antes: cuenta de Apple Developer pagada (US$99 al año, `docs/PUBLICAR.md`) y los datos de pago e impuestos
completos en App Store Connect (**verificar**: Apple no deja vender sin el contrato de «Apps de pago»).

### 2.1 Crear la app (una sola vez)
1. Entra a [appstoreconnect.apple.com](https://appstoreconnect.apple.com) → **Apps** → botón **+** → **New App**.
2. Plataforma **iOS**. Nombre **Come Feliz**. Idioma principal **Spanish (Mexico)**. Bundle ID
   `com.marcosfeliz.comefeliz` (si no aparece en la lista, regístralo antes en developer.apple.com → *Certificates,
   Identifiers & Profiles* → *Identifiers* → **+** → *App IDs*). SKU: `comefeliz`.
3. Categoría: *Salud y forma física* (`docs/PUBLICAR.md`, paso 11).

### 2.2 Crear cada producto
Para cada fila **publicada** de la sección 1.1 (las de retos y planes, solo cuando se encienda `plansStore`, sección 8):
1. Dentro de la app → **Monetization** → **In-App Purchases** (herramientas y fotos) o **Subscriptions → Non-Renewing
   Subscriptions** (retos y planes; **verificar** el menú, Apple lo cambia) → **+**.
2. **Type** (tipo): el de la columna «Tipo en Apple».
3. **Reference Name:** el nombre interno (por ejemplo «Macros Avanzada»). Solo lo ves tú.
4. **Product ID:** pega el ID exacto de la tabla. **No se puede cambiar ni reutilizar después.**
5. **Price:** el más cercano al precio de referencia de la tabla. **Marcos decide** el precio final.
6. **Availability:** todos los países **menos Argentina** (decisión tuya del 5 de octubre de 2026,
   `docs/PUBLICAR.md`).
7. **Localization (Spanish y English):** borrador de nombre y descripción (Apple limita el nombre a 30 caracteres y la
   descripción a 45; **Marcos aprueba** los textos antes de pegarlos). Sin «garantizado», sin promesas de resultados; el
   coach es coach, no médico ni nutricionista:

   | ID | Nombre (ES) | Descripción (ES) | Name (EN) | Description (EN) |
   |---|---|---|---|---|
   | `comefeliz_macros_avanzada` | Macros Avanzada | Sin anuncios, gráficas y 10 fotos con IA | Advanced Macros | No ads, charts and 10 AI photos |
   | `comefeliz_fotos_30` | 30 fotos con IA | 30 fotos más para la foto con IA | 30 AI Photos | 30 more photos for AI photo |
   | `comefeliz_reto_secado` | Reto Secado: 28 días | Reto de 28 días para secado | Cut Challenge: 28 Days | 28-day cutting challenge |
   | `comefeliz_reto_aumento` | Reto Aumento: 28 días | Reto de 28 días para aumento | Bulk Challenge: 28 Days | 28-day bulking challenge |
   | `comefeliz_plan_4` | Plan con coach: 1 mes | Plan a distancia con tu coach, 4 semanas | Coach Plan: 1 Month | Remote plan with your coach, 4 weeks |
   | `comefeliz_plan_8` | Plan con coach: 2 meses | Plan a distancia con tu coach, 8 semanas | Coach Plan: 2 Months | Remote plan with your coach, 8 weeks |
   | `comefeliz_plan_12` | Plan con coach: 3 meses | Plan a distancia con tu coach, 12 semanas | Coach Plan: 3 Months | Remote plan with your coach, 12 weeks |
   | `comefeliz_plan_gluteos_4` | Plan Glúteos: 1 mes | Plan a distancia para glúteos, 4 semanas | Glutes Plan: 1 Month | Remote glutes plan, 4 weeks |
   | `comefeliz_plan_gluteos_8` | Plan Glúteos: 2 meses | Plan a distancia para glúteos, 8 semanas | Glutes Plan: 2 Months | Remote glutes plan, 8 weeks |
   | `comefeliz_plan_gluteos_12` | Plan Glúteos: 3 meses | Plan a distancia para glúteos, 12 semanas | Glutes Plan: 3 Months | Remote glutes plan, 12 weeks |
   | `comefeliz_rutina_4` | Solo rutina: 1 mes | Rutina a distancia con tu coach, 4 semanas | Training Only: 1 Month | Remote training with your coach, 4 weeks |
   | `comefeliz_dieta_4` | Solo dieta: 1 mes | Dieta a distancia con tu coach, 4 semanas | Diet Only: 1 Month | Remote diet with your coach, 4 weeks |

   Rutina Avanzada y Versión completa no llevan textos todavía: no se crean hasta que se publiquen.
8. **Review Screenshot (captura para el revisor):** Apple la pide por producto. La pantalla *Planes* sirve para las
   herramientas y el paquete de fotos; la de «Retos y planes», para los retos y los planes.
9. **Review Notes (notas para el revisor) del producto:** una frase, por ejemplo «Se compra en la pantalla Planes
   (Ajustes → Ver planes)» (**verificar** el texto con Claude antes de pegarlo).
10. Guarda. El estado debe quedar en **Ready to Submit**.

### 2.3 Grupo de suscripciones
**No hace falta** (sección 1.3): las suscripciones no renovables no van en un grupo.

### 2.4 Códigos de oferta
**No hay ninguno que crear.** El mes de Coach con código (`comefeliz_coach_1m`) está retirado, y el canje de códigos está
apagado en la versión de tienda (`FEATURES.codeRedemption`, sección 8).

### 2.5 Clave para RevenueCat
*Users and Access* → **Integrations** → **In-App Purchase** → genera una clave y descarga el archivo `.p8`.
**Solo se descarga una vez.** Se la entregas a RevenueCat tú mismo (sección 4). RevenueCat puede pedir también el
*Key ID* y el *Issuer ID*, que aparecen en esa misma página (**verificar**).

### 2.6 Notas para la revisión de la app (App Review)
Al enviar la versión 1.0: en *Compras dentro de la app* marca los productos **publicados y creados** (Macros Avanzada y el
paquete de 30 fotos; los retos y planes solo cuando se encienda `plansStore`) para que se revisen con esa versión. En
**App Review Information → Notes** explica, en inglés y sin claves: que no hace falta cuenta para usar la app; que
Macros Avanzada se paga una vez y trae 10 fotos con IA; que el paquete de 30 fotos es consumible; dónde está «Restaurar
compras»; y que la foto con IA pide permiso explícito antes de enviar nada (`docs/TIENDAS.md` tiene un bloque base que
**hay que actualizar** a este catálogo antes de pegarlo). Cuando se enciendan retos y planes, añadir el recorrido: compra
(con cuenta vinculada), «Restaurar compras» y «Eliminar cuenta vinculada». Reglas que hay que respetar:
- No poner en la app enlaces ni precios para pagar fuera de la tienda.
- **Verificar con el revisor:** Apple 3.1.3(d) (servicios persona a persona). `docs/PUBLICAR.md` dice que el plan con
  seguimiento del coach probablemente **sí** debe cobrarse en la tienda.

---

## 3. Google Play Console (Android), paso a paso

Antes: la cuenta personal ya creada el 5 de octubre debe terminar sus **tres verificaciones** (identidad con
documento, un teléfono Android real con la app de Play Console, tu número). Hasta entonces no deja crear apps
(`docs/PASOS_DEL_DUENO.md`, 1.2).

### 3.1 Crear la app
1. [play.google.com/console](https://play.google.com/console) → **Crear app**.
2. Nombre **Come Feliz**. Idioma predeterminado **Español (Latinoamérica) – es-419**. Tipo **App**. **Gratis**.

### 3.2 Primero hay que subir una versión
Google **no deja crear productos** hasta que subas una primera versión que lleve la librería de pagos (la app ya la
trae). Por eso el orden es: compilar → subir el `.aab` a **Prueba → Prueba interna → Crear versión** → recién después
crear los productos (`docs/PUBLICAR.md`, paso 10).

### 3.3 Crear cada producto
Para cada fila **publicada** de la sección 1.1 (retos y planes, solo cuando se encienda `plansStore`):
1. **Monetizar** → **Productos** → **Productos integrados en la aplicación** (en la consola nueva puede llamarse
   *Productos de compra única*, **verificar**) → **Crear producto**.
2. **ID del producto:** el ID exacto de la tabla. No se puede cambiar ni reutilizar después.
3. **Nombre y descripción:** los mismos textos de la sección 2.2 (en Google no hay el mismo límite de 45).
4. **Precio:** el más cercano al de referencia de la tabla (**Marcos decide**). Países: todos **menos Argentina**.
5. **Activar** el producto (si queda en borrador, la app no lo ve).
6. Para `comefeliz_fotos_30` y los 10 de retos y planes: en Google son producto único que se puede comprar varias veces;
   el «consumible» se marca **en RevenueCat** (sección 4), no en Google. Las herramientas son producto único **no**
   consumible.

### 3.4 Códigos promocionales
**No hay ninguno que crear** (sección 2.4).

### 3.5 Llave de servicio para RevenueCat
RevenueCat te guía para crear una **cuenta de servicio de Google** (archivo `.json`) y darle permiso en Play Console
(**verificar** los menús al momento de hacerlo). Ese archivo se lo entregas tú a RevenueCat (sección 4); no se manda a
nadie más.

### 3.6 Contenido de la app y notas de acceso
En *Política → Contenido de la app* (`docs/PUBLICAR.md`, paso 10 y `docs/TIENDAS_PREPARACION.md`, sección 4):
- Política de privacidad: `https://come-feliz-server.marcosfeliz.workers.dev/privacy`.
- **Anuncios:** sí. **ID de publicidad:** sí, uso «Publicidad o marketing».
- **Acceso a la app (notas para el revisor):** explica que todo se desbloquea con compras y que las cuentas de
  *Prueba de licencias* compran sin pagar (texto en `docs/TIENDAS.md`, mismo bloque de notas).
- **Apps de salud:** declarar «nutrición y seguimiento de peso»; no es un dispositivo médico.
- **Público objetivo:** 18 años o más.
- **Borrado de cuenta:** `https://come-feliz-server.marcosfeliz.workers.dev/delete-account`.
- **Prueba cerrada:** las cuentas personales nuevas necesitan **al menos 12 personas durante 14 días seguidos**
  antes de publicar (**verificar** que la regla no haya cambiado).

---

## 4. RevenueCat (el que cobra y avisa al servidor)

Cuenta gratis en [revenuecat.com](https://www.revenuecat.com). No hace falta configurar *Offerings*: la app lee los
productos directamente por su ID (`docs/PUBLICAR.md`, 4.3). Aun así, si RevenueCat te pide una oferta para guardar,
puedes dejar la que crea por defecto: el código no la usa. (**Verificar.**)

| Qué crear en RevenueCat | Cómo se llama exactamente | Notas |
|---|---|---|
| **Proyecto** | Come Feliz | uno solo |
| **App 1 (iPhone)** | tipo *App Store*, Bundle ID `com.marcosfeliz.comefeliz` | Aquí pegas el archivo `.p8` de la sección 2.5 |
| **App 2 (Android)** | tipo *Play Store*, package `com.marcosfeliz.comefeliz` | Aquí pegas el archivo `.json` de la sección 3.5 |
| **Entitlement 1** | `macros_avanzada` | minúsculas, tal cual (`ENTITLEMENTS` de `src/lib/serviceCatalog.ts`) |
| **Entitlement 2** | `rutina_avanzada` | |
| **Productos** | Macros Avanzada y el paquete de 30 fotos, en las dos apps | Los 10 de retos y planes cuando se encienda `plansStore`; Rutina Avanzada y Versión completa cuando se publiquen |
| **Offerings** | ninguna necesaria | la app no usa ofertas |

**Qué producto da qué entitlement** (`docs/PUBLICAR.md`, 4.3 paso 4; lo lee `src/lib/purchases.ts` y el servidor):

| Producto | Entitlements |
|---|---|
| `comefeliz_macros_avanzada` | `macros_avanzada` |
| `comefeliz_rutina_avanzada` | `rutina_avanzada` (cuando se publique) |
| `comefeliz_completa` | `macros_avanzada` y `rutina_avanzada` (cuando se publique) |
| `comefeliz_fotos_30` | ninguno; en Google, marcarlo **consumible** |
| los 10 de retos y planes | ninguno (el servidor los lee del historial); en Google, marcarlos **consumibles** |

No hay entitlements `basic`, `plus` ni `coach`: son de la escalera retirada y **no se crean**.

**Aviso de reembolsos (webhook).** Para que un reembolso deje de contar en segundos (`server/README.md`, «Aviso de
RevenueCat»): RevenueCat → *Project settings* → *Integrations* → *Webhooks* → agregar:
- URL: `https://come-feliz-server.marcosfeliz.workers.dev/v1/webhooks/revenuecat`
- Authorization header: la palabra `Bearer`, un espacio y el secreto `REVENUECAT_WEBHOOK_SECRET` (lo pegas tú).
- Entorno: *Production y Sandbox*. Eventos: todos. Luego «Send test event»: debe responder 200.

---

## 5. AdMob (anuncios del plan gratis)

**Sí, el código usa AdMob**, con **un solo tipo de bloque: banner**, uno por sistema. Quien compra una herramienta, un reto o un plan no
ve anuncios mientras dure su compra (Macros Avanzada y las herramientas, para siempre; un plan o un reto, mientras dura;
`src/lib/access.ts`).

| Qué crear | Dónde lo lee el código | Variable |
|---|---|---|
| App iPhone en AdMob (da el **ID de la app**, con `~`) | `app.config.ts` (al compilar) | `ADMOB_IOS_APP_ID` |
| App Android en AdMob (**ID de la app**) | `app.config.ts` | `ADMOB_ANDROID_APP_ID` |
| Bloque de anuncios **Banner** de iPhone (**ID del bloque**, con `/`) | `src/config.ts` `ADMOB.bannerIos`; `src/lib/ads.ts` `bannerUnitId()`; `src/components/AdBanner.tsx` | `EXPO_PUBLIC_ADMOB_BANNER_IOS` |
| Bloque **Banner** de Android | `ADMOB.bannerAndroid` | `EXPO_PUBLIC_ADMOB_BANNER_ANDROID` |

Pasos en AdMob (`docs/PUBLICAR.md`, sección 5): cuenta en admob.google.com → *Apps* → *Añadir app* (Android, «aún no
publicada»; repetir en iOS) → en cada app, *Bloques de anuncios* → *Banner* → anotar los dos IDs → *Privacidad y
mensajería*: crear el mensaje de consentimiento (RGPD) y el mensaje explicativo de IDFA para iOS → cuando la app esté
publicada, vincular cada app con su tienda. Antes de publicar, copiar la lista larga de `SKAdNetwork` de AdMob en
`app.config.ts` (lo hace Claude si le pasas la lista).

Mientras no pongas tus IDs: en desarrollo salen anuncios de prueba de Google; en la versión de tienda, el ID de app de
prueba de Google y **ningún banner** (ver contradicción en la sección 9).

---

## 6. Claves: solo nombres y dónde las pegas tú

**Nunca** escribas el valor en un chat. Las claves que **empiezan con `EXPO_PUBLIC_`** se incluyen dentro de la app
(son públicas por diseño: identifican la app, no dan permiso de nada), pero igual las pegas tú en la pantalla, no en
un mensaje. Las secretas (marcadas) **nunca** deben salir de su pantalla.

### 6.1 En EAS (expo.dev → tu proyecto → **Environment variables**; entornos `development`, `preview` y `production`)
Visibilidad: *Plain text* para las `EXPO_PUBLIC_*` y *Sensitive* para las demás.

| Nombre | Para qué | De dónde sale el valor | Secreta |
|---|---|---|---|
| `EXPO_PUBLIC_REVENUECAT_IOS_KEY` | cobrar en iPhone | RevenueCat → *API keys* (empieza con `appl_`) | no |
| `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` | cobrar en Android | RevenueCat → *API keys* (empieza con `goog_`) | no |
| `EXPO_PUBLIC_ADMOB_BANNER_IOS` | banner iPhone | AdMob, ID del bloque | no |
| `EXPO_PUBLIC_ADMOB_BANNER_ANDROID` | banner Android | AdMob, ID del bloque | no |
| `ADMOB_IOS_APP_ID` | ID de la app en iPhone | AdMob, ID de la app | no |
| `ADMOB_ANDROID_APP_ID` | ID de la app en Android | AdMob, ID de la app | no |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | «Continuar con Google» (opcional) | Google Cloud → Credenciales → ID OAuth tipo *Web* | no |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | igual, iPhone (opcional) | ID OAuth tipo *iOS* | no |
| `EXPO_PUBLIC_API_URL` | dirección del servidor | **Ya está** en `eas.json`; no la crees | no |

**Peligro** (`docs/TIENDAS_PREPARACION.md`): en el entorno `production` **no** deben existir `EXPO_PUBLIC_PLANS_PREVIEW`,
`EXPO_PUBLIC_PREVIEW_CONTENT`, `COME_FELIZ_CHAT` ni `APP_VARIANT`; si existen, se apagan las protecciones de la versión de tienda.

### 6.2 En el servidor (Cloudflare Worker; carpeta `server`, comando `npx wrangler secret put NOMBRE`, o el panel de Cloudflare)

| Nombre | Para qué | Estado según los documentos | Secreta |
|---|---|---|---|
| `REVENUECAT_SECRET_KEY` | leer compras de RevenueCat (empieza con `sk_`) | falta | **sí** |
| `REVENUECAT_WEBHOOK_SECRET` | aviso de reembolsos; la inventas tú (`openssl rand -hex 32`) y la misma cadena va en RevenueCat | falta | **sí** |
| `ANTHROPIC_API_KEY` | foto con IA | falta (cuenta de Anthropic pendiente) | **sí** |
| `TOKEN_SECRET` | firma las sesiones; la inventas tú | **verificar** si ya está puesta | **sí** |
| `PLANS_SIGNING_KEY` | firma de servicios comprados | ya puesta el 5 de octubre de 2026 | **sí** |
| `COACH_APP_PUBLIC_KEY` y `COACH_BOX_KEY` | chat y planes: claves públicas del programa de la Central | faltan; las crea Marcos en la Central y van en `server/wrangler.jsonc` | no (públicas) |
| `APPLE_BUNDLE_ID`, `APPLE_TEAM_ID`, `APPLE_SIGNIN_KEY_ID`, `APPLE_SIGNIN_PRIVATE_KEY` | «Continuar con Apple» (opcional) | **verificar** cuáles están | la privada, **sí** |
| `GOOGLE_CLIENT_IDS` | «Continuar con Google» (opcional) | **verificar** | no |

### 6.3 Archivos que entregas tú directamente en una pantalla
- Archivo `.p8` de Apple → solo a RevenueCat (sección 2.5).
- Archivo `.json` de la cuenta de servicio de Google → solo a RevenueCat (sección 3.5).
- Para subir a Google Play con un comando (`eas submit`), EAS pide ese mismo tipo de llave: **verificar** al momento.

---

## 7. Orden de pasos y lista de control

### 7.1 Orden recomendado
1. Cuentas: Apple Developer, Google Play (terminar las 3 verificaciones), RevenueCat, AdMob, Anthropic.
2. Crear la app en App Store Connect (2.1). Crear Macros Avanzada y el paquete de 30 fotos (2.2). Sacar la clave `.p8` (2.5).
3. Crear la app en Google Play (3.1). **Compilar y subir primero** la versión de prueba interna (3.2). Luego crear los
   mismos 2 productos (3.3).
4. RevenueCat: apps, entitlements, productos, claves (sección 4). Copiar las claves públicas a EAS (6.1).
5. Servidor: `REVENUECAT_SECRET_KEY`, `REVENUECAT_WEBHOOK_SECRET` y `ANTHROPIC_API_KEY` (6.2). Configurar el webhook.
6. AdMob: apps, bancos, mensajes de consentimiento; pegar los 4 IDs en EAS (6.1).
7. Compilar (perfil `preview` o TestFlight) y hacer la prueba con cuentas de prueba (7.3).
8. Textos, capturas, privacidad y notas de revisión; enviar a revisión.
9. **Más adelante**, solo si decides encender retos y planes (sección 8): los 10 productos de retos y planes de la sección 1.1, interruptores, servidor y versión nueva.

### 7.2 Lo que Claude puede conectar cuando las claves ya existan
Claude **no necesita ver ningún valor**; basta con que tú le digas «ya están los nombres en EAS».
- Revisar que los nombres de las variables coincidan con el código y que el entorno `production` esté limpio.
- Confirmar que la compilación de producción ya no usa los IDs de prueba de AdMob (el registro de compilación avisa).
- Leer `bannerUnitId()` y `purchases.ts` contra los IDs reales, y corregir cualquier ID mal escrito en el código.
- Copiar la lista de `SKAdNetwork` de AdMob a `app.config.ts`.
- Cambiar los interruptores de la sección 8 **solo cuando tú lo ordenes**, y compilar una versión nueva.
- Ajustar los textos de los productos (sección 2.2) y ampliar las notas de revisión.
- Después de cada prueba, leer lo que anotes y arreglar lo que falle.

### 7.3 Cómo probar sin pagar (sandbox)
- **iPhone:** App Store Connect → *Users and Access* → **Sandbox** → crea un usuario de prueba. Las versiones de
  **TestFlight** usan el sandbox solas.
- **Android:** Play Console → *Prueba de licencias* (**verificar** la ruta exacta) con tu correo de prueba, instalando
  desde la **prueba interna**.
- Las compras de prueba usan su propio tope de fotos (30 al día, `SANDBOX_DAILY_PHOTO_LIMIT`) y no gastan el de tus clientes.

Lista de control (de `docs/PUBLICAR.md`, «Prueba en teléfonos»); marca con una X:

| ☐ | Prueba | Resultado esperado |
|---|---|---|
| ☐ | Comprar Macros Avanzada | se desbloquean las gráficas, desaparecen los anuncios y suben 10 fotos con IA |
| ☐ | Comprar `comefeliz_fotos_30` | suben 30 fotos disponibles |
| ☐ | «Restaurar compras» en un segundo teléfono | aparecen las compras |
| ☐ | Pedir un reembolso de prueba | con el webhook, la herramienta o las fotos dejan de contar en segundos |
| ☐ | Primer arranque: casilla de 18 años, aviso de anuncios y permiso de rastreo en iPhone (decir «No») | salen anuncios igual |
| ☐ | Foto con IA: rechazar el aviso (no se envía nada), luego aceptarlo | funciona solo después de aceptar |
| ☐ | Agotar los créditos y comprar un paquete desde el aviso | las fotos suben |
| ☐ | Cuenta vinculada (Apple en iPhone, Google en Android) y tercer teléfono | aparecen las compras |
| ☐ | Banner de anuncios con los IDs reales (versión de tienda) | sale un banner y no un anuncio de prueba |

---

## 8. Interruptores de `src/config.ts` y quién decide

Todos están **apagados o cerrados a propósito**. Cambiar uno exige una **versión nueva de la app** (y, en varios, también
cambiar el servidor). **Todas las decisiones de esta tabla son de Marcos.** Claude solo las ejecuta cuando él lo ordene.

| Interruptor | Hoy | Qué haría al cambiarlo | Qué necesita antes | Decide |
|---|---|---|---|---|
| `FEATURES.plansStore` | `false` | Enciende la compra de **retos** con cuenta vinculada y la sincronización con el servidor. Sin `chat`, los **planes personalizados** no se pueden comprar (`plan-eligibility.tsx`: `plansStore && (kind !== 'plan' \|\| chat)`) | los 10 productos de retos y planes creados en las dos tiendas y en RevenueCat; servidor con `PLANS_ENABLED = "true"` y `PLANS_SIGNING_KEY` (ya está); `PLANS_PUBLIC_KEY` (ya está); informe del abogado sobre devoluciones | **Marcos** |
| `FEATURES.chat` | `false` | Chat cifrado con Marcos, formulario y plan personalizado. Junto con `plansStore` abre la compra de planes | `CHAT_ENABLED = "true"` y `COACH_APP_PUBLIC_KEY` / `COACH_BOX_KEY` en el servidor; el programa de la Central; compilar con `COME_FELIZ_CHAT=1` (micrófono); actualizar privacidad en las dos tiendas; revisar «Export compliance» de Apple | **Marcos** |
| `FEATURES.coachMessages` | `false` | Mensajes del coach desde el panel del servidor, con notificaciones | `COACH_MESSAGES_ENABLED = "true"` y `ADMIN_PASSWORD` en el servidor | **Marcos** |
| `FEATURES.codeRedemption` | **apagada en la versión de tienda** (auditoría del 7 de diciembre de 2026, E14): solo en desarrollo, en `preview` y en la app QA (`src/config.ts`, `PREVIEW_BUILD`) | Botón de canje de códigos oficiales de Coach y la pantalla «Tengo un código» (hay que cambiar el texto de las notas de revisión si lo mencionan) | nada | **Marcos** |
| `FEATURES.plansPreview` | **apagada en la versión de tienda** (auditoría del 7 de diciembre de 2026, E6 y T4; antes encendida en todas, dueño, 29 de noviembre): solo en desarrollo, en `preview` (`EXPO_PUBLIC_PLANS_PREVIEW=1`) y en la app QA (`EXPO_PUBLIC_PREVIEW_CONTENT=1`) | En la tienda, «Retos y planes» no enseña contenido de ejemplo, «Aún no se ofrece» ni precios de referencia; `npm run verify:store` lo comprueba en el paquete | nada | **Marcos** |
| `FEATURES.atlas3d` | solo desarrollo y `preview` | Atlas muscular 3D. En tienda se ve el mapa 2D | modelo sin órganos internos ni reproductivos y tu aprobación | **Marcos** (aprobar el modelo) |
| `PLANS_PUBLIC_KEY` | puesta | Clave pública que verifica la firma del servidor | si se cambia el par de claves, versión nueva de la app | Claude, con tu permiso |

Interruptores del **servidor** (`server/wrangler.jsonc`) que van de la mano: `PLANS_ENABLED`, `CHAT_ENABLED`,
`COACH_MESSAGES_ENABLED`, hoy todos en `"false"`.

---

## 9. Lo que falta o se contradice entre documentos

1. **Retos y planes: ¿se crean ya o no?** `docs/PUBLICAR.md` dice «todavía no, los IDs definitivos se fijan en la
   fase B»; `docs/FASE_B.md` y el código ya fijan los IDs (hoy 10, sección 1.1); `docs/PASOS_DEL_DUENO.md` dice «tipo: ver nota». **Mi
   lectura:** crearlos solo cuando decidas encender `plansStore`. El tipo (no renovable en Apple, consumible en Google)
   viene de `FASE_B.md` y no está confirmado por una prueba real: **verificar** en el sandbox.
2. ~~**Devoluciones: WhatsApp o correo.**~~ **Resuelto** (dueño, 29 de noviembre de 2026: «Ambos»): primero **correo**
   (`BRAND.contactEmail`, `marcos.feliz@gmail.com`) y, como alternativa, **WhatsApp** (`BRAND.whatsappNumber`,
   +1 829 610 1655, `https://wa.me/18296101655`). Igual en `PUBLICAR.md`, `FASE_B.md`, `DEVOLUCIONES.md` y los
   términos del servidor.
3. **Anuncios sin IDs.** El comentario de `src/config.ts` dice que sin IDs se usan los anuncios de prueba de Google; el
   código de `src/lib/ads.ts` y `docs/PUBLICAR.md` dicen que en la versión de tienda **no sale banner**. El código manda.
4. ~~**Precio de `comefeliz_coach_1m`.**~~ **Ya no aplica** (7 de diciembre de 2026): el mes de Coach está retirado y no se crea.
5. ~~**Plan de glúteos:** tiene precios pero no ID.~~ **Resuelto**: 3 IDs `comefeliz_plan_gluteos_4/8/12` (el de 16 semanas está retirado), con precios de referencia de 128, 242 y 280.
6. **Faltan en EAS y en el servidor** (no hay ninguna en el repositorio, como debe ser): las 6 variables de AdMob y
   RevenueCat de la sección 6.1 y `REVENUECAT_SECRET_KEY`, `REVENUECAT_WEBHOOK_SECRET`, `ANTHROPIC_API_KEY`.
7. **Apple «Export compliance»:** la app declara que no usa cifrado no exento, pero el chat apagado ya incluye cifrado
   propio; verificar antes de encender `chat` (`docs/TIENDAS_PREPARACION.md`, punto 1).
8. **Referencias de línea** (`config.ts:47`, etc.) de `docs/PASOS_DEL_DUENO.md` ya no coinciden con el archivo; este
   documento usa nombres de campo en vez de números de línea.
9. **Retención de datos de Anthropic y declaraciones de AdMob y RevenueCat** siguen **A VERIFICAR**; no marcar «efímero»
   en Google Play hasta confirmarlo.

## Comprobación del paquete de tienda (RepDB nunca va en una versión de tienda)

La exclusión de RepDB depende de su propia variable, `EXPO_PUBLIC_INCLUDE_REPDB` (no de `EXPO_PUBLIC_PLANS_PREVIEW`):
solo el perfil `preview` de `eas.json` la pone en `"1"`; el perfil `production` **no** debe ponerla (ni
`EXPO_PUBLIC_PLANS_PREVIEW`). Con eso, `metro.store-stubs.js` cambia los datos y dibujos de RepDB y los videos por
versiones vacías.

- **Antes de cualquier envío a las tiendas** debe pasar `npm run verify:store`: exporta el paquete de Android con
  `NODE_ENV=production` y sin `EXPO_PUBLIC_INCLUDE_REPDB`, y busca marcas de RepDB (textos de `exercises.json`, nombres de
  los archivos de video, dibujos y pósters) en el JS y en los archivos. Sale con error si encuentra alguna.
- No sustituye a mirar a mano el **AAB/IPA firmado** que se sube a las tiendas (por ejemplo, abrir el AAB y comprobar que
  no trae videos ni `exercises.json` completo): eso sigue siendo obligatorio.
