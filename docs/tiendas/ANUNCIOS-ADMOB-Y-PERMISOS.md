BORRADOR, PENDIENTE DE ABOGADO. No publicar sin revisión legal.

# Declaración de anuncios (AdMob) y permisos (p097)

Código: `cand39` (`ea184d28`). Fuentes externas leídas el 13 dic 2026: guías de AdMob para Play y para iOS (`developers.google.com/admob/.../play-data-disclosure` y `.../ios/privacy/data-disclosure`). Nada se verificó en un teléfono ni con una consola.

## 1. Anuncios

| Pregunta / declaración | Respuesta | Evidencia |
|---|---|---|
| ¿La app contiene anuncios? | Sí, banner de Google AdMob, solo mientras nada comprado los quita | `src/components/AdBanner.tsx:54`; `src/lib/startup.ts:102`; banners solo en Hoy y Progreso (`docs/revisiones-dot/2026-12-08-LOTE3-Y-PRIVACIDAD.md` §6.1) |
| ¿Quién deja de verlos? | Macros Avanzada, Rutina Avanzada, Versión completa, plan o reto en curso, escalones antiguos | `AdBanner.tsx:40-43`; `src/lib/access.ts` |
| Sin ID de bloque de banner (build sin anuncios) | No se pide formulario, ni ATT, ni se inicia el SDK | `ads.ts:120-124`, `startup.ts:102` |
| Consentimiento | Formulario UMP de Google donde se exige, antes de todo | `ads.ts:127`; reabrir: `ads.ts:157` («Privacidad de anuncios») |
| ATT en iPhone | Solo si UMP permite pedir anuncios; si no se acepta: no personalizados | `ads.ts:129-134`, `AdBanner.tsx:67`; texto `app.config.ts:293-294` |
| Android | Sin ATT; anuncios personalizados por defecto; el usuario puede borrar el ID de publicidad | `ads.ts:29` (`trackingAllowed = Platform.OS !== 'ios'`). **NO VERIFICADO**: si UMP muestra el formulario a un usuario dominicano |
| Clasificación de contenido | La app pide solo anuncios G | `ads.ts:136-139` (antes de `initialize()`). La clasificación en la consola de AdMob es tarea de Marcos: **NO VERIFICADO** |
| Medición | Se retrasa hasta `initialize()` | `app.config.ts:304-306` (`delayAppMeasurementInit`) |
| Reportar anuncio (Apple 2.5.18) | Enlace «Reportar este anuncio» solo en iPhone, abre el correo (o soporte) | `AdBanner.tsx:22-37,59,71-81` |
| SKAdNetwork | 50 identificadores de Google | `app.config.ts:17-69` |
| Público | 18+; no dirigido a niños | `src/lib/validate.ts:43` |
| Datos que AdMob recopila (Google, Play) | IP, interacciones con el producto, diagnóstico, ID de dispositivo/cuenta (ID de publicidad, ID del conjunto de apps); todo con TLS; propósito: publicidad, analítica, prevención de fraude | Disclosure de AdMob para Android. No dice efímero |
| Datos que AdMob puede recopilar (Apple) | Fallos, rendimiento, ID de dispositivo, datos de publicidad, ubicación aproximada, interacción con producto | Disclosure de AdMob para iOS (SDK 13.12.0 en la página; el de la app es 13.6.0 según `AdBanner.tsx:15`: **NO VERIFICADO** si la lista cambia) |
| Política de la app (texto) | §5 de la política y `privacyInfo.leave3` | `src/i18n/es.ts:2884` |

Tarea abierta: el texto de `legal.ts` dice «en República Dominicana no se exige el formulario»; el código no lo decide. Quitar o probar.

## 2. Permisos

### Android (config + manifiestos de las librerías en `node_modules`; **NO VERIFICADO** contra el manifiesto compilado)
| Permiso | Origen | Uso | Estado |
|---|---|---|---|
| `INTERNET`, `ACCESS_NETWORK_STATE`, `WAKE_LOCK` | `react-native-google-mobile-ads` (manifest); `INTERNET` también expo-file-system/video | Servidor, anuncios, compras | Se queda |
| `CAMERA` | expo-camera `app.config.ts:255`, image-picker | Escáner y fotos de comidas | Se queda |
| `READ_/WRITE_EXTERNAL_STORAGE` (`maxSdkVersion=32`) | image-picker, file-system | Selector de fotos en Android 12 o menos | Se queda |
| `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED` | expo-notifications `app.config.ts:284` | Recordatorios locales | Se queda |
| `VIBRATE` | expo-haptics | Vibración | Se queda |
| `com.android.vending.BILLING` | react-native-purchases (lo añade en compilación; no está en su manifest fuente) | Compras | **NO VERIFICADO** |
| `AD_ID` y `ACCESS_ADSERVICES_AD_ID` | SDK de anuncios (play-services-ads) | ID de publicidad | Se queda: obliga a declarar el ID de publicidad (`app.config.ts:145`) |
| `ACCESS_ADSERVICES_TOPICS`, `ACCESS_ADSERVICES_ATTRIBUTION` | SDK de anuncios | — | **Bloqueados** (`app.config.ts:146-149`) |
| `RECORD_AUDIO` | expo-audio | Notas de voz del chat | **Bloqueado** salvo `COME_FELIZ_CHAT=1` (`:93,150`) |
| `SYSTEM_ALERT_WINDOW` | plantilla de desarrollo | — | **Bloqueado** (`:147`) |
| `MODIFY_AUDIO_SETTINGS` | expo-audio | Solo build con chat | Solo con el chat |

Sin ubicación, contactos, calendario, Health Connect, Face ID (`app.config.ts:230` `faceIDPermission: false`). Módulos propios: `external-viewer` (abre el PDF de planes en otra app), `secure-screen`, `backup-exclusion`: **NO VERIFICADO** qué permisos añaden (no leí su manifiesto fuente).

### iOS
| Clave | Texto | Evidencia |
|---|---|---|
| `NSCameraUsageDescription` | «usa la cámara para escanear códigos de barras y tomar fotos de tus comidas» | `app.config.ts:255`; `locales/es.json:4` |
| `NSPhotoLibraryUsageDescription` | «usa tus fotos para analizar las comidas que elijas» | `:278`; `locales/es.json:5` |
| `NSPhotoLibraryAddUsageDescription` | Guardar la tarjeta para compartir | `:111` |
| `NSUserTrackingUsageDescription` | Anuncios más relevantes; puedes decir que no | `:293-294` |
| `NSMicrophoneUsageDescription` | Solo build con chat | `:262-274`; `locales/es.json:8` (cadena presente aunque no se declare) |
| Sign in with Apple | `usesAppleSignIn: true` | `:107` |
| Notificaciones push | `expo-notifications` | `:284`; sin tokens en 1.0 (`config.ts:187,212`) |

## 3. Qué falta
Manifiesto Android compilado, informe de privacidad de Xcode, IDs de AdMob y clasificación G en consola, comportamiento del formulario UMP en RD, y revisar de nuevo ambas guías de AdMob al subir de versión.
