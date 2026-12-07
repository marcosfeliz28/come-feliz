# Chat con Marcos para clientes de un plan, y dietas en PDF

Pedido del dueño (29 de noviembre de 2026): que los clientes puedan hablar con Marcos por la app cuando paguen uno de los planes, y que Marcos les envíe por ahí mismo una dieta en PDF que se vea y se pueda descargar en el celular.

## 1. Cómo funciona hoy

- **Chat cifrado de extremo a extremo** (`docs/CENTRAL_COACH.md`, tanda C): el teléfono y el programa de Marcos (`coach-app/`) cifran cada mensaje con cf-box-v1 (`src/lib/e2e.ts`). El servidor (`server/src/routes/chat.ts`) solo guarda cajas que no puede leer. Texto y notas de voz de hasta 2 minutos (una caja de unos 420 KB en una fila de D1).
- **Interruptores:** `FEATURES.chat` (app, antes `false` siempre) y `CHAT_ENABLED` (servidor). Sin ellos `/chat` muestra «Chat no disponible» y el servidor responde 503.
- **Planes y compras:** `plans.tsx`, `plan-product.tsx`, `planSyncRunner.ts` leen las compras de RevenueCat; el servidor las anota en `plan_purchases` y crea un servicio por compra en `plan_services` (`kind` `guide` = reto de 21 días, `plan` = plan personalizado; estados `form_pending`, `in_review`, `delivered`, `active`, `paused`, `finished`, `not_viable`, `refunded`, `deleted`). Los reembolsos los marca el webhook de RevenueCat.
- **Dietas estructuradas** (`coach_plans`, «Mi plan»): Marcos arma la dieta en su programa y llega como texto cifrado. Esto sigue igual.

## 2. Lo que faltaba

1. **Cualquier cuenta vinculada podía escribir.** No se miraba si había pagado. Ahora lo decide el servidor.
2. **No había archivos.** Una nota de voz cabe en una caja y en una fila; un PDF de 10 MB no: D1 admite 2 MB por fila y `/chat/list` se repite cada 15 s, así que no puede traer archivos dentro.
3. **El panel web (`/panel`) no puede enviar PDFs cifrados:** no tiene la llave del coach (solo el programa de Marcos la tiene). Enviar por ahí obligaría a dejar el archivo legible en el servidor. Por eso **el PDF se envía solo desde «Central de Marcos»**.

## 3. Diseño

### a) Quién entra al chat (en el servidor)

`chatEligible()` (`server/src/lib/chat.ts`) mira solo las tablas del servidor, sin llamar a RevenueCat. Entra quien tiene un **plan personalizado** (`kind = 'plan'`) comprado, no reembolsado, en uno de estos estados: esperando el formulario, en revisión, entregado, activo, en pausa, o terminado hace menos de 30 días. Quedan fuera: retos de 21 días, reembolsados, «no viable», borrados y planes terminados hace más de 30 días.

- Se exige en `key`, `send`, `list`, `read` y `file`. Sin plan: 403 `plan_required`. No se exigen `/v1/chat/plans` (dietas ya entregadas) ni `info` (solo dos llaves públicas): así «Mi plan» sigue mostrando las dietas entregadas aunque el chat esté cerrado (plan vencido hace más de 30 días o reembolsado).
- «Esperando el formulario» y «en revisión» deben pasar: el cliente registra su llave del chat para mandar el formulario de salud.
- La app solo muestra la pantalla «Disponible con un plan» (botón «Ver planes», va a Servicios/Planes) cuando el servidor responde `plan_required`.
- **Pregunta para Marcos:** ¿los retos de 21 días también tienen chat? Hoy no (pidió «los planes»). Cambiarlo es una línea en `chatEligible`.
- **Pregunta para Marcos:** ¿30 días de chat después de terminar el plan? Está en `CHAT_GRACE_DAYS`.

### b) PDF de Marcos dentro de la conversación

- Mensaje de tipo `pdf`: lleva un **encabezado cifrado** (nombre, tamaño, partes, SHA-256). Solo Marcos puede enviarlos (el cliente recibe 403 `coach_only`).
- El archivo se **corta en partes de 384 KB**; cada parte es su propia caja cf-box-v1 (para el cliente y para Marcos) en `chat_file_parts`. Máximo 10 MB (27 partes; tope del servidor 28).
- **Orden de subida:** primero todas las partes (`/v1/coach-app/file-part`), al final el mensaje (`/v1/coach-app/send`, tipo `pdf`, mismo `id`). El servidor no guarda el mensaje si faltan partes (409 `file_incomplete`), así que el cliente nunca ve un archivo a medias.
- **Tope por cliente:** unos 70 MB de texto cifrado guardados (5 PDFs grandes).
- **Nombre y contenido cifrados:** el servidor solo ve tamaños y a qué cliente pertenece.
- **El servidor no puede revisar «%PDF»** porque solo ve datos cifrados. Esa revisión la hacen los dos extremos: el programa de Marcos antes de cifrar (empieza con `%PDF-`, no vacío, máximo 10 MB) y el teléfono después de abrir y juntar las partes (tamaño, SHA-256 y `%PDF-`). Las pruebas del servidor cubren: cliente que envía `pdf`, partes inválidas, caja para otro destinatario, archivo incompleto, tope por cliente, otro cliente que descarga. Las pruebas de la app y del programa cubren: no PDF, vacío, más de 10 MB, partes cambiadas o cambiadas de orden.
- **Descarga (`/v1/chat/file`):** solo el dueño de la conversación y solo de archivos ya unidos a un mensaje (si no, 404). Se baja parte por parte al tocar «Ver» o «Guardar»; la lista del chat solo trae el encabezado.
- **Almacenamiento:** D1 (sin nuevo servicio que configurar). **Siguiente paso si crecen los archivos:** pasar las partes a R2 (un `r2_buckets` en `wrangler.jsonc`); la tabla y las rutas quedan igual.

### c) En el teléfono

- **Burbuja** con el nombre, el tamaño («1,2 MB») y dos botones: **Ver** y **Guardar**.
- **Ver:** descarga y verifica, escribe el PDF en la carpeta temporal y abre la hoja del sistema (`expo-sharing`): en iPhone previsualiza el PDF; en Android ofrece las apps que abren PDF. No se añade ningún paquete (`expo-file-system` y `expo-sharing` ya estaban). La carpeta temporal se borra al salir del chat.
- **Guardar:** Android pide una carpeta (Descargas, Documentos…) con `Directory.pickDirectoryAsync` y escribe ahí; iPhone usa la misma hoja del sistema («Guardar en Archivos»).
- **Web:** «Ver» abre el PDF en una pestaña nueva y «Guardar» lo descarga.
- Todo lo que toca el dispositivo está en `src/lib/chatFiles.ts`.

### d) Privacidad

- Una dieta es **información de salud**: va cifrada de extremo a extremo y el servidor no la lee.
- **Retención:** mensajes `pdf` y sus partes, **90 días** (`RETENTION.chatPdfDays`, como los audios); partes de subidas que nunca llegaron a ser mensaje, 1 día. Pasados los 90 días el cliente ya no puede volver a descargarla del servidor: debe **guardarla** antes (la pantalla ofrece «Guardar»). La retención final queda **a verificar con el abogado**, como las demás.
- **Borrar la cuenta** borra mensajes, partes y llaves del chat (`server/src/lib/accounts.ts`).
- La copia que se guarda en el teléfono queda bajo el control de la persona.
- La política de privacidad (`/privacy`, ES y EN) ya dice que el chat y los PDF viajan cifrados de extremo a extremo, que el servidor solo guarda texto cifrado, que el PDF se guarda 90 días, que hay copias en los dispositivos y que el asistente de Marcos puede enviar texto descifrado a Anthropic. Qué más declarar en las tiendas: **A VERIFICAR con abogado**.
- Copia temporal en el teléfono: el PDF descifrado se escribe en la caché solo cuando ya se puede abrir (si la persona salió del chat mientras bajaba, no se escribe ni se abre), se borra al terminar la vista previa (en Android, al salir del chat, y una limpieza pedida mientras el archivo sigue en manos del sistema espera a que termine) y se barre al abrir la app. Las exportaciones que la persona guarda a propósito no están en esa carpeta.
- Chat largo: la pantalla abre con la ventana más reciente (`list` con `latest`), cada sondeo pide solo lo posterior al último `seq` (cursor `after`) y el historial viejo se carga a pedido con «Ver mensajes anteriores» (`before`).
- Marcos no es doctor ni nutricionista: la app no dice «dieta médica» ni promete resultados garantizados.

### e) Tiendas

- Los planes son productos que ya se venden por RevenueCat (`PLAN_STORE_PRODUCTS`). El chat y el PDF son **parte del servicio** ya comprado, no una compra aparte ni un contenido digital desbloqueado fuera de la tienda: no hay enlace de pago externo. La pantalla «Disponible con un plan» manda a la pantalla de planes de la propia app.
- Apple: contenido y comunicación con un profesional que el cliente ya pagó dentro de la app: correcto con la compra interna. Mantener «Reembolsos» como está (por correo/WhatsApp).
- Los datos de salud del PDF y del formulario deben declararse en la «etiqueta de privacidad» de Apple y en «Seguridad de los datos» de Google Play.
- Las compras de prueba (sandbox) también abren el chat, para probar con TestFlight.

## 4. Interruptores

- **App:** `FEATURES.chat = process.env.EXPO_PUBLIC_PLANS_PREVIEW === '1'`. Apagado en builds de tienda por defecto; encendido en el perfil de vista previa de `eas.json` y cuando se corre con esa variable.
- **Servidor:** `CHAT_ENABLED = "true"`, `PLANS_ENABLED = "true"`, `COACH_APP_PUBLIC_KEY`, `COACH_BOX_KEY`, y la migración `0019_chat_pdf.sql`.
- Con `FEATURES.plansStore = false` nadie puede comprar un plan; entonces, incluso con el chat encendido, todos verán «Disponible con un plan» hasta que exista un servicio de plan en el servidor.

## 5. Qué sigue necesitando a Marcos

1. Desplegar el servidor con `npm run deploy` (aplica la migración 0019). No se ha desplegado nada desde esta rama.
2. Encender `CHAT_ENABLED` y `PLANS_ENABLED`, y tener las llaves del programa (`COACH_APP_PUBLIC_KEY`, `COACH_BOX_KEY`).
3. Instalar la nueva versión de «Central de Marcos» (botón «Enviar PDF»).
4. Responder las dos preguntas de 3a (retos y 30 días) y revisar el texto de privacidad.
5. Probar en un celular real (iPhone y Android) «Ver» y «Guardar»: las pruebas automáticas no abren el visor del sistema.

## PDF del plan generado por la Central (punto 53)

Al pulsar «Entregar plan», la Central genera el PDF del plan en la PC. Usa una plantilla HTML sin scripts
(`src/lib/planPdf.ts`: A4, marca Come Feliz, días con comidas y rutina, notas, fecha de versión, el aviso «coaches,
no médicos ni nutricionistas» y el pie «Marcos Feliz y Génesis Vargas · Coaches de fitness y de transformación»), en
español o inglés según el teléfono del cliente. Electron lo imprime con `printToPDF` en una ventana oculta sin
JavaScript. Después sube las partes selladas como archivo **del plan** (`file-part` con `planId`): sin mensaje en el
chat y sin aviso. Por último envía el plan con la cabecera del PDF dentro (`pdf` en el plan v:2) y lo entrega, con un
solo aviso. En «Mi plan», el botón «Descargar PDF» baja las partes de `/v1/chat/plan-file` y comprueba el tamaño y el
SHA-256 contra la cabecera sellada en el plan. El PDF se guarda 90 días, como los del chat, y la pantalla lo avisa. Si
la PC no puede generar el PDF, no se envía nada y Marcos puede entregar el plan sin PDF. «Ver PDF» lo genera para
revisarlo antes de entregar.
