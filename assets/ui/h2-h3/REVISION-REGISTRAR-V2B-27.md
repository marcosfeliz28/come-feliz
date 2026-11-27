# Registrar V2b · estados adicionales para Marcos

Diez candidatos HD de cinco estados adicionales, claro/oscuro, construidos desde el mismo [HTML editable](registrar-v2.html) y [CSS](registrar-v2.css) de Registrar V2. Los PNG de revisión no son la interfaz que se instalaría.

| Estado | Claro | Oscuro |
| --- | --- | --- |
| Error de lectura local del diario | [390 @2×](renders-registrar-v2b/registrar-v2-read_error-light-390.png) | [390 @2×](renders-registrar-v2b/registrar-v2-read_error-dark-390.png) |
| Permiso de cámara bloqueado | [390 @2×](renders-registrar-v2b/registrar-v2-blocked-light-390.png) | [390 @2×](renders-registrar-v2b/registrar-v2-blocked-dark-390.png) |
| Buscando el código escaneado | [390 @2×](renders-registrar-v2b/registrar-v2-scan_search-light-390.png) | [390 @2×](renders-registrar-v2b/registrar-v2-scan_search-dark-390.png) |
| Código sin coincidencia | [390 @2×](renders-registrar-v2b/registrar-v2-scan_notfound-light-390.png) | [390 @2×](renders-registrar-v2b/registrar-v2-scan_notfound-dark-390.png) |
| Revisión del texto antes de guardar | [390 @2×](renders-registrar-v2b/registrar-v2-voice_review-light-390.png) | [390 @2×](renders-registrar-v2b/registrar-v2-voice_review-dark-390.png) |

Cada pareja añade controles a 320 px superior e inferior en `renders-registrar-v2b/`; los 30 hashes están en [SHA256SUMS-REGISTRAR-V2B.txt](SHA256SUMS-REGISTRAR-V2B.txt) y los pases en [TRIPLE-QA-REGISTRAR-V2B-27.md](TRIPLE-QA-REGISTRAR-V2B-27.md).

## Viabilidad y condiciones

- El error describe una lectura **local** fallida y no presupone que el diario esté vacío. La app actual reduce ese fallo a `[]`; esta vista y «Volver a leer» requieren un estado separado en `/log` para poder instalarse.
- «Abrir ajustes» del permiso bloqueado coincide con el flujo de la app. «Buscar alimento» dentro de esta vista nativa sigue propuesto, aunque en web existe la salida a `/add` con parámetros.
- La búsqueda del escáner y la ausencia de coincidencia son estados de la vista `/scan`, hoy presentados sobre CameraView, no rutas Stack nuevas. Crear alimento debe conservar código, comida, fecha y modo hacia `/custom-food`. En una implementación se muestra el código real leído; la maqueta no inventa uno. Un fallo de consulta y un resultado encontrado necesitan vistas separadas.
- La revisión por voz ocurre dentro de `/voice`. El ejemplo de `110 g` y Almuerzo es ilustrativo: la frase no determina el peso. Al conectar se conservan alimento, gramos y comida editables, selección válida y bloqueo de guardar si los datos no son válidos. El atajo «Corregir descripción» es propuesta de interfaz.

Botones de la maqueta inertes. El contenido que requiere desplazamiento a 320 queda visible en las capturas inferiores; algunas capturas de scroll comienzan con un fragmento de texto bajo la cabecera, sin ocultar la acción final. Sin fotos, videos o créditos nuevos, `src`, integración o prueba de teléfono. Pendiente revisión y aprobación de Marcos, cotejo de Claude y QA nativa.
