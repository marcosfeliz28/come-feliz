# Mapa de datos de Come Feliz

Qué datos maneja la app, quién los recibe, para qué, si quedan vinculados a la persona, cuánto se
guardan y cómo se borran. Es la base de la política de privacidad (`server/src/pages/legal.ts`) y de
las respuestas de las tiendas ([TIENDAS.md](TIENDAS.md)). Si cambia el código o un proveedor, cambia
primero esta tabla. Estado: 3 de octubre de 2026, rama `claude/expo-calorie-counter-app-8ltevm`.

**Copia de seguridad del propio teléfono** (no es el respaldo de Come Feliz). Decisión del dueño del 3 de
octubre de 2026: que cada persona pueda recuperar su diario y sus fotos, dentro de las reglas de Apple y
Google. La hacen Apple o Google en la cuenta de la persona; nosotros no la recibimos. **Cambio del 5 de
octubre de 2026 (V11):** en iPhone, el diario y las fotos quedan fuera de la copia de iCloud y de la del
ordenador, porque la regla 5.1.3 de Apple no deja guardar datos personales de salud en iCloud. Se pasan
a otro iPhone con el respaldo de Come Feliz.

| Qué | iPhone (iCloud) | Android: copia de Google | Android: de teléfono a teléfono |
|---|---|---|---|
| Diario (`SQLite/comefeliz.db` y su `-wal`) | **No** (carpeta `SQLite` marcada) | Sí, solo con cifrado de extremo a extremo (bloqueo de pantalla) | Sí |
| Fotos de progreso (`progreso/`) | **No** (carpeta marcada) | No (Google guarda como mucho 25 MB por app y, si se pasa, deja de copiarla entera) | Sí |
| Fotos «para anotar después» (`por-anotar/`) | **No** (carpeta marcada) | No | No |
| Copia para deshacer una restauración (`respaldos/`) | **No** (carpeta marcada) | No | No |
| Clave del dispositivo (SecureStore / Keychain) | No (`THIS_DEVICE_ONLY`) | No | No |
| Lista de alimentos genéricos (7 MB) | No: está en la carpeta de caché | No | No |

- iPhone: al abrir la base, `src/lib/backupExclusionNative.ts` marca esas carpetas con
  `isExcludedFromBackup` (módulo propio `modules/backup-exclusion`). Una carpeta marcada cubre lo que se
  guarde dentro después. **A VERIFICAR** en la compilación de iOS y en un iPhone.
- Android: `plugins/withBackupRules.js` (reemplaza las reglas de `expo-secure-store`). iPhone: la lista
  genérica vive en `Library/Caches` (`genericDbDirectory` en `src/lib/genericFoods.ts`), como pide Apple
  para lo que la app puede volver a crear.
- Cualquier foto de progreso se puede guardar donde la persona quiera con su botón de compartir (hoja de
  compartir del sistema; la app no pide permiso de galería en Android).
- En el teléfono nuevo, la clave del dispositivo es otra. La app lo nota (`src/lib/deviceBinding.ts`) y
  borra los valores que solo valían para el teléfono anterior (`DEVICE_ONLY_KV`): cuenta vinculada,
  compras y fechas de Coach guardadas, consentimiento de IA, recordatorios programados, copia para
  deshacer. Las compras se comprueban otra vez y el consentimiento se vuelve a pedir.
- Leído en la configuración y probado con pruebas automáticas; **A VERIFICAR en teléfonos reales**:
  restaurar desde iCloud, desde Google y de teléfono a teléfono.

**Criterio de «vinculado»:** un dato se declara vinculado si viaja o se guarda junto a un identificador
que permite relacionarlo con una persona, un dispositivo o una compra: el ID anónimo de compras, la
cuenta vinculada con Apple o Google, o el ID de publicidad. «Anónimo» no basta para declarar «no
vinculado»; tampoco «se procesa para dar la función».

## 1. En el teléfono (no sale de él)

| Dato | Dónde | Retención | Borrado |
|---|---|---|---|
| Diario, recetas, alimentos propios, agua, peso, perfil (incluido el nombre opcional), metas, ajustes, borradores de recetas | SQLite local | Hasta que la persona los borre o desinstale | Desinstalar o borrar datos de la app. Los respaldos que exporta la persona quedan donde ella los guarde (archivo, iCloud Drive, Google Drive…): no los controlamos |
| Clave privada del dispositivo (Ed25519) | SecureStore / Keychain / Keystore, solo este dispositivo, fuera de las copias de seguridad | Mientras exista la app (en iPhone puede sobrevivir a una reinstalación) | Desinstalar; en iPhone, además, al borrar el llavero |
| Consentimiento de IA (versión y proveedor), estado de la cuenta vinculada, plan comprado en caché | SQLite local, fuera de los respaldos | Idem | Idem |
| Productos descargados y alimentos leídos por la IA (nombre, marca, nutrientes y porciones) | SQLite local, en caché. Solo los que son favoritos viajan en los respaldos de la app (A6) | Idem | Idem |
| Racha de registro (se calcula del diario, no se guarda), último hito celebrado y preferencia de confeti | SQLite local (viajan en los respaldos) | Idem | Idem |
| Medidas del cuerpo (modo Avanzado) | SQLite local (viajan en los respaldos) | Hasta que la persona las borre o desinstale | Borrar el día en Medidas; desinstalar |
| Fotos de progreso (modo Avanzado) | Carpeta privada de la app (`progreso/`), copia vuelta a codificar (eso normalmente quita los metadatos y la ubicación: **A VERIFICAR** el EXIF en un teléfono); filas en SQLite. **No** van en los respaldos de Come Feliz ni salen del teléfono, salvo que la persona comparta una. Copia del propio teléfono: ver la tabla de arriba | Hasta que la persona las borre o desinstale | Borrar la foto (borra fila y archivo); desinstalar |
| Fotos «para anotar después» | Carpeta privada de la app (`por-anotar/`), copia vuelta a codificar (**A VERIFICAR** en un teléfono que no quede ubicación en el EXIF); filas en SQLite (fecha, comida, nombre del archivo). **No** van en los respaldos de Come Feliz ni salen del teléfono (copia del propio teléfono: ver la tabla de arriba), salvo que la persona toque «Analizar con IA» (entonces se aplica la fila «Foto de la comida» de abajo, con el mismo aviso y los mismos créditos) | Hasta que la persona toque «Ya la anoté» o desinstale | «Ya la anoté» (borra fila y archivo); desinstalar |
| Fibra, azúcares y sodio de cada alimento anotado (cuando el alimento los trae) | SQLite local, dentro del diario (viajan en los respaldos) | Idem | Idem |
| Ayunos (modo Avanzado: hora de inicio y fin, horas elegidas), reparto de proteína por comida, peso meta y estado de la revisión semanal (día elegido, si está en pausa, la meta anterior para deshacer) | SQLite local (viajan en los respaldos) | Hasta que la persona los borre o desinstale | Borrar el ayuno; quitar el reparto; desinstalar |
| Recordatorios | Notificaciones locales programadas en el teléfono (horas, días, frecuencia del agua y horario de descanso). Para no avisar de una comida ya anotada ni del agua ya cumplida, la app mira el diario **en el teléfono**, sin red. Guarda también cuántos avisos programó y en qué zona horaria, para mostrarlo | Se vuelven a programar al cambiar el diario o al abrir la app | Apagarlos en Recordatorios; desinstalar |
| Comidas guardadas, porciones caseras, días marcados como completos, modo y tamaño de letra | SQLite local (viajan en los respaldos) | Idem | Idem |
| Texto de «Registrar por voz» (dictado con el teclado o escrito) | Solo en memoria mientras la pantalla está abierta; se interpreta en el teléfono, sin red ni IA | Hasta cerrar la pantalla. Solo se guardan los alimentos que la persona confirma | Automático |
| Imagen de la tarjeta para compartir | Archivo temporal, creado solo al tocar «Compartir» | Se libera al cerrar la hoja de compartir (y el sistema borra los temporales) | Automático. Lo que la persona publique queda en la red que elija |
| Audio del chat con el coach (grabación al tocar «Grabar audio», o nota que se escucha; archivo temporal en la caché) | Solo mientras se graba, se envía o se escucha. Se borra al enviarlo, al terminar de escucharlo o al salir de la pantalla del chat. Solo existe con el chat encendido (`FEATURES.chat`) | Se borra en cuanto deja de hacer falta | Automático |

## 2. Nuestro servidor (Cloudflare Workers + D1)

| Dato | Para qué | ¿Vinculado? | Retención | Borrado |
|---|---|---|---|---|
| ID anónimo de compras (`cf_…`, hash de la clave pública) | Sesiones, cupos y créditos | **Sí** (identifica un dispositivo/comprador) | Mientras se use | Ver filas siguientes |
| Foto de la comida | Enviarla a la IA | **Sí** (llega con la sesión del ID de compras) | No se guarda: se reenvía y se descarta | — |
| Resultado del análisis (alimentos, gramos, calorías), modelo, tokens, estado (`ai_requests`) | Evitar cobros dobles y repetir la respuesta con la misma clave | **Sí** | 2–3 días (más si la petición sigue abierta o debe una devolución) | Automático; a petición por WhatsApp |
| Registro técnico de cada llamada a la IA (`ai_calls`: modelo, tokens, costo, resultado) | Costos y calidad | No (sin identificadores) | 90 días | Automático |
| Reporte de un resultado de la foto con IA (`ai_reports`: motivo, comentario opcional y lo que mostró la app; nunca la foto), **solo si la persona lo envía** | Revisar y mejorar la foto con IA | **Sí** (ID de la sesión) | 180 días | Automático; al eliminar la cuenta vinculada; a petición por correo |
| Contadores diarios de fotos e intentos (`usage`) | Límite diario | **Sí** | 45 días | Automático; a petición |
| Resultado de la consulta a RevenueCat (`entitlement_cache`: nivel, créditos, meses de Coach) | Evitar consultar a RevenueCat en cada foto | **Sí** | Válido ≤ 1 h; borrado ≤ 24 h | Automático; a petición |
| Créditos por compra (`credit_pools`: número de transacción de la tienda, producto, fecha, créditos dados y usados) | Que restaurar no duplique créditos | Sí, a la compra (no guarda el ID de la persona, salvo accesos regalados desde RevenueCat) | Mientras exista la compra | No se borra: borrarlo regalaría créditos al restaurar. Un reembolso deja de contarlo |
| Hora de la última sesión (`session_timestamps`) | Que una firma no se reutilice | **Sí** | 1–2 días | Automático |
| Audio del chat con el coach (`chat_messages`, tipo audio): bytes cifrados de extremo a extremo con la llave de la persona y la del coach; el servidor no puede escucharlos. Solo con la función encendida y cuenta vinculada | Entregarlo a la persona y al coach en el chat | **Sí** (cuenta vinculada) | 90 días (el servidor los borra en su limpieza automática; plazo **A VERIFICAR** con el abogado) | Automático; al eliminar la cuenta vinculada |
| Mensajes de texto del chat con el coach (`chat_messages`, tipo texto), incluida la «revisión semanal» que la persona decide enviar (cómo se sintió, días anotados, y su peso **solo si lo activa**): cifrados de extremo a extremo; el servidor no puede leerlos. Solo con el chat encendido y cuenta vinculada | Entregarlos a la persona y al coach | **Sí** (cuenta vinculada) | 12 meses (plazo **A VERIFICAR** con el abogado) | Automático; al eliminar la cuenta vinculada |
| Archivos PDF del chat con el coach (`chat_messages`, tipo pdf, y sus partes): bytes cifrados de extremo a extremo; el servidor solo guarda texto cifrado y no puede leerlos. Solo con el chat y los planes encendidos y cuenta vinculada | Entregar el PDF (por ejemplo el plan) a la persona | **Sí** (cuenta vinculada) | **90 días** (`RETENTION.chatPdfDays`); partes de subidas que no llegaron a ser mensaje, 1 día. Pasado el plazo no se puede volver a descargar: la persona debe guardarlo antes. La copia en el teléfono y en la PC del coach sigue ahí hasta que se borre ahí. Plazo **A VERIFICAR con el abogado** | Automático; al eliminar la cuenta vinculada |
| Formulario de salud del plan personalizado (`plan_intakes`): las respuestas (objetivo, experiencia, días para entrenar, alimentos que no come, alergias sí/no, dolores o lesiones que la persona quiera contar), cifradas de extremo a extremo para el coach y la persona; el servidor no puede leerlas. Solo al comprar un plan personalizado, con los planes y el chat encendidos | Que Marcos prepare el plan | **Sí** (cuenta vinculada) | Lo que dure el servicio; se borra con «Borrar mis datos del plan» o al eliminar la cuenta | Automático |
| Plan entregado por Marcos (`coach_plans`): dieta y rutina, cifradas de extremo a extremo | Que la persona lo vea en «Mi plan» | **Sí** (cuenta vinculada) | Hasta que Marcos lo retire; el de una compra se borra con «Borrar mis datos del plan»; todos al eliminar la cuenta | Automático |
| Cuenta vinculada (opcional): ID opaco de Apple/Google, ID de compras, hash de la clave de cada teléfono y fechas | Recuperar compras en otro teléfono | **Sí** | Mientras exista la cuenta | En la app: Ajustes → «Eliminar cuenta vinculada» (y revocación del token de Apple si está configurada) |
| Nonces y hashes de comprobantes usados | Un solo uso | Sí, temporal | ≤ 1 h + limpieza ≤ 24 h | Automático |
| Avisos de RevenueCat (`revenuecat_events`: solo el número del aviso) | No procesar dos veces | No | 30 días | Automático |
| Contadores por IP | Evitar abusos | Sí, a la IP | 48–72 h | Automático |
| Mensajes del coach (`coach_messages`: texto, para quién, fechas, cuántas notificaciones salieron) | Mostrar en la app el mensaje que escribe el coach | No (no llevan datos de nadie) | Hasta 30 días después de caducar o borrarse | Automático; el coach los borra en su panel |
| Identificador de notificaciones del teléfono (`push_tokens`: token de Expo, ID de compras, idioma, si es cliente Coach, hash de la clave del teléfono que lo registró), **solo si la persona activa «Mensajes del coach como notificación»** | Enviarle los mensajes del coach como notificación | **Sí** | Hasta que lo apague, o 60 días sin abrir la app | En la app: apagar el interruptor (lo borra del servidor); automático; también al quitar de la cuenta el teléfono que lo registró o al eliminar la cuenta, si ese teléfono deja de poder usar el ID |
| Teléfonos quitados de una cuenta vinculada (`device_revocations`: ID de compras de la cuenta, hash de la clave del teléfono, fecha) | Que un teléfono quitado (por ejemplo, robado) no recupere las compras de la cuenta, tampoco si después se elimina la cuenta | **Sí** | Sin plazo: borrarlo devolvería el acceso | Se borra solo si ese teléfono vuelve a iniciar sesión con la cuenta |
| Código de barras escaneado (`GET /v1/products/:code`, sin sesión ni IDs) | Buscar el producto en nuestra lista (USDA y copia de Open Food Facts) | No | No se guarda (solo puede aparecer en la ruta de los registros de Cloudflare) | — |
| Registros de Cloudflare (IP, ruta, estado) | Operar el servicio | Sí, a la IP | Según el plan de Cloudflare | — |

Los registros de la aplicación (logs) no llevan fotos, tokens, IDs de compra, de usuario, de grupo de
créditos ni identificadores de Apple o Google.

## 3. Terceros

| Tercero | Qué recibe | Para qué | ¿Vinculado? | ¿Rastreo? | Retención |
|---|---|---|---|---|---|
| Anthropic (Claude) | La foto y las instrucciones del análisis; sin nombre, diario ni IDs | Estimar alimentos y nutrientes | Para el usuario, **sí** (declararlo así en las tiendas, porque nuestro servidor lo relaciona con su sesión) | No | Según las condiciones comerciales de Anthropic: **A VERIFICAR** en la consola o el contrato antes de declarar «efímero» |
| Anthropic (Claude), asistente de Marcos | Solo cuando Marcos lo usa (o enciende las respuestas automáticas básicas): los últimos mensajes (hasta 6 para clasificar, 12 para un borrador, 20 para un resumen) ya descifrados en la PC de Marcos, con el nombre del cliente y sus datos de contacto (correo, teléfono, enlaces, @usuarios) sustituidos por «Cliente»; sus notas privadas y etiquetas **solo** si Marcos marca la casilla en esa petición; nunca IDs ni claves. Come Feliz no guarda ese texto | Borradores, resumen de seguimiento y selección de una respuesta básica ya aprobada (docs/ASISTENTE_COACH_CLAUDE.md) | El servidor no guarda ni registra el texto; lo envía el programa de Marcos | No | Según Anthropic: **A VERIFICAR** (retención real del proveedor, y si hace falta aviso o consentimiento específico del cliente: **A VERIFICAR con abogado**) |
| RevenueCat | ID de compras, compras y reembolsos (vía Apple/Google), datos técnicos del SDK | Gestionar y restaurar compras | **Sí** | No | Según RevenueCat |
| Apple / Google (compras) | La compra, en su tienda | Cobrar | — (lo declara la tienda) | No | — |
| Apple / Google (inicio de sesión, opcional) | Su propio inicio de sesión; nos envían un comprobante con un ID opaco | Vincular la cuenta | **Sí** | No | Nosotros: ver §2 |
| Google AdMob (solo plan gratis) | iPhone: IDFA solo si se acepta ATT. **Android: el ID de publicidad**, salvo que la persona lo borre en los ajustes del teléfono (no hay ATT, y en RD no se exige el formulario de Google). Además, datos del dispositivo, interacción con anuncios y diagnóstico | Publicidad y medición | Según la guía de AdMob | iPhone: **sí, solo si se acepta ATT** (sin ATT, anuncios no personalizados). **Android: sí por defecto** donde no se exige el formulario; declararlo así en Google Play («Seguridad de los datos»: ID de dispositivo u otros identificadores, publicidad) | Según Google |
| Expo (servicio de notificaciones), y Apple/Google para entregarlas | El identificador de notificaciones del teléfono y el texto del mensaje del coach, **solo si la persona activó esas notificaciones** | Entregar la notificación | **Sí** (el identificador es de ese teléfono) | No | Según Expo, Apple y Google |
| Open Food Facts | El código de barras si nuestro servidor no tiene el producto (o no responde), el texto de «buscar en productos de supermercado», y la IP | Buscar productos | No (sin IDs) | No | Según Open Food Facts |
| WhatsApp (Marcos Feliz) | El saludo o el resumen que la persona decide enviar, desde su propia cuenta. Antes lo lee entero y elige qué lleva (nombre, fechas, calorías y macros, días, agua; el peso va apagado si no lo activa); la app solo abre WhatsApp con el texto escrito | Seguimiento de coaching | Sí (es su WhatsApp) | No | Según el chat |
| Apple / Google (dictado del teclado) | La voz, si la persona usa el micrófono **de su teclado**; la procesa el sistema según sus ajustes | Convertir voz en texto | — (servicio del sistema; la app no recibe el audio del dictado. El micrófono de la app solo se pide para las notas de voz del chat, fila «Audio del chat») | No | Según Apple o Google |
| Redes o apps que elija la persona (Instagram, WhatsApp…) | La tarjeta que ella decide compartir: frase, y cifras o racha solo si las activa; nunca nombre, peso ni perfil | Publicar | Según la red | No (no la enviamos nosotros) | Según la red |

## 4. Consentimientos (separados entre sí)

- **IA:** aviso explícito antes de la primera foto, con el nombre del proveedor. Se guarda la versión
  del texto y el proveedor; si cambia cualquiera de los dos, se vuelve a pedir
  (`src/lib/aiConsent.ts`). Sin aceptar, no se envía nada. Se puede retirar en Ajustes → «Fotos con IA».
  Versión 3 desde el 3 de octubre de 2026: el texto dice que la foto llega a nuestro servidor con el ID
  anónimo de compras y que a Anthropic solo le llega la foto. Quien aceptó la versión 2 lo vuelve a ver.
- **Anuncios:** formulario de Google (UMP) donde la ley lo exige; en iPhone, permiso de rastreo (ATT).
  Sin ATT, anuncios no personalizados. Cambiar la elección recarga el banner (`src/lib/ads.ts`). En
  Android, donde no se exige el formulario, no hay un consentimiento previo de la app: AdMob usa el ID
  de publicidad salvo que la persona lo borre en el teléfono. Ver «Comunicaciones según el
  consentimiento» en `docs/AUDITORIA.md` (V13/P5) para lo que se comunica antes, al rechazar y al
  retirar, y qué está observado en el código y qué falta capturar en un teléfono.
- **Compras:** las gestionan Apple y Google.
- **Micrófono:** el dictado de «Registrar por voz» entra por el teclado del sistema, y la app no usa el micrófono para ello.
  La app pide el micrófono **solo** para grabar audios del chat con el coach, cuando la persona toca «Grabar audio»
  (texto del permiso en `app.config.ts`: «Come Feliz usa el micrófono solo cuando grabas un audio para tu coach en el chat.»).
  La función está **apagada** (`FEATURES.chat = false`) hasta encender el chat. Además, el permiso de micrófono **solo entra
  en la compilación** cuando se compila con `COME_FELIZ_CHAT=1` (`app.config.ts`): mientras el chat esté apagado, la app
  publicada ni siquiera lleva ese permiso.
  El audio va cifrado de extremo a extremo (solo la persona y el coach pueden escucharlo), el servidor lo borra a los 90 días
  y la declaración en cada tienda está **A VERIFICAR** (ver `TIENDAS.md`).
- **Tarjeta para compartir:** no necesita permisos. La tarjeta sale solo por la hoja de compartir del sistema, cuando
  la persona toca «Compartir». Si en iPhone elige «Guardar imagen», el sistema pide el permiso de añadir a
  Fotos (`NSPhotoLibraryAddUsageDescription`, texto en `locales/`).

## 5. Pendiente de verificar

- Condiciones de retención de Anthropic para la API (y de Google si se adopta Gemini).
- Declaraciones de AdMob y RevenueCat según sus guías vigentes.
- Tráfico real en un teléfono (con y sin consentimiento de anuncios, con y sin ATT) frente a este
  mapa.
