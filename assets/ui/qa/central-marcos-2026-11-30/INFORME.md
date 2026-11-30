# Prueba de la Central de Marcos (coach-app), 30-nov-2026

Commit probado: `4378bc6c`. Electron 38.8.6 en Windows 11. Probado con Playwright `_electron`.

> **IMPORTANTE: el servidor fue SIMULADO.** Todas las peticiones de la app las respondió un servidor falso en memoria, dentro del proceso principal. **No se probó el servidor real** (workers.dev) ni ninguna red. No salió ninguna petición del PC.

## Resultado

| Prueba | Resultado |
|---|---|
| `npm ci` (solo en coach-app) | OK. El instalador de Electron se lanzó a mano dentro de coach-app, porque npm bloqueó los scripts de instalación. La caché quedó fuera del repo. |
| `npx tsc --noEmit` | OK, sin errores |
| `node build.mjs` | OK |
| Bloqueo de red, verificado **antes** de crear llaves | OK: se bloquearon fetch global, electron.net, https, sockets de node y DNS |
| (a) El chat abre en los mensajes más nuevos | **OK.** Con 230 mensajes sembrados, abre con 131–230 y el scroll queda abajo del todo. Captura 04. |
| (b) «Ver mensajes anteriores» carga los viejos | **OK.** El 1.er clic muestra 31–230 (200 mensajes). El 2.º muestra 1–230, en orden, y el botón desaparece. Captura 05. |
| (c) Enviar un PDF pequeño | **OK.** Se envió un PDF de 402 B: una parte cifrada (`file-part`) y luego el `send` con la cabecera cifrada. El servidor simulado vio solo texto cifrado: ni `%PDF` ni el nombre del archivo. El «teléfono» ficticio abrió las cajas con su propia llave, unió el archivo y quedó idéntico byte a byte al original. Captura 06. |
| (d) Aviso de cifrado | **PARCIAL.** Sale en la bienvenida: «Solo existe en esta PC: ni el servidor ni nadie más puede leerlos» (captura 01), y el código de seguridad sale al hacer la copia (captura 02). **Dentro del chat no hay ningún aviso de cifrado.** |

## Cómo se hizo
- El arnés vive fuera del repo, en `C:\Users\marco\cf-noche\central-harness`. Primero carga `src/harness.ts` y después `coach-app/dist/main.js`.
  - Sustituye `fetch` global, `electron.net` (fetch y request), `http/https.request/get`, `net.Socket.connect`, `tls.connect`, `dns.lookup` y `shell.openExternal`. Cualquier salida que no vaya al servidor simulado se bloquea y queda en `run/network.log`.
  - En Chromium: proxy muerto (127.0.0.1:9), `disable-background-networking` y `disable-component-update`. Además, `webRequest` cancela todo lo que no sea `file:`, `data:` o `blob:`, y se apagó la descarga de diccionarios.
  - Solo se registraron los 6 bloqueos de la autoprueba. La app no intentó ninguna otra salida.
- El servidor simulado responde a `threads`, `messages` (latest / before / after, en páginas de 100 como el servidor real), `read`, `file-part` y `send`. Además:
  - Comprueba la firma Ed25519 de cada petición con la llave pública del programa y que el timestamp vaya siempre en aumento.
  - Comprueba el remitente y los destinatarios de cada caja.
  - Los servicios, los planes y el asistente responden 503 `not_enabled`.
- Cliente ficticio `u_ficticio_cliente_prueba_01`: sus llaves salen de `generateBoxKeys` y sus mensajes se sellan con `seal()` de `src/lib/e2e.ts`, igual que en el teléfono.
- Los diálogos de archivo son simulados: al abrir devuelven el PDF de prueba y al guardar escriben la copia de la llave dentro del arnés.
  - La llave y la frase son de usar y tirar. Se generaron en esta prueba y viven en un `--user-data-dir` temporal del arnés.
  - No se tocó `%APPDATA%` ni se usaron claves reales. El asistente Claude quedó apagado: sin `ASSISTANT_ENABLED` y sin claves de API.

## Observaciones
1. **No hay aviso de cifrado en la pantalla del chat** (punto d). Se podría poner una línea fija del tipo «🔒 Cifrado de extremo a extremo: solo tú y el cliente pueden leerlo».
2. El tamaño de un PDF pequeño sale como «0.0 MB» (captura 06). El código está en `app.ts`, en la burbuja del PDF, con `toFixed(1)` en MB. Ya existe `formatSize()` en `src/lib/chatPdf.ts`.
3. `npm ci` avisa de 5 vulnerabilidades (2 moderadas y 3 altas) en las dependencias de desarrollo. No se revisaron.

## Qué NO se comprobó
- **El servidor real**: ni la firma ante el Worker de verdad, ni D1, ni los límites por hora.
- Los PDF de varias partes, porque se envió uno de una sola parte, y los mensajes de error (no PDF, más de 10 MB).
- Las notas de voz, los planes, «Planes por hacer», el reto de 21 días y el asistente (apagado).
- Restaurar la copia de la llave, las notificaciones y el aviso de mensajes nuevos.
- El paquete instalable (`package:win`).
- La autoprueba de la capa Chromium quedó cortada por el bloqueo previo de `electron.net.request`. Esa capa (proxy muerto + webRequest) está puesta, pero no se demostró por separado. La CSP de la ventana también impide conexiones (`connect-src 'none'`).
