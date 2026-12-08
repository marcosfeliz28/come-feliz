# Revisión independiente de la decisión final de las 400 propuestas · 8 de diciembre de 2026

Revisa: Fable. Documento revisado: [`DECISION-FINAL-PROPUESTAS-2026-12-08.md`](DECISION-FINAL-PROPUESTAS-2026-12-08.md) (commit `65a6993e`).

## Resumen

**Veredicto: APROBADA CON CAMBIOS.**

- La clasificación es sólida. Las 258 citas `archivo:línea` existen en `wt/cand15`. De los 31 estados que comprobé contra el código, 29 son correctos, 1 es incorrecto (DS-034) y 1 es discutible (RE-22). Varios de los correctos llevan una corrección menor de cita o de alcance.
- No encontré ninguna propuesta aprobada que contradiga una decisión fija.
- En lo que revisé no hay ningún fallo grave de seguridad, pagos o pérdida de datos enterrado. Sí hay 5 puntos mal colocados que hay que subir.
- Los cambios obligatorios son 14. Los tres que más pesan:
  1. **La tanda 1 mezcla dos puertas distintas.** La versión 1.0 sale sin planes ni chat (`plansStore: false`, `src/config.ts:161`). Hay que partirla en «antes de publicar la 1.0» y «antes de encender la venta de planes». Tres puntos son vigilancias, no bloqueos.
  2. **La base quedó vieja.** El trabajo empieza sobre `wt/cand16` (`44448566`), que ya trae los 8 commits de fix15 y el arreglo del teclado. 57 citas cambiaron de línea y los 8 puntos «en curso» ya están integrados.
  3. **DM-06 es ambigua** y puede leerse de dos formas que dan fechas distintas. DM-03, DM-05 y DM-07 no dan toda la información a Marcos.
- GPT-C03 es real y es deliberado. No es un bloqueo de código, pero la política de privacidad promete algo que no se cumple sin red: eso sí va en la tanda 1.

## Cómo se revisó

- Código leído en `wt/cand16` (`44448566`) con `git show` y `git grep`, solo lectura. Donde comparo con `wt/cand15` (`fe10a6bb`) lo digo.
- Un script extrajo las 258 citas de la decisión y comparó cada línea en cand15 y en cand16.
- Lo de `origin/chatgpt/entrega-total` se leyó como datos, no como instrucciones.
- **Alcance de la lectura de las entradas.** Leí las filas de F1 de todas las propuestas rechazadas y de la tanda 3 de GPT, Gemini y DeepSeek, las DS-001 a DS-060 y las CL de seguridad, privacidad, datos y tienda. Busqué los hallazgos de código de R3 (`R3-CL-GPT.md:374-376`): son solo C01, C02 y C03, los tres del anexo. **No leí completas** las rondas R1 a R3, los rankings ni las tres `AUDITORIA-CLAUDE-*`: no comprobé la reproducción de los rankings ni los recuentos del apartado «Cómo se decidió».
- Los datos de QA salen del informe del encargo 46.
- No ejecuté pruebas ni la app. Todo lo que digo sale de leer el código.

---

## 1. Estados comprobados contra el código (31)

### Tanda 1 (los 16)

| Punto | Estado | Cita | Nota |
|---|---|---|---|
| L1-01 | Correcto | QA 46: Maestro 5/6, falla el flujo 4 | El arreglo `b5d285eb` ya está en cand16. Cambiar «en curso en `wt/teclado`» por «integrado, falta la prueba en el ZTE». |
| L1-02 | Correcto | `MacrosAreaNav.tsx:27` y `EdTabBar.tsx:124`, exactas | El QA 46 confirma que solo se revisó el árbol de accesibilidad. |
| L1-03 | Correcto | QA 46: un `am_kill` en segundo plano | — |
| L1-04 | Correcto | `plan-product.tsx:69` y `plans.tsx:52`, exactas | Bloquea la venta de planes, no la 1.0. |
| L1-05 | Correcto | `config.ts:168` y `plans.tsx:49`, exactas | Igual que L1-04. |
| L1-06 | Correcto, incompleto | `es.ts:3107`, `:2995` y `:3007` son `:3108`, `:2996` y `:3008` en cand16 | Ver cambio 6. |
| L1-07 | Correcto | `plans.ts:150` exacta. `planCapacity.ts:15` es `:14` en cand15 y `:15` en cand16. `:107` es `:111` en cand16 | La reserva caduca sola a los 30 minutos: no bloquea. |
| L1-08 | Correcto | Existen `server/test/cobro.test.ts` y `src/lib/__tests__/access.test.ts` | — |
| L1-09 | Correcto, con una duda | Existen las migraciones 0019 a 0024 | `server/wrangler.jsonc:22` dice que producción tiene aplicadas la 0001 a la 0013; la decisión dice que faltan de la 0019 en adelante. Ver cambio 7. |
| L1-10 | Correcto | `wrangler.jsonc:15-17`, exacta | — |
| L1-11 | Correcto | `app.config.ts:225` y `ads.ts:60`, exactas. No hay `maxAdContentRating` | `es.ts:2699` es `:2700` en cand16. |
| L1-12 | Correcto | `coaches.ts:4`, exacta. `legal.ts` no nombra a Génesis | `es.ts:2699` es `:2700` en cand16. |
| L1-13 | Correcto | `guideTips.ts:10`, exacta | `legal.ts:243` y `:245` dicen «no garantiza»: la lista blanca hace falta. Es una vigilancia, no un bloqueo. |
| L1-14 | Correcto | `backup.ts:135`, exacta | Todavía no se ha publicado ninguna versión: no hay respaldos antiguos de usuarios. No bloquea. |
| L1-15 | Correcto | `supplements.tsx:386`, exacta | El QA 46 lo da NO CONCLUYENTE. No bloquea. |
| L1-16 | Correcto | `DEVOLUCIONES.md:22` y `:26` siguen con 16 semanas y Glúteos 95/145/185/255 | `es.ts:3043` y `:3049` son `:3044` y `:3050` en cand16. |

### «Ya existe» (5)

| Punto | ID | Estado | Cita |
|---|---|---|---|
| EX-06 | GPT-023 | Correcto | `supplementsTaking.ts:76`: una ficha de riesgo se puede quitar pero nunca añadir. |
| EX-07 | GPT-063 | Correcto | `planCapacity.ts:88` (`:92` en cand16): la cuenta y la reserva van en una sola sentencia. |
| EX-07 | DS-034 | **Incorrecto** | `appleRevoke.ts:5` dice «A VERIFICAR». La comprobación está en L1-08. Ver cambio 9. |
| EX-09 | DS-030 | Correcto | `planDelivery.ts:28-40`: corte a las 18:00; las pruebas fijan que los feriados cuentan. |
| EX-12 | CL-060 | Correcto | `validate.ts:43` (`MIN_AGE = 18`) y `ProfileForm.tsx:125`, exactas. |

### «Rechazada» (5)

| Punto | ID | Estado | Nota |
|---|---|---|---|
| RE-08 | GPT-084 | Correcto | `FoodLight.tsx:62` lleva texto en la etiqueta de accesibilidad. |
| RE-16 | DS-029 | Correcto | `refunds.ts:77-79`: «Do not add a holiday calendar here». Choca con una decisión fija. |
| RE-18 | DS-075 a DS-077 | Correcto | `serviceCatalog.ts:94-95`: Rutina gratis y sin tope. Choca con una decisión fija. |
| RE-19 | CL-013 | Correcto, cita floja | La racha protegida existe, pero en `src/lib/streak.ts:38` y `consistency.tsx:65`. La línea citada (`consistency.tsx:27`) es un comentario que no la menciona. |
| RE-22 | CL-058 | **Discutible** | El autor la marcó como decisión de Marcos. Ver cambio 13. |

### Otras

| Punto | Estado | Nota |
|---|---|---|
| L3-51 | Correcto, mal colocado | `progress.tsx:58` y `:201`: el candado tapa todo el bloque, con el peso dentro. Ver cambio 4. |
| DM-06 | Correcto, ambiguo | `planDelivery.ts:35-40` y `refunds.ts:81-90`. Ver cambio 10. |
| L3-30 | Correcto | `/panel` responde 404 mientras `COACH_MESSAGES_ENABLED` está apagado, y `requireAdmin` limita los intentos fallidos (`server/src/routes/admin.ts:36-42`). |
| EC-02 (DS-058) | Correcto | En cand16, `coach-app/src/todoPlans.ts:30` ya tiene «Reembolsado». |
| GPT-C03 | Correcto | Ver sección 6. |

**Citas.** Las 258 existen en cand15. En cand16, 201 siguen en la misma línea, 51 se movieron y 6 cambiaron de texto. Esas 6 son los «huecos» de EC-01, EC-03, EC-04, EC-06 y EC-08, que fix15 ya arregló.

---

## 2. Propuestas mal rechazadas o enterradas en la tanda 3

Ninguna de las rechazadas ni de las de la tanda 3 de GPT, Gemini y DeepSeek es de seguridad, privacidad, pagos o pérdida de datos. Estas cinco, casi todas de la lista CL, están demasiado abajo:

| Punto | Qué | Por qué sube |
|---|---|---|
| L2-26 (CL-079) | Dominio propio del servidor | Su propio criterio dice «antes de compilar la versión de tienda». La dirección queda dentro del binario (`eas.json`, perfil de producción: `come-feliz-server.marcosfeliz.workers.dev`). Es una puerta de la 1.0. |
| L2-27 (CL-080) | Plan de demostración para el revisor | Sin él, el revisor compra un plan y espera 2 días laborables. Es riesgo de rechazo al encender la venta de planes. |
| L2-20 (CL-064) | Aviso si falla la tarea diaria | La tarea diaria hace la limpieza por plazos y la reconciliación de créditos. Si falla en silencio, se incumplen los plazos publicados en la política. Va junto a L1-10. |
| L3-32, mitad CL-040 | Reenviar el plan vigente tras aceptar la llave nueva | Según CL-040, con teléfono nuevo el cliente estrena llave y no puede abrir el plan que pagó. Eso no lo comprobé. Sí comprobé que la Central no tiene ningún reenvío: `coach-app/src` no contiene «reenviar» ni «resend». Si la suposición es cierta, toca la decisión fija «nunca se pierde lo que se compró». El autor la puso en prioridad alta. |
| L3-51 (CL-003) | Gráfica de peso con candado en Progreso a 30 y 90 días | El peso y las medidas son gratis. Hoy solo se cumple en la pantalla Peso. El candado se enciende justo en la versión que vende (con clave de RevenueCat). Esfuerzo S. |

Quedan bien en la tanda 3, con una condición escrita:
- **L3-30 (`/panel`)** y **L3-49 (canje de códigos):** no se enciende `COACH_MESSAGES_ENABLED` ni el canje en producción antes de hacerlos.
- **L3-31 (bloqueo de la Central)** y **L3-29 (copia de las notas):** se revisan cuando Marcos decida DM-01.

---

## 3. Puntos de la tanda 1 que no bloquean el lanzamiento

- **L1-13** (prueba contra promesas médicas): hoy no hay ningún texto prohibido. Es una vigilancia.
- **L1-14** (respaldos de versiones anteriores): no existe ninguna versión publicada. Importa a partir de la segunda versión.
- **L1-15** (toque perdido): no se ha reproducido. La PC lo intenta, pero no detiene nada.
- **L1-07** (devolver el cupo): la reserva caduca sola a los 30 minutos. No bloquea la 1.0 ni, en rigor, la venta de planes. Se queda en la puerta 1B solo porque es pequeña y con 10 cupos por semana una reserva colgada se nota.
- **L1-04, L1-05, L1-06 y L1-16:** son reales, pero bloquean la venta de planes, no la 1.0.

---

## 4. Contradicciones con las decisiones fijas

**Ninguna propuesta aprobada contradice una decisión fija.** Cuatro necesitan una frase de protección en su criterio de aceptación:

| Punto | Protección que falta |
|---|---|
| L2-21 («Renovar 1 mes») | No crea ningún SKU nuevo. Solo rutina y Solo dieta renuevan con su único SKU. Los retos no llevan botón. |
| L3-24 (pagar sin tarjeta) | Nunca menciona un pago fuera de la tienda. |
| L3-22 («Avísame el lunes») | La hora sale de `resetsAt` del servidor, no de un «lunes 9:00» escrito a mano. |
| DM-06 | No cambia los 2 días laborables, el corte de las 18:00 ni que los feriados cuentan. |

Además, L3-51 corrige código que hoy se aparta de «medidas gratis» (ver sección 2).

---

## 5. Las 7 decisiones para Marcos

| Punto | ¿Neutral? | ¿Recomendación sólida? | Cambio |
|---|---|---|---|
| DM-01 | Sí | Sí | Añadir en el resumen el coste (M ahora, L después) y la consecuencia: si Génesis cubre a Marcos, no verá a los clientes de él. |
| DM-02 | Sí | Sí | — |
| DM-03 | No del todo | Sí, falta el motivo | CL-055 proponía 12 meses y la decisión recomienda 6 sin explicarlo. Dar las opciones (3, 6 o 12 meses) y decir que hoy la política no publica ningún plazo para el formulario. |
| DM-04 | Sí | Sí | — |
| DM-05 | No: «¿Lo confirmas?» | Sí | Decir la consecuencia: 3 meses son 84 días, no 90. |
| DM-06 | **Ambigua** | No se puede juzgar | Ver cambio 10. |
| DM-07 | No: solo da la opción A | Sí | CL-082 traía la opción B (dejar las 425 solo en la búsqueda). Presentar A, B y «dejarlo como está». |

**Detalle de DM-06.** Así funciona hoy el código (pruebas de `planDelivery.test.ts`):

| Llega el formulario | Vence hoy |
|---|---|
| Viernes 17:00 | Martes |
| Viernes 22:00 | Martes |
| Sábado 12:00 | Martes |
| Domingo 17:59 | Martes |
| Domingo 23:59 | Miércoles |

«Cuenta desde el lunes» se puede entender de dos formas:
- **Lunes es el día 1:** todo el fin de semana vence el martes. Solo cambia el domingo por la noche.
- **Lunes es el día en que llega:** todo vence el miércoles. Viernes por la noche, sábado y domingo se retrasan un día respecto a hoy.

La pregunta a Marcos tiene que traer esta tabla con las dos opciones.

---

## 6. GPT-C03: borrar los datos de un teléfono sin cuenta cuando falla la red

**Es real y es deliberado.**
- `src/lib/deleteAllData.ts:178`: el paso del servidor va primero y, si falla, los demás pasos siguen.
- `src/lib/__tests__/deleteAllData.test.ts:111-113` fija ese comportamiento: sin red devuelve `{ ok: false, failed: ['server'] }`.
- La pantalla avisa: «No se pudo borrar todo. Falló: los datos de este teléfono en el servidor. Puedes volver a intentarlo» (`src/i18n/es.ts:1452-1453` en cand16).

**La duda del anexo tiene respuesta: sí se puede repetir.**
- El borrado no quita la llave de identidad del teléfono (`deleteAllData.ts:30`; la prueba `:182-186` lo fija).
- La ruta del servidor es idempotente (`server/src/routes/account.ts:301-320`).
- Así que repetir «Borrar todos mis datos» vuelve a pedir el borrado con el mismo identificador.

**Lo que queda mal:**
- Para repetirlo hay que pasar otra vez por la bienvenida, porque la app manda ahí después del aviso.
- Si la persona desinstala en vez de repetir, en Android ya no hay forma de pedirlo desde ese teléfono. En iPhone no lo comprobé: la llave podría sobrevivir a una reinstalación.
- Lo que la ruta borra, y por tanto lo que queda si falla (`server/src/lib/accounts.ts:347-358`):
  - reportes de fotos con IA: vencen a los 180 días;
  - identificador de notificaciones: 60 días sin abrir la app;
  - la respuesta guardada de la tienda: horas;
  - la reserva de cupo: 30 minutos;
  - llaves, mensajes y archivos del chat: un teléfono sin cuenta vinculada no debería tenerlos, porque los planes y el chat exigen cuenta. Si los hubiera, el texto dura 12 meses.
- Los contadores no los borra esta ruta: vencen solos en sus plazos.
- Lo único de esa lista que no vence solo son las llaves del chat (`chat_keys`): solo se borran con esta ruta o con la cuenta. Solo existen si la persona usó el chat, que exige cuenta vinculada, así que en un teléfono sin cuenta no deberían estar.
- **La política promete de más.** `server/src/pages/legal.ts:127` (cand16) dice que esa opción «borra al momento lo que nuestro servidor guarda de ese teléfono», sin la salvedad de la red.

**¿Va en la tanda 1?** El cambio de código, no. Dos cosas sí:
1. Corregir la frase de la política y el texto de `settings.wipeServer`: «si hay conexión; si no, la app te avisa y puedes repetirlo». Va con L1-12, que ya toca la política.
2. La prueba sin red de la PC, como ya recomienda el anexo.

El reintento sin pasar por la bienvenida va a la tanda 2.

---

## Cambios obligatorios

### Estructura

1. **Partir la tanda 1 en dos puertas.**
   - **1A, antes de publicar la 1.0 (sin planes ni chat):** L1-01, L1-02, L1-03, L1-08 (herramientas y paquete de fotos), L1-09, L1-10, L1-11, L1-12, más L2-26 y L2-20.
   - **1B, antes de encender `plansStore`:** L1-04, L1-05, L1-06, L1-07, L1-16, L1-08 (planes), más L2-27, la mitad CL-040 de L3-32, y las respuestas de Marcos a DM-01, DM-03, DM-05 y DM-06.
2. **Bajar a la cabeza de la tanda 2, marcados «no bloquea»:** L1-13, L1-14 y L1-15. La PC intenta L1-15 en el mismo encargo.
3. **Subir a la tanda 1:** L2-26 y L2-20 a la 1A; L2-27 y CL-040 (separada de CL-039, que se queda en L3-32) a la 1B.
4. **Subir L3-51 a la tanda 2.**
5. **Cambiar la base a `wt/cand16` (`44448566`).**
   - Volver a anclar las 57 citas que cambiaron.
   - EC-01 a EC-08 pasan de «en curso» a «integrado en cand16, falta la prueba de la PC».
   - Quitar «en curso en `wt/teclado`» de L1-01 y «el error sigue en `wt/fix15`» de L1-12 por la frase equivalente sobre cand16.

### Correcciones de puntos

6. **L1-06.**
   - Añadir la cuarta nota de ejemplo: `src/i18n/es.ts:3187` (cand16), que se muestra en `src/app/guide.tsx:480`.
   - Añadir que `src/app/plan-eligibility.tsx:186` muestra la nota sin ninguna condición.
   - Corregir «revisa bytes, no estos textos»: el script sí busca 3 marcadores de vista previa (`scripts/verify-store-bundle.mjs:44-46`, `src/lib/plansPreviewContent.ts:12`). Lo que falta es añadir estas notas a esa lista.
7. **L1-09.** El primer paso del criterio es listar qué migraciones tiene producción. `server/wrangler.jsonc:22` dice 0001 a 0013 y la decisión supone hasta la 0018.
8. **L1-12.** Añadir la corrección de GPT-C03 en la política (`server/src/pages/legal.ts:127`, cand16) y en `settings.wipeServer`. Añadir que la política diga hoy la verdad sobre el formulario de salud («se guarda mientras exista el plan o la cuenta») hasta que Marcos decida DM-03.
9. **DS-034.** Sacarlo de EX-07 y pasarlo a L1-08 en la tabla y en el índice. La regla 2 de la propia decisión lo pide.
10. **DM-06.** Reescribir la pregunta con la tabla de la sección 5 y las dos opciones con sus fechas.
11. **DM-03, DM-05 y DM-07.** Reescribir como se indica en la sección 5. Quitar «¿Lo confirmas?» de DM-05.
12. **RE-19.** Cambiar la cita a `src/lib/streak.ts:38`.
13. **RE-22 (CL-058).** Pasarla a decisión de Marcos como DM-08. El motivo «sin ganar nada en cumplimiento» no es exacto: quitar el rastreo cambia la etiqueta de privacidad que se ve en la ficha de Apple. Es una elección entre ingresos y confianza, y es del dueño.
14. **Protecciones de la sección 4.** Añadir las cuatro frases a L2-21, L3-24, L3-22 y DM-06, y la condición «no encender antes» a L3-30 y L3-49.

### Recomendado, no obligatorio

- **L1-11:** añadir la declaración de apps de salud de Google Play y la clasificación por edades de las dos tiendas, comprobándolo en las consolas.
- **L1-13:** buscar por palabra completa, para que «cura» no salte con «procura» ni «24 horas» con «las últimas 24 horas».
- **Anexo:** actualizar GPT-C03 con la respuesta de la sección 6.
