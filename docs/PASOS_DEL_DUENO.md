# Pasos del dueño: lo que solo tú puedes hacer

**Para quién:** Marcos. Pensado para leer en el teléfono.
**Qué es:** la lista de cosas que solo tú puedes hacer para que la app pueda vender y salir en las tiendas.
**Cómo leerla:** cada paso dice **qué** hacer, **dónde** (el menú) y **«listo cuando…»** (la señal de que ya está).

Las referencias tipo `archivo:línea` son para Claude o para quien revise el código. No hace falta abrirlas.

---

## Antes de empezar

- No pegues **nunca** una clave secreta en un chat, en un correo ni en un archivo del proyecto. Las claves se
  ponen directamente en el lugar que indica cada paso.
- Lo que sigue es una lista de cuentas y precios. Ningún paso de aquí publica nada por sí solo.

---

## Sección 1. Cuentas (crear o terminar)

### 1.1 Apple Developer

- **Qué:** la cuenta de Apple Developer (la que cobra Apple; el precio lo fija Apple, no está en el proyecto).
- **Dónde:** developer.apple.com → tu cuenta.
- **Listo cuando:** puedes entrar en App Store Connect con esa cuenta.
- Estado según el proyecto: faltan Apple Developer, Anthropic, RevenueCat y AdMob (`docs/PENDIENTES.md:42`).

### 1.2 Google Play Console

- **Qué:** terminar la verificación de la cuenta que ya está creada.
- **Dónde:** Play Console → la cuenta personal ya creada el 5 de octubre.
- **Faltan tres verificaciones:**
  1. Identidad con documento oficial.
  2. Un teléfono Android real con la app Play Console.
  3. Tu número de teléfono.
- **Listo cuando:** Play Console te deja crear una app y subir versiones (`docs/PENDIENTES.md:42`).

### 1.3 RevenueCat

- **Qué:** cuenta gratis para cobrar y ver las compras.
- **Dónde:** revenuecat.com → crear cuenta y un proyecto «Come Feliz» (`docs/PUBLICAR.md`, sección 4.3, paso 1).
- **Listo cuando:** tienes el proyecto creado.

### 1.4 AdMob

- **Qué:** cuenta de anuncios (solo si vas a mostrar anuncios).
- **Dónde:** admob.google.com.
- **Listo cuando:** tienes las dos apps (iPhone y Android) con sus IDs. Los IDs van en el paso 4.5.

### 1.5 Anthropic (fotos con IA)

- **Qué:** cuenta de la API de Anthropic. Sin ella, la foto con IA no funciona.
- **Variable en el servidor:** `ANTHROPIC_API_KEY` (`docs/AUDITORIA.md:3523`). **Solo el nombre.** El valor no se escribe aquí.
- **Listo cuando:** la clave está guardada como secreto del servidor (paso 4.6).

---

## Sección 2. Productos que la app espera (tiendas)

La app busca estos productos por su **ID exacto**. Un ID mal escrito y la compra no aparece.

### 2.1 Los 15 IDs que el código espera

| # | ID exacto | Qué es | Tipo | Precio de referencia (US$) | Dónde está en el código |
|---|---|---|---|---|---|
| 1 | `comefeliz_basic` | Plan Básico | No consumible | 4.99 | `src/config.ts:47` |
| 2 | `comefeliz_plus` | Plan Plus (incluye 150 fotos con IA) | No consumible | 9.99 | `src/config.ts:48` |
| 3 | `comefeliz_coach` | Plan Coach (incluye 150 fotos con IA) | No consumible | 19.99 | `src/config.ts:49` |
| 4 | `comefeliz_fotos_100` | Paquete de 100 fotos con IA | Consumible | 3.99 | `src/config.ts:52` |
| 5 | `comefeliz_coach_1m` | 1 mes de Coach (para tus clientes, con código) | Suscripción no renovable (Apple) / consumible (Google) | **Tú decides** | `src/config.ts:57` |
| 6 | `comefeliz_reto_secado` | Reto de 21 días de secado | Ver nota | 30 | `src/config.ts:128` |
| 7 | `comefeliz_reto_aumento` | Reto de 21 días de aumento | Ver nota | 30 | `src/config.ts:129` |
| 8 | `comefeliz_plan_4` | Plan personalizado a distancia, 4 semanas | Ver nota | 150 | `src/config.ts:130` |
| 9 | `comefeliz_plan_8` | Plan personalizado, 8 semanas | Ver nota | 285 | `src/config.ts:131` |
| 10 | `comefeliz_plan_12` | Plan personalizado, 12 semanas | Ver nota | 330 | `src/config.ts:132` |
| 11 | `comefeliz_plan_16` | Plan personalizado, **16 semanas** | Ver nota | **420** | `src/config.ts:133` |
| 12 | `comefeliz_plan_gluteos_4` | Plan aumento de glúteos, 4 semanas | Ver nota | 95 | `PLAN_STORE_PRODUCTS.gluteos_4` |
| 13 | `comefeliz_plan_gluteos_8` | Plan aumento de glúteos, 8 semanas | Ver nota | 145 | `gluteos_8` |
| 14 | `comefeliz_plan_gluteos_12` | Plan aumento de glúteos, 12 semanas | Ver nota | 185 | `gluteos_12` |
| 15 | `comefeliz_plan_gluteos_16` | Plan aumento de glúteos, 16 semanas | Ver nota | 255 | `gluteos_16` |
- Precios de los planes: `src/lib/plans.ts:25` (plan), que el dueño fijó el 5 de octubre (`docs/AUDITORIA.md:3103`).
  Los precios de los planes, en US$: 150, 285, 330, 420.
- Los dos precios de 16 semanas que confirmaste: **420 USD** (plan personalizado) y **255 USD** (plan de glúteos).
  Están en `src/lib/plans.ts:25` y `src/lib/plans.ts:26`, y en `docs/AUDITORIA.md:3103-3104`.
- **Nota sobre los IDs 6 a 11:** están en el código, pero `docs/PUBLICAR.md` dice que **no se crean todavía**: primero
  hay que terminar la fase B (el servidor que reconoce esas compras). Crear antes de tiempo no da nada.
  El tipo de cada uno (no consumible o consumible) está **a verificar** (`docs/PUBLICAR.md`, «A VERIFICAR en la fase B»).
- **Plan de glúteos (4, 8, 12 y 16 semanas, US$95, 145, 185 y 255):** ya tiene sus 4 IDs (IDs 12 a 15; decisión del
  dueño, 29 de noviembre de 2026: «Crear su producto»). Siguen apagados detrás de `plansStore`: no se crean todavía.
- En total: **15 IDs** en el código (`src/config.ts`), de los cuales **5 son los de la tienda hoy** (IDs 1 a 5).

### 2.2 Orden para crear los productos

1. **Apple (iPhone):** App Store Connect → Apps → + → New App. Bundle ID `com.marcosfeliz.comefeliz`, idioma Spanish (Mexico),
   SKU `comefeliz` (`docs/PUBLICAR.md`, sección 4.1, pasos 1 y 2).
2. **Apple:** dentro de la app → Monetization → In-App Purchases → +. Crea los IDs 1 a 5 con su tipo, precio, nombre y
   descripción en español e inglés. Apple pide una **captura de revisión** de cada uno (`docs/PUBLICAR.md`, paso 4.1 paso 3).
3. **Apple:** Users and Access → Integrations → In-App Purchase → genera la clave `.p8`. Guárdala. Solo se descarga una vez
   (`docs/PUBLICAR.md`, 4.1 paso 4).
4. **Google:** crea la app (Español Latinoamérica es-419, App, Gratis) (`docs/PUBLICAR.md`, 4.2 paso 1).
5. **Google:** sube una primera versión con la app (la librería de pagos ya viene en la app). **Solo después** deja crear los
   productos de Google (`docs/PUBLICAR.md`, 4.2 paso 2 y paso 10).
6. **Google:** crea los mismos IDs 1 a 5. Márcalos como **consumibles** en RevenueCat los IDs 4 y 5 (ver paso 3.4).
7. **Más adelante** (cuando la fase B esté lista): IDs 6 a 11, con los precios de la tabla.

**Listo cuando:** Apple y Google muestran los 5 productos con estado «listo para enviar» o «aprobado». Los precios
coinciden con la tabla de 2.1.

---

## Sección 3. RevenueCat (el cobro)

### 3.1 Crear las apps

- **Dónde:** RevenueCat → Apps → añade una app **App Store** (con el Bundle ID y la clave `.p8` del paso 2.2.3) y una app
  **Play Store** (con el package `com.marcosfeliz.comefeliz` y las credenciales de cuenta de servicio de Google).
  Fuente: `docs/PUBLICAR.md`, 4.3 pasos 1 y 2.
- **Listo cuando:** las dos apps aparecen en RevenueCat con estado «conectado».

### 3.2 Entitlements (los derechos)

- **Dónde:** Product catalog → Entitlements → crea **exactamente estos tres**: `basic`, `plus`, `coach`.
- Código que los espera: `src/config.ts:59-63` (los tres) y `src/lib/tiers.ts:34`.
- **Listo cuando:** los tres existen con esos nombres, en minúsculas.

### 3.3 Asignar productos a entitlements

- **Dónde:** Products → añade los productos de cada tienda y asígnalos así (`docs/PUBLICAR.md`, 4.3 paso 4):
  - `comefeliz_basic` → `basic`
  - `comefeliz_plus` → `basic` y `plus`
  - `comefeliz_coach` → `basic`, `plus` y `coach`
  - `comefeliz_fotos_100` y `comefeliz_coach_1m` → **ningún** entitlement. En Google, márcalos como **consumibles**.
- No hace falta configurar *Offerings*: la app lee los productos directamente (`docs/PUBLICAR.md`, 4.3).
- **Listo cuando:** en RevenueCat, cada producto muestra sus entitlements como arriba.

### 3.4 Claves públicas (las que la app lee)

- **Dónde:** RevenueCat → API keys. Copia la clave pública de cada app. Empiezan con `appl_` (iPhone) y `goog_` (Android).
- **Nombres de las variables que lee la app:**
  - `EXPO_PUBLIC_REVENUECAT_IOS_KEY` (`src/config.ts:43`)
  - `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` (`src/config.ts:44`)
- **Dónde se ponen:** en EAS, como variables de entorno de `development`, `preview` y `production`:
  `npx eas-cli@latest env:create --name EXPO_PUBLIC_REVENUECAT_IOS_KEY --value appl_...` (y el de Android con `goog_...`)
  (`docs/PUBLICAR.md`, sección 6, líneas 277-278). Elige *Plain text* o *Sensitive*. Cómo revisarlas después: no documentado
  en el proyecto; Claude lo confirma.
- **Listo cuando:** los dos nombres están creados en los tres entornos. (Sin esto, la app no puede vender.)

### 3.5 Clave secreta del servidor

- **Dónde:** RevenueCat → API keys → la clave **secreta** (empieza con `sk_`).
- **Nombre en el servidor:** `REVENUECAT_SECRET_KEY` (`server/src/env.ts:88`).
  Se guarda así: `cd server` y luego `npx wrangler secret put REVENUECAT_SECRET_KEY` (`docs/PUBLICAR.md`, 4.3 paso 5).
- **Webhook:** `REVENUECAT_WEBHOOK_SECRET` (`server/src/env.ts:99`) es otra cadena larga que tú inventas. Sirve para que
  RevenueCat avise al servidor de los reembolsos. Se configura en RevenueCat (el menú del webhook no está documentado en el proyecto; Claude lo confirma) y en el servidor.
- **Listo cuando:** el servidor responde y, en una compra de prueba con reembolso, los créditos dejan de contar en segundos.

---

## Sección 4. El servidor y las claves que faltan

### 4.1 La clave pública del programa de la Central (la que falta)

- **Qué falta:** la clave pública del programa de la Central de Marcos (la PC), necesaria para publicar el **reto**.
  Según `docs/AUDITORIA.md:3858`: «Para publicar hace falta la llave del programa en el servidor».
- **Nombre en el servidor:** `COACH_APP_PUBLIC_KEY` (`server/src/env.ts:55`). **Solo el nombre.**
- **Quién la crea:** tú, en la Central. Luego pasas la clave pública (no la privada) y se pone en
  `server/wrangler.jsonc`, junto con `COACH_BOX_KEY` (`docs/PUBLICAR.md`, «Encender el chat con el coach», paso 1).
- **Listo cuando:** el servidor tiene `COACH_APP_PUBLIC_KEY` y el reto se puede publicar desde la Central.

### 4.2 Otras claves del servidor (solo nombres)

| Nombre | Para qué | Dónde está en el código |
|---|---|---|
| `REVENUECAT_SECRET_KEY` | Leer compras de RevenueCat | `server/src/env.ts:88` |
| `REVENUECAT_WEBHOOK_SECRET` | Recibir avisos de reembolso | `server/src/env.ts:99` |
| `PLANS_SIGNING_KEY` | Firmar los planes (ya está puesta, 5 de octubre) | `server/src/env.ts:59`, `docs/AUDITORIA.md:3509` |
| `COACH_APP_PUBLIC_KEY` | Clave del programa de la Central (paso 4.1) | `server/src/env.ts:55` |
| `ANTHROPIC_API_KEY` | Fotos con IA | `docs/AUDITORIA.md:3523` |

### 4.3 Las llaves de la app (solo nombres)

- `EXPO_PUBLIC_API_URL`: ya está en `eas.json`. No hace falta crearla (`docs/PUBLICAR.md`, sección 6).
- `EXPO_PUBLIC_REVENUECAT_IOS_KEY` y `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`: paso 3.4.
- `EXPO_PUBLIC_ADMOB_BANNER_IOS`, `EXPO_PUBLIC_ADMOB_BANNER_ANDROID`: ids de anuncios. Mientras estén vacíos, se usan
  anuncios de prueba (`src/config.ts`, bloque ADMOB; `docs/PUBLICAR.md`, sección 6).

---

## Sección 5. Pruebas en el teléfono (sandbox), antes de enviar

Nada de esto se puede probar sin teléfono. Anota lo que falle y compártelo antes de enviar a revisión.

### 5.1 Preparación

- **iPhone:** App Store Connect → Users and Access → Sandbox → crea un usuario de prueba. Las versiones de **TestFlight**
  usan el sandbox solas (`docs/PUBLICAR.md`, líneas 323-324).
- **Android:** las cuentas de *Prueba de licencias* de Google (`docs/PUBLICAR.md`, línea 384). El menú exacto no está documentado.
- Usa un iPhone y un Android. Un tercer teléfono ayuda para la cuenta vinculada.

### 5.2 Compra

1. En un iPhone con TestFlight: compra **Básico**, **Plus** y **Coach**, el paquete de 100 fotos. Una compra por plan
   basta (`docs/PUBLICAR.md`, sección «Prueba en teléfonos», paso 3).
2. Repite en el Android con la prueba interna de Google.
3. **Listo cuando:** en la app aparece el nivel comprado y las fotos del paquete.

### 5.3 Restaurar compras

1. En un **segundo** teléfono, con la misma cuenta de prueba, toca «Restaurar compras».
2. **Listo cuando:** aparecen las compras y el nivel (`docs/PUBLICAR.md`, paso 3).
3. Prueba también en Android: abre la app después de canjear un código. Si no aparece, cierra y vuelve a abrir.

### 5.4 Reembolso (devolución de prueba)

1. Pide un reembolso de prueba en la tienda (el procedimiento exacto en cada tienda no está documentado en el proyecto).
2. Con el webhook de RevenueCat configurado, en segundos los créditos de esa compra dejan de contar.
3. **Listo cuando:** la app ya no muestra esas fotos o ese nivel, y el servidor registra el reembolso
   (`docs/PUBLICAR.md`, paso 3; reembolsos en `docs/API.md`, línea 68: las compras con `refunded_at` dejan de contar).

### 5.5 Códigos oficiales (plan Coach de tus clientes)

- Canjea un **código de Apple** (iPhone) y un **código de Google** (Android) de `comefeliz_coach_1m`, desde la app y desde la
  tienda (`docs/PUBLICAR.md`, paso 4 de la prueba).
- **Listo cuando:** la app muestra 30 días de Coach.

---

## Sección 6. Esperando a otras personas

### 6.1 El informe del abogado sobre devoluciones

- **Qué falta:** la revisión por escrito de la política de devoluciones (ley dominicana e internacional).
- **Qué dice el proyecto:** «ya el abogado comprobó todo», dicho por ti. Claude **no ha visto el informe**
  (`docs/AUDITORIA.md:3118-3120`).
- **Qué hacer:** guarda el informe en el proyecto, o al menos su fecha y el nombre del abogado (`docs/PENDIENTES.md:51`, O10).
- **Preguntas que el abogado debía responder** (`docs/AUDITORIA.md:3095-3098` y `3041-3051`):
  - art. 62 f de la ley dominicana: el plazo de reflexión de 3 días hábiles «previo a la entrega»;
  - los productos «no reembolsables» (Plus y paquetes), los 14 días y el pago directo;
  - el precio de 16 semanas;
  - si el botón «Pedir devolución» va en la app (ahora no: se pide por correo);
  - qué pasa cuando la tienda no devuelve el dinero;
  - en qué países se vende.
- **Ojo:** el abogado de **Open Food Facts** (licencia ODbL) es otro asunto. Solo hace falta si se enciende la base de productos
  de marca (`docs/PENDIENTES.md:50`, O9).
- **Listo cuando:** tienes el informe guardado y, si cambia algo, Claude lo aplica antes de vender.

### 6.2 Marcos: aprobar las preguntas del formulario

Son las preguntas de salud y de plan que la app hace antes de vender un plan. Hoy son **provisionales**.

**A. Preguntas del formulario de inicio** (`src/lib/intakeForm.ts:117-125`, 8 preguntas):
1. Objetivo principal (`objetivo`).
2. Experiencia entrenando (`experiencia`).
3. Días a la semana que puede entrenar (`dias`).
4. Dónde va a entrenar (`lugar`).
5. Comidas al día (`comidas`).
6. Alimentos que no come (`no_come`, opcional).
7. Alergias a alimentos (`alergias`).
8. Dolor o lesión que limite el ejercicio (`limitaciones`, opcional).

**B. Preguntas de elegibilidad** (`src/lib/plans.ts:61-67`, 5 preguntas de exclusión):
- Embarazo (`pregnancy`, solo mujeres; no se pregunta a hombres).
- Trastorno de la conducta alimentaria (`eatingDisorder`).
- Enfermedad de los riñones (`kidney`).
- Medicinas para la glucosa (`glucoseMeds`).
- Problemas del corazón (`heart`).

**C. Las 12 preguntas finales de ChatGPT:** esperan tu aprobación. Hay que quitar dos duplicadas (`objetivo` y `dias`)
(`docs/GUIA_AUDITORIA_CHATGPT.md`, sección 3, fila «Preguntas finales del formulario»).

- **Listo cuando:** apruebas por escrito las preguntas A, B y C, y Claude las pasa a la app (y a la versión en inglés).

### 6.3 Revisión profesional

- **Qué:** que un profesional revise el contenido antes de publicar.
- **Archivo de guía:** `docs/REVISION_PROFESIONAL.md`. **Ya existe en el repositorio.**
  Este paso se actualiza con sus puntos.
- **Qué pide hoy el proyecto:**
  - Nutricionista: la base de alimentos (87 platos caseros), la fórmula de proteína al 50 %, el semáforo, el plato y los menús
    de los retos (`docs/PENDIENTES.md:46`, O5).
  - Profesional del ejercicio: la técnica de los 68 ejercicios (`docs/GUIA_AUDITORIA_CHATGPT.md`, área 2) y los 24 videos
    de glúteos (`docs/PENDIENTES.md:49`, O8).
  - Suplementos: todo el contenido está marcado `reviewed: false` (`docs/AUDITORIA.md`, sección «24 de noviembre (noche)»).
- **Listo cuando:** el profesional dice por escrito que lo revisó, y Claude cambia `reviewed` a `true` solo en esas fichas.

### 6.4 Otras personas

- **Permiso por escrito** de la mujer en la que se basa el personaje femenino de los videos (`docs/PENDIENTES.md:48`, O7).
  Sin ese permiso no se publican esos videos.
- **Fotos de comida** que faltan (60): ChatGPT las hace (`docs/PENDIENTES.md:52`, O11).

---

## Sección 7. Pedirle a ChatGPT la parte visual

Copia y pega **este mensaje** en ChatGPT (una vez):

> Lee docs/GUIA_AUDITORIA_CHATGPT.md en el repositorio marcosfeliz28/come-feliz y haz la parte B1, luego B2 y G1–G3; trabaja en la rama chatgpt/visual.

- Qué hace cada parte: B1 son las ilustraciones de suplementos (`docs/GUIA_AUDITORIA_CHATGPT.md`, sección B1); B2, los 60
  dibujos de ejercicios (sección B2); G1 a G3 están en la sección B3, que apunta a `docs/INSTRUCTIVO_CHATGPT_PAQUETE_G.md`.
- Nota: la guía dice que la rama base es `claude/expo-calorie-counter-app-8ltevm`. El mensaje de arriba pide la rama
  `chatgpt/visual`, que se crea desde esa base (`docs/GUIA_AUDITORIA_CHATGPT.md`, sección «Entrega»).
- **Listo cuando:** ChatGPT dice que terminó y avisa de la rama `chatgpt/visual`. Claude revisa antes de unirla. Tú apruebas.

---

## Orden recomendado (resumen)

1. Sección 1: cuentas (Apple, Google terminar, RevenueCat, AdMob, Anthropic).
2. Sección 2.2: crear los 5 productos en Apple, luego en Google.
3. Sección 3: RevenueCat (apps, entitlements, productos, claves, secreto).
4. Sección 4: servidor (la clave de la Central, `COACH_APP_PUBLIC_KEY`).
5. Sección 5: pruebas en sandbox.
6. Sección 6: abogado, aprobación de preguntas, revisión profesional.
7. Sección 7: ChatGPT (en paralelo, cuando quieras).
8. Más adelante: los IDs 6 a 11 (planes y retos) cuando la fase B esté lista.
