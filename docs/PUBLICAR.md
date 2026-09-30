# Cómo publicar Come Feliz en Google Play y App Store

Guía paso a paso, en orden. Haz cada paso una sola vez; al final hay una sección para las
actualizaciones. Los comandos se escriben en la Terminal (Mac) o PowerShell (Windows), dentro de la
carpeta del proyecto, con [Node.js 20 o más reciente](https://nodejs.org) instalado.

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
- `locales/es.json` y `locales/en.json`: `CFBundleDisplayName` y los textos de permisos.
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

Sigue [server/README.md](../server/README.md) de principio a fin (Cloudflare + clave de Anthropic).
Al terminar tendrás una dirección como `https://come-feliz-server.TU-SUBDOMINIO.workers.dev`.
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

- Las fotos incluidas y las de los paquetes **no vencen** y se suman.
- `comefeliz_coach_1m` **no aparece a la venta** en la app: tus clientes lo reciben gratis con un
  **código oficial** de Apple o de Google (paso 12). Aun así, las tiendas exigen ponerle un precio;
  pon el que cobrarías por un mes (por ejemplo, US$9.99).
- Cada código de `comefeliz_coach_1m` da 30 días de Coach. Si el cliente canjea otro antes de que
  termine, los días se suman.
- Los números (150, 100, 60 fotos y 30 días) están en el servidor (`server/wrangler.jsonc`) y en los
  textos de la app. Si los cambias, cámbialos en los dos lados.

Los nombres y descripciones para las tiendas están en [TIENDAS.md](TIENDAS.md).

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

## 5. Anuncios (AdMob)

1. Crea una cuenta en [admob.google.com](https://admob.google.com).
2. *Apps* → *Añadir app* → Android (elige «no está publicada todavía») y repite para iOS.
3. En cada app → *Bloques de anuncios* → *Banner*. Anota:
   - El **ID de la app** (`ca-app-pub-…~…`).
   - El **ID del bloque de anuncios** (`ca-app-pub-…/…`).
4. *Privacidad y mensajería*: crea el mensaje de **RGPD** (consentimiento) y el mensaje
   **explicativo de IDFA** para iOS. La app los muestra sola cuando hace falta.
5. Cuando la app esté publicada, vuelve a AdMob y vincula cada app con su tienda.

Mientras no pongas tus IDs, la app de desarrollo muestra anuncios de prueba de Google y la versión
publicada no muestra anuncios.

## 6. Variables de entorno en EAS

Crea estas variables para los entornos `development`, `preview` y `production` (el comando te
pregunta los entornos y la visibilidad; elige *Plain text* o *Sensitive*):

```bash
npx eas-cli@latest env:create --name EXPO_PUBLIC_API_URL --value https://come-feliz-server.TU-SUBDOMINIO.workers.dev
npx eas-cli@latest env:create --name EXPO_PUBLIC_REVENUECAT_IOS_KEY --value appl_...
npx eas-cli@latest env:create --name EXPO_PUBLIC_REVENUECAT_ANDROID_KEY --value goog_...
npx eas-cli@latest env:create --name EXPO_PUBLIC_ADMOB_BANNER_IOS --value ca-app-pub-.../...
npx eas-cli@latest env:create --name EXPO_PUBLIC_ADMOB_BANNER_ANDROID --value ca-app-pub-.../...
npx eas-cli@latest env:create --name ADMOB_IOS_APP_ID --value ca-app-pub-...~...
npx eas-cli@latest env:create --name ADMOB_ANDROID_APP_ID --value ca-app-pub-...~...
```

También puedes crearlas en [expo.dev](https://expo.dev) → tu proyecto → *Environment variables*.
Para trabajar en tu computadora, copia `.env.example` como `.env` con los mismos valores.

## 7. Prueba la app en tu teléfono

La app usa compras, anuncios y cámara, así que **no funciona en Expo Go**. Hay dos opciones:

- **Versión de prueba independiente (Android, la más fácil):**
  ```bash
  npx eas-cli@latest build --profile preview --platform android
  ```
  Al terminar, abre el enlace en tu Android e instala el APK.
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
3. **Contenido de la app** (menú *Política* → *Contenido de la app*), completa todo:
   - **Política de privacidad**: `https://TU-SERVIDOR/privacy`.
   - **Anuncios**: sí, la app tiene anuncios.
   - **Acceso a la app**: explica que todas las funciones se desbloquean con compras dentro de la app
     y que las cuentas de *Prueba de licencias* pueden comprarlas sin pagar (texto en TIENDAS.md).
   - **Clasificación del contenido**: responde el cuestionario (no hay violencia, apuestas, etc.).
   - **Público objetivo**: 18 años o más. La app ya lo exige al crear el perfil.
   - **Seguridad de los datos**: usa las respuestas de TIENDAS.md.
   - **Declaración de apps de salud (obligatoria)**: declara las funciones reales, *nutrición y
     seguimiento de peso*, y que la app no ofrece diagnóstico ni tratamiento médico.
4. **Ficha de Play Store**: textos de TIENDAS.md, ícono, gráfico destacado y capturas.
5. **Prueba cerrada:** las cuentas **personales** nuevas deben tener una prueba cerrada con **al menos
   12 personas durante 14 días seguidos** antes de publicar (revisa en Play Console si la regla
   cambió). Crea una lista de correos (por ejemplo, tus clientes) en *Prueba cerrada*, publica ahí la
   misma versión y pídeles que la instalen y la usen.
6. Pasados los 14 días, *Solicitar acceso a producción* → crea la versión de producción → *Enviar a
   revisión*.

Para las siguientes versiones puedes subir con un comando (necesita una clave de cuenta de servicio
de Google, [ver guía de Expo](https://docs.expo.dev/submit/android/)):

```bash
npx eas-cli@latest submit --platform android --latest
```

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
   - **Clasificación por edad**: responde el cuestionario (debería salir 4+ o 12+).
   - **Precio**: *Gratis*.
   - Textos y capturas de TIENDAS.md.
   - En **Compras dentro de la app**, marca los 5 productos para que se revisen con esta versión.
   - **Notas para la revisión**: copia las de TIENDAS.md. Si quieres, incluye un código de oferta de
     `comefeliz_coach_1m` para que prueben el canje (paso 12).
3. *Añadir para revisión* → *Enviar*.

## 12. Después de publicar

- **Clientes de coaching**: por cada mes que trabaje contigo, envíale por WhatsApp **un código oficial**
  de `comefeliz_coach_1m`. El cliente lo canjea en la app: *Planes* → «¿Eres cliente de coaching
  online?» → *Canjear código*. Cada código da 30 días de Coach y 60 fotos; si deja el programa,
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
  - **Ahora mismo el canje dentro de la app está oculto** (`FEATURES.codeRedemption = false` en
    `src/config.ts`). Mientras siga así, el cliente canjea el código en la App Store (*Canjear código
    o tarjeta regalo*) o en Google Play (*Canjear código*) y después abre la app; el mes de Coach
    debería reconocerse igual (**A VERIFICAR** en TestFlight y en la prueba interna de Google). Para volver a mostrar el botón, cambia el valor a `true` y compila de nuevo.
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
