# Copia cifrada de las notas y borradores de la Central

L3-29 de la [decisión final](DECISION-FINAL-PROPUESTAS-2026-12-08.md) (CL-036). La Central Come Feliz guarda en la PC, y en
ningún otro sitio, el trabajo de los coaches que el servidor no ve: notas privadas, etiquetas, nombres de los clientes,
respuestas guardadas, revisiones semanales marcadas y borradores de planes. Si la PC se daña, eso se pierde. Esta copia lo
guarda en un archivo cifrado.

## Qué lleva y qué no

| Lleva | No lleva |
| --- | --- |
| Notas privadas, etiquetas y nombres de cada cliente | **La llave** (para eso está la copia de la llave, «Guardar la copia de la llave») |
| Respuestas guardadas | Las llaves de chat de los clientes que la PC ya conoce (la PC nueva las vuelve a aprender) |
| Revisiones semanales vistas y marcadas «revisada» | La dirección del servidor y los ajustes del asistente |
| Borradores de planes («Planes por hacer») | Mensajes, audios, PDF o formularios (están cifrados en el servidor) |

Sin la copia de la llave, los mensajes de los clientes no se pueden leer, con o sin esta copia. Haz las dos.

**DM-01.** Hoy Marcos Feliz y Génesis Vargas comparten una llave y las dos ven a todos los clientes, así que la copia lleva
las notas y borradores de todos. Si Marcos decide una llave por coach (DM-01), esta copia se revisa.

## Cómo se cifra

Con una frase de al menos 12 caracteres que eliges al guardarla: scrypt (N = 2^17) y XChaCha20-Poly1305, lo mismo que la
copia de la llave (`backupSecret` de `src/lib/e2e.ts`). El archivo solo dice en claro que es una copia de la Central, la
fecha y cuántas notas y borradores tiene; ningún nombre ni texto. Código: `coach-app/src/careBackup.ts`.

Puedes usar la misma frase que la copia de la llave o una distinta. Guarda el archivo lejos de la PC (USB, nube) y la frase
en otro lugar.

## Guardar una copia

1. En la Central: **💾 Copia de notas y borradores** → escribe la frase dos veces → **Guardar copia cifrada**.
2. Elige dónde guardar `central-come-feliz-notas-AAAA-MM-DD.json`.
3. La Central dice cuántas notas, etiquetas, nombres, respuestas y borradores lleva.

Conviene hacerlo una vez a la semana y antes de cambiar de PC o de actualizar Electron.

## Recuperar una copia (restaurar)

1. La Central tiene que tener su llave (la de siempre, o recuperada con «Ya tengo una copia de la llave»).
2. **💾 Copia de notas y borradores** → escribe la frase de la copia → **Recuperar desde una copia** → confirma → elige el
   archivo.
3. Las notas, etiquetas, nombres, respuestas guardadas, revisiones y borradores de esta PC se **cambian** por los de la
   copia. Lo que había se guarda antes, sin borrarlo, en la carpeta de datos (`%APPDATA%\Central de Marcos`):
   `settings.bin.antes-de-restaurar-<número>` y `drafts.bin.antes-de-restaurar-<número>`.
4. Si la frase no es correcta, si el archivo no es una copia de notas (por ejemplo, la copia de la llave) o si está
   dañado, la Central lo dice y **no cambia nada**.

**Deshacer una recuperación:** cierra la Central, borra `settings.bin` y `drafts.bin` y cambia el nombre de los
`.antes-de-restaurar-<número>` a `settings.bin` y `drafts.bin`. Solo funciona con la misma cuenta de Windows (están
protegidos por Windows).

## Ensayo de recuperación

`server/test/central-care-backup.test.ts` hace el ensayo con datos inventados: guarda una copia, la recupera con la frase
correcta y comprueba que todo vuelve igual; con una frase equivocada o un archivo cambiado no se recupera nada; un archivo
editado a mano no puede meter claves raras ni borradores fuera de los límites; y la copia nunca lleva la llave.

En la PC (con datos inventados, antes de usarla con clientes reales): escribe una nota y un borrador de prueba, guarda la
copia, borra la nota, recupera la copia y comprueba que la nota y el borrador vuelven.
