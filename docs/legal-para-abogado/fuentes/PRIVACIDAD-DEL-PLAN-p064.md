BORRADOR, PENDIENTE DE ABOGADO. No publicar sin revisión legal.

# p064 · Privacidad del plan personalizado (formulario, fotos, versiones, correo)

Código: `cand39` (`ea184d28`); rutas relativas a su raíz. Texto contrastado: `server/src/pages/legal.ts` (§6, §8, §11), `src/i18n/es.ts` (`privacyInfo.leave11/leave12`, `chat.private`, `intake.*`) y `docs/PRIVACIDAD.md` (fechado el 3 oct 2026; no recoge nada de lo de los planes: está desactualizado).
Estado en la 1.0 de tienda: todo esto está apagado (`src/config.ts:187` coachMessages, `:202` plansStore, `:212` chat; `eas.json` production no pone `EXPO_PUBLIC_CHAT_ENABLED`). Aplica cuando se encienda la venta.

## Tabla: afirmación del texto | lo que hace el código | coincide | corrección

| # | Afirmación del texto | Código (archivo:línea) | ¿Coincide? | Corrección |
|---|---|---|---|---|
| 1 | El formulario sale cifrado de extremo a extremo; el servidor guarda la caja y no puede leerla | `server/src/routes/intake.ts:2-4,92-101` (`parseBox`, destinatario = llave del coach); `server/migrations/0018_plan_intakes.sql:1-9` | Sí | — |
| 2 | Lo leen tú, Marcos Feliz y Génesis Vargas | `src/i18n/es.ts` `intake.subtitle`, `chat.private:915`; `server/migrations/0024_central_audit.sql:7-8` («both coaches share one Central key») | Sí | — |
| 3 | Se guarda sin límite de tiempo; se borra con «Borrar mis datos del plan» o al eliminar la cuenta | `src/lib/planPolicy.ts:13-19`; borrado de plan `server/src/lib/planStore.ts:519-531`; de cuenta `server/src/lib/accounts.ts:287-310` | Sí | Pero el borrado de cuenta no alcanza las copias diarias (fila 17) |
| 4 | Si tiene más de 6 meses al renovar, se pide uno nuevo | `planPolicy.ts:19-33` (`INTAKE_REFRESH_MONTHS = 6`) | Sí | — |
| 5 | (No se dice) qué pasa con el borrador mientras se llena | `src/lib/intakeDraftSecure.ts:1-12`: borrador en Keychain/Keystore, solo ese teléfono; se borra con «Borrar todos mis datos» (`deleteAllData.ts:20-24`) | **No (omisión)** | Añadir: «mientras llenas el formulario, un borrador queda en el almacenamiento seguro del teléfono». Ya añadido en la política (§1) |
| 6 | Las fotos de la revisión solo salen si activas «Enviar las fotos» | `src/app/checkin.tsx:98` (`useState(false)`); `src/lib/checkinDraft.ts:65` | Sí | — |
| 7 | Las fotos se reducen y se les quita la ubicación | `src/lib/checkinPhotoPrep.ts:9-17` (re-codifica con ImageManipulator) | Parcial | El código no borra EXIF a propósito; lo quita por volver a codificar. **NO VERIFICADO** en un teléfono (`docs/PRIVACIDAD.md` lo marca «A VERIFICAR»). Decir «normalmente» o probar con una foto con GPS |
| 8 | Fotos cifradas; el servidor las guarda 90 días sin verlas | `server/src/lib/usage.ts:114,181-184` (`checkinPhotoDays = 90`, `sender = 'client'`) | Sí | — |
| 9 | (No se dice) copia de las fotos elegidas en la caché hasta enviar | `src/lib/checkinDraftPhotos.ts:1-12` (carpeta `chequeo-borrador`, caché, no entra en copias) | **No (omisión)** | Añadir (hecho en política §1) |
| 10 | Versiones del plan cifradas, con la nota «Qué cambió», mientras el plan exista; se borran al retirar, con «Borrar mis datos del plan» o al eliminar la cuenta | `planStore.ts:524` (`coach_plan_versions` al borrar el servicio); `accounts.ts` deleteAccount (`coach_plan_versions`) | Sí | — |
| 11 | Registro de lo que hizo el coach (sin contenido): mientras exista la cuenta; se borra al eliminarla | `0024_central_audit.sql:11-13`; `accounts.ts` deleteAccount (`central_audit`); `planStore.ts` NO lo toca | Sí | Decir que «Borrar mis datos del plan» no lo borra |
| 12 | PDF del plan: durante el plan + 7 días, luego 90 días desde el envío | `usage.ts:117-126,168-179`; `planPolicy.ts:11` | Sí | — |
| 13 | El teléfono guarda copia descifrada «para que puedas leerlos» | `src/lib/chatFiles.ts:1-14,20-37`: descifrado en caché, borrado al cerrar (iPhone) o al salir del chat / siguiente arranque (Android) | Sí, con matiz | Precisar que en Android otra app (visor PDF) puede conservar su copia: sale por la hoja de compartir del sistema |
| 14 | «Correo»: la app no pide correo ni nombre al vincular | `src/lib/account.ts:187,202` (`requestedScopes: []`, `scopes: []`); `server/src/routes/account.ts:13` («email and name are never stored») | Sí | El token de Google puede traer el correo y llega al servidor sin guardarse: decirlo (hecho). **NO VERIFICADO**: contenido real del token de Google |
| 15 | Correo de contacto/devoluciones | `src/config.ts:26`; `server/wrangler.jsonc:91` (`soporte@comefeliz.app`, Gmail personal) | Sí | Recomendación del propio código (`wrangler.jsonc:90`): correo propio del negocio |
| 16 | Asistente con IA: texto descifrado en la PC del coach, pasa por el servidor, «intenta quitar» nombre y contactos, va a Anthropic; no se guarda | `server/src/lib/assistant.ts:95-113` (`redactPersonal`, «best effort»), `:232-244` (plan, días, sin leer, etiquetas sin limpiar); logs solo de error (`:169-184`) | Sí | — |
| 17 | (No se dice) copia diaria de la base a R2, 14 días, con formularios, planes, versiones, mensajes cifrados, cuentas | `server/src/lib/backup.ts:1-45` (`KEEP_BACKUPS = 14`, `BACKUP_TABLES` incluye `plan_intakes`, `coach_plans`, `coach_plan_versions`, `chat_messages`, `accounts`; NO `chat_files` ni `chat_file_parts`); `wrangler.jsonc:39-42` | **No (omisión grave)** | Añadido en política §7 y §11; la página `/delete-account` dice «Se borra al momento»: matizar «hasta 14 días en copias» |
| 18 | «Se borra al momento» al eliminar la cuenta | `accounts.ts:287-310`: una sola transacción; deja marcas vacías de planes borrados (`delete-account` ya lo dice) | Sí (en la base) / No (copias) | Ver 17 |
| 19 | Los coaches usan la misma llave; cualquiera lee todo | `0024_central_audit.sql:7-8`; `src/i18n/es.ts:915,996` | Sí | — |
| 20 | (No se dice) la Central escribe HTML temporal y el PDF en el disco del coach | `coach-app/src/main.ts:288-293,1121` | **No (omisión)** | Añadido en política §6. Las fotos de revisión no se escriben a disco (`main.ts:914-928`) |
| 21 | Aviso «Tu plan se actualizó» no lleva contenido | `src/lib/chatPush.ts:10-12` (comentario: «sends the notification without the text») | Sí (por comentario) | **NO VERIFICADO** en el servidor (`server/src/routes/chat.ts` notifyClient, no leído a fondo) |
| 22 | Marcos y Génesis «no médicos ni nutricionistas» | `src/i18n/es.ts` `intake.notMedical` | Sí | — |
| 23 | Cuenta vinculada obligatoria para planes | `server/src/routes/intake.ts` (`isAccount`, 403 `account_required`) | Sí | — |
| 24 | Retención del texto del chat: 12 meses; voz 90 días | `usage.ts:106-107` | Sí | `docs/PRIVACIDAD.md` coincide; marcar «Preguntar al abogado» el plazo |

## Texto corregido (para pegar en la política y en `privacyInfo`)

> **Tu plan y tus datos de salud.** Cuando compras un plan respondes un formulario de salud (objetivo, experiencia, días y lugar de entreno, comidas, lo que no comes, alergias, y dolores o lesiones que decidas contar). Mientras lo llenas, un borrador queda en el almacenamiento seguro de tu teléfono. Al enviarlo sale cifrado de extremo a extremo: lo pueden leer tú, Marcos Feliz y Génesis Vargas (coaches de fitness y de transformación, no médicos ni nutricionistas); nuestro servidor guarda la caja cifrada y no puede leerla. Se guarda sin límite de tiempo para que puedas renovar; si tiene más de 6 meses cuando compras de nuevo, te pedimos uno nuevo. Se borra con «Borrar mis datos del plan» o al eliminar tu cuenta vinculada.
>
> **Fotos de la revisión semanal.** Son opcionales y solo salen del teléfono si activas «Enviar las fotos». Se reducen y se vuelven a codificar (lo normal es que así pierdan la ubicación), viajan cifradas, los dos coaches las pueden ver y el servidor las guarda 90 días sin poder verlas. Hasta que las envías, copias suyas esperan en la caché de la app.
>
> **Versiones de tu plan.** Cada versión se guarda cifrada con su nota «Qué cambió» mientras el plan exista. El PDF del plan se guarda mientras se prepara, está entregado, en curso o en pausa, y 7 días más después de su último día; luego, a los 90 días de enviarlo.
>
> **Correo.** La app no te pide correo. Si vinculas con Google, el comprobante puede traerlo; llega a nuestro servidor y no lo guardamos. Si escribes a Marcos por correo (devoluciones, borrado, reportes), él recibe tu dirección como en cualquier correo.
>
> **Copias de seguridad del servidor.** Cada día guardamos una copia comprimida de las tablas de cuentas, compras, formularios, planes y mensajes en un depósito privado de Cloudflare (donde el contenido sensible ya está cifrado de extremo a extremo) y conservamos las últimas 14. Lo que borres puede seguir hasta 14 días en esas copias. Los PDF y las fotos de revisión no van en ellas. (Nota interna: verificar antes de publicar si el bucket R2 tiene además cifrado en reposo adicional gestionado por Cloudflare).
>
> **Registro del coach.** Guardamos un registro sin contenido de lo que el coach hizo con tu plan (entregado, no viable, coach, versiones y fechas) mientras exista tu cuenta; «Borrar mis datos del plan» no lo borra, eliminar la cuenta sí.

(La frase «copia cifrada o ya cifrada» describe que el contenido sensible ya está cifrado de extremo a extremo; el archivo en sí no se cifra con otra llave: **NO VERIFICADO** si el depósito R2 tiene cifrado propio. Redactar tras confirmarlo.)

## Preguntar al abogado
1. Datos de salud (formulario, fotos de cuerpo, lesiones): ¿consentimiento expreso y por separado antes del envío?
2. «Sin límite de tiempo» para el formulario: ¿es defendible? ¿plazo máximo?
3. Dos coaches leyendo a todos los clientes: ¿aviso específico y confidencialidad entre ellos?
4. Copias diarias de 14 días con datos de personas que pidieron borrar.
5. Texto del chat 12 meses y voz/PDF 90 días: ¿plazos aceptables?
