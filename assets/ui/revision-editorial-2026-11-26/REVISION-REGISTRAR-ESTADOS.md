# Registrar: diario, escáner, voz y estados

Muestra de diseño editorial para revisión de Marcos. La interfaz fuente es [registrar-estados.html](registrar-estados.html); letras, controles, marcos y pestañas permanecen editables. Las imágenes siguientes son capturas de revisión, no pantallas para instalar como bitmap. Ninguna de estas composiciones está aprobada para integración.

| Vista | Claro | Oscuro |
| --- | --- | --- |
| Diario | [PNG](renders/registro-diary-light.png) | [PNG](renders/registro-diary-dark.png) |
| Escáner | [PNG](renders/registro-scanner-light.png) | [PNG](renders/registro-scanner-dark.png) |
| Permiso de cámara | [PNG](renders/registro-permission-light.png) | [PNG](renders/registro-permission-dark.png) |
| Voz y texto | [PNG](renders/registro-voice-light.png) | [PNG](renders/registro-voice-dark.png) |
| Diario vacío | [PNG](renders/registro-empty-light.png) | — |
| Error de carga | — | [PNG](renders/registro-error-dark.png) |

Controles de ancho 320: [diario claro](renders/registro-diary-light-320.png), [voz oscura](renders/registro-voice-dark-320.png). En este ancho el contenido se desplaza verticalmente; el botón de voz queda después del primer pliegue.

La única foto es el original aprobado `aprobados/07-plato-dominicano.png`, usado como ambiente editorial del diario. Ilustra un plato completo y **no representa visualmente** la porción de pollo sin hueso de 263 kcal que aparece como ejemplo de un registro. No inferir cantidades de la foto.

Se cotejó el flujo de `src/app/scan.tsx`: permiso de cámara, lectura EAN/UPC y búsqueda posterior al escaneo. El marco y las barras del diseño son vectores de demostración, no una vista real de la cámara. Se cotejó `src/app/voice.tsx`: permite usar el micrófono **del teclado** o escribir; la propuesta se edita antes de guardar. El icono de teclado con micrófono indica el dictado del sistema; la app no ofrece grabadora propia. La revisión independiente detectó que la primera onda podía sugerir una grabadora, por lo que se retiró y se reexportaron ambas variantes y el control 320.

Exportación: 390 × 844 CSS a escala 2 (PNG 780 × 1688) y 320 × 700 CSS a escala 2 (PNG 640 × 1400). Fuente editorial: Source Serif 4; interfaz: IBM Plex Sans. Sin nuevas fotos, videos, créditos ni cambios en lógica. Pendiente: aprobación visual de Marcos, integración por Claude y prueba en teléfono con accesibilidad, cámara, teclado y modo oscuro.
