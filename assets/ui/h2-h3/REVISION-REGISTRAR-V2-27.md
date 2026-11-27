# Registrar V2 · revisión visual de Marcos

Diez candidatos HD de cinco vistas, en claro y oscuro. La interfaz se define en [HTML](registrar-v2.html) y [CSS](registrar-v2.css); texto, controles y marcos son editables. Los PNG son vistas para revisar, no pantallas para instalar como imagen.

| Vista | Claro | Oscuro |
| --- | --- | --- |
| Diario con un registro de ejemplo | [390 @2×](renders-registrar-v2/registrar-v2-diary-light-390.png) | [390 @2×](renders-registrar-v2/registrar-v2-diary-dark-390.png) |
| Diario vacío tras lectura correcta | [390 @2×](renders-registrar-v2/registrar-v2-empty-light-390.png) | [390 @2×](renders-registrar-v2/registrar-v2-empty-dark-390.png) |
| Escáner, composición sin cámara en vivo | [390 @2×](renders-registrar-v2/registrar-v2-scanner-light-390.png) | [390 @2×](renders-registrar-v2/registrar-v2-scanner-dark-390.png) |
| Solicitud de permiso de cámara | [390 @2×](renders-registrar-v2/registrar-v2-permission-light-390.png) | [390 @2×](renders-registrar-v2/registrar-v2-permission-dark-390.png) |
| Entrada de texto o dictado del teclado | [390 @2×](renders-registrar-v2/registrar-v2-voice-light-390.png) | [390 @2×](renders-registrar-v2/registrar-v2-voice-dark-390.png) |

Cada par también tiene controles a 320 px superior e inferior en `renders-registrar-v2/`. El [manifiesto SHA-256](SHA256SUMS-REGISTRAR-V2.txt) fija los 30 PNG. La foto del plato reutiliza `../revision-editorial-2026-11-26/aprobados/07-plato-dominicano.png`, SHA-256 `a9e7f9464d6ee08ab002b25a5dbf18c25ec0071602a49af6052bf4529cf9b6ba`. Se rotula como editorial ilustrativa y se aclara que el plato completo no representa la porción de una presa sin hueso registrada en el ejemplo.

## Contrato y límites de producto

- Diario `/log`: cinco pestañas con Registrar visible a 320; cuatro comidas, incluida Merienda. Las filas con registro proponen abrir `/meal`; las vacías, `/add` con comida y fecha. El agregado `263 kcal / 1 alimento` es una composición de ejemplo, no un resumen acreditado en la pestaña actual. El diario vacío exige lectura local completada. La app actual puede mostrar vacío cuando falla esa lectura; distinguir un error requiere implementación de Claude.
- Escáner `/scan` y voz `/voice` son vistas Stack con Atrás, sin barra inferior. El marco del escáner no contiene código de barras ni simula una imagen real de la cámara. Los formatos EAN‑13, EAN‑8, UPC‑A y UPC‑E coinciden con el flujo. Escanear busca y abre una ficha para revisar; no guarda automáticamente. «Buscar alimento por nombre» dentro del escáner nativo es una acción **propuesta**; hoy el respaldo web abre `/add` conservando comida, fecha y modo.
- Permiso: la vista mostrada es el estado en que el sistema permite solicitarlo. Si está bloqueado, la app ofrece «Abrir ajustes»; necesita una captura separada. La búsqueda desde esa vista nativa también es propuesta, no una acción afirmada como instalada.
- Voz: usa la entrada de texto o el dictado del teclado del sistema, cuando esté disponible. La app no graba audio. Tras interpretar localmente, la persona revisa coincidencia, cantidad y comida y confirma el guardado; esa vista de revisión queda para el siguiente lote. El campo del HTML es editable; los botones de la maqueta son inertes.

## Pendiente para el lote siguiente

Error de lectura local del diario, permiso bloqueado, búsqueda y resultado del escáner (encontrado, sin coincidencia, error), y revisión del texto antes de guardar. El estado de cámara web requiere su propio respaldo. No se declara que estos estados estén cubiertos por las diez vistas.

Sin nuevas fotos, videos, herramientas de pago, cambios a `src`, integración ni prueba de teléfono. Claude debe auditar rutas/copy y probar la implementación después de aprobación específica de Marcos.
