# Cierre visual de los pendientes indicados por Claude

Fecha de corte: 28-11-2026. Marcos aprobó visualmente el conjunto mostrado. Esta hoja identifica los bytes y el alcance real; no declara integración ni prueba nativa.

| Frente | Entrega | Estado verificable |
| --- | --- | --- |
| Hoy · Tu día | `editorial-premium-v1/hoy-dia/` | Fuente editable y capturas 320/390, claro/oscuro, estados con datos/vacío/sin números; reflujo de texto grande corregido. |
| Chat no disponible | `editorial-premium-v1/chat-unavailable/` | Fuente editable ES/EN y capturas web; retorno a Servicios sin simular cuenta, compra o conversación. |
| Coach V2 | `revision-editorial-2026-11-26/tipo-nav-v2/` | Aprobación visual histórica registrada; fuente editable, foto e iconos separados. Claude debe reconciliar identidad/copy vigentes y probar 320, texto ampliado y teléfono. |
| Espalda · tres faltantes | `editorial-premium-v1/v2.1/candidata-apertura/`, `candidata-apertura-maquina/maquina-v4-corregida.png`, `candidata-rodar-barra/rodar-barra-v6-candidata.png` | Tres IDs exactos, exportes 90 × 90 y 104 × 100; aprobación visual. Sin aval técnico de coach ni prueba nativa. |
| Añadir comida · once iconos | `editorial-premium-v2/registrar-iconos/` | Originales RGBA, exportes, ocho SVG, manifiesto SHA-256, muestra ES/EN 320/390 claro/oscuro y letra grande; auditoría editorial independiente PASS. |

## Reglas de integración para Claude

1. Usar los bytes exactos de los manifiestos y conservar el alfa; no sustituir por Ionicons ni versiones antiguas.
2. Mantener texto y nombres accesibles fuera de las imágenes, blancos táctiles de 48 dp y alternativa sin movimiento.
3. Recapturar la ruta real en ES/EN, 320/390, claro/oscuro y texto ampliado.
4. Probar en teléfono antes de marcar producción. Las capturas incluidas son web locales.
5. No arrastrar el atlas aún no aprobado ni cambiar catálogo, permisos, pagos o lógica.
