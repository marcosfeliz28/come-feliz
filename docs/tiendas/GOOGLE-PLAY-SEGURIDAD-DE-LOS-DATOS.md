BORRADOR, PENDIENTE DE ABOGADO. No publicar sin revisión legal.

# Google Play · «Seguridad de los datos» (respuestas listas, p097)

Código: `cand39` (`ea184d28`). Alcance: **binario de tienda 1.0** = perfil `production` de `eas.json:78-85` (solo `EXPO_PUBLIC_API_URL`; sin `EXPO_PUBLIC_CHAT_ENABLED` ni `PLANS_PREVIEW`) → `chat` apagado (`src/config.ts:212`), `plansStore` apagado (`:202`), `coachMessages` apagado (`:187`), micrófono bloqueado (`app.config.ts:150`). La variante con planes y chat va en la sección C y **no se declara hasta encenderla**.
Claves de RevenueCat, AdMob, banner y Google Sign-In vienen de variables de EAS (`app.config.ts:16,71,84`; `src/config.ts:84-87,116-117`): **NO VERIFICADO** que el binario final las lleve. Si faltan, RevenueCat no se configura (`purchases.ts:76`) y no hay anuncios (`ads.ts:120-124`); aun así el SDK va dentro, así que se declara igual.
Criterio: lo que sale del teléfono hacia nosotros o un tercero = «recopilado»; a un tercero que no sea nuestro proveedor = «compartido». Anthropic y RevenueCat se marcan «compartido» por prudencia (decisión de las rondas 1 y 3): **[ABOGADO]** si Play los acepta como proveedor de servicios.

## A. Preguntas generales

| Pregunta | Respuesta | Evidencia |
|---|---|---|
| ¿Recopila o comparte datos de usuario? | **Sí** | Filas de B |
| ¿Cifrado en tránsito de todos los datos? | **Sí** | Servidor: la app solo acepta `https://` (`src/config.ts:36-39`); Open Food Facts `https://` (`openfoodfacts.ts:10`); AdMob usa TLS según Google (`developers.google.com/admob/android/privacy/play-data-disclosure`). **NO VERIFICADO**: tráfico real de RevenueCat y Google Sign-In (documentación de cada uno) |
| ¿Pueden los usuarios pedir que se borren sus datos? | **Sí** | En la app: Ajustes → «Eliminar cuenta vinculada» (`src/i18n/es.ts:1654`) y «Borrar todos mis datos de este teléfono» (`:1598`; con servidor para quien no tiene cuenta: `server/src/lib/accounts.ts:347-357`, `src/lib/deleteAllData.ts:64-75`). Sin la app: `/delete-account` (`legal.ts` `deleteEs`) por correo o WhatsApp. Aviso: quedan copias del servidor hasta 14 días (`server/src/lib/backup.ts:18`) |
| URL de eliminación de cuenta | `https://come-feliz-server.marcosfeliz.workers.dev/delete-account` | `src/config.ts:54,77`; **NO VERIFICADO** que Play Console lo acepte (sin cuentas de consola) |
| Datos que se borran / conservan | Borra: cuenta, planes, chat, formularios, reportes de IA, push. Conserva: registro mínimo de compras, créditos por compra, hash de teléfonos quitados, contadores sin contenido (45 días, etc.) | `legal.ts` `deleteEs`; `usage.ts:80-115` |
| ¿Revisión de seguridad independiente? | **No declarar** | No hay evidencia en el repo |
| ¿Cumple la política de Familias? | No aplica: 18+ | `src/lib/validate.ts:43`; casilla en `src/components/ProfileForm.tsx` |
| ¿Anuncios? / ID de publicidad | **Sí** / **Sí** (publicidad o marketing, analítica, prevención de fraude) | `app.config.ts:297-308,145-148`; AdMob disclosure (ver ANUNCIOS-ADMOB-Y-PERMISOS.md) |
| Apps de salud | Marcar «Actividad física» y «Nutrición y control de peso»; **no** Health Connect, **no** dispositivo médico | `package.json` sin librerías de salud; `docs/revisiones-dot/2026-12-08-LOTE3-Y-PRIVACIDAD.md` §6.1 |

## B. Tipos de datos (1.0 de tienda)

| Categoría → tipo | Recopila | Comparte | Opcional | Propósito | Efímero | Evidencia |
|---|---|---|---|---|---|---|
| Fotos y videos → Fotos | Sí | Sí (Anthropic) | **Sí** (solo si pides analizar y aceptas el permiso) | Funcionalidad de la app | **No marcar** | Envío: `src/lib/api.ts:129`; permiso previo `src/lib/aiConsent.ts:8-35`, `src/app/photo.tsx:137`; no se guarda en servidor: `server/migrations/0002_hardening.sql:3-4`. Retención de Anthropic: **NO VERIFICADO: falta el contrato o la consola de Anthropic** |
| Salud y estado físico → Estado físico / Información de salud (resultado nutricional) | Sí | No | Sí | Funcionalidad | No | `ai_requests` 2 días (`usage.ts:89`); `ai_reports.result` 180 días (`0014_ai_reports.sql:11`). **NO VERIFICADO: cuál de las dos categorías corresponde a «calorías y macros estimados»** |
| Información financiera → Historial de compras | Sí | Sí (RevenueCat) | Sí (solo quien compra) | Funcionalidad | No | `purchases.ts:85`; `credit_pools`, `docs/PRIVACIDAD.md` §2; RevenueCat se configura al arrancar si hay clave (`startup.ts:47`) |
| Información personal → ID de usuario (ID anónimo `cf_…`; ID opaco de Apple/Google si vinculas) | Sí | Sí (RevenueCat, el ID anónimo) | ID anónimo: No; cuenta vinculada: Sí | Funcionalidad, gestión de cuenta | No | `src/lib/identity.ts:32` (id = hash de la clave pública); `server/migrations/0007_accounts.sql:6-20` |
| Información personal → Dirección de correo | **NO VERIFICADO: falta comprobar el contenido real del token de Google.** Conservador: recopilado, efímero, solo si vinculas con Google | No | Sí | Gestión de cuenta | Sí | La app pide `scopes: []` (`account.ts:202`) pero el SDK incluye perfil básico (comentario `account.ts:55`); el servidor no lo guarda (`server/src/routes/account.ts:13`) |
| Información personal → Nombre | Igual que el correo | No | Sí | Gestión de cuenta | Sí | Igual; Apple: `requestedScopes: []` (`account.ts:187`) |
| Identificadores de dispositivo u otros (ID de publicidad, ID del conjunto de apps, ID anónimo de RevenueCat) | Sí | Sí (Google AdMob, RevenueCat) | No (el ID de publicidad el usuario puede borrarlo) | Publicidad, analítica, prevención de fraude, funcionalidad | No | AdMob: `ads.ts:140`; Google lo lista como no opcional salvo ID de publicidad (disclosure de AdMob); `AD_ID` no bloqueado (`app.config.ts:145-151`) |
| Ubicación → Ubicación aproximada | Sí (IP→ubicación general, AdMob) | Sí (AdMob) | No | Publicidad, analítica, fraude | No | AdMob lista la IP «para estimar ubicación general». **NO VERIFICADO: en qué casilla de Play va la IP** (Google la pone aparte en su tabla) |
| Actividad en la app → Interacciones con la app | Sí (AdMob) | Sí | No | Publicidad, analítica, fraude | No | Disclosure de AdMob |
| Actividad en la app → Otro contenido generado por el usuario (reporte de un resultado de la IA) | Sí, solo si lo envías | No | Sí | Funcionalidad | No | `src/lib/api.ts:310`; `0014_ai_reports.sql:5-13`; 180 días `usage.ts:104` |
| Actividad en la app → Historial de búsqueda en la app | **NO VERIFICADO**: el texto de «buscar en productos de supermercado» va a Open Food Facts (`openfoodfacts.ts:162`) y el código de barras a nuestro servidor (`products.ts:75`) sin guardarse. Recomendación prudente: declarar el texto buscado como compartido (Open Food Facts), opcional, funcionalidad | | | | | |
| Información y rendimiento de la app → Registros de fallos / Diagnóstico | Sí (AdMob) | Sí | No | Analítica, fraude | No | Disclosure de AdMob. La app no tiene SDK propio de fallos ni analítica (`package.json`: sin Firebase, Sentry ni Crashlytics) |
| Salud → resumen por WhatsApp (nombre + calorías/macros) | **Sí, conservador** | No (lo envías tú desde tu WhatsApp; no pasa por nuestro servidor) | Sí | Funcionalidad | No | `src/app/coach-send.tsx:45` (solo con escalón Coach antiguo `access.ts:89`): en una instalación nueva no se puede enviar. **[ABOGADO]** si Play lo cuenta como recopilado; Marcos puede quitarlo si no hay compradores de ese escalón |

**No se recopila en la 1.0:** mensajes, audio, archivos, contactos, calendario, ubicación precisa, fotos de revisión, formulario de salud (todo apagado: `config.ts:187,202,212`; `RECORD_AUDIO` bloqueado `app.config.ts:150`). El diario, peso, medidas, fotos de progreso y «Mis suplementos» **no salen del teléfono** (`src/db/schema.ts`; `docs/PRIVACIDAD.md` §1). La copia de seguridad de Google del diario la hace Google (`plugins/withBackupRules.js:38-46`): **NO VERIFICADO** en la guía de Google que no deba declararse.

## C. Variante con planes y chat (declarar el día que se encienda)

| Tipo | Recopila | Comparte | Opcional | Propósito | Evidencia |
|---|---|---|---|---|---|
| Mensajes → Otros mensajes (texto del chat, cifrado E2E; lo leen los 2 coaches) | Sí | No | Sí | Funcionalidad | `server/migrations/0015_chat.sql:12-22`; `usage.ts:106` (365 días) |
| Audio → Notas de voz | Sí | No | Sí | Funcionalidad | `usage.ts:107` (90 días); permiso solo con `COME_FELIZ_CHAT=1` (`app.config.ts:93,150,262-274`) |
| Fotos → fotos de la revisión semanal | Sí | No | Sí (`checkin.tsx:98`) | Funcionalidad | `usage.ts:114` (90 días) |
| Salud → formulario de salud y medidas | Sí | No | Sí | Funcionalidad | `server/src/routes/intake.ts`; `0018_plan_intakes.sql` |
| Archivos → PDF del plan | Sí | No | No | Funcionalidad | `usage.ts:112,168-179` |
| Dispositivo u otros IDs → token de notificaciones | Sí (Expo, Apple/Google) | Sí | Sí (interruptor) | Funcionalidad | `src/lib/coachMessages.ts:65`, `chatPush.ts:36`, `usage.ts:100` |
| Actividad → progreso del plan (marcas) | Sí | No | No | Funcionalidad | `plan_marks` (`planStore.ts:111`) |

Cifrado de extremo a extremo: Play no lo exime de «recopilado» porque los coaches sí pueden leerlo. **NO VERIFICADO** si Play acepta marcar «cifrado en tránsito» y aclarar E2E: leer la guía vigente.
Copias del servidor: `backup.ts:23-45` guarda formularios, planes y mensajes cifrados 14 días; no cambia las respuestas, sí la de borrado.

## D. Qué falta (NO VERIFICADO)
1. Variables de EAS reales (RevenueCat, AdMob, Google Sign-In).
2. Manifiesto compilado (Bundle Explorer): la lista de permisos viene de la configuración y de los manifiestos de las librerías (`node_modules/*/AndroidManifest.xml`).
3. Retención de Anthropic; guía vigente de RevenueCat (no se leyó aquí).
4. Casillas de IP/ubicación e historial de búsqueda en Play Console.
