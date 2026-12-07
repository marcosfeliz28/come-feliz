# 19b · Seguridad de los datos y Privacidad de la app

**Corte: 7 de diciembre de 2026. Borrador para validar en las consolas, no enviar ni publicar.** Sustituye el formulario 19b anterior. Base: perfil `production` de la candidata 11 (`9fdedc7b`, identificado en el [dictamen de Claude](https://github.com/marcosfeliz28/come-feliz/blob/claude/expo-calorie-counter-app-8ltevm/docs/revisiones-dot/2026-12-07-PRIVACIDAD-Y-CORRECCIONES.md)). El dictamen y el código sostienen la clasificación documental, no prueban qué se empaquetó ni la configuración efectiva de SDK, proveedor o servidor. Completar el [checklist](CF-Correccion-19b-Checklist.md) antes de usar estas respuestas.

**Base de tienda:** diario local, anuncios AdMob en el nivel gratuito, RevenueCat, cuenta vinculada Apple/Google opcional, análisis de foto con consentimiento y reporte opcional, búsqueda externa Open Food Facts (OFF), servidor de Come Feliz en Cloudflare y salida voluntaria a WhatsApp. Las fichas de planes pueden verse con contenido de ejemplo (`plansPreview`), pero `plansStore=false` no habilita compras ni envío de formularios. Chat, fotos de chequeo, notificaciones remotas del coach y correo transaccional quedan fuera de la base; confirmar el binario y el servidor.

## Google Play · Respuestas de la base

**Recopila datos:** Sí. **Comparte datos:** Sí. **Cifrado en tránsito:** Sí (HTTPS, pendiente corroborar el release). **Creación de cuenta:** Sí, vinculación opcional Apple/Google. **Eliminación de cuenta:** Sí, Ajustes → «Eliminar cuenta vinculada» y ruta pública `/delete-account`, con URL de producción por confirmar. **Solicitud de borrado de datos:** Sí, también sin cuenta vinculada. **Revisión de seguridad independiente:** dejar la insignia sin solicitar.

| Tipo | Recopilado | Compartido | Opcional | Efímero | Propósito |
|---|---|---|---|---|---|
| Ubicación aproximada (AdMob; inferencia por IP) | Sí | Sí | No | No | Publicidad, análisis y prevención de fraude |
| Identificadores de dispositivo u otros (AdMob; ID funcional de compras) | Sí | Sí | No | No | Publicidad, análisis, prevención de fraude y funcionalidad |
| Interacciones con la app (AdMob) | Sí | Sí | No | No | Publicidad, análisis y prevención de fraude |
| Registros de fallos (AdMob) | Sí | Sí | No | No | Publicidad, análisis y prevención de fraude |
| Diagnóstico (AdMob) | Sí | Sí | No | No | Publicidad, análisis y prevención de fraude |
| Historial de compras (RevenueCat y servidor) | Sí | No | Sí | No | Funcionalidad |
| IDs de usuario (vinculación; identificador opaco) | Sí | No | Sí | No | Gestión de cuenta y funcionalidad |
| Fotos (análisis con Anthropic) | Sí | Sí, declaración conservadora | Sí | No | Funcionalidad |
| Información de salud (resultado nutricional de la foto y resumen voluntario recibido por Marcos) | Sí | No | Sí | No | Funcionalidad |
| Nombre (resumen voluntario recibido por Marcos; además, autenticación si llega en el token de Google) | Sí | No | Sí | No, declaración consolidada por el flujo de WhatsApp | Funcionalidad; Gestión de cuenta solo si se confirma `name` en el token |
| Dirección de correo electrónico (vinculación con Google; confirmar `email`) | Sí, propuesta pendiente de confirmar el campo | No | Sí | Sí, si se demuestra tratamiento solo en memoria para esa solicitud | Gestión de cuenta |
| Otro contenido generado (reporte opcional del resultado de la foto IA) | Sí | No | Sí | No | Funcionalidad |
| Historial de búsqueda dentro de la app (consulta remota de productos a OFF) | Sí | Sí, declaración conservadora | Sí | No | Funcionalidad |

**Resumen por WhatsApp.** La app prepara el nombre si está disponible, las fechas, las kcal, los macronutrientes, los días registrados y el agua; el peso solo se añade si la persona lo activa. La persona puede ajustar y revisar el texto, abre WhatsApp y decide si lo envía. Si lo envía, lo recibe Marcos Feliz, del equipo responsable de la app. El contenido no pasa por el servidor de Come Feliz. La excepción de Play para una transferencia iniciada por la persona corresponde a **compartición** y no elimina la **recopilación por el responsable que recibe**. Se proponen Nombre e Información de salud como recopilados, no compartidos, opcionales y para funcionalidad. El horario de atención es L–V 9:00–18:00 y sáb. 9:00–12:00; domingo sin atención (hora RD). Fuentes de implementación: `src/app/coach-send.tsx` y `src/lib/summary.ts`.

**Token Google.** El SDK puede adjuntar campos del perfil básico aunque la app no solicite ámbitos adicionales. El token íntegro viaja a `/v1/account/link`; el servidor verifica identidad y conserva el identificador opaco, no el nombre ni el correo según la revisión de código. Para Play, declarar los campos que realmente salgan del teléfono y, si solo se usan en memoria durante la solicitud, marcar dicho flujo como efímero. El nombre del token sería efímero si se confirma, pero el tipo **Nombre** se marca **No** en efímero al consolidarlo con el resumen de WhatsApp. En Apple no se añade una finalidad ni la categoría Email Address por este token si se comprueba que se descarta al atender la solicitud; Name sí se declara por el resumen. No enviar ni guardar el token íntegro en pruebas o informes. Fuentes: `src/lib/account.ts:55,199-202`, `server/src/routes/account.ts:13`, [OpenID Connect de Google](https://developers.google.com/identity/openid-connect/openid-connect) y las reglas de cada tienda indicadas al final.

**Open Food Facts y Anthropic.** Un código de barras va primero al servidor de Come Feliz. No se guarda el código; se limita el volumen con contadores por IP (48 h) y, si el producto no está, se consulta OFF. Las búsquedas por texto consultan OFF; la consulta y la IP de red salen sin ID de cuenta, compra o dispositivo añadido por la app. Se conserva la declaración de compartición para OFF sin asumir que actúa como proveedor bajo nuestras instrucciones ni que descarta de inmediato las peticiones. Para Anthropic se mantiene compartición de fotos como propuesta conservadora, separada del tratamiento del historial de compras por RevenueCat; el checklist explica la diferencia y qué evidencia permitiría aplicar la excepción de proveedor. La ausencia de almacenamiento de la foto en el servidor de Come Feliz no prueba que toda la cadena sea efímera.

**Borrado sin cuenta vinculada.** Solicitar por WhatsApp de soporte el borrado de los datos asociados al ID seudónimo de compras (`server/src/pages/legal.ts:125`); el correo solo puede ofrecerse como alternativa cuando se publique y se verifique su operación. Esto incluye pedir la revisión de reportes de IA, registros de análisis y contadores; confirmar la ejecución y alcance con soporte. También hay caducidad programada: registros de análisis cerrados y sin ajuste pendiente, normalmente 2–3 días; contadores diarios de uso 45 días; reportes IA 180 días (`server/src/lib/usage.ts`). La eliminación de la cuenta no borra de inmediato los registros de análisis ni estos contadores; caducan por separado. **«Borrar todos mis datos de este teléfono» solo borra datos locales: no borra nada del servidor y conserva la clave del teléfono.** Distinguir también las copias del SO y, cuando proceda, las conservaciones mínimas de compras.

## Apple · Respuestas de la base

**¿Recopilan datos la app o sus socios?** Sí. Introducir una respuesta por tipo, consolidando los usos reales.

| Tipo | Uso | Vinculado | Rastreo |
|---|---|---|---|
| Device ID | Third-Party Advertising, App Functionality | Sí | Sí |
| Coarse Location (AdMob) | Third-Party Advertising, Analytics | Sí | Sí |
| Advertising Data (AdMob) | Third-Party Advertising, Analytics | Sí | Sí |
| Product Interaction (AdMob) | Third-Party Advertising, Analytics | Sí | Sí |
| Crash Data (AdMob) | Analytics | No | No |
| Performance Data (AdMob) | Analytics | Sí | No |
| Other Diagnostic Data (AdMob) | Analytics | No | No |
| Purchases, User ID | App Functionality | Sí | No |
| Photos or Videos, Fitness, Other User Content (IA) | App Functionality | Sí | No |
| Health (resultado nutricional IA y resumen voluntario enviado a Marcos) | App Functionality | Sí | No |
| Contact Info → Name (resumen voluntario recibido por Marcos) | App Functionality | Sí | No |
| Search History (búsqueda remota OFF) | App Functionality | No | No |

Para AdMob, esta propuesta consolida el flujo con ATT autorizado donde es aplicable y usa una clasificación conservadora de vínculo para los datos que viajan junto al Device ID usado para rastreo. No implica rastreo si la persona denegó ATT. La guía de AdMob describe fallos no asociados a la persona y métricas de rendimiento asociadas; comprobar versión, manifiesto, finalidades publicitarias y comportamiento efectivo antes de confirmar las filas de diagnóstico. El correo o nombre de un token que solo se utiliza para la petición en tiempo real y se descarta no genera por sí solo una declaración de recopilación en Apple; esto no modifica la fila Name del resumen voluntario.

## Variante futura · No declararla como activa en el binario base

| Activación | Qué declarar si se habilita |
|---|---|
| Chat y notas de voz | Play: mensajes y grabaciones de voz recopilados, opcionales, funcionalidad; comprobar la excepción aplicable a contenido cifrado entre extremos sin acceso del desarrollador o intermediarios y no extenderla al asistente. Apple: Emails or Text Messages y Audio Data, vinculados, sin rastreo, App Functionality. Retención de referencia: texto 365 días; voz 90 días. `COME_FELIZ_CHAT=1` puede incluir permiso de micrófono; confirmar configuración y consentimiento. |
| Formularios y fotos de chequeo | Play: Información de salud y **Fotos**, recopiladas, opcionales, funcionalidad; determinar compartición con el mapa de destinatarios y contratos. Apple: Health, Fitness y Photos or Videos según flujo; vinculados, sin rastreo, App Functionality. Las fotos se almacenan cifradas en servidor 90 días; verificar también borrado con la cuenta. El formulario de salud no tiene borrado automático por plazo: se elimina con «Borrar mis datos del plan» o al eliminar la cuenta. |
| PDF y versiones del plan | Play: Otro contenido, recopilado, opcional, funcionalidad. Apple: Other User Content, vinculado, sin rastreo, App Functionality. PDF de plan: 90 días; distinguir las versiones del plan y su borrado con el plan o la cuenta del vencimiento de archivos, y aclarar que las copias descargadas se gestionan aparte. |
| Notificaciones remotas del coach mediante Expo push | Play: identificadores del dispositivo recopilados, opcionales, funcionalidad. Apple: Device ID recopilado, vinculado, App Functionality. Se activa por preferencia. Destinatarios: Expo y, según la plataforma, Apple (APNs) o Google (FCM). |
| Correo transaccional optativo | Apple: Email Address vinculado, App Functionality. Play: dirección de correo electrónico recopilada, opcional y funcionalidad (no implica tratamiento efímero). Evaluar compartición conforme al contrato; usar mensajes genéricos que dirijan a la app. |
| Asistente de la Central | Cuando el coach activa esta función, la Central envía texto descifrado y el nombre del cliente a nuestro servidor. El servidor no guarda ese material; intenta retirar nombres, correos, teléfonos y otros identificadores antes de remitir el texto a Anthropic. No es garantía de anonimato ni de retención cero por el proveedor. No aplicar la excepción de cifrado de Play al envío del asistente; revalidar mensajes/otro contenido y aviso, base/permiso, contrato y retención efectiva antes de habilitarlo. |

**Quién recibe los datos de coaching si estas funciones se activan:** Marcos Feliz, Coach de fitness y de transformación, y Génesis Vargas, Coach de fitness y de transformación, pueden acceder desde la Central al chat, el formulario, las fotos y los planes en el alcance revisado. El asistente añade el flujo mediante nuestro servidor hacia Anthropic. Evidencia citada por el dictamen: `server/src/lib/coaches.ts:1-5`, `server/src/lib/usage.ts`, `server/src/lib/planStore.ts:349,357`, `coach-app/src/assistantMain.ts:12,240` y `server/src/lib/assistant.ts:106-109`.

**Fuentes oficiales consultadas el 7 de diciembre de 2026:** [Google Play Data safety](https://support.google.com/googleplay/android-developer/answer/10787469), [Google Play: eliminación de cuentas](https://support.google.com/googleplay/android-developer/answer/13327111), [OpenID Connect de Google](https://developers.google.com/identity/openid-connect/openid-connect), [Apple App Privacy Details](https://developer.apple.com/app-store/app-privacy-details/), [Apple App Review §5.1](https://developer.apple.com/app-store/review/guidelines/#privacy), [AdMob Android](https://developers.google.com/admob/android/privacy/play-data-disclosure) y [AdMob iOS](https://developers.google.com/admob/ios/privacy/data-disclosure).
