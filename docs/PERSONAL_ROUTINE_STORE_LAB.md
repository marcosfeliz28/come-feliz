# Almacén personal de Rutinas - paso 2 aislado

Base: `dc6a7f520782adb894de5e90630fd6817653d590`.

Este incremento no está conectado a pantallas ni al APK. Añade un almacén
personal bajo `personalRoutines:v1:<appUserId>` y exige dos autoridades antes de
leer o escribir:

1. un propietario activo entregado por `PersonalRoutineOwnerSource`;
2. una captura de la época pública existente en `accountState`.

La clave histórica `routines` se conserva y nunca se lee. El almacén no infiere
propietario desde correo, perfil, número de perfiles, compra o datos sin titular.
Regalos y planes no tienen API en este módulo; cualquier procedencia inyectada
falla cerrada tanto al escribir como al leer.

La escritura comprueba propietario y época antes de la transacción, dentro de
ella y después del `UPSERT`. Una transición durante SQLite provoca una excepción
dentro del callback y, por tanto, rollback.

## Frontera con el respaldo de dispositivo

El respaldo global excluye expresamente `personalRoutines:v1:*`: no exporta la
familia, la inspección de un archivo la informa como ignorada y la restauración
no la inserta. La restauración tampoco borra valores locales ya existentes bajo
ese prefijo. Esto evita mezclar propietarios, pero no crea un respaldo personal:
exportar o importar esas rutinas sigue bloqueado hasta que exista un contrato de
respaldo por perfil autenticado. La clave histórica `routines` conserva su
comportamiento anterior y nunca se atribuye a una cuenta por conjetura.

Las rutas cubiertas son `createBackup`, `inspectBackup`, `restoreBackup` y
`restoreBackupKeepingCopy` (incluido `runRestore`, que delega en esta última).
Las copias nativas del sistema operativo y cualquier copia física directa del
archivo SQLite no usan este formato JSON y quedan fuera de esta frontera.
