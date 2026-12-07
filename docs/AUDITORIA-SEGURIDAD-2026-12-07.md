# Auditoría de seguridad y privacidad (punto 22) — 7 dic. 2026

Revisión independiente (Fable) de candidata-7, del servidor y de la Central de Marcos, en solo lectura.

**Resultado:** no se encontró ninguna explotación remota activa, ningún IDOR, ningún secreto dentro del paquete ni datos personales en los registros, con la configuración actual. Chat, Planes fase C y asistente están apagados.

## Bloquea antes de encender el chat o los planes (fase C)
- **B1. Claves sin fijar.** La clave del coach la entrega el servidor (`/v1/chat/info`) y nunca se fija; la Central también acepta la clave de cada cliente desde el servidor. Quien controle el servidor podría leer o falsificar mensajes, formularios y planes.
  - **Arreglo:** fijar la clave pública del coach en `src/config.ts`, como `PLANS_PUBLIC_KEY`. La Central guarda la clave de cada cliente en el primer uso y avisa, con código de seguridad, si cambia.

## Corregir
- **F1.** El borrador del formulario de salud queda en texto plano en `comefeliz.db`, que Android incluye en su copia de seguridad. Moverlo a SecureStore.
- **F2.** Las notas de voz descifradas pueden quedar en la caché si la app se cierra a mitad. Barrer `come-feliz-chat-*` al arrancar.
- **F3.** La Central puede sobrescribir su única clave (`keys.bin`) si falla una vez el descifrado. Negarse a crear una clave si el archivo existe y validar la restauración.
- **F4.** Las cajas cifradas no van atadas a su mensaje (id, tipo, hilo). Añadirlos a los datos autenticados; requiere coordinar app, servidor y Central.
- **F5.** Con el asistente encendido, el texto pasa descifrado por el Worker. La frase «el servidor no puede leer el chat» debe matizarse.

## Notas
- `kv` del respaldo usa una lista de bloqueo, no una lista permitida.
- La copia `antes-de-restaurar.json` se guarda indefinidamente.
- Falta la opción «borrar todos mis datos».
- Dos rutas públicas del servidor sin límite de peticiones.
- Faltan los fuses de Electron.
- No se verifica `https://` de `API_URL` en el código.

El informe completo es el del agente, resumido aquí. Lo que toca a la app (F1, F2, B1 en su parte de cliente, notas) lo corrige Claude en la siguiente candidata. Lo de la Central (F3, fuses, B1 de su lado) va con el arreglo de la Central.
