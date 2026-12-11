# Paquete para publicar Come Feliz 1.0 (lista de control)

**Para:** Marcos Feliz. **Preparado:** 9 de diciembre de 2026 por Claude, leyendo el código de este repositorio
(`eas.json`, `app.config.ts`, `src/config.ts`, `src/lib/serviceCatalog.ts`, `src/lib/plans.ts`) y los documentos de tienda
que ya existen. **No se tocó ninguna consola** (Apple, Google, RevenueCat, AdMob, EAS ni Cloudflare), **no se compiló ni se
publicó nada** y **no hay ninguna clave** aquí: solo nombres.

**Cuándo usarla:** cuando ya existan tus dos cuentas de desarrollador (Apple Developer y Google Play). Ve de arriba abajo y
marca cada casilla ☐ → ☑.

**Quién hace qué:**

- **[MARCOS]**: lo haces tú, porque necesita tu cuenta, tu tarjeta, tu documento de identidad, una clave o una decisión tuya.
- **[CLAUDE]**: lo hace Claude en el código o en los documentos, cuando tú lo pidas. Claude **nunca** necesita ver una clave:
  basta con que le digas «ya está puesta».

> **Regla de oro:** ninguna clave se pega en un chat, un correo ni un archivo del proyecto. Se pega directamente en la
> pantalla de la tienda, de RevenueCat, de EAS o de Cloudflare.

Lo que dice **A VERIFICAR** es una regla o un menú de Apple o Google que cambia a menudo: hay que mirarlo en la consola el
día que lo hagas. Los detalles largos (clic por clic) siguen en `docs/PAQUETE_TIENDA.md`, la ficha completa en
`docs/FICHA_TIENDA_BORRADOR.md` y la privacidad en el borrador L1-11 de Dot (sección 6).


## Pendientes antes de publicar (resumen al 11-12-2026)

Resumen de lo que ya dicen los documentos del repositorio. Lo que no está escrito en ellos va como «por confirmar».

- ☐ **Cuentas de desarrollador de Apple y de Google Play:** [MARCOS]. Estado actual: por confirmar (este paquete se escribió para cuando existan).
- ☐ **Dominio `comefeliz.app`:** decidido, **aún sin comprar** (libre a 8,20 USD según `docs/ESTADO-CLAUDE.md`; la compra la hace Marcos).
- ☐ **Correos `soporte@comefeliz.app` y `privacidad@comefeliz.app`:** por crear con Cloudflare Email Routing, después de comprar el dominio. A qué buzón reenviar: por confirmar.
- ☐ **Ícono y portada de la tienda:** propuesta en `docs/entregas-dot/PROPUESTA-ICONO-PORTADA-TIENDA.md` (rama `origin/chatgpt/entrega-total`): ícono 512 × 512 y portada 1024 × 500 con el logo confirmado; falta que Marcos apruebe la composición. Esa propuesta no genera ni sube imágenes.
- ☐ **Capturas de pantalla:** lista de 6 por plataforma en `docs/FICHA_TIENDA_BORRADOR.md` §5; se toman con la build que se envía, en teléfono real (iPhone 1320 × 2868, Android 1080 × 1920).
- ☐ **Cuestionario de privacidad** (Apple y Google): respuestas en la sección de privacidad de este paquete (borrador L1-11 de Dot); falta que Marcos las revise y las pase a las consolas.
- ☐ **Clasificación por edades:** respuestas en la sección 5 de este paquete; edad mínima 18 años; cómo responder «verificación de edad» en Apple: por confirmar.
- ☐ **RevenueCat y productos de compra:** por configurar (productos, claves públicas); sin ellos la app dice «No disponible en esta versión».
- ☐ **Aprobar textos de la ficha** (`docs/FICHA_TIENDA_BORRADOR.md`): [MARCOS].

---

## 1. Qué lleva la versión 1.0 (y qué no)

La versión de tienda se compila con el perfil `production` de `eas.json`. Con él, `src/config.ts` deja `plansStore: false`, `chat` apagado (solo se enciende con `EXPO_PUBLIC_CHAT_ENABLED=1`, que ese perfil no pone) y `plansPreview` apagado (solo en desarrollo, `preview` y QA):

| Función | En la 1.0 |
|---|---|
| Diario, metas, peso, agua, hábitos, rutinas propias, escáner, voz | **Sí**, todo en el teléfono |
| Macros Avanzada (pago único) y paquete de 30 fotos con IA | **Sí**, solo si RevenueCat y los productos están listos (si no, la app dice «No disponible en esta versión») |
| Foto con IA | **Sí**, solo con `ANTHROPIC_API_KEY` en el servidor y el permiso de la persona |
| Anuncios (banner del plan gratis) | **Sí**, solo con tus IDs de AdMob; sin ellos no sale banner |
| Chat con el coach, formulario, «Mi plan», retos y planes de pago | **No** (`FEATURES.chat` y `FEATURES.plansStore` apagados). Se encienden en una versión posterior, cuando tú lo decidas |

---

## 2. Perfiles de EAS y datos de la app (revisado en el código)

| ☐ | Qué | Estado en el código | Quién |
|---|---|---|---|
| ☐ | Identificador de la app | `com.marcosfeliz.comefeliz` en iPhone (`bundleIdentifier`) y Android (`package`), en `app.config.ts` (`BUNDLE_ID`). La build de desarrollo usa `.dev` y la de QA `.qa`, así que no chocan | ✔ ya está |
| ☐ | Nombre visible | `Come Feliz` | ✔ ya está |
| ☐ | Versión | `version: '1.0.0'` en `app.config.ts` | ✔ ya está |
| ☐ | Número de compilación (iPhone *buildNumber*, Android *versionCode*) | No se escribe a mano: `eas.json` tiene `"appVersionSource": "remote"` y el perfil `production` tiene `"autoIncrement": true`, así que EAS lo sube solo en cada compilación | ✔ ya está |
| ☐ | Perfil `production` | Solo pone `EXPO_PUBLIC_API_URL` (el servidor). No pone `EXPO_PUBLIC_PLANS_PREVIEW` ni `EXPO_PUBLIC_INCLUDE_REPDB`, como debe ser | ✔ ya está |
| ☐ | Envío (`submit.production`) | Android sube a la pista **interna** como **borrador** (`track: internal`, `releaseStatus: draft`); iPhone sin ajustes extra | ✔ ya está |
| ☐ | Ícono de iPhone | `assets/brand-c/ios-icon-1024.png` (1024 × 1024) | ✔ ya está |
| ☐ | Ícono adaptable de Android | fondo `#183E33` y las capas `android-foreground-1024.png`, `android-background-1024.png`, `android-monochrome-1024.png` | ✔ ya está |
| ☐ | Pantalla de arranque | `splash-symbol-transparent-1024.png` a 180 de ancho sobre crema `#F7F5F1`, también en modo oscuro (la variante oscura del símbolo sigue pendiente de tu aprobación) | ✔ ya está |
| ☐ | Entorno `production` de EAS limpio | En expo.dev → *Environment variables* → `production` **no** deben existir `EXPO_PUBLIC_PLANS_PREVIEW`, `EXPO_PUBLIC_PREVIEW_CONTENT`, `COME_FELIZ_CHAT` ni `APP_VARIANT` | [MARCOS] mira; [CLAUDE] confirma los nombres contigo |
| ☐ | Comprobaciones antes de compilar | `npm run verify:store` (que no entre RepDB ni contenido de muestra) y `npm run verify:qa-config` | [CLAUDE] |
| ☐ | Mirar el archivo firmado (AAB / IPA) | Abrirlo y comprobar que no trae videos ni la biblioteca RepDB, y que usa tus IDs de AdMob (el registro de compilación avisa si siguen los de prueba) | [CLAUDE] |

---

## 3. Imágenes que piden las tiendas

| ☐ | Pieza | Medida | De dónde sale | Quién |
|---|---|---|---|---|
| ☐ | Ícono de Google Play | **512 × 512** PNG (formato exacto **A VERIFICAR** en Play Console) | `assets/store/icon-512.png` existe a esa medida, **pero es el logo viejo** (la carita naranja). Hay que rehacerlo con el logo C aprobado el 30 de noviembre, sacándolo del ícono de 1024, sin cambiar el dibujo | [CLAUDE] lo prepara; [MARCOS] lo aprueba |
| ☐ | Ícono de App Store | 1024 × 1024, sin transparencia | Lo toma Apple de la compilación (`ios-icon-1024.png`) | ✔ ya está |
| ☐ | Gráfico destacado de Google Play | **1024 × 500** PNG o JPEG | `assets/store/feature-graphic.png` existe a esa medida, **pero con el logo viejo**. Hay que rehacerlo: foto de comida y el logo C, sin promesas ni sellos médicos (pedido E1 de `docs/PEDIDO_CHATGPT_PAQUETE_UNICO.md`) | ChatGPT lo diseña; [MARCOS] lo aprueba |
| ☐ | Capturas de iPhone | **1320 × 2868** (iPhone de 6,9"; también valen 1290 × 2796 o 1260 × 2736), de 1 a 10, JPEG o PNG sin transparencia | Teléfono real con la build que se envía; datos de ejemplo; sin precios; sin «Vista previa» | [CLAUDE] (lista de pantallas) + la PC las toma; [MARCOS] aprueba |
| ☐ | Capturas de Android | de 2 a 8, JPEG o PNG de 24 bits hasta 8 MB; se usa **1080 × 1920** | Igual que las de iPhone | Igual |

Las medidas salen de `docs/TIENDAS.md` (consultadas el 3 de octubre de 2026). **A VERIFICAR** en cada consola el día de
subirlas. Las 6 pantallas propuestas y sus titulares están en `docs/FICHA_TIENDA_BORRADOR.md`, sección 5.

---

## 4. Textos de la ficha (borrador para que lo apruebes)

Reglas que se cumplen en todos los textos: Marcos es **«Coach de fitness y de transformación»** (nunca médico ni
nutricionista); **nada garantizado**; ninguna promesa de resultados ni de kilos; nada médico; sin nombres de marcas de otros.
Solo se anuncia lo que funciona en la 1.0: nada de chat, retos ni planes de pago.

| ☐ | Campo | Español | English |
|---|---|---|---|
| ☐ | Nombre (30) | `Come Feliz: Calorías y Macros` | `Come Feliz: Calories & Macros` |
| ☐ | Subtítulo de App Store (30) | `Calorías fácil, con comida RD` | `Easy calorie & macro tracker` |
| ☐ | Descripción corta de Google Play (80) | `Cuenta calorías y macros fácil, con comida dominicana y escáner de códigos.` | `Easy calorie and macro tracker with Latin food and a barcode scanner.` |
| ☐ | Palabras clave de App Store (100, sin espacios tras las comas) | `contador,proteina,nutricion,dominicana,diario,comidas,agua,escaner,habitos,alimentos,recetas` | `counter,protein,nutrition,dominican,diary,meals,water,scanner,habits,foods,recipes,portions,latin` |
| ☐ | Categoría | App Store: **Salud y forma física**. Google Play: **Salud y bienestar** | |

**Descripción larga.** Usa el texto base completo, ya revisado frase por frase, de `docs/FICHA_TIENDA_BORRADOR.md`,
secciones 1.1 (español) y 1.2 (inglés). En resumen dice: «Come Feliz es una forma sencilla de llevar tus calorías y macros
comiendo lo que te gusta. Creada por Marcos Feliz, coach de fitness y de transformación, con comida dominicana y latina
incluida», y termina con el aviso: «Come Feliz no sustituye la orientación de un médico o nutricionista. Los valores
nutricionales son aproximados…». El **bloque de la foto con IA y Macros Avanzada** (sección 1.4 de ese documento) se pega
**solo después** de probar las compras y una foto con IA en un teléfono real.

| ☐ | Paso | Quién |
|---|---|---|
| ☐ | Leer y aprobar los textos (o pedir cambios) | [MARCOS] |
| ☐ | Volver a contar caracteres y ajustar lo que pidas | [CLAUDE] |
| ☐ | Pegar los textos en App Store Connect y Google Play | [MARCOS] |

---

## 5. Clasificación por edades (respuestas del cuestionario)

Público de la app: **18 años o más** (la app pide «Tengo 18 años o más» al crear el perfil). Respuestas propuestas, todas
**A VERIFICAR** contra el formulario vigente (detalle y motivos en `docs/FICHA_TIENDA_BORRADOR.md`, sección 4, y en el
borrador L1-11):

| Tema | Respuesta |
|---|---|
| Violencia, sexo o desnudez, lenguaje soez, terror, temas maduros | **Ninguno** |
| Alcohol, tabaco o drogas | **Mención ocasional**: la base de alimentos trae bebidas alcohólicas solo como valores nutricionales; no se promueven |
| Juegos de azar, concursos, cajas de botín | **Ninguno** |
| Información médica o de tratamiento | **No** |
| Temas de bienestar (nutrición, peso, ayuno) | **Sí** |
| Contenido de otros usuarios, chat entre personas | **No** en la 1.0 (el chat está apagado) |
| Publicidad | **Sí** (plan gratis) |
| Navegador web sin restricción | **No** |
| Compras dentro de la app | **Sí** |
| Ubicación | **No** |

En Google Play: **público objetivo 18+**, no elegir público infantil. En la **Declaración de apps de salud**: «Actividad y
forma física» y «Nutrición y control de peso»; **no** es dispositivo médico.

| ☐ | Paso | Quién |
|---|---|---|
| ☐ | Responder los cuestionarios de Apple e IARC (Google) con esta tabla | [MARCOS] (Claude puede acompañarte en vivo pregunta por pregunta) |
| ☐ | Guardar captura del resultado | [MARCOS] |

---

## 6. Privacidad: «Seguridad de los datos» (Google) y «Privacidad de la app» (Apple)

**Se rellena con el borrador L1-11 de Dot** («Come Feliz 1.0 · Borrador de privacidad, anuncios y clasificación», 8 de
diciembre de 2026). Está en el repositorio principal, en el commit `50b94bd9`:
`docs/entregas-dot/2026-12-08/L1-11-PRIVACIDAD-ANUNCIOS-BORRADOR.md`. **Ese borrador dice que no está aprobado para pegar
todavía**: primero hay que confirmar cada respuesta con la compilación firmada.

Los datos que hay que tener a mano:

| Dato | Valor |
|---|---|
| Política de privacidad | `https://come-feliz-server.marcosfeliz.workers.dev/privacy` |
| Borrar la cuenta (Google Play) | `https://come-feliz-server.marcosfeliz.workers.dev/delete-account` |
| Anuncios | **Sí** (AdMob, banner) |
| ID de publicidad (Google) | **Sí**, uso «Publicidad o marketing» |
| Rastreo (Apple, ATT) | **Sí**: el manifiesto de la app declara `NSPrivacyTracking: true` y la app pide permiso de rastreo |
| Lo que sale del teléfono en la 1.0 | Datos del SDK de AdMob; historial de compras e ID seudónimo (RevenueCat); la foto de comida a la IA solo con permiso; el reporte opcional de un resultado de IA; las búsquedas remotas del escáner; nombre y salud solo si la persona manda el resumen por WhatsApp. El diario se queda en el teléfono |

| ☐ | Paso | Quién |
|---|---|---|
| ☐ | Comprobar cada respuesta de L1-11 contra la compilación firmada y marcarla «confirmada», «no aplica» o «bloquea» | [CLAUDE] y Dot |
| ☐ | Revisar la retención de datos de Anthropic, AdMob y RevenueCat (**A VERIFICAR**; no marcar «efímero» hasta confirmarlo) | [CLAUDE] |
| ☐ | Pegar las respuestas confirmadas en las dos consolas | [MARCOS] |

---

## 7. Google Play: la prueba cerrada obligatoria

Las **cuentas personales nuevas** de Google Play deben hacer una **prueba cerrada con al menos 12 personas durante 14 días
seguidos** antes de poder publicar en producción (**A VERIFICAR** en Play Console que la regla siga igual).

| ☐ | Paso | Quién |
|---|---|---|
| ☐ | Terminar las 3 verificaciones de la cuenta (documento, teléfono Android real con Play Console, tu número) | [MARCOS] |
| ☐ | Crear la app en Play Console (nombre Come Feliz, idioma es-419, App, Gratis) | [MARCOS] |
| ☐ | Compilar la versión de producción y subirla a **Prueba interna** (sin esto Google no deja crear productos) | [CLAUDE] prepara el comando; [MARCOS] lo aprueba y entra a la consola |
| ☐ | Conseguir **12 o más personas** con cuenta de Google y teléfono Android, y anotar sus correos | [MARCOS] |
| ☐ | Crear la **prueba cerrada**, añadir los correos y mandarles el enlace de inscripción | [MARCOS] |
| ☐ | Que las 12 personas **sigan inscritas los 14 días** y usen la app (si alguien se sale, puede no contar) | [MARCOS] |
| ☐ | Recoger lo que reporten y arreglarlo | [CLAUDE] |
| ☐ | Al terminar los 14 días, pedir acceso a producción en Play Console | [MARCOS] |

En iPhone no hay esa espera: se prueba con **TestFlight** y se envía a revisión.

---

## 8. Productos y RevenueCat

**En la 1.0 solo se venden 2 productos:** `comefeliz_macros_avanzada` y `comefeliz_fotos_30`. Los 10 de retos y planes se
crean **solo cuando decidas encender** retos y planes (versión posterior). Rutina Avanzada y Versión completa **no se crean
todavía** (no están publicadas). Un ID creado **no se puede reutilizar nunca**, así que no crees ninguno que no esté en la
tabla.

Precios aprobados por ti el 7 de diciembre de 2026 (anotados en `REFERENCE_PRICES_USD`, `src/lib/plans.ts`; en la tienda eliges el escalón más cercano):

| ID exacto en la tienda | Qué es | Tipo en Apple | Tipo en Google | Entitlement en RevenueCat | Precio (US$) | ¿Se crea para la 1.0? |
|---|---|---|---|---|---|---|
| `comefeliz_macros_avanzada` | Macros Avanzada: sin anuncios, gráficas, 10 fotos con IA | No consumible | Producto único | `macros_avanzada` | 19.99 | **Sí** |
| `comefeliz_fotos_30` | 30 fotos con IA, no vencen | Consumible | Producto único, **consumible** en RevenueCat | ninguno | 4.99 | **Sí** |
| `comefeliz_reto_secado` | Reto Secado, 28 días | Suscripción no renovable | Producto único, consumible en RevenueCat | ninguno | 30 | Más adelante |
| `comefeliz_reto_aumento` | Reto Aumento, 28 días | Suscripción no renovable | igual | ninguno | 30 | Más adelante |
| `comefeliz_plan_4` / `_8` / `_12` | Plan completo con coach, 1, 2 y 3 meses | Suscripción no renovable | igual | ninguno | 150 / 285 / 330 | Más adelante |
| `comefeliz_plan_gluteos_4` / `_8` / `_12` | Plan Glúteos con coach, 1, 2 y 3 meses | Suscripción no renovable | igual | ninguno | 128 / 242 / 280 | Más adelante |
| `comefeliz_rutina_4` | Solo rutina con coach, 1 mes | Suscripción no renovable | igual | ninguno | 70 | Más adelante |
| `comefeliz_dieta_4` | Solo dieta con coach, 1 mes | Suscripción no renovable | igual | ninguno | 70 | Más adelante |

Los textos de cada producto (ES/EN) están en `docs/PAQUETE_TIENDA.md`, sección 2.2. Países: todos **menos Argentina**.

| ☐ | Paso | Quién |
|---|---|---|
| ☐ | App Store Connect: firmar el contrato de «Apps de pago» y completar banco e impuestos | [MARCOS] |
| ☐ | App Store Connect: crear la app (bundle `com.marcosfeliz.comefeliz`, SKU `comefeliz`) y los 2 productos de la 1.0 | [MARCOS] |
| ☐ | App Store Connect: generar la clave de compras (archivo `.p8`, se descarga **una sola vez**) | [MARCOS] |
| ☐ | Google Play: después de subir la prueba interna, crear los 2 productos y **activarlos** | [MARCOS] |
| ☐ | Google Play: crear la cuenta de servicio (archivo `.json`) siguiendo la guía de RevenueCat | [MARCOS] |
| ☐ | RevenueCat: crear el proyecto «Come Feliz» con 2 apps (App Store y Play Store, las dos `com.marcosfeliz.comefeliz`) y subir ahí el `.p8` y el `.json` | [MARCOS] |
| ☐ | RevenueCat: crear los entitlements `macros_avanzada` y `rutina_avanzada` (minúsculas, tal cual) | [MARCOS] |
| ☐ | RevenueCat: añadir los 2 productos en las 2 apps; `comefeliz_macros_avanzada` → `macros_avanzada`; `comefeliz_fotos_30` marcado consumible. No hacen falta *Offerings* | [MARCOS] |
| ☐ | RevenueCat: webhook a `https://come-feliz-server.marcosfeliz.workers.dev/v1/webhooks/revenuecat` con la cabecera `Bearer` + tu secreto `REVENUECAT_WEBHOOK_SECRET`; «Send test event» debe responder 200 | [MARCOS] |
| ☐ | EAS (`production`): pegar `EXPO_PUBLIC_REVENUECAT_IOS_KEY` (empieza con `appl_`) y `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` (empieza con `goog_`) | [MARCOS] |
| ☐ | Revisar que los nombres coinciden con el código y que el catálogo no cambió | [CLAUDE] |

---

## 9. AdMob

La app usa **un solo tipo de anuncio: banner**, uno por sistema. Hoy `app.config.ts` usa los **IDs de prueba de Google**
cuando faltan los tuyos, y la compilación de producción avisa (`ADMOB_ANDROID_APP_ID / ADMOB_IOS_APP_ID are missing`). Sin
los IDs de banner, la versión de tienda no muestra anuncios.

| ☐ | Paso | Variable donde va | Quién |
|---|---|---|---|
| ☐ | Crear la app de Android en AdMob («aún no publicada») y anotar su **ID de app** (lleva `~`) | `ADMOB_ANDROID_APP_ID` | [MARCOS] |
| ☐ | Crear la app de iPhone en AdMob y anotar su **ID de app** | `ADMOB_IOS_APP_ID` | [MARCOS] |
| ☐ | Crear un bloque **Banner** en cada app y anotar su **ID de bloque** (lleva `/`) | `EXPO_PUBLIC_ADMOB_BANNER_ANDROID`, `EXPO_PUBLIC_ADMOB_BANNER_IOS` | [MARCOS] |
| ☐ | Pegar los 4 IDs en EAS, entorno `production` | (las 4 de arriba) | [MARCOS] |
| ☐ | Privacidad y mensajería: mensaje de consentimiento (RGPD) y mensaje de IDFA para iPhone | — | [MARCOS] |
| ☐ | Clasificación de anuncios **G** (máximo) en cada app y bloquear categorías sensibles (L1-11, sección 4) | — | [MARCOS] |
| ☐ | Fijar también el máximo G en el código antes de cargar anuncios (L1-11 lo deja pendiente) y copiar la lista de `SKAdNetwork` de AdMob a `app.config.ts` | — | [CLAUDE] |
| ☐ | Cuando la app esté publicada, vincular cada app de AdMob con su tienda | — | [MARCOS] |

---

## 10. Claves del servidor que faltan

Van en el Worker de Cloudflare (carpeta `server`, comando `npx wrangler secret put NOMBRE`, o el panel de Cloudflare).
**Son secretas:** no salen de esa pantalla.

| ☐ | Nombre | Para qué | De dónde sale | Quién |
|---|---|---|---|---|
| ☐ | `ANTHROPIC_API_KEY` | La foto con IA | Tu cuenta de Anthropic (consola, *API keys*) | [MARCOS] |
| ☐ | `REVENUECAT_SECRET_KEY` | Leer las compras desde el servidor (empieza con `sk_`) | RevenueCat → *API keys* (la secreta) | [MARCOS] |
| ☐ | `REVENUECAT_WEBHOOK_SECRET` | Que un reembolso deje de contar en segundos | La inventas tú (por ejemplo `openssl rand -hex 32`); la misma cadena va en el webhook de RevenueCat (sección 8) | [MARCOS] |
| ☐ | Comprobar después, sin ver los valores, que el servidor responde bien (foto de prueba, compra de prueba, evento de prueba del webhook) | | | [CLAUDE] |

---

## 11. Prueba final y envío

| ☐ | Paso | Quién |
|---|---|---|
| ☐ | iPhone: crear un usuario **Sandbox** y probar con **TestFlight** | [MARCOS] |
| ☐ | Android: añadir tu correo en *Prueba de licencias* e instalar desde la prueba interna | [MARCOS] |
| ☐ | Comprar Macros Avanzada → se desbloquean las gráficas, desaparecen los anuncios y suben 10 fotos | [MARCOS] prueba; [CLAUDE] arregla lo que falle |
| ☐ | Comprar el paquete de 30 fotos → suben 30 | igual |
| ☐ | «Restaurar compras» en un segundo teléfono | igual |
| ☐ | Reembolso de prueba → deja de contar en segundos (webhook) | igual |
| ☐ | Primer arranque: casilla de 18 años, aviso de anuncios y permiso de rastreo en iPhone (decir «No») | igual |
| ☐ | Foto con IA: rechazar el aviso (no se envía nada) y luego aceptarlo | igual |
| ☐ | Banner real (no de prueba) en la versión de tienda | igual |
| ☐ | Notas para el revisor de Apple (en inglés, sin claves: no hace falta cuenta, qué es cada compra, dónde está «Restaurar compras», que la foto pide permiso) | [CLAUDE] las redacta; [MARCOS] las pega |
| ☐ | Enviar a revisión en Apple y, tras la prueba cerrada, pedir producción en Google | [MARCOS] |

---

## 12. Resumen de lo que falta, de un vistazo

- **[MARCOS]:** cuentas (Apple, Google con sus 3 verificaciones, RevenueCat, AdMob, Anthropic); contratos e impuestos;
  crear las apps y los 2 productos; archivos `.p8` y `.json`; RevenueCat; 4 IDs de AdMob y 2 claves de RevenueCat en EAS;
  3 claves secretas del servidor; 12 personas durante 14 días en Google; aprobar textos, imágenes y respuestas; pulsar
  «Enviar».
- **[CLAUDE]:** `verify:store` y `verify:qa-config`; revisar el entorno `production` y el archivo firmado;
  ícono de 512 y gráfico destacado con el logo C; conteo de caracteres y ajustes de textos; confirmar L1-11 con la compilación firmada; máximo G y `SKAdNetwork` en el
  código; notas para el revisor; arreglar lo que salga en las pruebas.
- **Nada se publica** sin que tú lo ordenes.
