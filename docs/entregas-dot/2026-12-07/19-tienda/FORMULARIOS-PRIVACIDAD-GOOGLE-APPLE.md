# Come Feliz · Seguridad de los datos / App Privacy

**Respuestas propuestas para producción, 7 dic 2026. NO ENVIAR** antes de cotejar APK/IPA de publicación, SDK, estados de consentimiento y configuración del servidor. El código consultado (`src/config.ts`, `app.config.ts`) mantiene `plansStore:false` y `coachMessages:false`; chat se habilita explícitamente para preview y su permiso de micrófono requiere `COME_FELIZ_CHAT=1`. No declarar capacidades inactivas como activas ni usar QA como prueba de producción. La foto con IA requiere servidor, créditos/compras y consentimiento específico; confirmar su activación. 
Fuentes del producto: `server/src/pages/legal.ts` (blob `ed34ed6`), `docs/PRIVACIDAD.md` (blob `da0b83d`), `src/config.ts`, `src/lib/ads.ts`, `app.config.ts`, `docs/TIENDAS.md`.

## Google Play · Seguridad de los datos
- **¿Recopila o comparte datos?** Sí para el escenario con AdMob y RevenueCat activos. ¿Cifrado en tránsito? Sí propuesto, sujeto a verificar todos los flujos y SDK, incluido Open Food Facts (OFF). No afirmar revisión independiente ni certificación sin informe.
- **¿Eliminación?** Si la app permite crear una cuenta, confirmar y probar el inicio de la solicitud en Ajustes y el enlace web público de eliminación antes de rellenar esas casillas. Documentar excepciones y plazos, incluyendo registros que deban conservarse y copias controladas por el usuario o coach.

| Tipo | Recopila / comparte | Finalidad y condición |
|---|---|---|
| Ubicación aproximada; interacciones; fallas y diagnósticos; IDs de dispositivo (AdMob) | Sí / Sí, para el flujo de AdMob que corresponda | Publicidad, análisis y prevención de fraude, según SDK. Inferencia por IP no implica GPS. No efímero. Verificar consentimiento y tráfico real si se deniega; ads no personalizados no significa cero datos. |
| IDs de usuario/dispositivo y token push | Sí al transmitirse / No cuando el proveedor actúa solo como encargado bajo excepción documentada, salvo publicidad descrita arriba | Funcionalidad, cuenta o seguridad. Incluye ID de compras, vinculación Apple/Google y hash de dispositivo si se usa. El token remoto solo si push está activo; los avisos locales no equivalen a push. |
| Historial de compras | Sí / No si RevenueCat solo actúa por instrucciones como proveedor | Funcionalidad, cuenta, fraude y análisis si se usan esas métricas. No seleccionar datos de tarjeta/banco si no están accesibles. Verificar llamadas antes de la primera compra. |
| Fotos (IA, solo si activa) | Sí en el formulario al transmitirse / depende del uso del proveedor | Opcional, funcionalidad. No declarar efímero salvo proceso solo en memoria para responder, incluyendo al proveedor. Consentimiento antes del envío; no confundir con fotos de progreso locales. |
| Salud/fitness, reportes IA, consultas remotas OFF | Sí para flujos activos; compartir según contrato y datos | Los resultados de foto IA, reportes y contadores persistentes no son efímeros. OFF: confirmar registros y caché de consultas/códigos; no asumir que un tercero público actúa como encargado. Diario, agua y medidas locales no se recopilan por existir localmente. |
| Mensajes, voz, PDF y datos de chequeos/planes | Revaluar si se habilitan | No invocar E2EE global: solo exime contenido que nadie salvo emisor/receptor puede leer; metadatos se evalúan aparte. El coach es destinatario y puede tener copia descifrada; cualquier texto enviado a Anthropic para borradores es un flujo aparte. |

Por tipo, marcar obligatorio si realmente no existe forma de usar la app sin ese envío. Verificar si el usuario inicia y entiende las transferencias a WhatsApp antes de aplicar una excepción. Separar respaldos exportados por el usuario, dictado del teclado y copias del SO del tratamiento de la app. Clasificar la IP de Cloudflare por uso y retención real, no como GPS.

## Apple · App Privacy
**¿Recopilan datos la app o sus socios?** Sí para el escenario con anuncios/compras. Apple no usa una casilla de «compartir» equivalente a Play: declara datos de la app y sus socios, usos, vinculación y rastreo. Revisar el informe de Xcode y los manifiestos. Si se usa seguimiento entre propiedades de distintas empresas, verificar ATT y bloquear rastreo/IDFA sin permiso; anuncios no personalizados todavía pueden tener telemetría.

| Tipo App Store Connect | Vinculado / rastreo propuesto | Usos |
|---|---|---|
| Coarse Location, Device ID, Advertising Data, Product Interaction (AdMob) | Vinculados si el SDK los asocia a dispositivo/cuenta. Rastreo por tipo solo cuando el uso real lo confirme; IDFA es candidato claro. | Third-Party Advertising y Analytics, según SDK. |
| Crash Data, Performance Data y Other Diagnostic Data | No vinculado solo si se confirma; no declarar rastreo en bloque. | Analytics o publicidad de terceros cuando se use para ello. |
| Purchases, User ID (RevenueCat/vinculación) | Sí / no en el flujo funcional. ID opaco no equivale a anónimo. | App Functionality y Analytics si se usan métricas. No declarar Payment Info si la app no accede a ello. |
| Device ID del token push si se activa | Sí / no en el flujo funcional. | App Functionality; marketing si existe realmente. |
| Photos or Videos, Health, Other User Content (IA), Search History (OFF) | Datos asociados a un identificador: vinculados. Verificar si la foto o consulta sigue accesible más allá del procesamiento en tiempo real antes de clasificar. | App Functionality; Analytics solo si hay uso real. |
| Emails or Text Messages, Audio Data, Other User Content (PDF), Health/Fitness | Si se habilitan y quedan accesibles al coach u otro socio, evaluar vínculo. No trasladar la excepción Play de E2EE. | App Functionality; servidor 12 meses texto y 90 días audio/PDF según el flujo descrito; copias descifradas de dispositivos pueden sobrevivir. |

## Cierre previo a envío
1. Claude confirma configuración por plataforma: anuncios/consentimiento, cobros, cuenta, OFF, foto IA, chat, voz/PDF, chequeos y push. Probar sin cuenta, con compras de prueba, con ATT aceptado/denegado y con perfil gratis/de pago. Usar datos ficticios.
2. Verificar borrado desde teléfono y solicitud web pública, operador/contacto, territorios, URL y retención de proveedores. Marcar iCloud/backup de iOS, EXIF y exclusiones como «a verificar» hasta probar. Confirmar declaración de apps de salud, edades y calificaciones en las consolas.
3. Alinear respuestas finales, política, ficha y binario. Revisión legal previa. Nada enviado.

Fuentes: [Google Data Safety](https://support.google.com/googleplay/android-developer/answer/10787469), [eliminación de cuentas](https://support.google.com/googleplay/android-developer/answer/13327111), [Apple App Privacy](https://developer.apple.com/app-store/app-privacy-details/), [Apple App Review](https://developer.apple.com/app-store/review/guidelines/), [AdMob Android](https://developers.google.com/admob/android/privacy/play-data-disclosure), [AdMob iOS](https://developers.google.com/admob/ios/privacy/data-disclosure).
