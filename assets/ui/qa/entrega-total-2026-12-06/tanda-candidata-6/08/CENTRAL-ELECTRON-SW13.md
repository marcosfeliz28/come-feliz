# Come Feliz · Candidata 6 · Central de Marcos (punto 8 / SW-13)

**Veredicto: defecto reproducido en Windows con el renderer exacto.** Una frase incorrecta al intentar restaurar una copia devuelve un error, pero la pantalla inicial no lo muestra. La prueba no demuestra un fallo al validar la frase, una pérdida de datos ni un defecto del cifrado. Sí es un bloqueo de recuperación para quien necesita saber si la frase o el archivo fallaron.

## Base y alcance

- Commit `6c3dc7218b54c9a8ade13c8283242f2167acce00`; árbol `00dea1dc2dfb6ec44b4d9a14a4b309b2ce15b2a9`. Blob del renderer: `0312efc619033be540c2408056becdc7f9663164`.
- Renderer TypeScript original extraído del commit, transpilado sin modificar y ejecutado en una ventana oculta de Electron 38.8.6 disponible en Windows, con perfil temporal independiente, sin acceso de Node en el renderer, con IPC simulado y tráfico HTTP bloqueado. No usé la instalación habitual ni una llave/copia real.
- El manifiesto de `coach-app` declara Electron `^45.5.0`. El defecto queda probado en el renderer y DOM; no quedaron probados el binario de Electron 45, el selector nativo ni la restauración/cifrado de extremo a extremo. No se cambió ningún archivo o rama del proyecto y no se hizo despliegue.

## Reproducción y evidencia

1. La ventana abrió «Central de Marcos» mediante `setup:status` (perfil ficticio sin llave).
2. Se escribió una frase ficticia y pulsó «Ya tengo una copia de la llave». El IPC simulado devolvió el mensaje literal definido por el proceso principal: «La frase no es correcta o el archivo no es una copia de la llave.»
3. El renderer hizo `setup:status → setup:restore → setup:status`. El elemento `role="alert"` existió pero su texto fue `""` antes y después de que contestara el segundo `setup:status`. La pantalla volvió al inicio y borró lo tecleado.
4. Control: al cancelar (`ok: true`, `restored: false`) no apareció ningún aviso, como corresponde; actualmente también vuelve a consultar estado. Las cinco aserciones del laboratorio pasaron, incluida cero petición HTTP; eso confirma la reproducción, no una corrección.

## Causa demostrada

En `coach-app/src/renderer/app.ts:44–51`, `call()` guarda el error en una variable global si IPC responde `ok: false`, y borra esa variable al recibir cualquier éxito. El botón Restaurar llama a `renderError()` cuando no restaura (`app.ts:79–82`). `renderError()` no presenta un mensaje: vuelve a ejecutar `setup()` (`app.ts:451–453`), que consulta `setup:status` a través del mismo `call()` (`app.ts:59–67`). La consulta de estado exitosa borra el error antes de que el nuevo formulario cree su `role="alert"` (`app.ts:84–93, 447–449`). El proceso principal sí define y devuelve el resultado de validación (`coach-app/src/main.ts:194–211`, en particular línea 204). No hay evidencia de que cambiar Electron solucione esta lógica.

## Propuesta y criterio de cierre

Mantener el resultado de restauración en esa pantalla y distinguir tres estados: **error IPC** → escribir el texto seguro en la alerta del formulario abierto, con reintento disponible y sin volver a pedir estado; **cancelación del selector** → volver al formulario sin error ni cambios; **éxito** → limpiar el aviso y pasar a la vista principal. No guardar ni registrar la frase; limpiar el campo en caso de error y devolverle el foco, sin quitar la alerta hasta que se corrija o reintente. Mientras la operación esté en curso, desactivar el botón para evitar llamadas duplicadas. No tocar cifrado, arquitectura IPC, llaves, perfiles normales ni red en este arreglo.

Pruebas de aceptación en una copia QA con Electron 45 y respaldo sintético: (a) frase incorrecta/archivo no válido mantiene la alerta visible y anunciable, permanece en la pantalla y no altera el perfil; (b) cancelación sin texto ni escritura; (c) reintento correcto limpia aviso y abre la vista principal; (d) clic repetido dispara una sola restauración; (e) probar también el camino de crear/guardar copia como regresión, porque comparte el manejador global. Usar perfil desechable y sin servidor real.

**Estado:** informe y diagnóstico listos para Claude. Sin propuesta aplicada ni desplegada.
