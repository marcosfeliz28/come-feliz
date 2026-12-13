BORRADOR, PENDIENTE DE ABOGADO. No publicar sin revisión legal.

# Apple · «Privacidad de la app» (respuestas listas, p097)

Código: `cand39` (`ea184d28`). Alcance: binario de tienda 1.0 (ver GOOGLE-PLAY…, sección inicial). «Vinculado» = viaja con un identificador que relaciona al dato con una persona, dispositivo o compra (criterio de `docs/PRIVACIDAD.md`). **Rastreo = Sí** donde AdMob usa el ID de publicidad o datos de publicidad con ATT (decisión DM-08 A; `app.config.ts:128` `NSPrivacyTracking: true`; ATT en `src/lib/ads.ts:79-90,134`).
URL de política: `https://come-feliz-server.marcosfeliz.workers.dev/privacy` (`src/config.ts:54,71`).

## A. Tipos de datos

| Tipo (categoría) | ¿Recopila? | ¿Vinculado al usuario? | ¿Rastreo? | Usos | Quién | Evidencia |
|---|---|---|---|---|---|---|
| Identificadores → ID de usuario | Sí | **Sí** | No | Funcionalidad de la app | Nuestro servidor, RevenueCat | `identity.ts:32` (`cf_` + hash de la clave); `purchases.ts:85`; cuenta vinculada `0007_accounts.sql:14-20` |
| Identificadores → ID del dispositivo (IDFA) | Sí, solo si aceptas ATT; el SDK va dentro de todos modos | **Sí** | **Sí** | Publicidad de terceros, analítica | Google AdMob | `ads.ts:134-140`; AdMob lista Device ID (disclosure iOS). Vinculación: criterio del proyecto; Google no lo dice por tipo (**NO VERIFICADO**: informe de privacidad de Xcode) |
| Compras → Historial de compras | Sí | **Sí** | No | Funcionalidad | RevenueCat, servidor | `purchases.ts:85`, `docs/PRIVACIDAD.md` §2 |
| Fotos o videos → Fotos | Sí (solo si pides la foto con IA) | **Sí** (llega con la sesión) | No | Funcionalidad | Servidor → Anthropic | `api.ts:129`; `aiConsent.ts:34-37`. No se guarda: `0002_hardening.sql:3-4`. Retención de Anthropic: **NO VERIFICADO: falta contrato/consola** |
| Salud y forma física → Salud (resultado nutricional estimado) | Sí | **Sí** | No | Funcionalidad | Servidor | `usage.ts:89,104`. **NO VERIFICADO**: Apple distingue Salud y Forma física; la ronda 1 eligió Salud |
| Contenido del usuario → Otro contenido del usuario (reporte de IA) | Sí, solo si lo envías | **Sí** | No | Funcionalidad | Servidor | `api.ts:310`; `usage.ts:104` |
| Datos de uso → Datos de publicidad | Sí | **Sí** | **Sí** | Publicidad de terceros, analítica | AdMob | Disclosure de AdMob iOS; DM-08 A |
| Datos de uso → Interacción con el producto | Sí | **Sí** | **Sí** (DM-08: coherente con rastreo) | Publicidad de terceros, analítica | AdMob | Idem |
| Ubicación → Ubicación aproximada | Sí (AdMob, de la IP) | Sí | Sí (conservador) | Publicidad de terceros | AdMob | Disclosure iOS la lista; Google permite desactivarla con ajustes del SDK (`app.config.ts` no lo hace). **NO VERIFICADO** |
| Diagnóstico → Datos de rendimiento | Sí | **Sí** (Google: «asociado al usuario») | No | Analítica | AdMob | Disclosure iOS |
| Diagnóstico → Datos de fallos | Sí | No | No | Analítica | AdMob | Disclosure iOS («no relacionado con el usuario») |
| Información de contacto → Nombre / Correo | **Nombre: sí, conservador**, solo por el resumen de WhatsApp de quien tenga el escalón Coach antiguo. **Correo: no** (Apple recibe `requestedScopes: []`; Google puede traerlo en el token y no se guarda) | Nombre: Sí | No | Funcionalidad | Marcos por WhatsApp | `coach-send.tsx:45`; `account.ts:187,202`; `routes/account.ts:13`. **NO VERIFICADO** si Apple cuenta un dato en tránsito sin guardar como «no recopilado» (su definición lo permite si es tiempo real) |
| Información de contacto / Búsqueda → texto buscado en Open Food Facts | **NO VERIFICADO**: lo recibe un tercero (Open Food Facts) sin identificadores (`openfoodfacts.ts:162`); Apple pide declarar «Historial de búsqueda» solo si se vincula; no se vincula | No | No | Funcionalidad | OFF | — |

**«¿Se usa para rastrear?» por tipo:** Sí en ID del dispositivo, Datos de publicidad, Interacción con el producto y Ubicación aproximada de AdMob; No en el resto. Que el usuario pueda negar ATT no cambia la respuesta (`docs/TIENDAS.md`). Sin ATT los anuncios no son personalizados (`ads.ts:62`, `AdBanner.tsx:67`), pero el SDK sigue tratando datos técnicos.

## B. Variante con planes y chat (no declarar hasta encenderla)
Todos **vinculados, sin rastreo, funcionalidad de la app**: Contenido del usuario → Mensajes (chat, cifrado E2E pero legible por los coaches; `0015_chat.sql:12-22`), Audio (`usage.ts:107`), Fotos (revisión, 90 días `usage.ts:114`); Salud y forma física → formulario, medidas (`0018_plan_intakes.sql`); Identificadores → ID del dispositivo = token de notificaciones, solo si activas (`coachMessages.ts:65`, `chatPush.ts:36`); Compras → servicios de plan (`planStore.ts`). **NO VERIFICADO:** si el cifrado E2E permite a Apple considerarlos «no recopilados»; como los coaches los leen, se declaran.
También: `ITSAppUsesNonExemptEncryption` es `false` (`app.config.ts:109`); con el chat, el cifrado propio (`@noble`) puede obligar a cambiarlo (`docs/TIENDAS_PREPARACION.md` §2.1).

## C. Manifiesto de privacidad (`app.config.ts:114-129`)
Solo declara `NSPrivacyAccessedAPITypes` y `NSPrivacyTracking: true`. No declara `NSPrivacyCollectedDataTypes` ni `NSPrivacyTrackingDomains` (el comentario dice que vienen en el manifiesto del SDK de Google). **NO VERIFICADO:** el informe de privacidad de Xcode del primer iPhone firmado; hasta entonces estas respuestas son un borrador.

## D. Permisos que Apple verá (Info.plist)
Cámara y fotos (`app.config.ts:255,278`; `locales/es.json:4-5`), añadir a fotos (`:111`), rastreo (`:293`), micrófono **solo** con `COME_FELIZ_CHAT=1` (`:93,262-274`; ojo: `locales/es.json:8` ya trae el texto, pero sin el plugin no se declara el uso), Sign in with Apple (`:107`), notificaciones (plugin `expo-notifications`, `:284`).
