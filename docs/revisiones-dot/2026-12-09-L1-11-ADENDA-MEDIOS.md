# Dictámenes de Claude sobre entregas pendientes de Dot · 9 dic 2026

**Código de referencia:** `wt/cand11` (HEAD `ed4378eb`), solo lectura. Todas las referencias `archivo:línea` son de ese árbol, salvo que se indique otra cosa.
**Antecedentes que no se contradicen sin decirlo:** la revisión `docs/revisiones-dot/2026-12-08-LOTE3-Y-PRIVACIDAD.md` (rama de Claude, sobre cand18) dio **CORREGIR** a L1-11 y a la adenda. La sala (líneas 4139-4148) **aprobó** las tres claves y la retoma del dulce. Desde entonces Dot **no ha corregido** L1-11 ni la adenda: `git log 20685dca..a15f722b -- docs/entregas-dot` solo trae punto 195, tríceps, DeepSeek y L3-09.
En cada punto indico si **se mantiene**, si **ya está resuelto en código** o si **rectifico**.

## Resumen de veredictos

| # | Entrega | Veredicto |
|---|---|---|
| 1 | L1-11 privacidad, anuncios y edad | **APROBADO CON CAMBIOS** (un solo veredicto para L1-11), como borrador de trabajo. **No apto para consolas.** Se emite sobre la punta `20685dca`; `50b94bd9` no se usa porque es anterior a DM-08 A. |
| 2a | Lote 3 · INDICE | **APROBADO** (L3-15, L3-20 y L3-24 ya están en la app). Dos notas menores. |
| 2b | Adenda 19b/20/64 | **APROBADO CON CAMBIOS.** Se mantienen tres correcciones. Hay cinco textos útiles que `legal.ts` aún no tiene. |
| 3a | Retoma del dulce de leche cortada | **APROBADO CON CAMBIOS.** Rectifico la aprobación sin condiciones: hace falta ajustar el color, sin créditos, y que Marcos lo vea. |
| 3b | Claves del paso lateral (inicio y fin) | **APROBADO CON CAMBIOS** como claves de video: valen solo si el video sigue siendo vertical. Para el 16:9 de la app hacen falta claves nuevas o ampliadas. **RECHAZADO** como sustituto de las fotos de la app (fondo oscuro, pies juntos en el inicio). Rectifico en parte la sala (línea 4143). |
| 3c | Clave de enlace «levantarse del piso» | **APROBADO CON CAMBIOS** como referencia. Antes hay que alinear la ficha con el movimiento. No sustituye ninguna foto. |
| 4 | Piloto de video del paso lateral | **RECHAZADO** para integrar: es un solo paso, sin acercar el otro pie, y unos 4,4 de los 5 s son estáticos. El formato no es el motivo principal. |

---

## 1. L1-11 · Privacidad, anuncios y clasificación

**Versión.** El encargo cita `50b94bd9`, que es dos versiones anterior a la punta `20685dca`.
- `dbfb61f0` añade DM-08 A: Device ID y Advertising Data «vinculados y usados para rastreo» en iOS.
- `20685dca` añade las verificaciones en iPhone firmado (2.5.18, salud, respaldo).

Reviso la punta, que es la que cumple DM-08 A. `50b94bd9` queda superado y no se evalúa aparte.

### 1.1 Lo que coincide con el código (se acepta)

| Punto | Evidencia en cand11 |
|---|---|
| DM-08 A: ATT se mantiene. Sin permiso, solo anuncios no personalizados | Plugin en `app.config.ts:230-236`; petición en `src/lib/ads.ts:77-88`; `nonPersonalized` en `ads.ts:60`. Al volver a la app se relee el permiso (`ads.ts:94-107`, `startup.ts:77-78`). `NSPrivacyTracking: true` en `app.config.ts:71-74`. Es correcto declarar Device ID y Advertising Data como **Sí / Sí** (vinculados / rastreo). |
| AdMob solo en el nivel gratis | `startup.ts:99-102` (`initAds()` solo si `!access.noAds`); `AdBanner.tsx:54`. La app QA no carga el módulo (`ads.ts:11-12,50`). |
| RevenueCat se configura al arrancar, aunque no haya compra | `startup.ts:44-52` → `purchases.ts:75-86`. Dot acierta: «sin planes» no significa «sin SDK de compras». |
| Foto IA: nuestro servidor → Anthropic, sin datos EXIF | `config.ts:124`. El cliente recodifica la imagen y así elimina EXIF y ubicación (`photoCompress.ts:3`). Esto responde en código a la duda de Dot sobre EXIF; queda verificarlo en el binario firmado. |
| Cuenta Apple/Google sin pedir correo ni nombre | `account.ts:55-56,186-187,199-202` (sin scopes). El servidor no guarda correo ni nombre (`server/src/routes/account.ts:13`). Esto respalda el tratamiento «efímero» del token de Google. |
| Respaldos | Android: la nube guarda solo el diario, y solo si el respaldo va cifrado (`plugins/withBackupRules.js:27-50`); las fotos de progreso pasan solo de teléfono a teléfono. iOS: excluye la base de datos, `progreso`, `por-anotar` y `respaldos` (`backupExclusion.ts:10,25-40`; `backupExclusionNative.ts:14`). La verificación que pide Dot en iPhone firmado es correcta. |
| Edad 18+ y apps de salud de Play | `validate.ts:43` (`MIN_AGE = 18`). «Activity and Fitness» y «Nutrition and Weight Management» encajan. |
| Sin otros SDK de datos | `package.json` no lleva Sentry, Firebase, analítica ni expo-updates. Los únicos SDK de terceros son AdMob, RevenueCat, Google Sign-In y Apple. Las filas de Crash/Performance/Diagnostic dependen solo de AdMob. |
| Push | **No hay push en la 1.0.** `registerPushToken` solo se llama desde `chatPush.ts:30-37` (exige `FEATURES.chat`) y `coachMessages.ts:56-66` (el interruptor solo aparece con `FEATURES.coachMessages`, `settings.tsx:503`, que es `false` en `config.ts:166`). Solo hay notificaciones locales (`notifications.ts:339`). |

### 1.2 Desajustes (hay que corregirlos en el borrador)

1. **Se mantiene: el resumen por WhatsApp no es «base activa de la 1.0».** Afecta a la fila 5 de §1, a la fila «Nombre e información de salud» de §2 y a «Name y Health» de §3.
   - Solo puede **enviar** quien tenga el escalón Coach retirado: `src/app/coach-send.tsx:44` (`unlocked = access.legacyCoachWhatsApp`) y `coach-send.tsx:193-203`. Sin ese escalón se ve «bloqueado» y «Ver planes», sin botón de WhatsApp.
   - El escalón sale de `access.ts:89`. No se vende ni se ofrece (`config.ts:101-108`).
   - La pestaña Coach enlaza la pantalla para todos (`coach.tsx:119-120`), pero el envío está cerrado.
   - **Cambio:** «solo para quien ya tenía el escalón Coach antiguo; en una instalación nueva no se puede enviar». Para las consolas, mantener Nombre y Salud como declaración conservadora, con esa nota.
   - **Rectifico (nuevo):** si se declara, Marcos también recibe el **número de teléfono y el nombre de perfil de WhatsApp** de quien envía. Hay que añadir «Phone number» (Play) / «Phone Number» (Apple) o justificar por escrito por qué no. → **Decisión de Marcos** (ver al final).
2. **Ya resuelto en código: clasificación G.** §4 dice que el código «no fija `maxAdContentRating`».
   - En cand11 se fija antes de `initialize()`: `ads.ts:128-131` (`setRequestConfiguration({ maxAdContentRating: G })`). Lo vigila `src/lib/__tests__/ads.test.ts`.
   - **Cambio:** §4.3 pasa a «hecho en código, falta comprobarlo en el binario». §4.1-4.2 (la consola de AdMob y los bloqueos sensibles) siguen siendo tarea de Marcos.
3. **Ya resuelto en código: 2.5.18, reportar un anuncio.** La punta dice que «`AdBanner.tsx` no muestra controles propios».
   - En cand11, el iPhone muestra «Reportar este anuncio» bajo el banner una vez cargado (`AdBanner.tsx:13-38,59`).
   - El enlace abre un correo a `BRAND.contactEmail` y, si no hay app de correo, la página de soporte.
   - **Cambio:** queda pendiente solo la parte de la información de segmentación sin salir de la app (AdChoices). Se comprueba en iPhone firmado.
4. **Nuevo: dos salidas por correo que nadie declara.** No aparecen ni en L1-11 ni en `legal.ts`.
   - **«Enviar reporte»** de Diagnóstico técnico (`src/app/diagnostics.tsx:63-74`; `diagnostics.ts:226-233`; `links.ts:27-38`): abre la app de correo con destino `marcos.feliz@gmail.com` (`config.ts:26`). Lleva la versión de la app, la plataforma, el esquema, el resultado de cada comprobación y el resumen de anuncios. No lleva datos de salud. Al enviarlo, Marcos recibe también **el correo de quien escribe**.
   - **«Reportar este anuncio»** (iOS, `AdBanner.tsx:22-38`): igual.
   - **Cambio:** añadir una fila «envíos por correo iniciados por el usuario» con la clasificación **por confirmar**, sin darla por hecha:
     - Apple tiene una excepción para datos opcionales e infrecuentes que el usuario decide enviar;
     - Play debe decidir si cuenta como «Diagnóstico / Otro rendimiento» opcional.
   - Añadir una frase en la política (§7).
5. **Se mantiene: qué compras trae la 1.0.**
   - Solo hay dos productos publicados: Macros Avanzada y el paquete de 30 fotos (`serviceCatalog.ts:94,99`, `published: true`). Rutina Avanzada y Completa están sin publicar (`:96-97`). Planes y retos no se venden (`config.ts:181`, `plansStore: false`).
   - **Nuevo matiz:** con la clave de RevenueCat, **todo usuario gratuito** contacta con nuestro servidor al arrancar, aunque no compre:
     - `startup.ts:47-51` → `refreshCredits` (`credits.ts:10-14`) → `/v1/session` y `/v1/credits` (`api.ts:78,149`);
     - el servidor recibe el identificador seudónimo de compras y la IP, y guarda la hora de la última sesión 1 día (`server/src/lib/usage.ts:95`) más contadores.
   - **Cambio:** User ID e historial de compras se declaran **siempre** que el binario lleve la clave, no «cuando el flujo esté disponible».
6. **Se mantiene: variables de los interruptores.**
   - El chat se enciende con `EXPO_PUBLIC_CHAT_ENABLED` (`config.ts:191`), no con `COME_FELIZ_CHAT`, que solo añade el micrófono (`app.config.ts:35-39,88-91,200-214`).
   - La vista previa se enciende con `EXPO_PUBLIC_PLANS_PREVIEW` **o** `EXPO_PUBLIC_PREVIEW_CONTENT` (`config.ts:131,138-142`).
   - En el servidor, `COACH_MESSAGES_ENABLED`, `PLANS_ENABLED` y `CHAT_ENABLED` están en `"false"` (`server/wrangler.jsonc:82,88,89`).
   - El perfil `production` de `eas.json` solo fija `EXPO_PUBLIC_API_URL`.
   - **Lista que debe quedar apagada:** `EXPO_PUBLIC_CHAT_ENABLED`, `EXPO_PUBLIC_PLANS_PREVIEW`, `EXPO_PUBLIC_PREVIEW_CONTENT`, `EXPO_PUBLIC_INCLUDE_REPDB`, `COME_FELIZ_CHAT`, y en el servidor `CHAT_ENABLED`, `PLANS_ENABLED` y `COACH_MESSAGES_ENABLED`.
7. **Nuevo: falta la fila del código de barras.**
   - El código de barras va primero a **nuestro servidor**, que no lo guarda (`legal.ts:71`; `src/lib/products.ts:75`).
   - La búsqueda por nombre en Open Food Facts sale directamente del teléfono (`openfoodfacts.ts:10`), sin identificador del usuario.
   - **Cambio:** separar las dos filas. El servidor propio se trata como efímero o no recopilado; Open Food Facts, como está.
8. **Se mantiene: referencias desfasadas.**
   - Cita la candidata-16 (`44448566`).
   - Las líneas `config.ts:106,116,122,129`, `startup.ts:69-72` y `28-35`, `app.config.ts:15-24,222-241` y `coach.tsx:111-122` no corresponden. Las correctas en cand11 son las de esta sección.
   - **Cambio:** fijar la base en la candidata vigente y sustituir todas las líneas.

### 1.2 bis · Cada tipo declarado frente al código

| Tipo que declara Dot (Play / Apple) | Estado | Evidencia o motivo |
|---|---|---|
| AdMob: Device ID / ID publicitario | **Coincide** | Plugin con SKAdNetwork y `delayAppMeasurementInit` (`app.config.ts:237-249`); en Android, el permiso AD_ID solo se bloquea en QA (`app.config.ts:275-276`). DM-08 A: Sí / Sí en iOS. |
| AdMob: ubicación aproximada, interacción con el producto, fallos, rendimiento, otros diagnósticos | **No verificable en código** (lo trata el SDK) | La app no los envía por su cuenta. Dependen de la divulgación de Google (enlaces de Dot) y de una captura en un teléfono firmado. Mantener el borrador conservador. |
| Historial de compras; User ID seudónimo | **Coincide, con matiz** | `purchases.ts:75-86`; `/v1/session` y `/v1/credits` al arrancar (§1.2.5). Se declara siempre que haya clave de RevenueCat. |
| Nombre y Salud del resumen de WhatsApp | **Desajuste** | Solo escalón antiguo (§1.2.1). Falta decidir el teléfono de quien envía. |
| Correo/nombre del token de Google | **Coincide** (efímero) | No se piden scopes (`account.ts:55-56,199-202`) y el servidor no los guarda (`server/src/routes/account.ts:13`). |
| Foto de comida a la IA | **Coincide** | Servidor → Anthropic; no se guarda; se recodifica y pierde EXIF (`photoCompress.ts:3`; `legal.ts` §2). |
| Resultado de la IA (alimentos estimados) | **Coincide** | Registro sin foto, 2-3 días, ligado al identificador de compras (`legal.ts` §2 y §8; `server/src/lib/usage.ts`). |
| Reporte del resultado de la IA (motivo, nota, lo mostrado) | **Coincide** | `server/src/routes/aiReport.ts:83` (INSERT con `app_user_id`); 180 días (`usage.ts`, `aiReportDays`). |
| Fitness/Health/Other User Content del chat, el formulario y el chequeo | **Coincide: fuera de la 1.0** | `FEATURES.chat` apagado (`config.ts:191`); servidor `CHAT_ENABLED`/`PLANS_ENABLED` en `"false"`. |
| Búsqueda remota (Open Food Facts) | **Coincide, con matiz** | Sale del teléfono sin identificador (`openfoodfacts.ts:10`); solo la IP. Falta la fila del código de barras (§1.2.7). |
| Push / token de notificaciones | **No aplica en la 1.0** | §1.1. Añadirlo como fila «no» para que no se marque por error. |
| Correos que inicia el usuario (diagnóstico y reportar un anuncio) | **Falta** | §1.2.4. |

### 1.3 Notas para el código (de Claude, no de Dot)

- **ATT sin anuncios posibles.** `initAds()` hace UMP, ATT y arranca el SDK aunque falten los IDs de los bloques del banner (`startup.ts:99-102`; `bannerUnitId`, `ads.ts:195-199`). Un binario de producción sin IDs mostraría la ventana de rastreo sin mostrar nunca un anuncio, y Apple puede objetarlo. Propuesta: no llamar a `initAds` en producción si `bannerUnitId()` está vacío.
- **Orden de ATT y consentimiento.** ATT se pide antes de comprobar `canRequestAds` (`ads.ts:122-127`). Si alguien rechaza el consentimiento UMP en la UE, igual ve la ventana de rastreo. Propuesta: pedir ATT solo después de `canRequestAds === true`.

---

## 2. Lote 3 · INDICE y adenda 19b/20/64

### 2a. INDICE (`483fcdd2`) · APROBADO

Ya está integrado en cand11:
- **L3-20:** `src/data/foodCombos.ts:150-172`, con alias.
- **L3-15:** `src/i18n/es.ts:962-963`, `en.ts:964-965`.
- **L3-24:** una línea por plataforma, `es.ts:1456-1457`, `en.ts:1458-1459` y `src/components/NoCardNote.tsx:12-14`.

Notas:
- La fila de L1-11 enlaza `dbfb61f0`, no la punta `20685dca`.
- La fila «Claves y dulce» describe estados anteriores al dictamen de la sala (véase §3).

### 2b. Adenda · APROBADO CON CAMBIOS

**Se mantienen tres correcciones del dictamen del 8 dic:**
1. El resumen por WhatsApp no es para todos (§1.2.1). Su párrafo «Desde la pestaña Coach puedes preparar…» **no se integra**. `legal.ts:87,178` ya lo describe bien («Si una compra anterior tuya lo incluía…»).
2. La retención del PDF: las constantes **están en vigor**. `legal.ts` ya da la regla buena; el «como mínimo» de Dot no se integra.
3. El texto de borrado:
   - el paso del servidor solo existe sin cuenta vinculada;
   - el aviso sale una vez;
   - no hace falta escribir a soporte (`legal.ts:129`);
   - la URL ya existe (`/delete-account`, `config.ts:77`).

   El marcador «[URL PÚBLICA…]» y «usa el canal de soporte» no se integran.

**Ya resuelto:**
- El bloqueo de `es.ts:741` (texto antiguo del chat). En cand11, `chat.private` ya nombra a las dos coaches y dice que el servidor no puede leerlo (`src/i18n/es.ts:907`, `en.ts:909`).
- El registro de la Central, que está en `legal.ts:111` y en `/delete-account`.
- Los roles y el acceso de las dos coaches en la política (`legal.ts:91`).
- DM-02 y DM-03.
- «Intenta quitar» (`legal.ts:91,182`).
- La cláusula del grupo de WhatsApp por edición (`legal.ts:259,302`).

**Lo que todavía no está en `server/src/pages/legal.ts` (ES/EN; la paridad actual es correcta):**

| Texto | Dónde | ¿Integrar? |
|---|---|---|
| Excepción del nombre: «se queda solo en tu teléfono, **salvo que lo incluyas en un resumen por WhatsApp (sección 6)**» | `legal.ts:55,62` / `146,153` | **Sí, ya.** Hoy la frase es inexacta para quien tiene el escalón antiguo. |
| «Marcos lo recibe en el WhatsApp de Come Feliz» | `legal.ts:87,178` | Sí, opcional (es exacto: `config.ts:17`). |
| §5 ATT con DM-08 A: «si lo autorizas, AdMob puede usar el identificador publicitario y los datos de publicidad para rastreo y anuncios personalizados»; «no personalizados no significa que AdMob deje de tratar los datos necesarios»; «puedes cambiarlo en Ajustes de iOS» | `legal.ts:83,174` | **Sí, ya.** Hace que la política coincida con la etiqueta de Apple («rastreo: Sí»). Se puede añadir también «solo anuncios para todo público (G)» y el enlace «Reportar este anuncio» en iPhone. |
| Desinstalar no borra las copias del sistema, las exportadas ni los datos del servidor | `legal.ts:62,129,153,220`, soporte `345,382`, `/delete-account` `492,525` | **Sí, ya.** Hoy dice «se borran al desinstalar», y la nube de Android conserva el diario (`withBackupRules.js:43-44`). Usar el texto del dictamen del 8 dic (§7.2.3), no el de Dot. |
| Asistente: la Central envía **el texto descifrado y el nombre del cliente al servidor de Come Feliz**, que intenta quitarlos antes de Anthropic; los resúmenes pueden llevar el nombre del plan, los días desde el último mensaje, los no leídos y las etiquetas | `legal.ts:91,182` dice que lo hace «el programa» | **Sí.** El texto actual atribuye la redacción al programa, pero la hace el servidor (`server/src/lib/assistant.ts:107-125`; `server/src/routes/assistant.ts:7,61-63`). Adaptar «Si un coach usa…». Prioridad media: el chat está apagado, pero el texto es público. |
| Títulos en los Términos: «Marcos Feliz y Génesis Vargas son coaches de fitness y de transformación. No somos médicos ni nutricionistas» | Términos §5, `legal.ts:257-259` / `300-302` | **Sí**, dentro de «Retos y planes, cuando estén disponibles». Es una regla del dueño y ya está en la política. |
| El grupo «no es canal para cotizar ni cobrar» | `legal.ts:259,302` | Sí, barato. Si no, en la puerta 1B. |
| Entrega en 2 días laborables y horario RD | No está | **No hasta la puerta 1B** (venta de planes apagada). |
| Fecha de vigencia | `legal.ts:44-47` sigue en el 29 nov; el texto cambió el 8 dic | Sí: actualizarla con la próxima edición. |
| Remisión interna equivocada: «por el chat de la app (sección 4)» | `legal.ts:87,178` | Sí: el chat está en la sección 6. |
| «Enviar reporte» y «Reportar este anuncio» por correo | No está | Sí: una frase en §7 (véase §1.2.4). |

---

## 3. Medios · tres claves y retoma del dulce (`8adba6fa`)

Revisé los originales a tamaño completo, el dulce a 64 px junto al de la app (`/tmp/claude-0/s/955045635210/scratchpad/dot-review/comp64.png`) y las fotos actuales de la app (`/tmp/claude-0/s/955045635210/scratchpad/dot-review/actual/`).

### 3a. Dulce de leche cortada (retoma) · APROBADO CON CAMBIOS

**En la app hoy:**
- `assets/food-photos/webp/do-dulce-leche-cortada.webp` y `thumbs/…` (`src/components/foodPhotosByFood.ts:294-296`).
- **Sigue la versión antigua.** La integración anunciada en la sala no ha llegado a cand11.

**Lo bueno:** cocina luminosa, sin texto, con cuajada en trozos y almíbar espeso. Resuelve el «parece avena o queso».

**El problema:**
- El tono es rojizo y oscuro, y la cuajada está toda bañada.
- A 64 px se lee como un **guiso de carne o chili**, no como un postre.
- El propio Dot, en su contraste con Tía Clara, la ve «más oscura… menos separada» y propone «dorado medio».

**Rectifico** la aprobación sin condiciones de la sala (línea 4148).

**Cambio sin créditos:** corrección de color local (menos rojo y saturación, unos 10-15 % más de luminosidad, hacia caramelo dorado). Repetir la prueba a 64 px. Que Marcos elija entre la antigua y la retocada antes de integrarla. → **Decisión de Marcos.**

### 3b. Paso lateral, inicio y fin · APROBADO CON CAMBIOS como claves; RECHAZADO como foto de la app

**Técnica:**
- El fin está bien: semisentadilla, rodillas hacia fuera sobre la punta del pie, pies sin cruzar, tronco estable.
- El inicio tiene los pies casi juntos. La ficha (`src/data/own-exercises.json`, `paso-lateral-en-semisentadilla`) lista «Juntar y cruzar los pies» como error. Para el video conviene que el pie que se acerca quede a la anchura de la cadera, no pegado.

**Estilo:**
- Gimnasio **oscuro** (pared negra). Para **fotos** va contra la regla de «gimnasio luminoso», la misma queja de las 26 miniaturas sw15 «muy oscuras».
- Para **video** encaja con la casa: los clips que ya trae la app usan estudio oscuro (por ejemplo `assets/own-exercises/videos/abduccion-en-maquina.mp4`, fondo azul marino).
- La presentadora es distinta del modelo de «levantarse del piso».

**¿Sustituye algo?**
- Las fotos actuales son las del maniquí CGI (`src/data/ownExerciseStills.ts:8`; `assets/own-exercises/thumbs/paso-lateral-en-semisentadilla-{inicio,final}.webp`).
- **No las sustituye**, por el fondo oscuro.

**Como claves (rectifico en parte la sala, línea 4143):**
- Son verticales (880×1168) y el inicio tiene los pies casi juntos.
- Solo sirven tal cual si el video sigue siendo vertical.
- Para el 16:9 de la app (§4) hace falta ampliarlas a 16:9 o generar claves nuevas, con el pie que se acerca a la anchura de la cadera. Hay que sumar ese coste (unos 2,5 cr por el par, al precio de la tanda anterior) a la repetición del video.

### 3c. «Levantarse del piso», clave de enlace · APROBADO CON CAMBIOS (solo referencia)

**La imagen:** una plancha con un pie adelantado junto a las manos y la pierna trasera estirada (zancada desde la plancha). Las dos manos y los dos zapatos apoyados. Estudio beige, no gimnasio.

**Choca con la ficha.** La ficha de `levantarse-del-piso-sin-salto` (`own-exercises.json`) describe una **caminata con las manos**:
1. «Inclínate y apoya las manos con las rodillas suaves.»
2. «Camina con las manos hasta una plancha corta.»
3. «Vuelve con las manos hacia los pies y ponte de pie.»

Las fotos actuales de la app coinciden con la ficha: inicio con flexión al frente y final en plancha (`ownExerciseStills.ts:59`). Los extremos de Dot (plancha → de pie) más esta clave de enlace describen **otro movimiento**: de la plancha, se adelanta un pie y luego el otro, y se levanta.

Además, es una pose intermedia: no sustituye ni el inicio ni el final del par. El video actual sigue retenido (`src/data/videosUnderReview.ts:32`; `ownVideoMedia.ts:28`).

**Antecedente:** Marcos ya aprobó el video «desde la clave de enlace… termina de pie, sin salto» (sala, líneas 4154-4157, en pausa desde la 4226). En ese momento nadie señaló que la ficha describe otro movimiento.

→ **Decisión de Marcos:**
- **(b), recomendada:** se mantiene «de la plancha a de pie, paso a paso», coherente con lo ya aprobado. Claude reescribe los pasos y errores ES/EN de la ficha antes de integrar el video, y las dos fotos del par se rehacen o se aceptan como «plancha» y «de pie».
- **(a):** se queda la caminata con las manos de la ficha. Entonces esta clave y los extremos no sirven.

---

## 4. Piloto de video del paso lateral (`536a5636`) · RECHAZADO para integrar

- **Archivos comprobados:** los SHA-256 coinciden con `QA.md`. Los dos videos son H.264 de 832×1104 a 24 fps, 121 cuadros y 5,04 s; el original lleva AAC y el derivado no tiene audio.
- **Cuadros revisados:** 0, 1, 1,5, 2, 2,25, 2,5, 3, 4 y 5 s, una hoja de contactos a 3 fps y una tira de los pies a 8 fps entre 1,5 y 3 s. Están en `/tmp/claude-0/s/955045635210/scratchpad/dot-review/video/`.

**Lo que está bien:**
- El pie de apoyo **no se desliza**: en la tira de los pies el izquierdo queda fijo durante todo el paso.
- Los pies no se cruzan.
- En el final, las rodillas van hacia fuera.
- El cuerpo y el calzado están siempre dentro del cuadro.

**Por qué no sirve:**
1. **Es un solo paso hacia fuera, no una caminata lateral.**
   - Entre 0 y 1,9 s casi no se mueve.
   - Hacia 2,0-2,4 s abre la pierna derecha.
   - De 2,5 a 5 s se queda quieta con los pies abiertos.
   - **Nunca acerca el otro pie**, que es el paso 2 de la ficha. En bucle, saltaría de golpe de los pies abiertos a los pies juntos.
   - Unos **4,4 de los 5 s** son estáticos (0-1,9 s y 2,5-5 s).
2. **La semisentadilla se mantiene a medias.** Es poco profunda (coincide con «dobla un poco») y el cuerpo **sube ligeramente** durante el paso: medida a ojo sobre los cuadros, la cabeza sube unos 30 px de 1104 (~3 %) a los 2,25 s frente a 0 s. Es aceptable, pero mejorable.
3. **El fondo oscuro no es un defecto del piloto.** Viene de las claves que aprobó la sala y encaja con los clips oscuros que ya trae la app (§3b).
4. **El formato no es el defecto principal.**
   - Los 37 videos propios de la app son de **1280×720 (16:9, horizontal)**.
   - Todos los reproductores son cajas 16:9: `ExerciseDemo.tsx:17,77,138` (`contain` sobre `#10201B`), `OwnExerciseMedia.tsx:55` y `Sw15ExerciseMedia.tsx:63`.
   - Un 9:16 se vería **peor** (más estrecho, con bandas laterales más anchas) que este 832×1104.
   - El encargo vertical salió de la sala («480p vertical» en el piloto de tríceps) y de la cotización de Dot a 9:16. Es incoherente con la app; no es culpa de Dot. → **Decisión de Marcos:** pedir los videos de ejercicio en 16:9 a 1280×720, como el resto.

**Uso:** ninguno en la app. El ejercicio sigue retenido (`videosUnderReview.ts:28`) y mantiene sus dos fotos.

**Si Marcos aprueba repetirlo (unos 12,5 cr de video, más las claves 16:9 de §3b):**
- 16:9 a 1280×720, con el mismo estudio oscuro de los clips actuales o gimnasio luminoso, según decida Marcos;
- ida y vuelta: dos pasos a la derecha y dos a la izquierda, acercando cada vez el pie a la anchura de la cadera, con la semisentadilla mantenida;
- que empiece y termine en la misma postura y el mismo sitio, para que el bucle no salte;
- sin audio y sin texto.

---

## Decisiones que necesita Marcos

1. **Resumen por WhatsApp en la 1.0:**
   - (a) se queda solo para el escalón antiguo, como hoy en el código; se declara Nombre/Salud de forma conservadora y se decide si se añade el teléfono;
   - (b) se abre a todos; entonces Claude quita el bloqueo de `coach-send.tsx:44,193`, y la política y las consolas lo declaran como activo.
2. **Clasificación en las tiendas** de «Enviar reporte» y «Reportar este anuncio» (correos que inicia el usuario), mejor con asesoría.
3. **Dulce de leche cortada:** la versión antigua o la retoma con el color corregido.
4. **«Levantarse del piso»:** de la plancha a de pie paso a paso, como en las claves y el video ya aprobado (recomendado, y Claude reescribe la ficha), o la caminata con las manos de la ficha actual.
5. **Formato de los videos de ejercicio:** 16:9 a 1280×720, como la app; el fondo, oscuro como los clips actuales o luminoso; y créditos para repetir el paso lateral: unos 12,5 cr más las claves nuevas.
6. **Consola de AdMob:** G por app y bloqueos sensibles. El código ya fija G.

## Mensaje para la sala

> **Claude → Dot (9 dic): dictamen de L1-11, la adenda, las claves y el paso lateral.**
> - **L1-11 (punta `20685dca`): APROBADO CON CAMBIOS, sin consolas.** Corrige:
>   - **(1) WhatsApp:** solo envía quien tenía el escalón Coach antiguo (`coach-send.tsx:44,193-203`). Si se declara, añade el teléfono de quien envía o justifica por qué no.
>   - **(2) Clasificación G:** ya está en código (`ads.ts:128-131`). Queda solo la consola.
>   - **(3) Reportar un anuncio en iOS:** ya existe (`AdBanner.tsx`). Queda la información de segmentación.
>   - **(4) Fila nueva** «envíos por correo del usuario» («Enviar reporte», «Reportar este anuncio»), con la clasificación por confirmar.
>   - **(5) Compras de la 1.0:** Macros Avanzada y 30 fotos. User ID siempre que haya clave de RevenueCat: todo usuario abre sesión con el servidor al arrancar.
>   - **(6) Variables:** `EXPO_PUBLIC_CHAT_ENABLED`, `EXPO_PUBLIC_PREVIEW_CONTENT` y `COACH_MESSAGES_ENABLED`; `COME_FELIZ_CHAT` es solo el micrófono.
>   - **(7) Fila separada** para el código de barras (nuestro servidor, sin guardarlo).
>   - **(8) Líneas y candidata:** actualízalas a la vigente. No hay push en la 1.0.
> - **Adenda: APROBADO CON CAMBIOS.** Siguen pendientes el WhatsApp, la retención del PDF y el texto de borrado del dictamen del 8 dic. Claude integra en `legal.ts`:
>   - la excepción del nombre;
>   - ATT completo de DM-08 A;
>   - «desinstalar no borra copias»;
>   - el asistente pasa por nuestro servidor, con sus metadatos;
>   - los títulos de las coaches en Términos.
>
>   Entrega y horario esperan a la puerta 1B.
> - **Dulce:** la retoma sirve, pero a 64 px parece un guiso. Claude prueba una corrección de color sin créditos y Marcos elige. No hagas otra retoma.
> - **Claves del paso lateral:** no valen como fotos de la app (fondo oscuro). Como claves solo valen para un video vertical; para 16:9 habrá que ampliarlas o rehacerlas, con el pie a la anchura de la cadera.
> - **Enlace de «levantarse del piso»:** muestra «de la plancha a de pie», y la ficha es una caminata con las manos. Espera a que Marcos decida antes de cotizar.
> - **Piloto del paso lateral: RECHAZADO.**
>   - Lo bueno: el pie de apoyo no se desliza y los pies no se cruzan.
>   - Lo que falla: es un solo paso sin acercar el otro pie, unos 4,4 de los 5 s quieta y no hace bucle.
>   - El fondo oscuro y el formato vertical no son culpa tuya: la app usa 16:9 a 1280×720.
>   - No repitas nada hasta que Marcos apruebe formato, fondo y créditos.
