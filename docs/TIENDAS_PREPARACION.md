# Preparación para las tiendas: revisión técnica y borradores

Revisión hecha el 26 de noviembre de 2026 sobre la rama `claude/expo-calorie-counter-app-8ltevm`.
Es una revisión **sin publicar nada**: no se compiló en la nube, no se subió nada y no se creó ninguna
ficha en App Store Connect ni en Google Play Console. Está escrita para el dueño; las cosas que no se
pudieron confirmar dicen **verificar**.

Los textos largos ya aprobados (notas para la revisión de Apple, productos, lista de motivos de rechazo)
siguen en [TIENDAS.md](TIENDAS.md). El mapa completo de datos está en [PRIVACIDAD.md](PRIVACIDAD.md).
Este documento los resume, corrige lo que encontró la revisión y añade borradores nuevos.

## 1. Lo que se revisó y lo que se arregló

| Tema | Resultado |
|---|---|
| Textos de permisos de iPhone (español e inglés) | **Bien.** Cámara, fotos (elegir), fotos (guardar la tarjeta), rastreo de anuncios y micrófono tienen texto claro y honesto en `locales/es.json` y `locales/en.json`. No se usa Salud (HealthKit), ubicación, contactos ni Face ID |
| Micrófono | **Bien.** Solo entra en la compilación si se compila con `COME_FELIZ_CHAT=1`. En Android, `RECORD_AUDIO` queda bloqueado sin esa variable |
| Manifiesto de privacidad de Apple | **Corregido.** Ya declaraba los cuatro usos que Apple exige explicar (preferencias del sistema, fechas de archivos, espacio en disco, hora de arranque) con las mismas razones que declaran las librerías. Faltaba decir que la app **rastrea** (anuncios con permiso ATT): se añadió `NSPrivacyTracking: true` en `app.config.ts` para que coincida con la respuesta «Sí, rastrea» de abajo |
| Cifrado (`ITSAppUsesNonExemptEncryption`) | Está en «no» (`false`). Ver el punto 1 de «Pendiente del dueño» |
| Permisos de Android | **Bien.** Ver la tabla del punto 2. No se quitó nada más: lo que queda se usa |
| Notificaciones en Android 13 o más | **Bien.** `expo-notifications` añade el permiso `POST_NOTIFICATIONS` y la app lo pide al activar recordatorios |
| Versión de Android objetivo | **Bien.** Expo 57 compila con Android 16 (API 36), que es lo que Google Play exige para apps nuevas en 2026 |
| Versiones | `version` es `1.0.0`. No hay número de compilación a propósito: `eas.json` usa `appVersionSource: remote` y `autoIncrement` en producción, así que EAS lleva el contador (empieza en 1 en iPhone y Android). Poner `buildNumber` o `versionCode` en el archivo no serviría de nada |
| Identificadores | `com.marcosfeliz.comefeliz` en iPhone y Android (la versión de desarrollo usa `.dev`). **No se pueden cambiar después de publicar** |
| `eas.json` | **Bien.** La compilación `production` solo lleva la dirección del servidor; no lleva `EXPO_PUBLIC_PLANS_PREVIEW` ni `APP_VARIANT`. `preview` sí lleva `EXPO_PUBLIC_PLANS_PREVIEW=1` (es una versión de prueba interna, no de tienda) |
| Reglas de «Retos y planes» y del atlas 3D en tiendas | **Bien.** Ver el punto 3 |

### Cómo queda fuera de la tienda lo que no debe salir

1. `src/config.ts`: `plansPreview` está **encendida en todas las versiones** desde el 29 de noviembre de 2026 (dueño:
   «mantenla encendida así vamos viendo si hay más errores»; `EXPO_PUBLIC_PLANS_PREVIEW=0` la apaga). Solo muestra contenido
   de ejemplo, sin compra real. `atlas3d` sigue solo en desarrollo o con `EXPO_PUBLIC_PLANS_PREVIEW=1`. `plansStore`, `chat` y
   `coachMessages` están en `false`.
2. `metro.config.js` + `metro.store-stubs.js`: cuando Metro empaqueta con `NODE_ENV=production` y
   `EXPO_PUBLIC_PLANS_PREVIEW=0` (ya no basta con que falte), cambia `exerciseImages.ts`, `exerciseMediaBundled.ts` y `exercises.json`
   por versiones vacías (`src/data/store-stubs`). Así la compilación de tienda ni siquiera lleva los videos
   ni los dibujos de ejercicios. Hay una prueba automática (`src/lib/__tests__/storeStubs.test.ts`).
3. Las compilaciones `production` de EAS empaquetan con `NODE_ENV=production`, así que la regla se activa
   sola. **Peligro:** si en expo.dev, en «Environment variables» del entorno `production`, alguien define
   `EXPO_PUBLIC_PLANS_PREVIEW` o `COME_FELIZ_CHAT`, esa regla se apaga. Ver «Pendiente del dueño».

### Permisos de Android (lo que lleva la app)

| Permiso | Para qué | Decisión |
|---|---|---|
| `CAMERA` | Escáner de códigos de barras y fotos de comidas | Se queda |
| `INTERNET` | Servidor, productos, anuncios, compras | Se queda |
| `VIBRATE` | Vibración suave de la app y de las notificaciones | Se queda |
| `READ_EXTERNAL_STORAGE` y `WRITE_EXTERNAL_STORAGE` (solo hasta Android 12) | Los añade el selector de fotos para versiones viejas | Se quedan; ya vienen limitados a Android 12 o menos y no afectan a Google Play en Android 13 o más |
| `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED` | Recordatorios (hay que volver a programarlos al reiniciar el teléfono) | Se quedan (los pone `expo-notifications`) |
| `com.android.vending.BILLING` | Compras (la añade RevenueCat al compilar) | Se queda |
| `AD_ID` y `ACCESS_NETWORK_STATE` | Anuncios (AdMob) | Se quedan; obligan a la declaración del ID de publicidad de Play (punto 5) |
| `RECORD_AUDIO` | Notas de voz del chat | **Bloqueado** hasta que se encienda el chat |
| `SYSTEM_ALERT_WINDOW` | Viene de la plantilla de desarrollo | **Bloqueado** |

El permiso final es el que sale en el archivo ya compilado: al tener la primera compilación, se comprueba en
Play Console → «Bundle Explorer» (o con el reporte de la compilación). **Verificar.**

## 2. Pendiente del dueño (en orden de importancia)

1. **Cifrado y exportación (Apple):** la app declara que **no** usa cifrado «no exento». Hoy la app usa HTTPS
   y firmas de identidad, que están exentos. Pero `src/lib/e2e.ts` cifra con librerías propias (`@noble`) los
   mensajes y audios del chat y los formularios del plan, aunque esas funciones están apagadas. Antes de
   encender el chat, **verificar** con Apple («Export compliance») si hay que cambiar la respuesta; no se
   cambió nada porque con el chat apagado la respuesta actual es defendible.
2. **Claves de anuncios:** hasta que se definan `ADMOB_ANDROID_APP_ID` y `ADMOB_IOS_APP_ID` en EAS, la
   compilación de producción usa los identificadores de **prueba** de Google (el log de compilación lo avisa).
   Tampoco hay claves de RevenueCat (`EXPO_PUBLIC_REVENUECAT_*`) ni de bloques de anuncios en el repositorio:
   hay que cargarlas en EAS.
3. **Variables del entorno `production` de EAS:** comprobar en expo.dev que **no** existen
   `EXPO_PUBLIC_PLANS_PREVIEW` ni `COME_FELIZ_CHAT` ni `APP_VARIANT`.
4. **AdMob:** la lista de `SKAdNetwork` solo lleva la de Google; AdMob publica una lista más larga de
   compradores. Copiarla antes de publicar (comentario en `app.config.ts`).
5. **Informe de privacidad de Xcode:** con la primera compilación de iPhone, generar el informe
   («Product → Archive → Generate Privacy Report») y comparar con las respuestas de abajo. Las librerías de
   anuncios y compras traen sus propios manifiestos; no se pudieron leer aquí porque no hay una compilación.
   **Verificar.**
6. **Archivos que Apple puede mirar:** la compilación de iPhone incluye una frase de «red local» del cliente de
   desarrollo (`NSLocalNetworkUsageDescription`). Es de las herramientas de desarrollo, no se usa en la
   versión de tienda y no suele causar rechazo. **Verificar** en la primera subida.
7. **Retención de Anthropic** y declaraciones de AdMob y RevenueCat: siguen **A VERIFICAR** como dice
   PRIVACIDAD.md. No marcar «efímero» hasta confirmarlo.
8. **Capturas de pantalla:** las hace ChatGPT, no esta revisión. Debe seguir la lista de
   [TIENDAS.md](TIENDAS.md) («Lista para las capturas») y las reglas de marca de abajo.

## 3. Privacidad de la app (App Store): borrador de respuestas

Basado en el código (llamadas de red en `src/lib/api.ts`, `products.ts`, `openfoodfacts.ts`,
`guideTemplateRuntime.ts`; compras con RevenueCat; anuncios con AdMob; foto con IA hacia Anthropic por
nuestro servidor). **No hay** librería de analítica propia ni de reportes de fallos (ni Firebase, ni Sentry,
ni Crashlytics): lo único que mide es AdMob. **Verificar** con una revisión de tráfico en un teléfono real.

**Política de privacidad (enlace):** `https://come-feliz-server.marcosfeliz.workers.dev/privacy`

| Tipo de dato | ¿Se recoge? | Vinculado a la persona | ¿Rastreo? | Uso |
|---|---|---|---|---|
| Identificadores: ID de usuario (ID anónimo de compras) | Sí | Sí | No | Funcionalidad de la app |
| Identificadores: ID del dispositivo (ID de publicidad, plan gratis) | Sí | No (verificar con la guía de AdMob) | **Sí** | Publicidad de terceros |
| Compras: historial de compras | Sí | Sí | No | Funcionalidad de la app |
| Fotos o videos: fotos (foto con IA, solo si la persona la envía) | Sí | Sí | No | Funcionalidad de la app |
| Salud y forma física: resultado nutricional del análisis (2 a 3 días en el servidor) | Sí | Sí | No | Funcionalidad de la app |
| Contenido del usuario: reporte de un resultado de la IA (solo si lo envía) | Sí | Sí | No | Funcionalidad de la app |
| Datos de uso: interacción con anuncios (plan gratis) | Sí | No | **Sí** | Publicidad de terceros |
| Ubicación aproximada (la deduce AdMob de la IP, plan gratis) | Sí | No | **Sí** | Publicidad de terceros (verificar) |
| Diagnóstico: fallos y rendimiento (AdMob) | Sí | No | No | Analítica |
| Audio (notas de voz del chat) | **No, mientras el chat esté apagado.** Declarar cuando se encienda | Sí | No | Funcionalidad de la app |

No se recogen: diario de comidas, calorías, peso, agua, medidas, fotos de progreso ni perfil (se quedan en
el teléfono; en iPhone ni siquiera van a iCloud). No se pide correo ni nombre.

## 4. Seguridad de los datos (Google Play): borrador de respuestas

- ¿Recoge o comparte datos? **Sí.**
- ¿Cifrado en tránsito? **Sí** (todo por HTTPS).
- ¿Puede la persona pedir que se borren? **Sí** (desinstalar, «Eliminar cuenta vinculada» en Ajustes, o por
  correo). Enlace de borrado de cuenta: `https://come-feliz-server.marcosfeliz.workers.dev/delete-account`.

| Categoría | Recogido | Compartido | Opcional | Propósito |
|---|---|---|---|---|
| Fotos y videos → Fotos | Sí | Sí (Anthropic) | Sí | Funcionalidad de la app. **No marcar «efímero»** hasta verificar la retención de Anthropic |
| Salud y forma física → Información de salud (resultado nutricional) | Sí | No | Sí | Funcionalidad de la app |
| Información financiera → Historial de compras | Sí | Sí (RevenueCat) | No | Funcionalidad de la app |
| Identificadores → ID de dispositivo u otros (ID de publicidad, ID de compras) | Sí | Sí (AdMob, RevenueCat) | No | Publicidad, funcionalidad |
| Ubicación → Aproximada | Sí | Sí (AdMob) | No | Publicidad (verificar) |
| Actividad en la app → Interacciones | Sí | Sí (AdMob) | No | Publicidad, analítica |
| Información de la app y rendimiento → Diagnóstico | Sí | Sí (AdMob) | No | Analítica |
| Actividad en la app → Otro contenido del usuario (reporte de la IA) | Sí | No | Sí | Funcionalidad de la app. Verificar categoría |
| Audio → Notas de voz | **No hasta encender el chat** | — | Sí | Funcionalidad de la app |

Otras declaraciones de Play Console que esta app necesita (**verificar** que aparecen):
- **ID de publicidad:** sí, la app lo usa (permiso `AD_ID`). Uso: publicidad.
- **Anuncios:** sí, la app contiene anuncios (plan gratis).
- **Apps de salud:** la categoría es Salud y bienestar; Play pide el formulario de «Apps de salud». Responder que
  no usa Health Connect ni datos médicos, y que no es un dispositivo médico.
- **Público objetivo:** mayores de 18 años recomendado (la app habla de peso y dieta); **verificar** lo que
  convenga con el abogado.
- **Clasificación por edades (Apple):** responder con cuidado las preguntas sobre temas médicos o de bienestar.

## 5. Borradores de la ficha de tienda

Reglas de marca que se aplicaron:
- Marcos Feliz es **coach**; nunca se le llama médico ni nutricionista.
- Nada de «garantizado», promesas de bajar de peso, antes y después, fertilidad ni posparto.
- Sin nombres de marcas de terceros en el texto de venta (los nombres de las tiendas o de las fuentes de datos
  van en la política de privacidad, no aquí).
- Aviso de salud al final de la descripción.

Los límites de caracteres están comprobados. Estos borradores **no reemplazan** a los de TIENDAS.md hasta que
el dueño los apruebe; la diferencia principal es que aquí se quitó «bajar de peso» de las palabras clave, y de la descripción se quitaron los nombres de
terceros (USDA, WhatsApp) y las frases de «bajar o subir de peso».

### Español

**Nombre (30):** Come Feliz: Calorías y Macros

**Subtítulo App Store (30):** Calorías fácil, con comida RD

**Descripción corta Google Play (80):** Registra calorías y macros fácil, con comida dominicana, escáner y foto con IA.

**Texto promocional (170):** Anota tu mangú, tu moro y tus habichuelas en segundos. Come Feliz calcula tu meta diaria y te acompaña, de la mano de Marcos Feliz.

**Palabras clave (100):** calorias,contador,macros,proteina,nutricion,comida dominicana,diario de comidas,agua,escaner,habitos

**Descripción:**

```
Come Feliz es una forma sencilla de llevar tus calorías y macros comiendo lo que te gusta. Creada por el coach Marcos Feliz, con comida dominicana y latina incluida.

ANOTA TU COMIDA EN SEGUNDOS
• Busca entre miles de alimentos, sin internet, con platos dominicanos y latinos (mangú, moro de guandules, habichuelas guisadas, sancocho, tostones…) y porciones de casa como tazas y cucharadas.
• Escanea el código de barras de los productos del supermercado.
• Por voz: dicta lo que comiste con el micrófono de tu teclado y revísalo antes de guardar.
• Foto con IA: toma una foto de tu plato y recibe una estimación de calorías y macros de cada alimento, que tú revisas y corriges (planes Plus y Coach).
• Copia una comida de otro día, guarda tus comidas de siempre y crea tus propios alimentos y recetas.

TU META DIARIA
• Calorías y macros calculados con tu edad, estatura, peso, actividad y el objetivo que elijas.
• Reparto alto en proteína o equilibrado: tú decides.
• Libras y pies, o kilos y centímetros.

TU CONSTANCIA
• Tu peso con su tendencia, para no asustarte por los cambios de un día.
• Rachas de días anotando.
• Resumen de tus últimos 7 días (30 y 90 días con los planes de pago).

TODO EN UN SOLO LUGAR
• Desayuno, almuerzo, cena y meriendas, con el reparto de tu plato.
• Agua y recordatorios para anotar tus comidas, si los quieres.
• Una tarjeta para compartir tu día, si te apetece.
• Letra más grande si la necesitas y modo oscuro. En español e inglés.

TUS DATOS SON TUYOS
Tu diario se guarda en tu teléfono, no en nuestros servidores, y no necesitas crear una cuenta. Haz un respaldo cuando quieras.

PLANES DE PAGO ÚNICO, SIN MENSUALIDADES
• Básico: sin anuncios, historial completo y estadísticas de 30 y 90 días.
• Plus: todo lo de Básico + foto con IA.
• Coach: todo lo de Plus + mensaje directo con Marcos Feliz para enviarle tu resumen.

Come Feliz no sustituye la orientación de un médico o nutricionista. Los valores nutricionales son aproximados. Si tienes una condición de salud, estás embarazada o tomas medicinas, consulta con un profesional antes de cambiar tu alimentación.
```

### English

**Name (30):** Come Feliz: Calories & Macros

**Subtitle App Store (30):** Easy calorie & macro tracker

**Short description Google Play (80):** Easy calorie and macro tracker with Latin food, barcode scanner and AI photos.

**Promotional text (170):** Log rice and beans, plantains and your home-cooked favorites in seconds. Come Feliz sets your daily goal and keeps you company, with Marcos Feliz.

**Keywords (100):** calorie,counter,macro,protein,nutrition,food diary,latin food,water,barcode,habits

**Description:**

```
Come Feliz is a simple way to keep track of your calories and macros while eating the food you love. Created by coach Marcos Feliz, with Dominican and Latin food built in.

LOG YOUR FOOD IN SECONDS
• Search thousands of foods, offline, including Dominican and Latin dishes (mangú, rice with pigeon peas, stewed beans, sancocho, tostones…), with household portions like cups and tablespoons.
• Scan the barcodes of grocery products.
• By voice: dictate what you ate with your keyboard's microphone and check it before saving.
• AI photo: take a picture of your plate and get an estimate of calories and macros for each food, which you review and correct (Plus and Coach plans).
• Copy a meal from another day, save your usual meals, and create your own foods and recipes.

YOUR DAILY GOAL
• Calories and macros worked out from your age, height, weight, activity and the goal you choose.
• High-protein or balanced split: your choice.
• Pounds and feet, or kilograms and centimeters.

YOUR CONSISTENCY
• Your weight with its trend, so a single day does not throw you off.
• Streaks of days logged.
• A summary of your last 7 days (30 and 90 days with the paid plans).

EVERYTHING IN ONE PLACE
• Breakfast, lunch, dinner and snacks, with how your plate is split.
• Water, and reminders to log your meals, if you want them.
• A card to share your day, if you like.
• Larger text if you need it and dark mode. In Spanish and English.

YOUR DATA STAYS YOURS
Your diary is stored on your phone, not on our servers, and no account is needed. Back it up anytime.

ONE-TIME PLANS, NO SUBSCRIPTIONS
• Basic: no ads, full history and 30- and 90-day stats.
• Plus: everything in Basic + AI photo.
• Coach: everything in Plus + direct message with Marcos Feliz to send him your summary.

Come Feliz does not replace the advice of a doctor or dietitian. Nutrition values are approximate. If you have a health condition, are pregnant or take medication, talk to a professional before changing how you eat.
```

**Notas sobre estos textos**
- Todos los campos de arriba caben en el límite de su tienda.
- Las descripciones largas están por debajo de los 4000 caracteres de las dos tiendas.
- **No** se promete ningún resultado de peso: «metas» y «constancia» describen el uso, no un efecto.
- La función de mensajes directos con Marcos se abre desde el teléfono de la persona; si cambia el canal,
  cambiar el texto.
- Sigue valiendo la advertencia de TIENDAS.md: no anunciar el semáforo de alimentos, los mensajes del coach
  ni «Retos y planes» hasta que estén aprobados y encendidos.

## 6. Qué comprobó la revisión (para repetirlo)

```
npx tsc --noEmit
npm run lint
npx jest
npx expo config --type public
```

Además se generó un proyecto nativo de prueba **en una carpeta temporal** (no en el repositorio) con
`expo prebuild` para leer el `Info.plist`, el manifiesto de privacidad y el `AndroidManifest.xml` resultantes.
