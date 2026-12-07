# 19b · Comprobaciones para aprobar los formularios de tienda

Corte documental del 7 de diciembre de 2026. Usar las respuestas de `CF-Correccion-19b.md` para la variante allí declarada. El cotejo de fuentes y configuración de candidata-9 no sustituye la identificación y captura del binario de tienda firmado.

| Comprobación | Qué registrar | Estado |
| --- | --- | --- |
| Release y funciones | SHA, versión, plataforma, firma y valores efectivos de `plansStore`, chat, `coachMessages`, consentimiento IA, AdMob y compras. Comprobar que las opciones de cada consola correspondan al binario que se envía. | Pendiente del binario final |
| Eliminación | Probar Ajustes → Eliminar cuenta vinculada y Ajustes → Borrar todos mis datos de este teléfono con datos ficticios. Confirmar efecto inmediato en servidor donde lo promete la app, doble confirmación y escritura de palabra en el borrado local, preservación de identidad del teléfono en ese borrado y datos mínimos de compras. Abrir `/delete-account` desde el dominio de producción sin sesión y verificar «Qué se borra / Qué se conserva». Resolver la URL de producción en lugar del `workers.dev` del borrador. | Pendiente de prueba de release y URL pública exacta |
| AdMob y permisos | Capturar flujo gratuito en Android e iOS, con y sin ATT cuando corresponda y según consentimiento/territorio real. Cotejar ubicación aproximada, eventos, fallos, diagnóstico, IDs, publicidad y rastreo con SDK y tráfico observados. | Pendiente |
| IA y EXIF | Verificar foto de prueba con consentimiento, borrado de EXIF y destino/retención efectiva de Anthropic. Conservar desactivada la opción de tratamiento efímero hasta demostrar los requisitos de Play. | Pendiente |
| Open Food Facts y WhatsApp | Verificar código de barras, texto libre, IP y ausencia de ID de cuenta en el flujo OFF. Confirmar su tratamiento de búsqueda según la consola. Para WhatsApp, probar selección, vista previa, envío voluntario y alcance de los datos que el coach recibe. | Pendiente |
| Copias y restauración | Comprobar iCloud/Google y restauración real. El inventario documenta el cambio V11 de exclusión de carpetas de iCloud, sujeto a prueba de restauración. | Pendiente |
| Contacto y jurisdicción | Confirmar dominio de producción, correo de soporte de marca, titular, territorio, clasificación de tienda y revisión legal. | Pendiente de decisión/verificación |
| Variante futura | Si la versión activa chat, planes, el asistente, push o correo, aplicar el bloque correspondiente. Probar flujos al coach, PC, Anthropic y servicios push con datos ficticios. Validar retención, copias, transferencias y declaración de destinatarios. | Fuera del binario base |

Fuentes oficiales consultadas el 7 de diciembre de 2026. [Google, Data safety](https://support.google.com/googleplay/android-developer/answer/10787469) · [Google, eliminación de cuentas](https://support.google.com/googleplay/android-developer/answer/13327111) · [Apple, App privacy details](https://developer.apple.com/app-store/app-privacy-details/).
