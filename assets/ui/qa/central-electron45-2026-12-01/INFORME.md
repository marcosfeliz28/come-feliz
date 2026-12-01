# Central de Marcos con Electron 45 (encargo 23), 1-dic-2026

Commit probado: `27d2d97d` (incluye «Merge Central de Marcos con Electron 45», `31867423`). Electron 45.5.0 en Windows 11. Probado con Playwright `_electron`.

> **IMPORTANTE: el servidor fue SIMULADO.** Todas las peticiones las respondió un servidor falso en memoria, dentro del proceso principal (el mismo arnés de la prueba del 30-nov). **No se probó el servidor real** ni ninguna red: no salió ninguna petición del PC. No se tocó `%APPDATA%` ni ninguna Central instalada: solo user-data temporal.

## Resultado: todo OK

| Prueba | Resultado |
|---|---|
| `npm ci` (solo en coach-app) | OK, 0 vulnerabilidades. El instalador de Electron se lanzó a mano dentro de coach-app. La caché de Electron quedó fuera del repo (`central-harness/electron-cache45`). |
| `npx tsc --noEmit` | OK, sin errores |
| `npm run build` | OK |
| `npm run package:win` | OK: `out/Central de Marcos-win32-x64/Central de Marcos.exe` (Electron 45.5.0, 358 MB, sin firmar y sin instalar) |
| Bloqueo de red, verificado **antes** de abrir la app | OK: fetch global, electron.net, https, sockets, DNS y la sesión de Chromium, todo bloqueado |
| **Llave guardada de antes** | **OK.** Se usó una copia del user-data de la prueba del 30-nov (llave de prueba creada con Electron 38). Electron 45 la abre directamente en la lista de clientes, sin la pantalla «Crear la llave». `hasKeys`, `backupDone` y `encryption` dan `true`. `keys.bin` sigue idéntico byte a byte (no se creó otra llave). Captura 01. |
| Reabrir tras guardar con la API nueva | OK: `settings.bin`, reescrito con `encryptStringAsync`, se vuelve a leer y la llave pública es la misma |
| Chat de prueba | OK: el «teléfono» ficticio descifró el texto exacto. Captura 02. |
| Elegir un PDF | OK: el diálogo simulado devuelve un PDF de 402 B. Llega cifrado (sin `%PDF` ni el nombre), y el teléfono ficticio lo une idéntico al original. Captura 03. |
| Botón de WhatsApp | OK: rellena «Sigamos por WhatsApp: https://wa.me/18296101655». Al abrir `wa.me`, la llamada fue a `shell.openExternal`, interceptado: solo se registró la URL y **no se abrió el navegador**. `example.com` se denegó y no se abrió ninguna ventana más. Captura 04. |
| Notificación | OK: llegó un mensaje nuevo del cliente ficticio y, en la siguiente ronda (30 s), salió «Central de Marcos: Tienes un mensaje nuevo de un cliente.». El aviso de Windows se mostró de verdad. Captura 05. |
| Copia de seguridad: guardar | OK: se escribió la copia cifrada (scrypt; campos `v, kdf, N, r, p, salt, nonce, ct`) con una frase de usar y tirar |
| Copia de seguridad: abrir | OK: en un user-data vacío, «Ya tengo una copia de la llave» recupera la misma llave. Una frase equivocada se rechaza. Captura 06. |
| `.exe` empaquetado abre | OK: abre en la bienvenida, con `isPackaged = true` y user-data temporal. En el registro de red de Chromium (`--log-net-log`) no hay ninguna URL. Captura 07. |
| Consola sin avisos nuevos | OK: 0 avisos del proceso (incluidos los de obsolescencia de Electron), 0 mensajes en la consola de la ventana y nada en stdout/stderr, en las 3 aperturas. Un aviso de control confirmó que el registro funciona. |

## Cómo se hizo
- El arnés está fuera del repo, en `C:\Users\marco\cf-noche\central-harness`, en los archivos `src/harness45.ts`, `run45.js` y `results45.json`.
  - Bloquea todas las salidas, como en el informe del 30-nov.
  - Intercepta `shell.openExternal` y `Notification.show`, y registra los avisos del proceso desde la primera línea.
  - Simula los diálogos: el PDF de prueba y una copia de la llave dentro del arnés.
- Para la llave anterior se usa siempre una **copia** de `run/userdata`, y el original no se abre. El servidor simulado conoce la llave pública mediante `setup:publicKeys`.
- La copia se guardó llamando al canal real `setup:backup` desde la ventana, porque si la copia ya existe no hay botón. Se abrió con el botón real.
- **El `.exe` empaquetado no admite el arnés**, porque Electron ignora `-r` en apps empaquetadas. Por eso se abrió así:
  - con `--user-data-dir` temporal (se comprobó antes que Electron 45 lo respeta);
  - sin llave, así que el código no crea cliente ni hace peticiones;
  - con el proxy muerto `127.0.0.1:9` y `--disable-background-networking`.
  - Solo se comprobó que abre; no se pulsó nada.
- La worktree no tiene `node_modules` en la raíz y el código de `../src` los necesita. Para no instalar nada fuera de coach-app, `central2/node_modules` es un enlace (junction) al `node_modules` ya instalado del checkout principal. No se subió al repo.

## Observaciones
1. **La frase equivocada no se ve en pantalla.** El canal devuelve «La frase no es correcta…», pero `renderError()` llama a `setup()`. Ese `call('setup:status')` correcto borra `error` antes de dibujar, así que Marcos no ve el motivo. Ya pasaba antes de Electron 45. Está en `coach-app/src/renderer/app.ts`.
2. Con un chat abierto no hay notificación del mensaje nuevo, porque la ventana lo marca como leído antes de la ronda de 30 s. Parece intencionado.

## Qué NO se comprobó
- **El servidor real**: ni la firma ante el Worker de verdad, ni D1, ni los límites.
- **El `.exe` con llave y con el arnés.** Solo se probó que abre en la bienvenida. Todo lo demás se probó con `electron.exe` 45.5.0 y el mismo `dist/`.
- **Una llave de una Central instalada de verdad**: solo se usó la llave de prueba creada con Electron 38.
- Notas de voz, planes, reto de 21 días, asistente (apagado, sin claves) y PDF de varias partes.
- Instalar o firmar el `.exe`: no se hizo.
