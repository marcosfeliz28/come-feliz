# 19b · Seguridad de los datos y Privacidad de la app

7 de diciembre de 2026. Sustituye el formulario 19b de `chatgpt/entrega-total`. Base documental de tienda de candidata 9 según la revisión `docs/revisiones-dot/2026-12-07-DOCUMENTOS.md` (blob `5d6e9ec5`) y los mapas `docs/TIENDAS.md` y `docs/PRIVACIDAD.md`. Alcance: `plansStore=false`, chat apagado, `coachMessages=false`, correo transaccional apagado. Incluye diario local, AdMob en gratis, RevenueCat, vinculación Apple/Google opcional, foto con IA, Open Food Facts, Cloudflare y salida voluntaria a WhatsApp. Aplicar a la compilación final después de completar [el checklist separado](CF-Correccion-19b-Checklist.md).

## Google Play · Respuestas de la base

**Recopila datos:** Sí. **Comparte datos:** Sí. **Cifrado en tránsito:** Sí (HTTPS). **Solicitud de borrado de datos:** Sí. **Creación de cuenta:** Sí, mediante vinculación opcional con Apple o Google. **Eliminación de cuenta:** Sí, en Ajustes → «Eliminar cuenta vinculada» y en la ruta pública `/delete-account` del dominio de producción. **Borrado local:** Ajustes → «Borrar todos mis datos de este teléfono». **Revisión de seguridad independiente:** No. **Certificación:** No. La acción en la app elimina de inmediato la cuenta vinculada (no las compras ni el diario local). El borrado local requiere doble confirmación y escribir una palabra; desinstalar también elimina el almacenamiento local de la app. En `/delete-account`, secciones «Qué se borra / Qué se conserva»: se eliminan vínculo y los datos asociados descritos en esa página; se conservan las compras, el registro mínimo antiduplificación y los registros de dispositivos quitados que describe la política. No sustituir la URL por un dominio provisional.

| Tipo | Recopilado | Compartido | Opcional | Propósito |
|---|---|---|---|---|
| Ubicación aproximada (AdMob, inferencia por IP) | Sí | Sí | No | Publicidad, análisis y prevención de fraude |
| Identificadores de dispositivo u otros (AdMob; ID funcional de compras) | Sí | Sí | No | Publicidad, análisis, prevención de fraude y funcionalidad |
| Interacciones con la app (AdMob) | Sí | Sí | No | Publicidad, análisis y prevención de fraude |
| Registros de fallos (AdMob) | Sí | Sí | No | Publicidad, análisis y prevención de fraude |
| Diagnóstico (AdMob) | Sí | Sí | No | Publicidad, análisis y prevención de fraude |
| Historial de compras (RevenueCat y servidor) | Sí | No | Sí | Funcionalidad |
| IDs de usuario (vinculación) | Sí | No | Sí | Gestión de cuenta y funcionalidad |
| Fotos (análisis opcional con Anthropic) | Sí | Sí | Sí | Funcionalidad |
| Información de salud (resultado nutricional de la foto) | Sí | No | Sí | Funcionalidad |
| Otro contenido generado (reporte opcional de la foto IA) | Sí | No | Sí | Funcionalidad |
| Historial de búsqueda dentro de la app (consulta remota de productos a OFF) | Sí | Sí | Sí | Funcionalidad |

Procesamiento efímero: No en las filas declaradas. AdMob opera en el nivel gratuito. RevenueCat figura como proveedor de servicio para el historial de compras. Para OFF, la consulta remota y la IP de red salen sin identificadores de cuenta, compra o dispositivo añadidos por la app. La selección conservadora evita presumir que OFF actúa por instrucciones de Come Feliz o que elimina las peticiones inmediatamente. WhatsApp es el respaldo de atención (L–V 9–18, sábado 9–12, domingo libre, hora RD). La persona revisa y envía el mensaje desde su propia cuenta, fuera del servidor de Come Feliz. Se aplica a esa salida iniciada por el usuario la excepción de compartición de Play.

## Apple · Respuestas de la base

**¿Recopilan datos la app o sus socios?** Sí. Introducir una respuesta por tipo y consolidar los usos de sus flujos.

| Tipo | Uso | Vinculado | Rastreo |
|---|---|---|---|
| Device ID | Third-Party Advertising, App Functionality | Sí | Sí |
| Coarse Location y Advertising Data (AdMob) | Third-Party Advertising, Analytics | No | Sí |
| Product Interaction (AdMob) | Third-Party Advertising, Analytics | No | Sí |
| Crash Data, Performance Data, Other Diagnostic Data (AdMob) | Analytics | No | No |
| Purchases, User ID | App Functionality | Sí | No |
| Photos or Videos, Fitness, Other User Content (IA) | App Functionality | Sí | No |
| Search History (búsqueda remota OFF) | App Functionality | No | No |
| Health (resumen de salud que la persona decide enviar al coach por WhatsApp) | App Functionality | Sí | No |

Para Device ID se usa la respuesta consolidada conservadora. TIENDAS clasifica además Coarse Location y Advertising Data como rastreo, mientras la revisión pide limitarlo a IDFA. Se mantiene la declaración conservadora de TIENDAS en esta propuesta hasta cotejar finalidades y enlace con datos de terceros por tipo. La casilla de rastreo de esta propuesta refleja el flujo con ATT autorizado, no prueba rastreo cuando se deniega. Mantener la declaración de uso funcional del ID de compras separada en el mapa técnico. No basta identificar si el SDK transmite un dato: verificar si lo enlaza para publicidad/medición de terceros conforme a Apple. La fila Health sigue TIENDAS para la entrega voluntaria del resumen al coach.

## Variante futura · features apagadas en la base

| Activación | Revisión adicional en las consolas |
|---|---|
| Mensajes remotos del coach mediante Expo push | Play: identificadores del dispositivo recopilados, opcionales, funcionalidad. Apple: Device ID recopilado, vinculado, funcionalidad. El flujo push se activa por preferencia de la persona. Destinatarios: Expo, Apple (APNs) y Google (FCM), según plataforma. |
| Correo transaccional optativo (perfil futuro con encargado contractual DPA y sin usos propios) | Play: Email address, Recopilado Sí, Compartido No (encargado por instrucciones), Opcional Sí, Funcionalidad, No efímero. Apple: Contact Info → Email Address, Vinculado Sí, Rastreo No, App Functionality. En el perfil base no declarar este flujo. No activar otro modelo de tratamiento bajo esta respuesta. |
| Chat, planes y chequeo | Play: mensajes, voz, otro contenido (PDF) e información de salud (formulario/chequeo), recopilados, opcionales, funcionalidad. Apple: Emails or Text Messages, Audio Data, Other User Content, Health y Fitness, vinculados, sin rastreo, App Functionality. El mapa indica 12 meses para texto y 90 días para audio y PDF. Las copias descargadas se administran por separado. El micrófono se compila con `COME_FELIZ_CHAT=1`. |
| Asistente de la Central | El chat cifra el contenido entre sus extremos. El coach puede ver una copia descifrada en la Central. El asistente envía extractos de texto descifrado a Anthropic cuando se usa, un flujo de mensajes compartidos con finalidad funcional que requiere su propia revisión de aviso, permiso, contrato y retención. La excepción de cifrado de Play no se aplica a ese flujo. |

## Registro de verificación y decisión de envío

- **Cotejado en documentación y servidor:** `/delete-account`, vínculo opcional, envío OFF sin identificadores añadidos, periodo base de resultado IA de 2–3 días (excepciones según la política), 12 meses/90 días del chat y destinos Expo/APNs/FCM; cifrado del transporte y salidas de texto descifrado documentados por separado.
- **No confirmado:** host final público de borrado, política de retención de OFF aplicable a peticiones API, ni captura de SDK firmado que establezca la combinación por categoría con ATT aceptado y denegado. Esta tabla fija una sola opción de revisión en cada fila; no equivale a attestación del binario final. No enviar a tienda hasta verificar estos tres extremos y el checklist. La excepción de anonimización de Play requiere disociación completa; una IP no se declara por sí sola como ubicación sin comprobar su uso. Contacto de marca propuesto: `soporte@<dominio-oficial>` (buzón pendiente de elección y verificación; nunca poner el correo personal como remitente).

Referencias oficiales consultadas el 7 de diciembre de 2026: [Google Play Data safety](https://support.google.com/googleplay/android-developer/answer/10787469), [Google Play borrado de cuenta](https://support.google.com/googleplay/android-developer/answer/13327111), [Apple App Privacy Details](https://developer.apple.com/app-store/app-privacy-details/), [Apple App Review §5.1](https://developer.apple.com/app-store/review/guidelines/#privacy), [AdMob Android](https://developers.google.com/admob/android/privacy/play-data-disclosure), [AdMob iOS](https://developers.google.com/admob/ios/privacy/data-disclosure).
