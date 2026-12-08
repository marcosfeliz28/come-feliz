# Ficha de tienda: borrador (Google Play y App Store)

**Para:** Marcos Feliz. **Estado:** borrador para que lo apruebes; no se subió nada a ninguna tienda.
**Fecha:** revisado el 1 de diciembre de 2026. **Rama leída:** `claude/expo-calorie-counter-app-8ltevm` (commit `f2ff36dc`).

> **Cómo se hizo.** Todo sale de **leer el código y los documentos del proyecto**. No se compiló ninguna build firmada de tienda,
> pero sí se exportó Android desde cero y `verify:store` confirmó 0 marcadores RepDB en 1.062 archivos. No se abrió la app en un teléfono ni se miró el tráfico de red. Donde algo no se
> pudo confirmar en el código lleva **[VERIFICAR]**. No hay ninguna clave en este documento.

**Resultado de la revisión SW-4 (1 dic 2026):** se repasaron las 37 marcas pendientes originales. Se cerraron 6 con evidencia
del código o de una exportación limpia: perfil imperial/métrico, visibilidad de suplementos, ausencia de SDK propios
de analítica/fallos, enlaces web acotados, pantalla de porciones y control RepDB. Permanecen 31 marcas: decisiones de
Marcos, validaciones legales o respuestas que solo pueden confirmarse en una build firmada, un teléfono o las consolas
vigentes de Apple/Google. No se sustituyó ninguna de esas comprobaciones externas por una suposición.

Reglas de marca aplicadas (de `docs/HANDOFF.md`, `CLAUDE.md` y `docs/TIENDAS_PREPARACION.md`, sección 5): Marcos Feliz es
«Coach de fitness y de transformación» (`src/i18n/es.ts`, `coach.role`), nunca médico ni nutricionista; nada «garantizado»;
ninguna promesa de resultado ni de kilos; sin lenguaje médico; sin nombres de marcas de terceros en el texto de venta.

---

## 0. Qué hay de verdad en la build de tienda

La build de tienda es el perfil `production` de `eas.json`: solo lleva `EXPO_PUBLIC_API_URL` (ni
`EXPO_PUBLIC_PLANS_PREVIEW` ni `EXPO_PUBLIC_INCLUDE_REPDB`). Con eso, `src/config.ts` da este estado
(confirmado en una exportación Android limpia; falta contrastarlo con el AAB/IPA firmado):

| Función | Estado en la build de tienda | Dónde se comprueba | ¿Va en la ficha? |
|---|---|---|---|
| Diario, metas, peso, agua, recordatorios, hábitos, rachas, tarjeta para compartir | **Existe**, todo en el teléfono | `src/db/`, `src/i18n/es.ts` (`diary`, `weight`, `reminders`, `habits`, `share`) | Sí |
| Alimentos: 187 propios (90 dominicanos y latinos) + 13.552 generales sin internet | **Existe** (contado en `src/data/foods-latam.ts` y `assets/data/generic-foods.db`) | `src/lib/genericFoods.ts` | Sí |
| Escáner de código de barras | **Existe**, necesita internet | `src/lib/products.ts`, `src/lib/openfoodfacts.ts` | Sí |
| Registrar por voz | **Existe**: dictado del teclado, texto interpretado en el teléfono, sin IA | `src/app/voice.tsx`, `es.ts` `voice.dictationHint` | Sí |
| Modo Avanzado: revisión semanal, proteína por comida, medidas, fotos de progreso | **Existe**, local | `es.ts` `settings.modeAdvancedHint` | Sí |
| Entrenar: anotar series, rutinas propias, récords | **Existe** con la lista propia de 60 ejercicios (`src/data/own-exercises.json`), **sin** videos (los quita `metro.store-stubs.js`). **[VERIFICAR]**: `docs/HANDOFF.md` deja «Biblioteca propia para tienda» pendiente de Marcos | `src/lib/ownExercises.ts`, `src/app/(tabs)/training.tsx` | Solo una línea, y solo si apruebas |
| Biblioteca de ejercicios de terceros (RepDB), videos y dibujos | **No existe**: `metro.store-stubs.js` la cambia por una lista vacía | `metro.store-stubs.js`, `src/lib/exerciseLibrary.ts` (`libraryAvailable()`) | **No, nunca** |
| Atlas 3D | **No** (solo desarrollo y `preview`) | `src/config.ts` `FEATURES.atlas3d` | No |
| Chat cifrado con Marcos, formulario, «Mi plan», audio | **Apagado**: `/chat` muestra «Chat no disponible»; el micrófono ni entra en la build | `src/config.ts` `FEATURES.chat`; `src/app/chat.tsx`; `app.config.ts` (`COME_FELIZ_CHAT`, `RECORD_AUDIO` bloqueado) | No |
| Mensajes del coach y su notificación | **Apagado** | `FEATURES.coachMessages` | No |
| «Retos y planes» | **Visible como «Vista previa · contenido de ejemplo», compra no disponible** (`plansPreview` encendida, `plansStore` apagada) | `src/config.ts`; `es.ts` `plans.previewBadge`, `coachS2.buyOff`, `plans.hub.exampleNote` | **No**: no se anuncia nada que no se pueda comprar |
| Semáforo de alimentos, catálogo de suplementos (512 fichas) | Existen en el código y los suplementos están visibles desde Progreso en todas las variantes; no hay guarda de configuración en esa fila. **Sin aprobación profesional**. Decisión pendiente de Marcos: ocultarlos antes de tienda o aceptar que el revisor los verá aunque la ficha no los nombre | `src/app/(tabs)/progress.tsx` (ruta `/supplements`); `docs/TIENDAS.md` («A propósito no se anuncia»); `docs/REVISION_SUPLEMENTOS_2026-11-29.md` | No |
| Macros Avanzada (pago único) y paquete de 30 fotos con IA | Compra real **solo si** hay claves de RevenueCat y productos creados. Sin ellas, la pantalla dice «No disponible en esta versión». Rutina Avanzada y la Versión completa **no están publicadas** (no se ofrecen ni se anuncian) | `src/lib/serviceCatalog.ts`; `src/lib/purchases.ts` (`if (!REVENUECAT.apiKey) return false`); `es.ts` `premium.status.unavailable` | **Solo en el bloque condicional** (§1.4) |
| Foto con IA | Requiere créditos (Macros Avanzada trae 10; el paquete trae 30 y no vencen), `ANTHROPIC_API_KEY` en el servidor y el permiso de la persona | `src/lib/aiConsent.ts`, `src/lib/api.ts` (`analyzePhoto`), `docs/PAQUETE_TIENDA.md` §6.2 | **Solo en el bloque condicional** (§1.4) |
| Anuncios (plan gratis) | Con los IDs de AdMob puestos en EAS; sin ellos, la build de tienda no muestra banner | `src/lib/ads.ts`, `app.config.ts` | Una línea, solo en el bloque condicional |

**Regla para usar este documento:** el texto base (§1.1 a §1.3) solo anuncia lo que funciona sin cuentas de pago ni claves.
Las funciones que dependen de RevenueCat, Anthropic o AdMob salen en el **bloque condicional** (§1.4), que se pega **solo
después** de probar las compras y la foto en un teléfono real (`docs/PAQUETE_TIENDA.md` §7.3).

---

## 1. Textos de la ficha

### 1.1 Español

| Campo | Límite | Texto |
|---|---|---|
| **Nombre** (las dos tiendas) | 30 | `Come Feliz: Calorías y Macros` |
| **Subtítulo** (App Store) | 30 | `Calorías fácil, con comida RD` |
| **Descripción corta** (Google Play), versión base | 80 | `Cuenta calorías y macros fácil, con comida dominicana y escáner de códigos.` |
| **Descripción corta**, solo si la foto con IA ya funciona | 80 | `Cuenta calorías y macros fácil: comida dominicana, escáner y foto con IA.` |
| **Texto promocional** (App Store, opcional) | 170 | `Anota tu mangú, tu moro y tus habichuelas en segundos. Come Feliz calcula tu meta diaria y te acompaña, de la mano de Marcos Feliz.` |
| **Novedades de la versión 1.0** | 4000 | `Primera versión de Come Feliz: anota tus comidas, calcula tu meta diaria y sigue tu constancia.` |

**Descripción larga (texto base, para App Store y Google Play):**

```
Come Feliz es una forma sencilla de llevar tus calorías y macros comiendo lo que te gusta. Creada por Marcos Feliz, coach de fitness y de transformación, con comida dominicana y latina incluida.

ANOTA TU COMIDA EN SEGUNDOS
• Busca entre más de 13.000 alimentos, sin internet: 187 alimentos de casa, con 90 platos dominicanos y latinos (mangú, moro de guandules, habichuelas guisadas, sancocho, tostones…), y alimentos generales con porciones de casa, como tazas y cucharadas.
• Escanea el código de barras de productos del supermercado (necesita internet).
• Por voz: dicta lo que comiste con el micrófono de tu teclado y revísalo antes de guardar.
• Copia una comida de otro día, guarda tus comidas de siempre y crea tus propios alimentos y recetas.
• «¿Qué como ahora?»: ideas de la lista de la app que caben en las calorías que te quedan hoy. Tú eliges la porción antes de anotar.

TU META DIARIA
• Calorías y macros calculados con tu edad, estatura, peso, actividad y el objetivo que elijas.
• Reparto alto en proteína o equilibrado: tú decides.
• Libras y pies, o kilos y centímetros.

TU CONSTANCIA
• Tu peso con su tendencia, que suaviza los cambios de un día a otro.
• Rachas de días anotando y hábitos diarios de sí o no.
• Resumen de tus últimos 7 días.
• Modo Avanzado, si lo quieres: revisión semanal, proteína por comida, medidas y fotos de progreso que se quedan solo en tu teléfono.

TODO EN UN SOLO LUGAR
• Desayuno, almuerzo, cena y meriendas.
• Agua y recordatorios para anotar tus comidas, si los quieres.
• Anota tus series y arma tus rutinas de entrenamiento.
• Una tarjeta para compartir tu día, si te apetece.
• Letra más grande si la necesitas y modo oscuro. En español e inglés.

TUS DATOS SON TUYOS
Tu diario se guarda en tu teléfono, no en nuestros servidores, y no necesitas crear una cuenta. Guarda un respaldo o exporta tu diario cuando quieras.

Come Feliz no sustituye la orientación de un médico o nutricionista. Los valores nutricionales son aproximados. Si tienes una condición de salud, estás embarazada o tomas medicinas, consulta con un profesional antes de cambiar tu alimentación.
```

### 1.2 English

| Field | Limit | Text |
|---|---|---|
| **Name** (both stores) | 30 | `Come Feliz: Calories & Macros` |
| **Subtitle** (App Store) | 30 | `Easy calorie & macro tracker` |
| **Short description** (Google Play), base version | 80 | `Easy calorie and macro tracker with Latin food and a barcode scanner.` |
| **Short description**, only if AI photo already works | 80 | `Easy calorie and macro tracker with Latin food, barcode scanner and AI photos.` |
| **Promotional text** (App Store, optional) | 170 | `Log rice and beans, plantains and your home-cooked favorites in seconds. Come Feliz sets your daily goal and keeps you company, with Marcos Feliz.` |
| **What's new in 1.0** | 4000 | `First release of Come Feliz: log your meals, set your daily goal and follow your consistency.` |

**Long description (base text, for App Store and Google Play):**

```
Come Feliz is a simple way to keep track of your calories and macros while eating the food you love. Created by Marcos Feliz, fitness and transformation coach, with Dominican and Latin food built in.

LOG YOUR FOOD IN SECONDS
• Search over 13,000 foods, offline: 187 home-style foods, including 90 Dominican and Latin dishes (mangú, rice with pigeon peas, stewed beans, sancocho, tostones…), plus generic foods with household portions like cups and tablespoons.
• Scan the barcodes of grocery products (needs internet).
• By voice: dictate what you ate with your keyboard's microphone and check it before saving.
• Copy a meal from another day, save your usual meals, and create your own foods and recipes.
• "What should I eat now?": ideas from the app's food list that fit in the calories you have left today. You choose the portion before logging.

YOUR DAILY GOAL
• Calories and macros worked out from your age, height, weight, activity and the goal you choose.
• High-protein or balanced split: your choice.
• Pounds and feet, or kilograms and centimeters.

YOUR CONSISTENCY
• Your weight with its trend, which smooths out day-to-day changes.
• Streaks of days logged and simple yes-or-no daily habits.
• A summary of your last 7 days.
• Advanced mode, if you want it: weekly review, protein per meal, body measurements and progress photos that stay only on your phone.

EVERYTHING IN ONE PLACE
• Breakfast, lunch, dinner and snacks.
• Water, and reminders to log your meals, if you want them.
• Log your sets and build your own workout routines.
• A card to share your day, if you like.
• Larger text if you need it and dark mode. In Spanish and English.

YOUR DATA STAYS YOURS
Your diary is stored on your phone, not on our servers, and no account is needed. Save a backup or export your diary whenever you want.

Come Feliz does not replace the advice of a doctor or dietitian. Nutrition values are approximate. If you have a health condition, are pregnant or take medication, talk to a professional before changing how you eat.
```

### 1.3 Qué comprobar en el texto base antes de pegarlo

| Línea del texto | Qué hay que confirmar | Fuente |
|---|---|---|
| «más de 13.000 alimentos», «187», «90» | Cifras contadas el 30 de noviembre: 13.552 filas en `generic-foods.db`, 187 alimentos en `foods-latam.ts`, 90 con prefijo `do-` o `la-`. Si cambia la lista, cambiar el texto | `assets/data/generic-foods.db`, `src/data/foods-latam.ts` |
| «sin internet» | La búsqueda de alimentos propios y generales es local; el escáner y «buscar en productos de supermercado» sí usan red (por eso el escáner dice «necesita internet») | `src/lib/genericFoods.ts`, `src/lib/products.ts` |
| «Por voz» | El dictado lo hace el teclado del teléfono; la app no graba audio | `es.ts` `voice.dictationHint` |
| «Anota tus series y arma tus rutinas» | **[VERIFICAR]**: depende de que apruebes la lista propia de ejercicios para la tienda. Si no, **borra esa línea**. No decir «biblioteca», «videos» ni un número de ejercicios | `src/app/(tabs)/training.tsx`, `docs/HANDOFF.md` |
| «Modo Avanzado… fotos de progreso que se quedan solo en tu teléfono» | Las fotos no salen del teléfono salvo que la persona las comparta | `docs/PRIVACIDAD.md` §1; `es.ts` `privacyInfo.stay3` |
| «sin cuenta» | Es cierto: la cuenta vinculada es opcional y solo sirve para recuperar compras | `es.ts` `account.body` |
| «Resumen de tus últimos 7 días» | Progreso enseña las tarjetas de los últimos 7 días; el diario es gratis y sin límite de días (la constante `FREE_HISTORY_DAYS` se borró por no usarse, L3-50) | `src/app/(tabs)/progress.tsx` |
| «Libras y pies, o kilos y centímetros» | Confirmado: el perfil ofrece `imperial` y `metric`, cambia los campos de estatura y muestra el peso en lb o kg | `src/components/ProfileForm.tsx`; `es.ts` `profile.imperial`, `profile.metric` |
| Cierre de salud | Es el texto de la app (`onboarding.disclaimer`) más una frase de prudencia. Una sola vez, sin repetir | `es.ts` `onboarding.disclaimer` |

Quitado a propósito respecto a `docs/TIENDAS.md`: «la forma más fácil», «te ayuda a llegar a ella» (suenan a promesa),
la mención de WhatsApp y de USDA (los nombres de terceros van en la política y en Ajustes → «Fuentes de los datos de
alimentos»), el cronómetro de ayuno (existe en Avanzado, pero lleva aviso de salud propio: sacarlo de la ficha reduce
riesgo de revisión), el semáforo y los suplementos.

### 1.4 Bloque condicional: solo cuando las compras y la foto con IA funcionen

Pegar **después del texto base y antes del cierre de salud** únicamente si, en un teléfono real con una build de prueba
(TestFlight o prueba interna), ya pasaron: comprar Macros Avanzada y el paquete de 30 fotos, «Restaurar compras», y una foto con IA tras
aceptar el permiso (`docs/PAQUETE_TIENDA.md` §7.3). Si no, **no pegarlo**: no se anuncian compras que no funcionan.

**Español**

```
FOTO CON IA
• Toma una foto de tu plato y recibe una estimación de calorías y macros de cada alimento, que tú revisas y corriges. La foto se envía solo con tu permiso. Macros Avanzada incluye 10 fotos, y los paquetes de 30 fotos no vencen.

MACROS AVANZADA, PAGO ÚNICO, SIN MENSUALIDADES
• Sin anuncios, gráficas de 30 y 90 días y comparar semanas.
• 10 fotos con IA incluidas, que no vencen.
La versión gratis incluye anuncios.
```

**English**

```
AI PHOTO
• Take a picture of your plate and get an estimate of calories and macros for each food, which you review and correct. The photo is sent only with your permission. Advanced Macros includes 10 photos, and 30-photo packs never expire.

ADVANCED MACROS, ONE-TIME PURCHASE, NO SUBSCRIPTIONS
• No ads, 30- and 90-day charts and week comparisons.
• 10 AI photos included, they never expire.
The free version includes ads.
```

Los retos y planes con coach **no** van en este bloque mientras `plansStore` siga apagado; cuando se enciendan, Claude
redacta su párrafo (sin «garantizado» y con Marcos Feliz y Génesis Vargas como coaches, nunca médicos).

Si se pega, hay que usar la descripción corta «con foto con IA» de las tablas de arriba y volver a contar la descripción
larga con este bloque (**[VERIFICAR]**; límite 4000).

Mientras las compras no estén configuradas, la app muestra tal cual: «No disponible en esta versión»
(`premium.status.unavailable`) en Planes, y «Vista previa · contenido de ejemplo» / «Compra no disponible» en Retos y
planes (`plans.previewBadge`, `coachS2.buyOff`). **No se debe enviar a revisión una versión con esos rótulos
visibles si el texto de la tienda habla de planes de pago.** Apple y Google comparan la ficha con lo que ven.

---

## 2. Palabras clave y categoría

### 2.1 Palabras clave de App Store (100 caracteres, sin espacios tras las comas)

| Idioma | Palabras clave | Caracteres |
|---|---|---|
| Español | `contador,proteina,nutricion,dominicana,diario,comidas,agua,escaner,habitos,alimentos,recetas` | 92 |
| English | `counter,protein,nutrition,dominican,diary,meals,water,scanner,habits,foods,recipes,portions,latin` | 97 |

Criterio: no se repiten palabras que ya están en el nombre o el subtítulo («calorías», «macros», «comida», «RD»), porque
Apple ya las indexa. Sin tildes. No se usan «bajar de peso», «dieta», «adelgazar» ni nombres de marcas
(`docs/TIENDAS_PREPARACION.md` §5). Google Play no tiene campo de palabras clave: indexa el nombre y las descripciones.

### 2.2 Categoría propuesta

| Tienda | Principal | Secundaria (opcional) | Nota |
|---|---|---|---|
| App Store | **Salud y forma física** | Alimentos y bebidas | Igual que `docs/PUBLICAR.md` paso 11 y `docs/TIENDAS.md`. **[VERIFICAR]** que la secundaria convenga |
| Google Play | **Salud y bienestar** (*Health & Fitness*) | — | Tipo: **App**. Precio: **Gratis** (con compras dentro de la app y anuncios) |

---

## 3. Privacidad

**Cómo leer esta sección.** Describe la **versión 1.0 de tienda** (chat, mensajes del coach y compra de planes
apagados). Cada afirmación cita su archivo. Si el único apoyo es un documento (no el código), lo dice y lleva
**[VERIFICAR]**. Las respuestas a las dos tiendas **las firma el dueño**; este cuadro es un borrador.
El detalle completo de cada dato está en `docs/PRIVACIDAD.md` (fechado el 3 de octubre de 2026: **[VERIFICAR]** que
siga al día; el código manda).

### 3.1 Lo que NO sale del teléfono

| Dato | Dónde queda | Fuente |
|---|---|---|
| Diario, recetas, alimentos propios, agua, peso, perfil, metas, medidas, hábitos, ayunos, rutinas | SQLite local | `docs/PRIVACIDAD.md` §1; `es.ts` `privacyInfo.stay1` y `stay2` |
| Fotos de progreso y fotos «para anotar después» | Carpeta privada de la app; no salen salvo que la persona comparta una (o pida analizarla con IA) | `es.ts` `privacyInfo.stay3` y `stay5` |
| Clave del dispositivo (Ed25519) | Llavero o Keystore, solo este teléfono, fuera de las copias | `src/lib/identity.ts`; `docs/PRIVACIDAD.md` §1 |
| Recordatorios | Notificaciones **locales**; la app mira el diario en el teléfono para no avisar de más | `src/lib/notifications.ts` (`scheduleNotificationAsync`); `es.ts` `privacyInfo.stay4` |
| Texto de «Registrar por voz» | Solo en memoria; se interpreta en el teléfono | `es.ts` `voice.dictationHint` |

Google Play no pide declarar los datos que solo se procesan en el dispositivo. **[VERIFICAR]** en la guía vigente de
Play Console. La copia de seguridad del propio teléfono (iCloud no incluye el diario ni las fotos; Google sí incluye el
diario, cifrado, con bloqueo de pantalla) la hacen Apple y Google, no nosotros: `plugins/withBackupRules.js`,
`docs/PRIVACIDAD.md` (portada). **[VERIFICAR]** con la guía de Google que no se declara como dato recogido
(`docs/TIENDAS.md`, sección Privacidad).

### 3.2 Lo que sale del teléfono en la versión 1.0

| # | Dato | ¿Sale? | ¿A quién? | ¿Para qué? | ¿Se comparte con un tercero? | ¿Opcional? | Fuente |
|---|---|---|---|---|---|---|---|
| 1 | **Foto de la comida** (solo si la persona pide el análisis y acepta el permiso) | Sí | Nuestro servidor (Cloudflare Worker) y desde allí **Anthropic (Claude)**; a Anthropic llega solo la foto, sin nombre ni diario | Estimar alimentos y nutrientes | **Sí**, con Anthropic | Sí: sin permiso no se envía nada | Permiso: `src/lib/aiConsent.ts` (versión 3, se vuelve a pedir si cambia el texto o el proveedor), `src/config.ts` (`AI_PROVIDER`), `es.ts` `photo.consent.body`. Envío: `src/lib/api.ts` `analyzePhoto`. El servidor no guarda la imagen: `docs/PRIVACIDAD.md` §2 y el comentario de `server/src/routes/analyze.ts` («never the image» en los registros); **[VERIFICAR]** en el servidor desplegado. Función disponible solo con plan Plus/Coach |
| 2 | **Resultado del análisis** (alimentos, gramos, calorías, modelo, tokens) | Sí, se guarda | Nuestro servidor | Evitar cobro doble y repetir la respuesta | No | Sí | `docs/PRIVACIDAD.md` §2 (`ai_requests`); `server/src/lib/usage.ts` `RETENTION.aiRequestDays: 2` |
| 3 | **Reporte de un resultado de IA** (motivo, comentario, lo que mostró la app; nunca la foto) | Sí, solo si la persona lo envía | Nuestro servidor | Revisar y mejorar la función | No | Sí | `src/lib/api.ts` (`/v1/ai/report`); `es.ts` `photo.report.privacy`; `server/src/lib/usage.ts` `RETENTION.aiReportDays: 180` |
| 4 | **ID anónimo de compras** (`cf_…`, huella de la clave pública del teléfono) | Sí | Nuestro servidor y **RevenueCat** | Sesiones, límites diarios, créditos y restaurar compras | **Sí**, con RevenueCat | No (se crea al iniciar la app si hay claves de RevenueCat) | `src/lib/identity.ts` (`appUserIdFor`); `src/lib/purchases.ts` (`Purchases.configure` con ese ID); `docs/PRIVACIDAD.md` §2 y §3 |
| 5 | **Historial de compras** | Sí | RevenueCat, Apple/Google (cobran) y nuestro servidor | Gestionar y restaurar compras; contar las fotos | **Sí**, con RevenueCat | No para quien compre | `src/lib/purchases.ts`; `docs/PRIVACIDAD.md` §3. Solo si hay claves y productos configurados |
| 6 | **Cuenta vinculada** (ID opaco de Apple o Google, hash de la clave de cada teléfono, fechas); sin correo ni nombre | Sí, si la persona la crea | Nuestro servidor | Recuperar compras en otro teléfono | No (Apple/Google solo emiten el comprobante) | **Sí**, opcional | `src/lib/account.ts`, `src/lib/api.ts` (`/v1/account/*`), `es.ts` `account.body`; se borra en Ajustes → «Eliminar cuenta vinculada» (`account.delete`) y en `/delete-account` |
| 7 | **Anuncios** (plan gratis): ID de publicidad, datos del dispositivo, interacción con anuncios, diagnóstico y ubicación aproximada deducida de la IP | Sí | **Google AdMob** | Publicidad y medición | **Sí**, con Google | No (solo se evitan comprando un plan) | `src/lib/ads.ts`; `app.config.ts` (plugin `react-native-google-mobile-ads`, `NSPrivacyTracking: true`, ATT con `expo-tracking-transparency`); `es.ts` `privacyInfo.leave3`; `docs/PRIVACIDAD.md` §3. Sin IDs de bloque, la build de tienda no pide banner, pero el SDK va dentro: **declarar igual**. **[VERIFICAR]** con las guías de AdMob y el informe de privacidad de Xcode |
| 8 | **Código de barras escaneado** | Sí | Nuestro servidor (sin sesión ni IDs); si no tiene el producto, **Open Food Facts** | Buscar el producto | Open Food Facts recibe el código y la IP | Sí | `src/lib/products.ts` (`/v1/products/:code`), `src/lib/openfoodfacts.ts`; `es.ts` `privacyInfo.leave7` |
| 9 | **Texto de «buscar en productos de supermercado»** | Sí, solo al tocar esa búsqueda | Open Food Facts | Buscar productos | Sí, con Open Food Facts | Sí | `src/lib/openfoodfacts.ts`; `es.ts` `add.searchOnline`, `privacyInfo.leave7` |
| 10 | **Contenido del reto publicado** (consulta sin datos personales) | Sí | Nuestro servidor | Descargar el texto vigente de la guía de «Retos y planes» | No | No (solo al abrir esa pantalla) | `src/lib/guideTemplateRuntime.ts` (`GET /v1/content/guide-template`) |
| 11 | **IP y registros técnicos** | Sí | Cloudflare | Operar y evitar abusos | Sí, con Cloudflare (proveedor de alojamiento) | No | `docs/PRIVACIDAD.md` §2 (contadores por IP, registros de Cloudflare) |
| 12 | **Resumen para Marcos por WhatsApp** | Solo si la persona lo envía; la app solo abre WhatsApp con el texto ya revisado | WhatsApp (cuenta de la persona) | Seguimiento de coaching | Lo envía la persona, no la app | Sí | `src/app/coach-send.tsx`; `es.ts` `coachSend.leaveText`. Requiere Coach o un código |
| 13 | **Tarjeta para compartir** | Solo si la persona toca «Compartir» | La red que ella elija | Publicar | Lo decide la persona | Sí | `es.ts` `share.privacy` |

**Permisos de la build** (`app.config.ts`, `docs/TIENDAS_PREPARACION.md` §1): cámara (escáner y fotos de comida), fotos
(elegir una foto; guardar la tarjeta en iPhone), rastreo de anuncios (iPhone), notificaciones locales, vibración, `AD_ID`
y `BILLING` en Android. El **micrófono no entra** en la build de tienda (`RECORD_AUDIO` bloqueado salvo `COME_FELIZ_CHAT=1`).
No hay ubicación, contactos, Salud (HealthKit) ni Face ID. **[VERIFICAR]** en el manifiesto de la primera build
(Bundle Explorer de Play Console).

**No hay SDK propios de analítica ni reporte de fallos** (ni Firebase, ni Sentry, ni Crashlytics) en `package.json`,
confirmado el 1 de diciembre. Falta comprobar el tráfico real de la build firmada en un teléfono.

### 3.3 Hoy está apagado: declarar cuando se encienda

Estos datos **no se recogen en la 1.0**, porque la función está apagada (`src/config.ts`: `chat`, `coachMessages`,
`plansStore` en `false`). Se declaran **el día que se encienda cada función**, con versión nueva de la app:

| Función | Dato nuevo | Fuente |
|---|---|---|
| Chat con Marcos | Mensajes de texto y PDF, cifrados de extremo a extremo (el servidor no los puede leer). Cuenta vinculada obligatoria | `src/app/chat.tsx`, `src/lib/e2e.ts`; `docs/PRIVACIDAD.md` §2 (retención: 12 meses texto, 90 días audio y PDF; **[VERIFICAR] con el abogado**) |
| Chat: notas de voz | Audio cifrado de extremo a extremo; añade permiso de micrófono (`COME_FELIZ_CHAT=1`) | `app.config.ts`; `docs/PRIVACIDAD.md` §4 |
| Formulario de salud del plan personalizado | Respuestas sobre objetivo, experiencia, lesiones, etc., cifradas para Marcos | `docs/PRIVACIDAD.md` §2 (`plan_intakes`). **Datos de salud**: revisar con el abogado antes |
| Mensajes del coach como notificación | Token de notificaciones de Expo, ID de compras, idioma | `src/lib/coachMessages.ts` (`setCoachPush`); `docs/PRIVACIDAD.md` §2 y §3 |
| Compra de retos y planes | Servicios comprados y su estado en el servidor; `comefeliz_reto_*`, `comefeliz_plan_*` | `src/config.ts` `PLAN_STORE_PRODUCTS`; `docs/PAQUETE_TIENDA.md` §1.2 |
| Export compliance de Apple | Con el chat encendido, `ITSAppUsesNonExemptEncryption` probablemente deja de ser `false` (cifrado propio con `@noble`) | `docs/TIENDAS_PREPARACION.md` §2 punto 1; `src/lib/e2e.ts` |

### 3.4 Google Play: «Seguridad de los datos» (borrador)

Preguntas generales:

| Pregunta | Respuesta propuesta | Fuente |
|---|---|---|
| ¿La app recoge o comparte datos de usuario? | **Sí** | filas 1 a 11 de §3.2 |
| ¿Cifrado en tránsito? | **Sí** (todo por HTTPS) | `eas.json` (`https://come-feliz-server…`), `src/config.ts` |
| ¿Se puede pedir que se borren los datos? | **Sí**: datos locales al desinstalar; «Eliminar cuenta vinculada» en la app; los registros del servidor, por correo | `es.ts` `account.delete`; `docs/TIENDAS.md` (Seguridad de los datos) |
| Enlace para borrar la cuenta | `https://come-feliz-server.marcosfeliz.workers.dev/delete-account` (valor actual: Marcos confirma) | `docs/TIENDAS.md`, `docs/PAQUETE_TIENDA.md` §3.6. **[VERIFICAR]** que Play Console lo acepte |
| ¿Cumple la política de «Familias»? | No aplica: público objetivo 18+ | `src/lib/validate.ts` `MIN_AGE = 18` |

Tipos de datos (cada fila es una casilla de la consola):

| Categoría → tipo | ¿Recogido? | ¿Compartido? | ¿Opcional? | Propósito | Fuente / nota |
|---|---|---|---|---|---|
| Fotos y videos → **Fotos** | Sí | **Sí** (Anthropic) | Sí | Funcionalidad de la app | Fila 1. **No marcar «procesado de forma efímera»**: la retención de Anthropic no está verificada (`docs/PAQUETE_TIENDA.md` §9 punto 9) |
| Salud y estado físico → **Información de salud** o **Estado físico** (resultado nutricional del análisis) | Sí | No | Sí | Funcionalidad de la app | Fila 2. **[VERIFICAR]** cuál de las dos categorías corresponde a «calorías y macros estimados» |
| Información financiera → **Historial de compras** | Sí | **Sí** (RevenueCat) | No | Funcionalidad de la app | Fila 5 |
| Identificadores → **ID de dispositivo u otros** | Sí | **Sí** (AdMob, RevenueCat) | No | Publicidad, funcionalidad de la app | Filas 4 y 7. ID de publicidad: la app declara `AD_ID` |
| Información personal → **ID de usuario** (cuenta vinculada) | Sí | No | **Sí** | Funcionalidad de la app, gestión de la cuenta | Fila 6 |
| Ubicación → **Ubicación aproximada** | Sí | **Sí** (AdMob) | No | Publicidad, analítica | Fila 7. **[VERIFICAR]** con la guía de AdMob |
| Actividad en la app → **Interacciones** | Sí | **Sí** (AdMob) | No | Publicidad, analítica | Fila 7 |
| Actividad en la app → **Otro contenido generado por el usuario** (reporte de IA) | Sí | No | Sí | Funcionalidad de la app | Fila 3. **[VERIFICAR]** la categoría |
| Información y rendimiento de la app → **Diagnóstico** | Sí | **Sí** (AdMob) | No | Analítica | Fila 7 |
| Mensajes y audio | **No en la 1.0** | — | — | — | §3.3: se declaran al encender el chat |

Otras declaraciones de Play Console (**[VERIFICAR]** que aparezcan así): **Anuncios: sí**; **ID de publicidad: sí**,
uso «Publicidad o marketing»; **Apps de salud**: marcar nutrición y control de peso, **no** usa Health Connect ni datos
médicos, **no** es un dispositivo médico; **Público objetivo: 18 años o más**; **Cuenta de acceso para el revisor:** no hace
falta cuenta (notas en `docs/TIENDAS.md`); **Prueba cerrada:** 12 personas durante 14 días para cuentas personales nuevas
(**[VERIFICAR]** que la regla siga vigente).

### 3.5 App Store: «Privacidad de la app» (borrador)

URL de la política: `https://come-feliz-server.marcosfeliz.workers.dev/privacy` (valor actual, §6).
**¿Rastreo?** En App Store Connect se responde **Sí** para los datos de AdMob, porque la app pide permiso ATT y
`app.config.ts` declara `NSPrivacyTracking: true` (`docs/TIENDAS_PREPARACION.md` §1).

| Tipo de dato de Apple | ¿Se recoge? | ¿Vinculado a la persona? | ¿Rastreo? | Uso | Fuente |
|---|---|---|---|---|---|
| Identificadores → **ID de usuario** (ID anónimo de compras; y el ID opaco de la cuenta vinculada) | Sí | **Sí** | No | Funcionalidad de la app | Filas 4 y 6 |
| Identificadores → **ID del dispositivo** (ID de publicidad, solo plan gratis) | Sí | No | **Sí** | Publicidad de terceros | Fila 7. **[VERIFICAR]** con la guía de AdMob |
| Compras → **Historial de compras** | Sí | **Sí** | No | Funcionalidad de la app | Fila 5 |
| Fotos o videos → **Fotos** (foto con IA) | Sí | **Sí** (llega con la sesión) | No | Funcionalidad de la app | Fila 1 |
| Salud y forma física → **Salud** o **Forma física** (resultado nutricional) | Sí | **Sí** | No | Funcionalidad de la app | Fila 2. **[VERIFICAR]** el tipo |
| Contenido del usuario → **Otro contenido del usuario** (reporte de IA) | Sí | **Sí** | No | Funcionalidad de la app | Fila 3 |
| Datos de uso → **Interacción con el producto** / **Datos de publicidad** | Sí | No | **Sí** | Publicidad de terceros, analítica | Fila 7 |
| Ubicación → **Ubicación aproximada** | Sí | No | **Sí** | Publicidad de terceros | Fila 7. **[VERIFICAR]** |
| Diagnóstico → **Datos de rendimiento** / **Fallos** | Sí | No | No | Analítica | Fila 7 |
| Contenido del usuario → **Audio** | **No en la 1.0** | — | — | — | §3.3 |

Notas: no se declara correo ni nombre (la app no los pide; `docs/TIENDAS.md`, Privacidad). El peso, el diario y las medidas
**no** se declaran porque no salen del teléfono. Con la primera build de iPhone, generar el **informe de privacidad de
Xcode** y compararlo con esta tabla (`docs/TIENDAS_PREPARACION.md` §2 punto 5).

---

## 4. Clasificación por edades (respuestas del cuestionario)

Edad mínima de la app: **18 años**. La app lo pide con una casilla «Tengo 18 años o más» y valida el año de nacimiento
(`src/lib/validate.ts` `MIN_AGE`, `src/components/ProfileForm.tsx`, `es.ts` `profile.adultConfirm`). Eso es una
**confirmación propia**, no una verificación de edad: **[VERIFICAR]** cómo responder a «verificación de edad» en Apple.

Los cuestionarios de Apple y de Google cambian de forma y de nombres con frecuencia: las preguntas de abajo son las
categorías habituales y **todas las respuestas llevan [VERIFICAR] contra el formulario vigente**.

| Tema (Apple / IARC en Google) | Respuesta propuesta | Por qué (código) |
|---|---|---|
| Violencia (caricaturesca, realista, gráfica) | **Ninguna** | No hay violencia en la app |
| Contenido sexual o desnudez | **Ninguno** | Fotos de comida y objetos en `assets/`; **[VERIFICAR]** que ninguna imagen de entrenamiento muestre desnudez |
| Lenguaje soez o humor grosero | **Ninguno** | `src/i18n/es.ts` |
| Terror o temas de miedo | **Ninguno** | — |
| Temas maduros o sugerentes | **Ninguno** | — |
| Alcohol, tabaco o drogas | **Ninguno / mención ocasional** | La base de alimentos general (USDA) incluye bebidas alcohólicas como entradas de valores nutricionales (90 filas con «beer» o «wine» en `generic-foods.db`). No se promueven. **[VERIFICAR]** cómo responder |
| Juegos de azar, simulados o reales; concursos; cajas de botín | **Ninguno** | No hay |
| **Temas médicos o de salud** (información médica o de tratamiento) | **No** | La app no da diagnóstico ni tratamiento; `onboarding.disclaimer` |
| **Temas de bienestar** (nutrición, peso, ayuno) | **Sí** | Calorías, macros, peso y un cronómetro de ayuno con aviso (`es.ts` `fasting.notice`) |
| Contenido generado por usuarios | **No** | La app no muestra contenido de otras personas (`docs/TIENDAS.md`, motivo 10) |
| Mensajería o chat entre personas | **No en la 1.0** (chat apagado). **Sí cuando se encienda** (1 a 1 con el coach) | `src/config.ts` `FEATURES.chat` |
| Publicidad | **Sí** (plan gratis) | `src/lib/ads.ts` |
| Acceso web sin restricción | **No** (la app no contiene navegador general: abre destinos concretos —páginas legales, WhatsApp y fuentes identificadas— en la aplicación externa) | `src/lib/links.ts`; `src/app/coach-send.tsx` |
| Compras dentro de la app | **Sí** (solo cuando estén configuradas) | `src/config.ts` `REVENUECAT` |
| Comparte la ubicación | **No** | No hay permiso de ubicación |
| Controles parentales | **No** | — |

**Resultado esperado:** categoría baja (4+ en Apple, «Para todos» o similar en IARC), posiblemente subida por los temas de
bienestar o la publicidad. **[VERIFICAR]** la etiqueta final. Aunque salga una etiqueta baja, el **público objetivo
declarado es 18+** (Google) y la app lo pide al crear el perfil.

---

## 5. Capturas: 6 por plataforma

Reglas (`docs/TIENDAS.md`, «Lista para las capturas»): hacerlas **con la build que se envía**, en teléfono real, con
datos de ejemplo y sin nombres de clientes; **sin precios** (los pone la tienda); sin foto con IA, sin Coach, sin
«Retos y planes» ni la pestaña Planes mientras digan «Vista previa» o «Compra no disponible». Las hace la PC con la
build `.storetest` y las enmarca ChatGPT con la plantilla E2 (`docs/PEDIDO_CHATGPT_PAQUETE_UNICO.md`).

> Nota: `docs/TIENDAS.md` (motivo 8) todavía dice que «Retos y planes» no está en la versión de tienda. Está desactualizado
> desde el 29 de noviembre: `plansPreview` está encendida en todas las builds (`src/config.ts`).

Medidas (`docs/TIENDAS.md`, «Capturas de pantalla»): App Store, iPhone 6,9": **1320 × 2868** (PNG o JPEG sin
transparencia); Google Play: **1080 × 1920**, 2 a 8 capturas. **[VERIFICAR]** en las consolas.

**Titulares.** Corto, sin promesas, sin cifras de resultado. El pedido E2 **no fija** un alto ni un máximo de caracteres para
el titular, así que se propone **un máximo de 28 caracteres, en una o dos líneas**. **[VERIFICAR]** contra la ficha de
medidas del hueco que entregue ChatGPT en E2 antes de maquetar.

| # | Pantalla real de la app | Titular ES (caracteres) | Headline EN (chars) | Nota |
|---|---|---|---|---|
| 1 | **Hoy** (pestaña Macros): anillo de calorías, barras de macros, comidas del día | «Tu día de un vistazo» (20) | "Your day at a glance" (20) | Datos de ejemplo. Sin banner de anuncios en la captura |
| 2 | **Registrar → Buscar alimento**, con «mangú» escrito y los resultados de «Comida típica y básicos» | «Busca mangú, moro, sancocho» (27) | "Find Latin home cooking" (23) | `es.ts` `add.localResults` |
| 3 | **Registrar por voz**, con el texto de ejemplo ya interpretado («Esto entendimos») | «Anota con tu voz» (16) | "Log with your voice" (19) | `es.ts` `voice.resultsTitle`. No mostrar el teclado con marcas |
| 4 | **Ficha de un alimento** (`/food`) con sus opciones de porción y «Mi porción» para guardar una medida casera | «Porciones de casa» (17) | "Household portions" (18) | Confirmado en `src/app/food.tsx` y `es.ts` `portions`, `food` |
| 5 | **Progreso**: peso con tendencia y racha | «Cada paso cuenta» (16) | "Every step counts" (17) | «Cada paso cuenta» es el subtítulo de la propia app (`editorial.progressSubtitle`) |
| 6 | **Qué sale de tu teléfono** (Ajustes → «Qué sale de tu teléfono») | «Tu diario es tuyo» (17) | "Your diary stays yours" (22) | `es.ts` `privacyInfo.title`; es la pantalla de §3.1 |

Las mismas 6 pantallas sirven para App Store y Google Play; cambia solo el tamaño y la plantilla.

**Cuando funcionen las compras y la foto con IA** (§1.4) se puede cambiar la captura 4 o 6 por: **Foto con IA** (titular
sugerido «Estima y tú corriges»; el texto de la captura debe decir qué la desbloquea: «Con Macros Avanzada o un paquete de fotos», `docs/TIENDAS.md` motivo 12).

**Gráfico destacado de Google Play (E1, 1024 × 500):** solo foto de comida y el logo C, sin promesas ni sellos médicos
(`docs/PEDIDO_CHATGPT_PAQUETE_UNICO.md`, E1).

---

## 6. Lo que falta y solo puede dar Marcos

Sin claves en este documento: las pegas tú en las pantallas de cada servicio (`docs/PAQUETE_TIENDA.md` §6).

### 6.1 Lo que de verdad no existe todavía

| # | Qué falta | Quién | Dónde sigue |
|---|---|---|---|
| 1 | **Cuenta de Apple Developer** pagada (US$99 al año) y contrato de «Apps de pago» con datos de pago e impuestos | Marcos | `docs/PUBLICAR.md`; `docs/PAQUETE_TIENDA.md` §2 |
| 2 | **Cuenta de Google Play Console**: terminar las tres verificaciones (identidad, teléfono Android real, tu número) | Marcos | `docs/PASOS_DEL_DUENO.md` 1.2; `docs/PAQUETE_TIENDA.md` §3 |
| 3 | **12 probadores durante 14 días seguidos** (cuenta personal nueva de Google) **[VERIFICAR]** que la regla siga | Marcos | `docs/PAQUETE_TIENDA.md` §3.6 |
| 4 | **Cuentas de RevenueCat, AdMob y Anthropic**, sus claves en EAS y en el servidor | Marcos | `docs/PAQUETE_TIENDA.md` §4 a §6 |
| 5 | **Precios finales** de los productos publicados (la tabla de §6.4 da los de referencia) | Marcos | `docs/PAQUETE_TIENDA.md` §1.1 |
| 6 | **Decisión: «Biblioteca propia» para tienda** y qué línea de Entrenar se anuncia | Marcos | `docs/HANDOFF.md` («Esperando a Marcos») |
| 7 | **Aprobar estos textos y las capturas** | Marcos | este documento |
| 8 | **Nombre del vendedor**: decidido (7 dic 2026), **Marcos Feliz**, a nombre personal. Falta, si se vende en la Unión Europea, si se vende en la Unión Europea, la **declaración de comerciante** que piden las dos tiendas **[VERIFICAR]** | Marcos | — |
| 9 | **Informe del abogado** sobre devoluciones, retención de datos y datos de salud (necesario antes de encender chat y planes, no para la 1.0 base) | Marcos | `docs/PASOS_DEL_DUENO.md` 6.1 |

### 6.2 Valores que ya existen en el código: confirma que son los que quieres mostrar al público

| Campo de la tienda | Valor actual | Fuente | Por qué confirmarlo |
|---|---|---|---|
| **URL de la política de privacidad** | `https://come-feliz-server.marcosfeliz.workers.dev/privacy` (inglés: `?lang=en`) | `src/config.ts` `LEGAL_URLS`; `docs/TIENDAS.md` | Es un dominio de `workers.dev`, no uno propio. Las tiendas lo aceptan, pero decide si prefieres uno tuyo. La política debe estar al día con §3 antes de enviar |
| **Términos de uso** | `…/terms` | `src/config.ts` | Igual |
| **URL de soporte** | `…/support` | `src/config.ts` | Igual |
| **Correo de soporte y contacto** | `marcos.feliz@gmail.com` | `src/config.ts` `BRAND.contactEmail` | Es un Gmail personal: se vería en la ficha pública |
| **WhatsApp** | +1 829 610 1655 | `src/config.ts` `BRAND.whatsappNumber` | Solo para hablar con el coach; no ponerlo como soporte de pago |
| **Precios** | Los de referencia de §6.4 (por ejemplo Macros Avanzada US$19,99 y 30 fotos US$4,99) | `src/lib/plans.ts` `REFERENCE_PRICES_USD`; `docs/PAQUETE_TIENDA.md` §1.1 | Los pone la tienda al crear los productos; no van en capturas ni en la descripción |
| **Países** | Todos menos Argentina | `docs/PAQUETE_TIENDA.md` §2.2 | Decisión del 5 de octubre de 2026 |
| **Identificadores** | `com.marcosfeliz.comefeliz` (iPhone y Android); SKU `comefeliz` | `app.config.ts`; `docs/PAQUETE_TIENDA.md` §2.1 | No se pueden cambiar después de publicar |

### 6.3 Antes de enviar a revisión (lo comprueba Claude cuando tú lo ordenes)

`npm run verify:store` y revisar a mano el AAB/IPA firmado (`docs/PAQUETE_TIENDA.md`, «Comprobación del paquete de
tienda»); que el entorno `production` de EAS no tenga `EXPO_PUBLIC_PLANS_PREVIEW`, `COME_FELIZ_CHAT`, `APP_VARIANT` ni
`EXPO_PUBLIC_INCLUDE_REPDB`; las notas para el revisor de `docs/TIENDAS.md` (hay que **actualizarlas**: hoy Retos y planes
sale como vista previa, y los textos de compra dependen de que RevenueCat esté configurado).

---


### 6.4 Productos del catálogo (desde `src/lib/serviceCatalog.ts`)

La misma lista que `docs/PAQUETE_TIENDA.md` §1.1, con su tipo; allí está por qué cada tipo y los pasos. Un ID creado en
una tienda **no se puede reutilizar**: solo se crean estos, y los no publicados esperan. Los retirados (`comefeliz_basic`,
`comefeliz_plus`, `comefeliz_coach`, `comefeliz_coach_1m`, `comefeliz_plan_16`, `comefeliz_plan_gluteos_16`,
`comefeliz_fotos_100`) **no se crean nunca** ni se nombran en la ficha.

<!-- catalogo:inicio (generado de src/lib/serviceCatalog.ts; no editar a mano sin cambiar el catálogo) -->
| ID en la tienda | Qué es | Tipo de producto | Tipo en Apple | Tipo en Google | Publicado | Precio de referencia (US$) |
|---|---|---|---|---|---|---|
| `comefeliz_macros_avanzada` | Macros Avanzada | herramienta | No consumible | Producto único (no consumible) | sí | 19.99 |
| `comefeliz_rutina_avanzada` | Rutina Avanzada | herramienta | No consumible | Producto único (no consumible) | no | 14.99 |
| `comefeliz_completa` | Versión completa | herramienta | No consumible | Producto único (no consumible) | no | 29.99 |
| `comefeliz_fotos_30` | 30 fotos con IA | fotos | Consumible | Producto único, consumible en RevenueCat | sí | 4.99 |
| `comefeliz_reto_secado` | Reto Secado, 28 días | reto | Suscripción no renovable | Producto único, consumible en RevenueCat | sí | 30 |
| `comefeliz_reto_aumento` | Reto Aumento, 28 días | reto | Suscripción no renovable | Producto único, consumible en RevenueCat | sí | 30 |
| `comefeliz_plan_4` | Plan completo, 1 mes | plan | Suscripción no renovable | Producto único, consumible en RevenueCat | sí | 150 |
| `comefeliz_plan_8` | Plan completo, 2 meses | plan | Suscripción no renovable | Producto único, consumible en RevenueCat | sí | 285 |
| `comefeliz_plan_12` | Plan completo, 3 meses | plan | Suscripción no renovable | Producto único, consumible en RevenueCat | sí | 330 |
| `comefeliz_plan_gluteos_4` | Plan Glúteos, 1 mes | plan | Suscripción no renovable | Producto único, consumible en RevenueCat | sí | 128 |
| `comefeliz_plan_gluteos_8` | Plan Glúteos, 2 meses | plan | Suscripción no renovable | Producto único, consumible en RevenueCat | sí | 242 |
| `comefeliz_plan_gluteos_12` | Plan Glúteos, 3 meses | plan | Suscripción no renovable | Producto único, consumible en RevenueCat | sí | 280 |
| `comefeliz_rutina_4` | Solo rutina, 1 mes | plan | Suscripción no renovable | Producto único, consumible en RevenueCat | sí | 70 |
| `comefeliz_dieta_4` | Solo dieta, 1 mes | plan | Suscripción no renovable | Producto único, consumible en RevenueCat | sí | 70 |
<!-- catalogo:fin -->

«Publicado» = se ofrece en la app. Los retos y planes están publicados en el catálogo, pero la compra sigue apagada en la
versión de tienda (`FEATURES.plansStore`): la ficha no los anuncia hasta que se encienda.

## 7. Conteo de caracteres (calculado con un script, en Python, el 30 de noviembre de 2026)

| Campo | Límite | Español | Inglés |
|---|---|---|---|
| Nombre | 30 | 29 | 29 |
| Subtítulo App Store | 30 | 29 | 28 |
| Descripción corta Google Play (versión base) | 80 | 75 | 69 |
| Descripción corta Google Play (con foto con IA) | 80 | 73 | 78 |
| Texto promocional App Store | 170 | 131 | 146 |
| Palabras clave App Store | 100 | 92 | 97 |
| Novedades 1.0 | 4000 | 95 | 93 |
| Descripción larga (texto base) | 4000 | 2121 | 2036 |
| Descripción larga con el bloque condicional | 4000 | 2591 | 2483 |
| Titulares de capturas (el más largo) | 28 | 27 | 23 |

Todos los campos están dentro de su límite. Se cuenta cada carácter como 1 (tildes, «¿» y viñetas incluidos), que es como
cuentan las dos tiendas **[VERIFICAR]** en la consola al pegar.

---

## 8. Diferencias con los documentos anteriores

| Documento | Qué cambia aquí |
|---|---|
| `docs/TIENDAS.md` (3 de octubre) | Se quitó del texto base «foto con IA», los planes de pago único y el mes de Coach: pasan al bloque condicional. Se quitó «Tu meta, calculada para ti» y «te ayuda a llegar a ella». La descripción corta ya no menciona foto con IA salvo en su variante. Las 6 capturas cambian de lista. El motivo 8 está desactualizado respecto a `plansPreview` |
| `docs/TIENDAS_PREPARACION.md` §5 (26 de noviembre) | Mismo nombre, subtítulo y descripción corta; palabras clave nuevas sin repetir el nombre; texto base sin planes ni foto con IA; se añade la línea de Entrenar (pendiente de tu decisión) |
| `docs/PRIVACIDAD.md` (3 de octubre) | Se usa como mapa, pero esta sección se contrastó con el código (fechas y retenciones: `server/src/lib/usage.ts`). Se añadió Open Food Facts, WhatsApp, la consulta del contenido del reto y AdMob a la tabla de «sale del teléfono». Chat, audio y notificaciones del coach pasan a «declarar al encender» |

**Límites de esta verificación:** no se compiló nada; no se corrió `verify:store`; no se vio el tráfico de red ni el
manifiesto final; las guías de Apple, Google, AdMob y RevenueCat y los cuestionarios de edades se citan de memoria de los
documentos del proyecto, no se consultaron en línea; el comportamiento del servidor desplegado (retenciones, que la foto
no se guarde) se leyó en el código del repositorio, no en producción.
