# Mantener al día el Electron de la Central

L3-42 de la [decisión final](DECISION-FINAL-PROPUESTAS-2026-12-08.md) (CL-062). La Central Come Feliz es un programa de
Electron: lleva dentro su propio Chromium y su propio Node. Si no se actualiza, se queda con los fallos de seguridad que
ya se arreglaron en versiones nuevas. Aquí está la versión actual, cuándo se revisa y cómo se cambia.

## Versión actual

| Qué | Valor (8 dic. 2026) |
| --- | --- |
| Electron instalado (`coach-app/package-lock.json`) | **45.5.0** (salió el 24 nov. 2026) |
| Rango en `coach-app/package.json` | `^45.5.0` |
| Más nueva estable en npm | 45.6.1 (3 dic. 2026). En prueba: 46.0.0-beta.1 |
| Versiones mayores con soporte | 45, 44 y 43 (Electron mantiene las tres últimas) |

La 45.5.0 tiene soporte, pero le faltan los arreglos de la 45.6.x. **Primera tarea:** subir a la 45.6.1 en la revisión de
diciembre, con los pasos de abajo.

## Comprobarlo

```bash
cd coach-app
npm run check:electron          # compara lo instalado con la más nueva de npm
node scripts/check-electron.mjs 46.0.0   # sin red: compara con la versión que le digas
```

- «está al día»: nada que hacer.
- «Aviso: … hay 45.x.y con arreglos»: actualizar en la revisión de este mes.
- «Aviso: … ya salió la 46»: planear el cambio de versión mayor este mes (ver más abajo).
- «AVISO: … ya no recibe arreglos de seguridad» (sale con código 1): la versión mayor quedó fuera de soporte. Actualizar ya,
  antes de seguir usando la Central con clientes reales.

El script no forma parte de las pruebas a propósito: su respuesta cambia con el tiempo, no con el código, y haría fallar
la CI un día cualquiera.

## Política

1. **Una revisión al mes**, la primera semana, aunque nadie avise. La hace Claude (o quien mantenga el repositorio) con
   `npm run check:electron` y apunta el resultado en el commit.
2. **Arreglos dentro de la misma versión mayor** (45.5 → 45.6): se aplican en esa revisión.
3. **Versión mayor nueva** (45 → 46): se espera a la primera versión `.1` o a dos semanas después del `.0`, y se cambia
   antes de que la versión que usamos salga del soporte (Electron saca una mayor cada 8 semanas, así que hay unos
   4 meses de margen).
4. **Un fallo de seguridad grave anunciado** (en <https://www.electronjs.org/blog> o en los avisos de GitHub de
   `electron/electron`): se actualiza esa misma semana, sin esperar a la revisión.
5. Nunca se usa una versión `alpha`, `beta` o `nightly` en la PC de los coaches.

## Cómo se actualiza

1. En una rama nueva: `cd coach-app && npm install --save-dev --save-exact=false electron@45.6.1` (o la versión que toque).
   Revisa que solo cambien `package.json` y `package-lock.json`.
2. `npm run typecheck`, `node build.mjs`, y en `server/`: `npx vitest run` (las pruebas de la Central viven en
   `server/test`, incluida la prueba de humo de la ventana `central-smoke.test.ts`).
3. **En una versión mayor**, lee las «Breaking Changes» de la versión en <https://www.electronjs.org/docs/latest/breaking-changes>.
   Lo que la Central usa y conviene revisar: `safeStorage` (la llave en disco), `contextBridge`/`ipcRenderer` (preload),
   `printToPDF` (el PDF del plan), `session.setPermissionRequestHandler` (el micrófono), `Notification` y los fuses
   (`scripts/fuses.config.json`, `scripts/flip-fuses.mjs`).
4. **En la PC de los coaches** (Windows), con una copia de la llave hecha antes:
   - `npm run package:win:secure` y abre el `.exe` nuevo;
   - comprueba que abre con la llave de siempre (si pide crear una llave nueva, **no la crees**: la carpeta de datos no
     es la misma; para y avisa);
   - abre un chat, escucha un audio, abre «Planes por hacer», abre un borrador guardado y genera «Ver PDF»;
   - deja la Central sin tocar hasta que se bloquee y desbloquéala.
5. Si algo falla en la PC, se vuelve al `.exe` anterior (guárdalo hasta comprobar el nuevo). La carpeta de datos
   (`%APPDATA%\Central de Marcos`) es la misma para las dos versiones.

## Registro

| Fecha | De | A | Quién | Notas |
| --- | --- | --- | --- | --- |
| 8 dic. 2026 | — | 45.5.0 | Claude | Se crea este documento. Falta subir a la 45.6.1. |
