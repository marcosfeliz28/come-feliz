# QA editorial independiente — alcance final A

Fecha: 2026-11-30  
Alcance candidato: **A1–A3 oscuro U2Net** y **A4 solo claro**. Se abrieron los másteres 1024 y los derivados 48/56; A1–A3 se compusieron sobre `#10201B` y A4 sobre `#F7F5F1`. El último pase reabrió específicamente los nuevos bytes de A2 después de retirar el residuo exterior.  
Nivel de prueba: archivo/composición estática. No acredita integración, app ni teléfono. No se modificaron imágenes fuente.

## Dictamen ejecutivo

**PASS editorial del alcance entregable.**

- **A1 Tu mes oscuro — PASS.** Materia completa, alfa limpio, sin halo visible y lectura correcta a 48/56.
- **A2 Semáforo oscuro — PASS.** El residuo exterior desapareció; base, carcasa y luces permanecen completas. Contorno limpio sobre `#10201B` y lectura correcta a 48/56.
- **A3 Diagnóstico oscuro — PASS.** Marco redondeado, pantalla, check y botón completos; contorno limpio y lectura sólida a 48/56.
- **A4 Fósforo claro — PASS.** Materia y sombra completas sobre crema; cabeza, madera y cara terminal legibles a 48/56.
- **A4 oscuro — NO ENTREGADO.** La variante oscura opcional continúa excluida deliberadamente por no cumplir la puerta de calidad. Su presencia histórica en el worktree no autoriza entregarla, integrarla ni sustituir A4 claro.

## Evidencia por familia

| Pieza entregable | Materia / recorte | Alfa / halo | Lectura 48/56 | Estado |
|---|---|---|---|---|
| A1 Tu mes oscuro | Anillas, papel, cuadrícula, soporte y base completos; aire suficiente. | Borde continuo y limpio sobre `#10201B`; sin franja crema ni mordidas visibles. | Icono y cuadrícula reconocibles; anillas separadas. | **PASS** |
| A2 Semáforo oscuro | Carcasa, viseras, luces, cuello y base completos; sin perforaciones. | El componente claro exterior a la izquierda de la base ya no está. Alfa limpio, sin halo ni restos de piso visibles. | Rojo, ámbar y verde se diferencian; la base mantiene silueta a 48/56. | **PASS** |
| A3 Diagnóstico oscuro | Marco redondeado completo; pantalla, check y botón intactos. | Alfa estable, sin halo claro ni recorte del borde inferior. | Check y botón se leen con buena jerarquía. | **PASS** |
| A4 Fósforo claro | Cabeza, madera, cara terminal y sombra completa; encuadre intacto. | Transición natural de la sombra sobre `#F7F5F1`; sin halo distractor. | Silueta, cabeza roja y madera reconocibles. | **PASS** |

## Integridad del RGB

En A1–A3 oscuro, para cada píxel con alfa mayor que cero, el RGB coincide byte por byte con el máster transparente claro aprobado correspondiente (`maxdiff = 0`). En el nuevo A2 el RGB del objeto continúa intacto; la corrección afecta solo el alfa exterior. No se recoloreó ni redibujó ningún objeto.

## SHA-256 actuales

| Pieza entregable | Máster 1024 | 48 | 56 |
|---|---|---|---|
| A1 Tu mes oscuro | `34DB87AF5087466521082B1B74E4D7D1B939C45A02C4F7D3219E2BCAB5FCEB23` | `1262C2A664008B85DFE6A9DD257124F5CCDF6179322969C60295314B41E748C0` | `AE38F01FFC156597D660E8675854FF581733AA6FA0D761F60381B351D0C9F718` |
| A2 Semáforo oscuro | `A40251C49841C772077B7A689003211D45541C1B69C778DC3A31EB05D86AF528` | `725E2219E4D2ED93294FB2A1ADD4E95F71F02855EFB663D585D8E9AC9AAD17AD` | `C5433ADECC8748A3C3DF7F84A7E7728B14B7F7C0AB71E7E8E89D5ABFCFC53628` |
| A3 Diagnóstico oscuro | `A5016E59DDD18876BA951434D0272AD84C8596BC993D462D279341761DAD8869` | `1089648F81DA97CFF622550EB1324973362576DBB64986C572282F626F4D8855` | `8748CA8213D786AB6B4A5DD9B3DE9395578C15569784FD4ACF0113CA21DB7267` |
| A4 Fósforo **claro** | `4E8A888116922555437E0213ECD83A14DB013E3D0F9406CCA6556DEA1A90F222` | `130112943FA1C4635563B99DDA08C4ED20E8F069C174280E2F54E67B9C2E6A12` | `BBDD9CD0B01645098E56F15551498384D4951E50C10F97C485AAB6345C3495B0` |

## Estado de entrega

A1 oscuro, A2 oscuro, A3 oscuro y A4 claro pasan este control editorial de archivo. A4 oscuro está **excluido y no entregado**, no pendiente de instalación.

Este informe no equivale a triple chequeo, aprobación de Marcos, integración o prueba en dispositivo. Coste: no confirmado.
