# Central Come Feliz

Programa para la PC de los coaches (Marcos Feliz y Génesis Vargas): el chat cifrado con los clientes de Come Feliz. El diseño está en
[`docs/CENTRAL_COACH.md`](../docs/CENTRAL_COACH.md).

**Nombre (L3-33, 8 dic. 2026).** En la ventana, los avisos y los textos se llama «Central Come Feliz». El paquete sigue
llamándose «Central de Marcos» (`package.json`, el `.exe` y la carpeta de datos de Windows `%APPDATA%\Central de Marcos`),
porque Electron saca de ahí la carpeta donde están la llave y los borradores: cambiarlo dejaría la llave atrás. El nombre
del `.exe` se puede cambiar más adelante, cuando la PC compruebe que la carpeta de datos no se mueve.

**Hecho (tanda C4, primera parte):**
- Lista de clientes con mensajes sin leer.
- Chat de texto y de audio: escuchar, responder escribiendo o grabando, y el botón «Sigamos por WhatsApp».
- Un nombre para reconocer a cada cliente; se guarda solo en la PC.
- Aviso de Windows cuando llega un mensaje. El aviso no dice quién escribió ni el texto.

**Falta:** formulario de salud, planes y dietas, y rutinas (tandas C5 a C7).

## Instalar (Windows)

1. Descomprime `Central-de-Marcos-win64.zip` en una carpeta tuya, por ejemplo `Documentos\Central de Marcos`.
2. Abre `Central de Marcos.exe`.
3. Windows puede avisar «Windows protegió su PC», porque el programa todavía no tiene firma de código. Pulsa
   **Más información** → **Ejecutar de todas formas**.

## La primera vez

1. **Crear la llave de este programa.** Se guarda protegida por Windows, con tu cuenta de usuario. Solo existe en esta PC.
2. **Guardar una copia de la llave** con una frase de al menos 12 caracteres. La copia va a un USB o a tu nube, y la
   frase a un lugar distinto. **Sin copia, si se pierde la PC no hay forma de leer los mensajes.**
3. Pasa a Claude las dos líneas que salen en pantalla (`COACH_APP_PUBLIC_KEY` y `COACH_BOX_KEY`). No son secretas: con
   ellas se enciende el chat en el servidor.

Para usarlo en otra PC: «Ya tengo una copia de la llave», con el archivo de la copia y su frase.

**Copia de notas y borradores (L3-29).** Aparte de la llave, «💾 Copia de notas y borradores» guarda en un archivo cifrado
con una frase las notas privadas, etiquetas, nombres, respuestas guardadas, revisiones marcadas y borradores de planes
(nunca la llave). Cómo guardarla y recuperarla: [`docs/CENTRAL-COPIA-NOTAS.md`](../docs/CENTRAL-COPIA-NOTAS.md).

## Seguridad

- **La llave nunca llega a la ventana.** La usa solo el proceso principal (`src/main.ts`) y está cifrada en disco
  con la protección de Windows (DPAPI).
- **Peticiones firmadas.** Cada petición al servidor va firmada y no se puede repetir.
- **Mensajes cifrados de extremo a extremo** (`src/lib/e2e.ts`): el servidor no puede leerlos.
- **Fuses de Electron** (auditoría de seguridad del 7 dic. 2026): `npm run package:win:secure` fabrica el programa y luego
  apaga `RunAsNode`, `NODE_OPTIONS` y los argumentos de depuración de Node (para que nadie use el `.exe` como Node y lea la
  llave desde el proceso), cifra las cookies y obliga a cargar la app solo desde `app.asar`. La lista está en
  `scripts/fuses.config.json`. **Necesita la dependencia `@electron/fuses`, que todavía no está instalada**:
  `cd coach-app && npm install --save-dev @electron/fuses` (sin ella el script se detiene y avisa; `npm run package:win`
  sigue funcionando sin fuses). La comprobación de integridad del `app.asar` (`--asar-integrity`) queda apagada hasta
  probar en la PC que el `.exe` arranca con ella.
- **Bloqueo por inactividad (L3-31).** En «🔒 Bloqueo» se elige tras cuántos minutos sin usarla se bloquea (5, 10, 15, 30
  o 60; o nunca) y un PIN. También se bloquea al bloquear Windows o suspender la PC, y abre bloqueada. Mientras está
  bloqueada, el proceso principal no responde a la ventana más que para desbloquear. Tras 5 PIN incorrectos cada intento
  espera (30 s, el doble cada vez, hasta 15 min). Si se olvida el PIN, se abre con la copia de la llave de esta PC y su
  frase, y el PIN se quita. El PIN no cifra nada. Se revisa cuando Marcos decida DM-01.
- **Los datos por cliente** (nombre, nota, etiquetas, llave vista) solo se guardan con un id de cliente válido
  (`cf_` + 43 caracteres); lo demás se descarta al guardar y al leer `settings.bin`.
- **La ventana** no carga nada de internet, no abre otras páginas (solo enlaces `https://wa.me/…` en el navegador) y solo
  pide el micrófono.

## Mensajes para todos (L3-30)

«📣 Mensajes para todos» hace lo que hacía el panel web `/panel`: el mensaje corto que la app muestra arriba 1, 3 o 7 días
(y, si se elige, una notificación). Va con peticiones firmadas por la llave de la Central (`/v1/coach-app/broadcast-list`,
`broadcast-create`, `broadcast-delete`), no con la contraseña del panel.

- **Interruptor:** el mismo que `/panel`, `COACH_MESSAGES_ENABLED`. Apagado (lo normal hoy), las tres rutas responden
  503 y la Central lo dice. **No se enciende en producción por esta pantalla**: primero se comprueba.
- **`/panel` se queda** como está, detrás de su interruptor, hasta comprobar en la PC esta pantalla. Pasos para darla
  por buena, con el servidor de pruebas y el interruptor encendido allí: publicar un mensaje sin notificación, verlo en
  la app, verlo en la lista de la Central y en `/panel`, borrarlo y comprobar que la app deja de mostrarlo. Solo entonces,
  en otro cambio, se apaga `/panel`.


### Un mensaje a cada cliente en su chat (se suma al aviso corto)

Debajo del aviso corto, «Un mensaje a cada cliente en su chat» sella el mismo texto (hasta 280 caracteres) para cada cliente
y lo deja en su hilo. **No sustituye ni cambia el aviso corto de arriba.** Todas las reglas están en `src/broadcastSend.ts`.

- **Quién recibe:** clientes con plan personalizado vigente (el mismo que habilita el chat: formulario pendiente, por
  preparar, entregado, activo o en pausa; o terminado hace menos de 7 días contados desde el último día del plan) y cuya llave
  de chat no cambió. Llave cambiada: se salta y se cuenta aparte. Planes de prueba, reembolsados o no viables no cuentan.
- **Horario:** de 8:00 a. m. a 8:00 p. m., hora de Santo Domingo (UTC-4, sin horario de verano). Fuera de ese horario el botón
  queda desactivado con «Disponible de 8:00 a. m. a 8:00 p. m.»; con el chat apagado (`CHAT_ENABLED`), con «El chat está
  apagado; no se puede enviar.». Un envío en marcha se detiene solo al cerrar el horario y se continúa después.
- **Dos pasos, nunca automático:** «Revisar a quién se enviará» muestra «Se enviará a N clientes (M omitidos: …)» con la lista;
  el envío empieza solo con un segundo clic en «Enviar ahora».
- **Límites:** tandas de 20 clientes con 1 minuto entre tandas (1200 peticiones por hora como mucho, bajo las 2000 del coach).
- **Sin duplicados:** cada mensaje lleva un id fijo por (anuncio, cliente). Si se corta, «Continuar con los que faltan»
  y «Reintentar solo los fallidos» reusan los mismos ids: lo que ya llegó no se repite. El avance se guarda cifrado en
  `broadcast-run.bin` (junto a `settings.bin`). Al terminar sale el informe: enviados, omitidos por llave, fallidos y pendientes.
- **Pruebas** (coach-app no tiene runner propio; la lógica pura corre con el vitest del servidor, sin red):
  `cd server && npx vitest run test/central-broadcast-send.test.ts`.
- **Sin comprobar en la Central abierta:** el aspecto y el foco de la pantalla, el envío real a un servidor de pruebas con
  el chat encendido, y la notificación que recibe cada teléfono (llega «Marcos te respondió», sin texto).
## Mantener Electron al día (L3-42)

**Una revisión al mes**, la primera semana: `npm run check:electron` avisa si hay una versión con arreglos o si la
versión mayor ya no tiene soporte. La versión actual, la política y los pasos para actualizar (también en la PC) están en
[`docs/CENTRAL-ELECTRON-ACTUALIZAR.md`](../docs/CENTRAL-ELECTRON-ACTUALIZAR.md).

## Para el desarrollador

```bash
cd coach-app
npm install
npm run typecheck
npm start              # abre el programa (necesita pantalla)
npm run package:win    # fabrica out/Central de Marcos-win32-x64
npm run package:win:secure   # lo mismo y apaga los fuses de Electron (necesita @electron/fuses)
```

La prueba de punta a punta (app, servidor y programa) está en `server/test/chat-e2e.test.ts`.

### Prueba de humo de la ventana (L3-44)

`server/test/central-smoke.test.ts` abre la ventana de verdad (`src/renderer/app.ts`) en jsdom, sin pantalla, contra un
proceso principal de prueba: abre la lista de clientes, filtra por nombre (sin perder el foco), abre un plan de «Planes
por hacer», cambia el título, añade un alimento de la lista, duplica un día y comprueba que el borrador se guarda. También
comprueba que cada canal que usa la ventana existe en `preload.ts` y tiene su `handle()` en `main.ts`. Corre en la CI con
el resto de las pruebas del servidor:

```bash
cd server && npx vitest run test/central-smoke.test.ts
```

No arranca Electron: la CI instala con `--ignore-scripts` y no descarga su binario, así que Playwright `_electron` no
puede correr allí. **En la PC (Windows)**, con Electron instalado (`cd coach-app && npm install`), la prueba con el
programa real es a mano, con datos de prueba y el servidor de pruebas:

1. `npm start` (compila y abre la Central). Comprueba que el título dice «Central Come Feliz».
2. Escribe en «Buscar por nombre o etiqueta»: la lista se filtra y el cursor sigue en la caja.
3. «🗂 Planes por hacer» → abre un plan de prueba → cambia el título, añade un alimento con «+ Alimento» y un ejercicio
   con «+ Ejercicio», pulsa «Duplicar día».
4. Espera un segundo: debajo dice «Borrador guardado en esta PC». Cierra la Central y vuelve a abrirla: el borrador sigue.
5. En «🔒 Bloqueo», pon un PIN y 5 minutos, pulsa «Bloquear ahora» y desbloquea con el PIN.
6. Anota el resultado en el encargo de la PC.

## PDF del plan: papel (L3-47)

En «Planes por hacer», junto al idioma del PDF, «Tamaño del papel» elige **Carta** (8,5 × 11 pulgadas, la hoja habitual en
la República Dominicana y en EE. UU.; es la opción de la Central si no se elige nada) o **A4**. Se guarda en esta PC
(`settings.bin`) y vale para todos los PDF de planes que se hagan desde aquí: «Ver PDF», «Entregar plan» y «Entregar versión».
Los PDF ya entregados no cambian.

## PDF del plan: accesible (L3-40)

Debajo del papel, «PDF accesible» (encendido si no se toca, guardado en `settings.bin`) imprime el PDF etiquetado para
lectores de pantalla con las opciones de Chromium `generateTaggedPDF` y `generateDocumentOutline` (experimentales en
Electron 45). La página (`src/lib/planPdf.ts`) ya trae lo que esas etiquetas recogen: título y autor del documento, idioma
(`lang` es/en), un solo h1, h2 por día, h3/h4 para comidas y rutina en el orden de lectura, la tabla de la rutina con
encabezados de columna y título oculto, y el logo marcado como decorativo (`alt=""`). El índice del PDF sale de esos
títulos. **Falta** comprobar un PDF impreso con un lector de pantalla real (NVDA en Windows) antes de darlo por bueno.

## Cambio de llave de un cliente (L3-32)

Cuando la llave de chat de un cliente cambia (teléfono nuevo, app reinstalada… o alguien que se hace pasar por él), su chat
muestra «La llave de chat de este cliente cambió» con 4 pasos (`src/keyChange.ts`, `renderer/app.ts`):

1. **Pídele su código** por WhatsApp (no por el chat de la app): un texto listo para copiar le dice que abra el chat y pulse
   «Comprobar mi código de seguridad» (la mitad del teléfono, `src/app/key-check.tsx`).
2. **Compara**: se escribe o pega el código que mandó; la Central lo compara con el «Código nuevo» (sin importar espacios ni
   guiones). Si no coincide, lo dice y no deja seguir. «Lo comprobé de otra forma» sirve si lo leyó en persona o por llamada.
3. **Acepta la llave nueva** (pide confirmación; si la llave volvió a cambiar, no se acepta).
4. **Reenvía sus planes** cifrados para la llave nueva (`clients:resendPlans`): cada plan entregado de una compra sale como
   versión N+1 con la nota «Reenviado para la llave nueva de tu chat… El plan no cambió.» y su PDF hecho otra vez (papel y
   PDF accesible según las opciones de esta PC); los planes enviados desde «Planes» se suben otra vez con su id. Un plan que
   aún se prepara no hace falta. Se hace una vez por llave; pulsarlo de nuevo pide confirmación. Los PDF enviados por el chat
   no se reenvían solos.

**Pendiente:** comprobar con un cliente de prueba que cambia de teléfono que el plan reenviado se abre (L1-17). El PDF de un
plan tiene un id fijo, así que al reenviarlo las versiones anteriores (cifradas para la llave vieja) ya no abren su PDF.
