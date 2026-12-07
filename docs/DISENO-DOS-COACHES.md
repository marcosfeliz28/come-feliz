# Diseño · Dos coaches: Marcos Feliz y Génesis Vargas (punto 65)

Fecha: 7 dic 2026. Rama `wt/plan2b`. Punto 65 de `docs/AUDITORIA-PLANES.md`.

Marcos y Génesis venden y atienden juntos los planes personalizados («estoy haciendo para ella y para mí»). Los dos
son **coaches de fitness y de transformación**. Ninguno se presenta como médico ni como nutricionista. Los precios no
cambian.

## 1. Qué hace esta fase (lo mínimo)

| Pieza | Qué cambia | Dónde |
|---|---|---|
| Servidor: quién atiende | Columna `plan_services.coach`. `NULL` equivale al coach por defecto (Marcos), así que los planes que ya existen no cambian | `server/migrations/0020_plan_pdf_two_coaches.sql` |
| Lista de coaches | `marcos` → «Marcos Feliz» (nombre tomado de `COACH_NAME`), `genesis` → «Génesis Vargas» | `server/src/lib/coaches.ts`; para la app y la Central, `src/lib/coaches.ts` |
| Asignar | `POST /v1/coach-app/service-coach { serviceId, coach }`, firmada por la Central | `server/src/routes/intake.ts` |
| Central: lista de planes | `/v1/coach-app/services` añade `coach` y `locale` | `server/src/routes/intake.ts` |
| Cliente: quién le atiende | `/v1/chat/info` devuelve `coach: { id, name }`, tomado del plan más reciente que no esté reembolsado ni borrado | `server/src/routes/chat.ts` (`attendingCoach`) |
| Cliente: estado del plan | El servicio sincronizado lleva `coach` **fuera de la firma**: es solo una etiqueta para mostrar, nunca decide el acceso. Si se añadiera al texto firmado, todas las apps instaladas rechazarían los servicios. El teléfono lo guarda en `kv` (`planCoach:<servicio>`), igual que `planDueBy:` | `server/src/routes/plans.ts`, `src/lib/planSync.ts`, `src/lib/planSyncRunner.ts` |
| Avisos push | «Génesis Vargas te envió un plan» o «… te respondió», según quién atiende | `notifyClient` |
| App | Coach: tarjeta de cada plan con «Tu coach: Génesis Vargas». Chat: la cabecera, las burbujas y el texto de privacidad llevan el nombre de quien atiende. «Mi plan»: subtítulo y «Tu coach: …». Pantalla Coach: los dos nombres y las dos iniciales; la foto de los dos ya estaba en la cabecera. Ficha del plan: bloque «Quién te atiende», solo con los nombres, porque la foto está aprobada únicamente para la pantalla Coach | `src/app/(tabs)/coach.tsx`, `src/components/chatView.tsx`, `src/app/chat.tsx`, `src/app/my-plan.tsx`, `src/components/coachEditorial.tsx`, `src/app/plan-product.tsx` |
| Central | «Ver: Todos / Clientes de Marcos Feliz / Clientes de Génesis Vargas» en «Clientes» y en «Planes por hacer». El filtro se guarda en `settings.bin` de cada PC. Cada cliente muestra «Atiende …», y cada plan tiene el selector «Lo atiende». El PDF del plan dice «Tu coach: …» | `coach-app/src/renderer/app.ts`, `coach-app/src/main.ts` |

Si un cliente no tiene plan, cuenta como cliente de Marcos (el coach por defecto), tanto en el filtro como en el chat.
Si el servidor es antiguo y no envía `coach`, la app usa `BRAND.coachName`.

## 2. Una sola llave de equipo: qué implica para la seguridad

Por ahora los dos coaches comparten la **misma llave de la Central** (`keys.bin`): la de cifrado del chat
(`COACH_BOX_KEY`) y la de firma (`COACH_APP_PUBLIC_KEY`). Génesis trabaja con una copia restaurada de la llave de Marcos
(«Recuperar desde copia» en su PC) o en la misma PC. Esto implica:

1. **Asignar no es controlar el acceso.** La etiqueta `coach` solo cambia el nombre que ve el cliente y el filtro de la
   Central. Cualquiera de los dos puede abrir **todos** los formularios de salud, chats, planes y PDF de **todos** los
   clientes, y escribir o entregar en nombre del otro.
2. **El servidor no sabe quién hizo cada cosa.** Todas las peticiones llevan la misma firma, así que no hay registro
   de qué coach entregó un plan, escribió un mensaje o cambió la asignación.
3. **La llave existe en más sitios.** Hay una copia en cada PC y cada copia de seguridad de la llave. Si una PC se
   pierde o se ve comprometida, quedan expuestos todos los clientes, no solo los de esa coach.
4. **Retirar a una coach obliga a rotar la llave.** Para quitarle el acceso a una de las dos hay que crear una llave
   nueva, publicarla en el servidor y fijarla en una versión nueva de la app. Los teléfonos que confían en la llave
   anterior (fijada o vista por primera vez, `src/lib/coachKeyPin.ts`) mostrarán el aviso de llave cambiada y no
   abrirán el chat hasta que se resuelva. Los mensajes antiguos, cifrados para la llave anterior, solo se pueden leer
   con esa llave.
5. **Privacidad.** La política (punto 64) tiene que decir que el formulario, el chat y los planes los ven **Marcos y
   Génesis**. Hoy solo nombra a Marcos. Este cambio de texto queda pendiente del punto 64 y del abogado. Esta rama no
   toca la política.

Con dos personas de confianza que trabajan juntas, la llave compartida es aceptable al principio, siempre que se
cumplan tres condiciones: Windows con contraseña en cada PC (la llave se guarda protegida con DPAPI), una copia de la
llave guardada fuera de las PC y la política actualizada antes de encender los planes.

## 3. Fase siguiente propuesta: una llave por coach

1. **Llaves.** Cada Central crea su propio par de llaves: caja X25519 y firma Ed25519. El servidor guarda una tabla
   `coaches (id, name, box_key, sign_key, active)` en lugar de las variables `COACH_BOX_KEY` y `COACH_APP_PUBLIC_KEY`.
2. **Firma por coach.** La cabecera `X-Coach-Id` se verifica con la llave de esa coach. Así el servidor sabe quién hizo
   cada cosa: auditoría, «entregado por» y quién puede asignar.
3. **Cifrado para quien atiende.** El teléfono cifra el formulario, el chat y las fotos para la coach asignada (y, si se
   decide, también para la otra, que entonces puede cubrirla). La app recibe de `/v1/chat/info` la llave de su coach y
   la fija igual que hoy. Reasignar un cliente significa volver a cifrar el historial para la nueva coach, o aceptar
   que ella no vea lo anterior.
4. **Acceso.** Las rutas de la Central filtran por `coach`: una coach solo ve sus clientes, salvo que se marque como
   «cubre a». Las rutas `service-coach` y `service-status` registran quién actuó.
5. **Revocar.** Desactivar a una coach en la tabla corta su acceso sin rotar la llave de la otra. Sus clientes se
   reasignan con el punto anterior.
6. **Compatibilidad.** Habrá un periodo con las dos llaves. Los clientes con una app antigua siguen cifrando para la
   llave de equipo hasta que actualicen.

Esto toca el formato de las cajas (`cf-box-v1` ya admite varios destinatarios), el pin de la llave del coach en la app,
la migración del historial y la política. Encaja con F4 (datos autenticados que atan id, tipo e hilo, punto 66) y con
el punto 64. Requiere una decisión de Marcos y prueba en dos PC y un teléfono.

## 4. Qué falta probar fuera de este entorno

- En la Central, en Windows: asignar «Lo atiende», el filtro «Ver» en las dos secciones (y que se recuerde al
  reiniciar), y que «Atiende …» aparezca en la cabecera del chat.
- En un teléfono con un plan de Génesis: «Tu coach: Génesis Vargas» en la tarjeta de Coach (después de sincronizar), la
  cabecera del chat y «Mi plan». Que el aviso push diga su nombre.
- La pantalla Coach y la ficha del plan con texto grande y en una pantalla estrecha (dos iniciales y nombre largo).
