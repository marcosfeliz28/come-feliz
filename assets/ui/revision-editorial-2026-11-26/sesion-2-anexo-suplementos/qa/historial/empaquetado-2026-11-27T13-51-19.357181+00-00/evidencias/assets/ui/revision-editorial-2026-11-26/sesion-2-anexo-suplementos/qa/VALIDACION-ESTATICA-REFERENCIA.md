# Validación estática reproducida · referencia Claude

**PASS** sobre `191584d23a8a4dacf452bc7c91c1018ea431641b`, en una copia aislada exportada desde Git. Se instalaron las dependencias exactas con `npm ci`; no se modificaron los archivos de la app ni se integraron los diseños candidatos.

| Comprobación | Resultado | Alcance |
| --- | --- | --- |
| `npm run lint` | Exit 0 | ESLint del snapshot de referencia, con sus dependencias instaladas. |
| `npm run typecheck` | Exit 0 | TypeScript del mismo snapshot. |
| Tres suites existentes de Suplementos | 56 pruebas PASS | Contratos del catálogo, validación de datos y nombres visibles de fuentes. |
| Integridad después de ejecutar | 388 archivos coinciden con sus blobs Git | `src`, paquetes, lockfile y configuración seleccionada. |
| ESLint de los tres JS de ejecución del anexo | Exit 0 | Contexto de scripts HTML con `CF`, `ANNEX_DATA` y `ANNEX_NOTICE` declarados como globals de la página. |

[Registro consolidado](validacion-estatica-referencia/resultado.json) · [Lint](validacion-estatica-referencia/native-qa-lint-result.json) · [Tipos](validacion-estatica-referencia/native-qa-typecheck-result.json) · [Pruebas](validacion-estatica-referencia/native-qa-supplements-tests.log)

La máquina utilizó Node 24.22.3 y npm 11.19.1. El comando de ESLint del anexo advirtió que la detección de React no encontraba `node_modules` en la rama visual; estos tres archivos son scripts HTML sin React. La validación completa del snapshot aislado sí dispuso de sus dependencias. No se actualizó el lockfile ni se aprobó el postinstall que npm dejó sin ejecutar.

Los intentos anteriores de lint y tipos en V2 fallaron por ausencia de dependencias y mantienen sus registros. Esta reproducción posterior resuelve la comprobación estática del **commit de referencia**; no convierte aquellos intentos en PASS ni prueba la integración del anexo, el arranque de la app o un teléfono. Las suites verifican contratos de software; no validan cantidades médicas o eficacia.

## Reproducción sobre la punta real actual

Tras corregir el seguimiento local de Git se repitieron las tres comprobaciones sobre `6a0024145335609478cd5acc7ad45521d075e993`: lint y tipos terminaron con exit 0; las tres suites volvieron a pasar sus 56 pruebas. Los paquetes y lockfile coinciden exactamente y la instalación se reutilizó solo entre las dos copias aisladas. Después se contrastaron **398 archivos** de fuente/configuración contra sus blobs Git, sin diferencias.

[Registro actual](validacion-estatica-referencia/resultado-fuente-actual.json). La ejecución anterior de `191584d` queda como tal; no se renombra como resultado del commit nuevo. El anexo permanece fuera de la app y sin prueba nativa o de teléfono por estas validaciones.

## Comprobación del runtime F4

Se repitió ESLint directamente sobre los tres JS HTML del anexo y `node --check` por archivo después del ajuste F4: exit 0 en todos, con los SHA registrados. La misma advertencia de detección de React corresponde a scripts sin React. [Resultado F4](validacion-estatica-referencia/runtime-f4.json). No se repitieron las suites nativas por un cambio limitado a la composición HTML de dos citas.
