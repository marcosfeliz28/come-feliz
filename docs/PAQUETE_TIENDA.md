# Paquete de la tienda: productos, claves y orden de pasos

**Para:** Marcos Feliz (dueño de Come Feliz). **Preparado:** 29 de noviembre de 2026, leyendo el código de la rama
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

## 1. Productos que el código espera (11 IDs)

Los IDs deben escribirse **exactamente así** (minúsculas, guion bajo). Un ID mal escrito y la compra no aparece.
Fuente de los IDs: `src/config.ts` (`REVENUECAT` y `PLAN_STORE_PRODUCTS`) y `server/src/lib/plans.ts`.

### 1.1 Productos de hoy (los 5 que la app vende o canjea ya)

| ID en la tienda | Qué es | Tipo en Apple | Tipo en Google | Entitlement en RevenueCat | Dónde lo usa el código | Precio sugerido (US$) |
|---|---|---|---|---|---|---|
| `comefeliz_basic` | Plan Básico (sin anuncios, historial completo) | **No consumible** (*Non-Consumable*, compra única) | Producto único | `basic` | `src/config.ts` `REVENUECAT.products.basic`; `src/lib/purchases.ts` (lee los productos); pantalla de planes | 4.99 |
| `comefeliz_plus` | Plan Plus (Básico + foto con IA; incluye 150 fotos) | **No consumible** | Producto único | `basic` y `plus` | igual | 9.99 |
| `comefeliz_coach` | Plan Coach (Plus + mensaje con Marcos; incluye 150 fotos) | **No consumible** | Producto único | `basic`, `plus` y `coach` | igual | 19.99 |
| `comefeliz_fotos_100` | Paquete de 100 fotos con IA | **Consumible** | Producto único, marcado **consumible** en RevenueCat | ninguno | `REVENUECAT.photoPack`; `src/components/PhotoPackCard.tsx` | 3.99 |
| `comefeliz_coach_1m` | 1 mes de Coach + 60 fotos. **No se vende en la app**: lo recibe tu cliente con un código oficial | **Suscripción no renovable** (*Non-Renewing Subscription*) | Producto único, marcado **consumible** en RevenueCat | ninguno | `REVENUECAT.coachMonth`; `src/lib/purchases.ts` (`coachUntilFrom`); botones de canje en Coach y Planes | **Marcos decide** (la tienda exige poner un precio aunque no se venda; `docs/PUBLICAR.md` da US$9.99 solo como ejemplo) |

### 1.2 Productos de «Retos y planes» (fase B; la app ya los tiene escritos, pero **están apagados**)

Los IDs ya están fijados en el código y el servidor (`PLAN_STORE_PRODUCTS`, `PLAN_PRODUCTS`). **No los crees todavía**
(ver sección 8: hasta que decidas encender `plansStore`). Según `docs/FASE_B.md`: en Apple son *suscripción no
renovable*; en Google, producto único consumible; **sin entitlement** (el servidor los lee del historial de compras
de RevenueCat, no de un entitlement).

| ID en la tienda | Qué es | Duración | Precio (US$, ya escrito en `src/lib/plans.ts`) | Dónde lo usa el código |
|---|---|---|---|---|
| `comefeliz_reto_secado` | Reto de 28 días, secado | 28 días | 30 | `PLAN_STORE_PRODUCTS.guide_cut`; `src/app/plan-eligibility.tsx`; servidor |
| `comefeliz_reto_aumento` | Reto de 28 días, aumento | 28 días | 30 | `guide_bulk`; igual |
| `comefeliz_plan_4` | Plan personalizado a distancia | 4 semanas | 150 | `plan_4`; igual |
| `comefeliz_plan_8` | Plan personalizado | 8 semanas | 285 | `plan_8` |
| `comefeliz_plan_12` | Plan personalizado | 12 semanas | 330 | `plan_12` |
| `comefeliz_plan_16` | Plan personalizado | 16 semanas | 420 | `plan_16` |
| `comefeliz_plan_gluteos_4` | Plan aumento de glúteos | 4 semanas | 95 | `gluteos_4`; `PLAN_STORE_PRODUCTS`, servidor `PLAN_PRODUCTS` |
| `comefeliz_plan_gluteos_8` | Plan aumento de glúteos | 8 semanas | 145 | `gluteos_8` |
| `comefeliz_plan_gluteos_12` | Plan aumento de glúteos | 12 semanas | 185 | `gluteos_12` |
| `comefeliz_plan_gluteos_16` | Plan aumento de glúteos | 16 semanas | 255 | `gluteos_16` |
- **Plan de glúteos** (4, 8, 12 y 16 semanas; US$95, 145, 185 y 255 en `REFERENCE_PRICES_USD`): **ya tiene sus 4 IDs**
  (`comefeliz_plan_gluteos_4`, `_8`, `_12` y `_16`, mismo patrón que `comefeliz_plan_N`; decisión del dueño, 29 de
  noviembre de 2026: «Crear su producto»). Mismo tipo que los otros planes, **sin entitlement**, y detrás de
  `plansStore` (apagado): no se crean en las tiendas hasta encenderlo. Pendiente: la rutina del plan.
- Sobre los precios 285, 330 y 420: **verificar** que Apple y Google tengan ese valor exacto en su lista de precios;
  si no, la tienda ofrece el más cercano y hay que avisar a Claude para cambiar el precio de referencia.
- Las devoluciones de estos productos se piden **por correo** (principal) o, como alternativa, **por WhatsApp**
  (+1 829 610 1655, `https://wa.me/18296101655`; decisión del dueño, 29 de noviembre de 2026: «Ambos»; `docs/DEVOLUCIONES.md`); el informe del abogado sigue
  pendiente (`docs/PASOS_DEL_DUENO.md`, sección 6.1).

### 1.3 Suscripciones con renovación automática

**El código no usa ninguna.** No hay suscripciones mensuales ni anuales. Todo es compra única, consumible, o la
«suscripción no renovable» (que en Apple no necesita grupo). Por eso **no hace falta crear un grupo de
suscripciones** ni sus textos de renovación. Si algún día quisieras una mensualidad que se renueva sola, sería un
cambio de modelo: Claude tendría que cambiar el código y habría que crear el grupo. **Marcos decide**, y hoy no está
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
Para cada fila de la sección 1.1 (y después 1.2):
1. Dentro de la app → **Monetization** → **In-App Purchases** → **+**.
2. **Type** (tipo): el de la columna «Tipo en Apple».
3. **Reference Name:** el nombre interno (por ejemplo «Plan Basico»). Solo lo ves tú.
4. **Product ID:** pega el ID exacto de la tabla. **No se puede cambiar después.**
5. **Price:** el precio de la tabla. Para `comefeliz_coach_1m`, el que tú decidas.
6. **Availability:** todos los países **menos Argentina** (decisión tuya del 5 de octubre de 2026,
   `docs/PUBLICAR.md`).
7. **Localization (Spanish y English):** nombre y descripción de `docs/TIENDAS.md`, sección «Productos dentro de la
   app» (Apple limita el nombre a 30 caracteres y la descripción a 45):

   | ID | Nombre (ES) | Descripción (ES) | Name (EN) | Description (EN) |
   |---|---|---|---|---|
   | `comefeliz_basic` | Plan Básico | Sin anuncios y todo tu historial | Basic Plan | No ads and your full history |
   | `comefeliz_plus` | Plan Plus | Básico + calorías desde una foto | Plus Plan | Basic + calories from a photo |
   | `comefeliz_coach` | Plan Coach | Plus + mensaje directo con Marcos Feliz | Coach Plan | Plus + direct message with Marcos Feliz |
   | `comefeliz_fotos_100` | 100 fotos con IA | 100 fotos más para la foto con IA | 100 AI Photos | 100 more photos for AI photo |
   | `comefeliz_coach_1m` | Coach: 1 mes | 30 días de Coach y 60 fotos con IA | Coach: 1 Month | 30 days of Coach and 60 AI photos |

   Textos del plan de glúteos (dueño, 29 de noviembre de 2026; mismos límites de 30 y 45 caracteres):

   | ID | Nombre (ES) | Descripción (ES) | Name (EN) | Description (EN) |
   |---|---|---|---|---|
   | `comefeliz_plan_gluteos_4` | Plan de glúteos: 4 semanas | Plan a distancia para glúteos, 4 semanas | Glute Plan: 4 Weeks | Remote glute plan, 4 weeks |
   | `comefeliz_plan_gluteos_8` | Plan de glúteos: 8 semanas | Plan a distancia para glúteos, 8 semanas | Glute Plan: 8 Weeks | Remote glute plan, 8 weeks |
   | `comefeliz_plan_gluteos_12` | Plan de glúteos: 12 semanas | Plan a distancia para glúteos, 12 semanas | Glute Plan: 12 Weeks | Remote glute plan, 12 weeks |
   | `comefeliz_plan_gluteos_16` | Plan de glúteos: 16 semanas | Plan a distancia para glúteos, 16 semanas | Glute Plan: 16 Weeks | Remote glute plan, 16 weeks |

   Los textos de los otros 6 productos de retos y planes **todavía no existen** en el proyecto: Claude los redacta
   cuando decidas encender `plansStore`.
8. **Review Screenshot (captura para el revisor):** Apple la pide por producto. La pantalla *Planes* sirve para los
   planes y el paquete de fotos; la tarjeta «¿Eres cliente de coaching online?» sirve para `comefeliz_coach_1m`
   (`docs/PUBLICAR.md`, paso 4.1).
9. **Review Notes (notas para el revisor) del producto:** una frase, por ejemplo «Se compra en la pantalla Planes
   (Ajustes → Ver planes)». Para `comefeliz_coach_1m`: «No se vende dentro de la app; se canjea con un código de
   oferta oficial» (**verificar** el texto con Claude antes de pegarlo).
10. Guarda. El estado debe quedar en **Ready to Submit**.

### 2.3 Grupo de suscripciones
**No hace falta** (sección 1.3). Si más adelante hubiera una suscripción que se renueva sola, el grupo se crea en
*Monetization* → *Subscriptions* → **+** (Subscription Group).

### 2.4 Códigos de oferta para `comefeliz_coach_1m` (para tus clientes de coaching)
Dentro de la app → *In-App Purchases* → `comefeliz_coach_1m` → sección **Offer Codes** → crea una oferta **gratuita**
con **códigos de un solo uso** y descarga el archivo cuando esté listo. Apple dejó de usar los antiguos *promo codes*
de compras dentro de la app: usa *Offer Codes* (`docs/PUBLICAR.md`, paso 12). Un código de Apple solo sirve en iPhone.

### 2.5 Clave para RevenueCat
*Users and Access* → **Integrations** → **In-App Purchase** → genera una clave y descarga el archivo `.p8`.
**Solo se descarga una vez.** Se la entregas a RevenueCat tú mismo (sección 4). RevenueCat puede pedir también el
*Key ID* y el *Issuer ID*, que aparecen en esa misma página (**verificar**).

### 2.6 Notas para la revisión de la app (App Review)
Al enviar la versión 1.0: en *Compras dentro de la app* marca los 5 productos para que se revisen con esa versión,
y en **App Review Information → Notes** pega el bloque en inglés de `docs/TIENDAS.md`, sección «Notas para la
revisión (App Store)». Ese bloque ya explica: sin cuenta obligatoria, los planes de pago único, el paquete de fotos,
el mes de Coach con códigos, «Restaurar compras» y la IA con permiso explícito. Reglas que hay que respetar:
- No poner en la app enlaces ni precios para pagar fuera de la tienda.
- Si quieres que el revisor pruebe el canje, pon un código de oferta donde dice `CODE-HERE`; si no, borra esa línea.
- Cuando se encienda `plansStore`, estas notas deben ampliarse (retos, planes, cuenta vinculada obligatoria para
  comprar). Pendiente de Claude.
- **Verificar con el revisor:** Apple 3.1.3(d) (servicios persona a persona). `docs/PUBLICAR.md` dice que el plan con
  seguimiento por WhatsApp probablemente **sí** debe cobrarse en la tienda.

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
Para cada fila de la sección 1.1 (y después 1.2):
1. **Monetizar** → **Productos** → **Productos integrados en la aplicación** (en la consola nueva puede llamarse
   *Productos de compra única*, **verificar**) → **Crear producto**.
2. **ID del producto:** el ID exacto de la tabla. No se puede cambiar.
3. **Nombre y descripción:** los mismos textos de la sección 2.2 (en Google no hay el mismo límite de 45).
4. **Precio:** el de la tabla. Países: todos **menos Argentina**.
5. **Activar** el producto (si queda en borrador, la app no lo ve).
6. Para `comefeliz_fotos_100`, `comefeliz_coach_1m` y los 6 de retos y planes: en Google son producto único que se
   puede comprar varias veces; el «consumible» se marca **en RevenueCat** (sección 4), no en Google.

### 3.4 Códigos promocionales para `comefeliz_coach_1m`
*Monetizar* → **Promociones** → crea una promoción de `comefeliz_coach_1m` con códigos de un solo uso y descárgalos.
Hay un cupo de códigos por trimestre: revisa el número en la consola. En Android el cliente escribe el código en Google
Play y **debe abrir la app**; si no lo hace en unos 3 días, Google anula el canje (`docs/PUBLICAR.md`, paso 12).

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
| **Entitlement 1** | `basic` | minúsculas, tal cual |
| **Entitlement 2** | `plus` | |
| **Entitlement 3** | `coach` | |
| **Productos** | los 5 de la sección 1.1, en las dos apps | Luego, los 6 de la sección 1.2 cuando se encienda `plansStore` |
| **Offerings** | ninguna necesaria | la app no usa ofertas |

**Qué producto da qué entitlement** (`docs/PUBLICAR.md`, 4.3 paso 4; lo lee `src/lib/purchases.ts` y el servidor):

| Producto | Entitlements |
|---|---|
| `comefeliz_basic` | `basic` |
| `comefeliz_plus` | `basic` y `plus` |
| `comefeliz_coach` | `basic`, `plus` y `coach` |
| `comefeliz_fotos_100` | ninguno; en Google, marcarlo **consumible** |
| `comefeliz_coach_1m` | ninguno; en Google, marcarlo **consumible** |
| los 6 de retos y planes | ninguno (el servidor los lee del historial) |

**Aviso de reembolsos (webhook).** Para que un reembolso deje de contar en segundos (`server/README.md`, «Aviso de
RevenueCat»): RevenueCat → *Project settings* → *Integrations* → *Webhooks* → agregar:
- URL: `https://come-feliz-server.marcosfeliz.workers.dev/v1/webhooks/revenuecat`
- Authorization header: la palabra `Bearer`, un espacio y el secreto `REVENUECAT_WEBHOOK_SECRET` (lo pegas tú).
- Entorno: *Production y Sandbox*. Eventos: todos. Luego «Send test event»: debe responder 200.

---

## 5. AdMob (anuncios del plan gratis)

**Sí, el código usa AdMob**, con **un solo tipo de bloque: banner**, uno por sistema. Quien compra cualquier plan no ve
anuncios (`src/lib/tiers.ts`, `noAds: basic`).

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
2. Crear la app en App Store Connect (2.1). Crear los 5 productos (2.2). Sacar la clave `.p8` (2.5).
3. Crear la app en Google Play (3.1). **Compilar y subir primero** la versión de prueba interna (3.2). Luego crear los
   5 productos (3.3).
4. RevenueCat: apps, entitlements, productos, claves (sección 4). Copiar las claves públicas a EAS (6.1).
5. Servidor: `REVENUECAT_SECRET_KEY`, `REVENUECAT_WEBHOOK_SECRET` y `ANTHROPIC_API_KEY` (6.2). Configurar el webhook.
6. AdMob: apps, bancos, mensajes de consentimiento; pegar los 4 IDs en EAS (6.1).
7. Compilar (perfil `preview` o TestFlight) y hacer la prueba con cuentas de prueba (7.3).
8. Textos, capturas, privacidad y notas de revisión; enviar a revisión.
9. **Más adelante**, solo si decides encender retos y planes (sección 8): productos de la sección 1.2, interruptores, servidor y versión nueva.

### 7.2 Lo que Claude puede conectar cuando las claves ya existan
Claude **no necesita ver ningún valor**; basta con que tú le digas «ya están los nombres en EAS».
- Revisar que los nombres de las variables coincidan con el código y que el entorno `production` esté limpio.
- Confirmar que la compilación de producción ya no usa los IDs de prueba de AdMob (el registro de compilación avisa).
- Leer `bannerUnitId()` y `purchases.ts` contra los IDs reales, y corregir cualquier ID mal escrito en el código.
- Copiar la lista de `SKAdNetwork` de AdMob a `app.config.ts`.
- Cambiar los interruptores de la sección 8 **solo cuando tú lo ordenes**, y compilar una versión nueva.
- Redactar los textos de los 6 productos de retos y planes y ampliar las notas de revisión.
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
| ☐ | Comprar Básico, Plus y Coach (uno por teléfono basta) | aparece el nivel comprado y desaparecen los anuncios |
| ☐ | Comprar `comefeliz_fotos_100` | suben las fotos disponibles |
| ☐ | «Restaurar compras» en un segundo teléfono | aparecen las compras |
| ☐ | Pedir un reembolso de prueba | con el webhook, el nivel o las fotos dejan de contar en segundos |
| ☐ | Canjear un código de oferta de Apple (iPhone) y uno de Google (Android) de `comefeliz_coach_1m` | la app muestra 30 días de Coach y 60 fotos; en Android, abrir la app después |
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
| `FEATURES.plansStore` | `false` | Enciende la compra de **retos** con cuenta vinculada y la sincronización con el servidor. Sin `chat`, los **planes personalizados** no se pueden comprar (`plan-eligibility.tsx`: `plansStore && (kind !== 'plan' \|\| chat)`) | los 6 productos creados en las dos tiendas y en RevenueCat; servidor con `PLANS_ENABLED = "true"` y `PLANS_SIGNING_KEY` (ya está); `PLANS_PUBLIC_KEY` (ya está); informe del abogado sobre devoluciones | **Marcos** |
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
   fase B»; `docs/FASE_B.md` y el código ya fijan los 6 IDs; `docs/PASOS_DEL_DUENO.md` dice «tipo: ver nota». **Mi
   lectura:** crearlos solo cuando decidas encender `plansStore`. El tipo (no renovable en Apple, consumible en Google)
   viene de `FASE_B.md` y no está confirmado por una prueba real: **verificar** en el sandbox.
2. ~~**Devoluciones: WhatsApp o correo.**~~ **Resuelto** (dueño, 29 de noviembre de 2026: «Ambos»): primero **correo**
   (`BRAND.contactEmail`, `marcos.feliz@gmail.com`) y, como alternativa, **WhatsApp** (`BRAND.whatsappNumber`,
   +1 829 610 1655, `https://wa.me/18296101655`). Igual en `PUBLICAR.md`, `FASE_B.md`, `DEVOLUCIONES.md` y los
   términos del servidor.
3. **Anuncios sin IDs.** El comentario de `src/config.ts` dice que sin IDs se usan los anuncios de prueba de Google; el
   código de `src/lib/ads.ts` y `docs/PUBLICAR.md` dicen que en la versión de tienda **no sale banner**. El código manda.
4. **Precio de `comefeliz_coach_1m`:** sin decidir (solo hay un ejemplo de US$9.99). **Marcos decide.**
5. ~~**Plan de glúteos:** tiene precios pero no ID.~~ **Resuelto** (29 de noviembre de 2026): 4 IDs `comefeliz_plan_gluteos_N`, con los precios ya escritos.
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
