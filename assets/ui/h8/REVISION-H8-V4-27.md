# H8 V4 — Ajustes, Perfil, Privacidad y permisos contextuales

**Estado:** diez referencias candidatas para Marcos. Corrigen los ocho REVISAR de la auditoría de Claude `b47b287`. Diagnóstico H8-07/08 conserva los dos PASS de V3 y no se rehace. Ninguna vista V4 está instalada ni probada en teléfono. Coste de generación: **cero créditos**; HTML/CSS editable y Chrome local. Los PNG no son la interfaz de producción.

| Vista | Claro 390 × 844 @2x | Oscuro 390 × 844 @2x | Destino / alcance |
| --- | --- | --- | --- |
| Ajustes | [H8-V4-01](renders-contextos-v4/h8-v4-settings-light-390.png) | [H8-V4-02](renders-contextos-v4/h8-v4-settings-dark-390.png) | `(tabs)/settings` |
| Perfil | [H8-V4-03](renders-contextos-v4/h8-v4-profile-light-390.png) | [H8-V4-04](renders-contextos-v4/h8-v4-profile-dark-390.png) | `profile` |
| Privacidad | [H8-V4-05](renders-privacidad-v4/h8-v4p-privacy-light-390.png) | [H8-V4-06](renders-privacidad-v4/h8-v4p-privacy-dark-390.png) | `privacy-info`; **resumen candidato, sujeto a revisión legal y técnica** |
| Permiso de cámara al escanear | [H8-V4-07](renders-contextos-v4/h8-v4-scan-light-390.png) | [H8-V4-08](renders-contextos-v4/h8-v4-scan-dark-390.png) | Componente dentro de `/scan`, sin ruta de Permisos |
| Cámara bloqueada al guardar foto | [H8-V4-09](renders-contextos-v4/h8-v4-photo-light-390.png) | [H8-V4-10](renders-contextos-v4/h8-v4-photo-dark-390.png) | Componente contextual de «foto para anotar después» |

Fuentes: [Ajustes/Perfil/Permisos HTML](ajustes-contextos-v4.html), [CSS](ajustes-contextos-v4.css), [Privacidad HTML](privacidad-resumen-v4.html) y [CSS](privacidad-resumen-v4.css). La documentación y la política vigente de Claude siguen mandando sobre el texto de la maqueta. [Controles A](SHA256SUMS-H8-V4A.txt): 44 PNG; [controles B](SHA256SUMS-H8-V4B.txt): 14 PNG. Incluyen 320 × 700 @2x arriba/mitad/final y encuadres específicos del tamaño de letra, unidades, IA y cuenta vinculada. [QA](TRIPLE-QA-H8-V4-27.md).

## Cotejo de la auditoría V3

- **Ajustes 01/02:** accesos reales a Perfil, Privacidad, Datos/almacenamiento y Diagnóstico. El tamaño de letra es un selector en la misma pantalla y avisa que vuelve a Inicio; tema oscuro y movimiento reducido reflejan el sistema. Fotos con IA, anuncios y eliminación de cuenta se presentan como opciones condicionales. Respaldo JSON y CSV aparecen en Datos y almacenamiento. No se promete control universal sobre los datos.
- **Perfil 03/04:** Mujer y libras/pies seleccionadas por defecto; nombre opcional, año de nacimiento, confirmación de 18 años, estatura pies/pulgadas, peso en libras, actividad, objetivo, ritmo y reparto en tarjetas visibles. Guardar es activo y la validación se anuncia al pulsarlo. Los valores de ejemplo no se han guardado. Mantener el aviso de proteína del código, revisado por nutricionista, al integrar.
- **Privacidad 05/06:** distingue almacenamiento local, consentimiento de IA antes del envío, Open Food Facts con IP, RevenueCat con ID vinculado, publicidad según iPhone/Android, copias, transferencia directa Android y cuenta vinculada opcional. La configuración de exclusión de copias iPhone y el tráfico real siguen pendientes de prueba en teléfono; esta ficha no acredita la ejecución ni reemplaza `docs/PRIVACIDAD.md`. No afirma anonimato, cifrado del chat ni copia universal. Política completa y fuentes siguen visibles. Revisar jurídicamente antes de conectar.
- **Permisos 07–10:** cámara aparece al escanear o tomar foto, en su contexto. El escáner solicita permiso; si la foto queda bloqueada se ofrecen galería y Ajustes. No se dibuja una ruta de Permisos ni una búsqueda por nombre inexistente. El orden «galería primero» es propuesta visual, no comportamiento instalado.

Los botones del HTML son visuales e inertes. La corrección ATT ES/EN de Claude en `3ecebc8` es código ya reportado; este lote no la modifica. Las fotos de la app, el avatar, los vídeos y el atlas no se regeneraron. Mostrar las diez referencias a Marcos por chat; ninguna pasa a integración por esta ficha.
