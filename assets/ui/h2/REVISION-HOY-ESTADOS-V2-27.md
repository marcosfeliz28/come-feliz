# Hoy · estados editoriales V2

**Estado:** ocho candidatos (cuatro estados, claro/oscuro) para revisar por Marcos. [HTML editable](hoy-estados-v2.html) y [CSS editable](hoy-estados-v2.css); las capturas son referencias visuales. No se cambió la app ni se generaron fotos o videos nuevos.

| ID | Estado | Claro | Oscuro |
| --- | --- | --- | --- |
| H2-01/02 | Día vacío después de una lectura correcta | [780 × 1688](renders-v2/h2-v2-empty-light-390.png) | [780 × 1688](renders-v2/h2-v2-empty-dark-390.png) |
| H2-03/04 | Carga | [780 × 1688](renders-v2/h2-v2-loading-light-390.png) | [780 × 1688](renders-v2/h2-v2-loading-dark-390.png) |
| H2-05/06 | Error al actualizar después de haber leído el día vacío | [780 × 1688](renders-v2/h2-v2-update_error-light-390.png) | [780 × 1688](renders-v2/h2-v2-update_error-dark-390.png) |
| H2-07/08 | Agua con meta explícita de cero o inválida | [780 × 1688](renders-v2/h2-v2-no_goal-light-390.png) | [780 × 1688](renders-v2/h2-v2-no_goal-dark-390.png) |

La foto del caminante es el original aprobado `assets/ui/revision-editorial-2026-11-26/aprobados/06-caminata.png` (SHA-256 `79d97d5d62ba69b27dce7cd7e1293eccd8badd5c36193bd7364126ef389cc852`, blob Git `bd742470cff6e870eb74caa19cda049c520cfeea`). El plato es el original aprobado `07-plato-dominicano.png` (SHA-256 `a9e7f9464d6ee08ab002b25a5dbf18c25ec0071602a49af6052bf4529cf9b6ba`, blob `03545dd5a801386cd36e1616e114a208bde43a7f`), rotulado como **foto ilustrativa** cuando no hay comida. La [auditoría de las fotos instaladas](../revision-editorial-2026-11-26/AUDITORIA-HOY-Y-RELEVO-CLAUDE.md) verificó que los WebP de Claude proceden de esos originales; estas vistas reutilizan los PNG sin editar sus bytes. El vaso final aprobado no se coloca sobre una cifra de 0 ml porque su foto tiene agua visible.

La cifra **0 / 2,000 ml** y la escala 0/1,000/2,000 representan una meta de ejemplo después de leer datos; el valor real es dinámico. «+ 250 ml» tiene diana de 50 px, el lápiz permite proponer edición total y «Quitar un vaso» está deshabilitado a cero. Si falta la configuración, la app usa 2,000 ml: **«Sin meta» no representa ese caso actual**, sino una variante propuesta para un valor explícito de meta cero/inválida. Durante carga se evitan cifras de cero no confirmadas; el esqueleto de Agua/Movimiento es una propuesta para Claude, no un comportamiento ya instalado.

La tarjeta Movimiento muestra series guardadas en Entrenar y no cuenta pasos: se explica junto al estado vacío. El héroe del Malecón es motivación visual, no un registro de caminata. El destino propuesto de Movimiento es `/workout`; el de «Añadir comida», `/add` con comida sugerida y fecha; la pestaña Registrar corresponde a `/log`. En esta maqueta los botones y las pestañas muestran diseño y estados visuales, **no ejecutan esas rutas**.

El error de esta muestra ocurre **después** de haber leído correctamente ese mismo día y saber que estaba vacío: por eso puede afirmar «últimos datos cargados: sin registros». No cubre un primer fallo de lectura ni un fallo al guardar agua. «Reintentar lectura» es el contrato de `ErrorNote`/`reload` de Hoy y no repite la suma de agua.

`SHA256SUMS-H2-V2.txt` identifica 24 PNG: cada una de las ocho vistas a 390, más 320 superior e inferior. El [triple control](TRIPLE-QA-H2-V2-27.md) distingue revisión estática de prueba en la app. Pendientes: decisión visual de Marcos, auditoría de Claude del contrato y pruebas en dispositivo/teclado/texto ampliado. Coste externo de este lote: **0 créditos**.
