# Cómo publicar Come Feliz en Google Play y App Store

Guía paso a paso, en orden. Haz cada paso una sola vez; al final hay una sección para las
actualizaciones. Los comandos se escriben en la Terminal (Mac) o PowerShell (Windows), dentro de la
carpeta del proyecto, con [Node.js](https://nodejs.org) instalado: la versión LTS, o como mínimo 20.19.4,
22.13 o 24.3 (lo pide React Native 0.86). Compruébalo con `node -v`.

> Las tiendas cambian sus pantallas a menudo. Si un botón no se llama igual, busca la opción
> parecida; los conceptos son los mismos.

## Resumen: cuentas y costos

| Servicio | Para qué | Costo |
|---|---|---|
| [Apple Developer Program](https://developer.apple.com/programs/) | Publicar en App Store | US$99 al año |
| [Google Play Console](https://play.google.com/console) | Publicar en Google Play | US$25, un solo pago |
| [Expo / EAS](https://expo.dev) | Compilar la app en la nube (sin Mac ni Android Studio) | Plan gratis con builds limitadas al mes |
| [Cloudflare](https://dash.cloudflare.com) | Servidor (IA, créditos de fotos, páginas legales) | Gratis para empezar |
| [Anthropic](https://console.anthropic.com) | IA de las fotos (Claude) | Pago por uso (ver abajo) |
| [RevenueCat](https://www.revenuecat.com) | Gestiona las compras dentro de la app | Gratis hasta cierto nivel de ingresos |
| [AdMob](https://admob.google.com) | Anuncios del plan gratis | Gratis (Google te paga a ti) |

**Tiempo de espera típico:** la verificación de identidad de Apple y de Google puede tardar varios
días; Google exige además una **prueba cerrada de 14 días** a las cuentas personales nuevas (paso 10).
Empieza por el paso 1 cuanto antes.

---

## 0. Antes de empezar: el nombre

La app se llama **Come Feliz** y su identificador es `com.marcosfeliz.comefeliz`.
**El identificador no se puede cambiar después de publicar.** Si quieres otro nombre, cámbialo ahora en:

- `app.config.ts`: `name` y `BUNDLE_ID`.
- `src/config.ts`: `BRAND.appName`.
- `locales/es.json` y `locales/en.json`: `CFBundleDisplayName` y los textos de permisos, dentro del
  bloque `"ios"` (fuera de él, Expo los copia también a Android y la compilación de Android falla).
- `src/i18n/es.ts` y `src/i18n/en.ts`: busca «Come Feliz».
- `server/wrangler.jsonc`: `APP_NAME`.

El número de WhatsApp está en `src/config.ts` (`BRAND.whatsappNumber`) y en `server/wrangler.jsonc`.

## 1. Crea las cuentas de desarrollador

1. **Apple**: entra en [developer.apple.com/programs](https://developer.apple.com/programs/) →
   *Enroll*. Necesitas un Apple ID con verificación en dos pasos. Como persona individual, en la
   tienda aparecerá tu nombre como vendedor.
2. **Google**: entra en [play.google.com/console](https://play.google.com/console) → crea una cuenta
   **personal** (o de organización si tienes empresa registrada), paga los US$25 y completa la
   verificación de identidad.
3. En las dos, completa los datos de **pagos, impuestos y banco** (Apple: App Store Connect →
   *Business*/*Agreements, Tax, and Banking*, acepta el acuerdo de **Paid Apps**; Google: *Perfil de
   pagos*). Sin esto, las compras dentro de la app no funcionan.

## 2. Monta el servidor

Con Claude: [SERVIDOR_PASO_A_PASO.md](SERVIDOR_PASO_A_PASO.md) (tú creas la cuenta y la llave; Claude hace el
resto y te pide permiso antes de publicar). Sin Claude: [server/README.md](../server/README.md) de principio a fin
(Cloudflare + clave de Anthropic).
**Hecho el 5 de octubre de 2026.** La dirección es `https://come-feliz-server.marcosfeliz.workers.dev`:

| Página | Dirección |
|---|---|
| Privacidad | `https://come-feliz-server.marcosfeliz.workers.dev/privacy` (en inglés, `?lang=en`) |
| Términos | `https://come-feliz-server.marcosfeliz.workers.dev/terms` |
| Soporte | `https://come-feliz-server.marcosfeliz.workers.dev/support` |
| Borrar la cuenta (Google Play la pide) | `https://come-feliz-server.marcosfeliz.workers.dev/delete-account` |
La necesitarás en los pasos 6 y 10 (política de privacidad, términos y soporte).

No te saltes el secreto `TOKEN_SECRET` (una cadena larga y aleatoria: `openssl rand -hex 32`):
firma las sesiones con las que la app demuestra que es el mismo teléfono. Sin él no funcionan la foto
con IA ni los créditos. Aplica también todas las migraciones antes de publicar el servidor.

La clave secreta de RevenueCat se añade al servidor en el paso 4.

## 3. Conecta el proyecto con Expo (EAS)

```bash
npm install
npx eas-cli@latest login      # crea tu cuenta gratis en expo.dev si no la tienes
npx eas-cli@latest init       # crea el proyecto en expo.dev
```

`init` te mostrará un **project ID**. Pégalo en `app.config.ts`, en la línea
`const EAS_PROJECT_ID = '';` (entre las comillas).

## 4. Compras dentro de la app (tiendas + RevenueCat)

La app usa 5 productos. Usa exactamente estos IDs:

| ID del producto | Qué es | Tipo en Apple | Tipo en Google | Precio |
|---|---|---|---|---|
| `comefeliz_basic` | Plan Básico | No consumible | Producto único | US$4.99 |
| `comefeliz_plus` | Plan Plus (incluye 150 fotos con IA) | No consumible | Producto único | US$9.99 |
| `comefeliz_coach` | Plan Coach (incluye 150 fotos con IA) | No consumible | Producto único | US$19.99 |
| `comefeliz_fotos_100` | Paquete de 100 fotos con IA | Consumible | Producto único (consumible en RevenueCat) | US$3.99 |
| `comefeliz_coach_1m` | 1 mes de Coach + 60 fotos con IA (para tus clientes, con código) | Suscripción no renovable | Producto único (consumible en RevenueCat) | Tú decides (ver abajo) |

- Las fotos incluidas y las de los paquetes **no vencen** y se suman. Las fotos de paquetes y de meses de
  Coach siguen sirviendo cuando terminan los 30 días de Coach, aunque no tenga Plus (punto V12 de
  `docs/RESOLUCION_AUDITORIA.md`): lo que vence es el plan Coach (WhatsApp, envío al coach), no las
  fotos. Las 150 incluidas con Plus o Coach de compra única no vencen porque esas compras no vencen.
  Los paquetes se siguen ofreciendo solo a quien tiene Plus o Coach.
- Compras de prueba (sandbox: TestFlight, el revisor de Apple, cuentas de prueba de Google): sus fotos
  usan un tope aparte (`SANDBOX_DAILY_PHOTO_LIMIT`, 30 al día) y nunca gastan el de tus clientes.
- `comefeliz_coach_1m` **no aparece a la venta** en la app: tus clientes lo reciben gratis con un
  **código oficial** de Apple o de Google (paso 12). Aun así, las tiendas exigen ponerle un precio;
  pon el que cobrarías por un mes (por ejemplo, US$9.99).
- Cada código de `comefeliz_coach_1m` da 30 días de Coach. Si el cliente canjea otro antes de que
  termine, los días se suman.
- Los números (150, 100, 60 fotos y 30 días) están en el servidor (`server/wrangler.jsonc`) y en los
  textos de la app. Si los cambias, cámbialos en los dos lados.

Los nombres y descripciones para las tiendas están en [TIENDAS.md](TIENDAS.md).

**Retos y planes: todavía no.** No crees sus productos hasta que esté hecha la fase B (el servidor que
reconoce esas compras, las entrega y aplica las devoluciones). Sin ella, una compra no daría nada. Cuando
llegue, estos serán los productos, con los precios de referencia del dueño (`REFERENCE_PRICES_USD` en
`src/lib/plans.ts`); los IDs definitivos se fijan en la fase B:

| Producto (ID interno de la app) | Qué es | Precio de referencia |
|---|---|---|
| `guide_cut`, `guide_bulk` | Reto de 28 días, de secado o de aumento | US$30 |
| `plan_4`, `plan_8`, `plan_12`, `plan_16` | Plan personalizado a distancia | US$150, 285, 330 y 420 |
| `gluteos_4`, `gluteos_8`, `gluteos_12`, `gluteos_16` | Plan aumento de glúteos (`comefeliz_plan_gluteos_N`; producto desde el 29 de noviembre de 2026) | US$95, 145, 185 y 255 |

- Las devoluciones de estos productos siguen [DEVOLUCIONES.md](DEVOLUCIONES.md): se piden por correo
  (principal) o por WhatsApp (alternativa, +1 829 610 1655), y se hablan caso por caso.
- **A VERIFICAR en la fase B:**
  - El tipo de producto en cada tienda: un reto se puede comprar más de una vez.
  - Si el plan con seguimiento personal debe cobrarse con la compra de la tienda. Apple hace una
    excepción con los servicios entre dos personas en tiempo real (regla 3.1.3(d)). El seguimiento por
    WhatsApp no es en tiempo real, así que lo más probable es que sí haya que cobrarlo en la tienda.

### 4.1 App Store Connect (iPhone)

1. Registra el identificador: en [developer.apple.com](https://developer.apple.com/account) →
   *Certificates, Identifiers & Profiles* → *Identifiers* → **+** → *App IDs* → `com.marcosfeliz.comefeliz`.
   (También se registra solo la primera vez que compilas para iOS en el paso 8.)
2. En [App Store Connect](https://appstoreconnect.apple.com) → *Apps* → **+** → *New App*:
   plataforma iOS, nombre «Come Feliz», idioma principal **Spanish (Mexico)**, el Bundle ID de arriba y
   un SKU cualquiera (por ejemplo `comefeliz`).
3. Dentro de la app → *Monetization* → *In-App Purchases* → **+**. Crea los productos de la tabla
   con su tipo (*Non-Consumable*, *Consumable* o *Non-Renewing Subscription*), precio, nombre y
   descripción en español e inglés. Apple pide una **captura de revisión** de cada uno: la pantalla
   *Planes* sirve para los planes y el paquete de fotos, y la tarjeta «¿Eres cliente de coaching
   online?» para `comefeliz_coach_1m`.
4. Crea la clave para RevenueCat: *Users and Access* → *Integrations* → *In-App Purchase* → genera una
   clave y descarga el archivo `.p8` (guárdalo bien: solo se descarga una vez).

### 4.2 Google Play Console (Android)

1. *Crear app*: nombre «Come Feliz», idioma predeterminado **Español (Latinoamérica) – es-419**,
   tipo *App*, *Gratis*.
2. Google solo deja crear productos después de subir una primera versión que incluya la librería de
   pagos (la app ya la trae). Por eso, **los productos de Google se crean en el paso 10**, después de
   subir la primera build.

### 4.3 RevenueCat

1. Crea una cuenta en [revenuecat.com](https://www.revenuecat.com) y un proyecto «Come Feliz».
2. *Apps* → añade una app **App Store** (Bundle ID + la clave `.p8` del paso 4.1) y una app
   **Play Store** (package `com.marcosfeliz.comefeliz` + las credenciales de cuenta de servicio de
   Google; RevenueCat te guía para crearlas).
3. *Product catalog* → *Entitlements*: crea tres, con estos identificadores exactos: `basic`, `plus`
   y `coach`.
4. *Products*: añade los 5 productos de cada tienda y asígnalos así:
   - `comefeliz_basic` → `basic`
   - `comefeliz_plus` → `basic` y `plus`
   - `comefeliz_coach` → `basic`, `plus` y `coach`
   - `comefeliz_fotos_100` y `comefeliz_coach_1m` → **ningún** entitlement. En Google, márcalos como
     **consumibles** en RevenueCat (así se pueden comprar o canjear más de una vez). El servidor y la
     app los cuentan leyendo el historial de compras.
5. *API keys*:
   - Copia las **claves públicas** de cada app (`appl_…` para iOS y `goog_…` para Android). Se usan en
     el paso 6.
   - Copia la **clave secreta** (`sk_…`) y guárdala en el servidor:
     ```bash
     cd server
     npx wrangler secret put REVENUECAT_SECRET_KEY
     ```

No hace falta configurar *Offerings*: la app lee los productos directamente.

### 4.4 Vincular compras con Apple o Google (opcional para el usuario)

En *Ajustes* la app ofrece «Protege tus compras (opcional)»: con «Continuar con Apple» (solo iPhone) o
«Continuar con Google», las compras, los créditos de fotos con IA y los meses de Coach se pueden usar en
otro teléfono (también de otra plataforma si la cuenta tiene las dos identidades). El diario sigue solo en
el teléfono y nadie está obligado a vincular. Cada botón aparece solo cuando está configurado; sin
configurar nada, la tarjeta no se muestra.

**Apple (Sign in with Apple):**

1. [developer.apple.com](https://developer.apple.com/account) → *Certificates, Identifiers & Profiles* →
   *Identifiers* → `com.marcosfeliz.comefeliz` → activa **Sign in with Apple** y guarda. Haz lo mismo con
   `com.marcosfeliz.comefeliz.dev` si usas la build de desarrollo. (EAS suele activar la capacidad sola al
   compilar porque `app.config.ts` lleva `usesAppleSignIn: true`; compruébalo.)
2. En el servidor, `APPLE_BUNDLE_ID` ya vale `com.marcosfeliz.comefeliz` (`server/wrangler.jsonc`). Para
   probar con la build de desarrollo añade el otro separado por coma:
   `com.marcosfeliz.comefeliz,com.marcosfeliz.comefeliz.dev`.
3. **Eliminación de cuenta y revocación del token** (Guideline 5.1.1(v)): la app ya permite «Eliminar
   cuenta vinculada». Para que además el servidor revoque el token de Apple: *Keys* → **+** → activa
   *Sign in with Apple* → configúrala con el App ID → descarga el `.p8` y anota el *Key ID* y tu *Team ID*.
   Luego:
   ```bash
   cd server
   npx wrangler secret put APPLE_TEAM_ID
   npx wrangler secret put APPLE_SIGNIN_KEY_ID
   npx wrangler secret put APPLE_SIGNIN_PRIVATE_KEY   # pega el contenido completo del .p8
   ```
   Sin estas tres claves la cuenta se borra igual, pero el token no se revoca (**A VERIFICAR** con Apple
   si hace falta para la revisión; el código de revocación no se ha probado contra Apple real).

**Google (Google Sign-In):** en [console.cloud.google.com](https://console.cloud.google.com), crea (o
elige) un proyecto → *APIs y servicios* → *Pantalla de consentimiento de OAuth* (tipo *Externo*; nombre
«Come Feliz», correo de soporte, enlace a `/privacy`; sin permisos adicionales) → *Credenciales* →
*Crear credenciales* → *ID de cliente de OAuth*, tres veces:

1. Tipo **Aplicación web** (nombre «Come Feliz servidor»). Es el `webClientId` de la app y la
   `aud` de los tokens de Android: va en `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` y en `GOOGLE_CLIENT_IDS`.
2. Tipo **Android**: package `com.marcosfeliz.comefeliz` y la **huella SHA-1** del certificado con que
   se firma la app. Sácala con `npx eas-cli@latest credentials` → Android → *production* (Keystore) →
   SHA1. Si publicas con *Play App Signing*, añade también otro cliente Android con la SHA-1 de
   Play Console → *Configuración* → *Integridad de la app* → *Firma de apps* (la que usa la app
   descargada de Google Play). La app no usa este ID directamente, pero sin él Google rechaza el inicio
   de sesión en Android.
3. Tipo **iOS**: bundle ID `com.marcosfeliz.comefeliz`. Va en `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` (la
   compilación crea con él el esquema de URL `com.googleusercontent.apps.…`) y también en
   `GOOGLE_CLIENT_IDS` (**A VERIFICAR** qué `aud` trae el token en iPhone: el del cliente iOS o el web).

Después, en `server/wrangler.jsonc`: `"GOOGLE_CLIENT_IDS": "<id web>,<id iOS>"`, y `npx wrangler deploy`.
En EAS añade `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` y `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` (paso 6) y vuelve a
compilar. La biblioteca (`@react-native-google-signin/google-signin`, versión gratuita) no permite pasar
un nonce: el servidor exige entonces un token de menos de 5 minutos y de un solo uso (docs/API.md).
También pide siempre el perfil básico (correo y nombre) aunque la app no pide ningún permiso: el
servidor no los guarda.

**RevenueCat:** los ids de la app (`cf_…`) son *custom App User IDs*, nunca anónimos. Al vincular en un
teléfono nuevo la app llama `Purchases.logIn(<id de la cuenta>)`, que cambia de usuario **sin fusionar**
compras (solo se fusionan al hacer `logIn` desde un id anónimo). Al desvincular llama
`Purchases.logIn(<id propio del teléfono>)` y no `logOut()` (eso crearía un id anónimo que el servidor no
conoce). Lo comprado en ese teléfono **antes** de vincular sigue en su id propio: para pasarlo a la cuenta,
«Restaurar compras» después de vincular (depende del ajuste *Transfer behavior* del proyecto en RevenueCat,
por defecto *Transfer to new App User ID*). Los créditos van por compra, así que nada se duplica.
**A VERIFICAR en sandbox**: vincular en un segundo teléfono y ver que el nivel, los créditos y los meses de
Coach aparecen; desvincular y ver que vuelve a los suyos.

## 5. Anuncios (AdMob)

1. Crea una cuenta en [admob.google.com](https://admob.google.com).
2. *Apps* → *Añadir app* → Android (elige «no está publicada todavía») y repite para iOS.
3. En cada app → *Bloques de anuncios* → *Banner*. Anota:
   - El **ID de la app** (`ca-app-pub-…~…`).
   - El **ID del bloque de anuncios** (`ca-app-pub-…/…`).
4. *Privacidad y mensajería*: crea el mensaje de **RGPD** (consentimiento) y el mensaje
   **explicativo de IDFA** para iOS. La app los muestra sola cuando hace falta.
5. Cuando la app esté publicada, vuelve a AdMob y vincula cada app con su tienda.
6. **iPhone, SKAdNetwork:** la app ya declara el identificador de Google (`cstr6suwn9.skadnetwork`,
   en `app.config.ts` → `skAdNetworkItems`). AdMob publica además una lista de identificadores de
   compradores externos (busca «SKAdNetwork» en la ayuda de AdMob para iOS); cópiala en esa misma
   lista antes de publicar para que esos anuncios se atribuyan y paguen bien.
7. **Google Play, ID de publicidad:** la app usa el ID de publicidad (permiso `AD_ID`, solo para
   anuncios del plan gratis). En Play Console → *Contenido de la app* → *ID de publicidad*, responde
   «Sí» y marca «Publicidad o marketing».

Mientras no pongas tus IDs, la app de desarrollo muestra anuncios de prueba de Google y la versión
publicada no muestra anuncios.

## 6. Variables de entorno en EAS

La dirección del servidor (`EXPO_PUBLIC_API_URL = https://come-feliz-server.marcosfeliz.workers.dev`) ya va en `eas.json` para todas las
versiones: no hace falta crearla. Crea estas otras variables para los entornos `development`, `preview` y
`production` (el comando te pregunta los entornos y la visibilidad; elige *Plain text* o *Sensitive*):

```bash
npx eas-cli@latest env:create --name EXPO_PUBLIC_REVENUECAT_IOS_KEY --value appl_...
npx eas-cli@latest env:create --name EXPO_PUBLIC_REVENUECAT_ANDROID_KEY --value goog_...
npx eas-cli@latest env:create --name EXPO_PUBLIC_ADMOB_BANNER_IOS --value ca-app-pub-.../...
npx eas-cli@latest env:create --name EXPO_PUBLIC_ADMOB_BANNER_ANDROID --value ca-app-pub-.../...
npx eas-cli@latest env:create --name ADMOB_IOS_APP_ID --value ca-app-pub-...~...
npx eas-cli@latest env:create --name ADMOB_ANDROID_APP_ID --value ca-app-pub-...~...
# Opcionales: vincular compras con Google (paso 4.4)
npx eas-cli@latest env:create --name EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID --value 1234-xxxx.apps.googleusercontent.com
npx eas-cli@latest env:create --name EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID --value 1234-yyyy.apps.googleusercontent.com
```

También puedes crearlas en [expo.dev](https://expo.dev) → tu proyecto → *Environment variables*.
Para trabajar en tu computadora, copia `.env.example` como `.env` con los mismos valores.

## 7. Prueba la app en tu teléfono

La app usa compras, anuncios y cámara, así que **no funciona en Expo Go**. Hay dos opciones:

- **Versión de prueba independiente (Android, la más fácil):**
  ```bash
  npx eas-cli@latest build --profile preview --platform android
  ```
  Al terminar, abre el enlace en tu Android (o escanea el código QR) e instala el APK. Si al final
  pregunta *Install and run the Android build on an emulator?*, responde **n**: es para un emulador en
  la computadora (necesita Android Studio). Si respondes que sí, sale un error rojo `adb ENOENT`, pero
  la compilación ya terminó bien.
- **Versión de prueba independiente en iPhone** (necesita la cuenta de Apple Developer):
  ```bash
  npx eas-cli@latest device:create
  npx eas-cli@latest build --profile preview --platform ios
  ```
  El primer comando da un enlace: ábrelo en el iPhone con Safari e instala el perfil que te ofrece
  (registra tu teléfono). En el segundo, inicia sesión con tu Apple ID y deja que EAS cree los
  certificados. Al terminar, abre el enlace en el iPhone e instala. En iOS 16 o más reciente, activa
  *Ajustes → Privacidad y seguridad → Modo de desarrollador* y reinicia el teléfono.
- **Versión de desarrollo** (para ver cambios del código al instante):
  ```bash
  npx eas-cli@latest build --profile development --platform android
  # En iPhone, primero registra tu teléfono:
  npx eas-cli@latest device:create
  npx eas-cli@latest build --profile development --platform ios
  ```
  Instálala y luego, en la computadora, `npx expo start --clear` y escanea el código QR.

**Probar compras sin pagar:**
- Google: Play Console → *Configuración* → *Prueba de licencias* → añade tu correo.
- Apple: App Store Connect → *Users and Access* → *Sandbox* → crea un usuario de prueba. Las builds de
  TestFlight usan el sandbox solas.

## 8. Compila la versión para las tiendas

```bash
npx eas-cli@latest build --profile production --platform all
```

La primera vez, EAS pregunta por las credenciales: responde que las **genere y guarde EAS** (keystore
de Android, certificados de Apple). Para iOS te pedirá iniciar sesión con tu Apple ID.

## 9. Textos, capturas y privacidad

Todo lo que piden las fichas está en [TIENDAS.md](TIENDAS.md): nombre, subtítulo, descripción,
palabras clave, respuestas de privacidad y notas para la revisión. Gráficos listos en `assets/store/`:

- `icon-512.png`: ícono de Google Play (512 × 512).
- `feature-graphic.png`: gráfico destacado de Google Play (1024 × 500).

**Capturas de pantalla:** hazlas con la versión de prueba en un teléfono (2 a 8 para Android; para
iPhone, las de pantalla de 6.9" o 6.5"). Sugerencia: Hoy, búsqueda de comida dominicana, foto con IA,
progreso, coach y planes.

## 10. Publica en Google Play

1. **Primera subida (manual):** en la página de la build en [expo.dev](https://expo.dev) descarga el
   archivo `.aab`. En Play Console → *Prueba* → *Prueba interna* → *Crear versión* → súbelo.
   (Google no deja que la primera subida se haga automáticamente.)
2. **Crea los productos:** *Monetizar* → *Productos* → *Productos integrados en la aplicación* → crea
   los 5 de la tabla del paso 4 (mismos IDs, activa cada uno). Después añádelos en RevenueCat (paso 4.3).
3. **Países:** en *Producción* → *Países y regiones*, añade todos **menos Argentina** (decisión del
   dueño, 5 de octubre de 2026: la app no sale en Argentina). Haz lo mismo en cada pista de prueba.
4. **Contenido de la app** (menú *Política* → *Contenido de la app*), completa todo:
   - **Política de privacidad**: `https://TU-SERVIDOR/privacy`.
   - **Anuncios**: sí, la app tiene anuncios.
   - **Acceso a la app**: explica que todas las funciones se desbloquean con compras dentro de la app
     y que las cuentas de *Prueba de licencias* pueden comprarlas sin pagar (texto en TIENDAS.md).
   - **Clasificación del contenido**: responde el cuestionario (no hay violencia, apuestas, etc.).
   - **Público objetivo**: 18 años o más. La app ya lo exige al crear el perfil.
   - **Seguridad de los datos**: usa las respuestas de TIENDAS.md.
   - **Declaración de apps de salud (obligatoria)**: declara las funciones reales, *nutrición y
     seguimiento de peso*, y que la app no ofrece diagnóstico ni tratamiento médico.
5. **Ficha de Play Store**: textos de TIENDAS.md, ícono, gráfico destacado y capturas.
6. **Prueba cerrada:** las cuentas **personales** nuevas deben tener una prueba cerrada con **al menos
   12 personas durante 14 días seguidos** antes de publicar (revisa en Play Console si la regla
   cambió). Crea una lista de correos (por ejemplo, tus clientes) en *Prueba cerrada*, publica ahí la
   misma versión y pídeles que la instalen y la usen.
7. Pasados los 14 días, *Solicitar acceso a producción* → crea la versión de producción → *Enviar a
   revisión*.

Para las siguientes versiones puedes subir con un comando (necesita una clave de cuenta de servicio
de Google, [ver guía de Expo](https://docs.expo.dev/submit/android/)):

```bash
npx eas-cli@latest submit --platform android --latest
```

## Prueba en teléfonos antes de enviar a revisión

Hazla con la versión de TestFlight (iPhone) y la de prueba interna de Google (Android), con cuentas de
prueba (sandbox de Apple, *Prueba de licencias* de Google). Nada de esto se puede comprobar sin un
teléfono; anota lo que falle y compártelo antes de enviar.

1. **Primer arranque:** onboarding con la casilla de 18 años; el aviso de anuncios de Google (si
   aplica) y, en iPhone, el permiso de rastreo. Di «No» al rastreo y confirma que salen anuncios.
2. **Ajustes → Privacidad de anuncios** (si aparece): cambia la elección y confirma que el anuncio se
   recarga. En iPhone, cambia el permiso de rastreo en Ajustes del sistema y vuelve a la app.
3. **Compras:** compra Básico, Plus y Coach (una en cada teléfono basta), el paquete de 100 fotos y
   «Restaurar compras» en un segundo teléfono. Pide un reembolso de prueba y confirma que los créditos
   de esa compra dejan de contar (con el webhook de RevenueCat configurado, en segundos).
4. **Códigos oficiales:** canjea un offer code (iPhone) y un promo code (Android) de
   `comefeliz_coach_1m`, desde la app y desde la tienda. En Android abre la app después del canje.
5. **Foto con IA:** rechaza el aviso de IA la primera vez (no debe enviarse nada) y acéptalo después.
   Prueba con poca luz, un plato con muchos alimentos y sin conexión. Agota los créditos y compra un
   paquete desde el aviso.
6. **Cuenta vinculada:** vincula con Apple en un iPhone y con Google en un Android; en un tercer
   teléfono, continúa con la misma cuenta y comprueba que aparecen las compras y las fotos. Desvincula
   un teléfono y elimina la cuenta.
7. **Respaldos:** exporta, borra datos, restaura, «Deshacer la restauración»; intenta restaurar un
   archivo que no sea un respaldo.
8. **Recetas:** empieza una receta, cierra la app a la fuerza y vuelve a abrirla: debe ofrecer
   continuarla.
9. **Recordatorios** y cambio de día a medianoche con la app abierta.

## 11. Publica en App Store

1. Sube la build:
   ```bash
   npx eas-cli@latest submit --platform ios --latest
   ```
   En 10–30 minutos aparece en App Store Connect → *TestFlight* (pruébala ahí).
2. En la versión 1.0 de la app, completa:
   - **Información de la app**: categoría *Salud y forma física*, URL de privacidad
     (`https://TU-SERVIDOR/privacy`), URL de soporte (`https://TU-SERVIDOR/support`).
   - **Privacidad de la app**: respuestas de TIENDAS.md.
   - **Precio y disponibilidad** → *Disponibilidad de la app*: todos los países **menos Argentina**
     (decisión del dueño, 5 de octubre de 2026).
   - **Clasificación por edad**: responde el cuestionario con lo que la app tiene. La app es solo para
     mayores de 18 años (lo pide al empezar): si App Store Connect deja subir la clasificación, elige 18+
     (**A VERIFICAR** en App Store Connect).
   - **Precio**: *Gratis*.
   - Textos y capturas de TIENDAS.md.
   - En **Compras dentro de la app**, marca los 5 productos para que se revisen con esta versión.
   - **Notas para la revisión**: copia las de TIENDAS.md. Si quieres, incluye un código de oferta de
     `comefeliz_coach_1m` para que prueben el canje (paso 12).
3. *Añadir para revisión* → *Enviar*.

## 12. Después de publicar

- **Clientes de coaching**: por cada mes que trabaje contigo, envíale por WhatsApp **un código oficial**
  de `comefeliz_coach_1m`. El cliente lo canjea en la app: *Coach* (o *Planes*) → «Tengo un código»
  → *Canjear en la App Store* / *Canjear en Google Play*. Cada código da 30 días de Coach y 60 fotos; si deja el programa,
  simplemente no le mandas el siguiente.
  - **iPhone (código de oferta de Apple):** App Store Connect → tu app → *In-App Purchases* →
    `comefeliz_coach_1m` → sección *Offer Codes* → crea una oferta gratuita con **códigos de un solo
    uso** y descarga el archivo con los códigos cuando esté listo. Apple dejó de usar los antiguos
    *promo codes* de compras dentro de la app en 2026: usa los *offer codes*.
  - **Android (código promocional de Google):** Play Console → *Monetizar* → *Promociones* → crea una
    promoción de `comefeliz_coach_1m` con códigos de un solo uso y descárgalos. Google tiene un cupo de
    códigos por trimestre: revisa el número en la consola.
  - Los códigos de Apple solo sirven en iPhone y los de Google solo en Android: pregunta al cliente qué
    teléfono tiene.
  - En Android, el cliente escribe el código en Google Play y luego **debe abrir la app**. Si no la abre
    en unos 3 días, Google anula el canje automáticamente (la compra no se confirmó).
  - El cliente también puede canjearlo directamente en la App Store (*Canjear código o tarjeta
    regalo*) o en Google Play (*Canjear código*) y después abrir la app; el mes de Coach debería
    reconocerse igual (**A VERIFICAR** en TestFlight y en la prueba interna de Google). El botón de
    canje de la app se puede ocultar con `FEATURES.codeRedemption = false` en `src/config.ts`.
  - Los códigos ya no se crean en `/admin`. El sistema anterior (códigos `MF-…`) está apagado en el
    servidor (`COACH_CODES_ENABLED`, ver server/README.md).
- **Gasto de la IA y margen de los paquetes**: cada paquete de US$3.99 deja unos US$3.39 después de la
  comisión de la tienda (15 % si te inscribes en los programas para pequeños desarrolladores de Apple y
  Google; si no, 30 %). Compara con el costo real por foto en Anthropic Console → *Usage* las primeras
  semanas.
- **Gasto de la IA**: revisa [Anthropic Console → Usage](https://console.anthropic.com) cada semana al
  principio. Puedes bajar el límite diario de fotos o cambiar de modelo (ver server/README.md).
- **Inscríbete** en el [App Store Small Business Program](https://developer.apple.com/app-store/small-business-program/)
  y confirma en Play Console la tarifa de servicio del 15 %: pagas la mitad de comisión.
- **Nueva versión**: cambia `version` en `app.config.ts` (por ejemplo `1.0.1`), y repite los pasos 8,
  10 y 11 (con `submit`). El número de build interno sube solo.

## Reglas de las tiendas que conviene conocer

- **Clientes de coaching:** las funciones digitales (Coach, fotos con IA, sin anuncios) solo se
  desbloquean con productos de las tiendas: compras o **códigos oficiales** de Apple y Google. Tu
  coaching online se cobra fuera de la app, porque es un servicio persona a persona (Apple 3.1.3(d)),
  y los códigos que le das al cliente son de la propia tienda. No añadas en la app enlaces ni precios
  para pagar fuera.
- **A VERIFICAR con la revisión:** `comefeliz_coach_1m` solo se obtiene con código y no se muestra a
  la venta. Si Apple o Google piden verlo a la venta, se puede añadir en *Planes* una opción «Coach 1
  mes» (decisión tuya: cambia el modelo de precios).
- **IA de terceros (Apple 5.1.2):** antes del primer envío, la app pide permiso explícito para mandar
  la foto a Anthropic y explica para qué se usa. No quites ese paso.
- **Salud:** la app muestra que no sustituye a un profesional (onboarding, términos). No prometas
  resultados médicos en los textos de la tienda.
- **Anuncios y rastreo en iOS:** la app pide permiso de rastreo (ATT) antes de iniciar los anuncios y
  funciona igual si el usuario dice que no.

## Encender el chat con el coach y el plan personalizado (cuando el dueño lo decida)

1. Marcos crea la llave en la Central y pasa las dos claves públicas: `COACH_APP_PUBLIC_KEY` y `COACH_BOX_KEY` en
   `server/wrangler.jsonc`; `CHAT_ENABLED = "true"` (y `PLANS_ENABLED = "true"` para vender planes). Desplegar.
2. En la app: `FEATURES.chat = true` (y `plansStore` para vender) en `src/config.ts`.
3. **Compilar con `COME_FELIZ_CHAT=1`** en el perfil de EAS: solo así la app lleva el permiso de micrófono para los
   audios del chat. Sin esa variable, la app no lo pide ni lo declara.
4. Actualizar las declaraciones de privacidad de las tiendas (audio, mensajes y formulario de salud, cifrados;
   `PRIVACIDAD.md` y `TIENDAS.md`, filas marcadas A VERIFICAR) y la página `/privacy` del servidor
   (`server/src/pages/legal.ts`), que hoy dice que la app no pide micrófono.
5. Firebase (Android) y la clave APNs (iPhone) para los avisos «Marcos te respondió».
