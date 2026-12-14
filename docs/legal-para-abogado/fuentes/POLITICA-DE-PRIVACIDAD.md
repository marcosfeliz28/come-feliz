BORRADOR, PENDIENTE DE ABOGADO. No publicar sin revisión legal.

# Política de privacidad de Come Feliz (borrador final, versión ES)

Base: `server/src/pages/legal.ts` de la candidata 39 (`ea184d28`, «vigente desde el 9 de diciembre de 2026», con los cambios de las rondas 1 a 3: Génesis Vargas, 7 días de chat, formulario sin límite, ATT, asistente, grupo del reto, borrado). Contrastada con el código en `p064` y en `docs/tiendas/`. Lo marcado **[CAMBIO]** es nuevo respecto a `legal.ts`; **[ABOGADO]** es una duda legal; **[NO VERIFICADO]** es algo que el código no permite afirmar. La versión EN debe espejar este texto (no se reescribió aquí).

Nota de base: la carpeta `cand79` (b9b6dcf4) tiene la documentación al día pero el código viejo (su `legal.ts` es del 29 nov). El código real usado es `cand39`.

---

**Come Feliz** («la app») es una aplicación para contar calorías creada por **Marcos Feliz** («nosotros»). Esta política explica qué datos usa la app, para qué, con quién se comparten y cuánto tiempo se guardan.

## Resumen
- No necesitas cuenta: no pedimos correo ni contraseña. Puedes vincular tus compras con Apple o Google (opcional); aun así no guardamos tu correo ni tu nombre.
- Tu diario, peso, agua, perfil y ajustes se guardan en tu teléfono. **[CAMBIO]** Salen de él solo las cosas que tú decides enviar (foto con IA, resumen por WhatsApp, y, si compras un plan, el chat, el formulario de salud y la revisión semanal; ver sección 6).
- Antes de tu primera foto con IA te pedimos permiso para enviarla a Anthropic. Nosotros no guardamos las fotos.
- No vendemos tus datos personales.

## 1. Datos que se guardan en tu dispositivo
Tu nombre de pila (si lo escribes), diario, peso y agua, perfil, medidas, ayunos, «Mis suplementos» y ajustes se guardan en tu teléfono, no en nuestros servidores. Tu nombre solo sale si lo incluyes en un resumen por WhatsApp. Las fotos de progreso y las fotos «para anotar después» se guardan en la carpeta privada de la app, se vuelven a codificar al guardarlas (lo normal es que eso quite la ubicación; **[NO VERIFICADO]** en un teléfono real: `docs/PRIVACIDAD.md` sigue diciendo «A VERIFICAR») y no van en los respaldos de Come Feliz.

**[CAMBIO]** Mientras llenas el formulario de salud o la revisión semanal, un borrador se guarda en el almacenamiento seguro del teléfono (Keychain / Keystore, solo ese teléfono) y las fotos elegidas para la revisión se copian a la caché de la app hasta que envías o descartas. Los PDF que te manda el coach se descifran en la caché del teléfono para mostrártelos; en iPhone se borran al cerrar la vista y en Android al salir del chat o en el siguiente arranque.

Desinstalar la app borra estos datos del teléfono, pero **no** las copias o transferencias del sistema (en Android, la copia de Google puede conservar tu diario), ni los respaldos que exportaste, ni los datos de nuestro servidor. Ajustes → «Borrar todos mis datos de este teléfono» deja la app vacía; **[CAMBIO]** conserva la clave anónima del dispositivo (no tiene datos personales y sirve para que no pierdas tus compras).

Copia de seguridad del propio teléfono: la hacen Apple o Google en tu cuenta; no la vemos. En iPhone, el diario y las fotos quedan fuera de iCloud y de la copia del ordenador (`NSURLIsExcludedFromBackup`, **[NO VERIFICADO]** en un iPhone). En Android, la copia de Google incluye solo el diario y solo si hay bloqueo de pantalla; las fotos de progreso pasan solo de teléfono a teléfono. La lista de alimentos no va en las copias. Lo que solo vale en el teléfono anterior (cuenta vinculada, compras guardadas, permiso de IA, recordatorios) no pasa al nuevo.

## 2. Fotos analizadas con inteligencia artificial
Antes de tu primera foto, la app pide permiso. La foto va a nuestro servidor y de allí a **Anthropic** (Claude), solo para estimar alimentos, calorías y nutrientes. A Anthropic le llega la foto con las instrucciones: no tu nombre, ni tu diario, ni tus identificadores. Nosotros no guardamos la foto. Puedes retirar el permiso en Ajustes → «Fotos con IA». **[ABOGADO / NO VERIFICADO]** La retención real de Anthropic (según su contrato o consola) no está comprobada; no afirmar «efímero».

Nuestro servidor guarda, asociado a tu identificador anónimo de compras: cuántas fotos analizaste cada día y un registro de cada análisis (alimentos y cantidades estimados, si salió bien, modelo, tokens), nunca la foto. Si usas «Reportar un problema con este resultado», guardamos el motivo, tu comentario y lo que mostró la app (nunca la foto); 180 días o hasta que elimines tu cuenta vinculada.

## 3. Búsqueda de productos y códigos de barras
Al escanear un código, va primero a nuestro servidor (que no lo guarda); si no está, o si buscas un producto por nombre, el código o el texto va a Open Food Facts, que además recibe tu IP. **[CAMBIO]** Las fotos de producto se cargan desde Open Food Facts cuando se muestran (`src/lib/openfoodfacts.ts:21,112`), así que ese servicio recibe también tu IP en esa carga. Fuentes: página «Datos de alimentos». El dictado por voz usa el teclado del sistema; la app no graba audio para eso.

## 4. Compras
Apple o Google cobran; no recibimos tu tarjeta. Usamos **RevenueCat** con un identificador anónimo que la app deriva de una clave aleatoria guardada en el almacenamiento seguro del teléfono (no va a copias). Nuestro servidor consulta a RevenueCat tus permisos y compras (producto, fecha, reembolso) para dar acceso a las herramientas de pago y calcular tus créditos de fotos; guarda el resultado hasta 1 hora y, por cada compra que da créditos, el número de transacción, producto, fecha y créditos dados y usados (sin fecha de borrado, para que restaurar no duplique créditos).

**Cuenta vinculada (opcional)**, con Apple o Google: guardamos solo el identificador opaco del proveedor, el identificador anónimo de compras y, por teléfono, un hash de su clave pública con fechas. La app no pide nombre ni correo (`requestedScopes: []`, `scopes: []`); si Google los incluye en su comprobante, llegan a nuestro servidor pero no se guardan. Guardamos un hash del comprobante hasta que caduca. Al quitar un teléfono guardamos un registro (hash de su clave, identificador de compras, fecha) que se conserva aunque borres la cuenta. Eliminar la cuenta: Ajustes → «Eliminar cuenta vinculada» o la página «Borrar tu cuenta».

**Retos y planes** (cuando estén disponibles; no en la 1.0 de tienda): hace falta cuenta vinculada. Guardamos el registro de cada compra (se conserva como historial), el estado del reto o plan y tus marcas de avance.

## 5. Anuncios
La versión gratuita muestra anuncios de Google AdMob. Al abrir, el SDK de Google consulta si en tu país hace falta formulario de consentimiento y, donde se exige, lo muestra; solo después se inicia la publicidad. Pedimos a AdMob solo anuncios para todo público (clasificación G). En iPhone, solo si ese consentimiento permite pedir anuncios, se te pide permiso ATT; si lo aceptas, AdMob puede usar el identificador de publicidad para rastreo y anuncios personalizados; si no, pedimos solo anuncios no personalizados (AdMob sigue tratando los datos técnicos que necesita para mostrar y medir anuncios y evitar fraude). Puedes cambiarlo en Ajustes de iOS → Privacidad y seguridad → Rastreo. En iPhone, bajo el anuncio hay un enlace «Reportar este anuncio» que abre tu correo. En Android no hay ATT: **[ABOGADO / NO VERIFICADO]** el texto afirma que en República Dominicana no se exige el formulario; el SDK decide por región y no se ha comprobado. AdMob puede usar el ID de publicidad salvo que lo borres en los ajustes del teléfono. Si retiras el consentimiento en Ajustes → «Privacidad de anuncios», la app deja de pedir anuncios. No hay anuncios ni se inicia AdMob con una compra que los quite (Macros Avanzada, Rutina Avanzada o Versión completa; un plan con coach o un reto mientras duran) ni en una versión sin anuncios configurados.

## 6. Coaches, resumen por WhatsApp, notificaciones, chat y planes
Los coaches de Come Feliz son **Marcos Feliz y Génesis Vargas, coaches de fitness y de transformación (no médicos ni nutricionistas)**.

- **Códigos:** la versión de tienda no canjea códigos; los códigos propios MF-XXXX están desactivados.
- **Resumen por WhatsApp:** solo quien tenga una compra antigua que lo incluía (`src/app/coach-send.tsx:45`) puede prepararlo. Tú eliges los datos (nombre si lo escribiste, fechas, calorías y macros, días anotados, agua; peso solo si lo activas), lo lees y lo envías tú desde tu WhatsApp; Marcos lo recibe con tu número y nombre de WhatsApp. No pasa por nuestro servidor.
- **Mensajes del coach en Hoy y su notificación** (apagados en la 1.0): si los activas guardamos el identificador de notificaciones, tu identificador de compras y tu idioma; se entregan con Expo y Apple o Google. Si los apagas, los borramos.
- **Chat, notas de voz y PDF** (cuando el chat esté encendido, con plan y cuenta vinculada): cifrados de extremo a extremo; el servidor guarda texto cifrado y no puede leerlos. **Los pueden leer tú, Marcos Feliz y Génesis Vargas** (usan la misma llave en la misma Central), aunque solo uno atienda tu plan. Texto: hasta 12 meses; notas de voz y PDF del chat: 90 días. PDF del plan: se conserva mientras el plan se prepara, está entregado, en curso o en pausa, y durante 7 días después de su último día; una vez cerrado ese periodo, pasa a regirse por el plazo máximo de 90 días desde su envío `[CONFIRMAR regla exacta en server/src/lib/usage.ts:117-126: si se borra al cumplirse lo último de ambos plazos o a los 90 días tras esos 7 días]`. Descárgalo antes. Tu teléfono y el equipo de los coaches guardan copia descifrada; `[CAMBIO]` al preparar el PDF, la Central escribe un archivo HTML temporal en el disco del coach y el PDF final queda donde el coach lo guarde (`coach-app/src/main.ts:288-293, 1121`).
- **Asistente con IA del coach:** si lo usa, su programa envía a nuestro servidor el texto del chat ya descifrado y tu nombre; el servidor intenta quitar nombre y contactos (correo, teléfono, enlaces, usuarios; no siempre lo logra) y lo envía a Anthropic para un borrador. Pueden ir los días desde cada mensaje, notas privadas del coach (solo si las pide) y, en resúmenes, el nombre del plan, días desde el último mensaje, mensajes sin leer y etiquetas (estas y el nombre del plan no se limpian). El servidor no lo guarda ni lo registra. Las respuestas automáticas solo envían textos aprobados y no son servicio de emergencias: llama al 911.
- **Formulario de salud:** objetivo, experiencia, días y lugar de entreno, comidas, lo que no comes, alergias y dolores o lesiones que quieras contar. Cifrado de extremo a extremo para los coaches y para ti. Se guarda sin límite de tiempo (para renovar sin repetirlo); si tiene más de 6 meses al comprar de nuevo, pedimos uno nuevo. Se borra con «Borrar mis datos del plan» o al eliminar la cuenta.
- **Plan y versiones:** cada versión se guarda cifrada con su nota «Qué cambió», mientras el plan exista; se borran al retirarlo, con «Borrar mis datos del plan» o al eliminar la cuenta. El aviso «Tu plan se actualizó» no lleva contenido.
- **Revisión semanal:** recordatorio local sin contenido. Medidas y fotos son opcionales; las medidas van dentro del mensaje cifrado. Las fotos solo salen si activas «Enviar las fotos» (por defecto apagado, `src/app/checkin.tsx:98`); se reducen y se vuelven a codificar, viajan cifradas y el servidor las guarda 90 días sin verlas.
- **Registro del coach:** el servidor guarda un registro sin contenido (entregado o no viable, coach, versiones, fechas) mientras exista tu cuenta.
- **Grupo de WhatsApp del reto:** no compartas datos de salud ni fotos; eso va por la app.

## 7. Datos técnicos y copias del servidor
El servidor funciona en Cloudflare. Procesa la IP y datos técnicos para responder y proteger el servicio; cuenta consultas y sesiones por IP, por teléfono (hash de su clave) y por identificador de compras. Las conexiones de la app con nuestro servidor usan HTTPS (la app rechaza direcciones que no sean https, `src/config.ts:36-39`). **[CAMBIO]** Dejamos de afirmar que «todas las conexiones» están cifradas: no se puede asegurar para el tráfico interno de los SDK de terceros **[NO VERIFICADO]**.

**[CAMBIO, NUEVO, GRAVE] Copia diaria del servidor.** Cada día, el servidor guarda una copia comprimida de las tablas importantes de su base (cuentas, identificadores, compras y créditos, servicios de planes y sus marcas, formularios cifrados, planes y versiones cifrados, mensajes cifrados del chat y registro del coach) en un depósito privado de Cloudflare y conserva las últimas **14**. No incluye las fotos de revisión ni los PDF, los contadores de fotos, los registros de IA ni los reportes de IA (`server/src/lib/backup.ts:1-45`). Por eso, lo que borras puede seguir hasta 14 días en esas copias.

Dos opciones abren tu correo con un mensaje para Marcos que tú lees y envías: «Enviar reporte a Marcos» (solo datos técnicos) y «Reportar este anuncio» (iPhone). Si lo envías, recibe también tu dirección de correo.

## 8. Cuánto tiempo guardamos los datos
(Cifras verificadas en `server/src/lib/usage.ts`.)
- Fotos: no se guardan. Registros de cada análisis con IA: 2 a 3 días (`:89`). Contadores diarios de fotos: 45 días (`:82`). Reportes de IA: 180 días (`:104`). Registro técnico de llamadas a la IA (sin identificadores): 90 días (`:91`).
- Resultado de RevenueCat: hasta 1 hora, borrado en 24 h. Créditos por compra: sin fecha de borrado. Contadores de consultas y sesiones: 48 a 72 horas (`:84`). Hora de última sesión: 1 a 2 días (`:95`). Avisos de RevenueCat: 30 días (`:93`). Códigos de vinculación y hashes de comprobantes: borrado ≤ 24 h tras caducar.
- Chat: texto 12 meses (`:106`); voz y PDF 90 días (`:107,112`); PDF del plan como en la sección 6; fotos de revisión 90 días (`:114`); versiones del plan: mientras el plan exista; registro del coach: mientras exista la cuenta.
- Cuenta vinculada: mientras exista. Teléfonos quitados: sin fecha, también tras borrar la cuenta.
- Identificador de notificaciones: hasta que lo apagues o 60 días sin abrir la app (`:100`). Mensajes del coach: 30 días tras dejar de mostrarse (`:102`).
- Registros de Cloudflare: según su plan **[NO VERIFICADO]** (`wrangler.jsonc:8` tiene los registros activados).
- **[CAMBIO]** Copias diarias del servidor: 14 días.

## 9. Venta de datos
No vendemos ni alquilamos tus datos personales.

## 10. Edad
Para personas de 18 años o más (`MIN_AGE = 18`, `src/lib/validate.ts:43`). No recopilamos a sabiendas datos de menores.

## 11. Cómo borrar tus datos
En el teléfono: desinstalar, borrar los datos de la app o ir a Ajustes → «Borrar todos mis datos de este teléfono». Sin cuenta vinculada, esa opción también borra en el servidor tus reportes de IA, el identificador de notificaciones, la caché de RevenueCat, una reserva de cupo y, si los hubiera, llaves, mensajes y archivos del chat (`server/src/lib/accounts.ts:347-357`); si no hay conexión, se reintenta sola hasta 30 días. `[CAMBIO]` Esa acción conserva la clave anónima del dispositivo (para no perder tus compras) y no borra los contadores diarios de fotos (caducan a los 45 días); el texto actual de la app en `src/i18n/es.ts:1602` dice lo contrario y debe corregirse.

Con cuenta vinculada: «Eliminar cuenta vinculada» (o la página «Borrar tu cuenta» sin la app) elimina tus datos activos en la base de datos en una sola operación (`accounts.ts:287-310`), con tres excepciones técnicas que debes conocer:

1. Copias diarias del servidor: los datos eliminados pueden permanecer cifrados en las copias de respaldo en R2 hasta un máximo de 14 días, tras los cuales se sobreescriben automáticamente (`server/src/lib/backup.ts:1-45`). `[CAMBIO]` La página `/delete-account` dice actualmente «se borra al momento» y debe matizarse.
2. Registro de teléfonos desvinculados: se conserva el registro técnico (hash de la clave del dispositivo, identificador anónimo de compras y fecha) incluso tras eliminar la cuenta, como se indica en la sección 4.
3. Marcas vacías de planes borrados: el sistema conserva marcas sin contenido personal para integridad del historial de servicios (ya indicado en `/delete-account`).

## 12. [NUEVO] Dónde se procesan los datos
Nuestro servidor (Cloudflare Workers y D1, región de Norteamérica este según `wrangler.jsonc:21`), Anthropic, RevenueCat, Google, Expo y Cloudflare procesan datos fuera de tu país. **[ABOGADO]** Qué dice la ley dominicana (y, si hay usuarios allí, otras) sobre transferencias y si hace falta consentimiento o base contractual.

## 13. Cambios
Publicaremos la versión nueva con su fecha y, si es importante, lo avisaremos en la app.

## 14. Contacto
Marcos Feliz · WhatsApp: `[INSERTAR WHATSAPP DEL NEGOCIO]` (`src/config.ts:17, 20`).

- Privacidad y solicitudes de borrado de datos: `privacidad@comefeliz.app`
- Soporte y devoluciones: `soporte@comefeliz.app`

`[NOTA INTERNA / ABOGADO]` En el código actual (`src/config.ts:26` y `wrangler.jsonc:91`) figura un Gmail personal; confirmar migración a estas direcciones corporativas antes del lanzamiento.
