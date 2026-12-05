# Almacén personal de Rutinas — paso 2 aislado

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

## Corte deliberado

El backup actual es de dispositivo y exporta claves KV generales. Antes de
conectar este almacén a UI o datos reales debe definirse el alcance de respaldo
por perfil o excluir expresamente estas claves del respaldo global. Este paso no
modifica backup y no autoriza importar, exportar, adoptar o atribuir la clave
histórica.
