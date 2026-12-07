# Estado de derechos de acceso

Los derechos permanecen deliberadamente no conectados a servicios reales.

- Compra de planes: `FEATURES.plansStore` permanece desactivado. La compra habilitada está detrás de esa bandera; la interfaz alternativa comunica disponibilidad futura.
- Biblioteca/ebooks: el estado seguro predeterminado no concede cuenta, entitlement, grant offline ni preview. El manuscrito figura como no provisto, el precio pendiente de aprobación y el contenido sin asignar. No existen handlers activos de compra, restauración o checkout en la biblioteca.
- Lectura completa: exige simultáneamente derecho de lectura y manuscrito aprobado.
- Rutinas/grants: `grantId` es obligatorio y se valida sintácticamente, pero no equivale a autorización de pago. El `routineId` exacto debe existir ya en el almacén local asociado a la identidad activa. Un grant inventado no crea ni revela una rutina.
- Servicios externos: estas rutas no invocan backend de tienda, pagos, restore, descargas ni emisión de grants.

Riesgo pendiente: antes de producción hace falta una fuente de verdad de servidor para derechos, revocación, restauración, cambio de cuenta e idempotencia transaccional. Hasta entonces, ninguna oferta o ebook debe mostrarse como comprable o desplegable.
