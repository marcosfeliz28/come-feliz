# Come Feliz · Candidata 6 · Chat: tres correcciones

Paquete incremental para revisión e integración de Claude. No contiene historial real, respaldos, llaves, cuentas reales, cambios de servidor ni instalador. No fue desplegado.

## Identidad y comprobación

- Base única: `6c3dc7218b54c9a8ade13c8283242f2167acce00` · árbol `00dea1dc2dfb6ec44b4d9a14a4b309b2ce15b2a9`.
- Commit de esta entrega: `a7aa58e32b54ae77b8c40bfc9b97e51f2c9bd0cb` · árbol `e408f1b2fc6de941df8f8ccaa13c328e18074549`.
- Ref en el bundle: `refs/heads/chatgpt/c6-chat-retry-identity-1206`.
- `C6-CHAT-TRES-FRENTES.bundle`: SHA-256 `0e00ea322a6d4b8008e755c6c0c7e44f829ba2e4805cd39493948b552b2e77d5`.
- `CAMBIOS-C6-CHAT.patch`: SHA-256 `ac2f56403d7a1a663e65834150b961328075776a59f1a85775cdbc2973fc8335`.
- `git bundle verify` OK y `git diff --check` OK. El parche Chat y el paquete i18n `3ecd551de39f32550ef8fc4bd07a4a3791cc05f7` aplican en ambos órdenes sobre la base exacta. Árbol combinado de la prueba: `154fe896009c654af0b55b7ceb68f43fb95a9fab`. No se fusionó esa prueba.

## Cambios

1. **Borrador editable.** El texto puede seguir cambiando durante el envío. Al confirmar se borra únicamente la misma revisión que se envió. Cambiar el texto y volver a escribir la misma frase no convierte la edición en el borrador anterior.
2. **Reintento duradero.** Antes de la primera petición se guarda el mismo identificador y sobre cifrado, por perfil vinculado y con la clave pública de este equipo verificada. Se guarda solo el sobre y metadatos en SecureStore del dispositivo; no se guarda borrador en claro, SQLite compartido, exportaciones ni logs. Los fragmentos de hasta 1.500 caracteres se escriben antes de su puntero. Si falla el guardado no se envía; si se pierde la confirmación se permite reintentar explícitamente ese sobre tras reabrir Chat. Un borrador nuevo queda intacto. La confirmación únicamente retira el identificador correcto.
3. **Voz ligada a su dueño.** Se toma la identidad y sesión antes de pedir micrófono; se comprueba tras los pasos asíncronos de permiso, grabación y lectura, y antes de enviar. El transporte exige dueño de la sesión y vigencia de la vista tras obtener/renovar token. Una transición A→B→A invalida el audio anterior. Se descarta el archivo temporal; la vista no aplica resultados tardíos de otra identidad. Una petición ya entregada a la red no se puede retirar.

El caso 0003 de vista real ya existía: se conserva su prueba de reenvío idéntico y una sola burbuja. No se importó de nuevo. Se agregaron pruebas de edición concurrente, error de guardado, perfil cruzado, reabrir tras respuesta perdida, máximo Unicode, estado de escritura incierto y voz durante cambio de dueño/renovación.

## Verificación y límites

TypeScript sin errores y ESLint de los 13 archivos tocados sin errores. `83/83` pruebas focales, `8/8` suites, con transporte, cambio de cuenta, audio y SecureStore simulados. No se probó SecureStore nativo ni persistencia en un proceso real en Android/iOS, grabación o servidor con cuenta real. No se ejecutó la suite global. La ruta falla cerrada si el almacén seguro no está disponible (sin fallback a texto abierto o almacenamiento compartido). Un cierre durante la limpieza puede dejar fragmentos cifrados inaccesibles a la app; no permite reenvío sin puntero.

Siguiente revisión de Claude: verificar en QA con dos cuentas de prueba, cerrar/reabrir tras respuesta cortada, comprobar una sola burbuja y mantener el contenido recién escrito. Validar también permisos del micrófono y cambio de cuenta durante el envío. Solo revisión; sin instalación, despliegue ni cobros.